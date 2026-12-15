/* ==========================================
   TIRO MAESTRO - MODO REALISMO: ENTRENAMIENTOS
   Modalidad real (8/9/10/14.1), Racha Obligatoria y % real por tipo de tiro.
   ========================================== */

(function () {
    const STORAGE_KEY = 'tiroMaestro_entrenamiento_realism';

    const MODALITIES = {
        '8ball': {
            name: 'Bola 8',
            tip: 'Prioriza lectura de patrones, desarmar racimos (clusters) temprano y mantener siempre una bola llave hacia la 8.'
        },
        '9ball': {
            name: 'Bola 9',
            tip: 'Enfócate en control de velocidad en recorridos largos, defensas (safeties) detrás de bola y tiro de saque (break) controlado.'
        },
        '10ball': {
            name: 'Bola 10 (Tiro cantado)',
            tip: 'Exige máxima precisión de puntería y líneas simples (Follow/Stun) evitando efectos innecesarios.'
        },
        '14.1': {
            name: 'Straight Pool (14.1)',
            tip: 'Domina tiros cortos con ángulos pequeños, tiros de ruptura (break shots) y control fino de velocidad.'
        }
    };

    const SHOT_TYPES = ['Stop', 'Draw', 'Follow', 'Rail', 'Bank'];

    const DEFAULTS = {
        modality: '9ball',
        streakTarget: 5,
        currentStreak: 0,
        bestStreak: 0,
        activeType: 'Stop',
        open: false,
        stats: {
            Stop: { ok: 0, fail: 0 },
            Draw: { ok: 0, fail: 0 },
            Follow: { ok: 0, fail: 0 },
            Rail: { ok: 0, fail: 0 },
            Bank: { ok: 0, fail: 0 }
        }
    };

    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return JSON.parse(JSON.stringify(DEFAULTS));
            const p = JSON.parse(raw);
            return {
                ...DEFAULTS,
                ...p,
                stats: { ...DEFAULTS.stats, ...(p.stats || {}) }
            };
        } catch (e) {
            return JSON.parse(JSON.stringify(DEFAULTS));
        }
    }

    function saveState(st) {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (e) {}
    }

    function mount() {
        const container = document.getElementById('main-container');
        if (!container || document.getElementById('tm-ent-realism')) return;

        let state = loadState();

        const box = document.createElement('section');
        box.id = 'tm-ent-realism';
        box.style.cssText = 'margin: 16px 0 20px; border: 1px solid var(--border-color); border-radius: 10px; overflow: hidden; background: var(--day-section-bg);';
        box.innerHTML = `
            <button id="tm-entr-toggle" type="button" style="width:100%; padding:10px 14px; background:var(--activity-block-bg); color:var(--header-color); border:none; display:flex; justify-content:space-between; align-items:center; cursor:pointer; font-weight:700; font-size:0.9rem;">
                <span>🔥 Entrenamiento Real: Modalidad, Racha Obligatoria y Efectividad</span>
                <span id="tm-entr-arrow">▼</span>
            </button>
            <div id="tm-entr-body" style="padding:14px; display:none;">
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:12px;">
                    <!-- Modalidad -->
                    <div style="background:var(--container-bg); border:1px solid var(--border-color); border-radius:8px; padding:12px;">
                        <label style="display:block; font-size:0.75rem; font-weight:700; text-transform:uppercase; color:var(--secondary-color); margin-bottom:6px;">Modalidad de Juego</label>
                        <select id="tm-entr-mod" style="width:100%; padding:8px; border-radius:6px; border:1px solid var(--border-color); background:var(--day-section-bg); color:var(--text-color); font-weight:600; margin-bottom:8px;">
                            <option value="8ball">Bola 8</option>
                            <option value="9ball">Bola 9</option>
                            <option value="10ball">Bola 10</option>
                            <option value="14.1">Straight Pool (14.1)</option>
                        </select>
                        <p id="tm-entr-tip" style="margin:0; font-size:0.82rem; color:var(--text-color); line-height:1.4;"></p>
                    </div>

                    <!-- Racha obligatoria -->
                    <div style="background:var(--container-bg); border:1px solid var(--border-color); border-radius:8px; padding:12px;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                            <span style="font-size:0.75rem; font-weight:700; text-transform:uppercase; color:var(--secondary-color);">Drill de Racha Obligatoria</span>
                            <select id="tm-entr-target" style="padding:3px 6px; border-radius:5px; border:1px solid var(--border-color); background:var(--day-section-bg); color:var(--text-color); font-size:0.78rem;">
                                <option value="3">Meta: 3</option>
                                <option value="5">Meta: 5</option>
                                <option value="7">Meta: 7</option>
                                <option value="10">Meta: 10</option>
                            </select>
                        </div>
                        <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:8px;">
                            <div>
                                <span style="font-size:0.75rem; color:var(--secondary-color);">Racha actual: </span>
                                <strong id="tm-entr-streak" style="font-size:1.35rem; color:var(--success-color);">0 / 5</strong>
                            </div>
                            <span id="tm-entr-best" style="font-size:0.78rem; color:var(--warning-color); font-weight:700;">Récord: 0</span>
                        </div>
                        <div style="margin-bottom:8px;">
                            <select id="tm-entr-type" style="width:100%; padding:6px; border-radius:6px; border:1px solid var(--border-color); background:var(--day-section-bg); color:var(--text-color); font-size:0.82rem; font-weight:600;">
                                <option value="Stop">Tipo: Stop Shot</option>
                                <option value="Draw">Tipo: Draw</option>
                                <option value="Follow">Tipo: Follow</option>
                                <option value="Rail">Tipo: Rail Shot</option>
                                <option value="Bank">Tipo: Bank / Banda</option>
                            </select>
                        </div>
                        <div style="display:flex; gap:8px;">
                            <button id="tm-entr-hit" type="button" style="flex:1; padding:9px; border:none; border-radius:6px; background:var(--success-color); color:#fff; font-weight:700; cursor:pointer;">✓ Acierto (+1)</button>
                            <button id="tm-entr-miss" type="button" style="flex:1; padding:9px; border:none; border-radius:6px; background:var(--danger-color); color:#fff; font-weight:700; cursor:pointer;">✕ Fallo (0)</button>
                        </div>
                    </div>

                    <!-- Efectividad por tipo -->
                    <div style="background:var(--container-bg); border:1px solid var(--border-color); border-radius:8px; padding:12px;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                            <span style="font-size:0.75rem; font-weight:700; text-transform:uppercase; color:var(--secondary-color);">Efectividad Real (%)</span>
                            <button id="tm-entr-reset" type="button" style="background:none; border:none; color:var(--danger-color); font-size:0.75rem; font-weight:700; cursor:pointer;">Limpiar</button>
                        </div>
                        <div id="tm-entr-stats" style="font-size:0.8rem;"></div>
                        <p id="tm-entr-weak" style="margin:8px 0 0; font-size:0.78rem; font-weight:700; color:var(--accent-color);"></p>
                    </div>
                </div>
            </div>
        `;

        const headerControls = container.querySelector('.header-controls');
        if (headerControls) {
            headerControls.insertAdjacentElement('afterend', box);
        } else {
            container.prepend(box);
        }

        const el = {
            toggle: document.getElementById('tm-entr-toggle'),
            body: document.getElementById('tm-entr-body'),
            arrow: document.getElementById('tm-entr-arrow'),
            mod: document.getElementById('tm-entr-mod'),
            tip: document.getElementById('tm-entr-tip'),
            target: document.getElementById('tm-entr-target'),
            streak: document.getElementById('tm-entr-streak'),
            best: document.getElementById('tm-entr-best'),
            type: document.getElementById('tm-entr-type'),
            hit: document.getElementById('tm-entr-hit'),
            miss: document.getElementById('tm-entr-miss'),
            stats: document.getElementById('tm-entr-stats'),
            weak: document.getElementById('tm-entr-weak'),
            reset: document.getElementById('tm-entr-reset')
        };

        function render() {
            el.body.style.display = state.open ? 'block' : 'none';
            el.arrow.textContent = state.open ? '▲' : '▼';
            el.mod.value = state.modality;
            el.tip.textContent = MODALITIES[state.modality].tip;
            el.target.value = String(state.streakTarget);
            el.type.value = state.activeType;

            const reached = state.currentStreak >= state.streakTarget;
            el.streak.textContent = reached
                ? `${state.currentStreak} / ${state.streakTarget} 🏆`
                : `${state.currentStreak} / ${state.streakTarget}`;
            el.best.textContent = `Récord: ${state.bestStreak}`;

            let weakest = null;
            let weakestPct = 101;

            el.stats.innerHTML = SHOT_TYPES.map((t) => {
                const s = state.stats[t] || { ok: 0, fail: 0 };
                const tot = s.ok + s.fail;
                const pct = tot > 0 ? Math.round((s.ok / tot) * 100) : null;
                if (pct !== null && pct < weakestPct) {
                    weakestPct = pct;
                    weakest = t;
                }
                return `
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                        <span>${t}</span>
                        <span style="font-weight:700;">${pct !== null ? `${pct}% (${s.ok}/${tot})` : '—'}</span>
                    </div>
                `;
            }).join('');

            el.weak.textContent = weakest
                ? `Recomendación hoy: reforzar ${weakest} (${weakestPct}% de acierto).`
                : 'Registra intentos en la racha para detectar tu punto más débil.';

            saveState(state);
        }

        el.toggle.addEventListener('click', () => { state.open = !state.open; render(); });
        el.mod.addEventListener('change', (e) => { state.modality = e.target.value; render(); });
        el.target.addEventListener('change', (e) => { state.streakTarget = Number(e.target.value); render(); });
        el.type.addEventListener('change', (e) => { state.activeType = e.target.value; render(); });

        el.hit.addEventListener('click', () => {
            state.currentStreak += 1;
            if (state.currentStreak > state.bestStreak) state.bestStreak = state.currentStreak;
            state.stats[state.activeType].ok += 1;
            render();
        });

        el.miss.addEventListener('click', () => {
            state.currentStreak = 0;
            state.stats[state.activeType].fail += 1;
            render();
        });

        el.reset.addEventListener('click', () => {
            state.currentStreak = 0;
            SHOT_TYPES.forEach((t) => { state.stats[t] = { ok: 0, fail: 0 }; });
            render();
        });

        render();
    }

    function initDiagramFullscreenAndLogger() {
        function playFeedback(isHit) {
            try {
                const AC = window.AudioContext || window.webkitAudioContext;
                if (!AC) return;
                const ctx = new AC();
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = isHit ? 'sine' : 'sawtooth';
                osc.frequency.setValueAtTime(isHit ? 880 : 180, ctx.currentTime);
                gain.gain.setValueAtTime(0.08, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start();
                osc.stop(ctx.currentTime + 0.18);
            } catch (e) {}
        }

        function bindFullscreen(modalId, btnId) {
            const modal = document.getElementById(modalId);
            const btn = document.getElementById(btnId);
            if (!modal || !btn) return;

            function setFull(enable) {
                modal.classList.toggle('tm-modal-fullscreen', enable);
                btn.textContent = enable ? '✕ Salir Full' : '⛶ Pantalla Full';
                if (window.parent && window.parent !== window) {
                    window.parent.postMessage({ type: 'tiro-maestro:immersive', active: enable }, '*');
                }
            }

            btn.addEventListener('click', () => {
                setFull(!modal.classList.contains('tm-modal-fullscreen'));
            });

            modal.querySelectorAll('.modal-close-btn').forEach((closeBtn) => {
                closeBtn.addEventListener('click', () => setFull(false));
            });

            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && modal.classList.contains('tm-modal-fullscreen')) {
                    setFull(false);
                }
            });
        }

        bindFullscreen('pdf-viewer-modal', 'pdf-fullscreen-btn');
        bindFullscreen('session-modal', 'session-fullscreen-btn');

        // Herramienta Acierto / Fallo rápida dentro del visor de diagramas (#pdf-viewer-modal)
        const counterEl = document.getElementById('pdf-ql-counter');
        const hitBtn = document.getElementById('pdf-ql-hit');
        const missBtn = document.getElementById('pdf-ql-miss');
        const resetBtn = document.getElementById('pdf-ql-reset');
        if (counterEl && hitBtn && missBtn && resetBtn) {
            let hits = 0;
            let attempts = 0;
            const update = () => {
                const pct = attempts > 0 ? ` (${Math.round((hits / attempts) * 100)}%)` : '';
                counterEl.textContent = `${hits} / ${attempts}${pct}`;
            };
            hitBtn.addEventListener('click', () => { hits += 1; attempts += 1; playFeedback(true); update(); });
            missBtn.addEventListener('click', () => { attempts += 1; playFeedback(false); update(); });
            resetBtn.addEventListener('click', () => { hits = 0; attempts = 0; update(); });
            update();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => { mount(); initDiagramFullscreenAndLogger(); });
    } else {
        mount();
        initDiagramFullscreenAndLogger();
    }
})();
