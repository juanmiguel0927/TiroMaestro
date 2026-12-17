/* ==========================================
   TIRO MAESTRO - MODO REALISMO: HERRAMIENTAS (BANDAS)
   Escala Real (7/8/9ft), Bola Fantasma 3D Realista (Todas las Fracciones) y Shape Zones.
   ========================================== */

(function () {
    const TABLE_SPECS = {
        '9ft': { name: 'Mesa 9 pies (Oficial WPA)', playArea: '254 x 127 cm', diamond: '28.5 cm (31.75 cm en 8 div.)', pocket: '11.4 cm (4.5")' },
        '8ft': { name: 'Mesa 8 pies (Estándar)', playArea: '224 x 112 cm', diamond: '25.4 cm', pocket: '11.4 cm (4.5")' },
        '7ft': { name: 'Mesa 7 pies (Bar Box)', playArea: '198 x 99 cm', diamond: '22.2 cm', pocket: '11.8 cm (4.65")' }
    };

    // Todas las fracciones estándar de billar (ángulo real = arcsin(1 - fracción))
    const FRACTIONS = [
        { id: '1/1', overlap: 1.000, angle: 0.0,  label: 'Bola Llena (1/1)', desc: 'Impacto 100% frontal. La bola objetivo viaja recta (0°).' },
        { id: '7/8', overlap: 0.875, angle: 7.2,  label: '7/8 de Bola',      desc: 'Corte muy sutil (~7.2°). Superposición del 87.5%.' },
        { id: '3/4', overlap: 0.750, angle: 14.5, label: '3/4 de Bola',      desc: 'Corte suave (~14.5°). Apunta al borde interno del cuarto exterior.' },
        { id: '5/8', overlap: 0.625, angle: 22.0, label: '5/8 de Bola',      desc: 'Corte intermedio-suave (~22°). Muy común en tiros de posición.' },
        { id: '1/2', overlap: 0.500, angle: 30.0, label: '1/2 Bola',         desc: 'Referencia maestra (30°). El centro de la blanca apunta exacto al borde de la objetivo.' },
        { id: '3/8', overlap: 0.375, angle: 38.7, label: '3/8 de Bola',      desc: 'Corte medio-fino (~38.7°). Exige buena precisión de centro de visión.' },
        { id: '1/4', overlap: 0.250, angle: 48.6, label: '1/4 de Bola',      desc: 'Corte fino (~48.6°). Controla la velocidad para minimizar el throw.' },
        { id: '1/8', overlap: 0.125, angle: 61.0, label: '1/8 de Bola',      desc: 'Corte extremo (~61°). Solo roza el borde exterior de la bola objetivo.' }
    ];

    function draw3DSphere(ctx, x, y, r, baseColor, highlightColor, isGhost, numberText) {
        ctx.save();
        if (isGhost) {
            ctx.globalAlpha = 0.52;
            const g = ctx.createRadialGradient(x - r * 0.32, y - r * 0.32, r * 0.08, x, y, r);
            g.addColorStop(0, '#ffffff');
            g.addColorStop(0.55, 'rgba(224, 242, 254, 0.75)');
            g.addColorStop(1, 'rgba(56, 189, 248, 0.35)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();

            ctx.globalAlpha = 0.92;
            ctx.strokeStyle = '#e0f2fe';
            ctx.lineWidth = Math.max(1.5, r * 0.06);
            ctx.setLineDash([5, 4]);
            ctx.stroke();
            ctx.setLineDash([]);

            // Punto central de puntería de la bola fantasma
            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.arc(x, y, Math.max(3, r * 0.12), 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            return;
        }

        // Sombra de contacto sobre el paño
        ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
        ctx.beginPath();
        ctx.ellipse(x + r * 0.12, y + r * 0.92, r * 0.95, r * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();

        // Esfera 3D con gradiente de luz superior izquierda
        const grad = ctx.createRadialGradient(x - r * 0.35, y - r * 0.38, r * 0.08, x, y, r);
        grad.addColorStop(0, highlightColor);
        grad.addColorStop(0.35, baseColor);
        grad.addColorStop(1, '#09090b');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();

        // Número de bola (si aplica)
        if (numberText) {
            ctx.fillStyle = '#f8fafc';
            ctx.beginPath();
            ctx.arc(x, y - r * 0.05, r * 0.38, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#0f172a';
            ctx.font = `900 ${Math.max(10, Math.round(r * 0.48))}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(numberText, x, y - r * 0.03);
        }

        // Brillo especular
        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.beginPath();
        ctx.ellipse(x - r * 0.34, y - r * 0.38, r * 0.22, r * 0.12, -0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    function mount() {
        const nav = document.querySelector('.main-system-nav');
        if (!nav || document.getElementById('app4-wrapper')) return;

        const navBtn = document.createElement('button');
        navBtn.type = 'button';
        navBtn.textContent = '🎯 Guía Pro 3D (Bola Fantasma & Escala)';
        navBtn.addEventListener('click', (e) => {
            if (typeof window.switchMainApp === 'function') {
                window.switchMainApp(e, 'app4');
            }
        });
        nav.appendChild(navBtn);

        const wrapper = document.createElement('div');
        wrapper.id = 'app4-wrapper';
        wrapper.className = 'app-container';
        wrapper.style.cssText = 'flex-direction:column; align-items:center; width:100%; padding:14px; background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%); color:#f8fafc; box-sizing:border-box;';

        wrapper.innerHTML = `
            <div style="width:100%; max-width:1180px; display:flex; flex-direction:column; gap:16px;">

                <!-- BLOQUE PRINCIPAL: SIMULADOR 3D DE BOLA FANTASMA Y TODAS LAS FRACCIONES -->
                <div style="background:rgba(30,41,59,0.94); border:1px solid #38bdf8; border-radius:16px; padding:16px; box-shadow:0 16px 35px rgba(0,0,0,0.4);">
                    <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; margin-bottom:12px;">
                        <div>
                            <h2 style="margin:0; font-size:20px; color:#38bdf8;">👻 Simulador 3D de Bola Fantasma y Fracciones</h2>
                            <p style="margin:2px 0 0; font-size:12px; color:#94a3b8;">Reconoce en perspectiva real 3D la proporción exacta de solapamiento que ves desde el taco.</p>
                        </div>
                        <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
                            <button type="button" id="tm-br-dir-btn" style="padding:7px 12px; border-radius:8px; border:1px solid #38bdf8; background:#0f172a; color:#e0f2fe; font-weight:700; cursor:pointer; font-size:12px;">⇄ Corte: Derecha</button>
                            <select id="tm-br-cam-height" style="padding:7px 10px; border-radius:8px; background:#0f172a; color:#fff; border:1px solid #475569; font-size:12px; font-weight:600;">
                                <option value="low">Vista 3D: Postura Baja (Pro)</option>
                                <option value="mid" selected>Vista 3D: Postura Media</option>
                                <option value="high">Vista 3D: Elevada</option>
                            </select>
                            <select id="tm-br-spin" style="padding:7px 10px; border-radius:8px; background:#0f172a; color:#fff; border:1px solid #475569; font-size:12px; font-weight:600;">
                                <option value="none">Efecto: Centro (Sin efecto)</option>
                                <option value="outside">Outside English (Reduce Throw)</option>
                                <option value="inside">Inside English (Aumenta Throw)</option>
                            </select>
                        </div>
                    </div>

                    <!-- Botones de TODAS las fracciones + slider continuo -->
                    <div id="tm-br-fracs" style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px;"></div>
                    <div style="display:flex; flex-wrap:wrap; align-items:center; gap:12px; margin-bottom:12px; background:#0f172a; padding:8px 12px; border-radius:10px; border:1px solid #334155; font-size:12px;">
                        <label style="display:flex; align-items:center; gap:8px; flex:1; min-width:210px; font-weight:700; color:#facc15;">
                            Ángulo exacto: <span id="tm-br-angle-val">30.0°</span>
                            <input id="tm-br-angle-slider" type="range" min="0" max="75" step="0.5" value="30" style="flex:1; accent-color:#38bdf8;">
                        </label>
                        <span id="tm-br-overlap-pill" style="padding:4px 10px; border-radius:999px; background:#1e293b; border:1px solid #38bdf8; color:#38bdf8; font-weight:800;">Solapamiento: 50% (1/2 bola)</span>
                    </div>

                    <!-- Vista 3D POV + Vista 2D Superior sincronizadas -->
                    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:12px; align-items:stretch;">
                        <div style="background:#071f12; border:4px solid #4a2e15; border-radius:12px; overflow:hidden; display:flex; flex-direction:column;">
                            <div style="background:rgba(15,23,42,0.85); padding:5px 10px; font-size:11px; font-weight:700; color:#34d399; display:flex; justify-content:space-between;">
                                <span>🎥 Perspectiva 3D Real (Lo que ves desde el taco)</span>
                                <span id="tm-br-3d-tag">1/2 Bola</span>
                            </div>
                            <canvas id="tm-br-3d-canvas" width="640" height="360" style="width:100%; height:auto; display:block;"></canvas>
                        </div>

                        <div style="background:#0b6623; border:4px solid #4a2e15; border-radius:12px; overflow:hidden; display:flex; flex-direction:column;">
                            <div style="background:rgba(15,23,42,0.85); padding:5px 10px; font-size:11px; font-weight:700; color:#facc15; display:flex; justify-content:space-between;">
                                <span>📐 Vista Superior 2D (Geometría de contacto)</span>
                                <span id="tm-br-2d-tag">30.0°</span>
                            </div>
                            <div style="flex:1; display:flex; align-items:center; justify-content:center; padding:8px;">
                                <svg id="tm-br-ghost-svg" viewBox="0 0 340 220" style="width:100%; max-width:340px; height:auto; display:block;"></svg>
                            </div>
                        </div>
                    </div>

                    <p id="tm-br-ghost-info" style="margin:10px 0 0; font-size:12.5px; color:#e2e8f0; line-height:1.5; background:#0f172a; padding:10px 12px; border-radius:10px; border-left:4px solid #38bdf8;"></p>
                </div>

                <!-- BLOQUE INFERIOR: ESCALA REAL + SHAPE ZONES -->
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(300px, 1fr)); gap:16px;">
                    <div style="background:rgba(30,41,59,0.9); border:1px solid #334155; border-radius:14px; padding:16px;">
                        <h2 style="margin:0 0 10px; font-size:17px; color:#facc15;">📏 Escala Real de Mesa</h2>
                        <select id="tm-br-table" style="width:100%; padding:9px; border-radius:8px; background:#0f172a; color:#fff; border:1px solid #475569; font-weight:700; margin-bottom:10px;">
                            <option value="9ft">Mesa 9 pies (Torneo WPA)</option>
                            <option value="8ft">Mesa 8 pies (Estándar)</option>
                            <option value="7ft">Mesa 7 pies (Bar Box)</option>
                        </select>
                        <div id="tm-br-specs" style="font-size:12.5px; line-height:1.65; background:#0f172a; padding:10px; border-radius:10px; border:1px solid #334155; margin-bottom:10px;"></div>
                        <div style="background:#ffffff; color:#0f172a; padding:10px; border-radius:10px; text-align:center;">
                            <p style="margin:0 0 5px; font-size:11px; font-weight:800; text-transform:uppercase;">Regla de Verificación 10 cm (100 mm)</p>
                            <div style="width:10cm; max-width:100%; height:16px; margin:0 auto; border:2px solid #0f172a; background:repeating-linear-gradient(90deg,#0f172a 0,#0f172a 1px,transparent 1px,transparent 1cm);"></div>
                        </div>
                    </div>

                    <div style="background:rgba(30,41,59,0.92); border:1px solid #10b981; border-radius:14px; padding:16px;">
                        <h2 style="margin:0 0 6px; font-size:18px; color:#34d399;">🎯 Zonas de Posición</h2>
                        <p style="margin:0 0 10px; font-size:12px; color:#cbd5e1; line-height:1.45; background:#0f172a; padding:8px 10px; border-radius:8px; border-left:3px solid #34d399;">
                            <strong>¿Qué es y para qué sirve?</strong> En vez de frenar la bola blanca en un punto exacto, apuntas a una <strong>zona amplia</strong> que te deja ángulo fácil hacia la siguiente bola (<strong>🔵 2</strong>) y salida natural hacia la tercera (<strong>🔴 3</strong>).
                        </p>
                        <!-- Selector de 5 Ejemplos + Modo Personalizado -->
                        <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
                            <select id="tm-br-zone-scenario" style="flex:1; min-width:190px; padding:7px 9px; border-radius:8px; background:#0f172a; color:#34d399; border:1px solid #10b981; font-weight:700; font-size:12px;">
                                <option value="ex1">Ejemplo 1: Salida Natural (Arriba / Centro)</option>
                                <option value="ex2">Ejemplo 2: Retroceso Controlado (Abajo)</option>
                                <option value="ex3">Ejemplo 3: Recorrido a 1 Banda (Línea Larga)</option>
                                <option value="ex4">Ejemplo 4: Tiro de Banda sin pegarse</option>
                                <option value="ex5">Ejemplo 5: Bola Llave hacia la Bola 8</option>
                                <option value="custom">✏️ Personalizado (Arrastra las bolas)</option>
                            </select>
                            <button type="button" id="tm-br-zone-play" style="padding:7px 12px; border-radius:8px; border:1px solid #38bdf8; background:#0284c7; color:#fff; font-weight:800; cursor:pointer; font-size:11.5px;">▶ Simular</button>
                        </div>
                        <div id="tm-br-zone-modes" style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
                            <button type="button" id="tm-br-side-good" style="flex:1; min-width:90px; padding:6px 8px; border-radius:8px; border:1px solid #10b981; background:#065f46; color:#fff; font-weight:700; cursor:pointer; font-size:11px;">✅ Verde (Ideal)</button>
                            <button type="button" id="tm-br-side-mid" style="flex:1; min-width:90px; padding:6px 8px; border-radius:8px; border:1px solid #475569; background:#0f172a; color:#cbd5e1; font-weight:700; cursor:pointer; font-size:11px;">⚠️ Amarilla</button>
                            <button type="button" id="tm-br-side-bad" style="flex:1; min-width:90px; padding:6px 8px; border-radius:8px; border:1px solid #475569; background:#0f172a; color:#cbd5e1; font-weight:700; cursor:pointer; font-size:11px;">❌ Roja (Trampa)</button>
                        </div>
                        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px; font-size:11.5px;">
                            <label style="display:flex; align-items:center; gap:5px; color:#facc15; font-weight:700;">
                                Fuerza:
                                <select id="tm-br-zone-speed" style="padding:5px 7px; border-radius:6px; background:#0f172a; color:#fff; border:1px solid #475569; font-size:11.5px;">
                                    <option value="soft">Suave (Corta)</option>
                                    <option value="ideal" selected>Exacta (Media)</option>
                                    <option value="hard">Fuerte (Larga)</option>
                                </select>
                            </label>
                            <label style="display:flex; align-items:center; gap:5px; color:#38bdf8; font-weight:700;">
                                Golpe:
                                <select id="tm-br-zone-tip" style="padding:5px 7px; border-radius:6px; background:#0f172a; color:#fff; border:1px solid #475569; font-size:11.5px;">
                                    <option value="auto" selected>🤖 Automático</option>
                                    <option value="top">⬆️ Arriba (Corrido)</option>
                                    <option value="center">⏺️ Centro (Seco 90°)</option>
                                    <option value="bottom">⬇️ Abajo (Retroceso)</option>
                                </select>
                            </label>
                            <span id="tm-br-custom-hint" style="display:none; color:#38bdf8; font-weight:700; font-size:11px;">🖐️ Arrastra ⚪ 🟡1 🔵2 🔴3</span>
                        </div>
                        <div style="background:#0b6623; border:5px solid #4a2e15; border-radius:12px; padding:6px;">
                            <canvas id="tm-br-zone-canvas" width="520" height="270" style="width:100%; height:auto; display:block; border-radius:6px; touch-action:none;"></canvas>
                        </div>
                        <div id="tm-br-zone-info" style="margin:8px 0 0; font-size:12px; color:#e2e8f0; line-height:1.5; background:#0f172a; padding:9px 11px; border-radius:8px; border-left:3px solid #facc15;"></div>
                    </div>
                </div>

            </div>
        `;

        document.body.appendChild(wrapper);

        let currentAngle = 30.0;
        let cutDir = 1; // +1 = corte a la derecha, -1 = corte a la izquierda
        let activeSpin = 'none';
        let camHeight = 'mid';
        let zoneMode = 'good';

        const elTable = document.getElementById('tm-br-table');
        const elSpecs = document.getElementById('tm-br-specs');
        const elFracs = document.getElementById('tm-br-fracs');
        const elAngleSlider = document.getElementById('tm-br-angle-slider');
        const elAngleVal = document.getElementById('tm-br-angle-val');
        const elOverlapPill = document.getElementById('tm-br-overlap-pill');
        const elDirBtn = document.getElementById('tm-br-dir-btn');
        const elCamHeight = document.getElementById('tm-br-cam-height');
        const elSpin = document.getElementById('tm-br-spin');
        const el3DCanvas = document.getElementById('tm-br-3d-canvas');
        const el3DTag = document.getElementById('tm-br-3d-tag');
        const el2DTag = document.getElementById('tm-br-2d-tag');
        const elGhostSvg = document.getElementById('tm-br-ghost-svg');
        const elGhostInfo = document.getElementById('tm-br-ghost-info');
        const elZoneCanvas = document.getElementById('tm-br-zone-canvas');
        const elZoneInfo = document.getElementById('tm-br-zone-info');
        const elZoneScenario = document.getElementById('tm-br-zone-scenario');
        const elZoneModes = document.getElementById('tm-br-zone-modes');
        const elCustomHint = document.getElementById('tm-br-custom-hint');
        const elZoneSpeed = document.getElementById('tm-br-zone-speed');
        const elZoneTip = document.getElementById('tm-br-zone-tip');
        let zoneTip = 'auto';
        const btnZonePlay = document.getElementById('tm-br-zone-play');
        const btnGood = document.getElementById('tm-br-side-good');
        const btnMid = document.getElementById('tm-br-side-mid');
        const btnBad = document.getElementById('tm-br-side-bad');
        let zoneAnimId = null;
        let zoneSpeed = 'ideal';
        let zoneScenario = 'ex1';

        const ZONE_SCENARIOS = {
            ex1: {
                title: 'Salida Natural (Follow / Stun)',
                cb: { x: 165, y: 195 }, b1: { x: 115, y: 92 }, p1: { x: 12, y: 12 },
                b2: { x: 385, y: 78 }, p2: { x: 508, y: 12 }, b3: { x: 430, y: 215 }, b3Label: '3',
                good: { x: 295, y: 165, rot: -0.42 }, mid: { x: 255, y: 122 }, bad: { x: 275, y: 86 },
                via: null,
                goodText: 'La blanca entra a lo largo de la zona verde: al meter la 🟡 2, el ángulo natural lleva la blanca directo a la 🔵 3.',
                midText: 'Quedas muy recto a la 🟡 2: te obliga a forzar Draw/Follow para abrir ángulo hacia la 🔵 3.',
                badText: 'Cruzaste la línea de tiro: al meter la 🟡 2, la blanca se aleja de la 🔵 3.'
            },
            ex2: {
                title: 'Retroceso Controlado (Draw)',
                cb: { x: 210, y: 150 }, b1: { x: 260, y: 72 }, p1: { x: 260, y: 8 },
                b2: { x: 125, y: 205 }, p2: { x: 12, y: 258 }, b3: { x: 390, y: 210 }, b3Label: '3',
                good: { x: 220, y: 195, rot: 0.15 }, mid: { x: 190, y: 185 }, bad: { x: 155, y: 135 },
                via: null,
                goodText: 'Un Draw corto lleva la blanca a la zona verde dejando ángulo perfecto en la 🟡 2 para correr hacia la 🔵 3.',
                midText: 'Draw muy corto: te deja un ángulo más incómodo hacia la tronera inferior izquierda.',
                badText: 'Demasiado Draw o mal ángulo: quedas por el lado contrario de la 🟡 2 y pierdes la salida a la 🔵 3.'
            },
            ex3: {
                title: 'Recorrido a 1 Banda (Línea Larga)',
                cb: { x: 105, y: 190 }, b1: { x: 145, y: 85 }, p1: { x: 12, y: 12 },
                b2: { x: 395, y: 185 }, p2: { x: 508, y: 258 }, b3: { x: 430, y: 65 }, b3Label: '3',
                good: { x: 310, y: 150, rot: 0.35 }, mid: { x: 280, y: 125 }, bad: { x: 335, y: 215 },
                via: { x: 245, y: 16 },
                goodText: 'Usando la banda superior, la blanca rebota entrando a lo largo de la zona verde para cortar suave la 🟡 2 hacia la 🔵 3.',
                midText: 'Entras un poco corto desde la banda: tiro más largo a la 🟡 2.',
                badText: 'Te pasaste demasiado cerca de la banda inferior: quedas por el lado incorrecto de la 🟡 2.'
            },
            ex4: {
                title: 'Tiro de Banda (Sin pegarse)',
                cb: { x: 220, y: 215 }, b1: { x: 365, y: 242 }, p1: { x: 508, y: 258 },
                b2: { x: 390, y: 95 }, p2: { x: 508, y: 12 }, b3: { x: 160, y: 80 }, b3Label: '3',
                good: { x: 295, y: 150, rot: -0.55 }, mid: { x: 335, y: 175 }, bad: { x: 425, y: 195 },
                via: { x: 465, y: 248 },
                goodText: 'Tocas banda corta y sales al centro de la mesa (zona verde): evitas quedar pegado a banda y tienes tiro cómodo a la 🟡 2.',
                midText: 'Quedas algo cerca de la banda derecha, reduciendo comodidad de puente.',
                badText: 'La blanca queda pegada o demasiado arriba: ángulo forzado para la 🟡 2.'
            },
            ex5: {
                title: 'Bola Llave hacia la Bola 8',
                cb: { x: 155, y: 135 }, b1: { x: 245, y: 110 }, p1: { x: 260, y: 8 },
                b2: { x: 355, y: 155 }, p2: { x: 508, y: 258 }, b3: { x: 430, y: 78 }, b3Label: '8',
                good: { x: 270, y: 120, rot: 0.48 }, mid: { x: 240, y: 155 }, bad: { x: 315, y: 215 },
                via: null,
                goodText: 'Dejar la blanca en la zona verde detrás de la bola llave (🟡 2) te garantiza un tiro sencillo para cerrar la partida con la 🎱 8.',
                midText: 'Te queda un corte más fino en la bola llave, arriesgando el cierre de la 🎱 8.',
                badText: 'Lado incorrecto de la bola llave: aunque metas la 2, la blanca se aleja de la 🎱 8.'
            }
        };

        // Estado editable para el modo Personalizado
        const customScene = {
            cb: { x: 140, y: 195 },
            b1: { x: 120, y: 95 },
            b2: { x: 380, y: 90 },
            b3: { x: 420, y: 210 },
            zone: { x: 290, y: 165 }
        };
        let dragTarget = null;

        function findNearestFraction(angle) {
            let best = FRACTIONS[0];
            let minDiff = Infinity;
            FRACTIONS.forEach((f) => {
                const diff = Math.abs(f.angle - angle);
                if (diff < minDiff) { minDiff = diff; best = f; }
            });
            return { frac: best, exact: minDiff <= 1.2 };
        }

        function renderSpecs() {
            const sp = TABLE_SPECS[elTable.value];
            elSpecs.innerHTML = `
                <div><strong>${sp.name}</strong></div>
                <div>Área de juego: <span style="color:#38bdf8; font-weight:700;">${sp.playArea}</span></div>
                <div>Entre diamantes: <span style="color:#facc15; font-weight:700;">${sp.diamond}</span></div>
                <div>Boca de tronera: <span style="color:#34d399; font-weight:700;">${sp.pocket}</span></div>
                <div>Diámetro bola oficial: <strong>57.15 mm (2.25")</strong></div>
            `;
        }

        function render3DScene() {
            const ctx = el3DCanvas.getContext('2d');
            const W = el3DCanvas.width;
            const H = el3DCanvas.height;
            ctx.clearRect(0, 0, W, H);

            const horizonY = camHeight === 'low' ? H * 0.30 : (camHeight === 'mid' ? H * 0.22 : H * 0.14);

            // Fondo sala oscura superior
            const bgGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
            bgGrad.addColorStop(0, '#020617');
            bgGrad.addColorStop(1, '#1e293b');
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, W, horizonY);

            // Banda del fondo (madera + tronera)
            ctx.fillStyle = '#4a2e15';
            ctx.fillRect(0, horizonY - 14, W, 18);
            ctx.fillStyle = '#064e3b';
            ctx.fillRect(0, horizonY + 4, W, 8);

            // Paño 3D en perspectiva
            const feltGrad = ctx.createLinearGradient(0, horizonY + 12, 0, H);
            feltGrad.addColorStop(0, '#065f46');
            feltGrad.addColorStop(0.55, '#0b6623');
            feltGrad.addColorStop(1, '#043d18');
            ctx.fillStyle = feltGrad;
            ctx.fillRect(0, horizonY + 12, W, H - horizonY - 12);

            // Cuadrícula de perspectiva sobre el paño
            ctx.save();
            ctx.strokeStyle = 'rgba(255,255,255,0.08)';
            ctx.lineWidth = 1;
            const vpX = W / 2;
            for (let i = -5; i <= 5; i++) {
                ctx.beginPath();
                ctx.moveTo(vpX + i * 32, horizonY + 12);
                ctx.lineTo(vpX + i * 165, H);
                ctx.stroke();
            }
            for (let j = 1; j <= 6; j++) {
                const t = Math.pow(j / 6, 1.5);
                const y = horizonY + 12 + t * (H - horizonY - 12);
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(W, y);
                ctx.stroke();
            }
            ctx.restore();

            // Geometría 3D proyectada
            const rad = (currentAngle * Math.PI) / 180;
            const offsetDiam = Math.sin(rad); // 0 = bola llena, 0.5 = 1/2 bola, 0.875 = 1/8 bola
            const overlapPct = Math.max(0, Math.round((1 - offsetDiam) * 100));

            // Posición en pantalla de Bola Objetivo (más al fondo)
            const obR = camHeight === 'low' ? 56 : (camHeight === 'mid' ? 52 : 46);
            const obY = camHeight === 'low' ? H * 0.49 : (camHeight === 'mid' ? H * 0.46 : H * 0.42);
            const obX = W * 0.50 + cutDir * offsetDiam * obR * 0.9;

            // Posición en pantalla de Bola Fantasma (tocando la bola objetivo desde el frente)
            const gbDepthFactor = 1.07; // ligeramente más cerca que la objetivo
            const gbR = obR * gbDepthFactor;
            const spinShiftPx = (activeSpin === 'outside' ? -1 : (activeSpin === 'inside' ? 1 : 0)) * cutDir * 7;
            // Desplazamiento lateral exacto = 2*R*sin(rad) proyectado
            const gbX = obX - cutDir * (offsetDiam * (obR + gbR)) + spinShiftPx;
            const gbY = obY + Math.cos(rad) * (camHeight === 'low' ? 14 : (camHeight === 'mid' ? 24 : 36));

            // Tronera destino en el fondo siguiendo el ángulo real
            const pocketX = Math.max(36, Math.min(W - 36, obX + cutDir * Math.tan(rad) * 125));
            ctx.save();
            ctx.fillStyle = '#09090b';
            ctx.beginPath();
            ctx.ellipse(pocketX, horizonY + 6, 28, 9, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Línea de salida de la bola objetivo hacia la tronera
            ctx.strokeStyle = 'rgba(52, 211, 153, 0.85)';
            ctx.lineWidth = 3;
            ctx.setLineDash([7, 5]);
            ctx.beginPath();
            ctx.moveTo(obX, obY);
            ctx.lineTo(pocketX, horizonY + 6);
            ctx.stroke();
            ctx.restore();

            // Línea de puntería desde la bola blanca al centro de la bola fantasma
            const cbX = gbX;
            const cbY = H * 0.84;
            const cbR = 44;

            ctx.save();
            ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
            ctx.lineWidth = 2.5;
            ctx.setLineDash([8, 6]);
            ctx.beginPath();
            ctx.moveTo(cbX, cbY);
            ctx.lineTo(gbX, gbY);
            ctx.stroke();
            ctx.restore();

            // Dibujar esferas en orden de profundidad (Objetivo -> Fantasma -> Blanca)
            draw3DSphere(ctx, obX, obY, obR, '#dc2626', '#fca5a5', false, '3');
            draw3DSphere(ctx, gbX, gbY, gbR, '#38bdf8', '#ffffff', true, '');

            // Indicador visual de solapamiento (regla horizontal sobre las bolas)
            ctx.save();
            const barY = Math.min(obY, gbY) - gbR - 14;
            const leftEdge = Math.max(obX - obR, gbX - gbR);
            const rightEdge = Math.min(obX + obR, gbX + gbR);
            if (rightEdge > leftEdge) {
                ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
                ctx.fillRect(leftEdge, barY, rightEdge - leftEdge, 8);
                ctx.strokeStyle = '#38bdf8';
                ctx.lineWidth = 1.5;
                ctx.strokeRect(leftEdge, barY, rightEdge - leftEdge, 8);
            }
            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 12px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(`Solapamiento visual: ${overlapPct}%`, (obX + gbX) / 2, barY - 6);
            ctx.restore();

            // Bola blanca en primer plano + punta del taco 3D
            draw3DSphere(ctx, cbX, cbY, cbR, '#e2e8f0', '#ffffff', false, '');

            // Taco 3D apuntando desde abajo
            ctx.save();
            const cueGrad = ctx.createLinearGradient(cbX - 12, H, cbX + 12, H);
            cueGrad.addColorStop(0, '#78350f');
            cueGrad.addColorStop(0.5, '#f5d0a9');
            cueGrad.addColorStop(1, '#78350f');
            ctx.fillStyle = cueGrad;
            ctx.beginPath();
            ctx.moveTo(cbX - 5, cbY + cbR + 2);
            ctx.lineTo(cbX + 5, cbY + cbR + 2);
            ctx.lineTo(cbX + 14, H);
            ctx.lineTo(cbX - 14, H);
            ctx.closePath();
            ctx.fill();
            // Suela azul
            ctx.fillStyle = '#0284c7';
            ctx.fillRect(cbX - 5, cbY + cbR - 3, 10, 6);
            ctx.restore();
        }

        function render2DAndInfo() {
            const rad = (currentAngle * Math.PI) / 180;
            const offsetDiam = Math.sin(rad);
            const overlapPct = Math.max(0, Math.round((1 - offsetDiam) * 100));
            const nearest = findNearestFraction(currentAngle);

            elAngleVal.textContent = `${currentAngle.toFixed(1)}°`;
            elOverlapPill.textContent = `Solapamiento: ${overlapPct}% (${nearest.frac.id} bola)`;
            el3DTag.textContent = `${nearest.frac.id} Bola • ${overlapPct}%`;
            el2DTag.textContent = `${currentAngle.toFixed(1)}°`;
            elDirBtn.textContent = cutDir === 1 ? '⇄ Corte: Derecha' : '⇄ Corte: Izquierda';

            // Botones de fracciones
            elFracs.innerHTML = '';
            FRACTIONS.forEach((f) => {
                const b = document.createElement('button');
                b.type = 'button';
                b.textContent = `${f.id} (${f.angle}°)`;
                const active = Math.abs(f.angle - currentAngle) <= 0.6;
                b.style.cssText = `padding:6px 10px; border-radius:8px; border:1px solid ${active ? '#38bdf8' : '#475569'}; background:${active ? '#0284c7' : '#0f172a'}; color:#fff; font-weight:700; cursor:pointer; font-size:11.5px;`;
                b.addEventListener('click', () => {
                    currentAngle = f.angle;
                    elAngleSlider.value = String(f.angle);
                    renderAllGhost();
                });
                elFracs.appendChild(b);
            });

            // Vista superior 2D SVG
            const R = 26;
            const obX = 170, obY = 74;
            const gbX = obX - cutDir * Math.sin(rad) * (2 * R);
            const gbY = obY + Math.cos(rad) * (2 * R);
            const spinShift = (activeSpin === 'outside' ? -5 : (activeSpin === 'inside' ? 6 : 0)) * cutDir;
            const targetX = obX + cutDir * Math.sin(rad) * 115;
            const targetY = obY - Math.cos(rad) * 70;

            elGhostSvg.innerHTML = `
                <line x1="${gbX}" y1="205" x2="${gbX + spinShift}" y2="${gbY}" stroke="#facc15" stroke-width="2.5" stroke-dasharray="5,4"/>
                <line x1="${obX}" y1="${obY}" x2="${targetX}" y2="${targetY}" stroke="#34d399" stroke-width="3"/>
                <line x1="${obX}" y1="${obY}" x2="${obX}" y2="15" stroke="rgba(255,255,255,0.25)" stroke-width="1" stroke-dasharray="3,3"/>
                <circle cx="${obX}" cy="${obY}" r="${R}" fill="#dc2626" stroke="#fff" stroke-width="2"/>
                <text x="${obX}" y="${obY + 4}" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">OBJ</text>
                <circle cx="${gbX}" cy="${gbY}" r="${R}" fill="rgba(56,189,248,0.28)" stroke="#e0f2fe" stroke-width="2" stroke-dasharray="4,3"/>
                <circle cx="${gbX + spinShift}" cy="${gbY}" r="4" fill="#facc15"/>
                <circle cx="${gbX}" cy="196" r="14" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/>
            `;

            const spinText = activeSpin === 'outside'
                ? 'Con Outside English se reduce el arrastre (throw), compensando levemente la deflexión (squirt).'
                : (activeSpin === 'inside'
                    ? 'Con Inside English aumenta el arrastre (throw): apunta ligeramente más fino para no fallar por el lado grueso.'
                    : 'Sin efecto lateral: fracción geométrica pura.');

            elGhostInfo.innerHTML = `<strong>${nearest.frac.label} (${currentAngle.toFixed(1)}° • Solapamiento ${overlapPct}%):</strong> ${nearest.frac.desc} ${spinText}`;
        }

        function renderAllGhost() {
            render2DAndInfo();
            render3DScene();
        }

        function getNearestPocket(pt, W, H) {
            const pockets = [[12, 12], [W / 2, 8], [W - 12, 12], [12, H - 12], [W / 2, H - 8], [W - 12, H - 12]];
            let best = { x: 12, y: 12 }, minD = Infinity;
            pockets.forEach(([px, py]) => {
                const d = Math.hypot(pt.x - px, pt.y - py);
                if (d < minD) { minD = d; best = { x: px, y: py }; }
            });
            return best;
        }

        function drawZonesFrame(progress) {
            const ctx = elZoneCanvas.getContext('2d');
            const W = elZoneCanvas.width;
            const H = elZoneCanvas.height;
            ctx.clearRect(0, 0, W, H);

            ctx.fillStyle = '#0b6623';
            ctx.fillRect(0, 0, W, H);
            ctx.strokeStyle = 'rgba(255,255,255,0.12)';
            ctx.lineWidth = 1;
            for (let x = W / 4; x < W; x += W / 4) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
            for (let y = H / 2; y < H; y += H / 2) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

            const pockets = [[10, 10], [W / 2, 6], [W - 10, 10], [10, H - 10], [W / 2, H - 6], [W - 10, H - 10]];
            pockets.forEach(([px, py]) => {
                ctx.fillStyle = '#09090b';
                ctx.beginPath(); ctx.arc(px, py, 14, 0, Math.PI * 2); ctx.fill();
            });

            const isCustom = zoneScenario === 'custom';
            const sc = isCustom ? null : ZONE_SCENARIOS[zoneScenario];
            const cbStart = isCustom ? customScene.cb : sc.cb;
            const b1 = isCustom ? customScene.b1 : sc.b1;
            const b2 = isCustom ? customScene.b2 : sc.b2;
            const b3 = isCustom ? customScene.b3 : sc.b3;

            // Utilidades geométricas anti-colisión y selección de la tronera más fácil a embocar
            const segHitsBall = (a, b, obs, minD = 27) => {
                const vx = b.x - a.x, vy = b.y - a.y;
                const l2 = vx * vx + vy * vy;
                if (l2 < 1) return false;
                let t = ((obs.x - a.x) * vx + (obs.y - a.y) * vy) / l2;
                if (t <= 0.06 || t >= 0.94) return false;
                const px = a.x + t * vx, py = a.y + t * vy;
                return Math.hypot(obs.x - px, obs.y - py) < minD;
            };
            const pathHitsAny = (pts, blockers) => {
                for (let i = 0; i < pts.length - 1; i++) {
                    for (const obs of blockers) {
                        if (segHitsBall(pts[i], pts[i + 1], obs, 27)) return true;
                    }
                }
                return false;
            };
            const getBestPocket = (shooter, target, blockers) => {
                const pks = [
                    { x: 14, y: 14 }, { x: W / 2, y: 10 }, { x: W - 14, y: 14 },
                    { x: 14, y: H - 14 }, { x: W / 2, y: H - 10 }, { x: W - 14, y: H - 14 }
                ];
                let best = pks[0], bestScore = Infinity;
                pks.forEach((pk) => {
                    const obDx = pk.x - target.x, obDy = pk.y - target.y;
                    const dist = Math.hypot(obDx, obDy) || 1;
                    const ux = obDx / dist, uy = obDy / dist;
                    const gb = { x: target.x - ux * 26, y: target.y - uy * 26 };
                    let penalty = dist;
                    if (pathHitsAny([target, pk], blockers)) penalty += 900;
                    if (shooter) {
                        const shDx = gb.x - shooter.x, shDy = gb.y - shooter.y;
                        const shLen = Math.hypot(shDx, shDy) || 1;
                        const cos = Math.max(-1, Math.min(1, (shDx / shLen) * ux + (shDy / shLen) * uy));
                        const deg = (Math.acos(cos) * 180) / Math.PI;
                        if (deg > 76) penalty += 1200;
                        penalty += deg * 4.5;
                        if (pathHitsAny([shooter, gb], blockers)) penalty += 900;
                    }
                    if (penalty < bestScore) { bestScore = penalty; best = pk; }
                });
                return best;
            };

            const p1 = isCustom ? getBestPocket(cbStart, b1, [b2, b3]) : sc.p1;
            const p2 = isCustom ? getBestPocket(null, b2, [b3]) : sc.p2;
            const b3Label = isCustom ? '3' : sc.b3Label;
            const via = isCustom ? null : sc.via;

            // Línea de tiro de Bola 2 hacia su tronera
            ctx.save();
            ctx.strokeStyle = 'rgba(255,255,255,0.35)';
            ctx.setLineDash([6, 5]);
            ctx.lineWidth = 1.5;
            const dx2 = b2.x - p2.x, dy2 = b2.y - p2.y;
            const len2 = Math.hypot(dx2, dy2) || 1;
            ctx.beginPath();
            ctx.moveTo(p2.x, p2.y);
            ctx.lineTo(b2.x + (dx2 / len2) * 190, b2.y + (dy2 / len2) * 190);
            ctx.stroke();
            ctx.restore();

            // Calcular automáticamente las 3 zonas (Verde, Amarilla y Roja) según el acomodo real de las bolas
            let autoZones = null;
            if (isCustom) {
                const clampPt = (x, y) => ({ x: Math.max(44, Math.min(W - 44, x)), y: Math.max(36, Math.min(H - 36, y)) });
                const dxToP2 = p2.x - b2.x, dyToP2 = p2.y - b2.y;
                const dLen2 = Math.hypot(dxToP2, dyToP2) || 1;
                const u2x = dxToP2 / dLen2, u2y = dyToP2 / dLen2;
                // Perpendicular hacia el lado natural que abre hacia la bola 3
                const n2x = -u2y, n2y = u2x;
                const sideToB3 = ((b3.x - b2.x) * n2x + (b3.y - b2.y) * n2y) >= 0 ? -1 : 1;

                // Zona Verde (Ideal): detrás de Bola 2 en línea con la tronera, con leve ángulo natural hacia Bola 3
                const goodPt = clampPt(b2.x - u2x * 95 + n2x * sideToB3 * 24, b2.y - u2y * 95 + n2y * sideToB3 * 24);
                // Zona Amarilla (Exigente): ángulo de corte más abierto o distancia más larga
                const midPt = clampPt(b2.x - u2x * 68 - n2x * sideToB3 * 68, b2.y - u2y * 68 - n2y * sideToB3 * 68);
                // Zona Roja (Trampa): detrás de la Bola 3 (bloqueo/snooker) o al lado pasado sin tiro a Bola 2
                const b3dx = b3.x - b2.x, b3dy = b3.y - b2.y;
                const b3Len = Math.hypot(b3dx, b3dy) || 1;
                const badPt = clampPt(b3.x + (b3dx / b3Len) * 42, b3.y + (b3dy / b3Len) * 42);

                autoZones = {
                    good: { x: goodPt.x, y: goodPt.y, rot: Math.atan2(b2.y - goodPt.y, b2.x - goodPt.x) },
                    mid: { x: midPt.x, y: midPt.y },
                    bad: { x: badPt.x, y: badPt.y }
                };
            }

            // Dibujar zonas (en ambos modos: predefinidos y personalizado automático)
            const greenCenter = isCustom ? autoZones.good : sc.good;
            let greenRot = isCustom ? autoZones.good.rot : sc.good.rot;
            // Mantener el texto ZONA VERDE siempre al derecho (nunca invertido)
            if (greenRot > Math.PI / 2) greenRot -= Math.PI;
            if (greenRot < -Math.PI / 2) greenRot += Math.PI;
            const midCenter = isCustom ? autoZones.mid : sc.mid;
            const badCenter = isCustom ? autoZones.bad : sc.bad;

            ctx.save();
            ctx.translate(greenCenter.x, greenCenter.y);
            ctx.rotate(greenRot);
            ctx.fillStyle = 'rgba(16, 185, 129, 0.36)';
            ctx.strokeStyle = '#34d399';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.ellipse(0, 0, 56, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#d1fae5';
            ctx.font = 'bold 10px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('ZONA VERDE', 0, 4);
            ctx.restore();

            ctx.save();
            ctx.translate(midCenter.x, midCenter.y);
            ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
            ctx.strokeStyle = '#facc15';
            ctx.setLineDash([4, 3]);
            ctx.beginPath(); ctx.ellipse(0, 0, 38, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fef08a';
            ctx.font = 'bold 9px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('AMARILLA', 0, 3);
            ctx.restore();

            ctx.save();
            ctx.translate(badCenter.x, badCenter.y);
            ctx.fillStyle = 'rgba(239, 68, 68, 0.30)';
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.ellipse(0, 0, 46, 19, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fecaca';
            ctx.font = 'bold 9px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('ROJA (Trampa)', 0, 3);
            ctx.restore();

            const speedFactor = zoneSpeed === 'soft' ? 0.80 : (zoneSpeed === 'hard' ? 1.16 : 1.0);
            const baseTarget = isCustom
                ? (zoneMode === 'good' ? autoZones.good : (zoneMode === 'mid' ? autoZones.mid : autoZones.bad))
                : (zoneMode === 'good' ? sc.good : (zoneMode === 'mid' ? sc.mid : sc.bad));

            // Física real en Modo Personalizado: Bola Fantasma, Ángulo de Corte, Línea Tangente 90°, Taco (Arriba/Centro/Abajo) y Velocidad
            let customPhys = null;
            if (isCustom) {
                const obDx = p1.x - b1.x, obDy = p1.y - b1.y;
                const obLen = Math.hypot(obDx, obDy) || 1;
                const obUx = obDx / obLen, obUy = obDy / obLen;
                const gb = { x: b1.x - obUx * 26, y: b1.y - obUy * 26 };

                const shDx = gb.x - cbStart.x, shDy = gb.y - cbStart.y;
                const shLen = Math.hypot(shDx, shDy) || 1;
                const shUx = shDx / shLen, shUy = shDy / shLen;

                const cosCut = Math.max(-1, Math.min(1, shUx * obUx + shUy * obUy));
                const cutDeg = Math.round((Math.acos(cosCut) * 180) / Math.PI);
                const cross = shUx * obUy - shUy * obUx;
                const tanSign = cross >= 0 ? -1 : 1;
                const tanUx = -obUy * tanSign, tanUy = obUx * tanSign;

                let fraction = 'Bola Llena (100%)';
                if (cutDeg > 70) fraction = 'Corte Muy Fino (< 1/8)';
                else if (cutDeg > 55) fraction = '1/8 de Bola (Fino)';
                else if (cutDeg > 37) fraction = '1/4 de Bola';
                else if (cutDeg > 21) fraction = '1/2 Bola';
                else if (cutDeg > 8) fraction = '3/4 de Bola';

                const tzDx = baseTarget.x - gb.x, tzDy = baseTarget.y - gb.y;
                const tzDist = Math.hypot(tzDx, tzDy) || 1;
                const tzUx = tzDx / tzDist, tzUy = tzDy / tzDist;
                const fwdComp = tzUx * obUx + tzUy * obUy;

                // Determinar tipo de golpe (Automático o elegido manualmente: Arriba / Centro / Abajo)
                let chosenTip = zoneTip;
                if (chosenTip === 'auto') {
                    if (fwdComp > 0.16) chosenTip = 'top';
                    else if (fwdComp < -0.16) chosenTip = 'bottom';
                    else chosenTip = 'center';
                }
                const tipMeta = {
                    top: { label: 'ARRIBA (Corrido / Seguimiento)', y: -0.58, color: '#34d399' },
                    center: { label: 'CENTRO (Golpe Seco / 90°)', y: 0, color: '#38bdf8' },
                    bottom: { label: 'ABAJO (Retroceso)', y: 0.62, color: '#f472b6' }
                }[chosenTip];
                const tipLabel = tipMeta.label, tipY = tipMeta.y, tipColor = tipMeta.color;

                // Calcular destino natural para cada tipo de golpe (Arriba, Centro, Abajo)
                const reach = Math.min(220, Math.max(90, tzDist)) * speedFactor;
                const clampTable = (x, y) => ({ x: Math.max(20, Math.min(W - 20, x)), y: Math.max(20, Math.min(H - 20, y)) });
                const topEnd = clampTable(gb.x + (tanUx * 0.55 + obUx * 0.85) * reach, gb.y + (tanUy * 0.55 + obUy * 0.85) * reach);
                const centerEnd = clampTable(gb.x + tanUx * (reach * 0.85), gb.y + tanUy * (reach * 0.85));
                const bottomEnd = clampTable(gb.x + (tanUx * 0.35 - obUx * 0.90) * (reach * 0.85), gb.y + (tanUy * 0.35 - obUy * 0.90) * (reach * 0.85));

                const targetForTip = zoneTip === 'auto'
                    ? clampTable(gb.x + (baseTarget.x - gb.x) * speedFactor, gb.y + (baseTarget.y - gb.y) * speedFactor)
                    : (chosenTip === 'top' ? topEnd : (chosenTip === 'center' ? centerEnd : bottomEnd));

                // Evitar colisiones con Bola 2 y Bola 3: si el camino directo choca, buscar ruta limpia a 1 banda!
                const blockers = [b2, b3];
                const tanReach = Math.min(Math.hypot(targetForTip.x - gb.x, targetForTip.y - gb.y) * 0.42, 65);
                let ctrl = tipY === 0
                    ? { x: (gb.x + targetForTip.x) / 2, y: (gb.y + targetForTip.y) / 2 }
                    : { x: gb.x + tanUx * tanReach * (cutDeg < 8 ? 0.1 : 1), y: gb.y + tanUy * tanReach * (cutDeg < 8 ? 0.1 : 1) };

                // Muestrear curva cuadrática para verificar si choca con b2 o b3
                const sampleQuad = (p0, p1c, p2e) => {
                    const arr = [];
                    for (let k = 0; k <= 8; k++) {
                        const t = k / 8, inv = 1 - t;
                        arr.push({ x: inv * inv * p0.x + 2 * inv * t * p1c.x + t * t * p2e.x, y: inv * inv * p0.y + 2 * inv * t * p1c.y + t * t * p2e.y });
                    }
                    return arr;
                };

                let railBounce = null;
                let avoidedObstacle = false;
                if (pathHitsAny(sampleQuad(gb, ctrl, targetForTip), blockers)) {
                    // Probar rebote limpio en las 4 bandas (reflexión física real)
                    const rails = [
                        { y: 16, bounce: (a, b) => ({ x: a.x + ((16 - a.y) / ((2 * 16 - b.y) - a.y || 1)) * (b.x - a.x), y: 16 }) },
                        { y: H - 16, bounce: (a, b) => ({ x: a.x + (((H - 16) - a.y) / ((2 * (H - 16) - b.y) - a.y || 1)) * (b.x - a.x), y: H - 16 }) },
                        { x: 16, bounce: (a, b) => ({ x: 16, y: a.y + ((16 - a.x) / ((2 * 16 - b.x) - a.x || 1)) * (b.y - a.y) }) },
                        { x: W - 16, bounce: (a, b) => ({ x: W - 16, y: a.y + (((W - 16) - a.x) / ((2 * (W - 16) - b.x) - a.x || 1)) * (b.y - a.y) }) }
                    ];
                    let bestRail = null, bestLen = Infinity;
                    rails.forEach((rl) => {
                        const bp = rl.bounce(gb, targetForTip);
                        if (bp.x < 16 || bp.x > W - 16 || bp.y < 16 || bp.y > H - 16) return;
                        if (!pathHitsAny([gb, bp, targetForTip], blockers)) {
                            const totalL = Math.hypot(bp.x - gb.x, bp.y - gb.y) + Math.hypot(targetForTip.x - bp.x, targetForTip.y - bp.y);
                            if (totalL < bestLen) { bestLen = totalL; bestRail = bp; }
                        }
                    });
                    if (bestRail) {
                        railBounce = bestRail;
                        avoidedObstacle = true;
                    }
                }

                const totalPathLen = railBounce
                    ? Math.hypot(railBounce.x - gb.x, railBounce.y - gb.y) + Math.hypot(targetForTip.x - railBounce.x, targetForTip.y - railBounce.y)
                    : Math.hypot(targetForTip.x - gb.x, targetForTip.y - gb.y);

                // Velocidad recomendada (1..5) según distancia real recorrida y ángulo de corte
                const energyNeed = (totalPathLen * (1 + (tipY > 0 ? 0.35 : 0)) + shLen * 0.25) / (1 + Math.sin((cutDeg * Math.PI) / 180) * 0.4);
                let velNum = 3, velText = 'Media (3/5)';
                if (energyNeed < 95) { velNum = 1; velText = 'Suave / Toque (1/5)'; }
                else if (energyNeed < 165) { velNum = 2; velText = 'Media-Suave (2/5)'; }
                else if (energyNeed < 245) { velNum = 3; velText = 'Media (3/5)'; }
                else if (energyNeed < 330) { velNum = 4; velText = 'Media-Fuerte (4/5)'; }
                else { velNum = 5; velText = 'Fuerte (5/5)'; }

                const impossible = cutDeg > 78;
                const options = {
                    top: { end: topEnd, clean: !pathHitsAny([gb, topEnd], blockers) },
                    center: { end: centerEnd, clean: !pathHitsAny([gb, centerEnd], blockers) },
                    bottom: { end: bottomEnd, clean: !pathHitsAny([gb, bottomEnd], blockers) }
                };
                customPhys = { gb, cutDeg, fraction, tipLabel, tipY, tipColor, ctrl, railBounce, avoidedObstacle, targetForTip, tanUx, tanUy, velNum, velText, impossible, options };
                window.__tmLastCustomPhys = customPhys;
            }

            const startBounce = isCustom ? customPhys.gb : (via || b1);
            const endPt = isCustom
                ? customPhys.targetForTip
                : {
                    x: Math.max(18, Math.min(W - 18, startBounce.x + (baseTarget.x - startBounce.x) * speedFactor)),
                    y: Math.max(18, Math.min(H - 18, startBounce.y + (baseTarget.y - startBounce.y) * speedFactor))
                };

            // Trayectoria Bola 1 -> tronera p1
            ctx.save();
            ctx.strokeStyle = 'rgba(250, 204, 21, 0.9)';
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 4]);
            ctx.beginPath(); ctx.moveTo(b1.x, b1.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();

            // En modo personalizado: dibujar Bola Fantasma + las 3 opciones posibles (Arriba / Centro / Abajo) en líneas tenues
            if (isCustom && customPhys) {
                const drawOpt = (pt, col, lbl) => {
                    ctx.strokeStyle = col; ctx.lineWidth = 1.3; ctx.setLineDash([3, 4]);
                    ctx.beginPath(); ctx.moveTo(customPhys.gb.x, customPhys.gb.y); ctx.lineTo(pt.x, pt.y); ctx.stroke();
                    ctx.fillStyle = col; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
                    ctx.fillText(lbl, pt.x, pt.y - 6);
                };
                drawOpt(customPhys.options.top.end, 'rgba(52, 211, 153, 0.55)', '⬆️ Arriba');
                drawOpt(customPhys.options.center.end, 'rgba(56, 189, 248, 0.55)', '⏺️ Centro');
                drawOpt(customPhys.options.bottom.end, 'rgba(244, 114, 182, 0.55)', '⬇️ Abajo');

                ctx.strokeStyle = 'rgba(255,255,255,0.75)';
                ctx.setLineDash([4, 3]);
                ctx.beginPath(); ctx.arc(customPhys.gb.x, customPhys.gb.y, 13, 0, Math.PI * 2); ctx.stroke();
            }

            // Trayectoria Bola Blanca (anti-choque: curva limpia o 1 banda si esquiva obstáculo)
            ctx.strokeStyle = (isCustom && customPhys && customPhys.impossible) ? '#ef4444' : '#ffffff';
            ctx.lineWidth = 2.5;
            ctx.setLineDash([]);
            ctx.beginPath();
            ctx.moveTo(cbStart.x, cbStart.y);
            if (isCustom && customPhys) {
                ctx.lineTo(customPhys.gb.x, customPhys.gb.y);
                if (customPhys.railBounce) {
                    ctx.lineTo(customPhys.railBounce.x, customPhys.railBounce.y);
                    ctx.lineTo(endPt.x, endPt.y);
                } else {
                    ctx.quadraticCurveTo(customPhys.ctrl.x, customPhys.ctrl.y, endPt.x, endPt.y);
                }
            } else {
                ctx.lineTo(b1.x, b1.y);
                if (via) ctx.lineTo(via.x, via.y);
                ctx.lineTo(endPt.x, endPt.y);
            }
            ctx.stroke();

            // Flecha futura desde endPt -> Bola 2
            ctx.strokeStyle = (!isCustom && zoneMode === 'bad') ? '#f87171' : '#34d399';
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 4]);
            ctx.beginPath(); ctx.moveTo(endPt.x, endPt.y); ctx.lineTo(b2.x, b2.y); ctx.stroke();
            ctx.restore();

            // Animación suave siguiendo la ruta limpia (curva o rebote a 1 banda)
            let cbPos = endPt;
            let b1Pos = b1;
            const impactPt = isCustom ? customPhys.gb : b1;
            if (progress < 0.30) {
                const t = progress / 0.30;
                cbPos = { x: cbStart.x + (impactPt.x - cbStart.x) * t, y: cbStart.y + (impactPt.y - cbStart.y) * t };
            } else if (progress < 1) {
                const t = (progress - 0.30) / 0.70;
                const ease = 1 - Math.pow(1 - t, 2);
                const bounceNode = (isCustom && customPhys && customPhys.railBounce) ? customPhys.railBounce : via;
                if (bounceNode) {
                    if (ease < 0.5) {
                        const t1 = ease / 0.5;
                        cbPos = { x: impactPt.x + (bounceNode.x - impactPt.x) * t1, y: impactPt.y + (bounceNode.y - impactPt.y) * t1 };
                    } else {
                        const t2 = (ease - 0.5) / 0.5;
                        cbPos = { x: bounceNode.x + (endPt.x - bounceNode.x) * t2, y: bounceNode.y + (endPt.y - bounceNode.y) * t2 };
                    }
                } else if (isCustom && customPhys) {
                    const inv = 1 - ease;
                    cbPos = {
                        x: inv * inv * customPhys.gb.x + 2 * inv * ease * customPhys.ctrl.x + ease * ease * endPt.x,
                        y: inv * inv * customPhys.gb.y + 2 * inv * ease * customPhys.ctrl.y + ease * ease * endPt.y
                    };
                } else {
                    cbPos = { x: b1.x + (endPt.x - b1.x) * ease, y: b1.y + (endPt.y - b1.y) * ease };
                }
                b1Pos = { x: b1.x + (p1.x - b1.x) * ease, y: b1.y + (p1.y - b1.y) * ease };
            } else {
                b1Pos = isCustom ? b1 : null;
            }

            // Colores oficiales de Pool: 1 = Amarilla, 2 = Azul, 3 = Roja (y 8 = Negra)
            if (b1Pos) draw3DSphere(ctx, b1Pos.x, b1Pos.y, 13, '#eab308', '#fef08a', false, '1');
            draw3DSphere(ctx, b2.x, b2.y, 13, '#2563eb', '#93c5fd', false, '2');
            draw3DSphere(ctx, b3.x, b3.y, 13, b3Label === '8' ? '#18181b' : '#dc2626', b3Label === '8' ? '#71717a' : '#fca5a5', false, b3Label);
            draw3DSphere(ctx, cbPos.x, cbPos.y, 13, '#e2e8f0', '#ffffff', false, '');
            if (isCustom && progress >= 1) {
                draw3DSphere(ctx, cbStart.x, cbStart.y, 13, '#e2e8f0', '#ffffff', true, '');
            }

            // Mini-diagrama visual de Punto de Golpeo en la Blanca (Arriba / Centro / Abajo) en Modo Personalizado
            if (isCustom && customPhys) {
                const bx = W - 44, by = 44, br = 22;
                ctx.save();
                ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
                ctx.beginPath(); ctx.arc(bx, by, br + 6, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#f8fafc';
                ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5; ctx.stroke();
                // Cruz de referencia
                ctx.strokeStyle = 'rgba(100,116,139,0.45)'; ctx.lineWidth = 1;
                ctx.beginPath(); ctx.moveTo(bx - br + 4, by); ctx.lineTo(bx + br - 4, by); ctx.moveTo(bx, by - br + 4); ctx.lineTo(bx, by + br - 4); ctx.stroke();
                // Punto de golpeo
                ctx.fillStyle = '#ef4444';
                ctx.beginPath(); ctx.arc(bx, by + customPhys.tipY * (br * 0.72), 4.5, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#ffffff'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
                ctx.fillText(customPhys.tipY < 0 ? 'ARRIBA' : (customPhys.tipY > 0 ? 'ABAJO' : 'CENTRO'), bx, by + br + 16);
                ctx.restore();
            }
        }

        function renderZones() {
            const isCustom = zoneScenario === 'custom';
            // Los 3 botones de zona (Verde, Amarilla, Roja) siempre visibles también en Personalizado
            elZoneModes.style.display = 'flex';
            elCustomHint.style.display = isCustom ? 'inline' : 'none';
            elZoneCanvas.style.cursor = isCustom ? 'grab' : 'default';

            const setBtn = (btn, active, bg, border) => {
                btn.style.background = active ? bg : '#0f172a';
                btn.style.borderColor = active ? border : '#475569';
                btn.style.color = active ? '#fff' : '#cbd5e1';
            };
            setBtn(btnGood, zoneMode === 'good', '#065f46', '#10b981');
            setBtn(btnMid, zoneMode === 'mid', '#854d0e', '#facc15');
            setBtn(btnBad, zoneMode === 'bad', '#7f1d1d', '#ef4444');

            drawZonesFrame(1);

            if (isCustom) {
                const ph = window.__tmLastCustomPhys;
                const zoneLabel = zoneMode === 'good'
                    ? '<span style="color:#34d399; font-weight:800;">🟢 Zona Verde (Ideal): mejor margen y ángulo natural para la 🔵 2.</span>'
                    : (zoneMode === 'mid'
                        ? '<span style="color:#fbbf24; font-weight:800;">🟡 Zona Amarilla (Exigente): corte más abierto hacia la 🔵 2, requiere precisión.</span>'
                        : '<span style="color:#f87171; font-weight:800;">🔴 Zona Roja (Trampa): quedas tapado por la 🔴 3 o sin ángulo cómodo.</span>');
                const quality = (ph && ph.impossible)
                    ? '<span style="color:#f87171; font-weight:800;">❌ Corte mayor a 78°: acomoda la ⚪ Blanca o la 🟡 1 para un tiro posible.</span>'
                    : zoneLabel;
                const recipe = ph
                    ? `<div style="margin-top:6px; padding:6px 8px; border-radius:8px; background:rgba(15,23,42,0.85); border:1px solid #334155; display:flex; flex-wrap:wrap; gap:8px; font-size:11px;">
                        <span>🎯 <strong>Tome:</strong> <span style="color:#fde047;">${ph.fraction} (${ph.cutDeg}°)</span></span>
                        <span>🎱 <strong>Taco:</strong> <span style="color:${ph.tipColor};">${ph.tipLabel}</span></span>
                        <span>⚡ <strong>Velocidad:</strong> <span style="color:#38bdf8;">${ph.velText}</span></span>
                        ${ph.avoidedObstacle ? '<span style="color:#6ee7b7;">↪️ <strong>Ruta a 1 banda</strong> (esquiva bolas)</span>' : '<span style="color:#cbd5e1;">✓ Camino despejado</span>'}
                       </div>
                       <div style="margin-top:5px; font-size:10.5px; color:#cbd5e1; display:flex; flex-wrap:wrap; gap:8px;">
                        <span>⬆️ <strong>Arriba:</strong> ${ph.options.top.clean ? 'limpio' : 'cerca de bola'}</span>
                        <span>⏺️ <strong>Centro:</strong> ${ph.options.center.clean ? 'limpio 90°' : 'cerca de bola'}</span>
                        <span>⬇️ <strong>Abajo:</strong> ${ph.options.bottom.clean ? 'limpio' : 'cerca de bola'}</span>
                       </div>`
                    : '';
                elZoneInfo.innerHTML = `<strong>✏️ Personalizado (Zonas Automáticas):</strong> Arrastra solo las bolas (⚪ 🟡1 🔵2 🔴3); las zonas Verde, Amarilla y Roja se calculan solas. ${quality}${recipe}`;
                return;
            }

            const sc = ZONE_SCENARIOS[zoneScenario];
            const speedNote = zoneSpeed === 'soft' ? ' (Fuerza suave)' : (zoneSpeed === 'hard' ? ' (Fuerza fuerte)' : '');
            if (zoneMode === 'good') {
                elZoneInfo.innerHTML = `<strong>✅ ${sc.title} — Zona Verde${speedNote}:</strong> ${sc.goodText}`;
            } else if (zoneMode === 'mid') {
                elZoneInfo.innerHTML = `<strong>⚠️ ${sc.title} — Zona Amarilla${speedNote}:</strong> ${sc.midText}`;
            } else {
                elZoneInfo.innerHTML = `<strong>❌ ${sc.title} — Zona Roja${speedNote}:</strong> ${sc.badText}`;
            }
        }

        function animateZoneShot() {
            if (zoneAnimId) cancelAnimationFrame(zoneAnimId);
            const start = performance.now();
            const duration = 1150;
            function step(now) {
                const p = Math.min(1, (now - start) / duration);
                drawZonesFrame(p);
                if (p < 1) zoneAnimId = requestAnimationFrame(step);
                else zoneAnimId = null;
            }
            zoneAnimId = requestAnimationFrame(step);
        }

        // Arrastre interactivo en Modo Personalizado
        function getZonePt(ev) {
            const r = elZoneCanvas.getBoundingClientRect();
            const cx = ev.touches ? ev.touches[0].clientX : ev.clientX;
            const cy = ev.touches ? ev.touches[0].clientY : ev.clientY;
            return {
                x: Math.max(20, Math.min(elZoneCanvas.width - 20, ((cx - r.left) / r.width) * elZoneCanvas.width)),
                y: Math.max(20, Math.min(elZoneCanvas.height - 20, ((cy - r.top) / r.height) * elZoneCanvas.height))
            };
        }
        function onZoneDown(ev) {
            if (zoneScenario !== 'custom') return;
            const pt = getZonePt(ev);
            const items = [
                { key: 'cb', p: customScene.cb, rad: 22 },
                { key: 'b1', p: customScene.b1, rad: 22 },
                { key: 'b2', p: customScene.b2, rad: 22 },
                { key: 'b3', p: customScene.b3, rad: 22 }
            ];
            for (const it of items) {
                if (Math.hypot(it.p.x - pt.x, it.p.y - pt.y) <= it.rad) {
                    dragTarget = it.key;
                    ev.preventDefault();
                    break;
                }
            }
        }
        function onZoneMove(ev) {
            if (!dragTarget || zoneScenario !== 'custom') return;
            ev.preventDefault();
            const pt = getZonePt(ev);
            customScene[dragTarget].x = pt.x;
            customScene[dragTarget].y = pt.y;
            renderZones();
        }
        function onZoneUp() { dragTarget = null; }

        elZoneCanvas.addEventListener('mousedown', onZoneDown);
        window.addEventListener('mousemove', onZoneMove);
        window.addEventListener('mouseup', onZoneUp);
        elZoneCanvas.addEventListener('touchstart', onZoneDown, { passive: false });
        elZoneCanvas.addEventListener('touchmove', onZoneMove, { passive: false });
        elZoneCanvas.addEventListener('touchend', onZoneUp);

        elTable.addEventListener('change', renderSpecs);
        elAngleSlider.addEventListener('input', (e) => { currentAngle = Number(e.target.value); renderAllGhost(); });
        elDirBtn.addEventListener('click', () => { cutDir *= -1; renderAllGhost(); });
        elCamHeight.addEventListener('change', (e) => { camHeight = e.target.value; render3DScene(); });
        elSpin.addEventListener('change', (e) => { activeSpin = e.target.value; renderAllGhost(); });
        elZoneScenario.addEventListener('change', (e) => { zoneScenario = e.target.value; renderZones(); if (zoneScenario !== 'custom') animateZoneShot(); });
        btnGood.addEventListener('click', () => { zoneMode = 'good'; renderZones(); animateZoneShot(); });
        btnMid.addEventListener('click', () => { zoneMode = 'mid'; renderZones(); animateZoneShot(); });
        btnBad.addEventListener('click', () => { zoneMode = 'bad'; renderZones(); animateZoneShot(); });
        elZoneSpeed.addEventListener('change', (e) => { zoneSpeed = e.target.value; renderZones(); animateZoneShot(); });
        if (elZoneTip) elZoneTip.addEventListener('change', (e) => { zoneTip = e.target.value; renderZones(); animateZoneShot(); });
        btnZonePlay.addEventListener('click', animateZoneShot);

        renderSpecs();
        renderAllGhost();
        renderZones();

        // Acceso directo desde la Rutina de 5 min (#tm-action=ghost3d)
        function handleDeepAction() {
            if ((window.location.hash || '').includes('tm-action=ghost3d')) {
                navBtn.click();
            }
        }
        handleDeepAction();
        window.addEventListener('hashchange', handleDeepAction);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mount);
    } else {
        mount();
    }
})();
