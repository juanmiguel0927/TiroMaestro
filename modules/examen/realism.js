/* ==========================================
   TIRO MAESTRO - MODO REALISMO: EXAMEN POOL
   Contexto de mesa real, Reloj de Tiro WPA y Diagnóstico de Causa de Fallo.
   ========================================== */

(function () {
    const STORAGE_KEY = 'tiroMaestro_examen_realism';
    const DEFAULTS = {
        tableSize: '9ft',
        pocketSize: '4.5',
        clockLimit: 30,
        open: false,
        misses: { punteria: 0, velocidad: 0, efecto: 0, posicion: 0 }
    };

    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return JSON.parse(JSON.stringify(DEFAULTS));
            const parsed = JSON.parse(raw);
            return {
                ...DEFAULTS,
                ...parsed,
                misses: { ...DEFAULTS.misses, ...(parsed.misses || {}) }
            };
        } catch (e) {
            return JSON.parse(JSON.stringify(DEFAULTS));
        }
    }

    function saveState(st) {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (e) {}
    }

    function beep(freq, dur) {
        try {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return;
            const ctx = new AC();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;
            gain.gain.value = 0.08;
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + dur);
        } catch (e) {}
    }

    function mount() {
        if (document.getElementById('tm-examen-realism')) return;

        let state = loadState();
        let remaining = state.clockLimit;
        let running = false;
        let extensionUsed = false;
        let timerId = null;

        const bar = document.createElement('div');
        bar.id = 'tm-examen-realism';
        bar.className = 'fixed bottom-3 left-3 right-3 sm:left-auto sm:right-4 sm:w-[400px] z-40';
        bar.innerHTML = `
            <div class="bg-slate-900/95 text-white border border-emerald-500/40 rounded-2xl shadow-2xl backdrop-blur-md overflow-hidden">
                <button id="tm-er-toggle" type="button" class="w-full px-3.5 py-2 flex items-center justify-between text-xs font-bold bg-slate-800/90 hover:bg-slate-800">
                    <span class="flex items-center gap-2 text-emerald-400">
                        <span>⏱️ Modo Torneo & Diagnóstico</span>
                        <span id="tm-er-mini-clock" class="px-2 py-0.5 rounded bg-slate-950 text-amber-300 font-mono">30s</span>
                    </span>
                    <span id="tm-er-arrow" class="text-slate-300">▲</span>
                </button>
                <div id="tm-er-body" class="p-3 space-y-3 text-xs max-h-[65vh] overflow-y-auto">
                    <!-- Contexto de mesa -->
                    <div class="bg-slate-800/70 rounded-xl p-2.5 border border-slate-700">
                        <div class="flex items-center justify-between mb-1.5">
                            <span class="font-bold uppercase text-[10px] text-slate-400">Condición Real de Mesa</span>
                            <span id="tm-er-factor" class="text-[11px] font-bold text-cyan-300">Factor x1.00</span>
                        </div>
                        <div class="grid grid-cols-2 gap-2">
                            <select id="tm-er-size" class="bg-slate-900 text-white rounded-lg px-2 py-1.5 border border-slate-600 font-semibold">
                                <option value="7ft">Mesa 7 pies</option>
                                <option value="8ft">Mesa 8 pies</option>
                                <option value="9ft">Mesa 9 pies (Oficial)</option>
                            </select>
                            <select id="tm-er-pocket" class="bg-slate-900 text-white rounded-lg px-2 py-1.5 border border-slate-600 font-semibold">
                                <option value="4.25">Tronera 4.25" Pro</option>
                                <option value="4.5">Tronera 4.5" Torneo</option>
                                <option value="5.0">Tronera 5.0" Club</option>
                            </select>
                        </div>
                    </div>

                    <!-- Reloj de tiro WPA -->
                    <div class="bg-slate-800/70 rounded-xl p-2.5 border border-slate-700">
                        <div class="flex items-center justify-between mb-2">
                            <span class="font-bold uppercase text-[10px] text-slate-400">Reloj de Tiro WPA</span>
                            <select id="tm-er-limit" class="bg-slate-900 text-white rounded px-2 py-0.5 border border-slate-600 text-[11px]">
                                <option value="30">30 seg</option>
                                <option value="45">45 seg</option>
                            </select>
                        </div>
                        <div class="flex items-center justify-between gap-2">
                            <span id="tm-er-clock" class="text-2xl font-black font-mono text-emerald-400">30s</span>
                            <div class="flex gap-1.5">
                                <button id="tm-er-start" type="button" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-bold">▶</button>
                                <button id="tm-er-reset" type="button" class="px-2.5 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 font-bold">↺</button>
                                <button id="tm-er-ext" type="button" class="px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 font-bold">+30s</button>
                            </div>
                        </div>
                    </div>

                    <!-- Diagnóstico de fallos -->
                    <div class="bg-slate-800/70 rounded-xl p-2.5 border border-slate-700">
                        <div class="flex items-center justify-between mb-2">
                            <span class="font-bold uppercase text-[10px] text-slate-400">Registrar Causa de Fallo</span>
                            <button id="tm-er-clear" type="button" class="text-[10px] text-red-400 hover:underline font-bold">Reiniciar</button>
                        </div>
                        <div class="grid grid-cols-2 gap-1.5 mb-2.5">
                            <button type="button" data-miss="punteria" class="tm-er-miss py-1.5 px-2 rounded-lg bg-slate-900 hover:bg-red-900/60 border border-slate-600 font-semibold text-left">🎯 Puntería / Corte</button>
                            <button type="button" data-miss="velocidad" class="tm-er-miss py-1.5 px-2 rounded-lg bg-slate-900 hover:bg-red-900/60 border border-slate-600 font-semibold text-left">⚡ Velocidad</button>
                            <button type="button" data-miss="efecto" class="tm-er-miss py-1.5 px-2 rounded-lg bg-slate-900 hover:bg-red-900/60 border border-slate-600 font-semibold text-left">🌀 Efecto / Squirt</button>
                            <button type="button" data-miss="posicion" class="tm-er-miss py-1.5 px-2 rounded-lg bg-slate-900 hover:bg-red-900/60 border border-slate-600 font-semibold text-left">📍 Posición</button>
                        </div>
                        <div id="tm-er-bars" class="space-y-1.5"></div>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(bar);

        const el = {
            toggle: document.getElementById('tm-er-toggle'),
            body: document.getElementById('tm-er-body'),
            arrow: document.getElementById('tm-er-arrow'),
            miniClock: document.getElementById('tm-er-mini-clock'),
            clock: document.getElementById('tm-er-clock'),
            size: document.getElementById('tm-er-size'),
            pocket: document.getElementById('tm-er-pocket'),
            factor: document.getElementById('tm-er-factor'),
            limit: document.getElementById('tm-er-limit'),
            start: document.getElementById('tm-er-start'),
            reset: document.getElementById('tm-er-reset'),
            ext: document.getElementById('tm-er-ext'),
            clear: document.getElementById('tm-er-clear'),
            bars: document.getElementById('tm-er-bars')
        };

        function getDifficultyFactor() {
            const s = state.tableSize === '9ft' ? 1.0 : (state.tableSize === '8ft' ? 0.94 : 0.88);
            const p = state.pocketSize === '4.25' ? 1.15 : (state.pocketSize === '4.5' ? 1.0 : 0.90);
            return (s * p).toFixed(2);
        }

        function renderClock() {
            const colorClass = remaining <= 5 ? 'text-red-400 animate-pulse' : (remaining <= 10 ? 'text-amber-300' : 'text-emerald-400');
            el.clock.className = `text-2xl font-black font-mono ${colorClass}`;
            el.clock.textContent = `${remaining}s`;
            el.miniClock.textContent = `${remaining}s`;
            el.start.textContent = running ? '⏸' : '▶';
            el.ext.disabled = extensionUsed;
            el.ext.classList.toggle('opacity-40', extensionUsed);
        }

        function renderMisses() {
            const labels = {
                punteria: 'Puntería / Corte',
                velocidad: 'Velocidad',
                efecto: 'Efecto / Deflexión',
                posicion: 'Posición'
            };
            const total = Object.values(state.misses).reduce((a, b) => a + b, 0);
            if (total === 0) {
                el.bars.innerHTML = '<p class="text-[11px] text-slate-400 text-center py-1">Registra fallos durante el examen para ver tu debilidad principal.</p>';
                return;
            }
            el.bars.innerHTML = Object.entries(labels).map(([key, label]) => {
                const count = state.misses[key] || 0;
                const pct = Math.round((count / total) * 100);
                return `
                    <div>
                        <div class="flex justify-between text-[10px] mb-0.5">
                            <span class="text-slate-200">${label}</span>
                            <span class="font-bold text-amber-300">${count} (${pct}%)</span>
                        </div>
                        <div class="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                            <div class="h-full bg-gradient-to-r from-amber-500 to-red-500" style="width:${pct}%"></div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        function render() {
            el.body.classList.toggle('hidden', !state.open);
            el.arrow.textContent = state.open ? '▼' : '▲';
            el.size.value = state.tableSize;
            el.pocket.value = state.pocketSize;
            el.limit.value = String(state.clockLimit);
            el.factor.textContent = `Dificultad x${getDifficultyFactor()}`;
            renderClock();
            renderMisses();
            saveState(state);
        }

        function stopClock() {
            running = false;
            clearInterval(timerId);
            timerId = null;
            renderClock();
        }

        el.toggle.addEventListener('click', () => { state.open = !state.open; render(); });
        el.size.addEventListener('change', (e) => { state.tableSize = e.target.value; render(); });
        el.pocket.addEventListener('change', (e) => { state.pocketSize = e.target.value; render(); });
        el.limit.addEventListener('change', (e) => {
            state.clockLimit = Number(e.target.value);
            stopClock();
            remaining = state.clockLimit;
            extensionUsed = false;
            render();
        });

        el.start.addEventListener('click', () => {
            if (running) {
                stopClock();
                return;
            }
            if (remaining <= 0) remaining = state.clockLimit;
            running = true;
            renderClock();
            timerId = setInterval(() => {
                remaining -= 1;
                if (remaining > 0 && remaining <= 5) beep(880, 0.08);
                if (remaining <= 0) {
                    remaining = 0;
                    beep(220, 0.35);
                    stopClock();
                } else {
                    renderClock();
                }
            }, 1000);
        });

        el.reset.addEventListener('click', () => {
            stopClock();
            remaining = state.clockLimit;
            extensionUsed = false;
            renderClock();
        });

        el.ext.addEventListener('click', () => {
            if (extensionUsed) return;
            extensionUsed = true;
            remaining += 30;
            beep(660, 0.12);
            renderClock();
        });

        bar.querySelectorAll('.tm-er-miss').forEach((btn) => {
            btn.addEventListener('click', () => {
                const key = btn.dataset.miss;
                state.misses[key] = (state.misses[key] || 0) + 1;
                render();
            });
        });

        el.clear.addEventListener('click', () => {
            state.misses = { punteria: 0, velocidad: 0, efecto: 0, posicion: 0 };
            render();
        });

        render();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mount);
    } else {
        mount();
    }
})();
