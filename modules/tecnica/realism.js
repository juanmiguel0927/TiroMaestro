/* ==========================================
   TIRO MAESTRO - MODO REALISMO: TÉCNICA
   Suite Pro de Centro de Visión:
   - IA Iris (MediaPipe) + Fallback Offline
   - Nivel de Burbuja con Giroscopio
   - Entrenador de Bajada (Memoria Muscular en Vivo)
   - Test Guiado de Parpadeo Alterno (Dominancia Cruzada)
   - Lupa Táctil 3x + Puntos Arrastrables (5 Puntos)
   - Comparativa Antes vs. Después + Reporte PNG + Cadencia 4T
   ========================================== */

(function () {
    const STORAGE_KEY = 'tiroMaestro_tecnica_realism';
    const DEFAULTS = {
        backswingMs: 650,
        pauseCueMs: 350,
        setPauseMs: 550,
        followMs: 300,
        dominantEye: 'center', // left | center | right
        visionResult: null,
        visionSamples: [],
        visionHistory: [],     // Hasta 8 evaluaciones con miniatura para Antes vs. Después
        drillBestReps: 0,
        open: false
    };

    const EYE_GUIDES = {
        right: 'Ojo Dominante Derecho: tu centro de visión suele ubicarse entre el centro de la nariz y tu pupila derecha.',
        left: 'Ojo Dominante Izquierdo: tu centro de visión suele desplazarse hacia tu pupila izquierda.',
        center: 'Visión Central: ambos ojos equilibran la línea; tu centro de visión suele caer cerca del punto medio interpupilar (0%).'
    };

    const MEASURE_STEPS = [
        { key: 'eye1', label: 'Pupila Izq.', color: '#38bdf8', prompt: 'Paso 1/5: Toca (o arrastra con lupa 3x) tu Pupila Izquierda' },
        { key: 'eye2', label: 'Pupila Der.', color: '#22d3ee', prompt: 'Paso 2/5: Toca tu Pupila Derecha' },
        { key: 'cueChin', label: 'Taco (Barbilla)', color: '#facc15', prompt: 'Paso 3/5: Toca la Varilla justo debajo de tu barbilla' },
        { key: 'cueFront', label: 'Taco (Frente)', color: '#34d399', prompt: 'Paso 4/5: Toca la Punta / frente de la varilla' },
        { key: 'elbow', label: 'Codo', color: '#f472b6', prompt: 'Paso 5/5: Toca el Codo de tu brazo de tiro' }
    ];

    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return JSON.parse(JSON.stringify(DEFAULTS));
            const parsed = JSON.parse(raw);
            return {
                ...DEFAULTS,
                ...parsed,
                visionSamples: Array.isArray(parsed.visionSamples) ? parsed.visionSamples : [],
                visionHistory: Array.isArray(parsed.visionHistory) ? parsed.visionHistory : []
            };
        } catch (e) {
            return JSON.parse(JSON.stringify(DEFAULTS));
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
            gain.gain.value = 0.09;
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + dur);
        } catch (e) {}
    }

    function classifyVision(offsetPct, offsetMm, dominantEye) {
        const absPct = Math.abs(offsetPct);
        let classification = '';
        let eyeKey = 'center';
        let advice = '';

        if (absPct <= 12) {
            classification = 'Centro de Visión Equilibrado (Central)';
            eyeKey = 'center';
            advice = 'Tu eje visual está centrado entre ambos ojos. Coloca el centro de tu barbilla exactamente sobre la varilla.';
        } else if (offsetPct > 12 && offsetPct <= 65) {
            classification = `Centro de Visión Parcial Derecho (+${offsetPct}%)`;
            eyeKey = 'right';
            advice = `Tu centro de visión está ~${Math.abs(offsetMm)} mm hacia tu ojo derecho. Alinea ese punto entre nariz y pupila derecha sobre la varilla.`;
        } else if (offsetPct > 65) {
            classification = `Centro de Visión en Ojo Derecho (+${offsetPct}%)`;
            eyeKey = 'right';
            advice = 'Tu eje visual pasa bajo tu pupila derecha. Ubica tu ojo derecho directamente sobre la línea de tiro.';
        } else if (offsetPct < -12 && offsetPct >= -65) {
            classification = `Centro de Visión Parcial Izquierdo (${offsetPct}%)`;
            eyeKey = 'left';
            advice = `Tu centro de visión está ~${Math.abs(offsetMm)} mm hacia tu ojo izquierdo. Ajusta tu cabeza para alinear ese punto exacto sobre el taco.`;
        } else {
            classification = `Centro de Visión en Ojo Izquierdo (${offsetPct}%)`;
            eyeKey = 'left';
            advice = 'Tu eje visual pasa bajo tu pupila izquierda. Alinea tu ojo izquierdo directamente sobre la línea de tiro.';
        }

        let dominanceMatch = '';
        if (dominantEye === eyeKey) {
            dominanceMatch = '✓ Coincide con tu ojo dominante declarado.';
        } else if (dominantEye === 'center') {
            dominanceMatch = `Declaraste visión central, pero tu alineación natural tiende hacia el lado ${eyeKey === 'right' ? 'derecho' : 'izquierdo'}.`;
        } else {
            dominanceMatch = `Nota: declaraste ojo dominante ${dominantEye === 'right' ? 'derecho' : 'izquierdo'}, pero tu eje se alinea ${eyeKey === 'center' ? 'al centro' : 'hacia el lado opuesto'} (posible dominancia cruzada).`;
        }

        return { classification, eyeKey, advice, dominanceMatch };
    }

    function createThumbnail(sourceCanvas) {
        try {
            const maxW = 240;
            const scale = sourceCanvas.width > maxW ? maxW / sourceCanvas.width : 1;
            const t = document.createElement('canvas');
            t.width = Math.round(sourceCanvas.width * scale);
            t.height = Math.round(sourceCanvas.height * scale);
            t.getContext('2d').drawImage(sourceCanvas, 0, 0, t.width, t.height);
            return t.toDataURL('image/jpeg', 0.65);
        } catch (e) {
            return '';
        }
    }

    function mount() {
        if (document.getElementById('tm-tecnica-realism')) return;

        const Engine = window.TiroMaestroVisionEngine;
        let state = loadState();
        let cadenceRunning = false;
        let cadenceTimeout = null;

        // Modos: 'auto' | 'drill' (entrenador de bajada) | 'manual'
        let mode = 'auto';
        let cameraStream = null;
        let currentFacing = 'user';
        let selectedDeviceId = '';
        let mirrorVideo = true;
        let digitalZoom = 1;
        let guideX = 50;
        let isVisionFull = false;
        let isCameraFull = false;
        let countdownTimer = null;

        let autoLoopId = null;
        let lastFrameTime = 0;
        let smoothEyeL = null;
        let smoothEyeR = null;
        let smoothFace = null;
        let stableFrames = 0;
        const STABLE_TARGET = 22; // ~2.2s continuos al 100% sin fallar ningún criterio
        let recentOffsets = [];
        let autoCaptureEnabled = true;

        // Estado del Entrenador de Bajada (Memoria Muscular + Detector Head Lift)
        let drillReps = 0;
        let drillHoldFrames = 0;
        let drillLocked = false;
        let drillBaselineY = null;
        let headLiftCount = 0;
        let headLiftAlertFrames = 0;

        // Estado del Test de Parpadeo Alterno
        let blinkStep = 0;
        let blinkLeftJump = null;

        // Estado de captura + Lupa 3x + arrastre de puntos
        let capturedBitmap = null;
        let measurePoints = [];
        let lastAnalysis = null;
        let draggingIdx = -1;
        let activePointer = null;

        const analysisCanvas = document.createElement('canvas');
        analysisCanvas.width = 240;
        analysisCanvas.height = 180;
        const analysisCtx = analysisCanvas.getContext('2d', { willReadFrequently: true });

        const panel = document.createElement('div');
        panel.id = 'tm-tecnica-realism';
        panel.className = 'fixed bottom-3 left-3 right-3 sm:left-auto sm:right-4 sm:w-[520px] z-40';
        panel.innerHTML = `
            <div id="tm-tr-card" class="bg-slate-900/95 text-white border border-purple-500/40 rounded-2xl shadow-2xl backdrop-blur-md overflow-hidden flex flex-col">
                <button id="tm-tr-toggle" type="button" class="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold bg-slate-800/90 hover:bg-slate-800 shrink-0">
                    <span class="text-purple-300">🎯 Biomecánica Pro: Centro de Visión IA y Cadencia</span>
                    <span id="tm-tr-arrow" class="text-slate-300">▲</span>
                </button>
                <div id="tm-tr-body" class="p-3 space-y-3 text-xs max-h-[82vh] overflow-y-auto">

                    <!-- 1. Evaluador Pro de Centro de Visión -->
                    <div id="tm-vc-section" class="bg-slate-800/85 rounded-xl p-3 border border-emerald-500/40 space-y-2.5">
                        <div class="flex flex-wrap items-center justify-between gap-1.5">
                            <div>
                                <p class="font-bold uppercase text-[10px] text-emerald-300 flex items-center gap-1.5">
                                    <span>👁️ Centro de Visión Pro</span>
                                    <span id="tm-vc-engine-badge" class="px-1.5 py-0.5 rounded bg-slate-950 text-[9px] text-cyan-300 border border-cyan-500/30">Listo</span>
                                </p>
                                <p id="tm-vc-saved-badge" class="text-[10px] text-slate-300"></p>
                            </div>
                            <div class="flex items-center gap-1.5">
                                <button id="tm-vc-help-btn" type="button" class="px-2 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 font-bold text-[11px]" title="Qué significa Nivel, Dist, Altura, Cabeza y Eje">❓ Guía</button>
                                <button id="tm-vc-compare-btn" type="button" class="px-2 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 font-bold text-[11px]" title="Comparar Antes vs. Después">📊 Antes/Después</button>
                                <button id="tm-vc-full-btn" type="button" class="px-2 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 font-bold text-[11px]" title="Ampliar a pantalla completa">⛶ Full</button>
                            </div>
                        </div>

                        <!-- Guía clara de conceptos: Nivel, Dist, Altura, Cabeza, Eje -->
                        <div id="tm-vc-help-box" class="hidden bg-slate-950/95 border border-cyan-500/45 rounded-xl p-2.5 space-y-1.5 text-[11px] text-slate-200 leading-snug">
                            <div class="flex items-center justify-between">
                                <span class="font-bold uppercase text-[10px] text-cyan-300">📖 ¿Qué significa cada indicador para llegar al 100%?</span>
                                <button id="tm-vc-help-close" type="button" class="text-slate-400 hover:text-white font-bold text-xs">✕</button>
                            </div>
                            <ul class="space-y-1 pl-1">
                                <li><strong class="text-emerald-300">Nivel:</strong> El celular debe estar horizontal (sin inclinación lateral <code>≤ ±3°</code>) para que la medición de tu cabeza sea real.</li>
                                <li><strong class="text-sky-300">Dist (Distancia):</strong> Qué tan cerca o lejos está tu rostro de la cámara; ni muy lejos ni pegado para que detecte bien tus pupilas.</li>
                                <li><strong class="text-amber-300">Altura:</strong> Tus ojos deben quedar a la misma altura vertical que el <strong>punto rojo</strong> en pantalla.</li>
                                <li><strong class="text-purple-300">Cabeza:</strong> Ambos ojos deben estar horizontales (sin ladear la cabeza hacia un hombro, <code>≤ ±2.5°</code>).</li>
                                <li><strong class="text-pink-300">Eje:</strong> La línea verde central debe pasar por el rango de tus ojos / ojo dominante; ahí es donde se identifica tu <strong>Centro de Visión</strong>.</li>
                            </ul>
                        </div>

                        <!-- 3 Modos: Automático | Entrenar Bajada | Manual 5 Puntos -->
                        <div class="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-700 text-[10px] sm:text-[11px]">
                            <button id="tm-vc-mode-auto" type="button" class="py-1.5 rounded-lg font-bold bg-emerald-600 text-white">⚡ Automático</button>
                            <button id="tm-vc-mode-drill" type="button" class="py-1.5 rounded-lg font-bold text-slate-300 hover:bg-slate-800">🏋️ Entrenar Bajada</button>
                            <button id="tm-vc-mode-manual" type="button" class="py-1.5 rounded-lg font-bold text-slate-300 hover:bg-slate-800">📐 5 Puntos</button>
                        </div>

                        <!-- Referencia de Ojo Dominante + Test de Parpadeo Alterno -->
                        <div class="bg-slate-900/70 rounded-xl p-2 border border-slate-700 space-y-1.5">
                            <div class="flex items-center justify-between gap-2">
                                <span class="font-bold uppercase text-[10px] text-purple-300">Ojo Dominante de Referencia</span>
                                <button id="tm-vc-blink-btn" type="button" class="px-2 py-0.5 rounded-lg bg-purple-700 hover:bg-purple-600 text-[10px] font-bold">👁️ Test Parpadeo (10s)</button>
                            </div>
                            <div class="grid grid-cols-3 gap-1.5">
                                <button type="button" data-eye="left" class="tm-tr-eye py-1 rounded-lg bg-slate-800 border border-slate-600 font-bold text-[11px]">Izquierdo</button>
                                <button type="button" data-eye="center" class="tm-tr-eye py-1 rounded-lg bg-slate-800 border border-slate-600 font-bold text-[11px]">Central</button>
                                <button type="button" data-eye="right" class="tm-tr-eye py-1 rounded-lg bg-slate-800 border border-slate-600 font-bold text-[11px]">Derecho</button>
                            </div>
                            <!-- Asistente de Parpadeo Alterno -->
                            <div id="tm-vc-blink-wizard" class="hidden bg-slate-950 border border-purple-500/50 rounded-lg p-2 space-y-2 text-[11px]">
                                <p id="tm-vc-blink-text" class="text-purple-200 font-semibold"></p>
                                <div id="tm-vc-blink-actions" class="flex gap-1.5"></div>
                            </div>
                            <p id="tm-tr-eye-guide" class="text-[10px] text-emerald-300/90 leading-snug"></p>
                        </div>

                        <!-- Panel Comparativa Antes vs. Después -->
                        <div id="tm-vc-compare-box" class="hidden bg-slate-950/95 border border-amber-500/45 rounded-xl p-2.5 space-y-2">
                            <div class="flex items-center justify-between">
                                <span class="font-bold uppercase text-[10px] text-amber-300">📊 Comparativa Antes vs. Después</span>
                                <button id="tm-vc-compare-close" type="button" class="text-slate-400 hover:text-white font-bold text-xs">✕</button>
                            </div>
                            <div id="tm-vc-compare-content" class="text-[11px] text-slate-300"></div>
                        </div>

                        <!-- Simulador Visual "Qué Debes Ver en Este Momento" -->
                        <div class="bg-slate-950/90 rounded-xl p-2 border border-cyan-500/40 space-y-1">
                            <div class="flex items-center justify-between">
                                <span class="font-bold uppercase text-[10px] text-cyan-300">👀 Qué Debes Ver (Visión Binocular)</span>
                                <span id="tm-vc-sim-status" class="text-[10px] font-bold text-emerald-400">Alineado ✓</span>
                            </div>
                            <canvas id="tm-vc-pov-canvas" width="420" height="106" class="w-full h-auto rounded-lg border border-slate-700 bg-slate-900 block"></canvas>
                            <p id="tm-vc-pov-text" class="text-[10px] text-slate-300 leading-snug"></p>
                        </div>

                        <!-- Panel de Entrenador de Bajada (solo visible en modo 'drill') -->
                        <div id="tm-vc-drill-hud" class="hidden bg-emerald-950/60 border border-emerald-500/50 rounded-xl p-2.5 flex items-center justify-between gap-2">
                            <div>
                                <p class="text-[10px] uppercase font-bold text-emerald-300">Entrenador de Bajada (Memoria Muscular)</p>
                                <p id="tm-vc-drill-target" class="text-[11px] text-slate-200"></p>
                            </div>
                            <div class="text-right shrink-0">
                                <p id="tm-vc-drill-reps" class="text-xl font-black text-yellow-400 leading-none">0 reps</p>
                                <p id="tm-vc-drill-best" class="text-[10px] text-emerald-300">Récord: 0</p>
                            </div>
                        </div>

                        <!-- Acciones de entrada: Cámara o Subir Foto -->
                        <div class="flex gap-2">
                            <button id="tm-tr-cam-btn" type="button" class="flex-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-bold text-xs">📷 Activar Cámara</button>
                            <button id="tm-vc-upload-btn" type="button" class="py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 font-bold text-xs">📁 Foto</button>
                            <input id="tm-vc-upload-input" type="file" accept="image/*" class="hidden">
                        </div>

                        <!-- Controles de cámara -->
                        <div id="tm-vc-cam-controls" class="hidden space-y-2">
                            <div class="flex flex-wrap items-center gap-1.5">
                                <select id="tm-vc-camera-select" class="flex-1 min-w-[130px] bg-slate-900 text-white rounded-lg px-2 py-1.5 border border-slate-600 text-[11px] font-semibold">
                                    <option value="">Cámara automática</option>
                                </select>
                                <button id="tm-vc-flip-btn" type="button" class="px-2.5 py-1.5 rounded-lg bg-cyan-700 hover:bg-cyan-600 text-[11px] font-bold" title="Cambiar entre cámara trasera y frontal">🔄 Trasera/Frontal</button>
                                <button id="tm-vc-cam-full-btn" type="button" class="px-2 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-[11px] font-bold" title="Cámara a pantalla completa">⛶ Full Cámara</button>
                                <button id="tm-vc-mirror-btn" type="button" class="px-2 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-[11px] font-bold" title="Espejo horizontal">🪞</button>
                                <label id="tm-vc-autocap-wrap" class="flex items-center gap-1 text-[10px] bg-slate-900 px-2 py-1.5 rounded-lg border border-slate-600 cursor-pointer">
                                    <input id="tm-vc-autocap-chk" type="checkbox" checked class="accent-emerald-400"> Auto-Foto
                                </label>
                            </div>
                            <div class="grid grid-cols-2 gap-2 text-[10px] text-slate-300">
                                <label>Zoom (<span id="tm-vc-zoom-val">1.0</span>x)<input id="tm-vc-zoom" type="range" min="1" max="3" step="0.1" value="1" class="w-full accent-emerald-400"></label>
                                <label>Guía eje (<span id="tm-vc-guide-val">50</span>%)<input id="tm-vc-guide" type="range" min="20" max="80" step="1" value="50" class="w-full accent-cyan-400"></label>
                            </div>
                        </div>

                        <!-- Vista en vivo + Canvas Overlay (IA + Giroscopio + Zona Objetivo) -->
                        <div id="tm-tr-cam-wrap" class="hidden relative rounded-xl overflow-hidden bg-black aspect-video border border-slate-600">
                            <video id="tm-tr-video" autoplay playsinline muted class="w-full h-full object-cover transition-transform duration-150"></video>
                            <canvas id="tm-vc-overlay" class="pointer-events-none absolute inset-0 w-full h-full"></canvas>
                            <div id="tm-vc-target-dot" class="pointer-events-none absolute top-[38%] -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 border-white bg-red-600/90 shadow-[0_0_14px_#ef4444]" style="left:50%;"></div>
                            <span id="tm-vc-countdown" class="hidden pointer-events-none absolute inset-0 flex items-center justify-center text-6xl font-black text-yellow-400 bg-black/35">5</span>
                            <!-- Controles flotantes exclusivos en Pantalla Full de Cámara -->
                            <div id="tm-vc-camfull-hud" class="hidden absolute top-3 left-3 right-3 z-30 flex flex-wrap items-center justify-between gap-2">
                                <div class="flex items-center gap-1.5">
                                    <button id="tm-vc-cf-flip" type="button" class="px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-500 text-white text-xs font-bold shadow-lg">🔄 Trasera/Frontal</button>
                                    <button id="tm-vc-cf-mirror" type="button" class="px-2.5 py-1.5 rounded-xl bg-slate-900/90 border border-slate-500 text-white text-xs font-bold shadow-lg">🪞</button>
                                </div>
                                <div class="flex items-center gap-1.5">
                                    <button id="tm-vc-cf-snap" type="button" class="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow-lg">📸 Capturar</button>
                                    <button id="tm-vc-cf-exit" type="button" class="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-lg">✕ Salir Full</button>
                                </div>
                            </div>
                            <div id="tm-vc-auto-hud" class="pointer-events-none absolute bottom-1.5 left-2 right-2 bg-black/80 rounded-lg px-2.5 py-1.5 space-y-1">
                                <div class="flex justify-between text-[10px] font-bold">
                                    <span id="tm-vc-live-readout" class="text-emerald-300">Iniciando detector de iris...</span>
                                    <span id="tm-vc-stable-pct" class="text-amber-300">0%</span>
                                </div>
                                <div class="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                    <div id="tm-vc-stable-bar" class="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-100" style="width:0%"></div>
                                </div>
                            </div>
                        </div>

                        <!-- Botones de captura manual -->
                        <div id="tm-vc-capture-row" class="hidden flex gap-2">
                            <button id="tm-vc-snap-btn" type="button" class="flex-1 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 font-bold text-xs">📸 Capturar Ahora</button>
                            <button id="tm-vc-timer-btn" type="button" class="flex-1 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 font-bold text-xs">⏱️ Temporizador 5s</button>
                        </div>

                        <!-- Lienzo interactivo con Lupa Táctil 3x y puntos arrastrables -->
                        <div id="tm-vc-measure-wrap" class="hidden space-y-2">
                            <div id="tm-vc-step-banner" class="px-2.5 py-1.5 rounded-lg bg-indigo-950/90 border border-indigo-500/50 text-[11px] font-bold text-indigo-200 text-center"></div>
                            <div class="relative rounded-xl overflow-hidden bg-black border border-cyan-500/60">
                                <canvas id="tm-vc-canvas" class="w-full h-auto block cursor-crosshair touch-none"></canvas>
                            </div>
                            <div id="tm-vc-result-box" class="hidden bg-slate-950/95 border border-emerald-500/50 rounded-xl p-2.5 space-y-1.5">
                                <p id="tm-vc-res-title" class="text-sm font-black text-emerald-400"></p>
                                <div id="tm-vc-res-grid" class="grid grid-cols-2 gap-1.5 text-[10px]"></div>
                                <p id="tm-vc-res-dom" class="text-[11px] text-purple-300 font-semibold leading-snug"></p>
                                <p id="tm-vc-res-advice" class="text-[11px] text-slate-200 leading-snug"></p>
                            </div>
                            <div class="flex flex-wrap gap-1.5">
                                <button id="tm-vc-undo-pt" type="button" class="py-1.5 px-2 rounded-lg bg-slate-700 hover:bg-slate-600 font-bold text-[11px]">↩ Deshacer</button>
                                <button id="tm-vc-redo-pts" type="button" class="py-1.5 px-2 rounded-lg bg-slate-700 hover:bg-slate-600 font-bold text-[11px]">↺ Reiniciar</button>
                                <button id="tm-vc-retake" type="button" class="py-1.5 px-2 rounded-lg bg-slate-700 hover:bg-slate-600 font-bold text-[11px]">📷 Nueva</button>
                                <button id="tm-vc-add-sample" type="button" class="hidden flex-1 py-1.5 px-2 rounded-lg bg-amber-600 hover:bg-amber-500 font-bold text-[11px]">➕ Promediar</button>
                                <button id="tm-vc-save-res" type="button" class="hidden flex-1 py-1.5 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-bold text-[11px]">💾 Guardar</button>
                                <button id="tm-vc-dl-res" type="button" class="hidden flex-1 py-1.5 px-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 font-bold text-[11px]">⬇ PNG</button>
                            </div>
                        </div>

                        <!-- Promedio de capturas -->
                        <div id="tm-vc-samples-box" class="hidden bg-slate-900/80 border border-amber-500/35 rounded-xl p-2 space-y-1">
                            <div class="flex items-center justify-between">
                                <span class="text-[10px] font-bold uppercase text-amber-300">📊 Promedio Real de Capturas</span>
                                <button id="tm-vc-clear-samples" type="button" class="text-[10px] text-red-400 hover:underline font-bold">Limpiar</button>
                            </div>
                            <p id="tm-vc-samples-summary" class="text-[11px] text-white font-semibold"></p>
                        </div>

                        <p id="tm-tr-cam-msg" class="text-[10px] text-slate-400 leading-snug"></p>
                    </div>

                    <!-- 2. Cadencia 4 tiempos -->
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
                        <div id="tm-tr-quiet-eye" class="mt-1.5 text-center py-1 px-2 rounded-lg bg-indigo-950/80 border border-indigo-500/40 text-[11px] font-semibold text-cyan-300">
                            👁️ Quiet Eye: mantén los ojos fijos 1.0–1.5s en el punto de contacto antes de tirar
                        </div>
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
            quietEye: document.getElementById('tm-tr-quiet-eye'),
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
            engineBadge: document.getElementById('tm-vc-engine-badge'),
            savedBadge: document.getElementById('tm-vc-saved-badge'),
            helpBtn: document.getElementById('tm-vc-help-btn'),
            helpBox: document.getElementById('tm-vc-help-box'),
            helpClose: document.getElementById('tm-vc-help-close'),
            camFullBtn: document.getElementById('tm-vc-cam-full-btn'),
            camFullHud: document.getElementById('tm-vc-camfull-hud'),
            cfFlip: document.getElementById('tm-vc-cf-flip'),
            cfMirror: document.getElementById('tm-vc-cf-mirror'),
            cfSnap: document.getElementById('tm-vc-cf-snap'),
            cfExit: document.getElementById('tm-vc-cf-exit'),
            compareBtn: document.getElementById('tm-vc-compare-btn'),
            compareBox: document.getElementById('tm-vc-compare-box'),
            compareClose: document.getElementById('tm-vc-compare-close'),
            compareContent: document.getElementById('tm-vc-compare-content'),
            blinkBtn: document.getElementById('tm-vc-blink-btn'),
            blinkWizard: document.getElementById('tm-vc-blink-wizard'),
            blinkText: document.getElementById('tm-vc-blink-text'),
            blinkActions: document.getElementById('tm-vc-blink-actions'),
            modeAuto: document.getElementById('tm-vc-mode-auto'),
            modeDrill: document.getElementById('tm-vc-mode-drill'),
            modeManual: document.getElementById('tm-vc-mode-manual'),
            drillHud: document.getElementById('tm-vc-drill-hud'),
            drillTarget: document.getElementById('tm-vc-drill-target'),
            drillReps: document.getElementById('tm-vc-drill-reps'),
            drillBest: document.getElementById('tm-vc-drill-best'),
            povCanvas: document.getElementById('tm-vc-pov-canvas'),
            simStatus: document.getElementById('tm-vc-sim-status'),
            povText: document.getElementById('tm-vc-pov-text'),
            fullBtn: document.getElementById('tm-vc-full-btn'),
            camBtn: document.getElementById('tm-tr-cam-btn'),
            uploadBtn: document.getElementById('tm-vc-upload-btn'),
            uploadInput: document.getElementById('tm-vc-upload-input'),
            camControls: document.getElementById('tm-vc-cam-controls'),
            camSelect: document.getElementById('tm-vc-camera-select'),
            flipBtn: document.getElementById('tm-vc-flip-btn'),
            mirrorBtn: document.getElementById('tm-vc-mirror-btn'),
            autoCapChk: document.getElementById('tm-vc-autocap-chk'),
            autoCapWrap: document.getElementById('tm-vc-autocap-wrap'),
            zoomInput: document.getElementById('tm-vc-zoom'),
            zoomVal: document.getElementById('tm-vc-zoom-val'),
            guideInput: document.getElementById('tm-vc-guide'),
            guideVal: document.getElementById('tm-vc-guide-val'),
            targetDot: document.getElementById('tm-vc-target-dot'),
            camWrap: document.getElementById('tm-tr-cam-wrap'),
            video: document.getElementById('tm-tr-video'),
            overlay: document.getElementById('tm-vc-overlay'),
            autoHud: document.getElementById('tm-vc-auto-hud'),
            liveReadout: document.getElementById('tm-vc-live-readout'),
            stablePct: document.getElementById('tm-vc-stable-pct'),
            stableBar: document.getElementById('tm-vc-stable-bar'),
            countdown: document.getElementById('tm-vc-countdown'),
            captureRow: document.getElementById('tm-vc-capture-row'),
            snapBtn: document.getElementById('tm-vc-snap-btn'),
            timerBtn: document.getElementById('tm-vc-timer-btn'),
            measureWrap: document.getElementById('tm-vc-measure-wrap'),
            stepBanner: document.getElementById('tm-vc-step-banner'),
            canvas: document.getElementById('tm-vc-canvas'),
            resultBox: document.getElementById('tm-vc-result-box'),
            resTitle: document.getElementById('tm-vc-res-title'),
            resGrid: document.getElementById('tm-vc-res-grid'),
            resDom: document.getElementById('tm-vc-res-dom'),
            resAdvice: document.getElementById('tm-vc-res-advice'),
            undoPtBtn: document.getElementById('tm-vc-undo-pt'),
            redoPtsBtn: document.getElementById('tm-vc-redo-pts'),
            retakeBtn: document.getElementById('tm-vc-retake'),
            addSampleBtn: document.getElementById('tm-vc-add-sample'),
            saveResBtn: document.getElementById('tm-vc-save-res'),
            dlResBtn: document.getElementById('tm-vc-dl-res'),
            samplesBox: document.getElementById('tm-vc-samples-box'),
            samplesSummary: document.getElementById('tm-vc-samples-summary'),
            clearSamplesBtn: document.getElementById('tm-vc-clear-samples'),
            camMsg: document.getElementById('tm-tr-cam-msg')
        };

        // --- Test Guiado de Parpadeo Alterno ---
        function renderBlinkWizard() {
            if (blinkStep === 0) {
                el.blinkWizard.classList.add('hidden');
                return;
            }
            el.blinkWizard.classList.remove('hidden');
            el.blinkActions.innerHTML = '';

            if (blinkStep === 1) {
                el.blinkText.textContent = 'Paso 1/3: Sostén tu pulgar o un lápiz a brazo extendido tapando el punto rojo con AMBOS ojos abiertos.';
                const b = document.createElement('button');
                b.type = 'button';
                b.className = 'flex-1 py-1.5 rounded bg-purple-600 hover:bg-purple-500 font-bold';
                b.textContent = 'Listo, siguiente →';
                b.onclick = () => { blinkStep = 2; renderBlinkWizard(); };
                el.blinkActions.appendChild(b);
            } else if (blinkStep === 2) {
                el.blinkText.textContent = 'Paso 2/3: Sin mover la mano, CIERRA SOLO TU OJO IZQUIERDO. ¿El lápiz se mantuvo tapando el punto rojo o saltó a un lado?';
                [
                    { label: 'Se mantuvo (no saltó)', val: false },
                    { label: 'Saltó a un lado', val: true }
                ].forEach((opt) => {
                    const b = document.createElement('button');
                    b.type = 'button';
                    b.className = 'flex-1 py-1.5 rounded bg-slate-800 hover:bg-purple-600 border border-slate-600 font-bold';
                    b.textContent = opt.label;
                    b.onclick = () => { blinkLeftJump = opt.val; blinkStep = 3; renderBlinkWizard(); };
                    el.blinkActions.appendChild(b);
                });
            } else if (blinkStep === 3) {
                el.blinkText.textContent = 'Paso 3/3: Ahora abre ambos y CIERRA SOLO TU OJO DERECHO. ¿El lápiz se mantuvo o saltó?';
                [
                    { label: 'Se mantuvo', val: false },
                    { label: 'Saltó a un lado', val: true }
                ].forEach((opt) => {
                    const b = document.createElement('button');
                    b.type = 'button';
                    b.className = 'flex-1 py-1.5 rounded bg-slate-800 hover:bg-emerald-600 border border-slate-600 font-bold';
                    b.textContent = opt.label;
                    b.onclick = () => {
                        const rightJump = opt.val;
                        // Si al cerrar izq NO saltó y al cerrar der SÍ saltó -> ojo derecho dominante
                        if (!blinkLeftJump && rightJump) state.dominantEye = 'right';
                        else if (blinkLeftJump && !rightJump) state.dominantEye = 'left';
                        else state.dominantEye = 'center';
                        blinkStep = 0;
                        tone(880, 0.1);
                        renderBlinkWizard();
                        render();
                    };
                    el.blinkActions.appendChild(b);
                });
            }
        }

        // --- Comparativa Antes vs. Después ---
        function renderCompareBox() {
            const hist = state.visionHistory || [];
            if (hist.length < 2) {
                el.compareContent.innerHTML = `<p class="text-slate-400">Guarda al menos <strong>2 evaluaciones</strong> (botón 💾 Guardar) para comparar tu postura Antes vs. Después. Actualmente tienes ${hist.length}.</p>`;
                return;
            }
            const first = hist[0];
            const latest = hist[hist.length - 1];
            const dMm = Number((latest.offsetMm - first.offsetMm).toFixed(1));
            const dTilt = Number((Math.abs(latest.tiltDeg) - Math.abs(first.tiltDeg)).toFixed(1));

            el.compareContent.innerHTML = `
                <div class="grid grid-cols-2 gap-2 mb-2">
                    <div class="bg-slate-900 rounded-lg p-2 border border-slate-700">
                        <p class="text-[10px] font-bold text-amber-300 uppercase mb-1">Antes (${first.date})</p>
                        ${first.thumb ? `<img src="${first.thumb}" class="w-full rounded mb-1 border border-slate-700">` : ''}
                        <p class="font-bold text-white">${first.offsetPct > 0 ? '+' : ''}${first.offsetPct}% (${first.offsetMm} mm)</p>
                        <p class="text-[10px] text-slate-400">Cabeza: ${first.tiltDeg}° • Taco: ${first.cueAngleDeg || 0}°</p>
                    </div>
                    <div class="bg-slate-900 rounded-lg p-2 border border-emerald-500/40">
                        <p class="text-[10px] font-bold text-emerald-400 uppercase mb-1">Actual (${latest.date})</p>
                        ${latest.thumb ? `<img src="${latest.thumb}" class="w-full rounded mb-1 border border-slate-700">` : ''}
                        <p class="font-bold text-white">${latest.offsetPct > 0 ? '+' : ''}${latest.offsetPct}% (${latest.offsetMm} mm)</p>
                        <p class="text-[10px] text-slate-400">Cabeza: ${latest.tiltDeg}° • Taco: ${latest.cueAngleDeg || 0}°</p>
                    </div>
                </div>
                <p class="text-[11px] font-semibold text-cyan-300">
                    Evolución: Δ Centro Visión ${dMm > 0 ? '+' : ''}${dMm} mm • Inclinación de cabeza ${dTilt <= 0 ? `mejoró ${Math.abs(dTilt)}° ✓` : `subió ${dTilt}°`} (${hist.length} registros).
                </p>
            `;
        }

        // --- Simulador "Qué Debes Ver" (Binocular) ---
        function drawBinocularPreview(offsetPct) {
            const ctx = el.povCanvas.getContext('2d');
            const W = el.povCanvas.width, H = el.povCanvas.height;
            ctx.clearRect(0, 0, W, H);

            const bg = ctx.createLinearGradient(0, 0, 0, H);
            bg.addColorStop(0, '#0f172a');
            bg.addColorStop(0.55, '#064e3b');
            bg.addColorStop(1, '#022c22');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, W, H);

            const cx = W / 2, targetY = H * 0.34;
            ctx.strokeStyle = 'rgba(255,255,255,0.22)';
            ctx.setLineDash([4, 4]);
            ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, H); ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = '#ef4444';
            ctx.beginPath(); ctx.arc(cx, targetY, 11, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(cx, targetY, 3, 0, Math.PI * 2); ctx.fill();

            const clamped = Math.max(-100, Math.min(100, offsetPct || 0));
            const targetRef = state.visionResult ? state.visionResult.offsetPct : (state.dominantEye === 'right' ? 45 : (state.dominantEye === 'left' ? -45 : 0));
            const ghostSide = state.dominantEye === 'left' ? 1 : -1;
            const strongX = cx + ((clamped - targetRef) * 0.38);
            const ghostX = strongX + ghostSide * 44;

            ctx.save();
            ctx.globalAlpha = 0.28;
            ctx.fillStyle = '#cbd5e1';
            ctx.beginPath(); ctx.roundRect(ghostX - 5, targetY + 2, 10, H - targetY, 5); ctx.fill();
            ctx.restore();

            ctx.save();
            ctx.globalAlpha = 0.92;
            const cueG = ctx.createLinearGradient(strongX - 6, 0, strongX + 6, 0);
            cueG.addColorStop(0, '#78350f'); cueG.addColorStop(0.5, '#fde68a'); cueG.addColorStop(1, '#78350f');
            ctx.fillStyle = cueG;
            ctx.beginPath(); ctx.roundRect(strongX - 6, targetY + 1, 12, H - targetY, 5); ctx.fill();
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(strongX - 6, targetY + 1, 12, 6);
            ctx.restore();

            const aligned = Math.abs(strongX - cx) <= 14;
            el.simStatus.textContent = aligned ? '✓ En tu Centro de Visión' : '↔ Ajusta postura lateral';
            el.simStatus.className = aligned ? 'text-[10px] font-bold text-emerald-400' : 'text-[10px] font-bold text-amber-300';
            el.povText.innerHTML = 'Al enfocar el <strong>punto rojo</strong>, verás el lápiz/taco ligeramente doble: la <strong>imagen firme</strong> debe tapar justo el punto rojo y la <em>imagen fantasma</em> quedar a un costado.';
        }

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
                { label: '1. Péndulo atrás suave...', eye: '👁️ Ojos: confirma el punto exacto en la BOLA OBJETIVO', ms: state.backswingMs, freq: 440 },
                { label: '2. Pausa en bola blanca (apunta)', eye: '👁️ Ojos: verifica el punto de golpeo en la BOLA BLANCA', ms: state.pauseCueMs, freq: 520 },
                { label: '3. PAUSA FINAL ATRÁS (Set / Pause)', eye: '🎯 QUIET EYE: fija 100% la mirada en el punto de contacto', ms: state.setPauseMs, freq: 660 },
                { label: '4. ¡ACELERA Y FOLLOW-THROUGH!', eye: '🛑 NO LEVANTES LA CABEZA — mantén la vista en el contacto', ms: state.followMs, freq: 880 }
            ];
            const s = steps[index % steps.length];
            el.phase.textContent = s.label;
            if (el.quietEye) el.quietEye.textContent = s.eye;
            tone(s.freq, 0.08);
            cadenceTimeout = setTimeout(() => runStep(index + 1), s.ms);
        }

        // --- Pantalla completa exclusiva de la CÁMARA (portal directo a document.body para evitar recorte por backdrop-filter/overflow) ---
        const camPlaceholder = document.createComment('tm-cam-placeholder');
        function setCameraFull(enable) {
            isCameraFull = enable;
            if (enable) {
                if (el.camWrap.parentNode && el.camWrap.parentNode !== document.body) {
                    el.camWrap.parentNode.insertBefore(camPlaceholder, el.camWrap);
                    document.body.appendChild(el.camWrap);
                }
                el.camWrap.className = 'fixed inset-0 z-[9999] bg-black w-screen h-[100dvh] rounded-none border-none overflow-hidden';
                el.camFullHud.classList.remove('hidden');
                el.camFullBtn.textContent = '✕ Salir Full';
            } else {
                if (camPlaceholder.parentNode) {
                    camPlaceholder.parentNode.insertBefore(el.camWrap, camPlaceholder);
                    camPlaceholder.parentNode.removeChild(camPlaceholder);
                }
                el.camWrap.className = 'relative rounded-xl overflow-hidden bg-black aspect-video border border-slate-600';
                el.camFullHud.classList.add('hidden');
                el.camFullBtn.textContent = '⛶ Full Cámara';
            }
            if (window.parent && window.parent !== window) {
                window.parent.postMessage({ type: 'tiro-maestro:immersive', active: enable || isVisionFull }, '*');
            }
        }

        // --- Pantalla Completa del Panel ---
        function setVisionFull(enable) {
            isVisionFull = enable;
            if (enable) {
                panel.className = 'fixed inset-0 z-50 p-0';
                el.card.className = 'bg-slate-950 text-white w-full h-full flex flex-col overflow-hidden';
                el.body.className = 'p-3 sm:p-5 space-y-3 text-xs flex-1 overflow-y-auto max-w-4xl w-full mx-auto';
                el.fullBtn.textContent = '✕ Salir Full';
            } else {
                panel.className = 'fixed bottom-3 left-3 right-3 sm:left-auto sm:right-4 sm:w-[520px] z-40';
                el.card.className = 'bg-slate-900/95 text-white border border-purple-500/40 rounded-2xl shadow-2xl backdrop-blur-md overflow-hidden flex flex-col';
                el.body.className = 'p-3 space-y-3 text-xs max-h-[82vh] overflow-y-auto';
                el.fullBtn.textContent = '⛶ Full';
            }
            if (window.parent && window.parent !== window) {
                window.parent.postMessage({ type: 'tiro-maestro:immersive', active: enable }, '*');
            }
        }

        // --- Cámara y Bucle IA + Giroscopio + Entrenador de Bajada ---
        function applyVideoTransform() {
            const scaleX = mirrorVideo ? -digitalZoom : digitalZoom;
            el.video.style.transform = `scale(${scaleX}, ${digitalZoom})`;
            el.zoomVal.textContent = digitalZoom.toFixed(1);
            el.guideVal.textContent = String(guideX);
            el.targetDot.style.left = `${guideX}%`;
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

        function stopAutoLoop() {
            if (autoLoopId) { cancelAnimationFrame(autoLoopId); autoLoopId = null; }
            smoothEyeL = null; smoothEyeR = null; smoothFace = null;
            stableFrames = 0; recentOffsets = []; drillHoldFrames = 0; drillLocked = false;
            if (Engine && Engine.Gyro) Engine.Gyro.stop();
        }

        function stopCamera() {
            if (isCameraFull) setCameraFull(false);
            stopAutoLoop();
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
            el.camBtn.textContent = '📷 Activar Cámara';
        }

        function drawAutoLoop(timestamp) {
            if (!cameraStream || el.camWrap.classList.contains('hidden')) { autoLoopId = null; return; }
            autoLoopId = requestAnimationFrame(drawAutoLoop);
            if (timestamp - lastFrameTime < 85) return;
            lastFrameTime = timestamp;

            const video = el.video;
            if (!video.videoWidth || !video.videoHeight) return;

            const sw = video.videoWidth / digitalZoom;
            const sh = video.videoHeight / digitalZoom;
            const sx = (video.videoWidth - sw) / 2;
            const sy = (video.videoHeight - sh) / 2;

            analysisCtx.save();
            analysisCtx.clearRect(0, 0, analysisCanvas.width, analysisCanvas.height);
            if (mirrorVideo) {
                analysisCtx.translate(analysisCanvas.width, 0);
                analysisCtx.scale(-1, 1);
            }
            analysisCtx.drawImage(video, sx, sy, sw, sh, 0, 0, analysisCanvas.width, analysisCanvas.height);
            analysisCtx.restore();

            const ov = el.overlay;
            if (ov.width !== ov.clientWidth || ov.height !== ov.clientHeight) {
                ov.width = ov.clientWidth || 640;
                ov.height = ov.clientHeight || 360;
            }
            const octx = ov.getContext('2d');
            const OW = ov.width, OH = ov.height;
            octx.clearRect(0, 0, OW, OH);

            // Nivel de burbuja con Giroscopio
            if (Engine && Engine.Gyro) Engine.Gyro.drawLevel(octx, OW, OH);

            const axisX = (guideX / 100) * OW;
            octx.strokeStyle = 'rgba(52, 211, 153, 0.85)';
            octx.lineWidth = 2;
            octx.beginPath(); octx.moveTo(axisX, 0); octx.lineTo(axisX, OH); octx.stroke();

            if (mode === 'manual') {
                el.liveReadout.textContent = 'Modo 5 Puntos: captura cuando estés en postura';
                el.stablePct.textContent = '';
                el.stableBar.style.width = '0%';
                return;
            }

            const det = Engine ? Engine.detectFromCanvas(analysisCanvas, analysisCtx) : null;
            if (det) {
                el.engineBadge.textContent = det.engine === 'mediapipe' ? '🧠 IA Iris' : '⚡ Offline';
            }

            if (!det) {
                stableFrames = Math.max(0, stableFrames - 2);
                drillHoldFrames = 0;
                drillLocked = false;
                el.liveReadout.textContent = 'Buscando rostro e iris (asegura buena luz frontal)...';
                const pct = Math.round((stableFrames / STABLE_TARGET) * 100);
                el.stablePct.textContent = `${pct}%`;
                el.stableBar.style.width = `${pct}%`;
                return;
            }

            const alpha = det.engine === 'mediapipe' ? 0.45 : 0.30;
            let isSteady = false;
            if (!smoothEyeL) {
                smoothEyeL = { ...det.eyeL }; smoothEyeR = { ...det.eyeR }; smoothFace = { ...det.face };
            } else {
                const move = Math.hypot(det.eyeL.x - smoothEyeL.x, det.eyeL.y - smoothEyeL.y)
                           + Math.hypot(det.eyeR.x - smoothEyeR.x, det.eyeR.y - smoothEyeR.y);
                smoothEyeL.x += (det.eyeL.x - smoothEyeL.x) * alpha;
                smoothEyeL.y += (det.eyeL.y - smoothEyeL.y) * alpha;
                smoothEyeR.x += (det.eyeR.x - smoothEyeR.x) * alpha;
                smoothEyeR.y += (det.eyeR.y - smoothEyeR.y) * alpha;
                smoothFace.x += (det.face.x - smoothFace.x) * alpha;
                smoothFace.y += (det.face.y - smoothFace.y) * alpha;
                smoothFace.w += (det.face.w - smoothFace.w) * alpha;
                smoothFace.h += (det.face.h - smoothFace.h) * alpha;
                isSteady = move < 0.025;
            }

            const lx = smoothEyeL.x * OW, ly = smoothEyeL.y * OH;
            const rx = smoothEyeR.x * OW, ry = smoothEyeR.y * OH;
            const midX = (lx + rx) / 2;
            const halfIpd = Math.max(8, (rx - lx) / 2);

            const offsetRatio = (axisX - midX) / halfIpd;
            const offsetPct = Math.max(-130, Math.min(130, Math.round(offsetRatio * 100)));
            const offsetMm = Number((offsetRatio * 31.5).toFixed(1));
            const rawTilt = (Math.atan2(ry - ly, rx - lx) * 180) / Math.PI;
            const phoneRoll = (Engine && Engine.Gyro && Engine.Gyro.available) ? Engine.Gyro.rollDeg : 0;
            const tiltDeg = Number((rawTilt - phoneRoll).toFixed(1));

            // Dibujar detección sobre el video
            octx.strokeStyle = '#38bdf8';
            octx.lineWidth = 2;
            octx.beginPath(); octx.moveTo(lx, ly); octx.lineTo(rx, ry); octx.stroke();

            [[lx, ly], [rx, ry]].forEach(([px, py]) => {
                octx.beginPath(); octx.arc(px, py, 7, 0, Math.PI * 2); octx.strokeStyle = '#22d3ee'; octx.stroke();
                octx.beginPath(); octx.arc(px, py, 2.5, 0, Math.PI * 2); octx.fillStyle = '#facc15'; octx.fill();
            });

            octx.strokeStyle = 'rgba(255,255,255,0.75)';
            octx.setLineDash([5, 4]);
            octx.beginPath(); octx.moveTo(midX, Math.min(ly, ry) - 20); octx.lineTo(midX, Math.max(ly, ry) + 40); octx.stroke();
            octx.setLineDash([]);

            drawBinocularPreview(offsetPct);

            // --- MODO ENTRENADOR DE BAJADA (MEMORIA MUSCULAR + DETECTOR HEAD LIFT) ---
            if (mode === 'drill') {
                const targetMm = state.visionResult ? state.visionResult.offsetMm : 0;
                const diffMm = Math.abs(offsetMm - targetMm);
                const headOk = Math.abs(tiltDeg) <= 3.5;
                const inZone = diffMm <= 3.5 && headOk;
                const midYNow = (smoothEyeL.y + smoothEyeR.y) / 2;

                const targetX = midX + (targetMm / 31.5) * halfIpd;
                octx.fillStyle = inZone ? 'rgba(16, 185, 129, 0.28)' : 'rgba(245, 158, 11, 0.18)';
                octx.fillRect(targetX - 14, 0, 28, OH);

                // Línea horizontal de referencia de altura (Head Lift)
                if (drillBaselineY !== null) {
                    const baseYpx = drillBaselineY * OH;
                    octx.strokeStyle = headLiftAlertFrames > 0 ? '#ef4444' : 'rgba(56, 189, 248, 0.7)';
                    octx.setLineDash([4, 4]);
                    octx.beginPath(); octx.moveTo(0, baseYpx); octx.lineTo(OW, baseYpx); octx.stroke();
                    octx.setLineDash([]);
                }

                if (inZone) {
                    if (!drillLocked) {
                        if (drillHoldFrames === 0) drillBaselineY = midYNow;
                        // Detectar levantamiento prematuro de cabeza (sube más de 3.2% del alto)
                        if (drillBaselineY !== null && (drillBaselineY - midYNow) > 0.032) {
                            headLiftCount += 1;
                            headLiftAlertFrames = 14;
                            drillHoldFrames = 0;
                            drillBaselineY = midYNow;
                            tone(190, 0.22);
                        } else {
                            drillHoldFrames = Math.min(10, drillHoldFrames + 1);
                            if (drillHoldFrames >= 10) {
                                drillLocked = true;
                                drillReps += 1;
                                if (drillReps > state.drillBestReps) {
                                    state.drillBestReps = drillReps;
                                    saveState(state);
                                }
                                tone(1046, 0.14);
                                el.drillReps.textContent = `${drillReps} reps`;
                                el.drillBest.textContent = `Récord: ${state.drillBestReps} • Head Lift: ${headLiftCount}`;
                            }
                        }
                    }
                    el.liveReadout.textContent = headLiftAlertFrames > 0
                        ? `⚠️ ¡HEAD LIFT DETECTADO! No levantes la cabeza (${headLiftCount})`
                        : (drillLocked
                            ? '✓ ¡CLAVADO SIN LEVANTAR! Levántate y baja de nuevo'
                            : `✓ En zona (${offsetMm > 0 ? '+' : ''}${offsetMm} mm) — Mantén cabeza quieta...`);
                } else {
                    drillHoldFrames = 0;
                    drillBaselineY = null;
                    if (diffMm > 8) drillLocked = false;
                    el.liveReadout.textContent = !headOk
                        ? `⚠️ Nivela cabeza (${tiltDeg}°) • Error: ${diffMm.toFixed(1)} mm`
                        : `Ajusta ${offsetMm > targetMm ? 'izq' : 'der'} (${diffMm.toFixed(1)} mm del objetivo)`;
                }

                if (headLiftAlertFrames > 0) {
                    headLiftAlertFrames -= 1;
                    octx.save();
                    octx.strokeStyle = '#ef4444';
                    octx.lineWidth = 6;
                    octx.strokeRect(3, 3, OW - 6, OH - 6);
                    octx.fillStyle = 'rgba(127, 29, 29, 0.88)';
                    octx.beginPath(); octx.roundRect(OW * 0.12, OH * 0.62, OW * 0.76, 30, 8); octx.fill();
                    octx.fillStyle = '#fecaca';
                    octx.font = 'bold 12px sans-serif';
                    octx.textAlign = 'center';
                    octx.fillText('🛑 ¡HEAD LIFT! Mantén la cabeza abajo al golpear', OW / 2, OH * 0.62 + 20);
                    octx.restore();
                }

                const pct = Math.round((drillHoldFrames / 10) * 100);
                el.stablePct.textContent = drillLocked ? '✓ OK' : `${pct}%`;
                el.stableBar.style.width = `${drillLocked ? 100 : pct}%`;
                return;
            }

            // --- MODO AUTOMÁTICO (SOLO CAPTURA AL 100% CON CENTRO DE VISIÓN GARANTIZADO) ---
            const midYNorm = (smoothEyeL.y + smoothEyeR.y) / 2;
            const ipdNorm = smoothEyeR.x - smoothEyeL.x;
            const headOk = Math.abs(tiltDeg) <= 2.5;
            const heightOk = Math.abs(midYNorm - 0.38) <= 0.12;
            const distOk = ipdNorm >= 0.12 && ipdNorm <= 0.42;
            const phoneOk = Math.abs(phoneRoll) <= 3.0;

            let minValidPct = -100, maxValidPct = 100;
            if (state.dominantEye === 'right') { minValidPct = 0; maxValidPct = 100; }
            else if (state.dominantEye === 'left') { minValidPct = -100; maxValidPct = 0; }
            else { minValidPct = -20; maxValidPct = 20; }

            const axisAligned = offsetPct >= minValidPct && offsetPct <= maxValidPct;
            const allAligned = headOk && heightOk && distOk && phoneOk && axisAligned;

            let guideMsg = '';
            if (!phoneOk) {
                guideMsg = `⚖️ Endereza el celular (${phoneRoll > 0 ? '+' : ''}${phoneRoll}° • máx ±3°)`;
            } else if (!distOk) {
                guideMsg = ipdNorm < 0.12 ? '🔍 Acércate un poco más a la cámara' : '↔️ Aléjate un poco de la cámara';
            } else if (!heightOk) {
                guideMsg = midYNorm < 0.38 ? '⬇️ Baja tus ojos al punto rojo' : '⬆️ Sube tus ojos al punto rojo';
            } else if (!headOk) {
                guideMsg = `⚖️ Nivela tu cabeza (${tiltDeg}° • máx ±2.5°)`;
            } else if (!axisAligned) {
                guideMsg = offsetPct < minValidPct
                    ? '⬅️ Desplaza tu cabeza a la IZQUIERDA hacia el eje'
                    : '➡️ Desplaza tu cabeza a la DERECHA hacia el eje';
            } else if (!isSteady) {
                guideMsg = '🛑 Quédate completamente quieto para confirmar el 100%';
            }

            // Validación estricta: si falla CUALQUIER criterio o te mueves, reinicia a 0%
            let dispersionOk = false;
            if (allAligned && isSteady) {
                recentOffsets.push(offsetPct);
                if (recentOffsets.length > STABLE_TARGET) recentOffsets.shift();
                const spread = Math.max(...recentOffsets) - Math.min(...recentOffsets);
                dispersionOk = spread <= 8;
                if (dispersionOk) {
                    stableFrames = Math.min(STABLE_TARGET, stableFrames + 1);
                } else {
                    // Variación alta entre lecturas -> reiniciar hasta lograr precisión real
                    stableFrames = 0;
                    recentOffsets = [offsetPct];
                    guideMsg = '🎯 Estabilizando lectura de iris (mantén la mirada fija)...';
                }
            } else {
                stableFrames = 0;
                recentOffsets = [];
            }

            const pctStable = Math.round((stableFrames / STABLE_TARGET) * 100);
            const checklist = `${phoneOk ? '✅' : '⭕'}Nivel ${distOk ? '✅' : '⭕'}Dist ${heightOk ? '✅' : '⭕'}Altura ${headOk ? '✅' : '⭕'}Cabeza ${axisAligned ? '✅' : '⭕'}Eje`;

            // Dibujar marco de estado y orientación en vivo
            octx.save();
            octx.strokeStyle = (allAligned && isSteady && dispersionOk) ? '#10b981' : '#f59e0b';
            octx.lineWidth = (allAligned && isSteady && dispersionOk) ? 6 : 2.5;
            octx.strokeRect(2, 2, OW - 4, OH - 4);

            // Checklist visual compacto en vivo
            octx.fillStyle = 'rgba(15, 23, 42, 0.84)';
            octx.beginPath();
            octx.roundRect(OW * 0.08, OH * 0.60, OW * 0.84, 44, 8);
            octx.fill();
            octx.fillStyle = (allAligned && isSteady && dispersionOk) ? '#6ee7b7' : '#fbbf24';
            octx.font = 'bold 12px sans-serif';
            octx.textAlign = 'center';
            octx.fillText(
                (allAligned && isSteady && dispersionOk)
                    ? `🎯 Confirmando Centro de Visión: ${pctStable}% (no te muevas)`
                    : guideMsg,
                OW / 2,
                OH * 0.60 + 17
            );
            octx.fillStyle = '#e2e8f0';
            octx.font = 'bold 10px monospace';
            octx.fillText(checklist, OW / 2, OH * 0.60 + 35);
            octx.restore();

            el.liveReadout.textContent = (allAligned && isSteady && dispersionOk)
                ? `✅ Confirmando (${pctStable}%): ${offsetPct > 0 ? '+' : ''}${offsetPct}% (≈${offsetMm > 0 ? '+' : ''}${offsetMm} mm)`
                : guideMsg;
            el.stablePct.textContent = `${pctStable}%`;
            el.stableBar.style.width = `${pctStable}%`;

            // SOLO captura cuando llega estrictamente al 100% garantizado
            if (autoCaptureEnabled && allAligned && isSteady && dispersionOk && pctStable === 100 && stableFrames >= STABLE_TARGET) {
                stableFrames = 0;
                recentOffsets = [];
                tone(1046, 0.14);
                captureFrame(true);
            }
        }

        async function startCamera(deviceId) {
            stopCamera();
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                el.camMsg.textContent = 'Este navegador no permite acceso a cámara. Usa "📁 Foto" o abre en HTTPS/Live Server.';
                return;
            }

            // Iniciar MediaPipe en segundo plano + Giroscopio
            if (Engine) {
                el.engineBadge.textContent = 'Cargando IA...';
                Engine.initMediaPipe().then((ok) => {
                    el.engineBadge.textContent = ok ? '🧠 IA Iris' : '⚡ Offline';
                });
                Engine.Gyro.start();
            }

            const constraints = deviceId
                ? { video: { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }
                : { video: { facingMode: { ideal: currentFacing }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false };

            try {
                cameraStream = await navigator.mediaDevices.getUserMedia(constraints);
            } catch (err) {
                try {
                    cameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
                } catch (err2) {
                    el.camMsg.textContent = 'No se pudo abrir la cámara. Verifica permisos o usa "📁 Foto".';
                    return;
                }
            }

            el.video.srcObject = cameraStream;
            const track = cameraStream.getVideoTracks()[0];
            if (track && track.getSettings) {
                const settings = track.getSettings();
                if (settings.deviceId) selectedDeviceId = settings.deviceId;
                mirrorVideo = settings.facingMode !== 'environment';
            }

            await populateCameras();
            applyVideoTransform();

            el.measureWrap.classList.add('hidden');
            el.camControls.classList.remove('hidden');
            el.camWrap.classList.remove('hidden');
            el.captureRow.classList.remove('hidden');
            el.camBtn.textContent = '⏹ Detener Cámara';

            autoLoopId = requestAnimationFrame(drawAutoLoop);
        }

        function openImageForMeasurement(offCanvas, autoPoints) {
            if (isCameraFull) setCameraFull(false);
            capturedBitmap = offCanvas;
            measurePoints = Array.isArray(autoPoints) ? autoPoints : [];
            lastAnalysis = null;

            el.canvas.width = offCanvas.width;
            el.canvas.height = offCanvas.height;
            el.camWrap.classList.add('hidden');
            el.captureRow.classList.add('hidden');
            el.measureWrap.classList.remove('hidden');

            tone(920, 0.08);
            redrawMeasurement();
        }

        function captureFrame(isAutomatic) {
            const video = el.video;
            if (!video.videoWidth || !video.videoHeight) return;

            const off = document.createElement('canvas');
            off.width = video.videoWidth;
            off.height = video.videoHeight;
            const ctx = off.getContext('2d');

            ctx.save();
            const sw = video.videoWidth / digitalZoom;
            const sh = video.videoHeight / digitalZoom;
            const sx = (video.videoWidth - sw) / 2;
            const sy = (video.videoHeight - sh) / 2;
            if (mirrorVideo) { ctx.translate(off.width, 0); ctx.scale(-1, 1); }
            ctx.drawImage(video, sx, sy, sw, sh, 0, 0, off.width, off.height);
            ctx.restore();

            if (mode !== 'manual' && smoothEyeL && smoothEyeR) {
                const W = off.width, H = off.height;
                const axisX = (guideX / 100) * W;
                const eyeL = { x: smoothEyeL.x * W, y: smoothEyeL.y * H };
                const eyeR = { x: smoothEyeR.x * W, y: smoothEyeR.y * H };
                const ipd = Math.max(20, eyeR.x - eyeL.x);
                const chinY = Math.min(H - 20, Math.max(eyeL.y, eyeR.y) + ipd * 1.15);
                const frontY = Math.min(H - 6, chinY + ipd * 0.7);
                openImageForMeasurement(off, [eyeL, eyeR, { x: axisX, y: chinY }, { x: axisX, y: frontY }, { x: axisX, y: frontY }]);
                el.stepBanner.textContent = isAutomatic
                    ? '⚡ Auto-Captura lista — Puedes arrastrar cualquier punto con Lupa 3x para afinar'
                    : '✓ Captura analizada — Arrastra cualquier punto con Lupa 3x si deseas afinar';
            } else {
                openImageForMeasurement(off, []);
            }
        }

        function loadUploadedPhoto(file) {
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                const img = new Image();
                img.onload = () => {
                    const maxW = 1280;
                    const scale = img.width > maxW ? maxW / img.width : 1;
                    const off = document.createElement('canvas');
                    off.width = Math.round(img.width * scale);
                    off.height = Math.round(img.height * scale);
                    off.getContext('2d').drawImage(img, 0, 0, off.width, off.height);
                    stopCamera();
                    openImageForMeasurement(off, []);
                };
                img.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        }

        function redrawMeasurement() {
            if (!capturedBitmap) return;
            const ctx = el.canvas.getContext('2d');
            const W = el.canvas.width, H = el.canvas.height;
            ctx.clearRect(0, 0, W, H);
            ctx.drawImage(capturedBitmap, 0, 0);

            const r = Math.max(8, Math.round(W * 0.011));
            const lineW = Math.max(2, Math.round(W * 0.003));
            const fontSize = Math.max(13, Math.round(W * 0.02));

            measurePoints.forEach((pt, idx) => {
                const meta = MEASURE_STEPS[idx];
                if (!meta) return;
                ctx.save();
                ctx.strokeStyle = meta.color;
                ctx.fillStyle = meta.color;
                ctx.lineWidth = lineW;
                ctx.beginPath(); ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2); ctx.stroke();
                ctx.beginPath(); ctx.arc(pt.x, pt.y, Math.max(2, r * 0.3), 0, Math.PI * 2); ctx.fill();
                ctx.font = `bold ${fontSize}px sans-serif`;
                ctx.fillStyle = '#0f172a'; ctx.fillText(meta.label, pt.x + r + 5, pt.y - 4);
                ctx.fillStyle = meta.color; ctx.fillText(meta.label, pt.x + r + 4, pt.y - 5);
                ctx.restore();
            });

            if (measurePoints.length < 5) {
                el.stepBanner.textContent = MEASURE_STEPS[measurePoints.length].prompt;
                el.resultBox.classList.add('hidden');
                el.addSampleBtn.classList.add('hidden');
                el.saveResBtn.classList.add('hidden');
                el.dlResBtn.classList.add('hidden');
            } else {
                const [pA, pB, cueChin, cueFront, elbow] = measurePoints;
                const eyeL = pA.x <= pB.x ? pA : pB;
                const eyeR = pA.x <= pB.x ? pB : pA;
                const halfIpdX = Math.max(1, (eyeR.x - eyeL.x) / 2);
                const midX = (eyeL.x + eyeR.x) / 2;
                const midY = (eyeL.y + eyeR.y) / 2;

                const offsetRatio = (cueChin.x - midX) / halfIpdX;
                const offsetPct = Math.round(offsetRatio * 100);
                const offsetMm = Number((offsetRatio * 31.5).toFixed(1));
                const tiltDeg = Number(((Math.atan2(eyeR.y - eyeL.y, eyeR.x - eyeL.x) * 180) / Math.PI).toFixed(1));
                const cueDx = cueFront.x - cueChin.x;
                const cueDy = Math.max(1, Math.abs(cueFront.y - cueChin.y));
                const cueAngleDeg = Number(((Math.atan2(cueDx, cueDy) * 180) / Math.PI).toFixed(1));
                const elbowMm = Number((((elbow.x - cueChin.x) / halfIpdX) * 31.5).toFixed(1));

                ctx.save();
                ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = lineW;
                ctx.beginPath(); ctx.moveTo(eyeL.x, eyeL.y); ctx.lineTo(eyeR.x, eyeR.y); ctx.stroke();

                ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.setLineDash([8, 6]);
                ctx.beginPath(); ctx.moveTo(midX, Math.max(0, midY - H * 0.12)); ctx.lineTo(midX, Math.min(H, cueFront.y + H * 0.08)); ctx.stroke();

                ctx.setLineDash([]); ctx.strokeStyle = '#34d399'; ctx.lineWidth = lineW + 1;
                ctx.beginPath(); ctx.moveTo(cueChin.x, Math.max(0, midY - H * 0.12)); ctx.lineTo(cueChin.x, cueChin.y); ctx.lineTo(cueFront.x, cueFront.y); ctx.stroke();

                ctx.strokeStyle = '#facc15'; ctx.lineWidth = lineW + 1;
                const arrowY = midY + (cueChin.y - midY) * 0.5;
                ctx.beginPath(); ctx.moveTo(midX, arrowY); ctx.lineTo(cueChin.x, arrowY); ctx.stroke();
                ctx.restore();

                const diag = classifyVision(offsetPct, offsetMm, state.dominantEye);
                const headOk = Math.abs(tiltDeg) <= 4;
                const cueOk = Math.abs(cueAngleDeg) <= 4;
                const elbowOk = Math.abs(elbowMm) <= 18;

                lastAnalysis = {
                    classification: diag.classification,
                    eyeKey: diag.eyeKey,
                    offsetPct, offsetMm, tiltDeg, cueAngleDeg, elbowMm,
                    dominantEye: state.dominantEye,
                    dominanceMatch: diag.dominanceMatch,
                    advice: diag.advice,
                    date: new Date().toLocaleDateString()
                };

                drawBinocularPreview(offsetPct);

                el.resTitle.textContent = diag.classification;
                el.resGrid.innerHTML = `
                    <div class="bg-slate-900 rounded-lg p-1.5 border border-slate-700"><span class="text-slate-400 block">Centro de Visión</span><strong class="text-emerald-400">${offsetPct > 0 ? '+' : ''}${offsetPct}% (≈${offsetMm > 0 ? '+' : ''}${offsetMm} mm)</strong></div>
                    <div class="bg-slate-900 rounded-lg p-1.5 border border-slate-700"><span class="text-slate-400 block">Cabeza (Nivel)</span><strong class="${headOk ? 'text-emerald-400' : 'text-amber-400'}">${tiltDeg}° ${headOk ? '✓ Nivelada' : '⚠️ Inclinada'}</strong></div>
                    <div class="bg-slate-900 rounded-lg p-1.5 border border-slate-700"><span class="text-slate-400 block">Alineación Taco</span><strong class="${cueOk ? 'text-emerald-400' : 'text-amber-400'}">${cueAngleDeg}° ${cueOk ? '✓ Recto' : '⚠️ Cruzado'}</strong></div>
                    <div class="bg-slate-900 rounded-lg p-1.5 border border-slate-700"><span class="text-slate-400 block">Plano del Codo</span><strong class="${elbowOk ? 'text-emerald-400' : 'text-pink-400'}">${elbowMm > 0 ? '+' : ''}${elbowMm} mm ${elbowOk ? '✓ En plano' : '⚠️ Desviado'}</strong></div>
                `;
                el.resDom.textContent = diag.dominanceMatch;
                el.resAdvice.textContent = diag.advice;
                el.resultBox.classList.remove('hidden');
                el.addSampleBtn.classList.remove('hidden');
                el.saveResBtn.classList.remove('hidden');
                el.dlResBtn.classList.remove('hidden');
            }

            // Lupa Táctil 3x activa al arrastrar o colocar un punto
            if (activePointer && Engine && Engine.drawMagnifier) {
                const color = draggingIdx >= 0 && MEASURE_STEPS[draggingIdx] ? MEASURE_STEPS[draggingIdx].color : '#38bdf8';
                Engine.drawMagnifier(ctx, capturedBitmap, activePointer.x, activePointer.y, color);
            }
        }

        function getCanvasCoords(ev) {
            const rect = el.canvas.getBoundingClientRect();
            const clientX = ev.touches ? ev.touches[0].clientX : ev.clientX;
            const clientY = ev.touches ? ev.touches[0].clientY : ev.clientY;
            return {
                x: Math.max(0, Math.min(el.canvas.width, ((clientX - rect.left) / rect.width) * el.canvas.width)),
                y: Math.max(0, Math.min(el.canvas.height, ((clientY - rect.top) / rect.height) * el.canvas.height))
            };
        }

        function onPointerDown(ev) {
            if (!capturedBitmap) return;
            ev.preventDefault();
            const pt = getCanvasCoords(ev);
            const hitRadius = Math.max(24, el.canvas.width * 0.035);

            // ¿Tocó un punto existente para arrastrarlo con lupa 3x?
            let found = -1;
            measurePoints.forEach((p, idx) => {
                if (Math.hypot(p.x - pt.x, p.y - pt.y) <= hitRadius) found = idx;
            });

            if (found >= 0) {
                draggingIdx = found;
            } else if (measurePoints.length < 5) {
                measurePoints.push(pt);
                draggingIdx = measurePoints.length - 1;
                tone(measurePoints.length === 5 ? 880 : 620, 0.06);
            }
            activePointer = pt;
            redrawMeasurement();
        }

        function onPointerMove(ev) {
            if (draggingIdx < 0 || !capturedBitmap) return;
            ev.preventDefault();
            const pt = getCanvasCoords(ev);
            measurePoints[draggingIdx] = pt;
            activePointer = pt;
            redrawMeasurement();
        }

        function onPointerUp() {
            if (draggingIdx < 0 && !activePointer) return;
            draggingIdx = -1;
            activePointer = null;
            redrawMeasurement();
        }

        function exportReportPng() {
            if (!el.canvas || !lastAnalysis) return;
            const W = el.canvas.width, H = el.canvas.height;
            const footerH = Math.max(130, Math.round(W * 0.16));
            const out = document.createElement('canvas');
            out.width = W; out.height = H + footerH;
            const ctx = out.getContext('2d');
            ctx.drawImage(el.canvas, 0, 0);

            ctx.fillStyle = '#0f172a'; ctx.fillRect(0, H, W, footerH);
            ctx.fillStyle = '#10b981'; ctx.fillRect(0, H, W, 4);

            const pad = Math.round(W * 0.025);
            const fTitle = Math.max(18, Math.round(W * 0.028));
            const fBody = Math.max(13, Math.round(W * 0.019));
            ctx.fillStyle = '#facc15'; ctx.font = `bold ${fTitle}px sans-serif`;
            ctx.fillText(`TIRO MAESTRO — ${lastAnalysis.classification}`, pad, H + fTitle + 12);
            ctx.fillStyle = '#e2e8f0'; ctx.font = `bold ${fBody}px monospace`;
            ctx.fillText(`Centro Visión: ${lastAnalysis.offsetPct > 0 ? '+' : ''}${lastAnalysis.offsetPct}% (${lastAnalysis.offsetMm > 0 ? '+' : ''}${lastAnalysis.offsetMm} mm) | Ojo Dom.: ${lastAnalysis.dominantEye.toUpperCase()}`, pad, H + fTitle + fBody + 26);
            ctx.fillStyle = '#38bdf8';
            ctx.fillText(`Cabeza: ${lastAnalysis.tiltDeg}° | Taco: ${lastAnalysis.cueAngleDeg}° | Codo: ${lastAnalysis.elbowMm > 0 ? '+' : ''}${lastAnalysis.elbowMm} mm | ${lastAnalysis.date}`, pad, H + fTitle + fBody * 2 + 38);

            const link = document.createElement('a');
            link.download = `tiro-maestro-centro-vision-${new Date().toISOString().slice(0, 10)}.png`;
            link.href = out.toDataURL('image/png');
            link.click();
        }

        function setMode(nextMode) {
            mode = nextMode;
            const clsOn = 'py-1.5 rounded-lg font-bold bg-emerald-600 text-white';
            const clsOff = 'py-1.5 rounded-lg font-bold text-slate-300 hover:bg-slate-800';
            el.modeAuto.className = mode === 'auto' ? clsOn : clsOff;
            el.modeDrill.className = mode === 'drill' ? 'py-1.5 rounded-lg font-bold bg-amber-600 text-white' : clsOff;
            el.modeManual.className = mode === 'manual' ? 'py-1.5 rounded-lg font-bold bg-indigo-600 text-white' : clsOff;

            el.targetDot.classList.toggle('hidden', mode === 'manual');
            el.autoHud.classList.toggle('hidden', mode === 'manual');
            el.autoCapWrap.classList.toggle('hidden', mode !== 'auto');
            el.drillHud.classList.toggle('hidden', mode !== 'drill');

            if (mode === 'drill') {
                const targetMm = state.visionResult ? state.visionResult.offsetMm : 0;
                el.drillTarget.textContent = state.visionResult
                    ? `Objetivo guardado: ${targetMm > 0 ? '+' : ''}${targetMm} mm (±3.5 mm) y cabeza ≤ 3.5°`
                    : 'Sin calibrar aún: usando centro 0.0 mm (±3.5 mm). Calibra primero en Automático.';
                el.drillReps.textContent = `${drillReps} reps`;
                el.drillBest.textContent = `Récord: ${state.drillBestReps}`;
                el.camMsg.innerHTML = '<strong>Entrenador de Bajada:</strong> baja a tu postura y clava tu iris en la zona verde durante 1s para sumar una repetición correcta.';
            } else if (mode === 'auto') {
                el.camMsg.innerHTML = '<strong>Modo Automático:</strong> mira el punto rojo central alineando un lápiz/dedo. Al estabilizarte 2s toma la foto automática (puedes afinar los puntos con Lupa 3x).';
            } else {
                el.camMsg.innerHTML = '<strong>Modo 5 Puntos (Mesa):</strong> captura tu postura de frente o sube una foto y marca los 5 puntos con la <strong>Lupa Táctil 3x</strong>.';
            }
        }

        function render() {
            el.body.classList.toggle('hidden', !state.open);
            el.arrow.textContent = state.open ? '▼' : '▲';
            el.rBack.value = state.backswingMs; el.rCue.value = state.pauseCueMs;
            el.rSet.value = state.setPauseMs; el.rFol.value = state.followMs;
            el.vBack.textContent = state.backswingMs; el.vCue.textContent = state.pauseCueMs;
            el.vSet.textContent = state.setPauseMs; el.vFol.textContent = state.followMs;
            el.eyeGuide.textContent = EYE_GUIDES[state.dominantEye];
            el.eyeBtns.forEach((b) => {
                const active = b.dataset.eye === state.dominantEye;
                b.classList.toggle('bg-purple-600', active);
                b.classList.toggle('border-purple-400', active);
            });

            el.savedBadge.textContent = state.visionResult
                ? `Guardado: ${state.visionResult.classification} (${state.visionResult.offsetMm > 0 ? '+' : ''}${state.visionResult.offsetMm} mm)`
                : 'Sin calibrar aún';

            if (state.visionSamples.length > 0) {
                const n = state.visionSamples.length;
                const avgPct = Math.round(state.visionSamples.reduce((a, s) => a + s.offsetPct, 0) / n);
                const avgMm = Number((state.visionSamples.reduce((a, s) => a + s.offsetMm, 0) / n).toFixed(1));
                const avgTilt = Number((state.visionSamples.reduce((a, s) => a + s.tiltDeg, 0) / n).toFixed(1));
                el.samplesBox.classList.remove('hidden');
                el.samplesSummary.textContent = `${n} captura(s) → Promedio: ${avgPct > 0 ? '+' : ''}${avgPct}% (≈ ${avgMm > 0 ? '+' : ''}${avgMm} mm) • Cabeza prom.: ${avgTilt}°`;
            } else {
                el.samplesBox.classList.add('hidden');
            }

            drawBinocularPreview(lastAnalysis ? lastAnalysis.offsetPct : (state.visionResult ? state.visionResult.offsetPct : 0));
            saveState(state);
        }

        // --- Eventos ---
        el.toggle.addEventListener('click', () => { if (isVisionFull) setVisionFull(false); state.open = !state.open; render(); });
        el.modeAuto.addEventListener('click', () => setMode('auto'));
        el.modeDrill.addEventListener('click', () => setMode('drill'));
        el.modeManual.addEventListener('click', () => setMode('manual'));
        el.autoCapChk.addEventListener('change', (e) => { autoCaptureEnabled = e.target.checked; stableFrames = 0; });

        el.blinkBtn.addEventListener('click', () => { blinkStep = blinkStep === 0 ? 1 : 0; renderBlinkWizard(); });
        el.helpBtn.addEventListener('click', () => el.helpBox.classList.toggle('hidden'));
        el.helpClose.addEventListener('click', () => el.helpBox.classList.add('hidden'));
        el.camFullBtn.addEventListener('click', () => setCameraFull(!isCameraFull));
        el.cfExit.addEventListener('click', () => setCameraFull(false));
        el.cfFlip.addEventListener('click', () => { selectedDeviceId = ''; currentFacing = currentFacing === 'environment' ? 'user' : 'environment'; startCamera(''); });
        el.cfMirror.addEventListener('click', () => { mirrorVideo = !mirrorVideo; applyVideoTransform(); });
        el.cfSnap.addEventListener('click', () => captureFrame(false));
        el.compareBtn.addEventListener('click', () => { el.compareBox.classList.toggle('hidden'); renderCompareBox(); });
        el.compareClose.addEventListener('click', () => el.compareBox.classList.add('hidden'));

        el.rBack.addEventListener('input', (e) => { state.backswingMs = Number(e.target.value); render(); });
        el.rCue.addEventListener('input', (e) => { state.pauseCueMs = Number(e.target.value); render(); });
        el.rSet.addEventListener('input', (e) => { state.setPauseMs = Number(e.target.value); render(); });
        el.rFol.addEventListener('input', (e) => { state.followMs = Number(e.target.value); render(); });
        el.play.addEventListener('click', () => { if (cadenceRunning) stopCadence(); else { cadenceRunning = true; el.play.textContent = '⏹ Detener'; runStep(0); } });

        el.eyeBtns.forEach((b) => b.addEventListener('click', () => { state.dominantEye = b.dataset.eye; render(); if (measurePoints.length === 5) redrawMeasurement(); }));
        el.fullBtn.addEventListener('click', () => setVisionFull(!isVisionFull));
        el.camBtn.addEventListener('click', () => { if (cameraStream) stopCamera(); else startCamera(selectedDeviceId || ''); });
        el.uploadBtn.addEventListener('click', () => el.uploadInput.click());
        el.uploadInput.addEventListener('change', (e) => { loadUploadedPhoto(e.target.files[0]); e.target.value = ''; });
        el.camSelect.addEventListener('change', (e) => { selectedDeviceId = e.target.value; startCamera(selectedDeviceId); });
        el.flipBtn.addEventListener('click', () => { selectedDeviceId = ''; currentFacing = currentFacing === 'environment' ? 'user' : 'environment'; startCamera(''); });
        el.mirrorBtn.addEventListener('click', () => { mirrorVideo = !mirrorVideo; applyVideoTransform(); });
        el.zoomInput.addEventListener('input', (e) => { digitalZoom = Number(e.target.value); applyVideoTransform(); });
        el.guideInput.addEventListener('input', (e) => { guideX = Number(e.target.value); applyVideoTransform(); });
        el.snapBtn.addEventListener('click', () => captureFrame(false));

        el.timerBtn.addEventListener('click', () => {
            clearInterval(countdownTimer);
            let sec = 5;
            el.countdown.textContent = String(sec);
            el.countdown.classList.remove('hidden');
            tone(660, 0.06);
            countdownTimer = setInterval(() => {
                sec -= 1;
                if (sec <= 0) { clearInterval(countdownTimer); el.countdown.classList.add('hidden'); captureFrame(false); }
                else { el.countdown.textContent = String(sec); tone(660, 0.06); }
            }, 1000);
        });

        // Eventos táctiles y ratón con Lupa 3x
        el.canvas.addEventListener('mousedown', onPointerDown);
        window.addEventListener('mousemove', onPointerMove);
        window.addEventListener('mouseup', onPointerUp);
        el.canvas.addEventListener('touchstart', onPointerDown, { passive: false });
        el.canvas.addEventListener('touchmove', onPointerMove, { passive: false });
        el.canvas.addEventListener('touchend', onPointerUp);

        el.undoPtBtn.addEventListener('click', () => { if (measurePoints.length > 0) { measurePoints.pop(); lastAnalysis = null; redrawMeasurement(); } });
        el.redoPtsBtn.addEventListener('click', () => { measurePoints = []; lastAnalysis = null; redrawMeasurement(); });
        el.retakeBtn.addEventListener('click', () => {
            el.measureWrap.classList.add('hidden');
            stableFrames = 0;
            if (cameraStream) { el.camWrap.classList.remove('hidden'); el.captureRow.classList.remove('hidden'); if (!autoLoopId) autoLoopId = requestAnimationFrame(drawAutoLoop); }
        });

        el.addSampleBtn.addEventListener('click', () => {
            if (!lastAnalysis) return;
            state.visionSamples.push({ offsetPct: lastAnalysis.offsetPct, offsetMm: lastAnalysis.offsetMm, tiltDeg: lastAnalysis.tiltDeg });
            if (state.visionSamples.length > 5) state.visionSamples.shift();
            render();
            el.addSampleBtn.textContent = '✓ Sumado';
            setTimeout(() => { el.addSampleBtn.textContent = '➕ Promediar'; }, 1400);
        });

        el.clearSamplesBtn.addEventListener('click', () => { state.visionSamples = []; render(); });

        el.saveResBtn.addEventListener('click', () => {
            if (!lastAnalysis) return;
            state.visionResult = lastAnalysis;
            // Guardar en historial con miniatura para Antes vs. Después
            const entry = { ...lastAnalysis, thumb: createThumbnail(el.canvas) };
            state.visionHistory.push(entry);
            if (state.visionHistory.length > 8) state.visionHistory.shift();
            render();
            if (!el.compareBox.classList.contains('hidden')) renderCompareBox();
            el.saveResBtn.textContent = '✓ Guardado';
            setTimeout(() => { el.saveResBtn.textContent = '💾 Guardar'; }, 1500);
        });

        el.dlResBtn.addEventListener('click', exportReportPng);

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (isCameraFull) setCameraFull(false);
                else if (isVisionFull) setVisionFull(false);
            }
        });
        window.addEventListener('beforeunload', () => {
            stopCadence(); stopCamera();
            if (isVisionFull && window.parent && window.parent !== window) {
                window.parent.postMessage({ type: 'tiro-maestro:immersive', active: false }, '*');
            }
        });

        setMode('auto');
        render();

        // Acceso directo desde la Rutina de 5 min (ej. #tm-action=drill o #tm-action=straight-test)
        function handleDeepAction() {
            const hash = window.location.hash || '';
            if (hash.includes('tm-action=drill')) {
                state.open = true;
                setMode('drill');
                render();
                startCamera(selectedDeviceId || '').then(() => {
                    if (cameraStream) setCameraFull(true);
                });
            } else if (hash.includes('tm-action=straight-test')) {
                state.open = true;
                render();
                setTimeout(() => {
                    const box = document.getElementById('tm-aim-trainer-box');
                    if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 180);
            }
        }
        handleDeepAction();
        window.addEventListener('hashchange', handleDeepAction);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
    else mount();
})();
