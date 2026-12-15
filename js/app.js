/* ==========================================
   TIRO MAESTRO - CONTROLADOR PRINCIPAL
   ========================================== */

(function () {
    const modules = window.TIRO_MAESTRO_MODULES || [];
    const Settings = window.TiroMaestroSettings;
    const Profile = window.TiroMaestroProfile;
    let activeModuleId = null;
    let toastTimer = null;

    const elements = {
        anioActual: document.getElementById('anio-actual'),
        menuContainer: document.getElementById('menu-container'),
        modulesGrid: document.getElementById('modules-grid'),
        visorContainer: document.getElementById('visor-container'),
        barraSuperior: document.getElementById('barra-superior'),
        quickNav: document.getElementById('quick-nav'),
        tituloPlataforma: document.getElementById('titulo-plataforma'),
        marcoApp: document.getElementById('marco-app'),
        visorLoader: document.getElementById('visor-loader'),
        btnVolver: document.getElementById('btn-volver'),
        btnRecargar: document.getElementById('btn-recargar'),
        btnFullscreen: document.getElementById('btn-fullscreen'),
        btnSalirFullscreen: document.getElementById('btn-salir-fullscreen'),
        // Perfil y respaldo
        userSelect: document.getElementById('tm-user-select'),
        btnNewPlayer: document.getElementById('btn-new-player'),
        modalNewPlayer: document.getElementById('modal-new-player'),
        formNewPlayer: document.getElementById('form-new-player'),
        inputNewPlayer: document.getElementById('input-new-player'),
        btnCancelPlayer: document.getElementById('btn-cancel-player'),
        btnExportBackup: document.getElementById('btn-export-backup'),
        btnImportBackup: document.getElementById('btn-import-backup'),
        inputImportBackup: document.getElementById('input-import-backup'),
        // Ajustes globales
        clothPicker: document.getElementById('tm-cloth-picker'),
        btnThemeHome: document.getElementById('btn-theme-home'),
        btnAudioHome: document.getElementById('btn-audio-home'),
        btnThemeVisor: document.getElementById('btn-theme-visor'),
        btnAudioVisor: document.getElementById('btn-audio-visor'),
        // Dashboard
        statExamenVal: document.getElementById('stat-examen-val'),
        statExamenSub: document.getElementById('stat-examen-sub'),
        statEntrenamientoVal: document.getElementById('stat-entrenamiento-val'),
        statEntrenamientoSub: document.getElementById('stat-entrenamiento-sub'),
        statDiamantesVal: document.getElementById('stat-diamantes-val'),
        statDiamantesSub: document.getElementById('stat-diamantes-sub'),
        statTecnicaVal: document.getElementById('stat-tecnica-val'),
        statTecnicaSub: document.getElementById('stat-tecnica-sub'),
        // Rutina rápida 5 min
        btnRoutine5Min: document.getElementById('btn-routine-5min'),
        modalRoutine5Min: document.getElementById('modal-routine-5min'),
        btnCloseRoutine: document.getElementById('btn-close-routine'),
        routineTimer: document.getElementById('routine-timer'),
        btnRoutineStart: document.getElementById('btn-routine-start'),
        btnRoutineReset: document.getElementById('btn-routine-reset'),
        toast: document.getElementById('tm-toast')
    };

    function showToast(message) {
        if (!elements.toast) return;
        elements.toast.textContent = message;
        elements.toast.classList.remove('opacity-0', 'translate-y-2');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            elements.toast.classList.add('opacity-0', 'translate-y-2');
        }, 2800);
    }

    function getModuleById(id) {
        return modules.find((mod) => mod.id === id) || null;
    }

    // --- UI: Ajustes Globales (Tema, Paño, Audio) ---
    function renderClothPicker() {
        if (!elements.clothPicker || !Settings) return;
        const current = Settings.get();
        elements.clothPicker.innerHTML = '';

        Settings.CLOTH_PRESETS.forEach((preset) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `tm-cloth-dot ${current.cloth === preset.id ? 'active' : ''}`;
            btn.style.background = preset.color;
            btn.title = `Paño: ${preset.label}`;
            btn.addEventListener('click', () => {
                Settings.update({ cloth: preset.id }, elements.marcoApp);
                renderClothPicker();
                showToast(`Paño cambiado a ${preset.label}`);
            });
            elements.clothPicker.appendChild(btn);
        });
    }

    function refreshSettingsButtons() {
        if (!Settings) return;
        const s = Settings.get();

        if (elements.btnThemeHome) {
            elements.btnThemeHome.textContent = s.darkMode ? '🌙 Oscuro' : '☀️ Claro';
        }
        if (elements.btnThemeVisor) {
            elements.btnThemeVisor.textContent = s.darkMode ? '🌙' : '☀️';
        }
        if (elements.btnAudioHome) {
            elements.btnAudioHome.textContent = s.audioMuted ? '🔇 Silencio' : '🔊 Sonido';
        }
        if (elements.btnAudioVisor) {
            elements.btnAudioVisor.textContent = s.audioMuted ? '🔇' : '🔊';
        }
    }

    function toggleTheme() {
        if (!Settings) return;
        const next = !Settings.get().darkMode;
        Settings.update({ darkMode: next }, elements.marcoApp);
        refreshSettingsButtons();
        showToast(next ? 'Modo oscuro activado' : 'Modo claro activado');
    }

    function toggleAudio() {
        if (!Settings) return;
        const next = !Settings.get().audioMuted;
        Settings.update({ audioMuted: next }, elements.marcoApp);
        refreshSettingsButtons();
        showToast(next ? 'Audio global silenciado' : 'Audio global activado');
    }

    // --- UI: Perfil Único y Dashboard ---
    function refreshProfileAndDashboard() {
        if (!Profile) return;
        const state = Profile.getState();

        if (elements.userSelect) {
            elements.userSelect.innerHTML = '';
            if (state.users.length === 0) {
                const opt = document.createElement('option');
                opt.value = '';
                opt.textContent = 'Sin perfil (crea uno)';
                elements.userSelect.appendChild(opt);
            } else {
                state.users.forEach((name) => {
                    const opt = document.createElement('option');
                    opt.value = name;
                    opt.textContent = name;
                    opt.selected = name === state.activeUser;
                    elements.userSelect.appendChild(opt);
                });
            }
        }

        const stats = Profile.getDashboardStats(state.activeUser);
        if (elements.statExamenVal) elements.statExamenVal.textContent = stats.examen.value;
        if (elements.statExamenSub) elements.statExamenSub.textContent = stats.examen.sub;
        if (elements.statEntrenamientoVal) elements.statEntrenamientoVal.textContent = stats.entrenamiento.value;
        if (elements.statEntrenamientoSub) elements.statEntrenamientoSub.textContent = stats.entrenamiento.sub;
        if (elements.statDiamantesVal) elements.statDiamantesVal.textContent = stats.diamantes.value;
        if (elements.statDiamantesSub) elements.statDiamantesSub.textContent = stats.diamantes.sub;
        if (elements.statTecnicaVal) elements.statTecnicaVal.textContent = stats.tecnica.value;
        if (elements.statTecnicaSub) elements.statTecnicaSub.textContent = stats.tecnica.sub;
    }

    // --- UI: Tarjetas y Navegación ---
    function renderMenuCards() {
        if (!elements.modulesGrid) return;
        elements.modulesGrid.innerHTML = '';

        modules.forEach((mod) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `tm-card p-5 sm:p-6 rounded-xl shadow-md flex flex-col items-center justify-center text-center border-t-4 ${mod.borderClass}`;
            btn.dataset.moduleId = mod.id;
            btn.innerHTML = `
                <span class="text-4xl mb-2.5" aria-hidden="true">${mod.icon}</span>
                <h2 class="text-lg sm:text-xl font-bold text-slate-800 mb-1">${mod.title}</h2>
                <p class="text-xs sm:text-sm text-slate-500 leading-snug">${mod.description}</p>
            `;
            btn.addEventListener('click', () => abrirModulo(mod.id));
            elements.modulesGrid.appendChild(btn);
        });
    }

    function renderQuickNav() {
        if (!elements.quickNav) return;
        elements.quickNav.innerHTML = '';

        modules.forEach((mod) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'tm-quick-btn flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-700/80 hover:bg-slate-600 text-slate-200 border border-slate-600/60 whitespace-nowrap';
            btn.dataset.moduleId = mod.id;
            btn.title = mod.title;
            btn.innerHTML = `<span aria-hidden="true">${mod.icon}</span><span>${mod.shortTitle}</span>`;
            btn.addEventListener('click', () => abrirModulo(mod.id));
            elements.quickNav.appendChild(btn);
        });
    }

    function updateActiveQuickNav(id) {
        if (!elements.quickNav) return;
        elements.quickNav.querySelectorAll('.tm-quick-btn').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.moduleId === id);
        });
    }

    function showLoader(visible) {
        if (!elements.visorLoader) return;
        elements.visorLoader.classList.toggle('hidden', !visible);
    }

    function abrirModulo(id, updateHash = true, action = '') {
        const mod = getModuleById(id);
        if (!mod) return;

        activeModuleId = mod.id;
        elements.tituloPlataforma.textContent = `${mod.icon} ${mod.title}`;
        document.title = `Tiro Maestro | ${mod.title}`;
        updateActiveQuickNav(mod.id);

        showLoader(true);
        elements.marcoApp.src = action ? `${mod.path}#tm-action=${encodeURIComponent(action)}` : mod.path;

        elements.menuContainer.classList.add('hidden');
        elements.visorContainer.classList.remove('hidden');

        if (updateHash && window.location.hash !== `#${mod.id}`) {
            history.replaceState(null, '', `#${mod.id}`);
        }
    }

    function volverAlMenu() {
        salirPantallaCompleta();
        activeModuleId = null;
        elements.marcoApp.src = 'about:blank';
        showLoader(false);

        elements.visorContainer.classList.add('hidden');
        elements.menuContainer.classList.remove('hidden');
        document.title = 'Tiro Maestro';

        // Actualizar estadísticas del dashboard con lo recién hecho en el módulo
        refreshProfileAndDashboard();

        if (window.location.hash) {
            history.replaceState(null, '', window.location.pathname + window.location.search);
        }
    }

    function recargarModulo() {
        if (!activeModuleId) return;
        const mod = getModuleById(activeModuleId);
        if (!mod) return;
        showLoader(true);
        elements.marcoApp.src = mod.path;
    }

    function alternarPantallaCompleta() {
        elements.barraSuperior.classList.add('hidden');
        elements.btnSalirFullscreen.classList.remove('hidden');
        document.body.classList.add('modo-inmersivo');
    }

    function salirPantallaCompleta() {
        elements.barraSuperior.classList.remove('hidden');
        elements.btnSalirFullscreen.classList.add('hidden');
        document.body.classList.remove('modo-inmersivo');
    }

    // --- Eventos ---
    if (elements.anioActual) {
        elements.anioActual.textContent = new Date().getFullYear();
    }

    if (elements.marcoApp) {
        elements.marcoApp.addEventListener('load', () => {
            showLoader(false);
            if (Settings) Settings.syncToFrame(elements.marcoApp);
        });
    }

    if (elements.btnVolver) elements.btnVolver.addEventListener('click', volverAlMenu);
    if (elements.btnRecargar) elements.btnRecargar.addEventListener('click', recargarModulo);
    if (elements.btnFullscreen) elements.btnFullscreen.addEventListener('click', alternarPantallaCompleta);
    if (elements.btnSalirFullscreen) elements.btnSalirFullscreen.addEventListener('click', salirPantallaCompleta);

    if (elements.btnThemeHome) elements.btnThemeHome.addEventListener('click', toggleTheme);
    if (elements.btnThemeVisor) elements.btnThemeVisor.addEventListener('click', toggleTheme);
    if (elements.btnAudioHome) elements.btnAudioHome.addEventListener('click', toggleAudio);
    if (elements.btnAudioVisor) elements.btnAudioVisor.addEventListener('click', toggleAudio);

    if (elements.userSelect) {
        elements.userSelect.addEventListener('change', (e) => {
            if (!Profile) return;
            Profile.setActiveUser(e.target.value);
            refreshProfileAndDashboard();
            showToast(`Perfil activo: ${e.target.value}`);
        });
    }

    if (elements.btnNewPlayer && elements.modalNewPlayer) {
        elements.btnNewPlayer.addEventListener('click', () => {
            elements.modalNewPlayer.classList.remove('hidden');
            elements.inputNewPlayer.value = '';
            elements.inputNewPlayer.focus();
        });
    }

    if (elements.btnCancelPlayer && elements.modalNewPlayer) {
        elements.btnCancelPlayer.addEventListener('click', () => {
            elements.modalNewPlayer.classList.add('hidden');
        });
    }

    if (elements.formNewPlayer) {
        elements.formNewPlayer.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = elements.inputNewPlayer.value.trim();
            if (!name || !Profile) return;
            Profile.setActiveUser(name);
            elements.modalNewPlayer.classList.add('hidden');
            refreshProfileAndDashboard();
            showToast(`Jugador "${name}" creado y sincronizado`);
        });
    }

    if (elements.btnExportBackup) {
        elements.btnExportBackup.addEventListener('click', () => {
            if (!Profile) return;
            const count = Profile.exportAllBackup();
            showToast(`Respaldo exportado (${count} registros)`);
        });
    }

    if (elements.btnImportBackup && elements.inputImportBackup) {
        elements.btnImportBackup.addEventListener('click', () => elements.inputImportBackup.click());
        elements.inputImportBackup.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file || !Profile) return;
            Profile.importAllBackup(
                file,
                (count) => {
                    if (Settings) Settings.applyToShell();
                    renderClothPicker();
                    refreshSettingsButtons();
                    refreshProfileAndDashboard();
                    showToast(`Respaldo restaurado (${count} registros)`);
                },
                (errMsg) => showToast(errMsg)
            );
            e.target.value = '';
        });
    }

    // Rutina rápida de 5 minutos (Puntería antes de jugar)
    let routineSecs = 300;
    let routineInt = null;
    function renderRoutineTimer() {
        if (!elements.routineTimer) return;
        const m = String(Math.floor(routineSecs / 60)).padStart(2, '0');
        const s = String(routineSecs % 60).padStart(2, '0');
        elements.routineTimer.textContent = `${m}:${s}`;
    }
    function stopRoutineTimer() {
        clearInterval(routineInt);
        routineInt = null;
        if (elements.btnRoutineStart) elements.btnRoutineStart.textContent = '▶ Iniciar';
    }
    if (elements.btnRoutine5Min && elements.modalRoutine5Min) {
        elements.btnRoutine5Min.addEventListener('click', () => {
            elements.modalRoutine5Min.classList.remove('hidden');
            renderRoutineTimer();
        });
    }
    if (elements.btnCloseRoutine && elements.modalRoutine5Min) {
        elements.btnCloseRoutine.addEventListener('click', () => {
            elements.modalRoutine5Min.classList.add('hidden');
        });
    }
    if (elements.btnRoutineStart) {
        elements.btnRoutineStart.addEventListener('click', () => {
            if (routineInt) { stopRoutineTimer(); return; }
            if (routineSecs <= 0) routineSecs = 300;
            elements.btnRoutineStart.textContent = '⏸ Pausar';
            routineInt = setInterval(() => {
                routineSecs -= 1;
                if (routineSecs <= 0) {
                    routineSecs = 0;
                    stopRoutineTimer();
                    showToast('¡Calentamiento de 5 min completado!');
                }
                renderRoutineTimer();
            }, 1000);
        });
    }
    if (elements.btnRoutineReset) {
        elements.btnRoutineReset.addEventListener('click', () => {
            stopRoutineTimer();
            routineSecs = 300;
            renderRoutineTimer();
        });
    }
    document.querySelectorAll('.tm-routine-go').forEach((btn) => {
        btn.addEventListener('click', () => {
            const targetMod = btn.dataset.goModule;
            const targetAction = btn.dataset.goAction || '';
            if (elements.modalRoutine5Min) elements.modalRoutine5Min.classList.add('hidden');
            if (targetMod) abrirModulo(targetMod, true, targetAction);
        });
    });

    // Tecla Escape para salir del modo inmersivo o cerrar modal
    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        if (elements.modalNewPlayer && !elements.modalNewPlayer.classList.contains('hidden')) {
            elements.modalNewPlayer.classList.add('hidden');
            return;
        }
        if (document.body.classList.contains('modo-inmersivo')) {
            salirPantallaCompleta();
        }
    });

    // Puente de comunicación con los módulos internos
    window.addEventListener('message', (event) => {
        const data = event.data;
        if (!data || typeof data !== 'object') return;
        if (data.type === 'tiro-maestro:navigate' && data.moduleId) {
            abrirModulo(data.moduleId);
        } else if (data.type === 'tiro-maestro:immersive') {
            if (data.active) {
                alternarPantallaCompleta();
            } else {
                salirPantallaCompleta();
            }
        }
    });

    // Navegación por hash (ej. index.html#diamantes)
    window.addEventListener('hashchange', () => {
        const hashId = window.location.hash.replace('#', '').trim();
        if (!hashId) {
            if (activeModuleId) volverAlMenu();
            return;
        }
        if (getModuleById(hashId) && hashId !== activeModuleId) {
            abrirModulo(hashId, false);
        }
    });

    // Registrar Service Worker para soporte offline (PWA)
    if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./sw.js').catch(() => {});
        });
    }

    // Intro obligatorio de 5 segundos (sin opción de omitir)
    const introScreen = document.getElementById('tm-intro-screen');
    if (introScreen) {
        setTimeout(() => {
            introScreen.classList.add('tm-intro-hide');
            setTimeout(() => {
                if (introScreen.parentNode) introScreen.parentNode.removeChild(introScreen);
            }, 700);
        }, 5000);
    }

    // Inicialización
    renderClothPicker();
    refreshSettingsButtons();
    refreshProfileAndDashboard();
    renderMenuCards();
    renderQuickNav();

    const initialHash = window.location.hash.replace('#', '').trim();
    if (initialHash && getModuleById(initialHash)) {
        abrirModulo(initialHash, false);
    }

    window.TiroMaestro = {
        abrirModulo,
        volverAlMenu,
        recargarModulo,
        alternarPantallaCompleta,
        salirPantallaCompleta,
        refreshProfileAndDashboard
    };
})();
