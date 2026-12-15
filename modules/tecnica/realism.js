/* ==========================================
   TIRO MAESTRO - MODO REALISMO: TÉCNICA
   Cadencia de 4 tiempos + Identificador Profesional de Centro de Visión con Cámara.
   ========================================== */

(function () {
    const STORAGE_KEY = 'tiroMaestro_tecnica_realism';
    const DEFAULTS = {
        backswingMs: 650,
        pauseCueMs: 350,
        setPauseMs: 550,
        followMs: 300,
        dominantEye: 'center', // right | left | center
        visionResult: null,    // { classification, offsetPct, offsetMm, tiltDeg, date }
        open: false
    };

    const EYE_GUIDES = {
        right: 'Centro de Visión Derecho: alinea la varilla bajo tu ojo derecho (o entre el centro y el ojo derecho según tu %) para eliminar paralaje.',
        left: 'Centro de Visión Izquierdo: desplaza ligeramente la cabeza para ubicar la varilla alineada con tu ojo izquierdo.',
        center: 'Centro de Visión Central: centra la barbilla directamente sobre la varilla con ambos ojos nivelados horizontalmente.'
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

        // Estado de cámara y analizador de Centro de Visión
        let cameraStream = null;
        let currentFacing = 'environment'; // Cámara principal trasera por defecto
        let selectedDeviceId = '';
        let mirrorVideo = false;
        let digitalZoom = 1;
        let guideX = 50;
        let isVisionFull = false;
        let countdownTimer = null;

        // Estado de captura y medición de 3 puntos
        let capturedBitmap = null; // HTMLCanvasElement offscreen
        let measurePoints = [];    // [eye1, eye2, cue]
        let lastAnalysis = null;

        const panel = document.createElement('div');
        panel.id = 'tm-tecnica-realism';
        panel.className = 'fixed bottom-3 left-3 right-3 sm:left-auto sm:right-4 sm:w-[460px] z-40';
        panel.innerHTML = `
            <div id="tm-tr-card" class="bg-slate-900/95 text-white border border-purple-500/40 rounded-2xl shadow-2xl backdrop-blur-md overflow-hidden flex flex-col">
                <button id="tm-tr-toggle" type="button" class="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold bg-slate-800/90 hover:bg-slate-800 shrink-0">
                    <span class="text-purple-300">🎯 Biomecánica Pro: Cadencia 4T y Centro de Visión</span>
                    <span id="tm-tr-arrow" class="text-slate-300">▲</span>
                </button>
                <div id="tm-tr-body" class="p-3 space-y-3 text-xs max-h-[76vh] overflow-y-auto">
                    <!-- 1. Cadencia 4 tiempos -->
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

                    <!-- 2. Identificador Profesional de Centro de Visión con Cámara -->
                    <div id="tm-vc-section" class="bg-slate-800/80 rounded-xl p-2.5 border border-emerald-500/35 space-y-2.5">
                        <div class="flex flex-wrap items-center justify-between gap-1.5">
                            <div>
                                <p class="font-bold uppercase text-[10px] text-emerald-300">👁️ Identificador Pro de Centro de Visión</p>
                                <p id="tm-vc-saved-badge" class="text-[10px] text-slate-300"></p>
                            </div>
                            <div class="flex items-center gap-1.5">
                                <button id="tm-vc-full-btn" type="button" class="px-2 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 font-bold text-[11px]" title="Ampliar herramienta a pantalla completa">⛶ Full</button>
                                <button id="tm-tr-cam-btn" type="button" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-bold text-[11px]">📷 Activar</button>
                            </div>
                        </div>

                        <!-- Selector de cámara y opciones -->
                        <div id="tm-vc-cam-controls" class="hidden space-y-2">
                            <div class="flex flex-wrap items-center gap-1.5">
                                <select id="tm-vc-camera-select" class="flex-1 min-w-[140px] bg-slate-900 text-white rounded-lg px-2 py-1.5 border border-slate-600 text-[11px] font-semibold">
                                    <option value="">Cámara principal (automática)</option>
                                </select>
                                <button id="tm-vc-flip-btn" type="button" class="px-2 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-[11px] font-bold" title="Alternar cámara trasera / frontal">🔄</button>
                                <button id="tm-vc-mirror-btn" type="button" class="px-2 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-[11px] font-bold" title="Modo espejo horizontal">🪞</button>
                            </div>
                            <div class="grid grid-cols-2 gap-2 text-[10px] text-slate-300">
                                <label>Zoom (<span id="tm-vc-zoom-val">1.0</span>x)<input id="tm-vc-zoom" type="range" min="1" max="3" step="0.1" value="1" class="w-full accent-emerald-400"></label>
                                <label>Guía eje (<span id="tm-vc-guide-val">50</span>%)<input id="tm-vc-guide" type="range" min="20" max="80" step="1" value="50" class="w-full accent-cyan-400"></label>
                            </div>
                        </div>

                        <!-- Vista en vivo de cámara -->
                        <div id="tm-tr-cam-wrap" class="hidden relative rounded-xl overflow-hidden bg-black aspect-video border border-slate-600">
                            <video id="tm-tr-video" autoplay playsinline muted class="w-full h-full object-cover transition-transform duration-150"></video>
                            <div class="pointer-events-none absolute inset-0">
                                <div id="tm-vc-guide-line" class="absolute top-0 bottom-0 w-0.5 bg-emerald-400/90 shadow-[0_0_8px_#34d399]" style="left:50%;"></div>
                                <div class="absolute left-0 right-0 top-[40%] h-px bg-cyan-400/60 border-t border-dashed border-cyan-300"></div>
                                <div class="absolute left-0 right-0 bottom-[22%] h-px bg-amber-400/50"></div>
                                <span id="tm-vc-countdown" class="hidden absolute inset-0 flex items-center justify-center text-6xl font-black text-yellow-400 drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] bg-black/30">5</span>
                                <span class="absolute bottom-1.5 left-2 right-2 text-center text-[10px] bg-black/70 px-2 py-0.5 rounded text-emerald-300">
                                    Alinea el taco con la línea verde y tus ojos con la línea cian
                                </span>
                            </div>
                        </div>

                        <!-- Botones de captura -->
                        <div id="tm-vc-capture-row" class="hidden flex gap-2">
                            <button id="tm-vc-snap-btn" type="button" class="flex-1 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 font-bold text-xs">📸 Capturar Postura</button>
                            <button id="tm-vc-timer-btn" type="button" class="flex-1 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 font-bold text-xs">⏱️ Auto-Captura (5s)</button>
                        </div>

                        <!-- Lienzo interactivo de medición de 3 puntos -->
                        <div id="tm-vc-measure-wrap" class="hidden space-y-2">
                            <div id="tm-vc-step-banner" class="px-2.5 py-1.5 rounded-lg bg-indigo-950/90 border border-indigo-500/50 text-[11px] font-bold text-indigo-200 text-center">
                                Paso 1/3: Toca el centro de tu Pupila Izquierda
                            </div>
                            <div class="relative rounded-xl overflow-hidden bg-black border border-cyan-500/60">
                                <canvas id="tm-vc-canvas" class="w-full h-auto block cursor-crosshair touch-none"></canvas>
                            </div>
                            <div id="tm-vc-result-box" class="hidden bg-slate-950/90 border border-emerald-500/50 rounded-xl p-2.5 space-y-1">
                                <p id="tm-vc-res-title" class="text-sm font-black text-emerald-400"></p>
                                <p id="tm-vc-res-metrics" class="text-[11px] text-cyan-300 font-mono"></p>
                                <p id="tm-vc-res-advice" class="text-[11px] text-slate-200 leading-snug"></p>
                            </div>
                            <div class="flex flex-wrap gap-1.5">
                                <button id="tm-vc-redo-pts" type="button" class="flex-1 py-1.5 px-2 rounded-lg bg-slate-700 hover:bg-slate-600 font-bold text-[11px]">↺ Repetir Puntos</button>
                                <button id="tm-vc-retake" type="button" class="flex-1 py-1.5 px-2 rounded-lg bg-slate-700 hover:bg-slate-600 font-bold text-[11px]">📷 Nueva Foto</button>
                                <button id="tm-vc-save-res" type="button" class="hidden flex-1 py-1.5 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-bold text-[11px]">💾 Guardar</button>
                                <button id="tm-vc-dl-res" type="button" class="hidden flex-1 py-1.5 px-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 font-bold text-[11px]">⬇ PNG</button>
                            </div>
                        </div>

                        <p id="tm-tr-cam-msg" class="text-[11px] text-slate-400 leading-snug">
                            Coloca la cámara principal del celular (o webcam) al frente en línea con tu tiro, captura tu postura y marca tus 2 pupilas + la varilla para hallar tu Centro de Visión exacto.
                        </p>
                    </div>

                    <!-- 3. Selección manual rápida de ojo dominante -->
                    <div class="bg-slate-800/80 rounded-xl p-2.5 border border-slate-700">
                        <p class="font-bold uppercase text-[10px] text-purple-300 mb-1.5">Referencia Rápida de Ojo Dominante</p>
                        <div class="grid grid-cols-3 gap-1.5 mb-2">
                            <button type="button" data-eye="left" class="tm-tr-eye py-1.5 rounded-lg bg-slate-900 border border-slate-600 font-bold">Izquierdo</button>
                            <button type="button" data-eye="center" class="tm-tr-eye py-1.5 rounded-lg bg-slate-900 border border-slate-600 font-bold">Central</button>
                            <button type="button" data-eye="right" class="tm-tr-eye py-1.5 rounded-lg bg-slate-900 border border-slate-600 font-bold">Derecho</button>
                        </div>
                        <p id="tm-tr-eye-guide" class="text-[11px] text-emerald-300 leading-snug"></p>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(panel);

        const el = {
            card: document.getElementById('tm-tr-card'),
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
            // Vision Center elements
            savedBadge: document.getElementById('tm-vc-saved-badge'),
            fullBtn: document.getElementById('tm-vc-full-btn'),
            camBtn: document.getElementById('tm-tr-cam-btn'),
            camControls: document.getElementById('tm-vc-cam-controls'),
            camSelect: document.getElementById('tm-vc-camera-select'),
            flipBtn: document.getElementById('tm-vc-flip-btn'),
            mirrorBtn: document.getElementById('tm-vc-mirror-btn'),
            zoomInput: document.getElementById('tm-vc-zoom'),
            zoomVal: document.getElementById('tm-vc-zoom-val'),
            guideInput: document.getElementById('tm-vc-guide'),
            guideVal: document.getElementById('tm-vc-guide-val'),
            guideLine: document.getElementById('tm-vc-guide-line'),
            camWrap: document.getElementById('tm-tr-cam-wrap'),
            video: document.getElementById('tm-tr-video'),
            countdown: document.getElementById('tm-vc-countdown'),
            captureRow: document.getElementById('tm-vc-capture-row'),
            snapBtn: document.getElementById('tm-vc-snap-btn'),
            timerBtn: document.getElementById('tm-vc-timer-btn'),
            measureWrap: document.getElementById('tm-vc-measure-wrap'),
            stepBanner: document.getElementById('tm-vc-step-banner'),
            canvas: document.getElementById('tm-vc-canvas'),
            resultBox: document.getElementById('tm-vc-result-box'),
            resTitle: document.getElementById('tm-vc-res-title'),
            resMetrics: document.getElementById('tm-vc-res-metrics'),
            resAdvice: document.getElementById('tm-vc-res-advice'),
            redoPtsBtn: document.getElementById('tm-vc-redo-pts'),
            retakeBtn: document.getElementById('tm-vc-retake'),
            saveResBtn: document.getElementById('tm-vc-save-res'),
            dlResBtn: document.getElementById('tm-vc-dl-res'),
            camMsg: document.getElementById('tm-tr-cam-msg')
        };

        // --- Cadencia ---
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

        // --- Pantalla completa del panel de Biomecánica / Centro de Visión ---
        function setVisionFull(enable) {
            isVisionFull = enable;
            if (enable) {
                panel.className = 'fixed inset-0 z-50 p-0';
                el.card.className = 'bg-slate-950 text-white w-full h-full flex flex-col overflow-hidden';
                el.body.className = 'p-3 sm:p-5 space-y-3 text-xs flex-1 overflow-y-auto max-w-4xl w-full mx-auto';
                el.fullBtn.textContent = '✕ Salir Full';
            } else {
                panel.className = 'fixed bottom-3 left-3 right-3 sm:left-auto sm:right-4 sm:w-[460px] z-40';
                el.card.className = 'bg-slate-900/95 text-white border border-purple-500/40 rounded-2xl shadow-2xl backdrop-blur-md overflow-hidden flex flex-col';
                el.body.className = 'p-3 space-y-3 text-xs max-h-[76vh] overflow-y-auto';
                el.fullBtn.textContent = '⛶ Full';
            }
            if (window.parent && window.parent !== window) {
                window.parent.postMessage({ type: 'tiro-maestro:immersive', active: enable }, '*');
            }
        }

        // --- Cámara ---
        function applyVideoTransform() {
            const scaleX = mirrorVideo ? -digitalZoom : digitalZoom;
            el.video.style.transform = `scale(${scaleX}, ${digitalZoom})`;
            el.zoomVal.textContent = digitalZoom.toFixed(1);
            el.guideVal.textContent = String(guideX);
            el.guideLine.style.left = `${guideX}%`;
            el.mirrorBtn.classList.toggle('bg-emerald-600', mirrorVideo);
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

        function stopCamera() {
            clearInterval(countdownTimer);
            el.countdown.classList.add('hidden');
            if (cameraStream) {
                cameraStream.getTracks().forEach((t) => t.stop());
                cameraStream = null;
            }
            el.video.srcObject = null;
            el.camWrap.classList.add('hidden');
            el.camControls.classList.add('hidden');
            el.captureRow.classList.add('hidden');
            el.camBtn.textContent = '📷 Activar';
        }

        async function startCamera(deviceId) {
            stopCamera();
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                el.camMsg.textContent = 'Tu navegador o contexto actual no permite acceso a cámara (usa HTTPS o servidor local).';
                return;
            }

            const constraints = deviceId
                ? { video: { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }
                : { video: { facingMode: { ideal: currentFacing }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false };

            try {
                cameraStream = await navigator.mediaDevices.getUserMedia(constraints);
            } catch (err) {
                // Fallback universal para equipos con una sola webcam
                try {
                    cameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
                } catch (err2) {
                    el.camMsg.textContent = 'No se pudo acceder a la cámara. Verifica los permisos del navegador/dispositivo.';
                    return;
                }
            }

            el.video.srcObject = cameraStream;
            const track = cameraStream.getVideoTracks()[0];
            if (track && track.getSettings) {
                const settings = track.getSettings();
                if (settings.deviceId) selectedDeviceId = settings.deviceId;
                mirrorVideo = settings.facingMode === 'user';
            }

            await populateCameras();
            applyVideoTransform();

            el.measureWrap.classList.add('hidden');
            el.camControls.classList.remove('hidden');
            el.camWrap.classList.remove('hidden');
            el.captureRow.classList.remove('hidden');
            el.camBtn.textContent = '⏹ Detener';
            el.camMsg.textContent = 'Cámara activa. Colócate en tu postura natural de tiro recto y pulsa Capturar (o Auto-Captura 5s).';
        }

        // --- Captura y Medición de 3 Puntos ---
        function captureFrame() {
            const video = el.video;
            if (!video.videoWidth || !video.videoHeight) return;

            const off = document.createElement('canvas');
            off.width = video.videoWidth;
            off.height = video.videoHeight;
            const ctx = off.getContext('2d');

            ctx.save();
            // Aplicar zoom digital y espejo al fotograma capturado
            const sw = video.videoWidth / digitalZoom;
            const sh = video.videoHeight / digitalZoom;
            const sx = (video.videoWidth - sw) / 2;
            const sy = (video.videoHeight - sh) / 2;

            if (mirrorVideo) {
                ctx.translate(off.width, 0);
                ctx.scale(-1, 1);
            }
            ctx.drawImage(video, sx, sy, sw, sh, 0, 0, off.width, off.height);
            ctx.restore();

            capturedBitmap = off;
            measurePoints = [];
            lastAnalysis = null;

            el.canvas.width = off.width;
            el.canvas.height = off.height;
            el.camWrap.classList.add('hidden');
            el.captureRow.classList.add('hidden');
            el.measureWrap.classList.remove('hidden');
            el.resultBox.classList.add('hidden');
            el.saveResBtn.classList.add('hidden');
            el.dlResBtn.classList.add('hidden');

            tone(920, 0.08);
            redrawMeasurement();
        }

        function redrawMeasurement() {
            if (!capturedBitmap) return;
            const ctx = el.canvas.getContext('2d');
            const W = el.canvas.width;
            const H = el.canvas.height;
            ctx.clearRect(0, 0, W, H);
            ctx.drawImage(capturedBitmap, 0, 0);

            const r = Math.max(7, Math.round(W * 0.01));
            const lineW = Math.max(2, Math.round(W * 0.003));

            const labels = ['Pupila 1', 'Pupila 2', 'Eje Taco'];
            const colors = ['#38bdf8', '#22d3ee', '#facc15'];

            measurePoints.forEach((pt, idx) => {
                ctx.save();
                ctx.strokeStyle = colors[idx];
                ctx.fillStyle = colors[idx];
                ctx.lineWidth = lineW;
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, Math.max(2, r * 0.3), 0, Math.PI * 2);
                ctx.fill();

                ctx.font = `bold ${Math.max(14, Math.round(W * 0.022))}px sans-serif`;
                ctx.fillStyle = '#0f172a';
                ctx.fillText(labels[idx], pt.x + r + 5, pt.y - 4);
                ctx.fillStyle = colors[idx];
                ctx.fillText(labels[idx], pt.x + r + 4, pt.y - 5);
                ctx.restore();
            });

            if (measurePoints.length === 0) {
                el.stepBanner.textContent = 'Paso 1/3: Toca el centro de tu Pupila Izquierda';
            } else if (measurePoints.length === 1) {
                el.stepBanner.textContent = 'Paso 2/3: Toca el centro de tu Pupila Derecha';
            } else if (measurePoints.length === 2) {
                el.stepBanner.textContent = 'Paso 3/3: Toca el Eje de la Varilla / Taco bajo tu barbilla';
            } else if (measurePoints.length >= 3) {
                // Ordenar pupilas por X (izquierda -> derecha en la foto)
                const [pA, pB, cue] = measurePoints;
                const eyeL = pA.x <= pB.x ? pA : pB;
                const eyeR = pA.x <= pB.x ? pB : pA;
                const ipdPx = Math.hypot(eyeR.x - eyeL.x, eyeR.y - eyeL.y) || 1;
                const halfIpdX = Math.max(1, (eyeR.x - eyeL.x) / 2);
                const midX = (eyeL.x + eyeR.x) / 2;
                const midY = (eyeL.y + eyeR.y) / 2;

                // Inclinación de cabeza (grados)
                const tiltDeg = Number(((Math.atan2(eyeR.y - eyeL.y, eyeR.x - eyeL.x) * 180) / Math.PI).toFixed(1));
                // Desplazamiento relativo (-100% = pupila izq, 0% = centro, +100% = pupila der)
                const offsetRatio = (cue.x - midX) / halfIpdX;
                const offsetPct = Math.round(offsetRatio * 100);
                // Estimación en mm (IPD humano promedio = 63 mm -> mitad = 31.5 mm)
                const offsetMm = Number((offsetRatio * 31.5).toFixed(1));

                // Dibujar geometría técnica profesional
                ctx.save();
                // 1. Línea interpupilar
                ctx.strokeStyle = '#38bdf8';
                ctx.lineWidth = lineW;
                ctx.beginPath();
                ctx.moveTo(eyeL.x, eyeL.y);
                ctx.lineTo(eyeR.x, eyeR.y);
                ctx.stroke();

                // 2. Eje central interpupilar (0%)
                ctx.strokeStyle = 'rgba(255,255,255,0.8)';
                ctx.setLineDash([8, 6]);
                ctx.beginPath();
                ctx.moveTo(midX, Math.max(0, midY - H * 0.12));
                ctx.lineTo(midX, Math.min(H, cue.y + H * 0.14));
                ctx.stroke();

                // 3. Eje real del taco / Centro de Visión
                ctx.setLineDash([]);
                ctx.strokeStyle = '#34d399';
                ctx.lineWidth = lineW + 1;
                ctx.beginPath();
                ctx.moveTo(cue.x, Math.max(0, midY - H * 0.12));
                ctx.lineTo(cue.x, Math.min(H, cue.y + H * 0.16));
                ctx.stroke();

                // 4. Flecha de desplazamiento entre centro y taco
                ctx.strokeStyle = '#facc15';
                ctx.lineWidth = lineW + 1;
                ctx.beginPath();
                ctx.moveTo(midX, midY + (cue.y - midY) * 0.5);
                ctx.lineTo(cue.x, midY + (cue.y - midY) * 0.5);
                ctx.stroke();

                // 5. Etiqueta técnica superior
                const badgeText = `Centro de Visión: ${offsetPct > 0 ? '+' : ''}${offsetPct}% (${offsetMm > 0 ? '+' : ''}${offsetMm} mm) | Cabeza: ${tiltDeg}°`;
                const fontSize = Math.max(15, Math.round(W * 0.024));
                ctx.font = `bold ${fontSize}px monospace`;
                const tw = ctx.measureText(badgeText).width;
                ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
                ctx.fillRect(12, 12, tw + 20, fontSize + 16);
                ctx.fillStyle = '#34d399';
                ctx.fillText(badgeText, 22, 12 + fontSize + 4);
                ctx.restore();

                // Clasificación profesional
                let classification = '';
                let eyeKey = 'center';
                let advice = '';
                const absPct = Math.abs(offsetPct);

                if (absPct <= 12) {
                    classification = 'Centro de Visión Equilibrado (Central)';
                    eyeKey = 'center';
                    advice = 'Tu eje visual está justo entre ambos ojos. Coloca el centro de tu barbilla exactamente sobre la varilla del taco.';
                } else if (offsetPct > 12 && offsetPct <= 65) {
                    classification = `Dominancia Parcial Derecha (+${offsetPct}%)`;
                    eyeKey = 'right';
                    advice = `Tu centro de visión está ~${Math.abs(offsetMm)} mm hacia tu ojo derecho. Desplaza ligeramente la cabeza a la izquierda para alinear ese punto exacto sobre el taco.`;
                } else if (offsetPct > 65) {
                    classification = `Dominancia Total Ojo Derecho (+${offsetPct}%)`;
                    eyeKey = 'right';
                    advice = 'Tu visión dominante está prácticamente sobre la pupila derecha. Alinea tu ojo derecho directamente sobre la línea de tiro y el taco.';
                } else if (offsetPct < -12 && offsetPct >= -65) {
                    classification = `Dominancia Parcial Izquierda (${offsetPct}%)`;
                    eyeKey = 'left';
                    advice = `Tu centro de visión está ~${Math.abs(offsetMm)} mm hacia tu ojo izquierdo. Ajusta tu barbilla para alinear ese punto exacto sobre la varilla.`;
                } else {
                    classification = `Dominancia Total Ojo Izquierdo (${offsetPct}%)`;
                    eyeKey = 'left';
                    advice = 'Tu visión dominante está sobre la pupila izquierda. Alinea tu ojo izquierdo directamente sobre el taco para evitar error de paralaje.';
                }

                const tiltNote = Math.abs(tiltDeg) > 4
                    ? ` ⚠️ Cabeza inclinada ${Math.abs(tiltDeg)}°: nivela los ojos horizontales para mayor precisión.`
                    : ' ✓ Cabeza bien nivelada.';

                lastAnalysis = {
                    classification,
                    eyeKey,
                    offsetPct,
                    offsetMm,
                    tiltDeg,
                    date: new Date().toLocaleDateString()
                };

                el.stepBanner.textContent = '✓ Medición completada — Revisa tu diagnóstico abajo';
                el.resTitle.textContent = classification;
                el.resMetrics.textContent = `Desplazamiento: ${offsetPct > 0 ? '+' : ''}${offsetPct}% (≈ ${offsetMm > 0 ? '+' : ''}${offsetMm} mm) • Inclinación cabeza: ${tiltDeg}°`;
                el.resAdvice.textContent = advice + tiltNote;
                el.resultBox.classList.remove('hidden');
                el.saveResBtn.classList.remove('hidden');
                el.dlResBtn.classList.remove('hidden');
            }
        }

        function handleCanvasPointer(event) {
            if (!capturedBitmap || measurePoints.length >= 3) return;
            const rect = el.canvas.getBoundingClientRect();
            const clientX = event.touches ? event.touches[0].clientX : event.clientX;
            const clientY = event.touches ? event.touches[0].clientY : event.clientY;
            const x = ((clientX - rect.left) / rect.width) * el.canvas.width;
            const y = ((clientY - rect.top) / rect.height) * el.canvas.height;
            measurePoints.push({ x, y });
            tone(measurePoints.length === 3 ? 880 : 620, 0.06);
            redrawMeasurement();
        }

        // --- Render general ---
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
            if (state.visionResult) {
                el.savedBadge.textContent = `Guardado: ${state.visionResult.classification} (${state.visionResult.offsetMm > 0 ? '+' : ''}${state.visionResult.offsetMm} mm)`;
            } else {
                el.savedBadge.textContent = 'Sin calibrar aún';
            }
            saveState(state);
        }

        // --- Eventos ---
        el.toggle.addEventListener('click', () => {
            if (isVisionFull) setVisionFull(false);
            state.open = !state.open;
            render();
        });
        el.rBack.addEventListener('input', (e) => { state.backswingMs = Number(e.target.value); render(); });
        el.rCue.addEventListener('input', (e) => { state.pauseCueMs = Number(e.target.value); render(); });
        el.rSet.addEventListener('input', (e) => { state.setPauseMs = Number(e.target.value); render(); });
        el.rFol.addEventListener('input', (e) => { state.followMs = Number(e.target.value); render(); });

        el.play.addEventListener('click', () => {
            if (cadenceRunning) stopCadence();
            else { cadenceRunning = true; el.play.textContent = '⏹ Detener'; runStep(0); }
        });

        el.eyeBtns.forEach((b) => {
            b.addEventListener('click', () => { state.dominantEye = b.dataset.eye; render(); });
        });

        el.fullBtn.addEventListener('click', () => setVisionFull(!isVisionFull));

        el.camBtn.addEventListener('click', () => {
            if (cameraStream) stopCamera();
            else startCamera(selectedDeviceId || '');
        });

        el.camSelect.addEventListener('change', (e) => {
            selectedDeviceId = e.target.value;
            startCamera(selectedDeviceId);
        });

        el.flipBtn.addEventListener('click', () => {
            selectedDeviceId = '';
            currentFacing = currentFacing === 'environment' ? 'user' : 'environment';
            startCamera('');
        });

        el.mirrorBtn.addEventListener('click', () => {
            mirrorVideo = !mirrorVideo;
            applyVideoTransform();
        });

        el.zoomInput.addEventListener('input', (e) => {
            digitalZoom = Number(e.target.value);
            applyVideoTransform();
        });

        el.guideInput.addEventListener('input', (e) => {
            guideX = Number(e.target.value);
            applyVideoTransform();
        });

        el.snapBtn.addEventListener('click', captureFrame);

        el.timerBtn.addEventListener('click', () => {
            clearInterval(countdownTimer);
            let sec = 5;
            el.countdown.textContent = String(sec);
            el.countdown.classList.remove('hidden');
            tone(660, 0.06);
            countdownTimer = setInterval(() => {
                sec -= 1;
                if (sec <= 0) {
                    clearInterval(countdownTimer);
                    el.countdown.classList.add('hidden');
                    captureFrame();
                } else {
                    el.countdown.textContent = String(sec);
                    tone(660, 0.06);
                }
            }, 1000);
        });

        el.canvas.addEventListener('click', handleCanvasPointer);

        el.redoPtsBtn.addEventListener('click', () => {
            measurePoints = [];
            lastAnalysis = null;
            el.resultBox.classList.add('hidden');
            el.saveResBtn.classList.add('hidden');
            el.dlResBtn.classList.add('hidden');
            redrawMeasurement();
        });

        el.retakeBtn.addEventListener('click', () => {
            el.measureWrap.classList.add('hidden');
            el.camWrap.classList.remove('hidden');
            el.captureRow.classList.remove('hidden');
        });

        el.saveResBtn.addEventListener('click', () => {
            if (!lastAnalysis) return;
            state.dominantEye = lastAnalysis.eyeKey;
            state.visionResult = lastAnalysis;
            render();
            el.saveResBtn.textContent = '✓ Guardado';
            setTimeout(() => { el.saveResBtn.textContent = '💾 Guardar'; }, 1600);
        });

        el.dlResBtn.addEventListener('click', () => {
            if (!el.canvas) return;
            const link = document.createElement('a');
            link.download = `tiro-maestro-centro-vision-${new Date().toISOString().slice(0, 10)}.png`;
            link.href = el.canvas.toDataURL('image/png');
            link.click();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && isVisionFull) setVisionFull(false);
        });

        window.addEventListener('beforeunload', () => {
            stopCadence();
            stopCamera();
            if (isVisionFull && window.parent && window.parent !== window) {
                window.parent.postMessage({ type: 'tiro-maestro:immersive', active: false }, '*');
            }
        });

        render();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mount);
    } else {
        mount();
    }
})();
