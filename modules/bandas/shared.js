        /* =========================================
           NAVEGACIÓN PRINCIPAL
           ========================================= */
        function switchMainApp(e, appId) {
            document.querySelectorAll('.app-container').forEach(el => el.classList.remove('active'));
            document.querySelectorAll('.main-system-nav button').forEach(el => el.classList.remove('active'));
            document.getElementById(appId + '-wrapper').classList.add('active');
            e.currentTarget.classList.add('active');
        }

        /* =========================================
           UTILIDADES GLOBALES Y MODALES
           ========================================= */
        if(document.getElementById('year-label')) document.getElementById('year-label').innerText = new Date().getFullYear();
        if(document.getElementById('year-label-sm')) document.getElementById('year-label-sm').innerText = new Date().getFullYear();
        if(document.getElementById('copyright-text')) document.getElementById('copyright-text').innerText = "© " + new Date().getFullYear();
        if(document.getElementById('currentYearPM')) document.getElementById('currentYearPM').innerText = new Date().getFullYear();

        function hexToRgb(hex) {
            let result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
            return result ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)] : [0, 0, 0];
        }

        function rgbToHexVal(r, g, b) {
            return ((r << 16) | (g << 8) | b).toString(16);
        }

        function isDark(rgb) {
            const brightness = Math.round(((parseInt(rgb[0]) * 299) + (parseInt(rgb[1]) * 587) + (parseInt(rgb[2]) * 114)) / 1000);
            return brightness < 125;
        }

        // Extractor de Color
        let activeColorTarget = null;
        let activeColorCallback = null;

        function openExtractor(inputId, callback) {
            activeColorTarget = inputId;
            activeColorCallback = callback;
            document.getElementById('extractorInput').click();
        }

        document.getElementById('extractorInput').addEventListener('change', function(e) {
            const file = e.target.files[0];
            if(!file) return;
            const reader = new FileReader();
            reader.onload = function(event) {
                const img = new Image();
                img.onload = function() {
                    const canvas = document.getElementById('extractorCanvas');
                    const ctx = canvas.getContext('2d');
                    let w = img.width;
                    let h = img.height;
                    if (w > 300) { h = (300 / w) * h; w = 300; }
                    canvas.width = w; canvas.height = h;
                    ctx.drawImage(img, 0, 0, w, h);
                    document.getElementById('colorExtractorModule').classList.add('active');
                }
                img.src = event.target.result;
            }
            reader.readAsDataURL(file);
            e.target.value = ''; 
        });

        document.getElementById('extractorCanvas').addEventListener('click', function(e) {
            if(!activeColorTarget) return;
            const rect = this.getBoundingClientRect();
            const scaleX = this.width / rect.width;
            const scaleY = this.height / rect.height;
            const x = (e.clientX - rect.left) * scaleX;
            const y = (e.clientY - rect.top) * scaleY;
            
            const ctx = this.getContext('2d');
            const pixel = ctx.getImageData(x, y, 1, 1).data;
            const hex = "#" + ("000000" + rgbToHexVal(pixel[0], pixel[1], pixel[2])).slice(-6);
            
            document.getElementById(activeColorTarget).value = hex;
            document.getElementById('colorExtractorModule').classList.remove('active');
            
            if(activeColorCallback) activeColorCallback();
        });


