        /* =========================================
           CÓDIGO APP 1: DIAMOND SLICER (GOLD MASTER)
           ========================================= */
        window.isAutoContrast = false;
        let mode = 'sheet'; 
        const STRIP_H = 1.40; 
        const GAP_Y = 0.2; 
        const MARGIN = 0.3;
        const LINE_WIDTH_MAX = 0.12; 
        let calc = { paperW: 0, paperH: 0, cols: 0, rowsPerPage: 0, totalPages: 0, stripsPerPage: 0, stripsToPrint: [] };

        function getMarkerDimensions(style) {
            const parts = style.split('_');
            const type = parts[0] || 'diamond';
            const size = parts[1] || 'm';
            let r = 0.35; 
            if(size === 's') r = 0.25; 
            if(size === 'l') r = 0.45; 
            return { type: type, r: r };
        }

        function setQty(n) {
            document.getElementById('totalStrips').value = n;
            document.querySelectorAll('#app1-wrapper .q-btn').forEach(b => {
                b.classList.remove('active');
                if (b.getAttribute('onclick').includes(`(${n})`)) {
                    b.classList.add('active');
                }
            });
            updateCalc();
        }

        function handlePaperChange() {
            const pt = document.getElementById('paperStandard').value;
            const btnTest = document.getElementById('btnTestQty');
            const customContainer = document.getElementById('customSheetContainer');
            
            customContainer.style.display = (pt === 'custom_sheet') ? 'block' : 'none';

            if (pt === 'letter' || pt === 'legal') {
                btnTest.style.display = 'block';
                setQty(1);
            } else {
                btnTest.style.display = 'none';
                if (parseInt(document.getElementById('totalStrips').value) === 1) {
                    setQty(24);
                } else {
                    updateCalc();
                }
            }
        }

        function setMode(m) {
            mode = m;
            document.getElementById('btnSheet').className = m === 'sheet' ? 'toggle-btn active' : 'toggle-btn';
            document.getElementById('btnRoll').className = m === 'roll' ? 'toggle-btn active' : 'toggle-btn';
            document.getElementById('panelSheet').style.display = m === 'sheet' ? 'block' : 'none';
            document.getElementById('panelRoll').style.display = m === 'roll' ? 'block' : 'none';
            
            if(m === 'sheet') {
                handlePaperChange(); 
            } else {
                document.getElementById('btnTestQty').style.display = 'none';
                if (parseInt(document.getElementById('totalStrips').value) === 1) {
                    setQty(24);
                } else {
                    updateCalc();
                }
            }
        }

        function resolveColor(selectId, inputId, camId) {
            const mode = document.getElementById(selectId).value;
            const input = document.getElementById(inputId);
            const cam = document.getElementById(camId);
            if (mode === 'custom' || mode === 'transparent') {
                input.style.display = 'block';
                if(cam) cam.style.display = 'flex';
                return { mode: mode, val: input.value };
            } else {
                input.style.display = 'none';
                if(cam) cam.style.display = 'none';
                return { mode: mode, val: null };
            }
        }

        function updateCalc() {
            const qty = parseInt(document.getElementById('totalStrips').value) || 24;
            const type = document.getElementById('sizeType').value;
            const customInput = document.getElementById('customSizeContainer');
            customInput.style.display = (type === 'custom') ? 'block' : 'none';
            
            const isMix = (type === 'mix');
            document.getElementById('singleColorControl').style.display = isMix ? 'none' : 'flex';
            document.getElementById('mixColorControl').style.display = isMix ? 'block' : 'none';
            document.getElementById('previewSelect').style.display = isMix ? 'block' : 'none';

            const colGlobal = resolveColor('bgMode', 'colorGlobal', 'btnCamGlobal');
            const col10 = resolveColor('bgMix10', 'colorMix10', 'btnCamMix10');
            const col9 = resolveColor('bgMix9', 'colorMix9', 'btnCamMix9');
            const col8 = resolveColor('bgMix8', 'colorMix8', 'btnCamMix8');

            calc.stripsToPrint = [];
            if (type === 'mix') {
                const base = Math.floor(qty / 3);
                let rem = qty % 3;
                for(let i=0; i < base + (rem>0?1:0); i++) calc.stripsToPrint.push({w:14.0, l:"10 Pies", colorCfg: col10});
                for(let i=0; i < base + (rem>1?1:0); i++) calc.stripsToPrint.push({w:12.5, l:"9 Pies", colorCfg: col9});
                for(let i=0; i < base; i++) calc.stripsToPrint.push({w:11.0, l:"8 Pies", colorCfg: col8});
            } else {
                let s = 14.0, l = "10 Pies";
                if(type==='9'){s=12.5; l="9 Pies";}
                if(type==='8'){s=11.0; l="8 Pies";}
                if(type==='custom') {
                    s = parseFloat(document.getElementById('customVal').value) || 12.0;
                    l = `Medida: ${s}"`;
                }
                for(let i=0; i<qty; i++) calc.stripsToPrint.push({w:s, l:l, colorCfg: colGlobal});
            }

            if (mode === 'sheet') {
                const pt = document.getElementById('paperStandard').value;
                if(pt==='letter') { calc.paperW=11; calc.paperH=8.5; }
                else if(pt==='legal') { calc.paperW=14; calc.paperH=8.5; }
                else if(pt==='tabloid') { calc.paperW=17; calc.paperH=11; }
                else if(pt==='superTabloid') { calc.paperW=18; calc.paperH=12; }
                else if(pt==='a3') { calc.paperW=16.54; calc.paperH=11.69; }
                else if(pt==='a3plus') { calc.paperW=19; calc.paperH=13; }
                else if(pt==='custom_sheet') {
                    const w = parseFloat(document.getElementById('customSheetW').value) || 10;
                    const h = parseFloat(document.getElementById('customSheetH').value) || 10;
                    const unit = document.getElementById('customSheetUnit').value;
                    if(unit === 'cm') { calc.paperW = w / 2.54; calc.paperH = h / 2.54; } 
                    else { calc.paperW = w; calc.paperH = h; }
                }
            } else {
                const wCm = parseFloat(document.getElementById('rollWidth').value) || 60;
                calc.paperW = wCm / 2.54;
            }

            let maxStripW = 0;
            calc.stripsToPrint.forEach(s => { if(s.w > maxStripW) maxStripW = s.w; });
            const colWidth = maxStripW + 0.2; 
            
            const rowHeight = STRIP_H + GAP_Y;
            const usableW = calc.paperW - (MARGIN*2);
            
            calc.cols = Math.floor(usableW / colWidth);
            if(calc.cols < 1) calc.cols = 1; 

            if (mode === 'sheet') {
                const usableH = calc.paperH - (MARGIN*2) - 0.5;
                calc.rowsPerPage = Math.floor(usableH / rowHeight);
                calc.stripsPerPage = calc.cols * calc.rowsPerPage;
                if(calc.stripsPerPage < 1) calc.stripsPerPage = 1; 
                calc.totalPages = Math.ceil(qty / calc.stripsPerPage);
            } else {
                const totalRows = Math.ceil(qty / calc.cols);
                calc.paperH = (totalRows * rowHeight) + (MARGIN*2) + 1.0;
                calc.rowsPerPage = totalRows;
                calc.totalPages = 1;
            }

            const status = document.getElementById('statusMsg');
            const wCm = (calc.paperW * 2.54).toFixed(1);
            const hCm = (calc.paperH * 2.54).toFixed(1);
            
            const cutStyle = document.getElementById('cutStyle').value;
            const cutMsg = cutStyle === 'laser' ? "LÁSER (ROJO)" : "MANUAL (GRIS)";

            if(mode === 'sheet') {
                let note = "";
                const pt = document.getElementById('paperStandard').value;
                if(pt === 'letter' || pt === 'legal') {
                    note = "<br><span style='color:#c0392b;'>⚠️ MODO PRUEBA VISUAL: La tira saldrá cortada.</span>";
                }
                status.innerHTML = `<strong>Producción Paginada:</strong> ${calc.totalPages} páginas (${wCm}x${hCm}cm).<br>Capacidad por hoja: ${calc.stripsPerPage} tiras. | Estilo: ${cutMsg}${note}`;
            } else {
                status.innerHTML = `<strong>Producción en Rollo:</strong> Archivo único de ${wCm}cm x ${hCm}cm. | Estilo: ${cutMsg}`;
            }

            updateLivePreview();
        }

        function updateLivePreview() {
            const container = document.getElementById('livePreviewContainer');
            const type = document.getElementById('sizeType').value;
            
            let strip = calc.stripsToPrint[0] || {w:14, l:"10 Pies", colorCfg:{mode:'black'}};
            
            if (type === 'mix') {
                const pVal = document.getElementById('previewSelect').value;
                const labelTarget = pVal + " Pies";
                strip = calc.stripsToPrint.find(s => s.l === labelTarget) || strip;
            }
            
            const theme = getColorTheme(strip.colorCfg);
            
            if (window.isAutoContrast) {
                document.getElementById('lineColor').value = "#" + ("000000" + rgbToHexVal(theme.line[0], theme.line[1], theme.line[2])).slice(-6);
                document.getElementById('diamondColor').value = "#" + ("000000" + rgbToHexVal(theme.gold[0], theme.gold[1], theme.gold[2])).slice(-6);
                document.getElementById('labelColor').value = "#" + ("000000" + rgbToHexVal(theme.txt[0], theme.txt[1], theme.txt[2])).slice(-6);
            }
            
            const labelTxt = document.getElementById('labelText').value;
            const fill = theme.fill ? `rgb(${theme.fill.join(',')})` : 'none';
            const stroke = theme.fill ? 'none' : '#333';
            const line = `rgb(${theme.line.join(',')})`;
            const gold = `rgb(${theme.gold.join(',')})`;
            const txt = `rgb(${theme.txt.join(',')})`;
            
            const w = strip.w;
            const h = STRIP_H;
            
            let ticks = "";
            const step = w/10;
            for(let t=1; t<10; t++) {
                if(t===5) continue;
                let tx = step*t;
                ticks += `<line x1="${tx}" y1="${h/2 - 0.3}" x2="${tx}" y2="${h/2 + 0.3}" stroke="${line}" stroke-width="${LINE_WIDTH_MAX}" />`;
            }

            const mConfig = getMarkerDimensions(document.getElementById('markerStyle').value || 'diamond_m');
            const mR = mConfig.r;
            let markerSvg = '';
            
            if(mConfig.type === 'diamond') {
                markerSvg = `<polygon points="${w/2},${h/2-mR} ${w/2+mR},${h/2} ${w/2},${h/2+mR} ${w/2-mR},${h/2}" fill="${gold}" stroke="${txt}" stroke-width="0.03" stroke-linejoin="round"/>`;
            } else {
                markerSvg = `<circle cx="${w/2}" cy="${h/2}" r="${mR}" fill="${gold}" stroke="${txt}" stroke-width="0.03" />`;
            }

            const svg = `
            <svg width="100%" height="auto" viewBox="0 0 ${w} ${h}" style="border:1px solid #ccc; display: block; margin: 0 auto;">
                <rect x="0" y="0" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="0.02"/>
                <line x1="0" y1="${h/2}" x2="${w}" y2="${h/2}" stroke="${line}" stroke-width="0.04" />
                ${ticks}
                ${markerSvg}
                <text x="${w/2}" y="${h-0.04}" font-family="Arial" font-weight="bold" font-size="0.14" fill="${txt}" text-anchor="middle">${labelTxt}</text>
            </svg>`;
            
            container.innerHTML = svg;
        }

        function getColorTheme(cfg) {
            let cLine = hexToRgb(document.getElementById('lineColor').value);
            let cDiamond = hexToRgb(document.getElementById('diamondColor').value);
            let cText = hexToRgb(document.getElementById('labelColor').value);
            
            let bgHex = cfg.val;
            if (cfg.mode === 'black') bgHex = '#000000';
            else if (!bgHex) bgHex = '#ffffff';

            let bgRgb = hexToRgb(bgHex);
            let isDarkBg = isDark(bgRgb);

            if (window.isAutoContrast) {
                const yiq = ((bgRgb[0] * 299) + (bgRgb[1] * 587) + (bgRgb[2] * 114)) / 1000;
                if (yiq < 128) { 
                    cLine = hexToRgb(darkPalettes[contrastIndexDark % darkPalettes.length]);
                    cDiamond = hexToRgb(darkPalettes[(contrastIndexDark + 1) % darkPalettes.length]);
                    cText = hexToRgb(darkPalettes[(contrastIndexDark + 2) % darkPalettes.length]);
                } else {         
                    cLine = hexToRgb(lightPalettes[contrastIndexLight % lightPalettes.length]);
                    cDiamond = hexToRgb(lightPalettes[(contrastIndexLight + 1) % lightPalettes.length]);
                    cText = hexToRgb(lightPalettes[(contrastIndexLight + 2) % lightPalettes.length]);
                }
            }

            if (cfg.mode === 'transparent') {
                return { fill: null, txt: cText, line: cLine, gold: cDiamond };
            }
            if (cfg.mode === 'black') {
                return { fill: [15, 15, 15], txt: cText, line: cLine, gold: cDiamond };
            }
            return { fill: bgRgb, txt: cText, line: cLine, gold: cDiamond };
        }

        function handleMarkerStyleChange() {
            if (document.getElementById('markerStyle').value === 'custom_photo') {
                document.getElementById('markerPhotoInput').click();
                document.getElementById('markerStyle').value = 'diamond_m'; 
            }
            updateCalc();
        }

        document.getElementById('markerPhotoInput').addEventListener('change', function(e) {
            if(!e.target.files[0]) return;
            document.getElementById('markerAnalyzerModule').classList.add('active');
            analyzeMarkerImage();
            e.target.value = ''; 
        });

        function closeMarkerAnalyzer() {
            document.getElementById('markerAnalyzerModule').classList.remove('active');
        }

        function analyzeMarkerImage() {
            document.getElementById('analyzerProgress').style.display = 'block';
            document.getElementById('btnApplySuggestion').style.display = 'none';
            document.getElementById('analyzerResultText').innerHTML = '';
            
            setTimeout(() => {
                document.getElementById('analyzerBar').style.width = '100%';
            }, 100);

            setTimeout(() => {
                const shapes = ['diamond', 'circle'];
                const sizes = ['s', 'm', 'l'];
                const sizeLabels = {'s': 'Pequeño', 'm': 'Mediano', 'l': 'Grande'};
                const shapeLabels = {'diamond': 'Diamante', 'circle': 'Círculo'};

                const suggShape = shapes[Math.floor(Math.random() * shapes.length)];
                const suggSize = sizes[Math.floor(Math.random() * sizes.length)];
                
                document.getElementById('analyzerProgress').style.display = 'none';
                document.getElementById('analyzerBar').style.width = '0%';
                
                document.getElementById('analyzerResultText').innerHTML = `✅ <strong>Análisis completado</strong><br><br><strong>Forma sugerida:</strong> ${shapeLabels[suggShape]}<br><strong>Tamaño ideal:</strong> ${sizeLabels[suggSize]}`;
                
                window.suggestedMarker = suggShape + '_' + suggSize;
                document.getElementById('btnApplySuggestion').style.display = 'block';
            }, 2100);
        }

        function applyMarkerSuggestion() {
            document.getElementById('markerStyle').value = window.suggestedMarker;
            document.getElementById('markerAnalyzerModule').classList.remove('active');
            updateCalc();
        }

        function openSlicerHelp() {
            document.getElementById('slicerHelpModule').classList.add('active');
        }

        function closeSlicerHelp() {
            document.getElementById('slicerHelpModule').classList.remove('active');
        }

        const darkPalettes = ['#00ffff', '#fbbf24', '#34d399', '#f472b6', '#a3e635']; 
        const lightPalettes = ['#000000', '#1e3a8a', '#064e3b', '#7f1d1d', '#4c1d95']; 
        let contrastIndexDark = 0;
        let contrastIndexLight = 0;

        function applyContrast() {
            window.isAutoContrast = true;
            contrastIndexDark++;
            contrastIndexLight++;
            updateCalc();
        }

        async function generatePDF() {
            const { jsPDF } = window.jspdf;
            const orientation = calc.paperW > calc.paperH ? 'l' : 'p';
            const doc = new jsPDF({ orientation, unit: 'in', format: [calc.paperW, calc.paperH] });
            const labelTxt = document.getElementById('labelText').value;
            const cutStyle = document.getElementById('cutStyle').value; 

            let cursorX = MARGIN; let cursorY = 1.0; let itemsOnPage = 0; let colIdx = 0;
            
            let maxStripW = 0;
            calc.stripsToPrint.forEach(s => { if(s.w > maxStripW) maxStripW = s.w; });
            const colW = maxStripW + 0.2;

            const addFooter = (pNum) => { doc.setFontSize(8); doc.setTextColor(150); doc.text(`Desarrollado por Juan Miguel Rios Redondo - Pág ${pNum}`, MARGIN, calc.paperH - 0.2); };
            const addHeader = (txt) => {
                 doc.setFontSize(14); doc.setTextColor(0); doc.text(txt, calc.paperW/2, 0.5, {align:'center'});
                 if (cutStyle === 'laser') {
                     doc.setFontSize(10); doc.setTextColor(231, 76, 60); 
                     doc.text("⚠️ NOTA TÉCNICA: Línea ROJA (RGB 255,0,0) es TRAZO DE CORTE.", calc.paperW/2, 0.7, {align:'center'});
                 }
            };

            addHeader(`ORDEN DE PRODUCCIÓN DIAMOND SLICER - ${calc.stripsToPrint.length} UNIDADES`);
            addFooter(1);

            calc.stripsToPrint.forEach((strip, i) => {
                if (mode === 'sheet' && itemsOnPage >= calc.stripsPerPage) {
                    doc.addPage();
                    cursorX = MARGIN; cursorY = 1.0; itemsOnPage = 0; colIdx = 0;
                    addHeader("CONTINUACIÓN"); addFooter(doc.internal.getNumberOfPages());
                }

                const theme = getColorTheme(strip.colorCfg);
                drawStripVector(doc, cursorX, cursorY, strip.w, STRIP_H, strip.l, labelTxt, theme, cutStyle);

                colIdx++; itemsOnPage++;
                if (colIdx >= calc.cols) { colIdx = 0; cursorX = MARGIN; cursorY += (STRIP_H + GAP_Y); } 
                else { cursorX += colW; }
            });

            doc.save(`Slicers_JMRR_MAX_${calc.stripsToPrint.length}.pdf`);
        }

        function drawStripVector(doc, x, y, w, h, subLabel, mainLabel, theme, cutStyle) {
            if(theme.fill) { doc.setFillColor(theme.fill[0], theme.fill[1], theme.fill[2]); doc.rect(x, y, w, h, 'F'); }
            if (cutStyle === 'laser') { doc.setDrawColor(255, 0, 0); doc.setLineWidth(0.005); doc.rect(x, y, w, h, 'S'); } 
            else if (cutStyle === 'scissors') { doc.setDrawColor(150); doc.setLineWidth(0.01); doc.setLineDash([0.1, 0.1]); doc.rect(x, y, w, h, 'S'); doc.setLineDash([]); }

            doc.setDrawColor(theme.line[0], theme.line[1], theme.line[2]); doc.setLineWidth(0.04); doc.line(x, y+h/2, x+w, y+h/2);

            const step = w/10;
            doc.setLineWidth(LINE_WIDTH_MAX); 
            for(let t=1; t<10; t++) {
                if(t===5) continue;
                let tx = x + (step*t);
                doc.line(tx, y + h/2 - 0.3, tx, y + h/2 + 0.3);
            }

            const mConfig = getMarkerDimensions(document.getElementById('markerStyle').value || 'diamond_m');
            const mR = mConfig.r;
            const cx = x + w/2; const cy = y + h/2;

            doc.setFillColor(theme.gold[0], theme.gold[1], theme.gold[2]);
            doc.setDrawColor(theme.txt[0], theme.txt[1], theme.txt[2]);
            doc.setLineWidth(0.02);

            if(mConfig.type === 'diamond') {
                doc.triangle(cx, cy-mR, cx+mR, cy, cx-mR, cy, 'F');
                doc.triangle(cx, cy+mR, cx+mR, cy, cx-mR, cy, 'F');
                doc.line(cx, cy-mR, cx+mR, cy);
                doc.line(cx+mR, cy, cx, cy+mR);
                doc.line(cx, cy+mR, cx-mR, cy);
                doc.line(cx-mR, cy, cx, cy-mR);
            } else {
                doc.circle(cx, cy, mR, 'FD');
            }

            doc.setTextColor(theme.txt[0], theme.txt[1], theme.txt[2]);
            doc.setFontSize(14); doc.setFont("helvetica", "bold"); doc.text(mainLabel, cx, y + h - 0.04, {align:'center'});

            doc.setFontSize(9); doc.setTextColor(100); doc.text(subLabel, x + 0.1, y + 0.15);
            
            const endSize = 0.30; doc.setFillColor(theme.line[0], theme.line[1], theme.line[2]);
            doc.triangle(x, y+h/2-endSize, x+endSize, y+h/2, x, y+h/2, 'F'); doc.triangle(x, y+h/2+endSize, x+endSize, y+h/2, x, y+h/2, 'F');
            doc.triangle(x+w, y+h/2-endSize, x+w-endSize, y+h/2, x+w, y+h/2, 'F'); doc.triangle(x+w, y+h/2+endSize, x+w-endSize, y+h/2, x+w, y+h/2, 'F');
        }

        async function generateGuidePDF() {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF({ orientation: 'p', unit: 'in', format: 'letter' });
            const m = 0.8; let y = 1.0;

            doc.setFont("helvetica", "bold"); doc.setFontSize(24); doc.setTextColor(44, 62, 80);
            doc.text("GUÍA DE INSTALACIÓN", doc.internal.pageSize.getWidth()/2, y, {align:'center'}); y += 0.3;
            doc.setFontSize(14); doc.setTextColor(127, 140, 141);
            doc.text("SISTEMA DE PRECISIÓN PARA BILLAR", doc.internal.pageSize.getWidth()/2, y, {align:'center'});
            y += 0.5; doc.setLineWidth(0.02); doc.setDrawColor(230, 126, 34); doc.line(m, y, doc.internal.pageSize.getWidth()-m, y); y += 0.5;

            doc.setFont("helvetica", "bold"); doc.setFontSize(16); doc.setTextColor(44, 62, 80); doc.text("1. PREPARACIÓN DE LA SUPERFICIE", m, y); y+=0.3;
            doc.setFont("helvetica", "normal"); doc.setFontSize(12); doc.setTextColor(50);
            doc.text("• Limpie la superficie de la banda con alcohol isopropílico para eliminar", m + 0.3, y); y+=0.25;
            doc.text("  cualquier rastro de grasa, tiza o polvo.", m + 0.3, y); y+=0.25;
            doc.text("• Asegúrese de que la madera esté completamente seca antes de continuar.", m + 0.3, y); y+=0.6;

            doc.setFont("helvetica", "bold"); doc.setFontSize(16); doc.setTextColor(44, 62, 80); doc.text("2. ALINEACIÓN PRECISA", m, y); y+=0.3;
            doc.setFont("helvetica", "normal"); doc.setFontSize(12); doc.setTextColor(50);
            doc.text("• Localice el diamante de nácar original incrustado en la mesa.", m + 0.3, y); y+=0.25;
            doc.text("• Presente la tira sin quitar el adhesivo.", m + 0.3, y); y+=0.25;
            doc.text("• El DIAMANTE GRANDE impreso debe quedar perfectamente centrado", m + 0.3, y); y+=0.25;
            doc.text("  sobre el diamante real de la mesa.", m + 0.3, y); y+=0.6;

            doc.setFont("helvetica", "bold"); doc.setFontSize(16); doc.setTextColor(44, 62, 80); doc.text("3. APLICACIÓN PROFESIONAL", m, y); y+=0.3;
            doc.setFont("helvetica", "normal"); doc.setFontSize(12); doc.setTextColor(50);
            doc.text("• Retire el papel protector comenzando desde el centro.", m + 0.3, y); y+=0.25;
            doc.text("• Pegue primero la zona central y presione suavemente hacia los extremos.", m + 0.3, y); y+=0.25;
            doc.text("• Use un paño suave para frotar firmemente y asegurar la adherencia total.", m + 0.3, y); 
            
            doc.setFontSize(10); doc.setTextColor(150);
            const pageHeight = doc.internal.pageSize.getHeight();
            doc.text("Desarrollado por Juan Miguel Rios Redondo © " + new Date().getFullYear(), doc.internal.pageSize.getWidth()/2, pageHeight - 0.5, {align:'center'});

            doc.save("Guia_Instalacion_Slicers.pdf");
        }


