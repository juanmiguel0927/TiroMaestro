/* ==========================================
   TIRO MAESTRO - AJUSTES GLOBALES (TEMA, PAÑO, AUDIO)
   ========================================== */

(function () {
    const STORAGE_KEY = 'tiroMaestro_settings';
    const DEFAULT_SETTINGS = {
        darkMode: false,
        cloth: 'animated',
        audioMuted: false,
        defaultLightMigrated: true
    };

    const CLOTH_PRESETS = [
        { id: 'animated', label: 'Animado', color: 'linear-gradient(135deg, #0b6623, #0f52ba, #8b0000)' },
        { id: '#0b6623', label: 'Verde', color: '#0b6623' },
        { id: '#0f52ba', label: 'Azul', color: '#0f52ba' },
        { id: '#8b0000', label: 'Rojo', color: '#8b0000' },
        { id: '#1e293b', label: 'Pizarra', color: '#1e293b' }
    ];

    function load() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return { ...DEFAULT_SETTINGS };
            const parsed = JSON.parse(raw);
            // Migración única para asegurar que la plataforma inicie en Modo Claro por defecto
            if (!parsed.defaultLightMigrated) {
                return { ...DEFAULT_SETTINGS, ...parsed, darkMode: false, defaultLightMigrated: true };
            }
            return { ...DEFAULT_SETTINGS, ...parsed };
        } catch (e) {
            return { ...DEFAULT_SETTINGS };
        }
    }

    function save(settings) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
            // Compatibilidad directa con los módulos internos
            localStorage.setItem('tiroMaestroTheme', settings.darkMode ? 'dark' : 'light');
            localStorage.setItem('bu_dark_mode', String(settings.darkMode));
        } catch (e) {}
    }

    let current = load();

    function applyToShell() {
        document.documentElement.classList.toggle('dark', current.darkMode);
        document.body.classList.toggle('tm-light-mode', !current.darkMode);

        if (current.cloth === 'animated') {
            document.body.classList.remove('tm-cloth-static');
            document.body.style.backgroundColor = '';
        } else {
            document.body.classList.add('tm-cloth-static');
            document.body.style.backgroundColor = current.cloth;
        }
    }

    function syncToFrame(iframe) {
        if (!iframe || !iframe.contentWindow) return;
        try {
            iframe.contentWindow.postMessage({
                type: 'tiro-maestro:settings',
                settings: { ...current }
            }, '*');
        } catch (e) {}
    }

    function update(partial, iframe) {
        current = { ...current, ...partial };
        save(current);
        applyToShell();
        if (iframe) syncToFrame(iframe);
        return { ...current };
    }

    // Guardar compatibilidad inicial
    save(current);
    applyToShell();

    window.TiroMaestroSettings = {
        CLOTH_PRESETS,
        get: () => ({ ...current }),
        update,
        applyToShell,
        syncToFrame
    };
})();
