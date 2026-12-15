/* ==========================================
   TIRO MAESTRO - GENERADOR DE WRAPPERS COMPATIBLES CON file://
   Envuelve app.jsx en app.js para que Examen y Técnica abran sin errores CORS
   incluso al abrir index.html directamente fuera de VS Code.
   ========================================== */

const fs = require('fs');
const path = require('path');

function wrapJsx(jsxRel, outRel) {
    const root = path.resolve(__dirname, '..');
    const src = fs.readFileSync(path.join(root, jsxRel), 'utf8');
    const lines = [
        '/* Auto-generated from app.jsx for 100% file:// + HTTP + APK compatibility */',
        '(function () {',
        '    var jsxSource = ' + JSON.stringify(src) + ';',
        '    var tries = 0;',
        '    function boot() {',
        '        if (!window.Babel || !window.React || !window.ReactDOM) {',
        '            tries++;',
        '            if (tries > 200) {',
        '                var r = document.getElementById("root");',
        '                if (r) r.innerHTML = "<div style=\\"padding:24px;color:#fff;text-align:center;font-family:sans-serif;\\"><h2>Error cargando librerías</h2><p>Verifica tu conexión a internet y recarga el módulo.</p></div>";',
        '                return;',
        '            }',
        '            setTimeout(boot, 50);',
        '            return;',
        '        }',
        '        try {',
        '            var compiled = window.Babel.transform(jsxSource, { presets: ["react"] }).code;',
        '            (new Function(compiled))();',
        '        } catch (err) {',
        '            console.error("Error iniciando módulo:", err);',
        '            var rootEl = document.getElementById("root");',
        '            if (rootEl) rootEl.innerHTML = "<div style=\\"padding:24px;color:#fecaca;background:#0f172a;font-family:monospace;\\"><h3>Error al iniciar módulo</h3><pre>" + String(err && err.message || err) + "</pre></div>";',
        '        }',
        '    }',
        '    if (document.readyState === "loading") {',
        '        document.addEventListener("DOMContentLoaded", boot);',
        '    } else {',
        '        boot();',
        '    }',
        '})();'
    ];
    fs.writeFileSync(path.join(root, outRel), lines.join('\n'), 'utf8');
    console.log('OK:', outRel, '(' + src.length + ' chars)');
}

wrapJsx('modules/examen/app.jsx', 'modules/examen/app.js');
wrapJsx('modules/tecnica/app.jsx', 'modules/tecnica/app.js');
