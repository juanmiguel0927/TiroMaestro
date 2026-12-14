/* ==========================================
   TIRO MAESTRO - PREPARAR CARPETA www/ PARA APK
   Copia únicamente los archivos de producción (excluyendo _backup_original y node_modules).
   Compatible con Node 14+.
   ========================================== */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'www');

const INCLUDE_FILES = ['index.html', 'manifest.json', 'sw.js'];
const INCLUDE_DIRS = ['css', 'js', 'modules', 'assets'];

function removeDir(dir) {
    if (!fs.existsSync(dir)) return;
    fs.readdirSync(dir).forEach((entry) => {
        const full = path.join(dir, entry);
        if (fs.lstatSync(full).isDirectory()) {
            removeDir(full);
        } else {
            fs.unlinkSync(full);
        }
    });
    fs.rmdirSync(dir);
}

function copyDir(src, dest) {
    fs.mkdirSync(dest, { recursive: true });
    fs.readdirSync(src).forEach((entry) => {
        const srcPath = path.join(src, entry);
        const destPath = path.join(dest, entry);
        if (fs.lstatSync(srcPath).isDirectory()) {
            copyDir(srcPath, destPath);
        } else {
            fs.copyFileSync(srcPath, destPath);
        }
    });
}

console.log('Preparando carpeta www/ para Tiro Maestro...');
removeDir(OUT);
fs.mkdirSync(OUT, { recursive: true });

INCLUDE_FILES.forEach((file) => {
    const src = path.join(ROOT, file);
    if (fs.existsSync(src)) {
        fs.copyFileSync(src, path.join(OUT, file));
    }
});

INCLUDE_DIRS.forEach((dir) => {
    const src = path.join(ROOT, dir);
    if (fs.existsSync(src)) {
        copyDir(src, path.join(OUT, dir));
    }
});

console.log('Listo: carpeta www/ generada correctamente.');
