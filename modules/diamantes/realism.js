/* ==========================================
   TIRO MAESTRO - MODO REALISMO: SISTEMA DE DIAMANTES
   Física de paño, efecto lateral (English), troneras y calibración de mesa.
   ========================================== */

(function () {
    function getDiamUserSlug() {
        try {
            const p = JSON.parse(localStorage.getItem('tiroMaestro_profile') || 'null');
            const name = p && p.activeUser ? String(p.activeUser).trim().toLowerCase() : '';
            return name ? name.replace(/[^a-z0-9áéíóúñ_-]/gi, '_') : '';
        } catch (e) { return ''; }
    }
    const BASE_STORAGE_KEY = 'tiroMaestro_diamantes_realism';
    function getStorageKey() {
        const slug = getDiamUserSlug();
        return slug ? `${BASE_STORAGE_KEY}__${slug}` : BASE_STORAGE_KEY;
    }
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
            const key = getStorageKey();
            let raw = localStorage.getItem(key);
            if (!raw && key !== BASE_STORAGE_KEY) raw = localStorage.getItem(BASE_STORAGE_KEY);
            return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : { ...DEFAULTS };
        } catch (e) {
            return { ...DEFAULTS };
        }
    }

    function saveState(st) {
        try { localStorage.setItem(getStorageKey(), JSON.stringify(st)); } catch (e) {}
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
                            <span class="text-slate-400 font-bold uppercase text-[10px]">Efecto Lateral</span>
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
                            <div class="bg-amber-950/40 border border-amber-500/35 rounded-lg p-2 mb-2 space-y-1">
                                <span class="block text-[9px] font-bold uppercase text-amber-300">🎯 Calibrar Mesa en 1 Tiro (Base 50)</span>
                                <span class="block text-[10px] text-slate-300 leading-tight">Tira <strong>50 → 30</strong> (debe caer en <strong>20</strong>). ¿Dónde cayó real?</span>
                                <div class="flex gap-1.5">
                                    <input id="tm-dr-cal-real" type="number" step="0.5" min="5" max="35" placeholder="Ej: 22" class="w-20 bg-slate-900 text-white px-2 py-1 rounded border border-slate-600 text-[11px] font-bold">
                                    <button id="tm-dr-cal-apply" type="button" class="flex-1 py-1 px-2 rounded bg-amber-600 hover:bg-amber-500 text-white font-bold text-[10px]">Aplicar Factor</button>
                                </div>
                                <p id="tm-dr-cal-msg" class="text-[10px] text-emerald-300 font-semibold hidden"></p>
                            </div>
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
            calReal: document.getElementById('tm-dr-cal-real'),
            calApply: document.getElementById('tm-dr-cal-apply'),
            calMsg: document.getElementById('tm-dr-cal-msg'),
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
            el.engLabel.textContent = engVal === 0 ? 'Centro (0)' : (engVal > 0 ? `A Favor +${engVal}` : `Contrario ${engVal}`);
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
        if (el.calApply) {
            el.calApply.addEventListener('click', () => {
                const real = parseFloat(el.calReal.value);
                if (isNaN(real)) return;
                // Teórico = 20. Si cayó en 22 (+2 largo/lento), compensación = +2; si cayó en 18 (-2 corto/rápido), -2.
                const delta = Math.max(-5, Math.min(5, Math.round((real - 20) * 2) / 2));
                state.tableOffset = delta;
                el.calMsg.classList.remove('hidden');
                el.calMsg.textContent = delta === 0
                    ? '✓ Mesa neutra (factor 0.0). Usa las fórmulas directas.'
                    : `✓ Factor mesa guardado: ${delta > 0 ? '+' : ''}${delta} (${delta > 0 ? 'mesa larga: compensa +' + delta : 'mesa corta: compensa ' + delta} en tu ataque).`;
                render();
            });
        }
        el.speeds.forEach((btn) => {
            btn.addEventListener('click', () => { state.speed = btn.dataset.speed; render(); });
        });

        render();
    }

    const QUICK_GUIDES = {
        'tab-simetria': {
            name: '1. Mitades',
            formula: '(Salida + Llegada) ÷ 2 = Ataque',
            salida: '🟡 SALIDA (Bola Blanca): cuenta de 0 (esquina derecha) a 8 (esquina izquierda) en tu banda.',
            llegada: '🟢 LLEGADA (Destino): lee el número de tu objetivo en la banda destino.',
            ataque: '🔵 ATAQUE: punto medio exacto en la banda opuesta. Golpe seco SIN efecto.',
            memory: 'Truco 5s: suma los 2 números y pártelos a la mitad. Ej: Salida 6 + Llegada 2 = 8 → mitad = 4.',
            svg: { s: [74, 78, 'SALIDA (0-8)'], a: [50, 12, 'ATAQUE (Mitad)'], l: [26, 78, 'LLEGADA'], path: 'M74,78 L50,12 L26,78' },
            genQuiz: () => {
                const s = [2, 4, 6, 8][Math.floor(Math.random() * 4)];
                const l = [0, 2, 4, 6][Math.floor(Math.random() * 4)];
                return { q: `Salida = ${s}  |  Llegada = ${l}  →  ¿Ataque?`, ans: (s + l) / 2, hint: `(${s} + ${l}) ÷ 2 = ${(s + l) / 2}` };
            }
        },
        'tab-triangulacion': {
            name: '2. Triangulación',
            formula: 'Igual altura = ½  •  Doble = ⅔  •  Mitad = ⅓',
            salida: '🟡 SALIDA (A): distancia de tu Bola Blanca a la banda de rebote (en diamantes).',
            llegada: '🟢 LLEGADA (B): distancia de la Bola Objetivo a la misma banda.',
            ataque: '🔵 ATAQUE: corta la separación (L) entre ambas bolas con esa fracción visual. Sin efecto.',
            memory: 'Truco 5s: olvida decimales. Si A=B apunta a la MITAD; si A es el doble de B apunta a 2/3; si es la mitad apunta a 1/3.',
            svg: { s: [24, 58, 'A (Blanca)'], a: [52, 86, 'ATAQUE (Banda)'], l: [80, 58, 'B (Objetivo)'], path: 'M24,58 L52,86 L80,58' },
            genQuiz: () => {
                const cases = [
                    { l: 6, a: 2, b: 2, ans: 3, hint: 'Alturas iguales (A=B) → mitad de 6 = 3' },
                    { l: 6, a: 4, b: 2, ans: 4, hint: 'A es el doble de B → 2/3 de 6 = 4' },
                    { l: 6, a: 2, b: 4, ans: 2, hint: 'A es la mitad de B → 1/3 de 6 = 2' },
                    { l: 4, a: 2, b: 2, ans: 2, hint: 'Alturas iguales (A=B) → mitad de 4 = 2' },
                    { l: 3, a: 1, b: 2, ans: 1, hint: 'A es la mitad de B → 1/3 de 3 = 1' }
                ];
                const c = cases[Math.floor(Math.random() * cases.length)];
                return { q: `Separación L=${c.l} | Alt. Blanca A=${c.a} | Alt. Obj B=${c.b} → ¿Desplazamiento?`, ans: c.ans, hint: c.hint };
            }
        },
        'tab-plus': {
            name: '3. Sistema Plus',
            formula: 'Llegada − Salida = Ataque  (ó Espacios ÷ 2)',
            salida: '🟡 SALIDA (Banda Larga Inferior): esquina izq = 0, cada diamante suma 10 (10, 20, 30, 40...).',
            llegada: '🟢 LLEGADA (Banda Larga Superior): misma escala de 10 en 10 hacia la derecha.',
            ataque: '🔵 ATAQUE (Banda Corta Izq.): resultado directo con Efecto 2–3 a favor.',
            memory: 'Truco 5s (Vallejo): cuenta cuántos espacios de diamante hay entre Salida y Llegada y divide entre 2. Ej: de 20 a 60 = 4 espacios → ataca al 2 (20).',
            svg: { s: [38, 86, 'SALIDA (10,20...)'], a: [10, 50, 'ATAQUE (Corta)'], l: [78, 12, 'LLEGADA (10,20...)'], path: 'M38,86 L10,50 L78,12' },
            genQuiz: () => {
                const s = [10, 20, 30][Math.floor(Math.random() * 3)];
                const diff = [10, 20, 30, 40][Math.floor(Math.random() * 4)];
                const l = s + diff;
                return { q: `Salida = ${s}  |  Llegada = ${l}  →  ¿Ataque en banda corta?`, ans: diff, hint: `${l} − ${s} = ${diff} (equivalente a ${diff / 10} espacios)` };
            }
        },
        'tab-sid': {
            name: '4. Sistema SID',
            formula: 'Salida × Llegada = Ataque',
            salida: '🟡 SALIDA (Bola Blanca): números simples del 1 al 8 en tu banda de salida.',
            llegada: '🟢 LLEGADA (Multiplicador): solo recuerda 4 claves: 0.5 (mitad), 1 (igual), 1.5 (+mitad), 2 (doble).',
            ataque: '🔵 ATAQUE (1ª Banda): multiplica en 3 segundos y golpea con efecto máximo a favor.',
            memory: 'Truco 5s: ×0.5 = mitad | ×1 = igual | ×1.5 = número + su mitad | ×2 = el doble. Ej: 4 × 1.5 = 4 + 2 = 6.',
            svg: { s: [30, 86, 'SALIDA (1-8)'], a: [62, 12, 'ATAQUE (S×L)'], l: [88, 56, 'LLEGADA (×0.5..2)'], path: 'M30,86 L62,12 L88,56' },
            genQuiz: () => {
                const s = [2, 4, 6, 8][Math.floor(Math.random() * 4)];
                const l = [0.5, 1, 1.5, 2][Math.floor(Math.random() * 4)];
                return { q: `Salida = ${s}  |  Llegada = ×${l}  →  ¿Ataque?`, ans: Number((s * l).toFixed(1)), hint: `${s} × ${l} = ${Number((s * l).toFixed(1))}` };
            }
        },
        'tab-base50': {
            name: '5. Base 50 (LKL)',
            formula: 'Salida − Llegada = Ataque',
            salida: '🟡 SALIDA (Tu esquina = 50): baja de 5 en 5 hacia el centro (50 → 45 → 40 → 35 → 30).',
            llegada: '🟢 LLEGADA 3ª Banda (Esquina = 0): sube de 10 en 10 por la banda larga (0, 10, 20, 30, 40).',
            ataque: '🔵 ATAQUE 1ª Banda (Superior): resta directa con Efecto 2–3 a favor.',
            memory: 'Truco 5s: memoriza solo 2 anclas: Esquina Salida = 50 y Esquina Llegada = 0. Ej: Salida 50 − Llegada 20 = Ataque 30.',
            svg: { s: [18, 86, 'SALIDA (Esq=50)'], a: [52, 12, 'ATAQUE 1R (S-L)'], l: [35, 86, 'LLEGADA 3R (0,10...)'], path: 'M18,86 L52,12 L90,48 L35,86' },
            genQuiz: () => {
                const s = [40, 45, 50, 60, 70][Math.floor(Math.random() * 5)];
                const l = [10, 20, 30][Math.floor(Math.random() * 3)];
                return { q: `Salida = ${s}  |  Llegada 3R = ${l}  →  ¿Ataque 1R?`, ans: s - l, hint: `${s} − ${l} = ${s - l}` };
            }
        }
    };

    function mountQuickMemory() {
        const anchor = document.getElementById('tm-diamantes-realism') || document.querySelector('.global-options');
        if (!anchor || document.getElementById('tm-diamantes-quick')) return;

        let open = true;
        let activeTab = (document.querySelector('.tab-content.active') || {}).id || 'tab-plus';
        let quiz = null;
        let quizTimer = null;
        let quizLeft = 10;

        const sec = document.createElement('section');
        sec.id = 'tm-diamantes-quick';
        sec.className = 'w-full max-w-4xl px-4 mb-4';
        sec.innerHTML = `
            <div class="glass-panel rounded-2xl border border-amber-500/40 overflow-hidden shadow-xl">
                <button id="tm-dq-toggle" type="button" class="w-full px-4 py-2.5 flex items-center justify-between text-left bg-slate-800/80 hover:bg-slate-800 transition-colors">
                    <span class="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-amber-300 uppercase tracking-wider">
                        <span>⚡ Guía Rápida (5–10s): Reconocer Salida y Llegada</span>
                        <span id="tm-dq-sys-badge" class="px-2 py-0.5 rounded-full text-[10px] bg-slate-900 text-amber-200 border border-amber-500/40">3. Sistema Plus</span>
                    </span>
                    <span id="tm-dq-arrow" class="text-slate-300 text-xs font-bold">▲</span>
                </button>
                <div id="tm-dq-body" class="p-3 sm:p-4 space-y-3 text-xs">
                    <div class="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
                        <!-- Mapa Visual de Salida / Llegada / Ataque -->
                        <div class="md:col-span-5 bg-slate-950/90 rounded-xl p-2.5 border border-slate-700 flex flex-col justify-between">
                            <div class="flex items-center justify-between mb-1">
                                <span class="text-[10px] font-bold uppercase text-cyan-300">🗺️ Mapa Mental en 2 Segundos</span>
                                <span class="text-[9px] text-slate-400">🟡 Salida • 🔵 Ataque • 🟢 Llegada</span>
                            </div>
                            <svg id="tm-dq-svg" viewBox="0 0 100 98" class="w-full h-32 rounded-lg bg-[#065f46] border-4 border-[#5c2b0e] shadow-inner"></svg>
                            <div class="mt-2 bg-amber-950/50 border border-amber-500/40 rounded-lg px-2.5 py-1.5 text-center">
                                <span class="block text-[9px] uppercase text-amber-300 font-bold">Fórmula Express (5–10 seg)</span>
                                <strong id="tm-dq-formula" class="text-sm sm:text-base font-black text-white font-mono"></strong>
                            </div>
                        </div>

                        <!-- 3 Claves Fáciles de Memorizar + Reto Mental 10s -->
                        <div class="md:col-span-7 flex flex-col justify-between gap-2">
                            <div class="bg-slate-900/80 rounded-xl p-2.5 border border-slate-700 space-y-1.5 leading-snug">
                                <p id="tm-dq-salida" class="text-yellow-200"></p>
                                <p id="tm-dq-llegada" class="text-emerald-200"></p>
                                <p id="tm-dq-ataque" class="text-cyan-200"></p>
                                <p id="tm-dq-memory" class="text-[11px] text-amber-300 font-semibold pt-1 border-t border-slate-700/80"></p>
                            </div>

                            <!-- Mini-Reto de Cálculo Mental + Contrarreloj 10 Flashcards -->
                            <div class="bg-indigo-950/50 rounded-xl p-2.5 border border-indigo-500/40 space-y-2">
                                <div class="flex flex-wrap items-center justify-between gap-1.5">
                                    <span class="text-[10px] font-bold uppercase text-indigo-300">⏱️ Flashcards Contrarreloj <span id="tm-dq-best" class="text-emerald-300 font-normal"></span></span>
                                    <div class="flex items-center gap-1.5">
                                        <select id="tm-dq-secs" class="bg-slate-900 text-amber-300 border border-slate-600 rounded px-1.5 py-0.5 text-[10px] font-bold">
                                            <option value="5">5s</option>
                                            <option value="8">8s</option>
                                            <option value="10" selected>10s</option>
                                        </select>
                                        <span id="tm-dq-timer" class="text-[11px] font-mono font-black text-amber-300 hidden">10s</span>
                                        <button id="tm-dq-quiz-btn" type="button" class="px-2 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-bold text-[10px]">🎲 1 Tiro</button>
                                        <button id="tm-dq-rush-btn" type="button" class="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px]">🏆 Reto 10 Tiros</button>
                                    </div>
                                </div>
                                <div id="tm-dq-quiz-box" class="hidden space-y-1.5">
                                    <div class="flex items-center justify-between text-[10px] text-slate-300">
                                        <span id="tm-dq-rush-prog" class="font-bold text-cyan-300"></span>
                                        <span id="tm-dq-rush-score" class="font-bold text-emerald-300"></span>
                                    </div>
                                    <p id="tm-dq-quiz-q" class="font-bold text-white text-xs"></p>
                                    <div class="flex gap-1.5">
                                        <input id="tm-dq-quiz-in" type="number" step="0.5" placeholder="Tu respuesta..." class="flex-1 bg-slate-900 text-white px-2.5 py-1.5 rounded-lg border border-slate-600 text-xs font-bold focus:border-emerald-400 focus:outline-none">
                                        <button id="tm-dq-quiz-check" type="button" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs">✓ Comprobar</button>
                                    </div>
                                    <p id="tm-dq-quiz-fb" class="text-[11px] font-bold"></p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        anchor.insertAdjacentElement('afterend', sec);

        const qEl = {
            toggle: document.getElementById('tm-dq-toggle'),
            body: document.getElementById('tm-dq-body'),
            arrow: document.getElementById('tm-dq-arrow'),
            sysBadge: document.getElementById('tm-dq-sys-badge'),
            svg: document.getElementById('tm-dq-svg'),
            formula: document.getElementById('tm-dq-formula'),
            salida: document.getElementById('tm-dq-salida'),
            llegada: document.getElementById('tm-dq-llegada'),
            ataque: document.getElementById('tm-dq-ataque'),
            memory: document.getElementById('tm-dq-memory'),
            timer: document.getElementById('tm-dq-timer'),
            secsSel: document.getElementById('tm-dq-secs'),
            bestLbl: document.getElementById('tm-dq-best'),
            quizBtn: document.getElementById('tm-dq-quiz-btn'),
            rushBtn: document.getElementById('tm-dq-rush-btn'),
            rushProg: document.getElementById('tm-dq-rush-prog'),
            rushScore: document.getElementById('tm-dq-rush-score'),
            quizBox: document.getElementById('tm-dq-quiz-box'),
            quizQ: document.getElementById('tm-dq-quiz-q'),
            quizIn: document.getElementById('tm-dq-quiz-in'),
            quizCheck: document.getElementById('tm-dq-quiz-check'),
            quizFb: document.getElementById('tm-dq-quiz-fb')
        };

        const BASE_FLASH_KEY = 'tiroMaestro_diamantes_flashcards';
        function getFlashKey() {
            const slug = getDiamUserSlug();
            return slug ? `${BASE_FLASH_KEY}__${slug}` : BASE_FLASH_KEY;
        }
        let rushMode = false;
        let rushIndex = 0;
        let rushHits = 0;
        let rushTotalMs = 0;
        let qStartedAt = 0;
        const RUSH_TOTAL = 10;

        function loadFlashBest() {
            try {
                const k = getFlashKey();
                let raw = localStorage.getItem(k);
                if (!raw && k !== BASE_FLASH_KEY) raw = localStorage.getItem(BASE_FLASH_KEY);
                return raw ? JSON.parse(raw) : { bestScore: 0, bestAvgSec: 0, sessions: 0 };
            }
            catch (e) { return { bestScore: 0, bestAvgSec: 0, sessions: 0 }; }
        }
        function renderFlashBest() {
            const b = loadFlashBest();
            if (qEl.bestLbl) {
                qEl.bestLbl.textContent = b.sessions > 0 ? `(Récord: ${b.bestScore}/10 • ${b.bestAvgSec}s/tiro)` : '';
            }
        }
        renderFlashBest();

        function stopQuizTimer() {
            if (quizTimer) { clearInterval(quizTimer); quizTimer = null; }
        }

        function renderGuide(tabId) {
            activeTab = QUICK_GUIDES[tabId] ? tabId : 'tab-plus';
            const g = QUICK_GUIDES[activeTab];
            qEl.body.classList.toggle('hidden', !open);
            qEl.arrow.textContent = open ? '▲' : '▼';
            qEl.sysBadge.textContent = g.name;
            qEl.formula.textContent = g.formula;
            qEl.salida.textContent = g.salida;
            qEl.llegada.textContent = g.llegada;
            qEl.ataque.textContent = g.ataque;
            qEl.memory.textContent = `🧠 ${g.memory}`;

            const { s, a, l, path } = g.svg;
            qEl.svg.innerHTML = `
                <rect x="6" y="6" width="88" height="86" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="0.8" stroke-dasharray="2,2"/>
                <path d="${path}" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="3,2"/>
                <circle cx="${s[0]}" cy="${s[1]}" r="4.5" fill="#facc15" stroke="#0f172a" stroke-width="1.2"/>
                <text x="${Math.max(18, Math.min(82, s[0]))}" y="${s[1] > 50 ? s[1] - 7 : s[1] + 10}" text-anchor="middle" fill="#fef08a" font-size="6.2" font-weight="bold">${s[2]}</text>
                <circle cx="${a[0]}" cy="${a[1]}" r="4.5" fill="#38bdf8" stroke="#0f172a" stroke-width="1.2"/>
                <text x="${Math.max(20, Math.min(80, a[0]))}" y="${a[1] < 25 ? a[1] + 11 : a[1] - 7}" text-anchor="middle" fill="#bae6fd" font-size="6.2" font-weight="bold">${a[2]}</text>
                <circle cx="${l[0]}" cy="${l[1]}" r="4.5" fill="#34d399" stroke="#0f172a" stroke-width="1.2"/>
                <text x="${Math.max(20, Math.min(80, l[0]))}" y="${l[1] > 60 ? l[1] - 7 : l[1] + 10}" text-anchor="middle" fill="#a7f3d0" font-size="6.2" font-weight="bold">${l[2]}</text>
            `;
        }

        function launchQuestion() {
            stopQuizTimer();
            const keys = Object.keys(QUICK_GUIDES);
            const useTab = rushMode ? keys[Math.floor(Math.random() * keys.length)] : activeTab;
            const g = QUICK_GUIDES[useTab];
            quiz = g.genQuiz();
            const maxSecs = Number(qEl.secsSel ? qEl.secsSel.value : 10) || 10;
            quizLeft = maxSecs;
            qStartedAt = performance.now();

            qEl.quizBox.classList.remove('hidden');
            qEl.rushProg.textContent = rushMode ? `⚡ Flashcard ${rushIndex + 1}/${RUSH_TOTAL} • ${g.name}` : `Práctica rápida • ${g.name}`;
            qEl.rushScore.textContent = rushMode ? `Aciertos: ${rushHits}/${rushIndex}` : '';
            qEl.quizQ.textContent = quiz.q;
            qEl.quizIn.value = '';
            qEl.quizFb.textContent = '';
            qEl.timer.classList.remove('hidden');
            qEl.timer.textContent = `${quizLeft}s`;
            qEl.quizIn.focus();

            quizTimer = setInterval(() => {
                quizLeft -= 1;
                qEl.timer.textContent = `${quizLeft}s`;
                if (quizLeft <= 0) {
                    stopQuizTimer();
                    rushTotalMs += maxSecs * 1000;
                    qEl.quizFb.className = 'text-[11px] font-bold text-amber-300';
                    qEl.quizFb.textContent = `⏱️ Tiempo: era ${quiz.ans} (${quiz.hint})`;
                    if (rushMode) advanceRush();
                }
            }, 1000);
        }

        function advanceRush() {
            rushIndex += 1;
            if (rushIndex >= RUSH_TOTAL) {
                rushMode = false;
                const avgSec = Number((rushTotalMs / RUSH_TOTAL / 1000).toFixed(1));
                const prev = loadFlashBest();
                const updated = {
                    bestScore: Math.max(prev.bestScore || 0, rushHits),
                    bestAvgSec: (rushHits >= (prev.bestScore || 0)) ? avgSec : (prev.bestAvgSec || avgSec),
                    sessions: (prev.sessions || 0) + 1,
                    lastScore: rushHits,
                    lastAvgSec: avgSec,
                    date: new Date().toLocaleDateString()
                };
                try { localStorage.setItem(getFlashKey(), JSON.stringify(updated)); } catch (e) {}
                renderFlashBest();
                qEl.rushScore.textContent = `Final: ${rushHits}/${RUSH_TOTAL}`;
                qEl.quizFb.className = 'text-xs font-black text-emerald-300';
                qEl.quizFb.textContent = `🏆 ¡Reto completado! ${rushHits}/${RUSH_TOTAL} aciertos • Velocidad media: ${avgSec}s/tiro.`;
            } else {
                setTimeout(launchQuestion, 900);
            }
        }

        function startQuiz() {
            rushMode = false;
            rushIndex = 0;
            rushHits = 0;
            rushTotalMs = 0;
            launchQuestion();
        }

        function startRush() {
            rushMode = true;
            rushIndex = 0;
            rushHits = 0;
            rushTotalMs = 0;
            launchQuestion();
        }

        function checkQuiz() {
            if (!quiz) return;
            const val = parseFloat(qEl.quizIn.value);
            if (isNaN(val)) return;
            stopQuizTimer();
            const elapsedMs = Math.max(300, performance.now() - qStartedAt);
            const elapsedSec = (elapsedMs / 1000).toFixed(1);
            const ok = Math.abs(val - quiz.ans) < 0.05;
            if (rushMode) {
                rushTotalMs += elapsedMs;
                if (ok) rushHits += 1;
            }
            qEl.quizFb.className = ok ? 'text-[11px] font-bold text-emerald-400' : 'text-[11px] font-bold text-rose-400';
            qEl.quizFb.textContent = ok
                ? `✅ ¡Exacto en ${elapsedSec}s! ${quiz.hint}`
                : `❌ Era ${quiz.ans}. Regla rápida: ${quiz.hint}`;
            if (rushMode) advanceRush();
        }

        qEl.toggle.addEventListener('click', () => { open = !open; renderGuide(activeTab); });
        qEl.quizBtn.addEventListener('click', startQuiz);
        if (qEl.rushBtn) qEl.rushBtn.addEventListener('click', startRush);
        qEl.quizCheck.addEventListener('click', checkQuiz);
        qEl.quizIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') checkQuiz(); });

        // Sincronizar automáticamente cuando el usuario cambia de pestaña de sistema
        if (typeof window.switchTab === 'function' && !window.switchTab._tmWrapped) {
            const origSwitch = window.switchTab;
            const wrapped = function (id) {
                const res = origSwitch.apply(this, arguments);
                stopQuizTimer();
                qEl.quizBox.classList.add('hidden');
                qEl.timer.classList.add('hidden');
                renderGuide(id);
                return res;
            };
            wrapped._tmWrapped = true;
            window.switchTab = wrapped;
        }

        renderGuide(activeTab);

        // Acceso directo desde el Plan Semanal (#tm-action=flashcards)
        function handleDiamantesAction() {
            if ((window.location.hash || '').includes('tm-action=flashcards')) {
                open = true;
                renderGuide(activeTab);
                sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
                startRush();
            }
        }
        handleDiamantesAction();
        window.addEventListener('hashchange', handleDiamantesAction);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => { mount(); mountQuickMemory(); });
    } else {
        mount();
        mountQuickMemory();
    }
})();
