/* ==========================================
   TIRO MAESTRO - MODO REALISMO: TÉCNICA
   Cadencia de 4 tiempos, Test de Ojo Dominante y Espejo de Alineación con Cámara.
   ========================================== */

(function () {
    const STORAGE_KEY = 'tiroMaestro_tecnica_realism';
    const DEFAULTS = {
        backswingMs: 650,
        pauseCueMs: 350,
        setPauseMs: 550,
        followMs: 300,
        dominantEye: 'center', // right | left | center
        open: false
    };

    const EYE_GUIDES = {
        right: 'Ojo Derecho dominante: alinea la varilla ligeramente bajo tu ojo derecho (no en el centro exacto de la barbilla) para ver la línea real sin paralaje.',
        left: 'Ojo Izquierdo dominante: desplaza tu cabeza levemente para que tu ojo izquierdo quede directamente sobre la varilla del taco.',
        center: 'Visión Central equilibrada: centra la barbilla directamente sobre la varilla, con ambos ojos a igual distancia de la línea de tiro.'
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

    function tone(freq, dur) {
        try {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return;
            const ctx = new AC();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.value = freq;
            gain.gain.value = 0.08;
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + dur);
        } catch (e) {}
    }

    function mount() {
        if (document.getElementById('tm-tecnica-realism')) return;

        let state = loadState();
        let cadenceRunning = false;
        let cadenceTimeout = null;
        let cameraStream = null;

        const panel = document.createElement('div');
        panel.id = 'tm-tecnica-realism';
        panel.className = 'fixed bottom-3 left-3 right-3 sm:left-auto sm:right-4 sm:w-[420px] z-40';
        panel.innerHTML = `
            <div class="bg-slate-900/95 text-white border border-purple-500/40 rounded-2xl shadow-2xl backdrop-blur-md overflow-hidden">
                <button id="tm-tr-toggle" type="button" class="w-full px-3.5 py-2 flex items-center justify-between text-xs font-bold bg-slate-800/90 hover:bg-slate-800">
                    <span class="text-purple-300">🎯 Biomecánica Pro: Cadencia 4T, Ojo y Cámara</span>
                    <span id="tm-tr-arrow" class="text-slate-300">▲</span>
                </button>
                <div id="tm-tr-body" class="p-3 space-y-3 text-xs max-h-[70vh] overflow-y-auto">
                    <!-- Cadencia 4 tiempos -->
                    <div class="bg-slate-800/80 rounded-xl p-2.5 border border-slate-700">
                        <div class="flex items-center justify-between mb-2">
                            <span class="font-bold uppercase text-[10px] text-purple-300">Cadencia Real de 4 Tiempos</span>
                            <button id="tm-tr-play" type="button" class="px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 font-bold text-[11px]">▶ Iniciar</button>
                        </div>
                        <div class="grid grid-cols-2 gap-2 mb-2 text-[11px]">
                            <label>Atrás (<span id="tm-v-back">650</span>ms)<input id="tm-r-back" type="range" min="300" max="1200" step="50" class="w-full accent-purple-400"></label>
                            <label>Pausa bola (<span id="tm-v-cue">350</span>ms)<input id="tm-r-cue" type="range" min="150" max="800" step="50" class="w-full accent-purple-400"></label>
                            <label>Set/Pause (<span id="tm-v-set">550</span>ms)<input id="tm-r-set" type="range" min="200" max="1200" step="50" class="w-full accent-emerald-400"></label>
                            <label>Follow (<span id="tm-v-fol">300</span>ms)<input id="tm-r-fol" type="range" min="150" max="600" step="50" class="w-full accent-amber-400"></label>
                        </div>
                        <div id="tm-tr-phase" class="text-center py-1.5 rounded-lg bg-slate-950 font-bold text-emerald-300 border border-slate-700">
                            Listo para practicar ritmo suave
                        </div>
                    </div>

                    <!-- Test Ojo Dominante -->
                    <div class="bg-slate-800/80 rounded-xl p-2.5 border border-slate-700">
                        <p class="font-bold uppercase text-[10px] text-purple-300 mb-1">Guía de Ojo Dominante</p>
                        <p class="text-[11px] text-slate-300 mb-2">Forma un triángulo con tus manos extendidas, enfoca un objeto y cierra un ojo a la vez; el ojo que mantiene el objeto centrado es tu dominante.</p>
                        <div class="grid grid-cols-3 gap-1.5 mb-2">
                            <button type="button" data-eye="left" class="tm-tr-eye py-1.5 rounded-lg bg-slate-900 border border-slate-600 font-bold">Izquierdo</button>
                            <button type="button" data-eye="center" class="tm-tr-eye py-1.5 rounded-lg bg-slate-900 border border-slate-600 font-bold">Central</button>
                            <button type="button" data-eye="right" class="tm-tr-eye py-1.5 rounded-lg bg-slate-900 border border-slate-600 font-bold">Derecho</button>
                        </div>
                        <p id="tm-tr-eye-guide" class="text-[11px] text-emerald-300 leading-snug"></p>
                    </div>

                    <!-- Espejo con Cámara -->
                    <div class="bg-slate-800/80 rounded-xl p-2.5 border border-slate-700">
                        <div class="flex items-center justify-between mb-2">
                            <span class="font-bold uppercase text-[10px] text-purple-300">Espejo de Alineación (Cámara)</span>
                            <button id="tm-tr-cam-btn" type="button" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-bold text-[11px]">📷 Activar</button>
                        </div>
                        <div id="tm-tr-cam-wrap" class="hidden relative rounded-xl overflow-hidden bg-black aspect-video border border-slate-600">
                            <video id="tm-tr-video" autoplay playsinline muted class="w-full h-full object-cover"></video>
                            <!-- Líneas guía de alineación (codo, barbilla y varilla) -->
                            <div class="pointer-events-none absolute inset-0">
                                <div class="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-0.5 bg-emerald-400/85"></div>
                                <div class="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-0.5 bg-amber-400/60"></div>
                                <span class="absolute bottom-1.5 left-2 text-[10px] bg-black/60 px-1.5 py-0.5 rounded text-emerald-300">Alinea codo, barbilla y taco con la línea verde</span>
                            </div>
                        </div>
                        <p id="tm-tr-cam-msg" class="text-[11px] text-slate-400">Usa la cámara para verificar si tu codo se desvía lateralmente al golpear.</p>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(panel);

        const el = {
            toggle: document.getElementById('tm-tr-toggle'),
            body: document.getElementById('tm-tr-body'),
            arrow: document.getElementById('tm-tr-arrow'),
            play: document.getElementById('tm-tr-play'),
            phase: document.getElementById('tm-tr-phase'),
            rBack: document.getElementById('tm-r-back'),
            rCue: document.getElementById('tm-r-cue'),
            rSet: document.getElementById('tm-r-set'),
            rFol: document.getElementById('tm-r-fol'),
            vBack: document.getElementById('tm-v-back'),
            vCue: document.getElementById('tm-v-cue'),
            vSet: document.getElementById('tm-v-set'),
            vFol: document.getElementById('tm-v-fol'),
            eyeGuide: document.getElementById('tm-tr-eye-guide'),
            eyeBtns: panel.querySelectorAll('.tm-tr-eye'),
            camBtn: document.getElementById('tm-tr-cam-btn'),
            camWrap: document.getElementById('tm-tr-cam-wrap'),
            video: document.getElementById('tm-tr-video'),
            camMsg: document.getElementById('tm-tr-cam-msg')
        };

        function stopCadence() {
            cadenceRunning = false;
            clearTimeout(cadenceTimeout);
            el.play.textContent = '▶ Iniciar';
            el.phase.textContent = 'Listo para practicar ritmo suave';
        }

        function runStep(index) {
            if (!cadenceRunning) return;
            const steps = [
                { label: '1. Péndulo atrás suave...', ms: state.backswingMs, freq: 440 },
                { label: '2. Pausa en bola blanca (apunta)', ms: state.pauseCueMs, freq: 520 },
                { label: '3. PAUSA FINAL ATRÁS (Set / Pause)', ms: state.setPauseMs, freq: 660 },
                { label: '4. ¡ACELERA Y FOLLOW-THROUGH!', ms: state.followMs, freq: 880 }
            ];
            const s = steps[index % steps.length];
            el.phase.textContent = s.label;
            tone(s.freq, 0.08);
            cadenceTimeout = setTimeout(() => runStep(index + 1), s.ms);
        }

        function stopCamera() {
            if (cameraStream) {
                cameraStream.getTracks().forEach((t) => t.stop());
                cameraStream = null;
            }
            el.video.srcObject = null;
            el.camWrap.classList.add('hidden');
            el.camBtn.textContent = '📷 Activar';
        }

        function render() {
            el.body.classList.toggle('hidden', !state.open);
            el.arrow.textContent = state.open ? '▼' : '▲';
            el.rBack.value = state.backswingMs;
            el.rCue.value = state.pauseCueMs;
            el.rSet.value = state.setPauseMs;
            el.rFol.value = state.followMs;
            el.vBack.textContent = state.backswingMs;
            el.vCue.textContent = state.pauseCueMs;
            el.vSet.textContent = state.setPauseMs;
            el.vFol.textContent = state.followMs;
            el.eyeGuide.textContent = EYE_GUIDES[state.dominantEye];
            el.eyeBtns.forEach((b) => {
                const active = b.dataset.eye === state.dominantEye;
                b.classList.toggle('bg-purple-600', active);
                b.classList.toggle('border-purple-400', active);
            });
            saveState(state);
        }

        el.toggle.addEventListener('click', () => { state.open = !state.open; render(); });
        el.rBack.addEventListener('input', (e) => { state.backswingMs = Number(e.target.value); render(); });
        el.rCue.addEventListener('input', (e) => { state.pauseCueMs = Number(e.target.value); render(); });
        el.rSet.addEventListener('input', (e) => { state.setPauseMs = Number(e.target.value); render(); });
        el.rFol.addEventListener('input', (e) => { state.followMs = Number(e.target.value); render(); });

        el.play.addEventListener('click', () => {
            if (cadenceRunning) {
                stopCadence();
            } else {
                cadenceRunning = true;
                el.play.textContent = '⏹ Detener';
                runStep(0);
            }
        });

        el.eyeBtns.forEach((b) => {
            b.addEventListener('click', () => { state.dominantEye = b.dataset.eye; render(); });
        });

        el.camBtn.addEventListener('click', async () => {
            if (cameraStream) {
                stopCamera();
                return;
            }
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                el.camMsg.textContent = 'Tu navegador o entorno no soporta acceso a cámara.';
                return;
            }
            try {
                cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
                el.video.srcObject = cameraStream;
                el.camWrap.classList.remove('hidden');
                el.camBtn.textContent = '⏹ Detener';
                el.camMsg.textContent = 'Cámara activa. Mantén tu cabeza y codo alineados con la guía.';
            } catch (err) {
                el.camMsg.textContent = 'Permiso de cámara denegado o no disponible.';
            }
        });

        window.addEventListener('beforeunload', () => {
            stopCadence();
            stopCamera();
        });

        render();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mount);
    } else {
        mount();
    }
})();
