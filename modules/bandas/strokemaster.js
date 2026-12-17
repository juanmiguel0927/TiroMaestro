        /* =========================================
           CÓDIGO APP 2: STROKEMASTER PRO
           ========================================= */
        window.switchAppTab = function(e, tab) {
            document.querySelectorAll('#app2-wrapper .workspace').forEach(el => el.classList.remove('active'));
            document.querySelectorAll('#app2-wrapper .tab-btn').forEach(el => el.classList.remove('active'));
            document.getElementById('ws-'+tab).classList.add('active');
            e.currentTarget.classList.add('active');
            if(tab === 'pack') updatePack();
            if(tab === 'mat') updateMat();
        }

        const themesPack = {
            blue: { s1: '#e0f7fa', s2: '#29b6f6', s3: '#0277bd' },
            green: { s1: '#f1f8e9', s2: '#66bb6a', s3: '#2e7d32' },
            dark: { s1: '#f8fafc', s2: '#475569', s3: '#0f172a' }
        };

        function getShadesFromHex(hex) {
            let rgb = hexToRgb(hex); 
            let r1 = Math.round(rgb[0] + (255 - rgb[0]) * 0.8);
            let g1 = Math.round(rgb[1] + (255 - rgb[1]) * 0.8);
            let b1 = Math.round(rgb[2] + (255 - rgb[2]) * 0.8);
            let r3 = Math.round(rgb[0] * 0.6);
            let g3 = Math.round(rgb[1] * 0.6);
            let b3 = Math.round(rgb[2] * 0.6);
            return { s1: `rgb(${r1},${g1},${b1})`, s2: hex, s3: `rgb(${r3},${g3},${b3})` };
        }

        function syncPackColor() {
            const select = document.getElementById('packThemeSelect').value;
            const picker = document.getElementById('packCustomColor');
            if (select === 'blue') picker.value = '#29b6f6';
            else if (select === 'green') picker.value = '#66bb6a';
            else if (select === 'dark') picker.value = '#475569';
            updatePack();
        }
        function setPackCustom() { document.getElementById('packThemeSelect').value = 'custom'; updatePack(); }

        function syncMatColor() {
            const select = document.getElementById('matThemeSelect').value;
            const picker = document.getElementById('matCustomColor');
            if (select === 'blue') picker.value = '#2563eb';
            else if (select === 'green') picker.value = '#065f46';
            else if (select === 'dark') picker.value = '#1e293b';
            updateMat();
        }
        function setMatCustom() { document.getElementById('matThemeSelect').value = 'custom'; updateMat(); }

        function getSightSVG(gradientId, holeDiameter) {
            let clockHtml = '';
            const radius = 26; const midRadius = 16; const innerRadius = 8;
            const holeRadius = holeDiameter / 2;

            for (let i = 1; i <= 12; i++) {
                const angle = (i * 30 - 90) * (Math.PI / 180);
                const x = radius * Math.cos(angle); const y = radius * Math.sin(angle);
                const dx = midRadius * Math.cos(angle); const dy = midRadius * Math.sin(angle);
                
                clockHtml += `<line x1="0" y1="0" x2="${x}" y2="${y}" stroke="black" stroke-width="0.08" opacity="0.4" fill="none"/>`;
                clockHtml += `<circle cx="${dx}" cy="${dy}" r="0.7" fill="black"/>`;
                clockHtml += `<circle cx="${x}" cy="${y}" r="2.8" fill="white" stroke="black" stroke-width="0.1" opacity="0.9"/>`;
                clockHtml += `<text x="${x}" y="${y}" font-family="Arial" font-size="1.8" fill="black" text-anchor="middle" dominant-baseline="central">${i}</text>`;
            }

            return `
                <g transform="translate(40, 40)">
                    <rect x="-4" y="-38" width="8" height="76" fill="#ccff00" fill-opacity="0.3" />
                    <circle cx="0" cy="0" r="36" fill="url(#${gradientId})" />
                    <rect x="-35" y="-35" width="70" height="70" class="hairline" fill="none" stroke="#000" stroke-width="0.3"/>
                    <g transform="translate(0, -35)" font-family="Arial" font-size="2" text-anchor="middle">
                        <line x1="-20" y1="0" x2="-20" y2="3" class="hairline" fill="none" stroke="#000" stroke-width="0.3"/> <text x="-20" y="6">20</text>
                        <line x1="-10" y1="0" x2="-10" y2="3" class="hairline" fill="none" stroke="#000" stroke-width="0.3"/> <text x="-10" y="6">10</text>
                        <line x1="0" y1="0" x2="0" y2="3" class="hairline" fill="none" stroke="#000" stroke-width="0.3"/> <text x="0" y="6">0</text>
                        <line x1="10" y1="0" x2="10" y2="3" class="hairline" fill="none" stroke="#000" stroke-width="0.3"/> <text x="10" y="6">10</text>
                        <line x1="20" y1="0" x2="20" y2="3" class="hairline" fill="none" stroke="#000" stroke-width="0.3"/> <text x="20" y="6">20</text>
                    </g>
                    <g>${clockHtml}</g>
                    <text x="-22" y="32" font-family="Arial" font-size="2.2" fill="#94a3b8" font-weight="bold" text-anchor="middle">PLACE</text>
                    <text x="22" y="32" font-family="Arial" font-size="2.2" fill="#94a3b8" font-weight="bold" text-anchor="middle">POINT</text>
                    <circle cx="0" cy="0" r="${holeRadius}" fill="none" stroke="#444" stroke-width="0.2" stroke-dasharray="2 1"/>
                </g>
                <path d="M 0,80 L 0,5 Q 0,0 5,0 L 75,0 Q 80,0 80,5 L 80,80 L 60,80 L 60,95 L 20,95 L 20,80 Z" class="cut-line" fill="none" stroke="#ff0000" stroke-width="0.8" stroke-dasharray="4 2" />
                <text x="40" y="91" text-anchor="middle" font-size="2.5" fill="red" font-family="Arial" font-weight="900">CORTAR</text>
            `;
        }

        function getBaseSVG(label) {
            return `
                <text x="40" y="-8" text-anchor="middle" font-family="Arial" font-size="3" fill="#64748b" font-weight="bold">BASE SOPORTE (${label})</text>
                <rect x="0" y="0" width="80" height="40" rx="3" class="cut-line" fill="none" stroke="#ff0000" stroke-width="0.8" stroke-dasharray="4 2"/>
                <rect x="20" y="18.5" width="40" height="3" class="cut-line" fill="none" stroke="red" stroke-width="0.8" stroke-dasharray="4 2"/> 
                <text x="12" y="25" font-family="Arial" font-size="3" font-weight="bold" fill="#cbd5e1" text-anchor="middle">PLACE</text>
                <text x="68" y="25" font-family="Arial" font-size="3" font-weight="bold" fill="#cbd5e1" text-anchor="middle">POINT</text>
                <circle cx="40" cy="20" r="5" fill="#2563eb"/><text x="40" y="21.5" text-anchor="middle" font-family="Arial" font-size="4" font-weight="bold" fill="white">${label}</text>
            `;
        }

        function updatePack() {
            const themeSelect = document.getElementById('packThemeSelect').value;
            const customHex = document.getElementById('packCustomColor').value;
            const mode = document.getElementById('packMode').value;
            const hole = parseFloat(document.getElementById('holeSize').value);
            
            let themeColors = (themeSelect !== 'custom' && themesPack[themeSelect]) 
                              ? themesPack[themeSelect] 
                              : getShadesFromHex(customHex);

            document.getElementById('stop1').style.stopColor = themeColors.s1;
            document.getElementById('stop2').style.stopColor = themeColors.s2;
            document.getElementById('stop3').style.stopColor = themeColors.s3;

            const content = getSightSVG('gradPack', hole); 
            document.getElementById('packSightS').innerHTML = content;
            document.getElementById('packSightM').innerHTML = content;
            document.getElementById('packSightL').innerHTML = content;
            document.getElementById('packBaseS').innerHTML = getBaseSVG('S');
            document.getElementById('packBaseM').innerHTML = getBaseSVG('M');
            document.getElementById('packBaseL').innerHTML = getBaseSVG('L');
            
            const yOffset = mode === 'carom' ? 37.8 : 40;
            ['packSightS', 'packSightM', 'packSightL'].forEach(id => {
                const wrapper = document.getElementById(id);
                const graphic = wrapper.querySelector('g'); 
                if(graphic) graphic.setAttribute('transform', `translate(40, ${yOffset})`);
            });
        }

        function updateMat() {
            const name = document.getElementById('customName').value;
            const themeSelect = document.getElementById('matThemeSelect').value;
            let matColor = document.getElementById('matCustomColor').value;
            
            if (themeSelect === 'blue') matColor = '#2563eb';
            else if (themeSelect === 'green') matColor = '#065f46';
            else if (themeSelect === 'dark') matColor = '#1e293b';

            document.getElementById('matLogoText').textContent = name.trim() === '' ? 'STROKEMASTER PRO' : name.toUpperCase();
            document.getElementById('matBg').setAttribute('fill', matColor);
            
            const gTicks = document.getElementById('matRulerTicks');
            let tHtml = '';
            for(let mm = 0; mm <= 400; mm+=10) {
                const y = 450 - mm; if(y < 50) break; 
                const len = (mm % 50 === 0) ? 6 : 3;
                tHtml += `<line x1="25" y1="${y}" x2="${25+len}" y2="${y}" stroke="white" stroke-width="0.5"/>`;
                tHtml += `<line x1="225" y1="${y}" x2="${225-len}" y2="${y}" stroke="white" stroke-width="0.5"/>`;
                if(mm % 50 === 0) {
                    tHtml += `<text x="22" y="${y+1.5}" font-family="Arial" font-size="4" fill="white" text-anchor="end" opacity="0.8">${mm}mm</text>`;
                    tHtml += `<text x="228" y="${y+1.5}" font-family="Arial" font-size="4" fill="white" text-anchor="start" opacity="0.8">${mm/10}cm</text>`;
                }
            }
            gTicks.innerHTML = tHtml;

            const gMarkers = document.getElementById('matMarkers');
            let mHtml = '';
            [['S', 450], ['M', 300], ['L', 150]].forEach(([label, y]) => {
                mHtml += `<g transform="translate(125, ${y})">
                    <rect x="-40" y="-20" width="80" height="40" fill="none" stroke="white" stroke-width="0.5" stroke-dasharray="2 2" rx="2" opacity="0.6"/>
                    <circle cx="0" cy="0" r="8" fill="white" stroke="#2563eb" stroke-width="2"/>
                    <text x="0" y="2.8" text-anchor="middle" font-family="Arial" font-weight="900" font-size="9" fill="#2563eb">${label}</text>
                </g>`;
            });
            gMarkers.innerHTML = mHtml;
        }

        function openTutorialModal() {
            document.getElementById('tutorial-modal').classList.add('active');
        }

        function closeTutorialModal() {
            document.getElementById('tutorial-modal').classList.remove('active');
        }

        async function downloadTutorialPDF() {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
            
            const m = 25.4; 
            const pageWidth = doc.internal.pageSize.getWidth();
            const w = pageWidth - (m * 2); 
            let y = m + 5;

            doc.setFont("helvetica", "bold");
            doc.setFontSize(22); 
            doc.setTextColor(30, 58, 138); 
            doc.text("ESPECIFICACIONES TÉCNICAS Y MONTAJE", pageWidth/2, y, {align: 'center'}); 
            y += 6;
            
            doc.setFontSize(10);
            doc.setTextColor(100, 116, 139); 
            doc.text("DOCUMENTO OFICIAL DE PRODUCCIÓN - FORMATO DIN A4 (210 x 297 mm)", pageWidth/2, y, {align: 'center'}); 
            y += 6;

            doc.setLineWidth(0.8); 
            doc.setDrawColor(37, 99, 235); 
            doc.line(m, y, pageWidth - m, y); 
            y += 12;

            const addH3 = (text) => {
                doc.setFont("helvetica", "bold"); doc.setFontSize(14); doc.setTextColor(37, 99, 235);
                doc.text(text, m, y); y += 6;
            };
            const addP = (text) => {
                doc.setFont("helvetica", "normal"); doc.setFontSize(11); doc.setTextColor(51, 65, 85);
                const lines = doc.splitTextToSize(text, w); 
                doc.text(lines, m, y); y += (lines.length * 5) + 2;
            };
            const addLi = (text) => {
                doc.setFont("helvetica", "normal"); doc.setFontSize(11); doc.setTextColor(51, 65, 85);
                const lines = doc.splitTextToSize("• " + text, w - 5);
                doc.text(lines, m + 5, y); y += (lines.length * 5) + 2;
            };

            addH3("1. Requisitos de Impresión y Hardware");
            addLi("Regla de Oro: La impresión debe realizarse estrictamente al 100% de escala (Tamaño Real). Desactive ajustes como \"Ajustar a página\" o \"Fit to printable area\".");
            addLi("Modo de Color: Se recomienda utilizar perfil CMYK (FOGRA39) para garantizar la exactitud de los colores en medios físicos.");
            addLi("Maquinaria de Corte: El archivo vectorial A4 está optimizado para corte por láser o plotter, usando las líneas rojas discontinuas como vectores guía de corte.");
            y += 4;

            addH3("2. Materiales: Plantillas (Fichas)");
            addP("Las fichas verticales requieren un material que no se combe. Recomendamos:");
            addLi("Acetato Rígido (Grosor 250 - 300 micras).");
            addLi("PETG Transparente (1mm) impreso en cama plana UV.");
            addP("Importante: El círculo central del objetivo debe quedar 100% transparente.");
            y += 4;

            addH3("3. Materiales: Tapete y Bases");
            addP("Tapete (60x25cm):");
            addLi("Ideal: Neopreno 3mm (tipo mousepad). Absorbe impactos.");
            addLi("Alternativa: Lona Vinílica 13oz mate.");
            addP("Bases (8x4cm): Cortar en Acrílico Negro o Blanco de 3mm para estabilizar la ficha.");
            y += 4;

            addH3("4. Ensamblaje y Tolerancias de Fabricación");
            addLi("Corte Central: Utilice un compás de corte o un bisturí de precisión tipo X-Acto. Un agujero irregular generará fricción no deseada en el taco de billar.");
            addLi("Ranura de la Base (Slot): El rectángulo interno de la base está marcado como guía. El operador debe ajustar el ancho del corte al grosor exacto del acetato o PETG utilizado (ej. 0.5mm, 1mm).");
            addLi("Limpieza: Lije suavemente los bordes del agujero central con lija de agua de grano fino para un deslizamiento fluido del taco.");
            y += 10;

            doc.setLineWidth(0.5);
            doc.setDrawColor(148, 163, 184); 
            doc.setLineDashPattern([2, 2], 0);
            doc.setFillColor(248, 250, 252);
            doc.roundedRect(m, y, w, 38, 3, 3, 'FD'); 
            doc.setLineDashPattern([], 0); 
            
            y += 10;
            doc.setFont("helvetica", "bold"); doc.setFontSize(12); doc.setTextColor(30, 41, 59);
            doc.text("CONTROL DE CALIDAD - VERIFICACIÓN DE ESCALA REAL", pageWidth/2, y, {align: 'center'}); y += 8;
            
            doc.setFontSize(10); doc.setTextColor(51, 65, 85);
            doc.text("DISTANCIA EXACTA: 50.0 mm / 5.0 cm", pageWidth/2, y, {align: 'center'}); y += 8;

            const centerX = pageWidth/2;
            doc.setLineWidth(1); doc.setDrawColor(0, 0, 0);
            doc.line(centerX - 25, y, centerX + 25, y); 
            doc.line(centerX - 25, y - 3, centerX - 25, y + 3); 
            doc.line(centerX + 25, y - 3, centerX + 25, y + 3); 

            doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(148, 163, 184);
            const pageHeight = doc.internal.pageSize.getHeight();
            doc.text(`DISEÑADO POR JUAN MIGUEL RIOS REDONDO © ${new Date().getFullYear()} - STROKEMASTER PRO`, pageWidth/2, pageHeight - 15, {align:'center'});

            doc.save("StrokeMaster_Pro_Guia_Tecnica.pdf");
        }

        function downloadPDF(elementId, filename) {
            const element = document.getElementById(elementId);
            const isMat = elementId === 'mat-sheet';
            const opt = {
                margin: 0, filename: filename,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 3, useCORS: true, scrollY: 0 },
                jsPDF: { unit: 'mm', format: isMat ? [250, 600] : 'a4', orientation: 'portrait', compress: true },
                pagebreak: { mode: 'avoid-all' }
            };
            html2pdf().set(opt).from(element).save();
        }

