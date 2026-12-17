/* ==========================================
   TIRO MAESTRO - EVALUADOR DE TIRO RECTO Y TÉCNICA CON CÁMARA
   - Selector de cámara (Trasera / Frontal) + Pantalla Full para cámara
   - Grabación configurable de 10 a 15 seg con reproducción compatible (MP4/WebM)
   - Cámara lenta (0.25x / 0.5x / 1x) + descarga de video
   - Evaluación automática por video: Head Lift, Sway, Nivel, Quiet Eye y Error de Paralaje real
   - Doble Calibración (Tiro Corto vs. Tiro Largo)
   ========================================== */

(function () {
    function getAimUserSlug() {
        try {
            const p = JSON.parse(localStorage.getItem('tiroMaestro_profile') || 'null');
            const name = p && p.activeUser ? String(p.activeUser).trim().toLowerCase() : '';
            return name ? name.replace(/[^a-z0-9áéíóúñ_-]/gi, '_') : '';
        } catch (e) { return ''; }
    }
    const BASE_STORAGE_KEY = 'tiroMaestro_aim_trainer';
    const BASE_VISION_KEY = 'tiroMaestro_tecnica_realism';
    function getStorageKey() {
        const slug = getAimUserSlug();
        return slug ? `${BASE_STORAGE_KEY}__${slug}` : BASE_STORAGE_KEY;
    }
    function getVisionKey() {
        const slug = getAimUserSlug();
        return slug ? `${BASE_VISION_KEY}__${slug}` : BASE_VISION_KEY;
    }

    const DEFAULTS = {
        straightTest: { left: 0, center: 0, right: 0, headLifts: 0, avgScore: 0, evaluatedShots: 0 },
        shortProfile: null,
        longProfile: null,
        recSeconds: 12
    };

    function loadState() {
        try {
            const key = getStorageKey();
            let raw = localStorage.getItem(key);
            if (!raw && key !== BASE_STORAGE_KEY) raw = localStorage.getItem(BASE_STORAGE_KEY);
            if (!raw) return JSON.parse(JSON.stringify(DEFAULTS));
            const p = JSON.parse(raw);
            return {
                ...DEFAULTS,
                ...p,
                straightTest: { ...DEFAULTS.straightTest, ...(p.straightTest || {}) }
            };
        } catch (e) {
            return JSON.parse(JSON.stringify(DEFAULTS));
        }
    }

    function saveState(st) {
        try { localStorage.setItem(getStorageKey(), JSON.stringify(st)); } catch (e) {}
    }

    function getCurrentVisionResult() {
        try {
            const vk = getVisionKey();
            let raw = localStorage.getItem(vk);
            if (!raw && vk !== BASE_VISION_KEY) raw = localStorage.getItem(BASE_VISION_KEY);
            const p = raw ? JSON.parse(raw) : null;
            return p && p.visionResult ? p.visionResult : null;
        } catch (e) {
            return null;
        }
    }

    function pickBestVideoMime() {
        if (typeof window.MediaRecorder === 'undefined') return '';
        const candidates = [
            'video/mp4;codecs=avc1',
            'video/mp4',
            'video/webm;codecs=vp8',
            'video/webm;codecs=vp9',
            'video/webm'
        ];
        for (const m of candidates) {
            try {
                if (MediaRecorder.isTypeSupported(m)) return m;
            } catch (e) {}
        }
        return '';
    }

    function beep(freq, dur) {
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
        const body = document.getElementById('tm-tr-body');
        if (!body || document.getElementById('tm-aim-trainer-box')) return;

        const Engine = window.TiroMaestroVisionEngine;
        let state = loadState();

        let stream = null;
        let facing = 'environment'; // Cámara trasera principal por defecto en celular
        let selectedDeviceId = '';
        let mirror = false;
        let isCamFull = false;
        let loopId = null;
        let mediaRecorder = null;
        let recordedChunks = [];
        let lastVideoUrl = null;
        let isRecording = false;
        let recStartTime = 0;
        let recTimerId = null;
        let countdownId = null;
        let lastShotEval = null;

        let telemetry = [];
        let smoothL = null, smoothR = null;

        const analysisCanvas = document.createElement('canvas');
        analysisCanvas.width = 200;
        analysisCanvas.height = 150;
        const analysisCtx = analysisCanvas.getContext('2d', { willReadFrequently: true });

        const section = document.createElement('div');
        section.id = 'tm-aim-trainer-box';
        section.className = 'space-y-3';
        section.innerHTML = `
            <!-- EVALUADOR DE TIRO RECTO Y TÉCNICA CON CÁMARA -->
            <div class="bg-slate-800/90 rounded-xl p-2.5 border border-cyan-500/45 space-y-2.5">
                <div class="flex items-center justify-between gap-2">
                    <div>
                        <span class="font-bold uppercase text-[10px] text-cyan-300 block">🎥 Test de Tiro Recto y Técnica con Cámara</span>
                        <span class="text-[10px] text-slate-400">Graba 10–15s y evalúa Paralaje real, Levant. Cabeza, Balanceo y Mirada Fija</span>
                    </div>
                    <button id="tm-st-reset" type="button" class="text-[10px] text-red-400 hover:underline font-bold shrink-0">↺ Reiniciar</button>
                </div>

                <!-- Controles principales de cámara y duración -->
                <div class="flex flex-wrap gap-1.5 items-center">
                    <button id="tm-st-cam-btn" type="button" class="flex-1 min-w-[120px] py-1.5 px-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 font-bold text-[11px]">📷 Activar Cámara</button>
                    <select id="tm-st-angle" class="py-1.5 px-2 rounded-lg bg-slate-900 text-cyan-300 border border-slate-600 text-[11px] font-bold" title="Ángulo de cámara">
                        <option value="front">📐 Frontal (Paralaje)</option>
                        <option value="side">💪 Lateral (Péndulo)</option>
                    </select>
                    <select id="tm-st-duration" class="py-1.5 px-2 rounded-lg bg-slate-900 text-white border border-slate-600 text-[11px] font-bold" title="Duración de grabación">
                        <option value="10">10 seg</option>
                        <option value="12">12 seg</option>
                        <option value="15">15 seg</option>
                    </select>
                    <label class="flex items-center gap-1 py-1.5 px-2 rounded-lg bg-slate-900 border border-slate-600 text-[10px] font-bold text-cyan-200 cursor-pointer" title="Guía y órdenes por voz en tiempo real">
                        <input id="tm-st-voice" type="checkbox" checked class="accent-cyan-400"> 🔊 Voz
                    </label>
                    <button id="tm-st-voice-test" type="button" class="py-1.5 px-2 rounded-lg bg-slate-700 hover:bg-cyan-600 text-[10px] font-bold" title="Probar y activar voz en celular">▶ Voz</button>
                </div>

                <!-- Barra de cámara activa (Trasera/Frontal + Selector + Full Cámara + Grabar) -->
                <div id="tm-st-cam-bar" class="hidden space-y-1.5">
                    <div class="flex flex-wrap gap-1.5">
                        <select id="tm-st-cam-select" class="flex-1 min-w-[130px] bg-slate-900 text-white rounded-lg px-2 py-1.5 border border-slate-600 text-[11px] font-semibold">
                            <option value="">Cámara trasera / automática</option>
                        </select>
                        <button id="tm-st-flip-btn" type="button" class="py-1.5 px-2.5 rounded-lg bg-slate-700 hover:bg-slate-600 font-bold text-[11px]" title="Cambiar entre cámara trasera y frontal">🔄 Trasera/Frontal</button>
                        <button id="tm-st-full-btn" type="button" class="py-1.5 px-2.5 rounded-lg bg-slate-700 hover:bg-slate-600 font-bold text-[11px]" title="Cámara a pantalla completa">⛶ Full Cámara</button>
                    </div>
                    <div class="flex gap-1.5">
                        <button id="tm-st-rec-btn" type="button" class="flex-1 py-2 px-2.5 rounded-lg bg-red-600 hover:bg-red-500 font-bold text-[11px]">🔴 Grabar Tiro</button>
                        <button id="tm-st-delay-btn" type="button" class="flex-1 py-2 px-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 font-bold text-[11px]">⏱️ 3s + Grabar</button>
                    </div>
                </div>

                <!-- Vista en vivo + Canvas de análisis (soporta Pantalla Full real) -->
                <div id="tm-st-live-wrap" class="hidden relative rounded-xl overflow-hidden bg-black aspect-video border border-cyan-500/50">
                    <video id="tm-st-video" autoplay playsinline muted class="w-full h-full object-cover"></video>
                    <canvas id="tm-st-canvas" class="pointer-events-none absolute inset-0 w-full h-full"></canvas>
                    <span id="tm-st-countdown" class="hidden pointer-events-none absolute inset-0 flex items-center justify-center text-6xl font-black text-yellow-400 bg-black/40">3</span>
                    <div id="tm-st-rec-badge" class="hidden pointer-events-none absolute top-2 left-2 px-2.5 py-1 rounded-full bg-red-600 text-white text-[11px] font-black animate-pulse">● GRABANDO 0.0s</div>
                    <!-- Controles flotantes solo en modo Pantalla Full de cámara -->
                    <div id="tm-st-full-hud" class="hidden absolute bottom-4 left-3 right-3 z-20 flex flex-wrap justify-center gap-2">
                        <button id="tm-st-full-flip" type="button" class="px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-600 text-white text-xs font-bold">🔄 Cambiar Cámara</button>
                        <button id="tm-st-full-rec" type="button" class="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-black shadow-lg">🔴 Grabar</button>
                        <button id="tm-st-full-delay" type="button" class="px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold">⏱️ 3s</button>
                        <button id="tm-st-full-exit" type="button" class="px-3 py-2 rounded-xl bg-slate-800/90 border border-slate-500 text-white text-xs font-bold">✕ Salir Full</button>
                    </div>
                </div>

                <!-- Reproductor de repetición en cámara lenta + Evaluación automática por video -->
                <div id="tm-st-review-wrap" class="hidden space-y-2 bg-slate-950/90 p-2.5 rounded-xl border border-emerald-500/40">
                    <div class="flex flex-wrap items-center justify-between gap-1.5">
                        <span class="text-[10px] font-bold uppercase text-emerald-300">🎬 Repetición y Evaluación del Video</span>
                        <div class="flex items-center gap-1">
                            <button type="button" data-rate="0.25" class="tm-st-rate px-1.5 py-0.5 rounded bg-slate-800 hover:bg-cyan-600 text-[10px] font-bold">0.25x</button>
                            <button type="button" data-rate="0.5" class="tm-st-rate px-1.5 py-0.5 rounded bg-cyan-600 text-[10px] font-bold">0.5x</button>
                            <button type="button" data-rate="1" class="tm-st-rate px-1.5 py-0.5 rounded bg-slate-800 hover:bg-cyan-600 text-[10px] font-bold">1x</button>
                            <a id="tm-st-dl-video" href="#" download="tiro-maestro-tiro-recto.mp4" class="px-2 py-0.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold no-underline">⬇ Video</a>
                        </div>
                    </div>
                    <video id="tm-st-replay" controls playsinline muted loop preload="auto" class="w-full rounded-lg bg-black max-h-60"></video>
                    <p id="tm-st-video-warn" class="hidden text-[10px] text-amber-300"></p>

                    <div id="tm-st-eval-grid" class="grid grid-cols-2 gap-1.5 text-[10px]"></div>
                    <p id="tm-st-eval-summary" class="text-[11px] font-semibold text-cyan-200 leading-snug"></p>
                </div>

                <!-- Resultado de la bola tras el tiro grabado -->
                <div>
                    <p class="text-[10px] text-slate-300 mb-1.5 font-semibold">Resultado de la bola objetivo (cruza con la evaluación del video):</p>
                    <div class="grid grid-cols-3 gap-1.5">
                        <button id="tm-st-left" type="button" class="py-2 rounded-lg bg-amber-700/85 hover:bg-amber-600 font-bold text-[11px]">⬅️ Falló Izq</button>
                        <button id="tm-st-center" type="button" class="py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-bold text-[11px]">🎯 Entró Centro</button>
                        <button id="tm-st-right" type="button" class="py-2 rounded-lg bg-amber-700/85 hover:bg-amber-600 font-bold text-[11px]">➡️ Falló Der</button>
                    </div>
                </div>

                <div class="grid grid-cols-4 gap-1 text-center text-[10px] bg-slate-950 rounded-lg p-1.5 border border-slate-700 font-bold">
                    <span class="text-amber-300">Izq: <strong id="tm-st-c-left">0</strong></span>
                    <span class="text-emerald-400">Centro: <strong id="tm-st-c-center">0</strong></span>
                    <span class="text-amber-300">Der: <strong id="tm-st-c-right">0</strong></span>
                    <span class="text-pink-400">L.Cabeza: <strong id="tm-st-c-hl">0</strong></span>
                </div>
                <div class="flex gap-1.5">
                    <button id="tm-st-undo" type="button" class="py-1.5 px-3 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-100 font-bold text-[11px] transition-colors">
                        ↩ Deshacer
                    </button>
                    <button id="tm-st-reset-main" type="button" class="flex-1 py-1.5 rounded-lg bg-red-900/70 hover:bg-red-700 border border-red-500/50 text-red-100 font-bold text-[11px] transition-colors">
                        ↺ Reiniciar Resultados de Tiros Rectos
                    </button>
                </div>
                <p id="tm-st-diag" class="text-[11px] text-cyan-200 leading-snug bg-slate-950/80 p-2 rounded-lg border border-slate-700"></p>
            </div>

            <!-- Doble Calibración: Tiro Corto vs. Tiro Largo -->
            <div class="bg-slate-800/85 rounded-xl p-2.5 border border-amber-500/35 space-y-2">
                <div class="flex items-center justify-between gap-2">
                    <span class="font-bold uppercase text-[10px] text-amber-300 block">📏 Doble Calibración: Tiro Corto vs. Tiro Largo</span>
                    <button id="tm-prof-reset" type="button" class="text-[10px] text-red-400 hover:underline font-bold">↺ Reiniciar</button>
                </div>
                <div class="grid grid-cols-2 gap-1.5">
                    <button id="tm-dc-save-short" type="button" class="py-1.5 px-2 rounded-lg bg-slate-700 hover:bg-emerald-600 font-bold text-[10px]">💾 Guardar como Corto</button>
                    <button id="tm-dc-save-long" type="button" class="py-1.5 px-2 rounded-lg bg-slate-700 hover:bg-cyan-600 font-bold text-[10px]">💾 Guardar como Largo</button>
                </div>
                <div class="grid grid-cols-2 gap-1.5 text-[10px]">
                    <div class="bg-slate-950 rounded-lg p-2 border border-slate-700">
                        <span class="text-slate-400 block">Tiro Corto (&lt;60 cm)</span>
                        <strong id="tm-dc-short-val" class="text-emerald-400">Sin guardar</strong>
                    </div>
                    <div class="bg-slate-950 rounded-lg p-2 border border-slate-700">
                        <span class="text-slate-400 block">Tiro Largo (&gt;1.8 m)</span>
                        <strong id="tm-dc-long-val" class="text-cyan-400">Sin guardar</strong>
                    </div>
                </div>
                <p id="tm-dc-diff" class="text-[10px] text-amber-200 font-semibold"></p>
            </div>
        `;

        body.appendChild(section);

        const el = {
            camBtn: document.getElementById('tm-st-cam-btn'),
            durationSel: document.getElementById('tm-st-duration'),
            camBar: document.getElementById('tm-st-cam-bar'),
            camSelect: document.getElementById('tm-st-cam-select'),
            flipBtn: document.getElementById('tm-st-flip-btn'),
            fullBtn: document.getElementById('tm-st-full-btn'),
            recBtn: document.getElementById('tm-st-rec-btn'),
            delayBtn: document.getElementById('tm-st-delay-btn'),
            liveWrap: document.getElementById('tm-st-live-wrap'),
            video: document.getElementById('tm-st-video'),
            canvas: document.getElementById('tm-st-canvas'),
            countdown: document.getElementById('tm-st-countdown'),
            recBadge: document.getElementById('tm-st-rec-badge'),
            fullHud: document.getElementById('tm-st-full-hud'),
            fullFlip: document.getElementById('tm-st-full-flip'),
            fullRec: document.getElementById('tm-st-full-rec'),
            fullDelay: document.getElementById('tm-st-full-delay'),
            fullExit: document.getElementById('tm-st-full-exit'),
            reviewWrap: document.getElementById('tm-st-review-wrap'),
            replay: document.getElementById('tm-st-replay'),
            videoWarn: document.getElementById('tm-st-video-warn'),
            dlVideo: document.getElementById('tm-st-dl-video'),
            rateBtns: section.querySelectorAll('.tm-st-rate'),
            evalGrid: document.getElementById('tm-st-eval-grid'),
            evalSummary: document.getElementById('tm-st-eval-summary'),
            btnLeft: document.getElementById('tm-st-left'),
            btnCenter: document.getElementById('tm-st-center'),
            btnRight: document.getElementById('tm-st-right'),
            btnReset: document.getElementById('tm-st-reset'),
            cLeft: document.getElementById('tm-st-c-left'),
            cCenter: document.getElementById('tm-st-c-center'),
            cRight: document.getElementById('tm-st-c-right'),
            cHL: document.getElementById('tm-st-c-hl'),
            diag: document.getElementById('tm-st-diag'),
            saveShort: document.getElementById('tm-dc-save-short'),
            saveLong: document.getElementById('tm-dc-save-long'),
            shortVal: document.getElementById('tm-dc-short-val'),
            longVal: document.getElementById('tm-dc-long-val'),
            diff: document.getElementById('tm-dc-diff')
        };

        el.durationSel.value = String(state.recSeconds || 12);

        const stCamPlaceholder = document.createComment('tm-st-cam-placeholder');
        function setCamFull(enable) {
            isCamFull = enable;
            if (enable) {
                if (el.liveWrap.parentNode && el.liveWrap.parentNode !== document.body) {
                    el.liveWrap.parentNode.insertBefore(stCamPlaceholder, el.liveWrap);
                    document.body.appendChild(el.liveWrap);
                }
                el.liveWrap.className = 'fixed inset-0 z-[9999] bg-black w-screen h-[100dvh] rounded-none border-none overflow-hidden';
                el.fullHud.classList.remove('hidden');
            } else {
                if (stCamPlaceholder.parentNode) {
                    stCamPlaceholder.parentNode.insertBefore(el.liveWrap, stCamPlaceholder);
                    stCamPlaceholder.parentNode.removeChild(stCamPlaceholder);
                }
                el.liveWrap.className = 'relative rounded-xl overflow-hidden bg-black aspect-video border border-cyan-500/50';
                el.fullHud.classList.add('hidden');
            }
            if (window.parent && window.parent !== window) {
                window.parent.postMessage({ type: 'tiro-maestro:immersive', active: enable }, '*');
            }
        }

        async function populateCameras() {
            if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
            try {
                const devices = await navigator.mediaDevices.enumerateDevices();
                const cams = devices.filter((d) => d.kind === 'videoinput');
                el.camSelect.innerHTML = '';
                cams.forEach((cam, idx) => {
                    const opt = document.createElement('option');
                    opt.value = cam.deviceId;
                    opt.textContent = cam.label || `Cámara ${idx + 1}`;
                    if (selectedDeviceId && cam.deviceId === selectedDeviceId) opt.selected = true;
                    el.camSelect.appendChild(opt);
                });
            } catch (e) {}
        }

        function stopCamera(keepFull = false) {
            if (!keepFull && isCamFull) setCamFull(false);
            clearInterval(countdownId);
            clearTimeout(recTimerId);
            if (mediaRecorder && mediaRecorder.state === 'recording') {
                try { mediaRecorder.stop(); } catch (e) {}
            }
            isRecording = false;
            if (loopId) { cancelAnimationFrame(loopId); loopId = null; }
            if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
            el.video.srcObject = null;
            if (!keepFull) {
                el.liveWrap.classList.add('hidden');
                el.camBar.classList.add('hidden');
                el.camBtn.textContent = '📷 Activar Cámara';
            }
            el.recBadge.classList.add('hidden');
        }

        let camAngle = 'front';
        let voiceEnabled = true;
        let lastSpokenAim = '';
        let lastSpokenAimAt = 0;
        let sideTelemetry = [];
        let sideSmoothElbowY = null;
        let sideSmoothAngle = 0;
        let sideReadyFrames = 0;
        let sideReadyAnnounced = false;
        let sideBaseElbowY = null;
        let sideDropAlertFrames = 0;

        const angleSel = document.getElementById('tm-st-angle');
        const voiceChk = document.getElementById('tm-st-voice');
        if (angleSel) {
            angleSel.addEventListener('change', (e) => {
                camAngle = e.target.value;
                sideSmoothElbowY = null;
                sideReadyFrames = 0;
                sideReadyAnnounced = false;
                sideBaseElbowY = null;
                if (camAngle === 'side') {
                    speakAim('Vista lateral activada. Ubica tu codo en la línea amarilla y el taco horizontal en la línea verde.', true);
                }
            });
        }
        let aimVoices = [];
        let aimActiveUtt = null;
        let aimSpeechUnlocked = false;
        function loadAimVoices() {
            if (typeof window.speechSynthesis === 'undefined') return;
            try { aimVoices = window.speechSynthesis.getVoices() || []; } catch (e) {}
        }
        if (typeof window.speechSynthesis !== 'undefined') {
            loadAimVoices();
            window.speechSynthesis.onvoiceschanged = loadAimVoices;
        }
        function unlockAimSpeech() {
            if (aimSpeechUnlocked) return;
            aimSpeechUnlocked = true;
            if (typeof window.speechSynthesis === 'undefined') return;
            try {
                loadAimVoices();
                const u = new SpeechSynthesisUtterance('');
                u.volume = 0; u.lang = 'es-ES';
                window.speechSynthesis.speak(u);
            } catch (e) {}
        }
        if (voiceChk) {
            voiceChk.addEventListener('change', (e) => {
                voiceEnabled = e.target.checked;
                if (voiceEnabled) {
                    unlockAimSpeech();
                    speakAim('Guía por voz activada.', true);
                } else {
                    if (window.parent && window.parent !== window) window.parent.postMessage({ type: 'tiro-maestro:speak-cancel' }, '*');
                    if (typeof window.speechSynthesis !== 'undefined') window.speechSynthesis.cancel();
                }
            });
        }
        const voiceTestBtn = document.getElementById('tm-st-voice-test');
        if (voiceTestBtn) {
            voiceTestBtn.addEventListener('click', () => {
                voiceEnabled = true;
                if (voiceChk) voiceChk.checked = true;
                unlockAimSpeech();
                speakAim('Voz activada. Ubica tu codo en la línea amarilla y el taco horizontal.', true);
            });
        }

        function speakAim(text, force = false) {
            if (!voiceEnabled || !text) return;
            const now = performance.now();
            if (!force) {
                if (text === lastSpokenAim && now - lastSpokenAimAt < 4500) return;
                if (now - lastSpokenAimAt < 2300) return;
            }
            lastSpokenAim = text;
            lastSpokenAimAt = now;
            if (window.parent && window.parent !== window) {
                window.parent.postMessage({ type: 'tiro-maestro:speak', text, force: !!force }, '*');
                return;
            }
            if (typeof window.speechSynthesis === 'undefined') return;
            const synth = window.speechSynthesis;
            const doSpeak = () => {
                try {
                    if (synth.paused) synth.resume();
                    if (!aimVoices.length) loadAimVoices();
                    const v = aimVoices.find((x) => /^es-(CO|MX|US|ES|419)/i.test(x.lang))
                           || aimVoices.find((x) => /^es/i.test(x.lang)) || null;
                    const u = new SpeechSynthesisUtterance(text);
                    if (v) u.voice = v;
                    u.lang = v ? v.lang : 'es-ES';
                    u.rate = 1.02;
                    u.volume = 1;
                    aimActiveUtt = u;
                    u.onend = u.onerror = () => { if (aimActiveUtt === u) aimActiveUtt = null; };
                    synth.speak(u);
                } catch (e) {}
            };
            try {
                if (force && (synth.speaking || synth.pending)) {
                    synth.cancel();
                    setTimeout(doSpeak, 70);
                } else {
                    doSpeak();
                }
            } catch (e) {}
        }

        // Detector en tiempo real de nivel de codo y taco horizontal por gradientes verticales
        function analyzeSideFrame(ctx, w, h) {
            const img = ctx.getImageData(0, 0, w, h).data;
            const luma = (x, y) => {
                const i = (y * w + x) * 4;
                return img[i] * 0.299 + img[i + 1] * 0.587 + img[i + 2] * 0.114;
            };
            const bandCentroidY = (x0, x1, y0, y1) => {
                let sumW = 0, sumY = 0;
                for (let y = y0; y < y1; y += 2) {
                    for (let x = x0; x < x1; x += 3) {
                        const g = Math.abs(luma(x, Math.min(h - 1, y + 1)) - luma(x, Math.max(0, y - 1)));
                        if (g > 18) {
                            sumW += g;
                            sumY += y * g;
                        }
                    }
                }
                return sumW > 120 ? (sumY / sumW) / h : null;
            };

            const elbowY = bandCentroidY(Math.round(w * 0.42), Math.round(w * 0.64), Math.round(h * 0.18), Math.round(h * 0.52));
            const cueLY = bandCentroidY(Math.round(w * 0.16), Math.round(w * 0.38), Math.round(h * 0.54), Math.round(h * 0.84));
            const cueRY = bandCentroidY(Math.round(w * 0.52), Math.round(w * 0.76), Math.round(h * 0.54), Math.round(h * 0.84));
            if (elbowY === null || cueLY === null || cueRY === null) return null;

            const dxPx = (0.64 - 0.27) * w;
            const dyPx = (cueRY - cueLY) * h;
            const cueAngleDeg = Number(((Math.atan2(dyPx, dxPx) * 180) / Math.PI).toFixed(1));
            return { elbowY, cueLY, cueRY, cueAngleDeg };
        }

        function evaluateTelemetry() {
            if (camAngle === 'side') {
                if (sideTelemetry.length < 4) {
                    el.evalGrid.innerHTML = '<div class="col-span-2 text-amber-300">No se detectó suficiente movimiento lateral. Graba de perfil con buena iluminación sobre tu brazo y taco.</div>';
                    el.evalSummary.textContent = 'Coloca la cámara de perfil a 1.5–2 m viendo tu codo, antebrazo y taco completos.';
                    return;
                }
                const firstN = Math.max(2, Math.floor(sideTelemetry.length * 0.25));
                const baseElbow = sideTelemetry.slice(0, firstN).reduce((a, f) => a + f.elbowY, 0) / firstN;
                const maxElbowY = Math.max(...sideTelemetry.map((f) => f.elbowY));
                const dropPct = Number((Math.max(0, maxElbowY - baseElbow) * 100).toFixed(1));
                const hasElbowDrop = dropPct > 4.2;

                const avgAngle = Number((sideTelemetry.reduce((a, f) => a + f.cueAngleDeg, 0) / sideTelemetry.length).toFixed(1));
                const absAvgAngle = Math.abs(avgAngle);
                const cueLevelOk = absAvgAngle <= 4.5;

                const elbowHeightErrPct = Number((Math.abs(baseElbow - 0.36) * 100).toFixed(1));
                const elbowPosOk = elbowHeightErrPct <= 6.5;

                const alignedFrames = sideTelemetry.filter((f) => f.aligned).length;
                const alignedPct = Math.round((alignedFrames / sideTelemetry.length) * 100);

                let score = 100;
                if (hasElbowDrop) score -= Math.min(35, Math.round((dropPct - 4) * 5));
                if (!cueLevelOk) score -= Math.min(25, Math.round((absAvgAngle - 4) * 4));
                if (!elbowPosOk) score -= Math.min(15, Math.round((elbowHeightErrPct - 6) * 2));
                if (alignedPct < 55) score -= Math.round((55 - alignedPct) * 0.35);
                score = Math.max(20, Math.min(100, score));

                el.evalGrid.innerHTML = `
                    <div class="bg-slate-900 rounded-lg p-1.5 border border-yellow-500/40">
                        <span class="text-slate-400 block">Estabilidad Codo</span>
                        <strong class="${hasElbowDrop ? 'text-red-400' : 'text-emerald-400'}">${hasElbowDrop ? `❌ Cayó ${dropPct}%` : `✅ Firme (${dropPct}%)`}</strong>
                    </div>
                    <div class="bg-slate-900 rounded-lg p-1.5 border border-emerald-500/40">
                        <span class="text-slate-400 block">Nivel del Taco</span>
                        <strong class="${cueLevelOk ? 'text-emerald-400' : 'text-amber-400'}">${avgAngle > 0 ? '+' : ''}${avgAngle}° ${cueLevelOk ? '✅ Horizontal' : '⚠️ Inclinado'}</strong>
                    </div>
                    <div class="bg-slate-900 rounded-lg p-1.5 border border-cyan-500/40">
                        <span class="text-slate-400 block">Tiempo en Punto Ideal</span>
                        <strong class="${alignedPct >= 55 ? 'text-cyan-300' : 'text-amber-300'}">${alignedPct}% alineado</strong>
                    </div>
                    <div class="bg-slate-900 rounded-lg p-1.5 border border-purple-500/40">
                        <span class="text-slate-400 block">Nota Técnica Lateral</span>
                        <strong class="${score >= 85 ? 'text-emerald-400' : (score >= 65 ? 'text-amber-300' : 'text-red-400')}">${score} / 100 pts</strong>
                    </div>
                `;

                const recs = [];
                if (hasElbowDrop) {
                    recs.push(`🔧 Calibra tu codo: bajó ${dropPct}% antes del impacto (Elbow Drop). Mantén el brazo superior quieto y haz un backswing más corto y suave.`);
                }
                if (!cueLevelOk) {
                    recs.push(avgAngle < 0
                        ? `🔧 Calibra el taco: culata alta (${avgAngle}°). Baja tu postura 2–3 cm o alarga tu puente a 22–25 cm para dejar el taco paralelo al paño.`
                        : `🔧 Calibra el taco: puente alto (+${avgAngle}°). Baja ligeramente la mano del puente para nivelar el taco horizontal.`);
                }
                if (!elbowPosOk) {
                    recs.push(baseElbow > 0.36
                        ? '🔧 Altura de codo baja: súbelo hasta la línea amarilla para lograr péndulo limpio a 90°.'
                        : '🔧 Altura de codo alta: relaja el hombro y baja el codo hacia la línea amarilla.');
                }
                if (recs.length === 0) {
                    recs.push('✅ ¡Técnica lateral excelente! Codo firme sin caída y taco horizontal en plano. Mantén esa pausa antes de acelerar.');
                }

                el.evalSummary.textContent = recs.join(' ');
                speakAim(score >= 85 ? `Evaluación lista. ${score} puntos. Técnica lateral excelente.` : `Evaluación lista. ${score} puntos. ${hasElbowDrop ? 'Corrige la caída de codo.' : 'Nivela el taco horizontal.'}`, true);
                render();
                return;
            }
            if (telemetry.length < 5) {
                lastShotEval = null;
                el.evalGrid.innerHTML = '<div class="col-span-2 text-amber-300">No se detectó el rostro con suficiente claridad en el video. Asegura buena luz frontal.</div>';
                el.evalSummary.textContent = 'Revisa la repetición en cámara lenta arriba.';
                return;
            }

            const baseCount = Math.max(3, Math.floor(telemetry.length * 0.25));
            const baseSlice = telemetry.slice(0, baseCount);
            const baseY = baseSlice.reduce((a, t) => a + t.midY, 0) / baseCount;
            const baseX = baseSlice.reduce((a, t) => a + t.midX, 0) / baseCount;
            const avgHalfIpd = telemetry.reduce((a, t) => a + t.halfIpd, 0) / telemetry.length;

            let maxLiftNorm = 0, maxSwayNorm = 0, steadyCount = 0, tiltSum = 0, offsetMmSum = 0;

            for (let i = 0; i < telemetry.length; i++) {
                const t = telemetry[i];
                const lift = baseY - t.midY;
                if (lift > maxLiftNorm) maxLiftNorm = lift;
                const sway = Math.abs(t.midX - baseX);
                if (sway > maxSwayNorm) maxSwayNorm = sway;
                tiltSum += Math.abs(t.tiltDeg);
                offsetMmSum += t.offsetMm;
                if (i > 0) {
                    const stepMove = Math.hypot(t.midX - telemetry[i - 1].midX, t.midY - telemetry[i - 1].midY);
                    if (stepMove < 0.014) steadyCount += 1;
                }
            }

            const liftPct = Number((maxLiftNorm * 100).toFixed(1));
            const hasHeadLift = liftPct > 2.8;
            const swayMm = Number(((maxSwayNorm / Math.max(0.02, avgHalfIpd)) * 31.5).toFixed(1));
            const hasSway = swayMm > 5.0;
            const avgTilt = Number((tiltSum / telemetry.length).toFixed(1));
            const headLevelOk = avgTilt <= 3.5;
            const quietEyePct = Math.round((steadyCount / Math.max(1, telemetry.length - 1)) * 100);
            const avgOffsetMm = Number((offsetMmSum / telemetry.length).toFixed(1));

            // Error de paralaje REAL medido por video contra tu Centro de Visión calibrado
            const savedVC = getCurrentVisionResult();
            const targetMm = savedVC ? savedVC.offsetMm : 0;
            const parallaxErrorMm = Number((avgOffsetMm - targetMm).toFixed(1));
            const hasParallaxErr = Math.abs(parallaxErrorMm) > 3.5;

            let score = 100;
            if (hasHeadLift) score -= Math.min(35, Math.round((liftPct - 2.5) * 6));
            if (hasSway) score -= Math.min(20, Math.round((swayMm - 4) * 3));
            if (hasParallaxErr) score -= Math.min(20, Math.round((Math.abs(parallaxErrorMm) - 3) * 3));
            if (!headLevelOk) score -= Math.min(15, Math.round((avgTilt - 3) * 4));
            if (quietEyePct < 70) score -= Math.round((70 - quietEyePct) * 0.25);
            score = Math.max(20, Math.min(100, score));

            lastShotEval = { score, hasHeadLift, liftPct, hasSway, swayMm, avgTilt, headLevelOk, quietEyePct, avgOffsetMm, parallaxErrorMm, hasParallaxErr };

            const st = state.straightTest;
            if (hasHeadLift) st.headLifts = (st.headLifts || 0) + 1;
            const prevN = st.evaluatedShots || 0;
            st.avgScore = Math.round(((st.avgScore || 0) * prevN + score) / (prevN + 1));
            st.evaluatedShots = prevN + 1;
            saveState(state);

            el.evalGrid.innerHTML = `
                <div class="bg-slate-900 rounded-lg p-1.5 border border-slate-700">
                    <span class="text-slate-400 block">Error de Paralaje (Video)</span>
                    <strong class="${hasParallaxErr ? 'text-amber-400' : 'text-emerald-400'}">${parallaxErrorMm > 0 ? '+' : ''}${parallaxErrorMm} mm ${hasParallaxErr ? '⚠️ Desviado' : '✅ En eje'}</strong>
                </div>
                <div class="bg-slate-900 rounded-lg p-1.5 border border-slate-700">
                    <span class="text-slate-400 block">Head Lift (Cabeza)</span>
                    <strong class="${hasHeadLift ? 'text-red-400' : 'text-emerald-400'}">${hasHeadLift ? `❌ Subió ${liftPct}%` : `✅ Firme (${liftPct}%)`}</strong>
                </div>
                <div class="bg-slate-900 rounded-lg p-1.5 border border-slate-700">
                    <span class="text-slate-400 block">Sway / Nivel / Quiet</span>
                    <strong class="${hasSway || !headLevelOk ? 'text-amber-400' : 'text-cyan-300'}">±${swayMm}mm • ${avgTilt}° • ${quietEyePct}%</strong>
                </div>
                <div class="bg-slate-900 rounded-lg p-1.5 border border-slate-700">
                    <span class="text-slate-400 block">Nota Técnica</span>
                    <strong class="${score >= 85 ? 'text-emerald-400' : (score >= 65 ? 'text-amber-300' : 'text-red-400')}">${score} / 100 pts</strong>
                </div>
            `;

            const tips = [];
            if (hasParallaxErr) tips.push(`Paralaje real de ${parallaxErrorMm > 0 ? '+' : ''}${parallaxErrorMm} mm respecto a tu Centro de Visión (${targetMm} mm).`);
            if (hasHeadLift) tips.push('Levantaste la cabeza antes de terminar el follow-through.');
            if (hasSway) tips.push(`Desvío lateral de cabeza de ${swayMm} mm.`);
            if (!headLevelOk) tips.push(`Cabeza inclinada ${avgTilt}°.`);
            if (tips.length === 0) tips.push('¡Tiro biomecánicamente limpio! Sin paralaje ni Head Lift.');

            el.evalSummary.textContent = tips.join(' ');
            render();
        }

        function startRecording() {
            if (!stream || isRecording) return;
            const maxSec = Number(el.durationSel.value) || 12;
            state.recSeconds = maxSec;
            saveState(state);

            isRecording = true;
            telemetry = [];
            sideTelemetry = [];
            sideReadyFrames = 0;
            sideReadyAnnounced = false;
            sideBaseElbowY = null;
            recordedChunks = [];
            recStartTime = performance.now();
            el.recBadge.classList.remove('hidden');
            el.recBtn.textContent = '⏹ Detener';
            el.fullRec.textContent = '⏹ Detener';
            el.reviewWrap.classList.add('hidden');
            el.videoWarn.classList.add('hidden');
            beep(880, 0.1);

            const chosenMime = pickBestVideoMime();
            if (typeof window.MediaRecorder !== 'undefined') {
                try {
                    mediaRecorder = chosenMime ? new MediaRecorder(stream, { mimeType: chosenMime }) : new MediaRecorder(stream);
                    mediaRecorder.ondataavailable = (ev) => {
                        if (ev.data && ev.data.size > 0) recordedChunks.push(ev.data);
                    };
                    mediaRecorder.onstop = () => {
                        if (isCamFull) setCamFull(false);
                        el.reviewWrap.classList.remove('hidden');
                        if (recordedChunks.length > 0) {
                            const finalMime = (mediaRecorder && mediaRecorder.mimeType) || chosenMime || 'video/webm';
                            const ext = finalMime.includes('mp4') ? 'mp4' : 'webm';
                            if (lastVideoUrl) URL.revokeObjectURL(lastVideoUrl);
                            const blob = new Blob(recordedChunks, { type: finalMime });
                            lastVideoUrl = URL.createObjectURL(blob);

                            el.replay.pause();
                            el.replay.muted = true;
                            el.replay.src = lastVideoUrl;
                            el.replay.load();
                            el.replay.onloadedmetadata = () => {
                                el.replay.playbackRate = 0.5;
                                el.replay.play().catch(() => {});
                            };
                            el.replay.onerror = () => {
                                el.videoWarn.textContent = 'Tu navegador no pudo reproducir el formato directamente, pero puedes descargarlo con "⬇ Video".';
                                el.videoWarn.classList.remove('hidden');
                            };
                            el.dlVideo.href = lastVideoUrl;
                            el.dlVideo.download = `tiro-maestro-tiro-recto.${ext}`;
                        }
                        evaluateTelemetry();
                    };
                    // Sin timeslice pequeño para evitar archivos WebM corruptos en algunos celulares
                    mediaRecorder.start();
                } catch (e) {
                    mediaRecorder = null;
                }
            }

            recTimerId = setTimeout(() => stopRecording(), maxSec * 1000);
        }

        function stopRecording() {
            if (!isRecording) return;
            clearTimeout(recTimerId);
            isRecording = false;
            el.recBadge.classList.add('hidden');
            el.recBtn.textContent = '🔴 Grabar Tiro';
            el.fullRec.textContent = '🔴 Grabar';
            beep(520, 0.12);

            if (mediaRecorder && mediaRecorder.state === 'recording') {
                mediaRecorder.stop();
            } else {
                if (isCamFull) setCamFull(false);
                el.reviewWrap.classList.remove('hidden');
                evaluateTelemetry();
            }
        }

        let lastTick = 0;
        function drawLoop(ts) {
            if (!stream) { loopId = null; return; }
            loopId = requestAnimationFrame(drawLoop);
            if (ts - lastTick < 90) return;
            lastTick = ts;

            const v = el.video;
            if (!v.videoWidth || !v.videoHeight) return;

            analysisCtx.save();
            analysisCtx.clearRect(0, 0, analysisCanvas.width, analysisCanvas.height);
            if (mirror) { analysisCtx.translate(analysisCanvas.width, 0); analysisCtx.scale(-1, 1); }
            analysisCtx.drawImage(v, 0, 0, analysisCanvas.width, analysisCanvas.height);
            analysisCtx.restore();

            const c = el.canvas;
            if (c.width !== c.clientWidth || c.height !== c.clientHeight) {
                c.width = c.clientWidth || 640;
                c.height = c.clientHeight || 360;
            }
            const ctx = c.getContext('2d');
            const W = c.width, H = c.height;
            ctx.clearRect(0, 0, W, H);

            if (camAngle === 'side') {
                // Guías biomecánicas + Evaluación en Tiempo Real de Codo y Taco Horizontal
                const elbowY = H * 0.36;
                const cueY = H * 0.68;
                const plumbX = W * 0.52;

                const sDet = analyzeSideFrame(analysisCtx, analysisCanvas.width, analysisCanvas.height);
                let liveMsg = 'Ubícate de perfil: codo en línea amarilla y taco en línea verde';
                let allSideOk = false;

                if (sDet) {
                    if (sideSmoothElbowY === null) {
                        sideSmoothElbowY = sDet.elbowY;
                        sideSmoothAngle = sDet.cueAngleDeg;
                    } else {
                        const elbowMove = Math.abs(sDet.elbowY - sideSmoothElbowY);
                        sideSmoothElbowY += (sDet.elbowY - sideSmoothElbowY) * 0.35;
                        sideSmoothAngle += (sDet.cueAngleDeg - sideSmoothAngle) * 0.35;

                        const elbowOk = Math.abs(sideSmoothElbowY - 0.36) <= 0.065;
                        const cueOk = Math.abs(sideSmoothAngle) <= 4.5;
                        const steadyOk = elbowMove < 0.018;
                        allSideOk = elbowOk && cueOk && steadyOk;

                        // Detectar caída súbita de codo (Elbow Drop) respecto a la postura base
                        if (sideBaseElbowY !== null && (sideSmoothElbowY - sideBaseElbowY) > 0.055) {
                            sideDropAlertFrames = 12;
                            sideBaseElbowY = sideSmoothElbowY;
                            beep(200, 0.2);
                            speakAim('Atención, bajaste el codo antes del impacto.', true);
                        }

                        if (!elbowOk) {
                            sideReadyFrames = 0;
                            sideReadyAnnounced = false;
                            liveMsg = sideSmoothElbowY > 0.36
                                ? '⬆️ Sube el codo hacia la línea amarilla'
                                : '⬇️ Baja ligeramente el codo a la línea amarilla';
                            speakAim(sideSmoothElbowY > 0.36 ? 'Sube un poco el codo.' : 'Baja un poco el codo.');
                        } else if (!cueOk) {
                            sideReadyFrames = 0;
                            sideReadyAnnounced = false;
                            liveMsg = sideSmoothAngle < 0
                                ? `📐 Baja la culata (${sideSmoothAngle.toFixed(1)}°) para nivelar el taco`
                                : `📐 Baja el puente (+${sideSmoothAngle.toFixed(1)}°) para nivelar el taco`;
                            speakAim(sideSmoothAngle < 0 ? 'Baja la culata para nivelar el taco horizontal.' : 'Nivela el taco horizontal.');
                        } else if (!steadyOk) {
                            sideReadyFrames = Math.max(0, sideReadyFrames - 1);
                            liveMsg = '🛑 Haz pausa y estabiliza el péndulo...';
                        } else {
                            if (sideReadyFrames === 0) sideBaseElbowY = sideSmoothElbowY;
                            sideReadyFrames = Math.min(12, sideReadyFrames + 1);
                            if (sideReadyFrames >= 10) {
                                liveMsg = '✅ ¡PUNTO CORRECTO! Haz tu pausa 1s y ejecuta el tiro suave';
                                if (!sideReadyAnnounced) {
                                    sideReadyAnnounced = true;
                                    beep(1046, 0.14);
                                    speakAim('Punto correcto. Codo y taco nivelados. Haz tu pausa y ejecuta el tiro suave.', true);
                                }
                            } else {
                                liveMsg = `🎯 Nivelando en punto ideal (${Math.round((sideReadyFrames / 10) * 100)}%)...`;
                            }
                        }

                        if (isRecording) {
                            sideTelemetry.push({
                                t: performance.now() - recStartTime,
                                elbowY: sideSmoothElbowY,
                                cueAngleDeg: Number(sideSmoothAngle.toFixed(1)),
                                aligned: elbowOk && cueOk
                            });
                        }
                    }
                }

                // Zona de puente recomendada
                ctx.fillStyle = 'rgba(168, 85, 247, 0.14)';
                ctx.fillRect(W * 0.18, cueY - 22, W * 0.16, 44);

                // Línea de nivel de codo (detectar Elbow Drop)
                ctx.strokeStyle = sideDropAlertFrames > 0 ? '#ef4444' : 'rgba(250, 204, 21, 0.9)';
                ctx.lineWidth = 2;
                ctx.setLineDash([7, 5]);
                ctx.beginPath(); ctx.moveTo(0, elbowY); ctx.lineTo(W, elbowY); ctx.stroke();

                // Plomada 90° del antebrazo en el impacto
                ctx.strokeStyle = 'rgba(34, 211, 238, 0.9)';
                ctx.beginPath(); ctx.moveTo(plumbX, elbowY - 25); ctx.lineTo(plumbX, cueY + 35); ctx.stroke();

                // Línea de taco paralelo al paño
                ctx.setLineDash([]);
                ctx.strokeStyle = allSideOk ? '#10b981' : 'rgba(52, 211, 153, 0.85)';
                ctx.lineWidth = allSideOk ? 3.5 : 2.5;
                ctx.beginPath(); ctx.moveTo(0, cueY); ctx.lineTo(W, cueY); ctx.stroke();

                // Punto detectado en vivo del codo y línea real del taco
                if (sDet && sideSmoothElbowY !== null) {
                    const detElbowY = sideSmoothElbowY * H;
                    ctx.beginPath(); ctx.arc(plumbX, detElbowY, 7, 0, Math.PI * 2);
                    ctx.fillStyle = Math.abs(sideSmoothElbowY - 0.36) <= 0.065 ? '#10b981' : '#facc15';
                    ctx.fill();
                    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();

                    ctx.strokeStyle = Math.abs(sideSmoothAngle) <= 4.5 ? '#34d399' : '#f97316';
                    ctx.lineWidth = 3;
                    ctx.beginPath();
                    ctx.moveTo(W * 0.18, sDet.cueLY * H);
                    ctx.lineTo(W * 0.74, sDet.cueRY * H);
                    ctx.stroke();
                }

                // Marco de estado (verde cuando está en punto correcto, rojo si cayó el codo)
                if (sideDropAlertFrames > 0) {
                    sideDropAlertFrames -= 1;
                    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, W - 6, H - 6);
                } else if (sideReadyFrames >= 10) {
                    ctx.strokeStyle = '#10b981'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, W - 6, H - 6);
                }

                // Banner claro de instrucción / orden en vivo
                ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
                ctx.fillRect(W * 0.06, H * 0.06, W * 0.88, 28);
                ctx.fillStyle = sideDropAlertFrames > 0 ? '#fca5a5' : (sideReadyFrames >= 10 ? '#6ee7b7' : '#fde047');
                ctx.font = 'bold 12px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(sideDropAlertFrames > 0 ? '⚠️ ¡CAÍDA DE CODO! Mantén el brazo arriba al impactar' : liveMsg, W / 2, H * 0.06 + 18);
                ctx.textAlign = 'left';

                ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
                ctx.fillRect(8, elbowY - 20, 210, 17);
                ctx.fillStyle = '#fde047';
                ctx.font = 'bold 11px sans-serif';
                ctx.fillText('Nivel Codo (NO caer antes de impactar)', 12, elbowY - 8);

                ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
                ctx.fillRect(8, cueY + 6, 230, 17);
                ctx.fillStyle = '#6ee7b7';
                ctx.fillText(`Taco horizontal (${sideSmoothAngle.toFixed(1)}°) • Puente 20-25 cm`, 12, cueY + 18);

                if (isRecording) {
                    const elapsed = (performance.now() - recStartTime) / 1000;
                    el.recBadge.textContent = `● GRABANDO PÉNDULO ${elapsed.toFixed(1)}s`;
                }
                return;
            }

            ctx.strokeStyle = 'rgba(52, 211, 153, 0.8)';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();

            const det = Engine ? Engine.detectFromCanvas(analysisCanvas, analysisCtx) : null;
            if (det) {
                const a = det.engine === 'mediapipe' ? 0.45 : 0.32;
                if (!smoothL) { smoothL = { ...det.eyeL }; smoothR = { ...det.eyeR }; }
                else {
                    smoothL.x += (det.eyeL.x - smoothL.x) * a; smoothL.y += (det.eyeL.y - smoothL.y) * a;
                    smoothR.x += (det.eyeR.x - smoothR.x) * a; smoothR.y += (det.eyeR.y - smoothR.y) * a;
                }
                const lx = smoothL.x * W, ly = smoothL.y * H;
                const rx = smoothR.x * W, ry = smoothR.y * H;
                const midXNorm = (smoothL.x + smoothR.x) / 2;
                const midYNorm = (smoothL.y + smoothR.y) / 2;
                const halfIpdNorm = Math.max(0.02, (smoothR.x - smoothL.x) / 2);
                const tiltDeg = (Math.atan2(ry - ly, rx - lx) * 180) / Math.PI;
                const offsetMm = ((0.5 - midXNorm) / halfIpdNorm) * 31.5;

                ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(rx, ry); ctx.stroke();

                if (isRecording) {
                    const maxSec = Number(el.durationSel.value) || 12;
                    const elapsed = ((performance.now() - recStartTime) / 1000).toFixed(1);
                    el.recBadge.textContent = `● GRABANDO ${elapsed}s / ${maxSec}s`;
                    telemetry.push({ midX: midXNorm, midY: midYNorm, halfIpd: halfIpdNorm, tiltDeg, offsetMm });

                    if (telemetry.length >= 3) {
                        const baseY = telemetry[0].midY * H;
                        const lifting = (telemetry[0].midY - midYNorm) > 0.028;
                        ctx.strokeStyle = lifting ? '#ef4444' : '#34d399';
                        ctx.setLineDash([5, 4]);
                        ctx.beginPath(); ctx.moveTo(0, baseY); ctx.lineTo(W, baseY); ctx.stroke();
                        ctx.setLineDash([]);
                    }
                }
            }
        }

        async function startCamera(deviceId, keepFull = false) {
            stopCamera(keepFull);
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
            if (Engine) Engine.initMediaPipe();

            const constraints = deviceId
                ? { video: { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }
                : { video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false };

            try {
                stream = await navigator.mediaDevices.getUserMedia(constraints);
            } catch (e) {
                try { stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false }); }
                catch (e2) { return; }
            }

            el.video.srcObject = stream;
            const tr = stream.getVideoTracks()[0];
            if (tr && tr.getSettings) {
                const s = tr.getSettings();
                if (s.deviceId) selectedDeviceId = s.deviceId;
                mirror = s.facingMode === 'user';
            }
            el.video.style.transform = mirror ? 'scaleX(-1)' : 'none';
            await populateCameras();

            el.liveWrap.classList.remove('hidden');
            el.camBar.classList.remove('hidden');
            el.camBtn.textContent = '⏹ Apagar Cámara';
            loopId = requestAnimationFrame(drawLoop);
        }

        function triggerDelayedRec() {
            if (!stream || isRecording) return;
            clearInterval(countdownId);
            let s = 3;
            el.countdown.textContent = String(s);
            el.countdown.classList.remove('hidden');
            beep(660, 0.06);
            countdownId = setInterval(() => {
                s -= 1;
                if (s <= 0) { clearInterval(countdownId); el.countdown.classList.add('hidden'); startRecording(); }
                else { el.countdown.textContent = String(s); beep(660, 0.06); }
            }, 1000);
        }

        function render() {
            const st = state.straightTest;
            const total = st.left + st.center + st.right;
            el.cLeft.textContent = st.left;
            el.cCenter.textContent = st.center;
            el.cRight.textContent = st.right;
            el.cHL.textContent = st.headLifts || 0;

            if (total === 0) {
                el.diag.textContent = 'Activa la cámara (trasera o frontal), graba tu tiro recto (10–15s) y registra el resultado para medir paralaje real y técnica.';
            } else {
                const pctCenter = Math.round((st.center / total) * 100);
                const bias = st.right - st.left;
                const hlNote = (st.headLifts || 0) > 0 ? ` ⚠️ Head Lift en ${st.headLifts} tiro(s).` : '';
                const scoreNote = st.evaluatedShots > 0 ? ` (Técnica prom.: ${st.avgScore}/100)` : '';

                if (pctCenter >= 80 && total >= 5) {
                    el.diag.innerHTML = `✅ <strong>${st.center}/${total} (${pctCenter}%) al centro${scoreNote}:</strong> Centro de Visión y mecánica muy sólidos.${hlNote}`;
                } else if (bias >= 2) {
                    const mm = Math.min(6, Math.max(2, bias * 1.5)).toFixed(1);
                    el.diag.innerHTML = `➡️ <strong>Fallas hacia la DERECHA (${st.right}/${total})${scoreNote}:</strong> ${lastShotEval && lastShotEval.hasHeadLift ? 'hubo Head Lift; mantén la cabeza abajo.' : `desplaza tu barbilla ~<strong>${mm} mm a la IZQUIERDA</strong>.`}${hlNote}`;
                } else if (bias <= -2) {
                    const mm = Math.min(6, Math.max(2, Math.abs(bias) * 1.5)).toFixed(1);
                    el.diag.innerHTML = `⬅️ <strong>Fallas hacia la IZQUIERDA (${st.left}/${total})${scoreNote}:</strong> ${lastShotEval && lastShotEval.hasHeadLift ? 'hubo Head Lift; mantén la cabeza abajo.' : `desplaza tu barbilla ~<strong>${mm} mm a la DERECHA</strong>.`}${hlNote}`;
                } else {
                    el.diag.innerHTML = `⚖️ <strong>Fallos repartidos (${st.left} izq / ${st.right} der • ${pctCenter}% centro)${scoreNote}:</strong> revisa la repetición en cámara lenta.${hlNote}`;
                }
            }

            el.shortVal.textContent = state.shortProfile
                ? `${state.shortProfile.offsetPct > 0 ? '+' : ''}${state.shortProfile.offsetPct}% (${state.shortProfile.offsetMm > 0 ? '+' : ''}${state.shortProfile.offsetMm} mm)`
                : 'Sin guardar';
            el.longVal.textContent = state.longProfile
                ? `${state.longProfile.offsetPct > 0 ? '+' : ''}${state.longProfile.offsetPct}% (${state.longProfile.offsetMm > 0 ? '+' : ''}${state.longProfile.offsetMm} mm)`
                : 'Sin guardar';

            if (state.shortProfile && state.longProfile) {
                const deltaMm = Number((state.longProfile.offsetMm - state.shortProfile.offsetMm).toFixed(1));
                el.diff.textContent = Math.abs(deltaMm) <= 2.0
                    ? `✓ Estable entre corta y larga distancia (${deltaMm} mm).`
                    : `⚠️ Variación de ${deltaMm > 0 ? '+' : ''}${deltaMm} mm en tiros largos.`;
            } else {
                el.diff.textContent = 'Guarda ambos perfiles (Corto y Largo) para detectar variación por convergencia.';
            }

            saveState(state);
        }

        function flipCamera() {
            selectedDeviceId = '';
            facing = facing === 'environment' ? 'user' : 'environment';
            startCamera('', isCamFull);
        }

        el.camBtn.addEventListener('click', () => { unlockAimSpeech(); if (stream) stopCamera(false); else startCamera(selectedDeviceId || '', false); });
        el.camSelect.addEventListener('change', (e) => { selectedDeviceId = e.target.value; startCamera(selectedDeviceId, isCamFull); });
        el.flipBtn.addEventListener('click', flipCamera);
        el.fullBtn.addEventListener('click', () => setCamFull(!isCamFull));
        el.recBtn.addEventListener('click', () => { if (isRecording) stopRecording(); else startRecording(); });
        el.delayBtn.addEventListener('click', triggerDelayedRec);

        el.fullFlip.addEventListener('click', flipCamera);
        el.fullRec.addEventListener('click', () => { if (isRecording) stopRecording(); else startRecording(); });
        el.fullDelay.addEventListener('click', triggerDelayedRec);
        el.fullExit.addEventListener('click', () => setCamFull(false));

        el.durationSel.addEventListener('change', (e) => { state.recSeconds = Number(e.target.value); saveState(state); });

        el.rateBtns.forEach((b) => {
            b.addEventListener('click', () => {
                el.replay.playbackRate = Number(b.dataset.rate);
                el.rateBtns.forEach((x) => x.classList.toggle('bg-cyan-600', x === b));
                el.rateBtns.forEach((x) => x.classList.toggle('bg-slate-800', x !== b));
            });
        });

        const shotHistory = [];
        el.btnLeft.addEventListener('click', () => { state.straightTest.left += 1; shotHistory.push('left'); render(); });
        el.btnCenter.addEventListener('click', () => { state.straightTest.center += 1; shotHistory.push('center'); render(); });
        el.btnRight.addEventListener('click', () => { state.straightTest.right += 1; shotHistory.push('right'); render(); });
        const btnUndoShot = document.getElementById('tm-st-undo');
        if (btnUndoShot) {
            btnUndoShot.addEventListener('click', () => {
                const last = shotHistory.pop();
                if (last && state.straightTest[last] > 0) {
                    state.straightTest[last] -= 1;
                    render();
                }
            });
        }
        function resetStraightResults() {
            state.straightTest = { left: 0, center: 0, right: 0, headLifts: 0, avgScore: 0, evaluatedShots: 0 };
            shotHistory.length = 0;
            lastShotEval = null;
            el.reviewWrap.classList.add('hidden');
            render();
        }
        el.btnReset.addEventListener('click', resetStraightResults);
        const btnResetMain = document.getElementById('tm-st-reset-main');
        if (btnResetMain) btnResetMain.addEventListener('click', resetStraightResults);

        const btnProfReset = document.getElementById('tm-prof-reset');
        if (btnProfReset) {
            btnProfReset.addEventListener('click', () => {
                state.shortProfile = null;
                state.longProfile = null;
                render();
            });
        }

        el.saveShort.addEventListener('click', () => {
            const cur = getCurrentVisionResult();
            if (!cur) { el.diff.textContent = 'Primero guarda una evaluación de Centro de Visión arriba (💾 Guardar).'; return; }
            state.shortProfile = { offsetPct: cur.offsetPct, offsetMm: cur.offsetMm, date: cur.date };
            render();
        });

        el.saveLong.addEventListener('click', () => {
            const cur = getCurrentVisionResult();
            if (!cur) { el.diff.textContent = 'Primero guarda una evaluación de Centro de Visión arriba (💾 Guardar).'; return; }
            state.longProfile = { offsetPct: cur.offsetPct, offsetMm: cur.offsetMm, date: cur.date };
            render();
        });

        document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isCamFull) setCamFull(false); });
        window.addEventListener('beforeunload', stopCamera);
        render();

        // Acceso directo desde la Rutina de 5 min (#tm-action=straight-test): inicia cámara en Full Cámara automáticamente
        function handleStraightAction() {
            if ((window.location.hash || '').includes('tm-action=straight-test')) {
                startCamera(selectedDeviceId || '').then(() => {
                    if (stream) setCamFull(true);
                });
            }
        }
        handleStraightAction();
        window.addEventListener('hashchange', handleStraightAction);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(mount, 60));
    else setTimeout(mount, 60);
})();
