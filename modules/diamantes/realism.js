/* ==========================================
   TIRO MAESTRO - MODO REALISMO: SISTEMA DE DIAMANTES
   Física de paño, efecto lateral (English), troneras y calibración de mesa.
   ========================================== */

(function () {
    const STORAGE_KEY = 'tiroMaestro_diamantes_realism';
    const DEFAULTS = {
        cloth: 'standard',   // fast | standard | slow
        pocket: '4.5',       // 4.25 | 4.5 | 5.0
        english: 0,          // -2 .. +2 tips
        speed: 'medium',     // soft | medium | firm
        tableOffset: 0,      // -5 .. +5 diamonds
        tableSize: '9ft',    // 7ft | 8ft | 9ft
        open: false
    };

    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : { ...DEFAULTS };
        } catch (e) {
            return { ...DEFAULTS };
        }
    }

    function saveState(st) {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (e) {}
    }

    function computeCorrection(st) {
        // Ajuste aproximado real en diamantes sobre Base 50 / sistemas de bandas
        const clothDelta = st.cloth === 'fast' ? -2.0 : (st.cloth === 'slow' ? +2.5 : 0);
        const speedDelta = st.speed === 'soft' ? -1.5 : (st.speed === 'firm' ? +1.5 : 0);
        // Running (+) abre ángulo (acorta llegada -> restar en ataque), Hold-up (-) cierra ángulo
        const englishDelta = -(Number(st.english) * 2.2);
        const total = Number((clothDelta + speedDelta + englishDelta + Number(st.tableOffset)).toFixed(1));

        const diamondCm = st.tableSize === '9ft' ? 28.5 : (st.tableSize === '8ft' ? 25.4 : 22.2);
        const ballInDiamonds = (5.715 / diamondCm).toFixed(2);
        const pocketTolerance = st.pocket === '4.25' ? 'Muy exigente (Pro)' : (st.pocket === '4.5' ? 'Estándar torneo' : 'Permisiva (Recreativa)');

        return { total, ballInDiamonds, diamondCm, pocketTolerance };
    }

    function mount() {
        const anchor = document.querySelector('.global-options');
        if (!anchor || document.getElementById('tm-diamantes-realism')) return;

        let state = loadState();

        const wrapper = document.createElement('section');
        wrapper.id = 'tm-diamantes-realism';
        wrapper.className = 'w-full max-w-4xl px-4 mb-4';
        wrapper.innerHTML = `
            <div class="glass-panel rounded-2xl border border-emerald-500/30 overflow-hidden shadow-xl">
                <button id="tm-dr-toggle" type="button" class="w-full px-4 py-2.5 flex items-center justify-between text-left bg-slate-800/70 hover:bg-slate-800 transition-colors">
                    <span class="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-emerald-400 uppercase tracking-wider">
                        <span>⚙️ Física Real y Calibración de Mesa</span>
                        <span id="tm-dr-badge" class="px-2 py-0.5 rounded-full text-[10px] bg-slate-900 text-cyan-300 border border-cyan-500/30">0.0 diam.</span>
                    </span>
                    <span id="tm-dr-arrow" class="text-slate-300 text-xs font-bold">▼</span>
                </button>
                <div id="tm-dr-body" class="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                    <div class="bg-slate-900/70 rounded-xl p-3 border border-slate-700/70">
                        <label class="block text-slate-400 font-bold uppercase text-[10px] mb-1.5">Condición del Paño</label>
                        <select id="tm-dr-cloth" class="w-full bg-slate-800 text-white rounded-lg px-2.5 py-2 border border-slate-600 font-semibold">
                            <option value="fast">Rápido (Simonis 860 / Nuevo)</option>
                            <option value="standard">Estándar (Club)</option>
                            <option value="slow">Lento / Húmedo (Cierra ángulo)</option>
                        </select>
                        <label class="block text-slate-400 font-bold uppercase text-[10px] mt-2.5 mb-1.5">Mesa y Troneras</label>
                        <div class="grid grid-cols-2 gap-2">
                            <select id="tm-dr-size" class="bg-slate-800 text-white rounded-lg px-2 py-1.5 border border-slate-600 font-semibold">
                                <option value="9ft">9 pies</option>
                                <option value="8ft">8 pies</option>
                                <option value="7ft">7 pies</option>
                            </select>
                            <select id="tm-dr-pocket" class="bg-slate-800 text-white rounded-lg px-2 py-1.5 border border-slate-600 font-semibold">
                                <option value="4.25">4.25" Pro</option>
                                <option value="4.5">4.5" Torneo</option>
                                <option value="5.0">5.0" Club</option>
                            </select>
                        </div>
                    </div>

                    <div class="bg-slate-900/70 rounded-xl p-3 border border-slate-700/70">
                        <div class="flex items-center justify-between mb-1.5">
                            <span class="text-slate-400 font-bold uppercase text-[10px]">Efecto Lateral (English)</span>
                            <span id="tm-dr-eng-label" class="text-cyan-300 font-bold">Centro (0)</span>
                        </div>
                        <div class="flex items-center gap-2 mb-2.5">
                            <div class="w-10 h-10 rounded-full bg-slate-100 border-2 border-slate-400 relative shrink-0 shadow-inner">
                                <span id="tm-dr-tip-dot" class="w-2.5 h-2.5 rounded-full bg-red-600 absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all" style="left: 50%;"></span>
                            </div>
                            <input id="tm-dr-english" type="range" min="-2" max="2" step="0.5" class="w-full accent-cyan-400">
                        </div>
                        <label class="block text-slate-400 font-bold uppercase text-[10px] mb-1">Velocidad de Golpeo</label>
                        <div class="grid grid-cols-3 gap-1.5">
                            <button type="button" data-speed="soft" class="tm-dr-speed py-1.5 rounded-lg bg-slate-800 border border-slate-600 font-bold text-slate-200">Suave</button>
                            <button type="button" data-speed="medium" class="tm-dr-speed py-1.5 rounded-lg bg-slate-800 border border-slate-600 font-bold text-slate-200">Media</button>
                            <button type="button" data-speed="firm" class="tm-dr-speed py-1.5 rounded-lg bg-slate-800 border border-slate-600 font-bold text-slate-200">Fuerte</button>
                        </div>
                    </div>

                    <div class="bg-slate-900/70 rounded-xl p-3 border border-slate-700/70 flex flex-col justify-between">
                        <div>
                            <div class="flex items-center justify-between mb-1">
                                <span class="text-slate-400 font-bold uppercase text-[10px]">Calibración "Mi Mesa"</span>
                                <span id="tm-dr-offset-label" class="text-yellow-300 font-bold">0.0</span>
                            </div>
                            <input id="tm-dr-offset" type="range" min="-5" max="5" step="0.5" class="w-full accent-yellow-400 mb-2">
                        </div>
                        <div class="bg-slate-800/90 rounded-lg p-2.5 border border-cyan-500/30">
                            <p class="text-[10px] uppercase text-slate-400 font-bold">Compensación Sugerida</p>
                            <p id="tm-dr-result" class="text-lg font-black text-cyan-300 leading-tight">0.0 diamantes</p>
                            <p id="tm-dr-meta" class="text-[10px] text-slate-300 mt-1 leading-snug"></p>
                        </div>
                    </div>
                </div>
            </div>
        `;

        anchor.insertAdjacentElement('afterend', wrapper);

        const el = {
            toggle: document.getElementById('tm-dr-toggle'),
            body: document.getElementById('tm-dr-body'),
            arrow: document.getElementById('tm-dr-arrow'),
            badge: document.getElementById('tm-dr-badge'),
            cloth: document.getElementById('tm-dr-cloth'),
            size: document.getElementById('tm-dr-size'),
            pocket: document.getElementById('tm-dr-pocket'),
            english: document.getElementById('tm-dr-english'),
            engLabel: document.getElementById('tm-dr-eng-label'),
            tipDot: document.getElementById('tm-dr-tip-dot'),
            offset: document.getElementById('tm-dr-offset'),
            offsetLabel: document.getElementById('tm-dr-offset-label'),
            result: document.getElementById('tm-dr-result'),
            meta: document.getElementById('tm-dr-meta'),
            speeds: wrapper.querySelectorAll('.tm-dr-speed')
        };

        function render() {
            el.body.classList.toggle('hidden', !state.open);
            el.arrow.textContent = state.open ? '▲' : '▼';
            el.cloth.value = state.cloth;
            el.size.value = state.tableSize;
            el.pocket.value = state.pocket;
            el.english.value = state.english;
            el.offset.value = state.tableOffset;

            const engVal = Number(state.english);
            el.engLabel.textContent = engVal === 0 ? 'Centro (0)' : (engVal > 0 ? `Running +${engVal}` : `Hold-up ${engVal}`);
            el.tipDot.style.left = `${50 + engVal * 15}%`;

            const offVal = Number(state.tableOffset);
            el.offsetLabel.textContent = `${offVal > 0 ? '+' : ''}${offVal.toFixed(1)} diam.`;

            el.speeds.forEach((btn) => {
                const active = btn.dataset.speed === state.speed;
                btn.classList.toggle('bg-cyan-600', active);
                btn.classList.toggle('border-cyan-400', active);
                btn.classList.toggle('text-white', active);
            });

            const calc = computeCorrection(state);
            const sign = calc.total > 0 ? '+' : '';
            el.badge.textContent = `${sign}${calc.total} diam.`;
            el.result.textContent = `${sign}${calc.total} diamantes`;
            el.meta.textContent = `Bola 57.15 mm ≈ ${calc.ballInDiamonds} diam. (${calc.diamondCm} cm/diam) • Tronera: ${calc.pocketTolerance}.`;
            saveState(state);
        }

        el.toggle.addEventListener('click', () => { state.open = !state.open; render(); });
        el.cloth.addEventListener('change', (e) => { state.cloth = e.target.value; render(); });
        el.size.addEventListener('change', (e) => { state.tableSize = e.target.value; render(); });
        el.pocket.addEventListener('change', (e) => { state.pocket = e.target.value; render(); });
        el.english.addEventListener('input', (e) => { state.english = Number(e.target.value); render(); });
        el.offset.addEventListener('input', (e) => { state.tableOffset = Number(e.target.value); render(); });
        el.speeds.forEach((btn) => {
            btn.addEventListener('click', () => { state.speed = btn.dataset.speed; render(); });
        });

        render();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mount);
    } else {
        mount();
    }
})();
