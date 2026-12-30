/* ==========================================
   TIRO MAESTRO - PUENTE COMPARTIDO DE MÓDULOS
   Sincroniza tema, color de paño, audio global y navegación.
   ========================================== */

(function () {
    const SETTINGS_KEY = 'tiroMaestro_settings';
    let globalMuted = false;

    function loadSettings() {
        try {
            const raw = localStorage.getItem(SETTINGS_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    // Intercepta AudioContext para respetar el silencio global sin alterar cada módulo
    const NativeAudioContext = window.AudioContext || window.webkitAudioContext;
    if (NativeAudioContext && !window.__tmAudioPatched) {
        window.__tmAudioPatched = true;
        const activeContexts = [];

        function PatchedAudioContext() {
            const ctx = new NativeAudioContext();
            activeContexts.push(ctx);
            if (globalMuted && ctx.state === 'running') {
                ctx.suspend().catch(() => {});
            }
            return ctx;
        }
        PatchedAudioContext.prototype = NativeAudioContext.prototype;

        window.AudioContext = PatchedAudioContext;
        if (window.webkitAudioContext) {
            window.webkitAudioContext = PatchedAudioContext;
        }

        window.__tmApplyMute = function (muted) {
            globalMuted = Boolean(muted);
            activeContexts.forEach((ctx) => {
                if (!ctx || ctx.state === 'closed') return;
                if (globalMuted && ctx.state === 'running') {
                    ctx.suspend().catch(() => {});
                } else if (!globalMuted && ctx.state === 'suspended') {
                    ctx.resume().catch(() => {});
                }
            });
            // Compatibilidad directa con Diamantes
            if (typeof window.isAudioEnabled !== 'undefined') {
                window.isAudioEnabled = !globalMuted;
                const btnAudio = document.getElementById('btnAudio');
                if (btnAudio) {
                    btnAudio.textContent = !globalMuted ? '🔊 Sonido' : '🔇 Mute';
                }
            }
        };
    }

    // Inyectar hoja de estilos unificada (css/tm-theme.css) en todos los módulos
    function injectUnifiedTheme() {
        if (document.getElementById('tm-unified-theme-css')) return;
        const link = document.createElement('link');
        link.id = 'tm-unified-theme-css';
        link.rel = 'stylesheet';
        link.href = '../../css/tm-theme.css?v=43';
        (document.head || document.documentElement).appendChild(link);
    }
    injectUnifiedTheme();

    // Etiquetar el cuerpo con el módulo actual y si corre embebido en el shell
    function tagModuleBody() {
        if (!document.body) return;
        if (window.parent && window.parent !== window) {
            document.body.classList.add('tm-embedded');
        }
        const p = (window.location.pathname || '').toLowerCase();
        if (p.includes('/diamantes/')) document.body.classList.add('tm-mod-diamantes');
        else if (p.includes('/examen/')) document.body.classList.add('tm-mod-examen');
        else if (p.includes('/entrenamiento/')) document.body.classList.add('tm-mod-entrenamiento');
        else if (p.includes('/tecnica/')) document.body.classList.add('tm-mod-tecnica');
        else if (p.includes('/bandas/')) document.body.classList.add('tm-mod-bandas');
    }

    // Sonidos realistas de billar unificados (tiza, choque de bola, clic, logro)
    window.TiroMaestroAudio = {
        play(type) {
            if (globalMuted) return;
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return;
            try {
                const ctx = new AC();
                if (ctx.state === 'suspended') ctx.resume();
                const now = ctx.currentTime;
                if (type === 'ball') {
                    const o = ctx.createOscillator(), g = ctx.createGain();
                    o.type = 'triangle';
                    o.frequency.setValueAtTime(1450, now);
                    o.frequency.exponentialRampToValueAtTime(320, now + 0.045);
                    g.gain.setValueAtTime(0.28, now);
                    g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
                    o.connect(g); g.connect(ctx.destination);
                    o.start(now); o.stop(now + 0.065);
                } else if (type === 'chalk') {
                    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.08), ctx.sampleRate);
                    const d = buf.getChannelData(0);
                    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
                    const src = ctx.createBufferSource(), g = ctx.createGain();
                    src.buffer = buf; g.gain.value = 0.09;
                    src.connect(g); g.connect(ctx.destination); src.start(now);
                } else if (type === 'success') {
                    [523.25, 659.25, 783.99].forEach((freq, idx) => {
                        const o = ctx.createOscillator(), g = ctx.createGain();
                        o.type = 'sine'; o.frequency.value = freq;
                        g.gain.setValueAtTime(0.11, now + idx * 0.08);
                        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.22);
                        o.connect(g); g.connect(ctx.destination);
                        o.start(now + idx * 0.08); o.stop(now + idx * 0.08 + 0.24);
                    });
                } else {
                    const o = ctx.createOscillator(), g = ctx.createGain();
                    o.type = 'sine'; o.frequency.value = 720;
                    g.gain.setValueAtTime(0.08, now);
                    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
                    o.connect(g); g.connect(ctx.destination);
                    o.start(now); o.stop(now + 0.055);
                }
            } catch (e) {}
        }
    };

    function applySettings(settings) {
        if (!settings) return;
        tagModuleBody();

        // 1. Audio global
        if (typeof window.__tmApplyMute === 'function') {
            window.__tmApplyMute(settings.audioMuted);
        }

        // 2. Tema oscuro / claro en TODOS los módulos
        if (typeof settings.darkMode === 'boolean') {
            document.documentElement.classList.toggle('dark', settings.darkMode);
            if (document.body) {
                document.body.classList.toggle('tm-light-mode', !settings.darkMode);
                if (document.getElementById('theme-toggle')) {
                    document.body.classList.toggle('dark-mode', settings.darkMode);
                    const toggle = document.getElementById('theme-toggle');
                    if (toggle) toggle.checked = settings.darkMode;
                }
            }
        }

        // 3. Color de paño (para Diamantes u otros módulos que expongan changeClothColor)
        if (settings.cloth && settings.cloth !== 'animated' && typeof window.changeClothColor === 'function') {
            try {
                window.changeClothColor(settings.cloth);
            } catch (e) {}
        }
    }

    // Escuchar mensajes del shell principal de Tiro Maestro
    window.addEventListener('message', (event) => {
        const data = event.data;
        if (!data || typeof data !== 'object') return;
        if (data.type === 'tiro-maestro:settings') {
            applySettings(data.settings);
        }
    });

    // Aplicar ajustes iniciales al cargar
    const initial = loadSettings();
    if (initial) {
        globalMuted = Boolean(initial.audioMuted);
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => applySettings(initial));
        } else {
            applySettings(initial);
        }
    }
})();
