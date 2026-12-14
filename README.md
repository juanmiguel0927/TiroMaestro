# Tiro Maestro

Plataforma integral de billar que unifica los 5 módulos de entrenamiento, evaluación y herramientas en una sola aplicación web/PWA lista para empaquetar como APK de Android.

## Estructura del Proyecto

```text
Billar/
├── index.html                  # App principal (Shell, Dashboard, Perfil Único, Visor)
├── manifest.json               # Manifiesto PWA / APK
├── sw.js                       # Service Worker (caché offline)
├── package.json                # Scripts de preparación y Capacitor APK
├── capacitor.config.json       # Configuración de Android (com.tiromaestro.app)
├── css/
│   └── main.css                # Estilos del shell, paño, tema oscuro/claro
├── js/
│   ├── config.js               # Registro de los 5 módulos
│   ├── settings.js             # Tema oscuro/claro, color de paño y audio global
│   ├── profile.js              # Perfil único, respaldo global (.json) y dashboard
│   ├── module-bridge.js        # Puente inyectado en cada módulo para sincronización
│   └── app.js                  # Controlador principal y navegación
├── assets/
│   └── pdf/
│       ├── All.pdf             # Guía de Examen Pool
│       └── En orden.pdf        # Guía de Plan de Entrenamiento
├── modules/
│   ├── diamantes/              # index.html, styles.css, app.js, realism.js (física real y calibración)
│   ├── examen/                 # index.html, styles.css, app.jsx, realism.js (torneo WPA y diagnóstico)
│   ├── entrenamiento/          # index.html, styles.css, data.js, app.js, realism.js (modalidad y rachas)
│   ├── tecnica/                # index.html, styles.css, app.jsx, realism.js (cadencia 4T, ojo y cámara)
│   └── bandas/                 # index.html, styles.css, shared/slicers/strokemaster/positionmaster/realism.js
└── scripts/
    ├── prepare-www.js          # Copia los archivos de producción a www/ para Capacitor
    └── compress-pdfs.ps1       # Comprime los PDFs locales con Ghostscript
```

## Cómo ejecutarlo localmente

Como **Examen** y **Técnica** usan JSX (`app.jsx`) y los visores leen PDFs locales, ejecuta la app con un servidor HTTP local:

- **Opción 1 (VS Code):** Click derecho en `index.html` → **Open with Live Server**.
- **Opción 2 (Terminal):**
  ```bash
  npm run serve
  ```

## Compresión de PDFs (Recomendado antes del APK)

`All.pdf` (14.6 MB) y `En orden.pdf` (23.4 MB) suman ~38 MB. Para reducir el peso del APK (guardando respaldo automático en `_backup_original/pdf/`):

1. Instala Ghostscript:
   ```powershell
   winget install ArtifexSoftware.Ghostscript
   ```
2. Ejecuta:
   ```powershell
   npm run pdf:compress
   ```

## Cómo generar el APK de Android con Capacitor

> **Requisito:** Node.js **18 LTS o superior** (en este equipo se detectó Node v14.16.1; actualiza desde https://nodejs.org) y Android Studio instalado.

1. Instala dependencias:
   ```bash
   npm install
   ```
2. Prepara la carpeta `www/` y crea el proyecto Android (solo la primera vez):
   ```bash
   npm run apk:init
   ```
3. Cada vez que hagas cambios en el código, sincroniza:
   ```bash
   npm run apk:sync
   ```
4. Abre en Android Studio para compilar el APK:
   ```bash
   npm run apk:open
   ```
   Dentro de Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
