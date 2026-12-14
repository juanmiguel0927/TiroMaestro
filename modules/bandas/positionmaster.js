        /* =========================================
           CÓDIGO APP 3: POSITION MASTER
           ========================================= */
        window.generarManualPDF = function() {
            const btn = document.querySelector('button[onclick="generarManualPDF()"]');
            const originalText = btn.innerHTML;
            btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin text-base"></i> Generando...';

            setTimeout(() => {
                const { jsPDF } = window.jspdf;
                const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "letter" });

                let y = 20;
                const margin = 20;
                const pageWidth = 215.9;
                const usableWidth = pageWidth - (margin * 2);
                const pageHeight = 279.4;

                function checkPageBreak(neededSpace) {
                    if (y + neededSpace > pageHeight - margin) {
                        doc.addPage();
                        y = margin;
                    }
                }

                function addH1(text) {
                    checkPageBreak(15);
                    doc.setFont("helvetica", "bold");
                    doc.setFontSize(16);
                    doc.setTextColor(15, 23, 42);
                    const lines = doc.splitTextToSize(text, usableWidth);
                    doc.text(lines, margin, y);
                    y += (lines.length * 7) + 2;
                }

                function addH2(text) {
                    checkPageBreak(12);
                    doc.setFont("helvetica", "bold");
                    doc.setFontSize(13);
                    doc.setTextColor(37, 99, 235);
                    const lines = doc.splitTextToSize(text, usableWidth);
                    doc.text(lines, margin, y);
                    y += (lines.length * 6) + 1;
                }

                function addP(text, isBold = false) {
                    doc.setFont("helvetica", isBold ? "bold" : "normal");
                    doc.setFontSize(11);
                    doc.setTextColor(51, 65, 85);
                    const lines = doc.splitTextToSize(text, usableWidth);
                    checkPageBreak(lines.length * 5);
                    doc.text(lines, margin, y);
                    y += (lines.length * 5) + 2;
                }

                function addBullet(text) {
                    doc.setFont("helvetica", "normal");
                    doc.setFontSize(11);
                    doc.setTextColor(51, 65, 85);
                    const lines = doc.splitTextToSize("• " + text, usableWidth - 5);
                    checkPageBreak(lines.length * 5);
                    doc.text(lines, margin + 5, y);
                    y += (lines.length * 5) + 2;
                }

                // --- PORTADA MANUAL ---
                doc.setFillColor(15, 23, 42);
                doc.rect(0, 0, pageWidth, pageHeight, 'F');
                doc.setDrawColor(16, 185, 129); // Emerald
                doc.setLineWidth(1.5);
                doc.rect(10, 10, pageWidth - 20, pageHeight - 20, 'S');

                doc.setFont("helvetica", "bold");
                doc.setFontSize(32);
                doc.setTextColor(250, 204, 21); // Yellow
                doc.text("POSITION MASTER", pageWidth/2, 90, { align: "center" });

                doc.setFontSize(14);
                doc.setTextColor(255, 255, 255);
                doc.text("MANUAL OPERATIVO Y GUÍA DE ENTRENAMIENTO", pageWidth/2, 105, { align: "center" });

                doc.setLineWidth(0.5);
                doc.setDrawColor(255,255,255);
                doc.line(pageWidth*0.15, 115, pageWidth*0.85, 115);

                doc.setFont("helvetica", "normal");
                doc.setFontSize(12);
                doc.setTextColor(148, 163, 184);
                doc.text("Documento Oficial para Instructores y Academias", pageWidth/2, 125, { align: "center" });

                let playerNameInput = document.getElementById('playerNamePM').value.trim();
                let playerNameVal = playerNameInput ? playerNameInput.toUpperCase() : "JUGADOR PRO";

                doc.text("LICENCIADO EXCLUSIVAMENTE PARA:", pageWidth/2, 170, { align: "center" });
                doc.setFont("helvetica", "bold");
                doc.setFontSize(22);
                doc.setTextColor(255,255,255);
                doc.text(playerNameVal, pageWidth/2, 180, { align: "center" });
                
                doc.setFont("helvetica", "normal");
                doc.setFontSize(10);
                doc.setTextColor(148, 163, 184);
                doc.text("DESARROLLADO POR: JUAN MIGUEL RIOS REDONDO", pageWidth/2, 260, { align: "center" });

                doc.addPage();
                y = margin;

                // --- CONTENIDO ---
                addH1("REGLA DE ORO: EL PELIGRO DEL 'SKID' Y LOS MATERIALES");
                addP("Antes de usar cualquier plantilla, es crucial entender la fricción. La bola de billar necesita agarrarse al paño para rotar. Si colocas un papel grueso o brillante debajo de ella, la bola patinará (skid), saltará y su física se alterará.");
                addBullet("Para Pistas, Dianas y Bola Fantasma (Láminas Opacas): Deben imprimirse obligatoriamente en Papel Sintético Mate (Polipropileno) o Papel Tyvek. Estos materiales son ultra delgados y mate. Opción casera: Papel Bond común.");
                addBullet("Para Láminas Foils, 30/90 y Guías de Sistema (Láminas Transparentes): Deben imprimirse obligatoriamente en Acetato Transparente. El objetivo aquí no es rodar sobre ellos grandes distancias, sino mirar el paño verde a través de las marcas.");
                y += 5;

                addH1("MÓDULOS DE FORMATO A3 (Plantillas Gigantes de Aterrizaje)");
                
                addH2("1. Pista de Golpeo Larga (Stroke Track System)");
                addP("Qué es: Una réplica de la famosa carretera de entrenamiento para calibrar el limaje recto.", true);
                addBullet("Impresión: Papel Tyvek/Sintético en Formato A3.");
                addBullet("Cómo armarlo: Recorta los tramos grises. Pega el 'Tramo Base' en la mesa con cinta en las esquinas. Pega los 'Tramos de Extensión' a continuación. La cuadrícula mantendrá 10 cm exactos entre marcas.");
                addBullet("El Ejercicio (Ejemplo de uso): Coloca la bola blanca en el círculo inferior. Golpea con centro continuo (Stun/Follow) logrando que ruede perfectamente sobre la línea blanca central de 12 mm a lo largo de 1 metro. Corrige codo caído o muñeca torcida.");
                y += 5;

                addH2("2. Dianas Centrales, de Banda y Zonas Rectangulares");
                addP("Qué son: Objetivos de aterrizaje para posicionamiento de bola blanca.", true);
                addBullet("Impresión: Papel Tyvek/Sintético en Formato A3.");
                addBullet("Cómo armarlo: Recorta las figuras y fíjalas al paño con cinta en las esquinas.");
                addBullet("El Ejercicio (Ejemplo de uso): Coloca la 'Diana de Banda' pegada a la goma de la banda corta. Ejecuta un Safety (tiro defensivo) a dos bandas. El reto es que la bola muera exactamente en el círculo amarillo central.");
                y += 5;

                addH1("MÓDULOS DE FORMATO A4 (Plantillas de Precisión Milimétrica)");

                addH2("3. Láminas de Golpeo (Stroke Foils Modulares)");
                addP("Qué es: Un escáner láser físico para la flecha del taco y aplicación de English.", true);
                addBullet("Impresión: ESTRICTAMENTE Acetato Transparente en Formato A4.");
                addBullet("Cómo armarlo: Recorta la lámina CUE y la lámina TARGET. Fíjalas al paño.");
                addBullet("El Ejercicio: Pon la lámina 'CUE' con la blanca. Pon 'TARGET' a 1 metro. Aplica 'Efecto 2 a la Derecha'. Gracias al acetato, verás los carriles punteados. Alinea el taco paralelo a esa guía. La flecha debe llegar a la lámina TARGET y aterrizar sobre la línea central.");
                y += 5;

                addH2("4. Calculadora de Bola Fantasma (Ghost Ball)");
                addP("Qué es: Simulador visual de cortes fundamentales (15°, 30°, 45°, 60°).", true);
                addBullet("Impresión: Papel Tyvek/Sintético o Bond en Formato A4.");
                addBullet("El Ejercicio: Pones la plantilla de 'Corte 45°'. Colocas la bola real sobre el círculo rojo. Ignora la bola roja. Golpea la blanca viajando ÚNICAMENTE sobre la gruesa línea central hasta tapar el círculo punteado de la 'Ghost Ball'.");
                y += 5;

                addH2("5. Referencia 30° / 90° Tangente");
                addP("Qué es: Predictor de la ruta de la bola blanca después del impacto.", true);
                addBullet("Impresión: ESTRICTAMENTE Acetato Transparente en Formato A4.");
                addBullet("El Ejercicio: Coloca el acetato bajo la bola objetivo, con la flecha azul a la tronera. Si tiras 'Stun', la blanca saldrá por la línea ROJA (90°). Si tiras 'Follow', la blanca tomará la ruta de la línea VERDE (30° Natural).");
                y += 5;

                addH2("6. Regla Calibradora de Deflexión (Punto de Pivote)");
                addP("Qué es: Herramienta para descubrir el puente ideal (BHE).", true);
                addBullet("Impresión: Papel normal (Bond) o Tyvek en Formato A4.");
                addBullet("El Ejercicio: Haz puente en '15 cm' y tira con efecto máximo derecho. Si falla a la izquierda, aleja el puente (ej. 20cm). Cuando la bola vaya recta a pesar del efecto extremo, encontraste tu Punto de Pivote matemático.");
                y += 10;

                // Footer Box
                doc.setFillColor(248, 250, 252);
                doc.setDrawColor(203, 213, 225);
                doc.setLineWidth(0.5);
                doc.roundedRect(margin, y, usableWidth, 25, 3, 3, 'FD');
                y += 8;
                doc.setFont("helvetica", "bold");
                doc.setFontSize(10);
                doc.setTextColor(220, 38, 38);
                doc.text("NOTA FINAL PARA EL INSTRUCTOR:", margin + 5, y);
                y += 6;
                doc.setFont("helvetica", "normal");
                doc.setTextColor(51, 65, 85);
                const nota = doc.splitTextToSize("Todas las plantillas están renderizadas matemáticamente (Bolas 57.2mm). Exija siempre a la litografía imprimir a ESCALA 100% (Tamaño Real) sin ajustar a la página. Puede usar el PDF de 'Test Calibración' para verificar la escala antes de imprimir.", usableWidth - 10);
                doc.text(nota, margin + 5, y);

                doc.save(`PositionMaster_MANUAL_USO_${playerNameVal.replace(/[^a-z0-9]/gi, '_')}.pdf`);

                btn.innerHTML = originalText;
            }, 500);
        };

        const previewsPM = {
            track: {
                title: '<i class="fa-solid fa-road mr-2 text-cyan-400"></i> Vista Previa: Stroke Track System',
                desc: 'Se generan 2 tramos por página A3. La línea central (12mm) replica el grosor de la flecha del taco. Módulos perfectamente simétricos para unirse sin dañar la proporción (10cm exactos entre bolas). <br><strong class="text-cyan-300 font-mono text-xs mt-1 block">MEDIDAS: 14 cm de ancho x 30 cm de largo (Por cada tramo)</strong>',
                color: 'border-cyan-500', titleColor: 'text-cyan-400',
                svg: `
                <svg viewBox="0 0 160 400" width="100%" style="max-width: 250px; max-height: 400px;" height="auto">
                    <rect x="40" y="200" width="80" height="180" fill="#334155" rx="2"/>
                    <!-- Línea de 12mm (escalada en preview a 12) -->
                    <line x1="80" y1="200" x2="80" y2="380" stroke="#ffffff" stroke-width="12"/>
                    <line x1="80" y1="200" x2="80" y2="380" stroke="#ef4444" stroke-width="1.5"/>
                    <circle cx="80" cy="350" r="16" fill="#ffffff" stroke="#e2e8f0" stroke-width="1"/>
                    <circle cx="80" cy="350" r="2" fill="#ef4444"/>
                    <circle cx="80" cy="290" r="16" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="4 4"/>
                    <circle cx="80" cy="230" r="16" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="4 4"/>
                    <text x="80" y="375" font-family="sans-serif" font-size="8" font-weight="bold" fill="#94a3b8" text-anchor="middle">TRAMO BASE</text>
                    <rect x="40" y="20" width="80" height="180" fill="#334155" rx="2"/>
                    <line x1="80" y1="20" x2="80" y2="200" stroke="#ffffff" stroke-width="12"/>
                    <line x1="80" y1="20" x2="80" y2="200" stroke="#ef4444" stroke-width="1.5"/>
                    <circle cx="80" cy="170" r="16" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="4 4"/>
                    <circle cx="80" cy="110" r="16" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="4 4"/>
                    <circle cx="80" cy="50" r="16" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="4 4"/>
                    <text x="80" y="195" font-family="sans-serif" font-size="8" font-weight="bold" fill="#94a3b8" text-anchor="middle">EXTENSION</text>
                    <rect x="30" y="195" width="30" height="10" fill="rgba(255,255,255,0.3)" transform="rotate(-15 45 200)"/>
                    <rect x="100" y="195" width="30" height="10" fill="rgba(255,255,255,0.3)" transform="rotate(15 115 200)"/>
                </svg>`
            },
            foil: {
                title: '<i class="fa-solid fa-ruler-combined mr-2 text-cyan-400"></i> Vista Previa: Stroke Foils',
                desc: 'Se generan 4 láminas por página A4 (2 de Arranque y 2 de Llegada). Línea central de 12mm de grosor real.',
                color: 'border-cyan-500', titleColor: 'text-cyan-400',
                svg: `
                <svg viewBox="0 0 240 300" width="100%" style="max-width: 400px; max-height: 400px;" height="auto">
                    <!-- FOIL 1: LINEA RECTA Y CUE -->
                    <rect x="20" y="50" width="70" height="230" fill="rgba(255,255,255,0.15)" stroke="#cbd5e1" stroke-dasharray="4 4" stroke-width="1" rx="4"/>
                    <line x1="55" y1="70" x2="55" y2="260" stroke="#bae6fd" stroke-width="12"/>
                    <line x1="55" y1="70" x2="55" y2="260" stroke="#0f172a" stroke-width="0.5"/>
                    <circle cx="55" cy="230" r="20" fill="none" stroke="#0f172a" stroke-width="1.5"/>
                    <text x="55" y="234" font-family="sans-serif" font-size="10" font-weight="bold" fill="#0f172a" text-anchor="middle">CUE</text>
                    
                    <!-- FOIL 2: TARGET ZONE (MODULAR) -->
                    <rect x="130" y="50" width="70" height="100" fill="rgba(255,255,255,0.15)" stroke="#cbd5e1" stroke-dasharray="4 4" stroke-width="1" rx="4"/>
                    <line x1="165" y1="130" x2="165" y2="70" stroke="#bae6fd" stroke-width="12"/>
                    <line x1="165" y1="130" x2="165" y2="70" stroke="#0f172a" stroke-width="0.5"/>
                    <circle cx="165" cy="100" r="20" fill="#ef4444" stroke="#0f172a" stroke-width="1.5"/>
                    <text x="165" y="104" font-family="sans-serif" font-size="8" font-weight="bold" fill="#ffffff" text-anchor="middle">TARGET</text>
                    
                    <!-- Linea visual conectora -->
                    <line x1="90" y1="200" x2="130" y2="150" stroke="#ef4444" stroke-width="2" stroke-dasharray="4 4" opacity="0.5"/>
                    <text x="110" y="190" font-family="sans-serif" font-size="8" fill="#ef4444" text-anchor="middle" transform="rotate(-50 110 190)">Distancia Variable</text>
                </svg>`
            },
            ref3090: {
                title: '<i class="fa-solid fa-compass mr-2 text-orange-400"></i> Vista Previa: Ref 30°/90°',
                desc: 'Plantilla en acetato para predecir la salida post-impacto. <br><strong class="text-orange-300 font-mono text-xs mt-1 block">MEDIDAS: 13 cm x 13 cm. Caben 2 por hoja A4.</strong>',
                color: 'border-orange-500', titleColor: 'text-orange-400',
                svg: `
                <svg viewBox="0 0 200 200" width="100%" style="max-width: 300px; max-height: 300px;" height="auto" class="bg-white rounded-lg p-2">
                    <rect x="10" y="10" width="180" height="180" fill="none" stroke="#cbd5e1" stroke-dasharray="4 4" rx="4"/>
                    <!-- Target Path -->
                    <line x1="100" y1="100" x2="100" y2="30" stroke="#3b82f6" stroke-width="4"/>
                    <text x="100" y="25" font-family="sans-serif" font-size="10" font-weight="bold" fill="#3b82f6" text-anchor="middle">A TRONERA</text>
                    <!-- 90 Tangent -->
                    <line x1="30" y1="100" x2="170" y2="100" stroke="#ef4444" stroke-width="3"/>
                    <text x="175" y="103" font-family="sans-serif" font-size="9" font-weight="bold" fill="#ef4444" text-anchor="start">TANGENTE 90°</text>
                    <text x="25" y="103" font-family="sans-serif" font-size="9" font-weight="bold" fill="#ef4444" text-anchor="end">TANGENTE 90°</text>
                    <!-- 30 Natural -->
                    <line x1="100" y1="100" x2="160.6" y2="65" stroke="#10b981" stroke-width="2"/>
                    <line x1="100" y1="100" x2="39.4" y2="65" stroke="#10b981" stroke-width="2"/>
                    <text x="165" y="60" font-family="sans-serif" font-size="8" font-weight="bold" fill="#10b981" text-anchor="start">30° NATURAL</text>
                    <text x="35" y="60" font-family="sans-serif" font-size="8" font-weight="bold" fill="#10b981" text-anchor="end">30° NATURAL</text>
                    
                    <circle cx="100" cy="100" r="30" fill="none" stroke="#1e293b" stroke-width="2"/>
                </svg>`
            },
            ghost: {
                title: '<i class="fa-solid fa-scissors mr-2 text-purple-400"></i> Vista Previa: Bola Fantasma Avanzada',
                desc: 'Calculadora dinámica. El PDF generará automáticamente los 4 cortes fundamentales marcados (15°, 30°, 45° y 60°). 2 calculadoras por hoja A4.',
                color: 'border-purple-500', titleColor: 'text-purple-400',
                svg: `
                <svg viewBox="0 0 200 200" width="100%" style="max-width: 350px; max-height: 350px;" height="auto" class="bg-white rounded-lg p-2">
                    <!-- Linea Punteria Central Gruesa -->
                    <line x1="100" y1="180" x2="100" y2="100" stroke="#bae6fd" stroke-width="12"/>
                    <line x1="100" y1="180" x2="100" y2="100" stroke="#1e293b" stroke-width="1.5"/>
                    
                    <!-- Linea de Centro a Centro -->
                    <line x1="100" y1="100" x2="130" y2="48" stroke="#1e293b" stroke-width="1" stroke-dasharray="2 2"/>
                    
                    <!-- Ghost Ball -->
                    <circle cx="100" cy="100" r="30" fill="none" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="4 4"/>
                    <circle cx="100" cy="100" r="1.5" fill="#1e293b" />
                    <text x="100" y="145" font-family="sans-serif" font-size="10" font-weight="bold" fill="#1e293b" text-anchor="middle">GHOST</text>
                    
                    <!-- Object Ball -->
                    <circle cx="130" cy="48" r="30" fill="#ef4444" stroke="#1e293b" stroke-width="1.5"/>
                    <text x="130" y="25" font-family="sans-serif" font-size="10" font-weight="bold" fill="#ef4444" text-anchor="middle">OBJ</text>
                    
                    <!-- Lineas Fraccionales Blancas -->
                    <line x1="130" y1="18" x2="130" y2="78" stroke="#ffffff" stroke-width="1.5"/>
                    <line x1="115" y1="22" x2="115" y2="74" stroke="#ffffff" stroke-width="0.8"/>
                    <line x1="145" y1="22" x2="145" y2="74" stroke="#ffffff" stroke-width="0.8"/>
                    
                    <text x="100" y="185" font-family="sans-serif" font-size="8" font-weight="bold" fill="#64748b" text-anchor="middle">CORTE 30° / IMPACTO MEDIO (1/2 BOLA)</text>
                </svg>`
            },
            pivot: {
                title: '<i class="fa-solid fa-ruler-horizontal mr-2 text-emerald-400"></i> Vista Previa: Regla de Deflexión',
                desc: 'Para encontrar tu Backhand English (BHE). Marcas milimétricas precisas para ubicar el puente.',
                color: 'border-emerald-500', titleColor: 'text-emerald-400',
                svg: `
                <svg viewBox="0 0 100 400" width="100%" style="max-width: 100px; max-height: 400px;" height="auto" class="bg-white rounded-lg p-2">
                    <rect x="20" y="10" width="60" height="380" fill="none" stroke="#cbd5e1" stroke-dasharray="4 4"/>
                    <line x1="50" y1="20" x2="50" y2="380" stroke="#1e293b" stroke-width="2"/>
                    <line x1="40" y1="80" x2="60" y2="80" stroke="#1e293b" stroke-width="2"/>
                    <text x="50" y="75" font-family="sans-serif" font-size="8" font-weight="bold" fill="#1e293b" text-anchor="middle">30 CM</text>
                    <line x1="40" y1="180" x2="60" y2="180" stroke="#1e293b" stroke-width="2"/>
                    <text x="50" y="175" font-family="sans-serif" font-size="8" font-weight="bold" fill="#1e293b" text-anchor="middle">20 CM</text>
                    <line x1="40" y1="280" x2="60" y2="280" stroke="#1e293b" stroke-width="2"/>
                    <text x="50" y="275" font-family="sans-serif" font-size="8" font-weight="bold" fill="#1e293b" text-anchor="middle">10 CM</text>
                    <circle cx="50" cy="360" r="15" fill="#ef4444"/>
                    <text x="50" y="363" font-family="sans-serif" font-size="8" font-weight="bold" fill="#ffffff" text-anchor="middle">BOLA</text>
                </svg>`
            },
            system: {
                title: '<i class="fa-solid fa-fan mr-2 text-pink-400"></i> Vista Previa: Guías de Sistema Diamante',
                desc: 'Abanico para visualizar ángulos de banda a banda (Corner 5, Mirror).',
                color: 'border-pink-500', titleColor: 'text-pink-400',
                svg: `
                <svg viewBox="0 0 200 120" width="100%" style="max-width: 300px; max-height: 180px;" height="auto" class="bg-white rounded-lg p-2">
                    <rect x="10" y="10" width="180" height="100" fill="none" stroke="#cbd5e1" stroke-dasharray="4 4"/>
                    <line x1="10" y1="100" x2="190" y2="100" stroke="#1e293b" stroke-width="4"/>
                    <text x="100" y="110" font-family="sans-serif" font-size="8" font-weight="bold" fill="#64748b" text-anchor="middle">BORDE DE LA BANDA</text>
                    <path d="M 100 100 L 100 20" stroke="#ec4899" stroke-width="2" fill="none"/>
                    <path d="M 100 100 L 140 20" stroke="#ec4899" stroke-width="1.5" fill="none" stroke-dasharray="2 2"/>
                    <path d="M 100 100 L 170 40" stroke="#ec4899" stroke-width="1.5" fill="none" stroke-dasharray="2 2"/>
                    <path d="M 100 100 L 60 20" stroke="#ec4899" stroke-width="1.5" fill="none" stroke-dasharray="2 2"/>
                    <path d="M 100 100 L 30 40" stroke="#ec4899" stroke-width="1.5" fill="none" stroke-dasharray="2 2"/>
                    <circle cx="100" cy="100" r="3" fill="#1e293b"/>
                </svg>`
            },
            center: {
                title: '<i class="fa-solid fa-bullseye mr-2 text-blue-400"></i> Vista Previa: Diana Central',
                desc: 'Debe imprimirse en PAPEL TYVEK MATE para que la bola ruede naturalmente sin deslizarse sobre ella.',
                color: 'border-blue-500', titleColor: 'text-blue-400',
                svg: `
                <svg viewBox="0 0 200 200" width="100%" style="max-width: 300px; max-height: 300px;" height="auto">
                    <circle cx="100" cy="100" r="95" fill="#ffffff" stroke="#1e293b" stroke-width="2"/>
                    <path d="M5,100 L195,100 M100,5 L100,195 M5,80 L195,80 M5,120 L195,120 M80,5 L80,195 M120,5 L120,195 M5,60 L195,60 M5,140 L195,140 M60,5 L60,195 M140,5 L140,195" stroke="#cbd5e1" stroke-width="0.5"/>
                    <circle cx="100" cy="100" r="70" fill="#3b82f6" stroke="#1e293b" stroke-width="2"/>
                    <circle cx="100" cy="100" r="45" fill="#ef4444" stroke="#1e293b" stroke-width="2"/>
                    <circle cx="100" cy="100" r="20" fill="#facc15" stroke="#1e293b" stroke-width="2"/>
                    <line x1="100" y1="5" x2="100" y2="195" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="4 4"/>
                    <line x1="5" y1="100" x2="195" y2="100" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="4 4"/>
                    <circle cx="100" cy="100" r="2" fill="#1e293b" />
                </svg>`
            },
            rail: {
                title: '<i class="fa-solid fa-arrows-left-right-to-line mr-2 text-red-400"></i> Vista Previa: Diana de Banda',
                desc: 'PAPEL TYVEK MATE REQUERIDO. El acetato haría que la bola patinara.',
                color: 'border-red-500', titleColor: 'text-red-400',
                svg: `
                <svg viewBox="0 0 200 110" width="100%" style="max-width: 300px; max-height: 200px;" height="auto">
                    <path d="M 5 100 A 95 95 0 0 1 195 100 Z" fill="#ffffff" stroke="#1e293b" stroke-width="2"/>
                    <path d="M5,100 L195,100 M100,5 L100,100 M5,80 L195,80 M80,5 L80,100 M120,5 L120,100 M5,60 L195,60 M60,5 L60,100 M140,5 L140,100" stroke="#cbd5e1" stroke-width="0.5"/>
                    <path d="M 30 100 A 70 70 0 0 1 170 100 Z" fill="#3b82f6" stroke="#1e293b" stroke-width="2"/>
                    <path d="M 55 100 A 45 45 0 0 1 145 100 Z" fill="#ef4444" stroke="#1e293b" stroke-width="2"/>
                    <path d="M 80 100 A 20 20 0 0 1 120 100 Z" fill="#facc15" stroke="#1e293b" stroke-width="2"/>
                    <line x1="2" y1="100" x2="198" y2="100" stroke="#1e293b" stroke-width="5"/>
                    <line x1="100" y1="5" x2="100" y2="100" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="4 4"/>
                    <circle cx="100" cy="100" r="3" fill="#1e293b" />
                </svg>`
            },
            rect: {
                title: '<i class="fa-regular fa-square mr-2 text-emerald-400"></i> Vista Previa: Zona Rectangular',
                desc: 'PAPEL TYVEK MATE REQUERIDO. Esta diana gigante causaría derrapes masivos si se imprime en plástico liso.',
                color: 'border-emerald-500', titleColor: 'text-emerald-400',
                svg: `
                <svg viewBox="0 0 200 260" width="100%" style="max-width: 250px; max-height: 350px;" height="auto">
                    <rect x="5" y="5" width="190" height="250" rx="10" fill="#ffffff" stroke="#1e293b" stroke-width="2"/>
                    <path d="M5,130 L195,130 M100,5 L100,255 M5,90 L195,90 M5,170 L195,170 M60,5 L60,255 M140,5 L140,255" stroke="#cbd5e1" stroke-width="0.5"/>
                    <rect x="30" y="35" width="140" height="190" rx="10" fill="#3b82f6" stroke="#1e293b" stroke-width="2"/>
                    <rect x="55" y="65" width="90" height="130" rx="10" fill="#ef4444" stroke="#1e293b" stroke-width="2"/>
                    <circle cx="100" cy="130" r="20" fill="#facc15" stroke="#1e293b" stroke-width="2"/>
                    <line x1="100" y1="5" x2="100" y2="255" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="4 4"/>
                    <line x1="5" y1="130" x2="195" y2="130" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="4 4"/>
                    <circle cx="100" cy="130" r="2" fill="#1e293b" />
                </svg>`
            }
        };

        window.openPreviewPM = function(type) {
            document.getElementById('modalTitle').innerHTML = previewsPM[type].title;
            document.getElementById('modalTitle').className = `text-xl sm:text-2xl font-bold m-0 border-b border-solid border-slate-700 pb-2 pr-8 ${previewsPM[type].color}`;
            
            const modalDescElem = document.getElementById('modalDesc');
            if (modalDescElem) {
                modalDescElem.innerHTML = previewsPM[type].desc;
            }
            
            document.getElementById('modalSvgContainer').innerHTML = previewsPM[type].svg;
            document.getElementById('previewModal').classList.remove('hidden');
        };

        window.closePreviewPM = function() {
            document.getElementById('previewModal').classList.add('hidden');
        };

        window.generarTestCalibracion = function() {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
            
            doc.setFillColor(15, 23, 42); doc.rect(0, 0, 210, 30, 'F');
            doc.setFont("helvetica", "bold"); doc.setFontSize(14); doc.setTextColor(250, 204, 21);
            doc.text("POSITION MASTER - TEST DE IMPRESIÓN", 105, 18, { align: "center" });

            doc.setTextColor(15, 23, 42);
            doc.setFontSize(16);
            doc.text("HOJA DE CALIBRACIÓN DE ESCALA 1:1", 105, 50, { align: "center" });

            doc.setFont("helvetica", "normal");
            doc.setFontSize(12);
            doc.text("Instrucciones para la Litografía / Impresor:", 105, 65, { align: "center" });
            doc.setFontSize(10);
            doc.text("1. Imprima esta hoja en Papel Bond normal a ESCALA 100% (No ajustar a página).", 105, 72, { align: "center" });
            doc.text("2. Tome una regla física y mida el cuadrado negro de abajo.", 105, 78, { align: "center" });
            doc.text("3. Si el cuadrado no mide EXACTAMENTE 10.0 cm x 10.0 cm, hay un error en la configuración.", 105, 84, { align: "center" });

            // El cuadrado de 100x100mm
            doc.setLineWidth(0.5);
            doc.setDrawColor(0);
            doc.setFillColor(245, 245, 245);
            doc.rect(55, 110, 100, 100, 'FD');

            doc.setDrawColor(239, 68, 68);
            doc.setLineWidth(1);
            doc.line(55, 105, 155, 105);
            doc.line(55, 103, 55, 107);
            doc.line(155, 103, 155, 107);
            
            doc.line(45, 110, 45, 210);
            doc.line(43, 110, 47, 110);
            doc.line(43, 210, 47, 210);

            doc.setFont("helvetica", "bold");
            doc.setTextColor(239, 68, 68);
            doc.text("10 cm (100 mm)", 105, 102, { align: "center" });
            doc.text("10 cm", 40, 160, { angle: 90, align: "center" });

            doc.setTextColor(0);
            doc.text("ÁREA DE PRUEBA FÍSICA", 105, 160, { align: "center" });

            doc.save("Test_Calibracion_Impresion.pdf");
        };

        window.generarLibroCompleto = function(formato) {
            const doCenter = document.getElementById('chk_center').checked;
            const doRail = document.getElementById('chk_rail').checked;
            const doRect = document.getElementById('chk_rect').checked;
            const doTrack = document.getElementById('chk_track').checked;
            const doGhost = document.getElementById('chk_ghost').checked;
            const doFoil = document.getElementById('chk_foil').checked;
            const doRef = document.getElementById('chk_ref3090').checked;
            const doPivot = document.getElementById('chk_pivot').checked;
            const doSystem = document.getElementById('chk_system').checked;

            if (formato === 'a4' && !doGhost && !doFoil && !doRef && !doPivot && !doSystem) {
                alert("Selecciona al menos una herramienta de Formato A4 (Láminas, 30/90, Bola Fantasma, Regla o Guías).");
                return;
            }
            if (formato === 'a3' && !doCenter && !doRail && !doRect && !doTrack) {
                alert("Selecciona al menos una herramienta de Formato A3 (Pista o Dianas).");
                return;
            }

            const btnA4 = document.getElementById('btn-descargar-a4');
            const btnA3 = document.getElementById('btn-descargar-a3');
            const activeBtn = formato === 'a4' ? btnA4 : btnA3;
            const originalText = activeBtn.innerHTML;
            activeBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin text-lg"></i> Procesando...';
            
            setTimeout(() => {
                const { jsPDF } = window.jspdf;
                let playerNameInput = document.getElementById('playerNamePM').value.trim();
                let playerNameVal = playerNameInput ? playerNameInput.toUpperCase() : "JUGADOR PRO";
                
                const theme = document.querySelector('input[name="theme"]:checked').value;
                const isBw = (theme === 'bw');

                const isA3 = (formato === 'a3');
                const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: isA3 ? "a3" : "a4" });
                
                const pageWidth = isA3 ? 297 : 210;
                const pageHeight = isA3 ? 420 : 297;
                const centerX = pageWidth / 2; 
                const centerY = pageHeight / 2; 
                
                const maxRadius = 136.2;   
                let pageNum = 1;

                function addHeader(title, subtitle) {
                    doc.addPage(); pageNum++;
                    doc.setFillColor(15, 23, 42); doc.rect(0, 0, pageWidth, 30, 'F');
                    doc.setFont("helvetica", "bold"); doc.setFontSize(14); doc.setTextColor(250, 204, 21);
                    doc.text("POSITION MASTER", centerX, 15, { align: "center" });
                    doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(255, 255, 255);
                    doc.text("MANUAL TECNICO - PAGINA " + pageNum, centerX, 22, { align: "center" });
                    
                    doc.setTextColor(15, 23, 42); doc.setFont("helvetica", "bold"); doc.setFontSize(18);
                    doc.text(title, 20, 45);
                    doc.setFont("helvetica", "normal"); doc.setFontSize(11); doc.setTextColor(100, 116, 139);
                    doc.text(subtitle, 20, 52);
                    doc.setDrawColor(250, 204, 21); doc.setLineWidth(1); doc.line(20, 55, pageWidth - 20, 55);
                    doc.setTextColor(15, 23, 42);
                }

                function writeParagraphs(startY, textArray, fontSize = 11, isBold = false, color = [15, 23, 42]) {
                    doc.setFont("helvetica", isBold ? "bold" : "normal"); 
                    doc.setFontSize(fontSize);
                    doc.setTextColor(color[0], color[1], color[2]);
                    let y = startY;
                    textArray.forEach(line => {
                        let lines = doc.splitTextToSize(line, pageWidth - 40);
                        doc.text(lines, 20, y);
                        y += (lines.length * (fontSize * 0.45));
                    });
                    doc.setTextColor(15, 23, 42); 
                    return y + 4;
                }

                function drawTrackSection(doc, type, bw, brandName, posX) {
                    const trackWidth = 140; 
                    const trackHeight = 300; 
                    const trackX = posX - (trackWidth/2);
                    const trackY = 65; 
                    const r = 28.6; 

                    if (bw) doc.setFillColor(240, 240, 240);
                    else doc.setFillColor(60, 64, 67); 
                    
                    doc.setDrawColor(0); doc.setLineWidth(0.5);
                    doc.rect(trackX, trackY, trackWidth, trackHeight, 'FD');

                    // FLECHA DEL TACO REAL (12MM GROSOR)
                    doc.setDrawColor(255, 255, 255);
                    if (bw) doc.setDrawColor(150);
                    doc.setLineWidth(12);
                    doc.line(posX, trackY, posX, trackY + trackHeight);
                    
                    if (!bw) {
                        doc.setDrawColor(239, 68, 68);
                        doc.setLineWidth(0.8);
                        doc.line(posX, trackY, posX, trackY + trackHeight);
                    } else {
                        doc.setDrawColor(0);
                        doc.setLineWidth(0.5);
                        doc.line(posX, trackY, posX, trackY + trackHeight);
                    }

                    if(type === 'base') {
                        doc.setFillColor(255); doc.setDrawColor(0); doc.setLineWidth(0.5);
                        doc.circle(posX, trackY + 250, r, 'FD'); 
                        doc.setFillColor(239, 68, 68); doc.circle(posX, trackY + 250, 2.5, 'F'); 
                        
                        doc.setDrawColor(255); if(bw) doc.setDrawColor(0);
                        doc.setLineWidth(1.5); doc.setLineDashPattern([4, 4], 0);
                        
                        doc.circle(posX, trackY + 150, r, 'S'); 
                        doc.circle(posX, trackY + 50, r, 'S');  
                        doc.setLineDashPattern([], 0);

                        doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor(255); if(bw) doc.setTextColor(0);
                        doc.text(brandName, posX, trackY + 290, { align: "center" });

                        doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(150);
                        doc.text("↑ UNIR EXTENSIÓN AQUÍ ↑", posX, trackY - 5, { align: "center" });

                    } else if (type === 'ext') {
                        doc.setDrawColor(255); if(bw) doc.setDrawColor(0);
                        doc.setLineWidth(1.5); doc.setLineDashPattern([4, 4], 0);
                        
                        doc.circle(posX, trackY + 250, r, 'S'); 
                        doc.circle(posX, trackY + 150, r, 'S'); 
                        doc.circle(posX, trackY + 50, r, 'S');  
                        doc.setLineDashPattern([], 0);

                        doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(150);
                        doc.text("↓ ALINEAR CON EL TRAMO ANTERIOR AQUÍ ↓", posX, trackY + 305, { align: "center" });
                        doc.text("↑ UNIR SIGUIENTE EXTENSIÓN AQUÍ ↑", posX, trackY - 5, { align: "center" });
                    }
                }

                function drawGridOverlay(cx, cy, w, h) {
                    doc.setLineWidth(0.2); doc.setDrawColor(200, 200, 200);
                    let stepsX = Math.floor((w/2) / 10); let stepsY = Math.floor((h/2) / 10);
                    for(let i=1; i<=stepsX; i++) {
                        doc.line(cx + (i*10), cy - (h/2), cx + (i*10), cy + (h/2));
                        doc.line(cx - (i*10), cy - (h/2), cx - (i*10), cy + (h/2));
                    }
                    for(let i=1; i<=stepsY; i++) {
                        doc.line(cx - (w/2), cy + (i*10), cx + (w/2), cy + (i*10));
                        doc.line(cx - (w/2), cy - (i*10), cx + (w/2), cy - (i*10));
                    }
                }

                function drawStandardTarget(cx, cy, r, bw, useGrid) {
                    doc.setLineWidth(0.5); doc.setDrawColor(0);
                    doc.setFillColor(255); doc.circle(cx, cy, r, 'FD');
                    if(useGrid) drawGridOverlay(cx, cy, r*2, r*2);
                    
                    if (bw) doc.setFillColor(255); else doc.setFillColor(59, 130, 246); doc.circle(cx, cy, r * 0.73, 'FD');
                    if (bw) doc.setFillColor(255); else doc.setFillColor(239, 68, 68); doc.circle(cx, cy, r * 0.47, 'FD');
                    if (bw) doc.setFillColor(255); else doc.setFillColor(250, 204, 21); doc.circle(cx, cy, r * 0.21, 'FD');

                    doc.setDrawColor(0); doc.setLineDashPattern([2, 2], 0);
                    doc.line(cx, cy - r, cx, cy + r); doc.line(cx - r, cy, cx + r, cy);
                    doc.setLineDashPattern([], 0); doc.setFillColor(0); doc.circle(cx, cy, 1.5, 'F');
                    
                    doc.setFillColor(255); doc.rect(cx - 30, cy - r - 8, 60, 6, 'FD');
                    doc.setFontSize(6); doc.setFont("helvetica", "bold"); doc.setTextColor(0);
                    doc.text(playerNameVal, cx, cy - r - 4, { align: "center" });
                }

                function drawRailTarget(cx, cy, r, bw, useGrid) {
                    drawStandardTarget(cx, cy, r, bw, useGrid);
                    doc.setFillColor(255); doc.setDrawColor(255); doc.rect(cx - r - 2, cy, (r * 2) + 4, r + 2, 'F');
                    doc.setLineWidth(2.5); doc.setDrawColor(0); doc.line(cx - r, cy, cx + r, cy);
                }

                function drawRectangularZone(cx, cy, w, h, bw, useGrid) {
                    doc.setLineWidth(0.5); doc.setDrawColor(0); let rx = 10;
                    doc.setFillColor(255); doc.roundedRect(cx - w/2, cy - h/2, w, h, rx, rx, 'FD');
                    if(useGrid) drawGridOverlay(cx, cy, w, h);

                    if (bw) doc.setFillColor(255); else doc.setFillColor(59, 130, 246); doc.roundedRect(cx - (w*0.73)/2, cy - (h*0.73)/2, w*0.73, h*0.73, rx*0.73, rx*0.73, 'FD');
                    if (bw) doc.setFillColor(255); else doc.setFillColor(239, 68, 68); doc.roundedRect(cx - (w*0.47)/2, cy - (h*0.47)/2, w*0.47, h*0.47, rx*0.47, rx*0.47, 'FD');
                    if (bw) doc.setFillColor(255); else doc.setFillColor(250, 204, 21); doc.circle(cx, cy, (w*0.21)/2, 'FD'); 

                    doc.setDrawColor(0); doc.setLineDashPattern([2, 2], 0);
                    doc.line(cx, cy - h/2, cx, cy + h/2); doc.line(cx - w/2, cy, cx + w/2, cy);
                    doc.setLineDashPattern([], 0); doc.setFillColor(0); doc.circle(cx, cy, 1.5, 'F');
                    
                    doc.setFillColor(255); doc.rect(cx - 30, cy - h/2 - 8, 60, 6, 'FD');
                    doc.setFontSize(6); doc.setFont("helvetica", "bold"); doc.setTextColor(0);
                    doc.text(playerNameVal, cx, cy - h/2 - 4, { align: "center" });
                }

                function drawAdvancedGhostBall(cx, cy, bw, playerName, angleDeg) {
                    const boxW = 120; const boxH = 135;
                    const r = 28.6;
                    const rad = angleDeg * Math.PI / 180;
                    
                    doc.setLineWidth(0.5); doc.setDrawColor(100); doc.setLineDashPattern([4,4], 0);
                    doc.rect(cx - boxW/2, cy - boxH/2, boxW, boxH, 'S'); doc.setLineDashPattern([], 0);
                    
                    const ghostX = cx; const ghostY = cy + 30;
                    
                    // Cálculo matemático real del offset basado en el ángulo seleccionado
                    const objX = cx + 2 * r * Math.sin(rad); 
                    const objY = ghostY - 2 * r * Math.cos(rad);
                    
                    doc.setLineWidth(12);
                    if(bw) doc.setDrawColor(200); else doc.setDrawColor(180, 220, 255);
                    doc.line(ghostX, ghostY + 30, ghostX, ghostY); 
                    
                    doc.setLineWidth(0.5); doc.setDrawColor(0);
                    doc.line(ghostX, ghostY + 30, ghostX, ghostY);
                    
                    doc.setDrawColor(0); doc.setLineWidth(0.8); doc.setLineDashPattern([3,3], 0);
                    doc.circle(ghostX, ghostY, r, 'S'); doc.setLineDashPattern([], 0);
                    doc.setFillColor(0); doc.circle(ghostX, ghostY, 1, 'F');
                    doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.text("GHOST", ghostX, ghostY + r + 8, {align:"center"});
                    
                    if(bw) doc.setFillColor(240); else doc.setFillColor(239, 68, 68);
                    doc.circle(objX, objY, r, 'FD');
                    doc.setTextColor(bw ? 0 : 255); doc.text("OBJ", objX, objY - r - 4, {align:"center"});
                    
                    doc.setLineWidth(0.5); doc.setDrawColor(0); doc.setLineDashPattern([2,2], 0);
                    doc.line(ghostX, ghostY, objX, objY);
                    
                    doc.setLineDashPattern([], 0); doc.setLineWidth(0.3);
                    if(!bw) doc.setDrawColor(255,255,255); else doc.setDrawColor(100);
                    doc.line(objX, objY - r, objX, objY + r);
                    doc.line(objX - r/2, objY - Math.sqrt(r*r - (r/2)*(r/2)), objX - r/2, objY + Math.sqrt(r*r - (r/2)*(r/2)));
                    doc.line(objX + r/2, objY - Math.sqrt(r*r - (r/2)*(r/2)), objX + r/2, objY + Math.sqrt(r*r - (r/2)*(r/2)));
                    
                    let fractionText = "";
                    if(angleDeg === 15) fractionText = "CORTE 15° / IMPACTO LLENO (3/4 BOLA)";
                    else if(angleDeg === 30) fractionText = "CORTE 30° / IMPACTO MEDIO (1/2 BOLA)";
                    else if(angleDeg === 45) fractionText = "CORTE 45° / IMPACTO FINO (1/4 BOLA)";
                    else if(angleDeg === 60) fractionText = "CORTE 60° / IMPACTO MUY FINO (1/8 BOLA)";

                    doc.setTextColor(0); doc.setFontSize(7);
                    doc.text(fractionText, cx, cy - boxH/2 + 8, {align:"center"});
                    doc.text(playerName, cx, cy + boxH/2 - 4, {align:"center"});
                }

                function drawPivotRuler(cx, cy, bw, playerName) {
                    const boxW = 50; const boxH = 260;
                    
                    doc.setLineWidth(0.5); doc.setDrawColor(150); doc.setLineDashPattern([3,3], 0);
                    doc.rect(cx - boxW/2, cy - boxH/2, boxW, boxH, 'S');
                    doc.setLineDashPattern([], 0);

                    // Linea de flecha
                    doc.setLineWidth(12);
                    if(bw) doc.setDrawColor(230); else doc.setDrawColor(200, 240, 200);
                    doc.line(cx, cy - boxH/2 + 10, cx, cy + boxH/2 - 10);
                    doc.setLineWidth(1.5); doc.setDrawColor(0);
                    doc.line(cx, cy - boxH/2 + 10, cx, cy + boxH/2 - 10);

                    // Marcas mm y cm
                    doc.setDrawColor(0);
                    for(let i=100; i<=300; i+=10) {
                        let yTick = cy + boxH/2 - 20 - (i - 100); 
                        if(yTick < cy - boxH/2 + 20) break;
                        
                        doc.setLineWidth(0.5);
                        doc.line(cx - 10, yTick, cx + 10, yTick);
                        
                        if(i % 50 === 0) {
                            doc.setLineWidth(1);
                            doc.line(cx - 15, yTick, cx + 15, yTick);
                            doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(0);
                            doc.text((i/10) + " CM", cx - 18, yTick + 1, {align:"right"});
                        }
                    }

                    // Representación bola
                    doc.setFillColor(239, 68, 68); doc.circle(cx, cy + boxH/2 - 20, 15, 'F');
                    doc.setFontSize(7); doc.setTextColor(255); doc.text("BOLA", cx, cy + boxH/2 - 19, {align:"center"});
                    
                    doc.setFontSize(6); doc.setTextColor(100);
                    doc.text("PUNTO DE PIVOTE (BHE)", cx, cy - boxH/2 + 5, {align:"center"});
                    doc.text(playerName, cx, cy + boxH/2 - 5, {align:"center"});
                }

                function drawSystemGuides(cx, cy, bw, playerName) {
                    const boxW = 180; const boxH = 120;
                    
                    doc.setLineWidth(0.5); doc.setDrawColor(150); doc.setLineDashPattern([3,3], 0);
                    doc.rect(cx - boxW/2, cy - boxH/2, boxW, boxH, 'S');
                    doc.setLineDashPattern([], 0);

                    const originY = cy + boxH/2 - 15;
                    
                    // Borde Banda
                    doc.setLineWidth(4); doc.setDrawColor(0);
                    doc.line(cx - boxW/2 + 10, originY, cx + boxW/2 - 10, originY);
                    doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(150);
                    doc.text("BORDE DE LA BANDA (RAIL)", cx, originY + 6, {align:"center"});

                    // Centro Diamante
                    doc.setFillColor(0); doc.circle(cx, originY, 3, 'F');

                    doc.setLineWidth(2);
                    if(bw) doc.setDrawColor(100); else doc.setDrawColor(236, 72, 153);
                    
                    // Linea 0 (Recto)
                    doc.line(cx, originY, cx, originY - 90);
                    doc.setFontSize(7); doc.text("0 DIAMANTES", cx, originY - 95, {align:"center"});

                    // Diamantes 1, 2, 3... Usando arctan(x/4)
                    doc.setLineWidth(1.5); doc.setLineDashPattern([2,2], 0);
                    const angles = [14.03, 26.56, 36.87];
                    const labels = ["1 DIA", "2 DIA", "3 DIA"];

                    angles.forEach((ang, idx) => {
                        let rad = ang * Math.PI / 180;
                        let len = 90;
                        doc.line(cx, originY, cx + len*Math.sin(rad), originY - len*Math.cos(rad));
                        doc.line(cx, originY, cx - len*Math.sin(rad), originY - len*Math.cos(rad));
                        doc.text(labels[idx], cx + len*Math.sin(rad), originY - len*Math.cos(rad) - 3, {align:"center"});
                        doc.text(labels[idx], cx - len*Math.sin(rad), originY - len*Math.cos(rad) - 3, {align:"center"});
                    });
                    
                    doc.setLineDashPattern([], 0);
                    doc.setFontSize(6); doc.setTextColor(0);
                    doc.text(playerName, cx, cy - boxH/2 + 6, {align:"center"});
                }

                function drawRef3090Tool(cx, cy, bw, playerName) {
                    const r = 28.6;
                    const boxSize = 130;
                    
                    doc.setLineWidth(0.5); doc.setDrawColor(150); doc.setLineDashPattern([3,3], 0);
                    doc.rect(cx - boxSize/2, cy - boxSize/2, boxSize, boxSize, 'S');
                    doc.setLineDashPattern([], 0);
                    
                    doc.setLineWidth(0.8); doc.setDrawColor(0);
                    doc.circle(cx, cy, r, 'S');
                    
                    // Tronera Line
                    doc.setLineWidth(2);
                    if(!bw) doc.setDrawColor(59, 130, 246); else doc.setDrawColor(50);
                    doc.line(cx, cy, cx, cy - 55);
                    doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(bw ? 0 : 59, 130, 246);
                    doc.text("A TRONERA", cx, cy - 58, {align:"center"});
                    
                    // Tangent 90
                    doc.setLineWidth(1.5);
                    if(!bw) doc.setDrawColor(239, 68, 68); else doc.setDrawColor(100);
                    doc.line(cx - 55, cy, cx + 55, cy);
                    doc.setTextColor(bw ? 0 : 239, 68, 68);
                    doc.text("TANGENTE 90°", cx + 55, cy + 4, {align:"right"});
                    doc.text("TANGENTE 90°", cx - 55, cy + 4, {align:"left"});
                    
                    // 30 Natural
                    doc.setLineWidth(1);
                    if(!bw) doc.setDrawColor(34, 197, 94); else doc.setDrawColor(150);
                    doc.line(cx, cy, cx + 47.6, cy - 27.5);
                    doc.line(cx, cy, cx - 47.6, cy - 27.5);
                    doc.setTextColor(bw ? 0 : 34, 197, 94);
                    doc.text("30° NATURAL", cx + 48, cy - 30, {align:"left"});
                    doc.text("30° NATURAL", cx - 48, cy - 30, {align:"right"});
                    
                    doc.setTextColor(0); doc.setFontSize(6);
                    doc.text(playerName, cx, cy + boxSize/2 - 4, {align:"center"});
                }

                // PORTADA
                doc.setFillColor(15, 23, 42); doc.rect(0, 0, pageWidth, pageHeight, 'F');
                doc.setDrawColor(250, 204, 21); doc.setLineWidth(1.5); doc.rect(10, 10, pageWidth - 20, pageHeight - 20, 'S');
                
                const titleY = isA3 ? 130 : 90;
                doc.setFont("helvetica", "bold"); doc.setFontSize(32); doc.setTextColor(250, 204, 21);
                doc.text("POSITION MASTER", centerX, titleY, { align: "center" });
                doc.setFontSize(14); doc.setTextColor(255, 255, 255);
                doc.text("BILLIARDS TRAINING SUITE", centerX, titleY + 15, { align: "center" });
                doc.setDrawColor(255, 255, 255); doc.setLineWidth(0.5); doc.line(pageWidth * 0.2, titleY + 25, pageWidth * 0.8, titleY + 25);
                doc.setFontSize(11); doc.setTextColor(148, 163, 184);
                doc.text("MANUAL TECNICO Y PLANTILLAS DE ENTRENAMIENTO", centerX, titleY + 45, { align: "center" });
                doc.setFontSize(12); doc.setTextColor(100, 116, 139);
                doc.text("LICENCIADO EXCLUSIVAMENTE PARA:", centerX, titleY + 85, { align: "center" });
                doc.setFontSize(22); doc.setTextColor(255, 255, 255);
                doc.text(playerNameVal, centerX, titleY + 95, { align: "center" });

                const footerY = pageHeight - 20;
                doc.setFontSize(10); doc.setTextColor(100, 116, 139); doc.setFont("helvetica", "normal");
                doc.text("DESARROLLADO POR:", centerX, footerY - 10, { align: "center" });
                doc.setFont("helvetica", "bold"); doc.setTextColor(250, 204, 21);
                doc.text("JUAN MIGUEL RIOS REDONDO", centerX, footerY - 3, { align: "center" });

                doc.setFillColor(250, 204, 21); doc.rect(20, titleY + 140, pageWidth - 40, 30, 'F');
                doc.setFontSize(11); doc.setTextColor(15, 23, 42); doc.setFont("helvetica", "bold");
                doc.text("ATENCION: INSTRUCCION CRITICA DE IMPRESION", centerX, titleY + 150, { align: "center" });
                doc.setFont("helvetica", "normal"); doc.setFontSize(10);
                doc.text("Configura la impresora a ESCALA 100% o TAMANO REAL. Documento en Formato " + (isA3 ? "A3" : "A4") + ".", centerX, titleY + 158, { align: "center" });
                doc.setFont("helvetica", "bold");
                doc.text("Lee la Guia de Materiales en la pagina 2 para la diferencia de la fisica de deslizamiento.", centerX, titleY + 165, { align: "center" });

                // --- GENERACION ESPECIFICA POR FORMATO ---

                if (isA3) {
                    if(doTrack) {
                        addHeader("Modulo de Entrenamiento: Pista de Golpeo Larga (Track System)", "Alineacion de brazo y rectitud a larga distancia");
                        y = 65;
                        y = writeParagraphs(y, ["MEDIDAS: 14 cm de Ancho x 30 cm de Largo (Por cada tramo generado)."], 12, true, [14, 165, 233]);
                        y += 3;
                        y = writeParagraphs(y, ["MATERIAL DE IMPRESION RECOMENDADO: Papel Sintetico Mate (Polipropileno) o Tyvek."], 12, true, [239, 68, 68]);
                        y += 2;
                        y = writeParagraphs(y, [
                            "¿Por que? 1. Acabado Mate: Evita que las luces de la mesa te deslumbren al apuntar. 2. Indestructible: Resiste la friccion constante de tu mano de puente y el roce de la flecha del taco sin rasgarse. 3. Ultra-delgado: Evita que la bola salte al abandonar la pista."
                        ]);
                        y += 6;
                        y = writeParagraphs(y, ["Como ensamblar la Pista:"], 12, true);
                        y = writeParagraphs(y, [
                            "1. TRAMO BASE: Imprime la primera hoja. Contiene el circulo blanco solido donde siempre colocaras la Bola Blanca (Cue Ball).",
                            "2. TRAMOS DE EXTENSION: Imprime la segunda hoja tantas veces como largo necesites la pista. Al unirlas, los circulos mantendran una cuadricula matematica exacta de 10cm entre cada bola.",
                            "3. ENSAMBLE: Recorta los rectangulos grises. Alinealos en la mesa uniendo la linea central (grosor 12mm real) a la perfeccion, y unelos usando cinta adhesiva en los bordes horizontales."
                        ]);
                        
                        doc.addPage();
                        drawTrackSection(doc, 'base', isBw, playerNameVal, 297 * 0.25);
                        drawTrackSection(doc, 'base', isBw, playerNameVal, 297 * 0.75);
                        doc.addPage();
                        drawTrackSection(doc, 'ext', isBw, playerNameVal, 297 * 0.25);
                        drawTrackSection(doc, 'ext', isBw, playerNameVal, 297 * 0.75);
                    }

                    if(doCenter) {
                        addHeader("Modulo de Entrenamiento: Dianas Centrales", "Zonas de aterrizaje en mesa abierta");
                        y = 65;
                        y = writeParagraphs(y, ["MEDIDAS: 27.2 cm de Diametro Total (Punto central 1:1 Bola Real)."], 12, true, [59, 130, 246]);
                        y += 3;
                        y = writeParagraphs(y, ["Como usar las Dianas Centrales:"], 12, true);
                        y = writeParagraphs(y, [
                            "1. Recorta la figura circular guiandote por la linea exterior.",
                            "2. Coloca la diana plana sobre el paño de la mesa en el punto exacto deseado.",
                            "3. Ejecuta tu rutina. El objetivo es que la bola se DETENGA por completo tapando el punto amarillo central."
                        ]);
                        doc.addPage();
                        drawStandardTarget(centerX, centerY, maxRadius, isBw, document.getElementById('grid_center').checked);
                    }

                    if(doRail) {
                        addHeader("Modulo de Entrenamiento: Dianas de Banda", "Tiros defensivos, Safeties y juego perimetral");
                        y = 65;
                        y = writeParagraphs(y, ["MEDIDAS: 27.2 cm de Ancho x 13.6 cm de Alto."], 12, true, [239, 68, 68]);
                        y += 3;
                        y = writeParagraphs(y, ["Como usar las Dianas de Banda (Forma de 'D'):"], 12, true);
                        y = writeParagraphs(y, [
                            "1. Recorta los medios circulos gigantes.",
                            "2. Coloca la linea recta negra haciendo TOPE FISICO contra la goma de la banda.",
                            "3. El objetivo de un Safety es dejar la bola 'pegada' (frozen) a la banda, deteniendose en el semicirculo amarillo central."
                        ]);
                        doc.addPage();
                        let useGrid = document.getElementById('grid_rail').checked;
                        drawRailTarget(centerX, 150, maxRadius, isBw, useGrid);
                        drawRailTarget(centerX, 310, maxRadius, isBw, useGrid);
                    }

                    if(doRect) {
                        addHeader("Modulo de Entrenamiento: Zona Rectangular Pro", "Aterrizaje en areas para Tres Bandas");
                        y = 65;
                        y = writeParagraphs(y, ["MEDIDAS: 27.2 cm de Ancho x 35.4 cm de Largo."], 12, true, [34, 197, 94]);
                        y += 3;
                        y = writeParagraphs(y, ["Como usar la Zona Rectangular:"], 12, true);
                        y = writeParagraphs(y, [
                            "1. Recorta el rectangulo gigante. Establecera un area visible masiva en el paño.",
                            "2. En el billar a tres bandas, predecir el punto exacto despues de varios recorridos es imposible. Los profesionales apuntan a una 'Zona de la Mesa'. Si la bola cae aqui, tendras garantizado un tiro facil."
                        ]);
                        doc.addPage();
                        drawRectangularZone(centerX, centerY, 272.4, 354.1, isBw, document.getElementById('grid_rect').checked);
                    }
                } else {
                    // ---- FORMATO A4 ----
                    if(doFoil) {
                        addHeader("Modulo de Entrenamiento: Laminas de Golpeo (Stroke Foils)", "Alineacion de taco, mecanica de brazo y golpe recto");
                        y = 65;
                        y = writeParagraphs(y, ["OBLIGATORIO: IMPRIMIR EN ACETATO TRANSPARENTE"], 12, true, [239, 68, 68]);
                        y += 2;
                        y = writeParagraphs(y, ["Como usar el Set Modular de Laminas de Golpeo:"], 12, true);
                        y = writeParagraphs(y, [
                            "El sistema ha generado 4 laminas independientes en la siguiente pagina (A4) para simular cualquier distancia de tiro real en la mesa.",
                            "",
                            "TRUCO PROFESIONAL (Fijacion):",
                            "Fija las esquinas de la lamina al paño de la mesa usando pequeños trozos de cinta adhesiva transparente.",
                            "",
                            "LAMINA 1 - ZONA DE ARRANQUE (CUE):",
                            "Coloca la bola blanca aqui. Usa la linea horizontal externa y los rieles paralelos punteados para alinear tu taco de forma impecable al aplicar efectos.",
                            "",
                            "LAMINA 2 - ZONA DE LLEGADA (TARGET):",
                            "Ponla a la distancia que quieras. Al hacer tu tiro, la flecha debe viajar apuntando a la gruesa linea central de este segundo modulo (12mm de grosor, igual a tu flecha)."
                        ]);
                        
                        doc.addPage();
                        const boxWidth = 90; const boxHeight = 160; const r = 28.6; const shaftWidth = 12; 
                        const yBase = 80;

                        doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(150);
                        doc.text("CORTAR CADA LÁMINA POR LA LÍNEA PUNTEADA", centerX, 60, { align: "center" });

                        // CUE (Izq)
                        const xCue = 63 - boxWidth/2; const cxCue = 63; const cyCue = yBase + boxHeight - 40;
                        doc.setDrawColor(150); doc.setLineWidth(0.5); doc.setLineDashPattern([3, 3], 0); doc.rect(xCue, yBase, boxWidth, boxHeight, 'S'); doc.setLineDashPattern([], 0);
                        doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(150); doc.text("✂️ CUE", xCue + 2, yBase + 4);
                        if(isBw) { doc.setDrawColor(200); } else { doc.setDrawColor(180, 220, 255); }
                        doc.setLineWidth(shaftWidth); doc.line(cxCue, yBase + 10, cxCue, yBase + boxHeight - 10); 
                        doc.setDrawColor(0); doc.setLineWidth(0.5); doc.line(cxCue, yBase + 10, cxCue, yBase + boxHeight - 10);
                        doc.setDrawColor(0); doc.setLineWidth(0.5); doc.circle(cxCue, cyCue, r, 'S'); 
                        doc.setFontSize(10); doc.setFont("helvetica", "bold"); doc.text("CUE", cxCue, cyCue - r - 5, { align: "center" });
                        doc.setLineWidth(0.3); doc.setLineDashPattern([2, 2], 0); doc.line(cxCue - 12, cyCue, cxCue - 12, yBase + 10); doc.line(cxCue + 12, cyCue, cxCue + 12, yBase + 10);
                        doc.setLineDashPattern([], 0); doc.setLineWidth(0.8); doc.line(cxCue - r - 10, cyCue, cxCue + r + 10, cyCue);
                        doc.setFontSize(6); doc.setTextColor(0); doc.text(playerNameVal, cxCue, yBase + boxHeight - 3, { align: "center" });

                        // TARGET (Der)
                        const xObj = 147 - boxWidth/2; const cxObj = 147; const cyObj = yBase + 40;
                        doc.setDrawColor(150); doc.setLineWidth(0.5); doc.setLineDashPattern([3, 3], 0); doc.rect(xObj, yBase, boxWidth, boxHeight, 'S'); doc.setLineDashPattern([], 0);
                        doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(150); doc.text("✂️ TARGET", xObj + 2, yBase + 4);
                        if(isBw) { doc.setDrawColor(200); } else { doc.setDrawColor(180, 220, 255); }
                        doc.setLineWidth(shaftWidth); doc.line(cxObj, yBase + 10, cxObj, yBase + boxHeight - 10); 
                        doc.setDrawColor(0); doc.setLineWidth(0.5); doc.line(cxObj, yBase + 10, cxObj, yBase + boxHeight - 10);
                        if(isBw) { doc.setDrawColor(0); doc.setFillColor(240); } else { doc.setDrawColor(239, 68, 68); doc.setFillColor(239, 68, 68); }
                        doc.circle(cxObj, cyObj, r, 'FD'); 
                        doc.setTextColor(isBw ? 0 : 255); doc.setFontSize(10); doc.setFont("helvetica", "bold"); doc.text("TARGET", cxObj, cyObj + r + 5, { align: "center" });
                        doc.setDrawColor(0); doc.setLineWidth(0.3); doc.setLineDashPattern([2, 2], 0); doc.line(cxObj - 12, cyObj, cxObj - 12, yBase + boxHeight - 10); doc.line(cxObj + 12, cyObj, cxObj + 12, yBase + boxHeight - 10); doc.setLineDashPattern([], 0);
                        doc.setFontSize(6); doc.setTextColor(0); doc.text(playerNameVal, cxObj, yBase + boxHeight - 3, { align: "center" });
                    }

                    if(doRef) {
                        addHeader("Modulo de Entrenamiento: Referencia 30/90 Tangente", "La Fisica de Salida y Deflexion de la Blanca");
                        y = 65;
                        y = writeParagraphs(y, ["OBLIGATORIO: IMPRIMIR EN ACETATO TRANSPARENTE"], 12, true, [239, 68, 68]);
                        y += 2;
                        y = writeParagraphs(y, ["Como usar las Plantillas 30/90:"], 12, true);
                        y = writeParagraphs(y, [
                            "El sistema ha generado 2 laminas de 13x13cm en la siguiente pagina (A4).",
                            "1. Coloca la Bola Objetivo exactamente en el centro del circulo negro.",
                            "2. Gira el acetato para que la linea azul (A TRONERA) apunte directamente hacia el bolsillo deseado.",
                            "3. Acomoda la Bola Blanca para tu tiro.",
                            "",
                            "LECTURA FISICA DEL IMPACTO:",
                            "• TANGENTE 90° (Rojo): Si golpeas la blanca EXACTAMENTE en el centro (Stun Shot), la bola patinara y saldra forzosamente por esta linea roja horizontal tras el impacto.",
                            "• 30° NATURAL (Verde): Si juegas un tiro rodado (Follow) en un corte medio, la blanca hara una curva y buscara naturalmente viajar por los rieles verdes hacia adelante (Regla del signo de la paz)."
                        ]);
                        doc.addPage();
                        drawRef3090Tool(centerX, 80, isBw, playerNameVal);
                        drawRef3090Tool(centerX, 215, isBw, playerNameVal);
                    }

                    if(doGhost) {
                        addHeader("Modulo de Entrenamiento: Bola Fantasma Avanzada", "Calculadora visual de los 4 cortes clasicos");
                        y = 65;
                        y = writeParagraphs(y, ["MEDIDAS (Caja de Recorte): 12 cm de Ancho x 13.5 cm de Alto."], 12, true, [168, 85, 247]);
                        y += 3;
                        y = writeParagraphs(y, ["Como usar las Calculadoras de Bola Fantasma:"], 12, true);
                        y = writeParagraphs(y, [
                            "El sistema ha generado los 4 cortes clasicos en las paginas siguientes (15°, 30°, 45° y 60°).",
                            "1. Corta por las lineas punteadas grises.",
                            "2. Coloca la bola REAL sobre el circulo ROJO (OBJ).",
                            "",
                            "MECANICA VISUAL AVANZADA:",
                            "• La Linea de Centros: Mira la linea punteada que une el centro imaginario (Ghost) con el centro rojo. Esa NO es tu linea de tiro.",
                            "• Tu Objetivo Fisico: Olvida la bola roja. Golpea la blanca viajando exclusivamente a traves de la gruesa linea central (flecha real) para que estacione milimetricamente sobre el circulo punteado (Ghost)."
                        ]);
                        
                        doc.addPage();
                        drawAdvancedGhostBall(centerX, 80, isBw, playerNameVal, 15);
                        drawAdvancedGhostBall(centerX, 217, isBw, playerNameVal, 30);
                        
                        doc.addPage();
                        drawAdvancedGhostBall(centerX, 80, isBw, playerNameVal, 45);
                        drawAdvancedGhostBall(centerX, 217, isBw, playerNameVal, 60);
                    }

                    if(doPivot) {
                        addHeader("Modulo de Entrenamiento: Calibrador de Deflexion", "Encuentra tu Punto de Pivote (BHE)");
                        y = 65;
                        y = writeParagraphs(y, ["MATERIAL: Imprimir en papel normal (Bond) o Tyvek."], 12, true, [16, 185, 129]);
                        y += 3;
                        y = writeParagraphs(y, ["Como usar el Calibrador:"], 12, true);
                        y = writeParagraphs(y, [
                            "La deflexion (squirt) hace que la blanca se desvie cuando aplicas efecto lateral. Para compensar esto, debes colocar tu mano de puente a una distancia especifica donde el desvio se cancele matematicamente (Backhand English).",
                            "",
                            "1. Coloca la regla sobre el paño.",
                            "2. Pon la bola blanca en el circulo rojo base.",
                            "3. Apunta por la linea gruesa (centro de la bola) hacia la otra esquina de la mesa.",
                            "4. Planta tu mano de puente exactamente en la marca de '20 CM'.",
                            "5. Pivota (Mueve solo tu mano trasera) para aplicar maximo efecto derecho. Tu taco quedara cruzado.",
                            "6. Dispara. Si la blanca llega directo a la esquina sin desvio, tu puente ideal es 20cm. Si falla a la izquierda, aleja el puente (ej. 25cm). Si falla a la derecha, acercate (ej. 15cm)."
                        ]);
                        doc.addPage();
                        drawPivotRuler(60, centerY, isBw, playerNameVal);
                        drawPivotRuler(150, centerY, isBw, playerNameVal);
                    }

                    if(doSystem) {
                        addHeader("Modulo de Entrenamiento: Guias de Sistema Diamante", "Visualizador de angulos de llegada y salida");
                        y = 65;
                        y = writeParagraphs(y, ["OBLIGATORIO: IMPRIMIR EN ACETATO TRANSPARENTE"], 12, true, [239, 68, 68]);
                        y += 3;
                        y = writeParagraphs(y, ["Como usar las Guias de Sistema:"], 12, true);
                        y = writeParagraphs(y, [
                            "Este abanico te permite visualizar los trayectos perfectos desde la banda hacia los diamantes.",
                            "1. Coloca la linea gruesa negra haciendo tope exacto con el borde de la goma de la banda.",
                            "2. El punto negro debe coincidir con el centro del diamante en la madera.",
                            "3. Cada linea marca el angulo de salida perfecto para cruzar la mesa hacia 1 diamante, 2 diamantes o 3 diamantes de distancia en la banda opuesta."
                        ]);
                        doc.addPage();
                        drawSystemGuides(centerX, 80, isBw, playerNameVal);
                        drawSystemGuides(centerX, 220, isBw, playerNameVal);
                    }
                }

                let safeName = playerNameInput ? playerNameInput.replace(/[^a-z0-9]/gi, '_').toLowerCase() : "pro";
                doc.save(`PositionMaster_${formato.toUpperCase()}_${safeName}.pdf`);
                
                activeBtn.innerHTML = originalText;
                document.getElementById('status-box').classList.remove('hidden');

            }, 800); 
        }

        // INIT APP 1 & 2
        updateCalc();
        syncPackColor();
        syncMatColor();
