/* ==========================================
   TIRO MAESTRO - MODO REALISMO: HERRAMIENTAS (BANDAS)
   Escala Real (7/8/9ft), Bola Fantasma (Fracciones + Squirt/Throw) y Shape Zones.
   ========================================== */

(function () {
    const TABLE_SPECS = {
        '9ft': { name: 'Mesa 9 pies (Oficial WPA)', playArea: '254 x 127 cm', diamond: '28.5 cm (31.75 cm en 8 div.)', pocket: '11.4 cm (4.5")' },
        '8ft': { name: 'Mesa 8 pies (Estándar)', playArea: '224 x 112 cm', diamond: '25.4 cm', pocket: '11.4 cm (4.5")' },
        '7ft': { name: 'Mesa 7 pies (Bar Box)', playArea: '198 x 99 cm', diamond: '22.2 cm', pocket: '11.8 cm (4.65")' }
    };

    const FRACTIONS = [
        { id: '1', label: 'Bola Llena (1/1)', angle: 0, offsetPct: 0, desc: 'Contacto recto central. 0° de corte.' },
        { id: '3/4', label: '3/4 de Bola', angle: 14.5, offsetPct: 25, desc: 'Corte fino (~14.5°). Apunta al borde interno.' },
        { id: '1/2', label: '1/2 Bola', angle: 30, offsetPct: 50, desc: 'Referencia clásica (30°). El centro apunta al borde de la objetivo.' },
        { id: '1/4', label: '1/4 de Bola', angle: 48.6, offsetPct: 75, desc: 'Corte pronunciado (~48.6°). Controla velocidad para reducir throw.' },
        { id: '1/8', label: '1/8 de Bola (Fino)', angle: 61, offsetPct: 87.5, desc: 'Corte muy fino (~61°). Requiere puntería exacta de bola fantasma.' }
    ];

    function mount() {
        const nav = document.querySelector('.main-system-nav');
        if (!nav || document.getElementById('app4-wrapper')) return;

        // 1. Agregar botón en la barra superior de Bandas
        const navBtn = document.createElement('button');
        navBtn.type = 'button';
        navBtn.textContent = '🎯 Guía Pro (Escala & Bola Fantasma)';
        navBtn.addEventListener('click', (e) => {
            if (typeof window.switchMainApp === 'function') {
                window.switchMainApp(e, 'app4');
            }
        });
        nav.appendChild(navBtn);

        // 2. Crear contenedor #app4-wrapper
        const wrapper = document.createElement('div');
        wrapper.id = 'app4-wrapper';
        wrapper.className = 'app-container';
        wrapper.style.cssText = 'flex-direction:column; align-items:center; width:100%; padding:16px; background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%); color:#f8fafc; box-sizing:border-box;';

        wrapper.innerHTML = `
            <div style="width:100%; max-width:1100px; display:grid; grid-template-columns:repeat(auto-fit, minmax(300px, 1fr)); gap:16px;">

                <!-- 1. Escala Real y Regla 10 cm -->
                <div style="background:rgba(30,41,59,0.9); border:1px solid #334155; border-radius:14px; padding:18px;">
                    <h2 style="margin:0 0 10px; font-size:18px; color:#facc15;">📏 Escala Real de Mesa</h2>
                    <label style="display:block; font-size:12px; color:#94a3b8; margin-bottom:6px; font-weight:700;">SELECCIONA TU MESA:</label>
                    <select id="tm-br-table" style="width:100%; padding:10px; border-radius:8px; background:#0f172a; color:#fff; border:1px solid #475569; font-weight:700; margin-bottom:12px;">
                        <option value="9ft">Mesa 9 pies (Torneo WPA)</option>
                        <option value="8ft">Mesa 8 pies (Estándar)</option>
                        <option value="7ft">Mesa 7 pies (Bar Box)</option>
                    </select>
                    <div id="tm-br-specs" style="font-size:13px; line-height:1.7; background:#0f172a; padding:12px; border-radius:10px; border:1px solid #334155; margin-bottom:12px;"></div>
                    <div style="background:#ffffff; color:#0f172a; padding:12px; border-radius:10px; text-align:center;">
                        <p style="margin:0 0 6px; font-size:11px; font-weight:800; text-transform:uppercase;">Regla de Verificación de Impresión (10 cm / 100 mm)</p>
                        <div style="width:10cm; max-width:100%; height:18px; margin:0 auto; border:2px solid #0f172a; background:repeating-linear-gradient(90deg,#0f172a 0,#0f172a 1px,transparent 1px,transparent 1cm); position:relative;"></div>
                        <p style="margin:6px 0 0; font-size:10px; color:#475569;">Al imprimir tus plantillas al 100%, esta barra debe medir exactamente 10 cm.</p>
                    </div>
                </div>

                <!-- 2. Simulador de Bola Fantasma + Squirt/Throw -->
                <div style="background:rgba(30,41,59,0.9); border:1px solid #334155; border-radius:14px; padding:18px;">
                    <h2 style="margin:0 0 10px; font-size:18px; color:#38bdf8;">👻 Bola Fantasma y Fracciones</h2>
                    <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px;" id="tm-br-fracs"></div>
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:10px; font-size:12px;">
                        <span>Efecto lateral (Squirt/Throw):</span>
                        <select id="tm-br-spin" style="padding:6px 8px; border-radius:6px; background:#0f172a; color:#fff; border:1px solid #475569;">
                            <option value="none">Sin efecto (Centro)</option>
                            <option value="outside">Outside English (Reduce Throw)</option>
                            <option value="inside">Inside English (Aumenta Throw)</option>
                        </select>
                    </div>
                    <div style="background:#0b6623; border:4px solid #4a2e15; border-radius:12px; padding:10px; text-align:center;">
                        <svg id="tm-br-ghost-svg" viewBox="0 0 320 180" style="width:100%; max-width:320px; height:auto; display:block; margin:0 auto;"></svg>
                    </div>
                    <p id="tm-br-ghost-info" style="margin:10px 0 0; font-size:12px; color:#cbd5e1; line-height:1.45;"></p>
                </div>

                <!-- 3. Zonas de Posición Reales (Shape Zones) -->
                <div style="background:rgba(30,41,59,0.9); border:1px solid #334155; border-radius:14px; padding:18px;">
                    <h2 style="margin:0 0 10px; font-size:18px; color:#34d399;">🎯 Zonas de Posición (Shape Zones)</h2>
                    <div style="display:flex; gap:8px; margin-bottom:10px;">
                        <button type="button" id="tm-br-side-good" style="flex:1; padding:8px; border-radius:8px; border:1px solid #10b981; background:#065f46; color:#fff; font-weight:700; cursor:pointer; font-size:12px;">Lado Natural (Ideal)</button>
                        <button type="button" id="tm-br-side-bad" style="flex:1; padding:8px; border-radius:8px; border:1px solid #475569; background:#0f172a; color:#cbd5e1; font-weight:700; cursor:pointer; font-size:12px;">Lado Incorrecto</button>
                    </div>
                    <div style="background:#0b6623; border:4px solid #4a2e15; border-radius:12px; padding:10px;">
                        <svg id="tm-br-zone-svg" viewBox="0 0 320 170" style="width:100%; height:auto; display:block;"></svg>
                    </div>
                    <p id="tm-br-zone-info" style="margin:10px 0 0; font-size:12px; color:#cbd5e1; line-height:1.45;"></p>
                </div>

            </div>
        `;

        document.body.appendChild(wrapper);

        let activeFrac = FRACTIONS[2]; // 1/2 bola por defecto
        let activeSpin = 'none';
        let zoneMode = 'good';

        const elTable = document.getElementById('tm-br-table');
        const elSpecs = document.getElementById('tm-br-specs');
        const elFracs = document.getElementById('tm-br-fracs');
        const elSpin = document.getElementById('tm-br-spin');
        const elGhostSvg = document.getElementById('tm-br-ghost-svg');
        const elGhostInfo = document.getElementById('tm-br-ghost-info');
        const elZoneSvg = document.getElementById('tm-br-zone-svg');
        const elZoneInfo = document.getElementById('tm-br-zone-info');
        const btnGood = document.getElementById('tm-br-side-good');
        const btnBad = document.getElementById('tm-br-side-bad');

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

        function renderGhost() {
            elFracs.innerHTML = '';
            FRACTIONS.forEach((f) => {
                const b = document.createElement('button');
                b.type = 'button';
                b.textContent = f.id;
                const active = f.id === activeFrac.id;
                b.style.cssText = `padding:6px 10px; border-radius:6px; border:1px solid ${active ? '#38bdf8' : '#475569'}; background:${active ? '#0284c7' : '#0f172a'}; color:#fff; font-weight:700; cursor:pointer; font-size:12px;`;
                b.addEventListener('click', () => { activeFrac = f; renderGhost(); });
                elFracs.appendChild(b);
            });

            const R = 24;
            const obX = 185, obY = 62;
            const rad = (activeFrac.angle * Math.PI) / 180;
            // Bola fantasma tocando la objetivo desde abajo-izquierda
            const gbX = obX - Math.sin(rad) * (2 * R);
            const gbY = obY + Math.cos(rad) * (2 * R);
            const spinShift = activeSpin === 'outside' ? -5 : (activeSpin === 'inside' ? 6 : 0);

            elGhostSvg.innerHTML = `
                <line x1="160" y1="165" x2="${gbX + spinShift}" y2="${gbY}" stroke="#facc15" stroke-width="2" stroke-dasharray="5,4"/>
                <line x1="${obX}" y1="${obY}" x2="${obX + Math.sin(rad) * 85}" y2="${obY - Math.cos(rad) * 55}" stroke="#34d399" stroke-width="2.5"/>
                <circle cx="${obX}" cy="${obY}" r="${R}" fill="#ef4444" stroke="#fff" stroke-width="2"/>
                <text x="${obX}" y="${obY + 4}" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">OBJ</text>
                <circle cx="${gbX}" cy="${gbY}" r="${R}" fill="rgba(255,255,255,0.22)" stroke="#f8fafc" stroke-width="2" stroke-dasharray="4,3"/>
                <circle cx="${gbX + spinShift}" cy="${gbY}" r="3.5" fill="#facc15"/>
                <circle cx="160" cy="160" r="14" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/>
            `;

            const spinText = activeSpin === 'outside'
                ? 'Con Outside English se reduce el arrastre (throw), pero compensa ligeramente la deflexión (squirt).'
                : (activeSpin === 'inside'
                    ? 'Con Inside English aumenta el arrastre (throw): apunta un poco más fino para no fallar por el lado grueso.'
                    : 'Sin efecto lateral: máxima precisión geométrica. Ideal para dominar la fracción pura.');

            elGhostInfo.innerHTML = `<strong>${activeFrac.label} (${activeFrac.angle}°):</strong> ${activeFrac.desc} ${spinText}`;
        }

        function renderZones() {
            const isGood = zoneMode === 'good';
            btnGood.style.background = isGood ? '#065f46' : '#0f172a';
            btnGood.style.borderColor = isGood ? '#10b981' : '#475569';
            btnBad.style.background = !isGood ? '#7f1d1d' : '#0f172a';
            btnBad.style.borderColor = !isGood ? '#ef4444' : '#475569';

            elZoneSvg.innerHTML = isGood
                ? `
                    <ellipse cx="165" cy="95" rx="70" ry="34" fill="rgba(239,68,68,0.22)" stroke="#ef4444" stroke-dasharray="4,3"/>
                    <ellipse cx="155" cy="92" rx="48" ry="24" fill="rgba(250,204,21,0.28)" stroke="#facc15"/>
                    <ellipse cx="145" cy="90" rx="26" ry="14" fill="rgba(16,185,129,0.45)" stroke="#34d399" stroke-width="2"/>
                    <circle cx="260" cy="45" r="11" fill="#eab308" stroke="#fff" stroke-width="1.5"/>
                    <line x1="145" y1="90" x2="260" y2="45" stroke="#ffffff" stroke-dasharray="4,4" opacity="0.8"/>
                    <text x="145" y="93" text-anchor="middle" fill="#fff" font-size="9" font-weight="bold">IDEAL</text>
                    <text x="260" y="70" text-anchor="middle" fill="#fef08a" font-size="9">Siguiente bola</text>
                `
                : `
                    <ellipse cx="180" cy="115" rx="68" ry="30" fill="rgba(239,68,68,0.35)" stroke="#ef4444" stroke-width="2"/>
                    <ellipse cx="130" cy="70" rx="22" ry="12" fill="rgba(16,185,129,0.35)" stroke="#34d399" stroke-dasharray="3,3"/>
                    <circle cx="260" cy="45" r="11" fill="#eab308" stroke="#fff" stroke-width="1.5"/>
                    <line x1="180" y1="115" x2="260" y2="45" stroke="#fca5a5" stroke-dasharray="4,4"/>
                    <text x="180" y="118" text-anchor="middle" fill="#fff" font-size="9" font-weight="bold">COMPROMETIDA</text>
                    <text x="260" y="70" text-anchor="middle" fill="#fef08a" font-size="9">Ángulo forzado</text>
                `;

            elZoneInfo.textContent = isGood
                ? 'Zona Ideal (Verde): entras en ángulo natural hacia la siguiente bola, dándote margen de error amplio en velocidad y salida fácil.'
                : 'Lado Incorrecto (Rojo): quedas cruzado respecto a la siguiente jugada, obligando a usar exceso de efecto o velocidad forzada.';
        }

        elTable.addEventListener('change', renderSpecs);
        elSpin.addEventListener('change', (e) => { activeSpin = e.target.value; renderGhost(); });
        btnGood.addEventListener('click', () => { zoneMode = 'good'; renderZones(); });
        btnBad.addEventListener('click', () => { zoneMode = 'bad'; renderZones(); });

        renderSpecs();
        renderGhost();
        renderZones();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mount);
    } else {
        mount();
    }
})();
