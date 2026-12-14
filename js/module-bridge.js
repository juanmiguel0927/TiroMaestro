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

    function applySettings(settings) {
        if (!settings) return;

        // 1. Audio global
        if (typeof window.__tmApplyMute === 'function') {
            window.__tmApplyMute(settings.audioMuted);
        }

        // 2. Tema oscuro / claro
        if (typeof settings.darkMode === 'boolean') {
            document.documentElement.classList.toggle('dark', settings.darkMode);
            if (document.body && document.getElementById('theme-toggle')) {
                document.body.classList.toggle('dark-mode', settings.darkMode);
                const toggle = document.getElementById('theme-toggle');
                if (toggle) toggle.checked = settings.darkMode;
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
