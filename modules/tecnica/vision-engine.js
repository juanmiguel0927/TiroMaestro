/* ==========================================
   TIRO MAESTRO - MOTOR DE VISIÓN PRO
   1. MediaPipe Face Landmarker (Iris 468/473) con fallback 100% offline.
   2. Nivel de burbuja con Giroscopio (DeviceOrientationEvent).
   3. Lupa táctil 3x para ajuste fino de puntos al píxel.
   ========================================== */

(function () {
    const MP_ESM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs';
    const MP_WASM_DIR = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
    const MP_MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

    let landmarker = null;
    let mpStatus = 'idle'; // idle | loading | ready | fallback
    let mpPromise = null;

    async function initMediaPipe() {
        if (mpStatus === 'ready') return true;
        if (mpStatus === 'fallback') return false;
        if (mpPromise) return mpPromise;

        mpStatus = 'loading';
        mpPromise = (async () => {
            try {
                if (!navigator.onLine) throw new Error('offline');
                const vision = await import(MP_ESM_URL);
                const filesetResolver = await vision.FilesetResolver.forVisionTasks(MP_WASM_DIR);
                landmarker = await vision.FaceLandmarker.createFromOptions(filesetResolver, {
                    baseOptions: { modelAssetPath: MP_MODEL_URL, delegate: 'GPU' },
                    runningMode: 'IMAGE',
                    numFaces: 1,
                    outputFaceBlendshapes: false,
                    outputFacialTransformationMatrixes: false
                });
                mpStatus = 'ready';
                return true;
            } catch (err) {
                mpStatus = 'fallback';
                return false;
            }
        })();
        return mpPromise;
    }

    // Detector local 100% offline (YCbCr + mínimos de luminancia ocular)
    function detectLocalOffline(analysisCtx, w, h) {
        const img = analysisCtx.getImageData(0, 0, w, h).data;
        let minX = w, maxX = 0, minY = h, maxY = 0, skinCount = 0;

        for (let y = Math.floor(h * 0.08); y < Math.floor(h * 0.88); y += 2) {
            for (let x = Math.floor(w * 0.12); x < Math.floor(w * 0.88); x += 2) {
                const idx = (y * w + x) * 4;
                const r = img[idx], g = img[idx + 1], b = img[idx + 2];
                const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
                const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
                if (cb >= 77 && cb <= 127 && cr >= 133 && cr <= 173 && r > 60) {
                    if (x < minX) minX = x;
                    if (x > maxX) maxX = x;
                    if (y < minY) minY = y;
                    if (y > maxY) maxY = y;
                    skinCount++;
                }
            }
        }

        const faceW = maxX - minX;
        const faceH = maxY - minY;
        if (skinCount < 70 || faceW < w * 0.16 || faceH < h * 0.20) return null;

        const eyeTop = Math.floor(minY + faceH * 0.22);
        const eyeBot = Math.floor(minY + faceH * 0.48);
        const faceMidX = Math.floor((minX + maxX) / 2);

        function findDarkest(xStart, xEnd) {
            let bestX = Math.floor((xStart + xEnd) / 2);
            let bestY = Math.floor((eyeTop + eyeBot) / 2);
            let minLum = Infinity;
            for (let y = eyeTop; y <= eyeBot; y++) {
                for (let x = xStart; x <= xEnd; x++) {
                    let lumSum = 0;
                    for (let dy = -1; dy <= 1; dy++) {
                        for (let dx = -1; dx <= 1; dx++) {
                            const ix = ((y + dy) * w + (x + dx)) * 4;
                            lumSum += 0.299 * img[ix] + 0.587 * img[ix + 1] + 0.114 * img[ix + 2];
                        }
                    }
                    if (lumSum < minLum) {
                        minLum = lumSum;
                        bestX = x;
                        bestY = y;
                    }
                }
            }
            return { x: bestX / w, y: bestY / h };
        }

        const leftStart = Math.max(2, Math.floor(minX + faceW * 0.14));
        const leftEnd = Math.max(leftStart + 4, Math.floor(faceMidX - faceW * 0.08));
        const rightStart = Math.min(w - 6, Math.floor(faceMidX + faceW * 0.08));
        const rightEnd = Math.min(w - 3, Math.floor(maxX - faceW * 0.14));

        const eyeL = findDarkest(leftStart, leftEnd);
        const eyeR = findDarkest(rightStart, rightEnd);
        const ipd = eyeR.x - eyeL.x;
        if (ipd < 0.06 || ipd > 0.45) return null;

        return {
            engine: 'local',
            face: { x: minX / w, y: minY / h, w: faceW / w, h: faceH / h },
            eyeL,
            eyeR,
            chin: { x: (eyeL.x + eyeR.x) / 2, y: Math.min(0.95, (minY + faceH) / h) }
        };
    }

    function detectFromCanvas(canvas, ctx) {
        if (mpStatus === 'ready' && landmarker) {
            try {
                const res = landmarker.detect(canvas);
                if (res && res.faceLandmarks && res.faceLandmarks.length > 0) {
                    const lm = res.faceLandmarks[0];
                    // Iris izquierdo (468) y derecho (473) en MediaPipe Face Landmarker
                    const p1 = lm[468] || lm[33];
                    const p2 = lm[473] || lm[263];
                    const chin = lm[152] || { x: (p1.x + p2.x) / 2, y: Math.min(0.95, Math.max(p1.y, p2.y) + 0.25) };
                    const eyeL = p1.x <= p2.x ? { x: p1.x, y: p1.y } : { x: p2.x, y: p2.y };
                    const eyeR = p1.x <= p2.x ? { x: p2.x, y: p2.y } : { x: p1.x, y: p1.y };

                    // Cálculo EAR (Eye Aspect Ratio) para detectar automáticamente si cada ojo está abierto o cerrado
                    function calcEar(topIdx, botIdx, outIdx, inIdx) {
                        const t = lm[topIdx], b = lm[botIdx], o = lm[outIdx], n = lm[inIdx];
                        if (!t || !b || !o || !n) return 0.3;
                        const v = Math.hypot(t.x - b.x, t.y - b.y);
                        const h = Math.max(0.001, Math.hypot(o.x - n.x, o.y - n.y));
                        return v / h;
                    }
                    const earA = calcEar(159, 145, 33, 133);
                    const earB = calcEar(386, 374, 263, 362);
                    const leftEyeEar = p1.x <= p2.x ? earA : earB;
                    const rightEyeEar = p1.x <= p2.x ? earB : earA;

                    let minX = 1, maxX = 0, minY = 1, maxY = 0;
                    for (let i = 0; i < lm.length; i += 8) {
                        if (lm[i].x < minX) minX = lm[i].x;
                        if (lm[i].x > maxX) maxX = lm[i].x;
                        if (lm[i].y < minY) minY = lm[i].y;
                        if (lm[i].y > maxY) maxY = lm[i].y;
                    }
                    return {
                        engine: 'mediapipe',
                        face: { x: minX, y: minY, w: maxX - minX, h: maxY - minY },
                        eyeL,
                        eyeR,
                        leftClosed: leftEyeEar < 0.165,
                        rightClosed: rightEyeEar < 0.165,
                        leftEar: Number(leftEyeEar.toFixed(3)),
                        rightEar: Number(rightEyeEar.toFixed(3)),
                        chin: { x: chin.x, y: chin.y }
                    };
                }
            } catch (e) {
                // Caer al motor local si falla un frame
            }
        }
        return detectLocalOffline(ctx, canvas.width, canvas.height);
    }

    // --- Giroscopio / Nivel de burbuja ---
    const Gyro = {
        active: false,
        available: false,
        rollDeg: 0,
        handler: null,

        async start() {
            if (this.active) return true;
            if (typeof window.DeviceOrientationEvent === 'undefined') return false;
            try {
                if (typeof window.DeviceOrientationEvent.requestPermission === 'function') {
                    const perm = await window.DeviceOrientationEvent.requestPermission();
                    if (perm !== 'granted') return false;
                }
            } catch (e) {
                return false;
            }
            this.handler = (ev) => {
                if (ev.gamma === null && ev.beta === null) return;
                this.available = true;
                const isLandscape = window.innerWidth > window.innerHeight;
                const raw = isLandscape ? (ev.beta || 0) : (ev.gamma || 0);
                // Suavizado suave para la burbuja
                this.rollDeg = Number((this.rollDeg * 0.75 + raw * 0.25).toFixed(1));
            };
            window.addEventListener('deviceorientation', this.handler, true);
            this.active = true;
            return true;
        },

        stop() {
            if (this.handler) {
                window.removeEventListener('deviceorientation', this.handler, true);
                this.handler = null;
            }
            this.active = false;
        },

        drawLevel(ctx, W, H) {
            if (!this.available) return;
            const barW = Math.min(180, W * 0.36);
            const cx = W / 2;
            const cy = 18;
            const ok = Math.abs(this.rollDeg) <= 2.5;
            const clamped = Math.max(-15, Math.min(15, this.rollDeg));
            const bubbleX = cx + (clamped / 15) * (barW / 2 - 10);

            ctx.save();
            ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
            ctx.beginPath();
            ctx.roundRect(cx - barW / 2, cy - 10, barW, 20, 10);
            ctx.fill();
            ctx.strokeStyle = ok ? '#34d399' : '#f59e0b';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Centro
            ctx.strokeStyle = 'rgba(255,255,255,0.6)';
            ctx.beginPath();
            ctx.moveTo(cx, cy - 8);
            ctx.lineTo(cx, cy + 8);
            ctx.stroke();

            // Burbuja
            ctx.fillStyle = ok ? '#34d399' : '#f59e0b';
            ctx.beginPath();
            ctx.arc(bubbleX, cy, 6, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 10px monospace';
            ctx.textAlign = 'right';
            ctx.fillText(`Nivel ${this.rollDeg > 0 ? '+' : ''}${this.rollDeg}°`, cx + barW / 2 + 64, cy + 4);
            ctx.restore();
        }
    };

    // --- Lupa Táctil 3x sobre el canvas ---
    function drawMagnifier(ctx, sourceCanvas, ptX, ptY, color) {
        if (!sourceCanvas) return;
        const W = ctx.canvas.width;
        const H = ctx.canvas.height;
        const magR = Math.max(46, Math.min(82, Math.round(W * 0.11)));
        const zoom = 3;

        // Colocar la lupa arriba del dedo/cursor (o abajo si está muy arriba)
        let cx = ptX;
        let cy = ptY - magR * 1.65;
        if (cy - magR < 8) cy = ptY + magR * 1.65;
        cx = Math.max(magR + 8, Math.min(W - magR - 8, cx));
        cy = Math.max(magR + 8, Math.min(H - magR - 8, cy));

        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, magR, 0, Math.PI * 2);
        ctx.clip();

        ctx.fillStyle = '#000';
        ctx.fillRect(cx - magR, cy - magR, magR * 2, magR * 2);

        const srcW = (magR * 2) / zoom;
        const srcH = (magR * 2) / zoom;
        ctx.drawImage(
            sourceCanvas,
            ptX - srcW / 2, ptY - srcH / 2, srcW, srcH,
            cx - magR, cy - magR, magR * 2, magR * 2
        );

        // Retícula de precisión 1px
        ctx.strokeStyle = color || '#38bdf8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx - magR, cy); ctx.lineTo(cx + magR, cy);
        ctx.moveTo(cx, cy - magR); ctx.lineTo(cx, cy + magR);
        ctx.stroke();
        ctx.restore();

        // Aro exterior de la lupa
        ctx.save();
        ctx.strokeStyle = color || '#38bdf8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, magR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = 'rgba(15,23,42,0.85)';
        ctx.fillRect(cx - 22, cy + magR - 18, 44, 15);
        ctx.fillStyle = '#facc15';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('3x', cx, cy + magR - 7);
        ctx.restore();
    }

    window.TiroMaestroVisionEngine = {
        initMediaPipe,
        getEngineStatus: () => mpStatus,
        detectFromCanvas,
        Gyro,
        drawMagnifier
    };
})();
