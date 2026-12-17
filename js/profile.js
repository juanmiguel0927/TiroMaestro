/* ==========================================
   TIRO MAESTRO - PERFIL ÚNICO, RESPALDO Y DASHBOARD
   ========================================== */

(function () {
    const PROFILE_KEY = 'tiroMaestro_profile';

    const BU_LEVELS = [
        { score: 0, label: 'Recreativo' },
        { score: 55, label: 'Principiante' },
        { score: 85, label: 'Intermedio' },
        { score: 110, label: 'Avanzado' },
        { score: 140, label: 'Experto' },
        { score: 165, label: 'Semiprofesional' },
        { score: 185, label: 'Profesional' }
    ];

    function safeJson(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (e) {
            return fallback;
        }
    }

    function discoverUsers() {
        const set = new Set();

        const unified = safeJson(PROFILE_KEY, { activeUser: null, users: [] });
        (unified.users || []).forEach((u) => { if (u && typeof u === 'string') set.add(u.trim()); });
        if (unified.activeUser) set.add(unified.activeUser.trim());

        // Entrenamiento
        const trainProfiles = safeJson('tiroMaestroProfiles_v1', {});
        Object.keys(trainProfiles).forEach((name) => { if (name) set.add(name.trim()); });

        // Examen Pool
        const buList = safeJson('bu_users_list', []);
        buList.forEach((name) => { if (name && typeof name === 'string') set.add(name.trim()); });
        const buCurrent = localStorage.getItem('bu_current_user');
        if (buCurrent) set.add(buCurrent.trim());

        // Técnica
        const tmUsers = safeJson('tm_users', []);
        if (Array.isArray(tmUsers)) {
            tmUsers.forEach((u) => { if (u && u.name) set.add(String(u.name).trim()); });
        }

        const users = Array.from(set).filter(Boolean).sort((a, b) => a.localeCompare(b, 'es'));
        const activeUser = unified.activeUser && users.includes(unified.activeUser)
            ? unified.activeUser
            : (buCurrent && users.includes(buCurrent) ? buCurrent : (users[0] || null));

        return { activeUser, users };
    }

    function saveState(state) {
        try {
            localStorage.setItem(PROFILE_KEY, JSON.stringify(state));
        } catch (e) {}
    }

    function syncUserToModules(name) {
        if (!name) return;
        try {
            // Sincronizar con Examen Pool
            localStorage.setItem('bu_current_user', name);
            const buList = safeJson('bu_users_list', []);
            if (!buList.includes(name)) {
                buList.push(name);
                localStorage.setItem('bu_users_list', JSON.stringify(buList));
            }

            // Sincronizar con Técnica
            const tmUsers = safeJson('tm_users', []);
            if (Array.isArray(tmUsers) && !tmUsers.some((u) => u && u.name && u.name.toLowerCase() === name.toLowerCase())) {
                tmUsers.push({ id: Date.now(), name, progress: {}, notes: {} });
                localStorage.setItem('tm_users', JSON.stringify(tmUsers));
            }

            // Sincronizar con Entrenamientos
            const trainProfiles = safeJson('tiroMaestroProfiles_v1', {});
            const existsTrain = Object.keys(trainProfiles).some((k) => k.toLowerCase() === name.toLowerCase());
            if (!existsTrain) {
                trainProfiles[name] = {
                    config: { selectedDays: ['Lunes', 'Miércoles', 'Viernes'] },
                    progress: { points: 0, level: 1 }
                };
                localStorage.setItem('tiroMaestroProfiles_v1', JSON.stringify(trainProfiles));
            }
        } catch (e) {}
    }

    function getState() {
        const state = discoverUsers();
        if (state.activeUser) {
            syncUserToModules(state.activeUser);
        }
        saveState(state);
        return state;
    }

    function userSlug(name) {
        const clean = String(name || '').trim().toLowerCase();
        return clean ? clean.replace(/[^a-z0-9áéíóúñ_-]/gi, '_') : '';
    }

    function resetUserProgress(name) {
        const clean = String(name || '').trim();
        if (!clean) return;
        const slug = userSlug(clean);
        try {
            // 1. Examen Pool
            localStorage.removeItem(`bu_scores_${clean}`);
            localStorage.removeItem(`bu_notes_${clean}`);
            localStorage.removeItem(`bu_history_${clean}`);
            // 2. Entrenamientos
            const trainProfiles = safeJson('tiroMaestroProfiles_v1', {});
            Object.keys(trainProfiles).forEach((k) => {
                if (k.toLowerCase() === clean.toLowerCase()) {
                    const days = (trainProfiles[k] && trainProfiles[k].config && trainProfiles[k].config.selectedDays) || ['Lunes', 'Miércoles', 'Viernes'];
                    trainProfiles[k] = { config: { selectedDays: days }, progress: { points: 0, level: 1 } };
                }
            });
            localStorage.setItem('tiroMaestroProfiles_v1', JSON.stringify(trainProfiles));
            // 3. Técnica (curso)
            const tmUsers = safeJson('tm_users', []);
            if (Array.isArray(tmUsers)) {
                tmUsers.forEach((u) => {
                    if (u && u.name && u.name.toLowerCase() === clean.toLowerCase()) {
                        u.progress = {};
                        u.notes = {};
                        u.completedDrills = [];
                    }
                });
                localStorage.setItem('tm_users', JSON.stringify(tmUsers));
            }
            // 4. Centro de Visión, Tiros Rectos y Diamantes (por usuario y base)
            ['tiroMaestro_tecnica_realism', 'tiroMaestro_aim_trainer', 'tiroMaestro_diamantes_flashcards', 'tiroMaestro_diamantes_realism'].forEach((base) => {
                if (slug) localStorage.removeItem(`${base}__${slug}`);
                localStorage.removeItem(base);
            });
            localStorage.removeItem('billarSavedShots');
            localStorage.removeItem('tiroMaestro_bandas_xp');
        } catch (e) {}
    }

    function deleteUser(name) {
        const clean = String(name || '').trim();
        if (!clean) return getState();
        const state = getState();
        state.users = state.users.filter((u) => u.toLowerCase() !== clean.toLowerCase());
        if (state.activeUser && state.activeUser.toLowerCase() === clean.toLowerCase()) {
            state.activeUser = state.users[0] || null;
        }
        saveState(state);
        try {
            // Eliminar en Examen Pool
            const buList = safeJson('bu_users_list', []).filter((u) => String(u).toLowerCase() !== clean.toLowerCase());
            localStorage.setItem('bu_users_list', JSON.stringify(buList));
            if ((localStorage.getItem('bu_current_user') || '').toLowerCase() === clean.toLowerCase()) {
                if (state.activeUser) localStorage.setItem('bu_current_user', state.activeUser);
                else localStorage.removeItem('bu_current_user');
            }
            // Eliminar en Entrenamientos
            const trainProfiles = safeJson('tiroMaestroProfiles_v1', {});
            Object.keys(trainProfiles).forEach((k) => {
                if (k.toLowerCase() === clean.toLowerCase()) delete trainProfiles[k];
            });
            localStorage.setItem('tiroMaestroProfiles_v1', JSON.stringify(trainProfiles));
            // Eliminar en Técnica
            const tmUsers = safeJson('tm_users', []).filter((u) => !(u && u.name && u.name.toLowerCase() === clean.toLowerCase()));
            localStorage.setItem('tm_users', JSON.stringify(tmUsers));
            // Eliminar claves por usuario (Centro de Visión, Tiros Rectos, Flashcards)
            const slug = userSlug(clean);
            if (slug) {
                ['tiroMaestro_tecnica_realism', 'tiroMaestro_aim_trainer', 'tiroMaestro_diamantes_flashcards', 'tiroMaestro_diamantes_realism'].forEach((base) => {
                    localStorage.removeItem(`${base}__${slug}`);
                });
            }
        } catch (e) {}
        return state;
    }

    function setActiveUser(name) {
        const clean = String(name || '').trim();
        const state = getState();
        if (!clean) {
            state.activeUser = null;
            saveState(state);
            return state;
        }
        if (!state.users.includes(clean)) {
            state.users.push(clean);
            state.users.sort((a, b) => a.localeCompare(b, 'es'));
        }
        state.activeUser = clean;
        saveState(state);
        syncUserToModules(clean);
        return state;
    }

    function getBuRatingLabel(score) {
        let label = BU_LEVELS[0].label;
        for (const lvl of BU_LEVELS) {
            if (score >= lvl.score) label = lvl.label;
        }
        return label;
    }

    function getDashboardStats(userName) {
        // 1. Sistema de Diamantes (global)
        const savedShots = safeJson('billarSavedShots', []);
        const diamantesCount = Array.isArray(savedShots) ? savedShots.length : 0;

        // 2. Examen Pool
        let examenScore = null;
        let examenLevel = 'Sin evaluar';
        if (userName) {
            const scores = safeJson(`bu_scores_${userName}`, null);
            if (scores && typeof scores === 'object') {
                const total = Object.values(scores).reduce((acc, v) => {
                    const n = (typeof v === 'object' && v !== null) ? Number(v.score) || 0 : Number(v) || 0;
                    return acc + n;
                }, 0);
                if (total > 0 || Object.keys(scores).length > 0) {
                    examenScore = total;
                    examenLevel = getBuRatingLabel(total);
                }
            }
        }

        // 3. Entrenamientos
        let entrenamientoTasks = 0;
        let entrenamientoLevel = 'Sin iniciar';
        if (userName) {
            const profiles = safeJson('tiroMaestroProfiles_v1', {});
            const matchKey = Object.keys(profiles).find((k) => k.toLowerCase() === userName.toLowerCase());
            if (matchKey && profiles[matchKey]) {
                const progress = profiles[matchKey].progress || {};
                entrenamientoTasks = Object.entries(progress).filter(([k, v]) => v === true && k.startsWith('w')).length;
                entrenamientoLevel = entrenamientoTasks > 0 ? `${entrenamientoTasks} tareas` : 'Iniciado';
            }
        }

        // 4. Técnica
        let tecnicaInfo = 'Disponible';
        if (userName) {
            const tmUsers = safeJson('tm_users', []);
            if (Array.isArray(tmUsers)) {
                const match = tmUsers.find((u) => u && u.name && u.name.toLowerCase() === userName.toLowerCase());
                if (match) {
                    const completed = match.completedDrills ? match.completedDrills.length : 0;
                    tecnicaInfo = completed > 0 ? `${completed} ejercicios` : 'Perfil activo';
                }
            }
        }

        return {
            diamantes: {
                value: `${diamantesCount}`,
                sub: diamantesCount === 1 ? 'tiro guardado' : 'tiros guardados'
            },
            examen: {
                value: examenScore !== null ? `${examenScore} pts` : '—',
                sub: examenLevel
            },
            entrenamiento: {
                value: entrenamientoTasks > 0 ? `${entrenamientoTasks}` : '—',
                sub: entrenamientoLevel
            },
            tecnica: {
                value: userName ? '✓' : '—',
                sub: tecnicaInfo
            }
        };
    }

    function exportAllBackup() {
        const data = {};
        const prefixes = ['tiroMaestro', 'bu_', 'tm_', 'billarSavedShots'];

        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (!key) continue;
            if (prefixes.some((p) => key.startsWith(p))) {
                data[key] = localStorage.getItem(key);
            }
        }

        const payload = {
            app: 'Tiro Maestro',
            version: 1,
            exportedAt: new Date().toISOString(),
            keysCount: Object.keys(data).length,
            data
        };

        const dateStr = new Date().toISOString().slice(0, 10);
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `tiro-maestro-respaldo-${dateStr}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        try { localStorage.setItem('tiroMaestro_last_backup', String(Date.now())); } catch (e) {}
        return payload.keysCount;
    }

    function importAllBackup(file, onSuccess, onError) {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const parsed = JSON.parse(event.target.result);
                if (!parsed || parsed.app !== 'Tiro Maestro' || typeof parsed.data !== 'object') {
                    throw new Error('El archivo no es un respaldo válido de Tiro Maestro.');
                }
                const entries = Object.entries(parsed.data);
                entries.forEach(([k, v]) => {
                    if (typeof v === 'string') {
                        localStorage.setItem(k, v);
                    }
                });
                if (typeof onSuccess === 'function') onSuccess(entries.length);
            } catch (err) {
                if (typeof onError === 'function') onError(err.message || 'Error al importar el respaldo.');
            }
        };
        reader.readAsText(file);
    }

    window.TiroMaestroProfile = {
        getState,
        setActiveUser,
        deleteUser,
        resetUserProgress,
        userSlug,
        getDashboardStats,
        exportAllBackup,
        importAllBackup
    };
})();
