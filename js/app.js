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
        if (!Settings) return;
        const current = Settings.get();
        const targets = [elements.clothPicker, document.getElementById('tm-cloth-picker-mob')].filter(Boolean);
        targets.forEach((container) => {
            container.innerHTML = '';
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
                container.appendChild(btn);
            });
        });
    }

    function refreshSettingsButtons() {
        if (!Settings) return;
        const s = Settings.get();
        const themeLabel = s.darkMode ? '🌙 Oscuro' : '☀️ Claro';
        const audioLabel = s.audioMuted ? '🔇 Silencio' : '🔊 Sonido';

        if (elements.btnThemeHome) elements.btnThemeHome.textContent = themeLabel;
        if (elements.btnThemeVisor) elements.btnThemeVisor.textContent = s.darkMode ? '🌙' : '☀️';
        if (elements.btnAudioHome) elements.btnAudioHome.textContent = audioLabel;
        if (elements.btnAudioVisor) elements.btnAudioVisor.textContent = s.audioMuted ? '🔇' : '🔊';

        const btnThemeMob = document.getElementById('btn-theme-mob');
        const btnThemeMore = document.getElementById('btn-theme-more');
        const btnAudioMore = document.getElementById('btn-audio-more');
        if (btnThemeMob) btnThemeMob.textContent = s.darkMode ? '🌙' : '☀️';
        if (btnThemeMore) btnThemeMore.textContent = themeLabel;
        if (btnAudioMore) btnAudioMore.textContent = audioLabel;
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

        const displayUser = `👤 ${state.activeUser || 'Invitado'}`;
        ['tm-user-badge', 'tm-user-badge-mob', 'tm-user-badge-more'].forEach((id) => {
            const node = document.getElementById(id);
            if (node) node.textContent = displayUser;
        });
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
        renderWeeklyPlan(state.activeUser, stats);
        renderGamificationHub(state.activeUser, stats);
    }

    function readUserScoped(baseKey, userName, fallback) {
        try {
            const slug = Profile && Profile.userSlug ? Profile.userSlug(userName) : '';
            let raw = slug ? localStorage.getItem(`${baseKey}__${slug}`) : null;
            if (!raw) raw = localStorage.getItem(baseKey);
            return raw ? JSON.parse(raw) : fallback;
        } catch (e) {
            return fallback;
        }
    }

    // --- Plan de Entrenamiento Semanal Automático (20 min/día según fallos reales) ---
    function renderWeeklyPlan(userName, stats) {
        const focusEl = document.getElementById('weekly-plan-focus');
        const gridEl = document.getElementById('weekly-plan-grid');
        if (!focusEl || !gridEl) return;

        const vcData = readUserScoped('tiroMaestro_tecnica_realism', userName, null);
        const aimData = readUserScoped('tiroMaestro_aim_trainer', userName, null);
        const flashData = readUserScoped('tiroMaestro_diamantes_flashcards', userName, null);

        const hasVC = !!(vcData && vcData.visionResult);
        const st = (aimData && aimData.straightTest) || { left: 0, center: 0, right: 0, headLifts: 0 };
        const stTotal = (st.left || 0) + (st.center || 0) + (st.right || 0);
        const stPct = stTotal > 0 ? Math.round((st.center / stTotal) * 100) : null;
        const flashBest = (flashData && flashData.bestScore) || 0;

        let weakness = 'precision';
        let focusText = '🎯 Enfoque sugerido: precisión general + rutina equilibrada de 20 min.';
        if (!hasVC) {
            weakness = 'vision';
            focusText = '👁️ Prioridad detectada: aún no has calibrado tu Centro de Visión a distancia larga (1.2–2.0 m).';
        } else if (st.headLifts >= 2 || (stPct !== null && stPct < 70)) {
            weakness = 'straight';
            focusText = `🎥 Prioridad detectada: Tiro Recto (${stPct !== null ? stPct + '% al centro' : 'en progreso'}${st.headLifts ? `, ${st.headLifts} Head Lifts` : ''}). Enfocamos la semana en firmeza de cabeza y péndulo.`;
        } else if (flashBest < 7) {
            weakness = 'diamantes';
            focusText = `💎 Prioridad detectada: velocidad mental en Diamantes (récord actual ${flashBest}/10). Enfocamos 20 min en fórmulas de 5–10s.`;
        } else {
            focusText = `🏆 Buen nivel base (Tiros Rectos ${stPct || 0}%, Diamantes ${flashBest}/10). Plan orientado a consistencia de torneo y Examen Pool.`;
        }
        focusEl.textContent = focusText;

        const days = [
            {
                day: 'Lunes', dow: 1, mod: 'tecnica', action: weakness === 'vision' ? 'vision-auto' : 'drill',
                title: weakness === 'vision' ? 'Calibrar Centro Visión' : 'Bajada + Centro Visión',
                desc: '10m Cámara Full Centro Visión + 10m Cadencia Quiet Eye'
            },
            {
                day: 'Martes', dow: 2, mod: 'tecnica', action: 'straight-test',
                title: 'Tiro Recto (Full Cámara)',
                desc: '10m Vista Frontal (Paralaje) + 10m Vista Lateral (Péndulo)'
            },
            {
                day: 'Miércoles', dow: 3, mod: 'diamantes', action: 'flashcards',
                title: 'Diamantes 5–10s',
                desc: '10m Reto 10 Flashcards + 10m Calibración Base 50 en mesa'
            },
            {
                day: 'Jueves', dow: 4, mod: 'bandas', action: 'ghost3d',
                title: 'Bola Fantasma 3D',
                desc: '10m Fracciones de bola + 10m Zonas de Posición'
            },
            {
                day: 'Viernes', dow: 5, mod: 'entrenamiento', action: '',
                title: 'Drills de Posición',
                desc: '20m Rutina progresiva con registro de Acierto/Fallo'
            },
            {
                day: 'Sábado', dow: 6, mod: 'examen', action: '',
                title: 'Simulacro Examen',
                desc: '20m Evaluación oficial en pantalla completa'
            },
            {
                day: 'Domingo', dow: 0, mod: weakness === 'diamantes' ? 'diamantes' : 'tecnica',
                action: weakness === 'diamantes' ? 'flashcards' : (weakness === 'straight' ? 'straight-test' : (weakness === 'vision' ? 'vision-auto' : 'drill')),
                title: 'Refuerzo Punto Débil',
                desc: '15m Práctica directa de tu prioridad + 5m revisión de progreso'
            }
        ];

        const todayDow = new Date().getDay();
        const todayItem = days.find((d) => d.dow === todayDow) || days[0];
        const todayHtml = todayItem ? `
            <div class="min-w-0">
                <div class="flex items-center gap-2 mb-0.5 flex-wrap">
                    <span class="px-2 py-0.5 rounded-full bg-emerald-400 text-slate-950 font-black text-[10px] uppercase">🎯 HOY • ${todayItem.day}</span>
                    <strong class="text-white text-xs sm:text-sm">${todayItem.title}</strong>
                </div>
                <p class="text-[11px] text-slate-200 leading-snug">${todayItem.desc}</p>
            </div>
            <button type="button" class="tm-start-today-btn px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shrink-0 shadow-lg transition-all active:scale-95">▶ Empezar HOY</button>
        ` : '';
        const todayEl = document.getElementById('weekly-plan-today');
        if (todayEl && todayItem) {
            todayEl.innerHTML = todayHtml;
            const b = todayEl.querySelector('.tm-start-today-btn');
            if (b) b.addEventListener('click', () => abrirModulo(todayItem.mod, true, todayItem.action || ''));
        }
        const mobTodaySlot = document.getElementById('mob-home-today-slot');
        if (mobTodaySlot && todayItem) {
            mobTodaySlot.innerHTML = `<div class="tm-dark-surface bg-emerald-950/90 border border-emerald-400/70 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2 shadow-lg">${todayHtml}</div>`;
            const b2 = mobTodaySlot.querySelector('.tm-start-today-btn');
            if (b2) b2.addEventListener('click', () => abrirModulo(todayItem.mod, true, todayItem.action || ''));
        }
        gridEl.innerHTML = '';
        days.forEach((d) => {
            const isToday = d.dow === todayDow;
            const card = document.createElement('div');
            card.className = `tm-dark-surface rounded-xl p-2.5 border flex flex-col justify-between gap-1.5 ${
                isToday
                    ? 'bg-emerald-950/90 border-emerald-400 shadow-[0_0_14px_rgba(16,185,129,0.35)]'
                    : 'bg-slate-900/90 border-slate-700/80'
            }`;
            card.innerHTML = `
                <div>
                    <div class="flex items-center justify-between gap-1 mb-0.5">
                        <span class="font-black text-[11px] ${isToday ? 'text-emerald-300' : 'text-slate-200'}">${d.day}</span>
                        ${isToday ? '<span class="px-1.5 py-0.5 rounded bg-emerald-400 text-slate-950 font-black text-[9px]">HOY</span>' : '<span class="text-[9px] text-slate-300">20m</span>'}
                    </div>
                    <p class="font-bold text-white text-[11px] leading-tight">${d.title}</p>
                    <p class="text-[10px] text-slate-300 leading-snug mt-0.5">${d.desc}</p>
                </div>
                <button type="button" class="w-full py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] transition-colors">▶ Iniciar Ahora</button>
            `;
            card.querySelector('button').addEventListener('click', () => {
                abrirModulo(d.mod, true, d.action || '');
            });
            gridEl.appendChild(card);
        });
    }

    // --- Centro de Gamificación Global (Consolidado + Filtrable por Módulo) ---
    let currentGamFilter = 'all';
    function renderGamificationHub(userName, stats) {
        const sumEl = document.getElementById('gam-global-summary');
        const lvlEl = document.getElementById('gam-level-badge');
        const xpEl = document.getElementById('gam-xp-text');
        const barEl = document.getElementById('gam-xp-bar');
        const modsEl = document.getElementById('gam-modules-grid');
        const badgesEl = document.getElementById('gam-badges-grid');
        if (!sumEl || !modsEl || !badgesEl) return;

        const safeRead = (k, fb) => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch (e) { return fb; } };

        // 1. Diamantes (por jugador)
        const savedShots = safeRead('billarSavedShots', []);
        const flash = readUserScoped('tiroMaestro_diamantes_flashcards', userName, { bestScore: 0, sessions: 0, bestAvgSec: 0 });
        const diamXp = (Array.isArray(savedShots) ? savedShots.length * 15 : 0) + (flash.sessions || 0) * 30 + (flash.bestScore || 0) * 15;

        // 2. Examen Pool
        const buScores = userName ? safeRead(`bu_scores_${userName}`, {}) : {};
        const examTotal = buScores && typeof buScores === 'object'
            ? Object.values(buScores).reduce((a, v) => a + ((typeof v === 'object' && v !== null) ? (Number(v.score) || 0) : (Number(v) || 0)), 0)
            : 0;
        const examXp = examTotal * 3;

        // 3. Entrenamientos
        const trainAll = safeRead('tiroMaestroProfiles_v1', {});
        const trainKey = userName ? Object.keys(trainAll).find((k) => k.toLowerCase() === userName.toLowerCase()) : null;
        const trainProg = (trainKey && trainAll[trainKey] && trainAll[trainKey].progress) || {};
        const trainTasks = Object.entries(trainProg).filter(([k, v]) => v === true && k.startsWith('w')).length;
        const trainXp = Number(trainProg.points) || (trainTasks * 10);
        const trainStreak = Number(trainProg.currentStreak) || 0;

        // 4. Técnica (por jugador)
        const vcData = readUserScoped('tiroMaestro_tecnica_realism', userName, {});
        const aimData = readUserScoped('tiroMaestro_aim_trainer', userName, {});
        const st = aimData.straightTest || { left: 0, center: 0, right: 0, avgScore: 0, evaluatedShots: 0 };
        const stTotal = (st.left || 0) + (st.center || 0) + (st.right || 0);
        const tecXp = (vcData.visionResult ? 120 : 0) + (vcData.drillBestReps || 0) * 20 + (st.center || 0) * 15 + (st.evaluatedShots || 0) * 25;

        // 5. Herramientas (Diamond Slicer / Bola Fantasma / Zonas)
        const bandasVisited = Number(localStorage.getItem('tiroMaestro_bandas_xp') || 0);
        const bandasXp = bandasVisited + (vcData.visionResult ? 40 : 0);

        const totalXp = diamXp + examXp + trainXp + tecXp + bandasXp;
        const levelNum = Math.floor(totalXp / 300) + 1;
        const levelNames = ['Novato', 'Aprendiz', 'Aficionado', 'Jugador de Club', 'Competidor', 'Avanzado', 'Experto', 'Semiprofesional', 'Maestro'];
        const levelTitle = levelNames[Math.min(levelNames.length - 1, levelNum - 1)];
        const levelPct = Math.round(((totalXp % 300) / 300) * 100);

        const modCards = [
            { id: 'diamantes', icon: '💎', name: 'Diamantes', xp: diamXp, metric: `${Array.isArray(savedShots) ? savedShots.length : 0} tiros • Flash ${flash.bestScore || 0}/10`, action: 'flashcards' },
            { id: 'examen', icon: '📝', name: 'Examen Pool', xp: examXp, metric: `${examTotal} pts • ${stats.examen.sub}`, action: '' },
            { id: 'entrenamiento', icon: '🎱', name: 'Entrenamientos', xp: trainXp, metric: `${trainTasks} tareas • Racha ${trainStreak}🔥`, action: '' },
            { id: 'tecnica', icon: '🎯', name: 'Técnica & Visión', xp: tecXp, metric: `${vcData.visionResult ? 'Visión ✓' : 'Sin calibrar'} • ${st.center || 0}/${stTotal} rectos`, action: 'drill' },
            { id: 'bandas', icon: '🔄', name: 'Herramientas', xp: bandasXp, metric: 'Diamond Slicer & Bola 3D', action: 'ghost3d' }
        ];

        const achievements = [
            { mod: 'tecnica', icon: '👁️', title: 'Ojo Calibrado', desc: 'Calibra tu Centro de Visión', ok: !!vcData.visionResult },
            { mod: 'tecnica', icon: '🏋️', title: 'Memoria de Bajada', desc: 'Logra 5+ reps en Entrenador de Bajada', ok: (vcData.drillBestReps || 0) >= 5 },
            { mod: 'tecnica', icon: '🎥', title: 'Tiro Recto Pro', desc: 'Acierta 5+ tiros al centro', ok: (st.center || 0) >= 5 },
            { mod: 'diamantes', icon: '⚡', title: 'Mente 5 Segundos', desc: 'Puntaje ≥ 7/10 en Flashcards', ok: (flash.bestScore || 0) >= 7 },
            { mod: 'diamantes', icon: '💎', title: 'Estratega', desc: 'Guarda 3+ tiros en Diamantes', ok: (Array.isArray(savedShots) ? savedShots.length : 0) >= 3 },
            { mod: 'examen', icon: '📝', title: 'Evaluado', desc: 'Registra tu primer puntaje en Examen', ok: examTotal > 0 },
            { mod: 'examen', icon: '🏆', title: 'Nivel Avanzado', desc: 'Supera 110 pts en Examen Pool', ok: examTotal >= 110 },
            { mod: 'entrenamiento', icon: '🔥', title: 'Constancia', desc: 'Completa 5+ ejercicios del Plan', ok: trainTasks >= 5 },
            { mod: 'entrenamiento', icon: '⭐', title: 'Disciplina Real', desc: 'Mantén una racha de 3+ días', ok: trainStreak >= 3 },
            { mod: 'bandas', icon: '📐', title: 'Geometría 3D', desc: 'Practica con Diamond Slicer / Bola 3D', ok: bandasXp >= 40 }
        ];

        const unlockedCount = achievements.filter((a) => a.ok).length;
        window.__tmLatestCardData = {
            userName: userName || 'Invitado',
            levelNum, levelTitle, totalXp, unlockedCount, totalBadges: achievements.length,
            eye: vcData.dominantEye || 'auto',
            vcClass: vcData.visionResult ? vcData.visionResult.classification : 'Sin calibrar',
            examTotal, examLevel: stats.examen.sub,
            straightCenter: st.center || 0, straightTotal: stTotal,
            flashBest: flash.bestScore || 0, trainTasks, trainStreak
        };
        checkBackupReminder(totalXp);
        populateCoachCompareSelectors();
        // Actualizar Hero Card moderno con nivel, saludo y progreso de XP
        const heroLvl = document.getElementById('hero-level-pill');
        const heroGreet = document.getElementById('hero-player-greeting');
        const heroNext = document.getElementById('hero-xp-next');
        const heroBar = document.getElementById('hero-xp-bar');
        if (heroLvl) heroLvl.textContent = `🏆 Nivel ${levelNum} • ${totalXp} XP`;
        if (heroGreet) heroGreet.textContent = `Hola, ${userName || 'Invitado'} (${levelTitle})`;
        if (heroNext) heroNext.textContent = `${300 - (totalXp % 300)} XP para Nivel ${levelNum + 1}`;
        if (heroBar) heroBar.style.width = `${levelPct}%`;
        sumEl.textContent = `Nivel ${levelNum} (${levelTitle}) • ${totalXp} XP acumulados • ${unlockedCount}/${achievements.length} logros desbloqueados`;
        if (lvlEl) lvlEl.textContent = `Nivel ${levelNum} — ${levelTitle}`;
        if (xpEl) xpEl.textContent = `${totalXp} XP • ${unlockedCount}/${achievements.length} Logros`;
        if (barEl) barEl.style.width = `${levelPct}%`;

        document.querySelectorAll('.tm-gam-filter').forEach((btn) => {
            const active = btn.dataset.gamFilter === currentGamFilter;
            btn.className = `tm-gam-filter px-2.5 py-1 rounded-lg font-bold text-[11px] transition-colors ${active ? 'bg-emerald-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-white'}`;
        });

        const visibleMods = currentGamFilter === 'all' ? modCards : modCards.filter((m) => m.id === currentGamFilter);
        modsEl.innerHTML = '';
        visibleMods.forEach((m) => {
            const c = document.createElement('div');
            c.className = 'tm-dark-surface bg-slate-900/90 rounded-xl p-2.5 border border-slate-700 flex flex-col justify-between gap-1.5';
            c.innerHTML = `
                <div>
                    <div class="flex items-center justify-between">
                        <span class="font-bold text-white text-xs">${m.icon} ${m.name}</span>
                        <span class="font-mono font-black text-[11px] text-amber-300">${m.xp} XP</span>
                    </div>
                    <p class="text-[10px] text-slate-300 mt-1">${m.metric}</p>
                </div>
                <button type="button" class="w-full py-1 rounded-lg bg-slate-800 hover:bg-emerald-600 text-white font-bold text-[10px]">▶ Practicar</button>
            `;
            c.querySelector('button').addEventListener('click', () => abrirModulo(m.id, true, m.action));
            modsEl.appendChild(c);
        });

        const visibleBadges = currentGamFilter === 'all' ? achievements : achievements.filter((a) => a.mod === currentGamFilter);
        badgesEl.innerHTML = '';
        visibleBadges.forEach((a) => {
            const b = document.createElement('div');
            b.className = `tm-dark-surface rounded-xl p-2 border flex items-center gap-2 ${
                a.ok ? 'bg-emerald-950/85 border-emerald-400/70' : 'bg-slate-900/70 border-slate-700/70 opacity-65'
            }`;
            b.innerHTML = `
                <span class="text-lg shrink-0">${a.ok ? a.icon : '🔒'}</span>
                <div class="min-w-0">
                    <p class="font-bold text-[11px] ${a.ok ? 'text-emerald-300' : 'text-slate-300'} truncate">${a.title}</p>
                    <p class="text-[10px] text-slate-300 leading-tight">${a.desc}</p>
                </div>
            `;
            badgesEl.appendChild(b);
        });
    }

    // --- Modo Entrenador: Comparador de 2 Jugadores ---
    function computePlayerSnapshot(name) {
        const safeRead = (k, fb) => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch (e) { return fb; } };
        const vc = readUserScoped('tiroMaestro_tecnica_realism', name, {});
        const aim = readUserScoped('tiroMaestro_aim_trainer', name, {});
        const flash = readUserScoped('tiroMaestro_diamantes_flashcards', name, { bestScore: 0, sessions: 0 });
        const buScores = safeRead(`bu_scores_${name}`, {});
        const examTotal = buScores && typeof buScores === 'object'
            ? Object.values(buScores).reduce((a, v) => a + ((typeof v === 'object' && v !== null) ? (Number(v.score) || 0) : (Number(v) || 0)), 0)
            : 0;
        const trainAll = safeRead('tiroMaestroProfiles_v1', {});
        const tKey = Object.keys(trainAll).find((k) => k.toLowerCase() === String(name).toLowerCase());
        const tProg = (tKey && trainAll[tKey] && trainAll[tKey].progress) || {};
        const trainTasks = Object.entries(tProg).filter(([k, v]) => v === true && k.startsWith('w')).length;
        const st = aim.straightTest || { left: 0, center: 0, right: 0, evaluatedShots: 0 };
        const stTotal = (st.left || 0) + (st.center || 0) + (st.right || 0);
        const xp = (flash.sessions || 0) * 30 + (flash.bestScore || 0) * 15 + examTotal * 3 + (Number(tProg.points) || trainTasks * 10)
                 + (vc.visionResult ? 120 : 0) + (vc.drillBestReps || 0) * 20 + (st.center || 0) * 15 + (st.evaluatedShots || 0) * 25;
        const level = Math.floor(xp / 300) + 1;
        return {
            name, xp, level, examTotal, trainTasks,
            eye: vc.dominantEye || 'auto',
            vcText: vc.visionResult ? vc.visionResult.classification : 'Sin calibrar',
            straight: `${st.center || 0}/${stTotal}`,
            flashBest: `${flash.bestScore || 0}/10`
        };
    }

    function populateCoachCompareSelectors() {
        const selA = document.getElementById('gam-compare-a');
        const selB = document.getElementById('gam-compare-b');
        if (!selA || !selB || !Profile) return;
        const users = Profile.getState().users || [];
        const prevA = selA.value, prevB = selB.value;
        selA.innerHTML = ''; selB.innerHTML = '';
        users.forEach((u, idx) => {
            const oA = document.createElement('option'); oA.value = u; oA.textContent = u;
            const oB = document.createElement('option'); oB.value = u; oB.textContent = u;
            if (prevA ? prevA === u : idx === 0) oA.selected = true;
            if (prevB ? prevB === u : idx === Math.min(1, users.length - 1)) oB.selected = true;
            selA.appendChild(oA); selB.appendChild(oB);
        });
    }

    const btnGamCompare = document.getElementById('btn-gam-compare');
    if (btnGamCompare) {
        btnGamCompare.addEventListener('click', () => {
            const selA = document.getElementById('gam-compare-a');
            const selB = document.getElementById('gam-compare-b');
            const out = document.getElementById('gam-compare-result');
            if (!selA || !selB || !out || !selA.value || !selB.value) return;
            const a = computePlayerSnapshot(selA.value);
            const b = computePlayerSnapshot(selB.value);
            const cardHtml = (p, opp) => `
                <div class="bg-slate-950/90 rounded-xl p-2.5 border ${p.xp >= opp.xp ? 'border-emerald-400' : 'border-slate-700'} space-y-1">
                    <div class="flex items-center justify-between">
                        <strong class="text-white text-xs">🎱 ${p.name}</strong>
                        <span class="font-mono font-black text-amber-300">Nv.${p.level} • ${p.xp} XP</span>
                    </div>
                    <p class="text-slate-300">👁️ Ojo Dom.: <strong class="text-emerald-300">${String(p.eye).toUpperCase()}</strong> (${p.vcText})</p>
                    <p class="text-slate-300">📝 Examen: <strong>${p.examTotal} pts</strong> • 🎯 Rectos: <strong>${p.straight}</strong></p>
                    <p class="text-slate-300">💎 Flashcards: <strong>${p.flashBest}</strong> • 🎱 Entreno: <strong>${p.trainTasks} tareas</strong></p>
                </div>
            `;
            out.innerHTML = cardHtml(a, b) + cardHtml(b, a);
            out.classList.remove('hidden');
        });
    }

    // --- Instalador Minimalista PWA (Android, iPhone y PC — detección real sin caché fija) ---
    let deferredInstallPrompt = null;
    const installBtns = [
        document.getElementById('btn-install-pwa'),
        document.getElementById('btn-install-pwa-mob'),
        document.getElementById('btn-install-pwa-header-mob')
    ].filter(Boolean);
    const modalInstallGuide = document.getElementById('modal-install-guide');
    const installGuideSteps = document.getElementById('install-guide-steps');
    const installGuideSub = document.getElementById('install-guide-sub');
    const btnCloseInstallGuide = document.getElementById('btn-close-install-guide');
    const btnInstallGuideOk = document.getElementById('btn-install-guide-ok');

    const ua = navigator.userAgent || '';
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);

    function isRunningAsInstalledApp() {
        return window.matchMedia('(display-mode: standalone)').matches
            || window.matchMedia('(display-mode: minimal-ui)').matches
            || window.navigator.standalone === true
            || (document.referrer && document.referrer.startsWith('android-app://'));
    }

    function setInstallButtonsVisible(visible) {
        installBtns.forEach((b) => b.classList.toggle('hidden', !visible));
    }

    async function refreshInstallAvailability() {
        // 1. Si ya está abierta como app instalada -> ocultar siempre
        if (isRunningAsInstalledApp()) {
            setInstallButtonsVisible(false);
            return;
        }
        // 2. En Android/Chrome comprobar en tiempo real si la PWA está instalada (si se desinstaló, vuelve a salir)
        if (typeof navigator.getInstalledRelatedApps === 'function') {
            try {
                const related = await navigator.getInstalledRelatedApps();
                if (Array.isArray(related) && related.length > 0) {
                    setInstallButtonsVisible(false);
                    return;
                }
            } catch (e) {}
        }
        // 3. Mostrar botón minimalista si hay prompt nativo o si es móvil (Android / iPhone) sin instalar
        const canOffer = Boolean(deferredInstallPrompt) || isIOS || isAndroid;
        setInstallButtonsVisible(canOffer);
    }

    function openInstallGuide() {
        if (!modalInstallGuide || !installGuideSteps) return;
        if (isIOS) {
            if (installGuideSub) installGuideSub.textContent = 'iPhone / iPad (Safari)';
            installGuideSteps.innerHTML = `
                <div class="flex items-start gap-2.5">
                    <span class="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 font-black flex items-center justify-center shrink-0">1</span>
                    <p>Toca el botón <strong>Compartir</strong> <span class="inline-block px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-bold">⬆️</span> en la barra de Safari.</p>
                </div>
                <div class="flex items-start gap-2.5">
                    <span class="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 font-black flex items-center justify-center shrink-0">2</span>
                    <p>Selecciona <strong>“Agregar a inicio”</strong> y pulsa <strong>Agregar</strong>. Se abrirá como app directa sin navegador.</p>
                </div>
            `;
        } else {
            if (installGuideSub) installGuideSub.textContent = 'Android (Chrome / Edge)';
            installGuideSteps.innerHTML = `
                <div class="flex items-start gap-2.5">
                    <span class="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 font-black flex items-center justify-center shrink-0">1</span>
                    <p>Toca el menú <span class="inline-block px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-bold">⋮</span> en la esquina superior del navegador.</p>
                </div>
                <div class="flex items-start gap-2.5">
                    <span class="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 font-black flex items-center justify-center shrink-0">2</span>
                    <p>Toca <strong>“Instalar aplicación”</strong> o <strong>“Agregar a pantalla principal”</strong> para abrir Tiro Maestro directo como app.</p>
                </div>
            `;
        }
        modalInstallGuide.classList.remove('hidden');
    }

    const closeInstallGuide = () => { if (modalInstallGuide) modalInstallGuide.classList.add('hidden'); };
    if (btnCloseInstallGuide) btnCloseInstallGuide.addEventListener('click', closeInstallGuide);
    if (btnInstallGuideOk) btnInstallGuideOk.addEventListener('click', closeInstallGuide);

    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredInstallPrompt = e;
        refreshInstallAvailability();
    });

    window.addEventListener('appinstalled', () => {
        deferredInstallPrompt = null;
        setInstallButtonsVisible(false);
        closeInstallGuide();
        showToast('✅ Tiro Maestro instalada. Ábrela directo desde tu inicio.');
    });

    const handleInstallClick = async () => {
        if (deferredInstallPrompt) {
            deferredInstallPrompt.prompt();
            try {
                const choice = await deferredInstallPrompt.userChoice;
                if (choice && choice.outcome === 'accepted') {
                    deferredInstallPrompt = null;
                    setInstallButtonsVisible(false);
                }
            } catch (e) {}
            return;
        }
        openInstallGuide();
    };
    installBtns.forEach((b) => b.addEventListener('click', handleInstallClick));

    try {
        const dm = window.matchMedia('(display-mode: standalone)');
        if (dm && dm.addEventListener) dm.addEventListener('change', refreshInstallAvailability);
    } catch (e) {}
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshInstallAvailability(); });
    window.addEventListener('focus', refreshInstallAvailability);
    refreshInstallAvailability();

    // --- Navegación Inferior Nativa (Móvil / Tablet < 1024px) ---
    let activeMobTab = 'home';
    function setMobileTab(tabName) {
        activeMobTab = tabName || 'home';
        document.querySelectorAll('.tm-mob-section').forEach((sec) => {
            sec.classList.toggle('tm-mob-active', sec.dataset.mobTab === activeMobTab);
        });
        document.querySelectorAll('.tm-bnav-btn').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.navTab === activeMobTab);
        });
        if (activeMobTab === 'plan') {
            const gb = document.getElementById('gam-hub-body');
            if (gb && gb.classList.contains('hidden')) {
                gb.classList.remove('hidden');
                const tg = document.getElementById('btn-toggle-gam');
                if (tg) tg.textContent = '▲ Ocultar';
            }
        }
        if (elements.menuContainer) elements.menuContainer.scrollTo({ top: 0, behavior: 'smooth' });
    }
    document.querySelectorAll('.tm-bnav-btn').forEach((btn) => {
        btn.addEventListener('click', () => setMobileTab(btn.dataset.navTab));
    });
    setMobileTab('home');

    // Conectar controles de la pestaña Más y Header Móvil con las acciones globales
    const bindClick = (id, fn) => { const n = document.getElementById(id); if (n) n.addEventListener('click', fn); };
    bindClick('btn-theme-mob', toggleTheme);
    bindClick('btn-theme-more', toggleTheme);
    bindClick('btn-audio-more', toggleAudio);
    bindClick('btn-export-mob', () => { if (elements.btnExport) elements.btnExport.click(); });
    bindClick('btn-import-mob', () => { if (elements.inputRestore) elements.inputRestore.click(); });
    bindClick('btn-reset-mob', () => { const b = document.getElementById('btn-reset-all-modules'); if (b) b.click(); });
    bindClick('btn-logout-mob', () => { const b = document.getElementById('btn-logout-shell'); if (b) b.click(); });
    bindClick('btn-logout-more', () => { const b = document.getElementById('btn-logout-shell'); if (b) b.click(); });

    // --- UI: Tarjetas y Navegación ---
    function renderMenuCards() {
        if (!elements.modulesGrid) return;
        elements.modulesGrid.innerHTML = '';

        modules.forEach((mod, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            const isLastOdd = idx === modules.length - 1;
            btn.className = `tm-card ${isLastOdd ? 'tm-card-last' : ''} p-4 sm:p-5 rounded-2xl shadow-lg flex flex-col items-center justify-center text-center border-t-4 ${mod.borderClass} active:scale-95 transition-all`;
            btn.dataset.moduleId = mod.id;
            btn.innerHTML = `
                <span class="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-2xl sm:text-3xl mb-2 shrink-0 shadow-sm" aria-hidden="true">${mod.icon}</span>
                <div class="min-w-0">
                    <h2 class="text-sm sm:text-base font-extrabold text-slate-800 mb-0.5 leading-tight">${mod.title}</h2>
                    <p class="text-[11px] sm:text-xs text-slate-500 leading-snug">${mod.description}</p>
                </div>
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

    let xpBeforeModule = null;
    function playShellChime() {
        if (Settings && Settings.get().audioMuted) return;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        try {
            const ctx = new AC();
            const now = ctx.currentTime;
            [523.25, 659.25, 783.99].forEach((freq, i) => {
                const o = ctx.createOscillator(), g = ctx.createGain();
                o.type = 'sine'; o.frequency.value = freq;
                g.gain.setValueAtTime(0.09, now + i * 0.08);
                g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.22);
                o.connect(g); g.connect(ctx.destination);
                o.start(now + i * 0.08); o.stop(now + i * 0.08 + 0.24);
            });
        } catch (e) {}
    }

    function abrirModulo(id, updateHash = true, action = '') {
        const mod = getModuleById(id);
        if (!mod) return;

        xpBeforeModule = window.__tmLatestCardData ? window.__tmLatestCardData.totalXp : null;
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

        // Actualizar estadísticas del dashboard con lo recién hecho en el módulo y mostrar Resumen Post-Sesión de XP
        refreshProfileAndDashboard();
        if (xpBeforeModule !== null && window.__tmLatestCardData) {
            const deltaXp = window.__tmLatestCardData.totalXp - xpBeforeModule;
            if (deltaXp > 0) {
                const rem = 300 - (window.__tmLatestCardData.totalXp % 300);
                playShellChime();
                showToast(`🏆 +${deltaXp} XP ganados • Nivel ${window.__tmLatestCardData.levelNum} (faltan ${rem} XP para subir)`);
            }
            xpBeforeModule = null;
        }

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

    function alternarPantallaCompleta(hideShellFab = false) {
        elements.barraSuperior.classList.add('hidden');
        if (hideShellFab === true) {
            elements.btnSalirFullscreen.classList.add('hidden');
        } else {
            elements.btnSalirFullscreen.classList.remove('hidden');
        }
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

    // Motor de Voz Español (Mobile-safe: Android Chrome / iOS Safari / WebView)
    let tmVoices = [];
    let tmActiveUtt = null;
    let tmSpeechUnlocked = false;
    function loadTmVoices() {
        if (typeof window.speechSynthesis === 'undefined') return;
        try { tmVoices = window.speechSynthesis.getVoices() || []; } catch (e) {}
    }
    if (typeof window.speechSynthesis !== 'undefined') {
        loadTmVoices();
        window.speechSynthesis.onvoiceschanged = loadTmVoices;
    }
    function pickSpanishVoice() {
        if (!tmVoices.length) loadTmVoices();
        return tmVoices.find((v) => /^es-(CO|MX|US|ES|419)/i.test(v.lang))
            || tmVoices.find((v) => /^es/i.test(v.lang))
            || null;
    }
    function unlockTopSpeech() {
        if (tmSpeechUnlocked || typeof window.speechSynthesis === 'undefined') return;
        tmSpeechUnlocked = true;
        try {
            loadTmVoices();
            const u = new SpeechSynthesisUtterance('');
            u.volume = 0;
            u.lang = 'es-ES';
            window.speechSynthesis.speak(u);
        } catch (e) {}
    }
    document.addEventListener('pointerdown', unlockTopSpeech, { once: true, passive: true });
    document.addEventListener('touchstart', unlockTopSpeech, { once: true, passive: true });

    function speakTopSpanish(text, force = false) {
        if (!text || typeof window.speechSynthesis === 'undefined') return;
        if (Settings && Settings.get().audioMuted) return;
        const synth = window.speechSynthesis;
        const doSpeak = () => {
            try {
                if (synth.paused) synth.resume();
                const u = new SpeechSynthesisUtterance(String(text));
                const v = pickSpanishVoice();
                if (v) u.voice = v;
                u.lang = v ? v.lang : 'es-ES';
                u.rate = 1.02;
                u.volume = 1;
                tmActiveUtt = u;
                u.onend = u.onerror = () => { if (tmActiveUtt === u) tmActiveUtt = null; };
                synth.speak(u);
            } catch (e) {}
        };
        try {
            if (force && (synth.speaking || synth.pending)) {
                synth.cancel();
                // Pausa de 70ms para evitar el bug de Chrome Android donde cancel() mata el siguiente speak()
                setTimeout(doSpeak, 70);
            } else {
                doSpeak();
            }
        } catch (e) {}
    }

    // Puente de comunicación con los módulos internos
    window.addEventListener('message', (event) => {
        const data = event.data;
        if (!data || typeof data !== 'object') return;
        if (data.type === 'tiro-maestro:navigate' && data.moduleId) {
            abrirModulo(data.moduleId);
        } else if (data.type === 'tiro-maestro:immersive') {
            if (data.active) {
                alternarPantallaCompleta(!!data.hideShellFab);
            } else {
                salirPantallaCompleta();
            }
        } else if (data.type === 'tiro-maestro:speak' && data.text) {
            speakTopSpanish(data.text, !!data.force);
        } else if (data.type === 'tiro-maestro:speak-cancel') {
            try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
        } else if (data.type === 'tiro-maestro:open-entry') {
            volverAlMenu();
            openEntryGate(true);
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
            navigator.serviceWorker.register('./sw.js').then((reg) => {
                if (reg && typeof reg.update === 'function') reg.update().catch(() => {});
            }).catch(() => {});
        });
    }

    // --- Portal Único de Entrada de Usuario (Inicio) ---
    const entryModal = document.getElementById('modal-entry-gate');
    const entryCloseBtn = document.getElementById('btn-close-entry-gate');
    const entryUsersSection = document.getElementById('entry-users-section');
    const entryUsersSelect = document.getElementById('entry-users-select');
    const entryEnterBtn = document.getElementById('btn-entry-enter');
    const entryDeleteBtn = document.getElementById('btn-entry-delete');
    const entryFormNew = document.getElementById('form-entry-new');
    const entryInputNew = document.getElementById('input-entry-new');
    const entryGuestBtn = document.getElementById('btn-entry-guest');
    const entryRestoreBtn = document.getElementById('btn-entry-restore');

    let hasEnteredSession = false;
    function setMenuLocked(locked) {
        if (!elements.menuContainer) return;
        elements.menuContainer.classList.toggle('tm-locked', !!locked);
    }

    function completeEntry(name, isGuest = false) {
        if (Profile) {
            Profile.setActiveUser(name);
        }
        hasEnteredSession = true;
        setMenuLocked(false);
        if (entryModal) entryModal.classList.add('hidden');
        refreshProfileAndDashboard();
        showToast(isGuest ? 'Sesión iniciada como Invitado' : `Bienvenido, ${name}`);
    }

    function openEntryGate(allowClose = false) {
        if (!entryModal || !Profile) return;
        const st = Profile.getState();
        const savedUsers = (st.users || []).filter((u) => u && u.toLowerCase() !== 'invitado');

        if (entryCloseBtn) entryCloseBtn.classList.remove('hidden');

        if (entryUsersSection && entryUsersSelect) {
            entryUsersSection.classList.toggle('hidden', savedUsers.length === 0);
            entryUsersSelect.innerHTML = '';
            savedUsers.forEach((u) => {
                const opt = document.createElement('option');
                opt.value = u;
                opt.textContent = u;
                if (st.activeUser && st.activeUser.toLowerCase() === u.toLowerCase()) opt.selected = true;
                entryUsersSelect.appendChild(opt);
            });
        }
        if (entryInputNew) entryInputNew.value = '';
        entryModal.classList.remove('hidden');
    }

    if (entryEnterBtn && entryUsersSelect) {
        entryEnterBtn.addEventListener('click', () => {
            const chosen = entryUsersSelect.value;
            if (chosen) completeEntry(chosen, false);
        });
    }
    if (entryDeleteBtn && entryUsersSelect) {
        entryDeleteBtn.addEventListener('click', () => {
            const chosen = entryUsersSelect.value;
            if (!chosen) return;
            if (window.confirm(`¿Eliminar el perfil "${chosen}" de toda la plataforma?`)) {
                Profile.deleteUser(chosen);
                refreshProfileAndDashboard();
                openEntryGate(true);
            }
        });
    }

    // Reproducir Intro de 5 segundos y luego abrir el Portal Único de Entrada
    function playIntroThenEntry() {
        if (entryModal) entryModal.classList.add('hidden');
        let overlay = document.getElementById('tm-intro-screen');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'tm-intro-screen';
            overlay.className = 'tm-intro-overlay';
            overlay.setAttribute('aria-label', 'Bienvenida Tiro Maestro');
            overlay.innerHTML = `
                <div class="tm-intro-content">
                    <div class="tm-intro-logo-wrap">
                        <img src="./assets/img/ICO.jpeg" alt="Tiro Maestro" class="tm-intro-logo">
                    </div>
                    <p class="tm-intro-kicker">Plataforma Integral de Billar</p>
                    <h1 class="tm-intro-title">Tiro Maestro</h1>
                    <div class="tm-intro-bar"><div class="tm-intro-bar-fill"></div></div>
                    <p class="tm-intro-credits">Creado y desarrollado por <strong>Juan Miguel Rios Redondo</strong></p>
                </div>
            `;
            document.body.prepend(overlay);
        }
        setTimeout(() => {
            overlay.classList.add('tm-intro-hide');
            setTimeout(() => {
                if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
                if (!hasEnteredSession) {
                    openEntryGate(false);
                }
            }, 700);
        }, 5000);
    }

    // Cerrar con X: si aún NO ha iniciado sesión con un usuario, vuelve al Intro (solo se entra con un usuario)
    if (entryCloseBtn) {
        entryCloseBtn.addEventListener('click', () => {
            if (!hasEnteredSession) {
                playIntroThenEntry();
            } else {
                entryModal.classList.add('hidden');
            }
        });
    }

    // Botón Cerrar Sesión (barra superior): cambia de usuario mediante el Portal Único
    const btnLogoutShell = document.getElementById('btn-logout-shell');
    if (btnLogoutShell) {
        btnLogoutShell.addEventListener('click', () => {
            hasEnteredSession = false;
            if (activeModuleId) volverAlMenu();
            setMenuLocked(true);
            openEntryGate(false);
        });
    }

    // En celulares (Android/iOS bfcache), al reabrir o restaurar la app desde memoria, exigir Modal de Entrada
    window.addEventListener('pageshow', (event) => {
        if (event.persisted) {
            hasEnteredSession = false;
            if (activeModuleId) volverAlMenu();
            setMenuLocked(true);
            openEntryGate(false);
        }
    });

    // Botón Reiniciar Todo (reinicia todos los módulos para el jugador activo)
    const btnResetAllModules = document.getElementById('btn-reset-all-modules');
    if (btnResetAllModules) {
        btnResetAllModules.addEventListener('click', () => {
            if (!Profile) return;
            const cur = Profile.getState().activeUser || 'Invitado';
            if (!window.confirm(`¿Reiniciar TODO el progreso de "${cur}" en todos los módulos (Examen, Entrenamientos, Centro de Visión, Tiros Rectos y Diamantes)? Esta acción no se puede deshacer.`)) return;
            Profile.resetUserProgress(cur);
            refreshProfileAndDashboard();
            showToast(`Progreso reiniciado por completo para ${cur}`);
        });
    }

    // Exportar Tarjeta de Jugador PNG (compartible)
    function exportPlayerCardPng() {
        const d = window.__tmLatestCardData;
        if (!d) return;
        const c = document.createElement('canvas');
        c.width = 960; c.height = 540;
        const ctx = c.getContext('2d');
        const bg = ctx.createLinearGradient(0, 0, 960, 540);
        bg.addColorStop(0, '#022c22'); bg.addColorStop(0.55, '#0f172a'); bg.addColorStop(1, '#1e1b4b');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, 960, 540);
        ctx.strokeStyle = '#34d399'; ctx.lineWidth = 6; ctx.strokeRect(14, 14, 932, 512);

        ctx.fillStyle = '#34d399'; ctx.font = 'bold 18px sans-serif';
        ctx.fillText('TIRO MAESTRO — TARJETA OFICIAL DE JUGADOR', 44, 62);
        ctx.fillStyle = '#facc15'; ctx.font = '900 44px sans-serif';
        ctx.fillText(d.userName.toUpperCase(), 44, 118);
        ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 22px sans-serif';
        ctx.fillText(`Nivel ${d.levelNum} (${d.levelTitle})  •  ${d.totalXp} XP  •  ${d.unlockedCount}/${d.totalBadges} Logros`, 44, 156);

        const boxes = [
            { t: 'OJO DOMINANTE / VISIÓN', v: `${String(d.eye).toUpperCase()}`, s: d.vcClass, col: '#34d399' },
            { t: 'EXAMEN POOL', v: `${d.examTotal} pts`, s: d.examLevel, col: '#38bdf8' },
            { t: 'TIROS RECTOS', v: `${d.straightCenter}/${d.straightTotal}`, s: 'Al centro en cámara', col: '#facc15' },
            { t: 'DIAMANTES (5-10s)', v: `${d.flashBest}/10`, s: `Entreno: ${d.trainTasks} tareas • ${d.trainStreak}🔥`, col: '#c084fc' }
        ];
        boxes.forEach((b, i) => {
            const col = i % 2, row = Math.floor(i / 2);
            const x = 44 + col * 448, y = 192 + row * 128;
            ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
            ctx.fillRect(x, y, 424, 108);
            ctx.strokeStyle = b.col; ctx.lineWidth = 2; ctx.strokeRect(x, y, 424, 108);
            ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 13px sans-serif'; ctx.fillText(b.t, x + 18, y + 28);
            ctx.fillStyle = b.col; ctx.font = '900 30px sans-serif'; ctx.fillText(b.v, x + 18, y + 66);
            ctx.fillStyle = '#cbd5e1'; ctx.font = '14px sans-serif'; ctx.fillText(String(b.s).slice(0, 42), x + 18, y + 92);
        });

        ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 14px sans-serif';
        ctx.fillText(`© ${new Date().getFullYear()} Tiro Maestro • Desarrollado por Juan Miguel Rios Redondo • ${new Date().toLocaleDateString()}`, 44, 496);

        const a = document.createElement('a');
        a.download = `tiro-maestro-tarjeta-${d.userName.toLowerCase().replace(/\s+/g, '-')}.png`;
        a.href = c.toDataURL('image/png');
        a.click();
        showToast('Tarjeta PNG descargada');
    }
    const btnExportCard = document.getElementById('btn-export-player-card');
    if (btnExportCard) btnExportCard.addEventListener('click', exportPlayerCardPng);

    // Recordatorio de Respaldo cada 7 días
    function checkBackupReminder(totalXp) {
        const banner = document.getElementById('tm-backup-reminder');
        if (!banner) return;
        const last = Number(localStorage.getItem('tiroMaestro_last_backup') || 0);
        const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
        const due = totalXp > 0 && (!last || (Date.now() - last) >= sevenDaysMs);
        banner.classList.toggle('hidden', !due);
    }
    const btnRemBackup = document.getElementById('btn-reminder-backup');
    const btnRemDismiss = document.getElementById('btn-reminder-dismiss');
    if (btnRemBackup) {
        btnRemBackup.addEventListener('click', () => {
            if (Profile) {
                const count = Profile.exportAllBackup();
                showToast(`Respaldo guardado (${count} registros)`);
                const banner = document.getElementById('tm-backup-reminder');
                if (banner) banner.classList.add('hidden');
            }
        });
    }
    if (btnRemDismiss) {
        btnRemDismiss.addEventListener('click', () => {
            try { localStorage.setItem('tiroMaestro_last_backup', String(Date.now())); } catch (e) {}
            const banner = document.getElementById('tm-backup-reminder');
            if (banner) banner.classList.add('hidden');
        });
    }

    if (entryFormNew) {
        entryFormNew.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = entryInputNew ? entryInputNew.value.trim() : '';
            if (!name) return;
            completeEntry(name, false);
        });
    }
    if (entryGuestBtn) {
        entryGuestBtn.addEventListener('click', () => completeEntry('Invitado', true));
    }
    if (entryRestoreBtn && elements.inputRestore) {
        entryRestoreBtn.addEventListener('click', () => elements.inputRestore.click());
    }
    if (elements.btnNewPlayer) {
        elements.btnNewPlayer.addEventListener('click', (e) => {
            e.stopImmediatePropagation();
            if (elements.modalNewPlayer) elements.modalNewPlayer.classList.add('hidden');
            openEntryGate(true);
        }, true);
    }

    // Intro obligatorio de 5 segundos (sin opción de omitir) -> luego abre Portal Único de Entrada
    const introScreen = document.getElementById('tm-intro-screen');
    if (introScreen) {
        playIntroThenEntry();
    } else if (!hasEnteredSession) {
        openEntryGate(false);
    }

    // Toggle del Plan Semanal Automático y Centro de Gamificación Global
    const btnTogglePlan = document.getElementById('btn-toggle-plan');
    const weeklyPlanGrid = document.getElementById('weekly-plan-grid');
    if (btnTogglePlan && weeklyPlanGrid) {
        btnTogglePlan.addEventListener('click', () => {
            const hidden = weeklyPlanGrid.classList.toggle('hidden');
            btnTogglePlan.textContent = hidden ? '👁️ Ver Plan (7 días)' : '▲ Ocultar Plan';
        });
    }
    const btnToggleGam = document.getElementById('btn-toggle-gam');
    const gamHubBody = document.getElementById('gam-hub-body');
    if (btnToggleGam && gamHubBody) {
        btnToggleGam.addEventListener('click', () => {
            const hidden = gamHubBody.classList.toggle('hidden');
            btnToggleGam.textContent = hidden ? '🏅 Ver Progreso y Logros' : '▲ Ocultar Gamificación';
        });
    }
    document.querySelectorAll('.tm-gam-filter').forEach((btn) => {
        btn.addEventListener('click', () => {
            currentGamFilter = btn.dataset.gamFilter || 'all';
            refreshProfileAndDashboard();
        });
    });

    // Inicialización: abrir siempre en el Inicio de Tiro Maestro
    if (window.location.hash) {
        try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) {}
    }
    renderClothPicker();
    refreshSettingsButtons();
    refreshProfileAndDashboard();
    renderMenuCards();
    renderQuickNav();

    window.TiroMaestro = {
        abrirModulo,
        volverAlMenu,
        recargarModulo,
        alternarPantallaCompleta,
        salirPantallaCompleta,
        refreshProfileAndDashboard
    };
})();
