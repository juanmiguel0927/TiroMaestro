    document.addEventListener('DOMContentLoaded', () => {
        const STORAGE_PREFIX = 'tiroMaestroProfiles_v1';
        let currentProfile = null;
        let isGuest = false;
        let myProgressChart = null;
        let myPerformanceChart = null;
        let weeklyRatingChart = null;
        let sessionTimerInterval = null;
        let shotLoggerState = {};
        let cal = new CalHeatmap();
        // PDF Viewer state
        let pdfDoc = null;
        let currentPageNum = 1;
        let currentPdfScale = 1.5;
        let loggerCanvasRendered = false; // Flag to check if logger canvas is active

        const mainContainer = document.getElementById('main-container');
        const welcomeModal = document.getElementById('welcome-modal');
        const loadUserModal = document.getElementById('load-user-modal');
        const newUserModal = document.getElementById('new-user-modal');
        const setupForm = document.getElementById('setup-form');

        // --- Utility Functions ---
        function getStorage() { return isGuest ? sessionStorage : localStorage; }
        function getProfiles() { return JSON.parse(getStorage().getItem(STORAGE_PREFIX)) || {}; }
        function saveProfiles(profiles) { getStorage().setItem(STORAGE_PREFIX, JSON.stringify(profiles)); }

        function showModal(modal) {
            document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('visible'));
            if (modal) {
                modal.classList.add('visible');
            }
        }

        function showCustomAlert(title, message) {
            document.getElementById('alert-modal-title').textContent = title;
            document.getElementById('alert-modal-text').textContent = message;
            showModal(document.getElementById('alert-modal'));
        }

        function showToast(message) {
            const toast = document.getElementById('save-toast');
            toast.textContent = message;
            toast.classList.add('show');
            setTimeout(() => {
                toast.classList.remove('show');
            }, 2000);
        }

        // --- PDF Viewer Logic ---
        const pdfViewerModal = document.getElementById('pdf-viewer-modal');
        const pdfCanvas = document.getElementById('pdf-canvas');
        const pdfLoader = document.getElementById('pdf-loader');
        const pdfPrevBtn = document.getElementById('pdf-prev-page');
        const pdfNextBtn = document.getElementById('pdf-next-page');
        const pdfZoomInBtn = document.getElementById('pdf-zoom-in');
        const pdfZoomOutBtn = document.getElementById('pdf-zoom-out');
        const pdfCurrentPageSpan = document.getElementById('pdf-current-page');
        const pdfTotalPagesSpan = document.getElementById('pdf-total-pages');

        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.11.338/pdf.worker.min.js`;

        async function renderPdfInCanvas(canvas, pageNum) {
            const loader = document.getElementById('shot-logger-pdf-loader');
            loggerCanvasRendered = false;
            canvas.style.display = 'none';
            loader.style.display = 'block';
            loader.textContent = 'Cargando diagrama...';

            try {
                if (!pdfDoc) {
                    const loadingTask = pdfjsLib.getDocument(basePdfUrl);
                    pdfDoc = await loadingTask.promise;
                }
                if (pageNum > pdfDoc.numPages || pageNum < 1) {
                    throw new Error('Invalid page number');
                }

                const page = await pdfDoc.getPage(pageNum);
                // Adjust scale to fit the container width
                const containerWidth = canvas.parentElement.clientWidth;
                const viewport = page.getViewport({ scale: 1 });
                const scale = containerWidth / viewport.width;
                const scaledViewport = page.getViewport({ scale });

                const context = canvas.getContext('2d');
                canvas.height = scaledViewport.height;
                canvas.width = scaledViewport.width;

                const renderContext = {
                    canvasContext: context,
                    viewport: scaledViewport
                };
                await page.render(renderContext).promise;
                loggerCanvasRendered = true;

            } catch (error) {
                console.error('Error rendering logger PDF:', error);
                loader.textContent = 'Diagrama no disponible.';
            } finally {
                if(loggerCanvasRendered) {
                    loader.style.display = 'none';
                    canvas.style.display = 'block';
                }
            }
        }

        async function renderPdfPage(num, scale = currentPdfScale) {
            if (!pdfDoc) return;
            currentPdfScale = scale;

            const page = await pdfDoc.getPage(num);
            const viewport = page.getViewport({ scale: currentPdfScale });
            const context = pdfCanvas.getContext('2d');

            pdfCanvas.height = viewport.height;
            pdfCanvas.width = viewport.width;

            const renderContext = {
                canvasContext: context,
                viewport: viewport
            };
            await page.render(renderContext).promise;

            currentPageNum = num;
            pdfCurrentPageSpan.textContent = currentPageNum;
            pdfPrevBtn.disabled = currentPageNum <= 1;
            pdfNextBtn.disabled = currentPageNum >= pdfDoc.numPages;
        }

        async function showPdfDiagram(initialPage) {
            showModal(pdfViewerModal);
            pdfLoader.style.display = 'block';
            pdfLoader.textContent = 'Cargando diagrama...';
            pdfCanvas.style.display = 'none';

            try {
                if (!pdfDoc) {
                    const loadingTask = pdfjsLib.getDocument(basePdfUrl);
                    pdfDoc = await loadingTask.promise;
                }

                pdfTotalPagesSpan.textContent = pdfDoc.numPages;
                currentPdfScale = 1.5; // Reset zoom on new open
                await renderPdfPage(initialPage);

            } catch (error) {
                console.error('Error loading PDF:', error);
                pdfLoader.textContent = 'Error al cargar el diagrama.';
            } finally {
                pdfLoader.style.display = 'none';
                pdfCanvas.style.display = 'block';
            }
        }

        pdfPrevBtn.addEventListener('click', () => {
            if (currentPageNum <= 1) return;
            renderPdfPage(currentPageNum - 1);
        });

        pdfNextBtn.addEventListener('click', () => {
            if (currentPageNum >= pdfDoc.numPages) return;
            renderPdfPage(currentPageNum + 1);
        });

        pdfZoomInBtn.addEventListener('click', () => {
            renderPdfPage(currentPageNum, currentPdfScale + 0.2);
        });

        pdfZoomOutBtn.addEventListener('click', () => {
            if (currentPdfScale <= 0.5) return;
            renderPdfPage(currentPageNum, currentPdfScale - 0.2);
        });

        function findTaskById(taskId) {
             if (!taskId) return null;
             const [weekPart, dayPart, taskPart] = taskId.split('-');
             const weekNum = parseInt(weekPart.replace('w', ''), 10);
             const dayId = parseInt(dayPart.replace('d', ''), 10);
             const taskIdNum = taskPart;

             const dayData = allTrainingDays.find(d => d.id === dayId);
             const taskData = dayData?.tasks.find(t => t.id === taskIdNum);

             if (dayData && taskData) {
                 return { dayData, taskData, weekNum };
             }
             return null;
        }

        function saveState(id, value, stateKey = null) {
            if (!currentProfile) return;
            const profiles = getProfiles();
            if (!profiles[currentProfile]) profiles[currentProfile] = { config: {}, progress: {} };
            if (!profiles[currentProfile].progress) profiles[currentProfile].progress = {};

            if (stateKey === 'taskNotes' || stateKey === 'customSessions' || stateKey === 'bestScores' || stateKey === 'rangeBestScores' || stateKey === 'rangeProgress') {
                if (!profiles[currentProfile].progress[stateKey]) profiles[currentProfile].progress[stateKey] = {};

                if (value === null || (typeof value === 'object' && value.content && value.content.trim() === '')) {
                    delete profiles[currentProfile].progress[stateKey][id];
                } else if (value === null) {
                    delete profiles[currentProfile].progress[stateKey][id];
                }
                else {
                    profiles[currentProfile].progress[stateKey][id] = value;
                }
            } else if (stateKey) {
                if (!profiles[currentProfile].progress[stateKey]) profiles[currentProfile].progress[stateKey] = {};
                profiles[currentProfile].progress[stateKey][id] = value;
            } else {
                profiles[currentProfile].progress[id] = value;
            }
            saveProfiles(profiles);
        }

        function populateAllNotesList(totalWeeks) {
            const list = document.getElementById('all-notes-list');
            const profiles = getProfiles();
            if (!currentProfile || !profiles[currentProfile]) return;
            const taskNotes = profiles[currentProfile].progress?.taskNotes || {};

            list.innerHTML = '';
            const hasNotes = Object.values(taskNotes).some(note => note && note.content && note.content.trim().length > 0);

            if (!hasNotes) {
                list.innerHTML = '<p>Aún no has guardado ninguna nota de ejercicio. Usa el icono 📝 junto a un ejercicio para crear tu primer apunte.</p>';
                return;
            }

            const sortedNotes = Object.entries(taskNotes)
                .filter(([, note]) => note && note.content && note.content.trim().length > 0)
                .sort(([, a], [, b]) => new Date(b.lastModified) - new Date(a.lastModified));

            sortedNotes.forEach(([taskId, noteEntry]) => {
                const taskInfo = findTaskById(taskId);
                if (taskInfo) {
                    const { dayData, taskData, weekNum } = taskInfo;
                    const date = new Date(noteEntry.lastModified);

                    const li = document.createElement('li');
                    li.className = 'note-item';
                    li.innerHTML = `
                        <div class="note-item-header">
                            <strong>${parseGlossaryTerms(taskData.text)}</strong>
                            <button class="jump-to-note-btn" data-week="${weekNum}" data-day-section-id="day-section-${dayData.id}" data-task-id="${taskId}">Ir al Ejercicio</button>
                        </div>
                        <p class="note-content">${noteEntry.content}</p>
                        <p class="note-date">Guardada: ${date.toLocaleDateString()} ${date.toLocaleTimeString()}</p>
                        <span class="reinforce-item-source">Fuente: Semana ${weekNum}, ${dayData.title}</span>
                    `;
                    list.appendChild(li);
                }
            });
        }

        document.getElementById('btn-new-user').addEventListener('click', () => {
            setupForm.dataset.mode = 'new';
            document.getElementById('new-user-title').textContent = 'Crear Nuevo Perfil';
            const userNameInput = document.getElementById('user-name');
            userNameInput.value = '';
            userNameInput.disabled = false;
            userNameInput.placeholder = `Ej: ${proPoolPlayers[Math.floor(Math.random() * proPoolPlayers.length)]}`;
            setupForm.querySelector('button[type="submit"]').textContent = 'Crear Mi Plan';
            document.getElementById('btn-cancel-edit').style.display = 'none';
            document.getElementById('back-button-container').style.display = 'block';
            isGuest = false;
            showModal(newUserModal);
        });
        document.getElementById('btn-guest-user').addEventListener('click', () => {
            setupForm.dataset.mode = 'guest';
            document.getElementById('new-user-title').textContent = 'Iniciar como Invitado';
            const userNameInput = document.getElementById('user-name');
            userNameInput.value = 'Invitado';
            userNameInput.placeholder = 'Invitado';
            userNameInput.disabled = false;
            setupForm.querySelector('button[type="submit"]').textContent = 'Iniciar Sesión';
            document.getElementById('btn-cancel-edit').style.display = 'none';
            document.getElementById('back-button-container').style.display = 'block';
            isGuest = true;
            showModal(newUserModal);
        });
        document.getElementById('btn-load-user').addEventListener('click', () => {
            const profiles = JSON.parse(localStorage.getItem(STORAGE_PREFIX)) || {};
            const userList = document.getElementById('load-user-list');
            userList.innerHTML = '';
            const userNames = Object.keys(profiles);
            if (userNames.length > 0) {
                userNames.forEach(name => {
                    const item = document.createElement('div');
                    item.className = 'user-profile-item';
                    const btn = document.createElement('button');
                    btn.textContent = name;
                    btn.onclick = () => startSession(name);
                    const delBtn = document.createElement('button');
                    delBtn.textContent = '✖';
                    delBtn.className = 'delete-profile-btn';
                    delBtn.onclick = (e) => {
                        e.stopPropagation();
                        showCustomAlert('Confirmar Eliminación', `¿Estás seguro de que quieres eliminar el perfil "${name}"? Se perderá todo el progreso. Esta acción no se puede deshacer.`);
                        document.getElementById('alert-ok').onclick = () => {
                            delete profiles[name];
                            localStorage.setItem(STORAGE_PREFIX, JSON.stringify(profiles));
                            document.getElementById('btn-load-user').click();
                            showModal(loadUserModal);
                        };
                    };
                    item.appendChild(btn);
                    item.appendChild(delBtn);
                    userList.appendChild(item);
                });
            } else {
                userList.innerHTML = '<p>No hay perfiles guardados.</p>';
            }
            showModal(loadUserModal);
        });
        document.querySelectorAll('.btn-back-to-welcome').forEach(btn => {
            btn.addEventListener('click', () => showModal(welcomeModal));
        });

        function startSession(userName, config) {
            currentProfile = userName;
            isGuest = !!config;
            let userConfig;

            if (isGuest) {
                userConfig = config;
            } else {
                const profiles = getProfiles();
                if (profiles[currentProfile] && profiles[currentProfile].config) {
                    userConfig = profiles[currentProfile].config;
                } else {
                    console.error("Error: Could not find profile or config for:", userName);
                    showModal(welcomeModal);
                    return;
                }
            }

            if (userConfig && userConfig.selectedDays) {
                generatePlan(currentProfile, userConfig.selectedDays);
            } else {
                 console.error("Error: Invalid or missing user configuration for:", userName);
                 showModal(welcomeModal);
            }
        }

        function parseGlossaryTerms(text) {
            if(!text) return '';
            return text.replace(/\[\[(.*?)\]\]/g, (match, term) => {
                const cleanTerm = term.trim();
                const key = Object.keys(glossaryData).find(k => k.toLowerCase() === cleanTerm.toLowerCase());
                if (key) return `<span class="glossary-term" data-term="${key}">${cleanTerm}</span>`;
                return cleanTerm;
            });
        }

        function saveRating(taskId, rating) {
            if (!currentProfile) return;
            saveState(taskId, rating, 'ratings');
        }

        function updateStarsUI(taskId, rating) {
            const container = document.querySelector(`.rating-stars[data-task-id="${taskId}"]`);
            if (!container) return;

            const allStars = container.querySelectorAll('span');
            allStars.forEach(s => {
                s.classList.remove('filled');
                s.innerHTML = '&#9734;';
            });

            if (rating > 0) {
                for (let i = 0; i < rating; i++) {
                    allStars[4-i].classList.add('filled');
                    allStars[4-i].innerHTML = '&#9733;';
                }
            }
        }

        function findCurrentActiveWeekInfo(totalWeeks) {
            const defaultInfo = { week: 1, dayIndexOffset: 0, allComplete: false };
            if (!currentProfile) return defaultInfo;
            const profiles = getProfiles();
            const user = profiles[currentProfile];
            if (!user || !user.config || !user.config.selectedDays) return defaultInfo;

            const progress = user.progress || {};
            const daysPerWeek = user.config.selectedDays.length;
            if (daysPerWeek === 0) return defaultInfo;

            let dayIndexOffset = 0;
            for (let i = 1; i <= totalWeeks; i++) {
                const daysInThisWeek = allTrainingDays.slice(dayIndexOffset, dayIndexOffset + daysPerWeek);
                if (daysInThisWeek.length === 0) break;

                const tasksInWeek = daysInThisWeek.flatMap(d => d.tasks.map(t => `w${i}-d${d.id}-${t.id}`));
                if (tasksInWeek.length === 0) {
                    dayIndexOffset += daysPerWeek;
                    continue;
                }
                const completedTasks = tasksInWeek.filter(taskId => progress[taskId] === true).length;
                if (completedTasks < tasksInWeek.length) {
                    return { week: i, dayIndexOffset: dayIndexOffset, allComplete: false }; // Found it
                }
                dayIndexOffset += daysPerWeek;
            }
            
            // If loop finishes, all weeks are complete.
            return { week: 1, dayIndexOffset: 0, allComplete: true };
        }

        function generatePlan(userName, selectedDays) {
            document.getElementById('user-welcome-message').textContent = `Plan de Entrenamiento para: ${userName}`;
            const tabsContainer = document.getElementById('tabs-container');
            const mobileNav = document.getElementById('mobile-nav');

            tabsContainer.innerHTML = ''; mobileNav.innerHTML = '';
            let htmlTabs = '', htmlContentWrapper = '', mobileNavOptions = '';

            const totalWeeks = Math.ceil(allTrainingDays.length / selectedDays.length);
            const { week: currentActiveWeek } = findCurrentActiveWeekInfo(totalWeeks); // <-- Use the helper
            let dayIndex = 0;
for (let i = 1; i <= totalWeeks; i++) {
                // Use currentActiveWeek to set 'checked' and 'display: block'
                const isChecked = (i === currentActiveWeek);
                htmlTabs += `<input type="radio" name="tabs" id="tab${i}" class="tab-input week-tab-input" ${isChecked ? "checked":""}><label for="tab${i}" class="tab-label week-tab-label">Semana ${i}</label>`;
                mobileNavOptions += `<option value="tab${i}" class="week-option">Semana ${i}</option>`;

                let weekContent = `<div id="content${i}" class="tab-content week-tab-content" style="${isChecked ? 'display: block;' : ''}">`;
                const daysInThisWeek = allTrainingDays.slice(dayIndex, dayIndex + selectedDays.length);
                const uniqueThemes = [...new Set(daysInThisWeek.map(d => weekThemes[d.originalWeek]))];
                weekContent += `<h2>Semana ${i}: ${uniqueThemes.join(' y ')}</h2>`;

                if(daysInThisWeek.length > 0 && daysInThisWeek[daysInThisWeek.length-1].criteria) {
                    weekContent += `<p><strong>Criterio de Avance:</strong> ${parseGlossaryTerms(daysInThisWeek[daysInThisWeek.length-1].criteria)}</p>`;
                }
                weekContent += `<div class="progress-container"><div class="task-counter"></div><div class="progress-bar"><div class="progress-bar-fill"></div></div></div>`;

                daysInThisWeek.forEach((day, index) => {
                    const dayName = selectedDays[index % selectedDays.length];
                    let dayHTML = `<div class="day-section" id="day-section-${day.id}">
                        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                            <h4>${dayName}: ${day.title.split(': ')[1]}</h4>
                             <button class="btn-start-session" data-time="${day.estTime.replace(' min', '')}" data-day-id="${day.id}" style="background-color: var(--accent-color); color: white; border: none; padding: 8px 12px; border-radius: 5px; cursor: pointer; white-space: nowrap;">Sesión General</button>
                        </div>
                        <p class="day-focus">Foco: ${parseGlossaryTerms(day.focus)}</p>
                        <div class="activity-block"><h5>Tareas: <span class="time-estimate">(${day.estTime})</span></h5><ul>`;
                    day.tasks.forEach(task => {
                        const checkboxId = `w${i}-d${day.id}-${task.id}`;
                        dayHTML += `<li class="task-item">
                                        <span class="star-icon" data-task-id="${checkboxId}" title="Marcar como tiro problemático">&#9734;</span>
                                        <input type="checkbox" id="${checkboxId}">
                                        <label for="${checkboxId}">${parseGlossaryTerms(task.text)} ${task.goal ? `<span class="task-goal">(${task.goal})</span>` : ''}</label>
                                        <button class="btn-task-note" data-task-id="${checkboxId}" data-task-text="${task.text.replace(/"/g, '&quot;')}">📝</button>
                                        <button class="btn-practice-task" data-task-id="${checkboxId}" data-task-text="${task.text.replace(/"/g, '&quot;')}" data-task-goal="${task.goal || ''}">Practicar</button>
                                        <button class="btn-ghost-mode" data-task-id="${checkboxId}" data-task-text="${task.text.replace(/"/g, '&quot;')}" data-task-goal="${task.goal || ''}">👻</button>
                                        <div class="rating-stars" data-task-id="${checkboxId}" style="display: none;">
                                            <span data-value="5" title="5 Estrellas">&#9734;</span>
                                            <span data-value="4" title="4 Estrellas">&#9734;</span>
                                            <span data-value="3" title="3 Estrellas">&#9734;</span>
                                            <span data-value="2" title="2 Estrellas">&#9734;</span>
                                            <span data-value="1" title="1 Estrella">&#9734;</span>
                                        </div>
                                    </li>`;
                    });
                    dayHTML += `</ul></div><div class="pdf-shot-buttons-container"></div>`;

                    if(day.keyShot) dayHTML += `<div class="shot-description"><h5>${parseGlossaryTerms(day.keyShot.title)}</h5><p>${parseGlossaryTerms(day.keyShot.desc)}</p></div>`;
                    const diaryId = `w${i}-d${day.id}-notes`;
                    dayHTML += `<div class="diary-section"><label for="${diaryId}">Diario de Práctica:</label><textarea id="${diaryId}" class="diary-textarea" placeholder="1. ¿Cuál fue mi mayor reto hoy?\n2. ¿Qué descubrimiento técnico o mental hice?\n3. ¿En qué me enfocaré en la próxima sesión?"></textarea></div>`;

                    if(index === daysInThisWeek.length - 1){
                        dayHTML += `<div class="assessment-section" style="display: none;">
                            <h4>Autoevaluación Semanal</h4>
                            <form id="assessment-form-w${i}">
                                <div class="form-group">
                                    <label>¿Sientes que cumpliste el Criterio de Avance de esta semana?</label>
                                    <label><input type="radio" name="criteria-met" value="yes" required> Sí, consistentemente.</label>
                                    <label><input type="radio" name="criteria-met" value="somewhat"> Parcialmente, aún fallo a veces.</label>
                                    <label><input type="radio" name="criteria-met" value="no"> No, me costó mucho.</label>
                                    <p class="error-message" style="margin-top:10px;">Por favor, selecciona una opción.</p>
                                </div>
                                 <div class="form-group">
                                    <label>Califica tu confianza con las técnicas de esta semana (1=Baja, 5=Alta)</label>
                                    <select name="confidence">
                                        <option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5</option>
                                    </select>
                                </div>
                                <button type="button" class="btn-get-recommendation" data-week="${i}" style="background-color: var(--accent-color); color: white; padding: 10px; border: none; border-radius: 5px; cursor: pointer;">Ver Recomendación</button>
                            </form>
                        </div>`;
                    }

                    dayHTML += `</div>`;
                    weekContent += dayHTML;
                });
                dayIndex += selectedDays.length;
weekContent += `</div>`;
                htmlContentWrapper += weekContent;
            }

            mobileNavOptions += `<option value="tab-create-session">Crear Sesión</option>`;
            htmlTabs += `<input type="radio" name="tabs" id="tab-create-session" class="tab-input"><label for="tab-create-session" class="tab-label">Crear Sesión</label>`;
            let createSessionContent = `<div id="content-create-session" class="tab-content">
                <h2>Crear Sesión Personalizada</h2>
                <div class="form-group">
                    <label for="custom-session-name">Nombre de la Sesión:</label>
                    <input type="text" id="custom-session-name" placeholder="Ej: Práctica de retroceso">
                </div>
                <div id="create-session-shot-list"></div>
                <button id="btn-save-custom-session" class="btn-generate-session" style="width: 100%; margin-top: 20px;">Guardar Sesión</button>
            </div>`;
            htmlContentWrapper += createSessionContent;

            mobileNavOptions += `<option value="tab-achievements">Logros</option>`;
            htmlTabs += `<input type="radio" name="tabs" id="tab-achievements" class="tab-input"><label for="tab-achievements" class="tab-label">Logros</label>`;
            let achievementsContent = `<div id="content-achievements" class="tab-content">
                <h2>Mis Logros y Rachas</h2>
                <div id="streak-container">
                    <p>Racha de Práctica Actual</p>
                    <div id="streak-counter">0 🔥</div>
                </div>
                <div id="achievements-grid"></div>
            </div>`;
            htmlContentWrapper += achievementsContent;

            mobileNavOptions += `<option value="tab-notes">Mis Notas</option>`;
            htmlTabs += `<input type="radio" name="tabs" id="tab-notes" class="tab-input"><label for="tab-notes" class="tab-label">Mis Notas</label>`;
            let notesContent = `<div id="content-notes" class="tab-content">
                <h2>Mis Notas de Ejercicio</h2>
                <p>Historial de todos los apuntes clave que has tomado durante tus sesiones de práctica, con enlaces directos al ejercicio.</p>
                <ul id="all-notes-list"></ul>
            </div>`;
            htmlContentWrapper += notesContent;

            mobileNavOptions += `<option value="tab-mental-game">Juego Mental</option>`;
            htmlTabs += `<input type="radio" name="tabs" id="tab-mental-game" class="tab-input"><label for="tab-mental-game" class="tab-label">Juego Mental</label>`;
            let mentalGameContent = `<div id="content-mental-game" class="tab-content"><div id="mental-game-content"><h2>Juego Mental: La Clave Silenciosa</h2>`;
            mentalGameData.forEach(item => {
                mentalGameContent += `<h3>${item.title}</h3><p>${item.content}</p>`;
            });
            mentalGameContent += `</div></div>`;
            htmlContentWrapper += mentalGameContent;

            mobileNavOptions += `<option value="tab-fitness">Fitness</option>`;
            htmlTabs += `<input type="radio" name="tabs" id="tab-fitness" class="tab-input"><label for="tab-fitness" class="tab-label">Fitness</label>`;
            let fitnessContent = `<div id="content-fitness" class="tab-content"><div id="fitness-content"><h2>Entrenamiento Físico Fuera de la Mesa</h2>`;
            physicalTrainingData.forEach(item => {
                fitnessContent += `<h3>${item.title}</h3><p>${item.content}</p>`;
            });
            fitnessContent += `</div></div>`;
            htmlContentWrapper += fitnessContent;

            mobileNavOptions += `<option value="tab-reinforce">Tiros a Reforzar</option>`;
            htmlTabs += `<input type="radio" name="tabs" id="tab-reinforce" class="tab-input"><label for="tab-reinforce" class="tab-label">Tiros a Reforzar</label>`;
            let reinforceContent = `<div id="content-reinforce" class="tab-content">
                <h2>Mis Tiros a Reforzar (&#9733;)</h2>
                <p>Aquí encontrarás una lista de todos los ejercicios que has marcado como problemáticos para un fácil acceso y repaso.</p>
                <ul id="reinforce-list"></ul>
            </div>`;
            htmlContentWrapper += reinforceContent;

            mobileNavOptions += `<option value="tab-analysis">Análisis</option>`;
            htmlTabs += `<input type="radio" name="tabs" id="tab-analysis" class="tab-input"><label for="tab-analysis" class="tab-label">Análisis</label>`;
            let analysisContent = `<div id="content-analysis" class="tab-content">
                <h2>Análisis de Rendimiento</h2>
                <div style="width: 100%; max-width: 600px; margin: 20px auto; padding: 20px; background: var(--day-section-bg); border-radius: 5px;">
                    <h4>Calificación por Tipo de Tiro</h4>
                    <canvas id="performanceChart"></canvas>
                </div>
                <div id="weekly-rating-chart-container" style="width: 100%; max-width: 800px; margin: 20px auto; padding: 20px; background: var(--day-section-bg); border-radius: 5px;">
                    <h4>Progreso de Calificación Semanal</h4>
                    <canvas id="weeklyRatingChart"></canvas>
                </div>
            </div>`;
            htmlContentWrapper += analysisContent;

            mobileNavOptions += `<option value="tab-progress">Mi Progreso</option>`;
            htmlTabs += `<input type="radio" name="tabs" id="tab-progress" class="tab-input"><label for="tab-progress" class="tab-label">Mi Progreso</label>`;
            let progressContent = `<div id="content-progress" class="tab-content">
                <h2>Mi Progreso Histórico</h2>
                <p>Este gráfico muestra el porcentaje de tareas que has completado en cada semana del plan. ¡Es una excelente forma de visualizar tu consistencia y dedicación!</p>
                <div style="width: 100%; max-width: 800px; margin: 20px auto; padding: 20px; background: var(--day-section-bg); border-radius: 5px;">
                    <canvas id="progressChart"></canvas>
                </div>
                <h3>Calendario de Actividad</h3>
                <div id="heatmap-calendar"></div>
            </div>`;
            htmlContentWrapper += progressContent;

            tabsContainer.innerHTML = htmlTabs + `<div class="tab-content-wrapper">${htmlContentWrapper}</div>`;
            mobileNav.innerHTML = mobileNavOptions;

            mainContainer.style.display = 'block';
            showModal(null);

            initializePlanLogic(totalWeeks);
        }

        function displayTodaysFocus(totalWeeks) {
            if (!currentProfile) return;

            const getSpanishDayName = () => {
                const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
                return days[new Date().getDay()];
            };

            const todayName = getSpanishDayName();
            const profiles = getProfiles();
            const user = profiles[currentProfile];
            if (!user || !user.config.selectedDays.includes(todayName)) {
                document.getElementById('todays-focus-container').style.display = 'none';
                return;
            }

            const progress = user.progress || {};
            const { week: currentWeek, dayIndexOffset, allComplete } = findCurrentActiveWeekInfo(totalWeeks);

            if (allComplete && totalWeeks > 0) {
                 // If all weeks are completed, reset to week 1 or show a message
                const container = document.getElementById('todays-focus-container');
                container.innerHTML = `<h3>¡Felicidades!</h3><p>Has completado todo el plan de entrenamiento. ¡Es hora de volver a empezar desde la Semana 1 para afianzar tu maestría!</p><button id="goto-today-btn" data-week="1">Ir a Semana 1</button>`; // Added data-week attribute
                container.style.display = 'block';
                 document.getElementById('goto-today-btn').addEventListener('click', (e) => {
                     const week = e.currentTarget.dataset.week;
                     // Find the first day section of week 1 to scroll to
                     const firstDayOfWeek1 = allTrainingDays[0];
                     if(firstDayOfWeek1) {
                         const daySectionId = `day-section-${firstDayOfWeek1.id}`;
                         navigateToElement(week, daySectionId); // Use helper function
                     } else {
                         navigateToElement(week, `content${week}`); // Fallback to scrolling to content area
                     }
                 });
                return; // Stop further processing
            }

            // If a current week is found (not all completed)
            if (currentWeek > 0) {
                // Finds the index of today within the user's selected days
                const todayIndexInSchedule = user.config.selectedDays.indexOf(todayName);
                 // Uses the calculated dayIndexOffset (which is correct for the start of the currentWeek) and today's index
                const trainingDayData = allTrainingDays[dayIndexOffset + todayIndexInSchedule];

                if (!trainingDayData) {
                     document.getElementById('todays-focus-container').style.display = 'none';
                     console.warn("Could not find trainingDayData for today, even though it's a selected day. Offset:", dayIndexOffset, "TodayIndex:", todayIndexInSchedule);
                     return;
                }

                const container = document.getElementById('todays-focus-container');
                container.innerHTML = `
                    <h3>Foco de Hoy: ${todayName} (Semana ${currentWeek})</h3> <p><strong>Sesión:</strong> ${trainingDayData.title.split(': ')[1]}</p>
                    <p><strong>Meta:</strong> ${parseGlossaryTerms(trainingDayData.focus)}</p>
                    <button id="goto-today-btn" data-week="${currentWeek}" data-day-section-id="day-section-${trainingDayData.id}">Ir al Entrenamiento</button> `;
                container.style.display = 'block';

                // Ensure the event listener is attached *after* innerHTML is set
                const gotoButton = document.getElementById('goto-today-btn');
                if (gotoButton) {
                    gotoButton.addEventListener('click', (e) => {
                        const targetButton = e.currentTarget;
                        const week = targetButton.dataset.week;
                        const daySectionId = targetButton.dataset.daySectionId;
                        navigateToElement(week, daySectionId); // Use the helper function
                    });
                }
            } else {
                 document.getElementById('todays-focus-container').style.display = 'none';
            }
        }

        function generateProgressChart(totalWeeks) {
            const profiles = getProfiles();
            if (!currentProfile || !profiles[currentProfile]) return;

            const progress = profiles[currentProfile].progress || {};
            const userConfig = profiles[currentProfile].config;
            const daysPerWeek = userConfig.selectedDays.length;

            const labels = [];
            const data = [];
            let dayIndexOffset = 0;

            for (let i = 1; i <= totalWeeks; i++) {
                const daysInThisWeek = allTrainingDays.slice(dayIndexOffset, dayIndexOffset + daysPerWeek);
                if (daysInThisWeek.length === 0) break;

                const tasksInWeek = daysInThisWeek.flatMap(d => d.tasks.map(t => `w${i}-d${d.id}-${t.id}`));
                const totalTasks = tasksInWeek.length;
                if (totalTasks === 0) continue;

                const completedTasks = tasksInWeek.filter(taskId => progress[taskId] === true).length;
                const percentage = Math.round((completedTasks / totalTasks) * 100);

                labels.push(`Semana ${i}`);
                data.push(percentage);

                dayIndexOffset += daysPerWeek;
            }

            const ctx = document.getElementById('progressChart').getContext('2d');
            if (myProgressChart) {
                myProgressChart.destroy();
            }

            const isDarkMode = document.body.classList.contains('dark-mode');
            const gridColor = isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
            const fontColor = isDarkMode ? '#e0e0e0' : '#333';

            myProgressChart = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [{
                        label: '% Completado',
                        data: data,
                        backgroundColor: 'rgba(52, 152, 219, 0.6)',
                        borderColor: 'rgba(52, 152, 219, 1)',
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    scales: {
                        y: { beginAtZero: true, max: 100, ticks: { color: fontColor, callback: function(value) { return value + '%' } }, grid: { color: gridColor } },
                        x: { ticks: { color: fontColor }, grid: { color: 'transparent' } }
                    },
                    plugins: {
                        legend: { display: false },
                        tooltip: { callbacks: { label: function(context) { return `Completado: ${context.raw}%`; } } }
                    }
                }
            });
        }

        function generateHeatmap() {
            const profiles = getProfiles();
            if (!currentProfile || !profiles[currentProfile]) return;
            const progress = profiles[currentProfile].progress || {};
            const practiceDates = progress.practiceDates || {};

            const formattedData = Object.entries(practiceDates).map(([date, count]) => ({
                date: date,
                value: count
            }));

            const isMobile = window.innerWidth <= 768;

            cal.paint({
                itemSelector: "#heatmap-calendar",
                domain: { type: 'month', gutter: 4, padding: [10, 15, 10, 15] },
                subDomain: { type: 'day', radius: 2, width: 15, height: 15, gutter: 4 },
                range: isMobile ? 3 : 6,
                data: { source: formattedData, x: 'date', y: 'value' },
                scale: {
                    color: {
                        type: 'threshold',
                        range: ['#9be9a8', '#40c463', '#30a14e', '#216e39'],
                        domain: [1, 2, 3, 4],
                    },
                },
                date: { start: new Date(new Date().getFullYear(), new Date().getMonth() - (isMobile ? 2 : 5)) },
                theme: document.body.classList.contains('dark-mode') ? 'dark' : 'light',
            });
        }

        function generatePerformanceChart(totalWeeks) {
            const profiles = getProfiles();
            if (!currentProfile || !profiles[currentProfile]) return;
            const progress = profiles[currentProfile].progress || {};
            const ratings = progress.ratings || {};

            const performanceData = {};

            allTrainingDays.forEach(day => {
                day.tasks.forEach(task => {
                    if (task.type) {
                        if (!performanceData[task.type]) {
                            performanceData[task.type] = { total: 0, count: 0 };
                        }
                        const weekNum = Math.floor(allTrainingDays.findIndex(d => d.id === day.id) / profiles[currentProfile].config.selectedDays.length) + 1;
                        const taskId = `w${weekNum}-d${day.id}-${task.id}`;
                        if (ratings[taskId]) {
                            performanceData[task.type].total += ratings[taskId];
                            performanceData[task.type].count++;
                        }
                    }
                });
            });

            const labels = Object.keys(performanceData);
            const data = labels.map(label => {
                const item = performanceData[label];
                return item.count > 0 ? (item.total / item.count) : 0;
            });

            const ctx = document.getElementById('performanceChart').getContext('2d');
            if (myPerformanceChart) {
                myPerformanceChart.destroy();
            }

            const isDarkMode = document.body.classList.contains('dark-mode');
            const isMobile = window.innerWidth <= 768;
            const gridColor = isDarkMode ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)';
            const fontColor = isDarkMode ? '#e0e0e0' : '#333';
            const angleColor = isDarkMode ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.2)';

            myPerformanceChart = new Chart(ctx, {
                type: 'radar',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Rendimiento Promedio',
                        data: data,
                        fill: true,
                        backgroundColor: 'rgba(52, 152, 219, 0.2)',
                        borderColor: 'rgb(52, 152, 219)',
                        pointBackgroundColor: 'rgb(52, 152, 219)',
                        pointBorderColor: '#fff',
                        pointHoverBackgroundColor: '#fff',
                        pointHoverBorderColor: 'rgb(52, 152, 219)'
                    }]
                },
                options: {
                    scales: { r: { angleLines: { color: angleColor }, grid: { color: gridColor }, pointLabels: { color: fontColor, font: { size: isMobile ? 10 : 14 } }, ticks: { backdropColor: 'transparent', color: fontColor, stepSize: 1, max: 5, min: 0 } } },
                    plugins: { legend: { display: false } }
                }
            });
        }

        function generateWeeklyRatingChart(totalWeeks) {
            const profiles = getProfiles();
            if (!currentProfile || !profiles[currentProfile]) return;
            const progress = profiles[currentProfile].progress || {};
            const ratings = progress.ratings || {};
            const userConfig = profiles[currentProfile].config;
            const daysPerWeek = userConfig.selectedDays.length;

            const labels = [];
            const data = [];
            let dayIndexOffset = 0;

            for (let i = 1; i <= totalWeeks; i++) {
                const daysInThisWeek = allTrainingDays.slice(dayIndexOffset, dayIndexOffset + daysPerWeek);
                if (daysInThisWeek.length === 0) break;

                const tasksInWeek = daysInThisWeek.flatMap(d => d.tasks.map(t => `w${i}-d${d.id}-${t.id}`));
                let weekTotalRating = 0;
                let ratedTasksCount = 0;

                tasksInWeek.forEach(taskId => {
                    if (ratings[taskId]) {
                        weekTotalRating += ratings[taskId];
                        ratedTasksCount++;
                    }
                });

                if (ratedTasksCount > 0) {
                    labels.push(`Semana ${i}`);
                    data.push(weekTotalRating / ratedTasksCount);
                }

                dayIndexOffset += daysPerWeek;
            }

            const ctx = document.getElementById('weeklyRatingChart').getContext('2d');
            if (weeklyRatingChart) {
                weeklyRatingChart.destroy();
            }

            const isDarkMode = document.body.classList.contains('dark-mode');
            const gridColor = isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
            const fontColor = isDarkMode ? '#e0e0e0' : '#333';

            weeklyRatingChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Calificación Promedio',
                        data: data,
                        backgroundColor: 'rgba(40, 167, 69, 0.2)',
                        borderColor: 'rgba(40, 167, 69, 1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.3
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    scales: {
                        y: { beginAtZero: true, max: 5, ticks: { color: fontColor, stepSize: 1 }, grid: { color: gridColor } },
                        x: { ticks: { color: fontColor }, grid: { color: 'transparent' } }
                    },
                    plugins: {
                        legend: { display: false },
                    }
                }
            });
        }

        function toggleMarkedShot(taskId) {
            if (!currentProfile) return;
            const profiles = getProfiles();
            if (!profiles[currentProfile]) return;
            if (!profiles[currentProfile].progress) profiles[currentProfile].progress = {};
            if (!profiles[currentProfile].progress.markedShots) profiles[currentProfile].progress.markedShots = {};

            if (profiles[currentProfile].progress.markedShots[taskId]) {
                delete profiles[currentProfile].progress.markedShots[taskId];
            } else {
                profiles[currentProfile].progress.markedShots[taskId] = true;
            }
            saveProfiles(profiles);
        }

        function loadState() {
            if (!currentProfile) return;
            const profiles = getProfiles();
            const progress = profiles[currentProfile]?.progress || {};

            const container = document.getElementById('main-container');
            if (!container) return;

            container.querySelectorAll('input[type="checkbox"], .diary-textarea').forEach(item => {
                if (progress[item.id] !== undefined) {
                    if (item.type === 'checkbox') item.checked = progress[item.id];
                    else item.value = progress[item.id];
                } else {
                    if (item.type === 'checkbox') item.checked = false;
                    else item.value = '';
                }
            });

            container.querySelectorAll('.star-icon').forEach(star => {
                star.classList.toggle('marked', !!(progress.markedShots && progress.markedShots[star.dataset.taskId]));
                star.innerHTML = (progress.markedShots && progress.markedShots[star.dataset.taskId]) ? '&#9733;' : '&#9734;';
            });

            container.querySelectorAll('.rating-stars').forEach(container => {
                const ratings = progress.ratings || {};
                updateStarsUI(container.dataset.taskId, ratings[container.dataset.taskId] || 0);
            });

            container.querySelectorAll('.btn-task-note').forEach(btn => {
                const notes = progress.taskNotes || {};
                const noteEntry = notes[btn.dataset.taskId];
                const hasNote = noteEntry && noteEntry.content && noteEntry.content.trim().length > 0;
                btn.classList.toggle('has-note', hasNote);
            });

            container.querySelectorAll('.btn-ghost-mode').forEach(btn => {
                const bestScores = progress.bestScores || {};
                btn.style.display = bestScores[btn.dataset.taskId] !== undefined ? 'inline-block' : 'none';
            });

            updatePointsUI();
        }

        // Helper function to switch tab and scroll to element
        function navigateToElement(week, elementId, highlightElementSelector = null) {
            const tabInput = document.getElementById(`tab${week}`);
            if (tabInput) {
                 // Check if the tab is already active to avoid unnecessary event dispatch
                if (!tabInput.checked) {
                    tabInput.checked = true;
                    // Dispatch change event *synchronously* first to ensure content is made visible
                    tabInput.dispatchEvent(new Event('change', { bubbles: true }));
                    // Use requestAnimationFrame to schedule the scroll+highlight *after* the browser
                    // has had a chance to render the newly displayed content.
                    requestAnimationFrame(() => {
                        scrollAndHighlight(elementId, highlightElementSelector);
                    });
                } else {
                     // If tab is already active, just scroll and highlight immediately
                     scrollAndHighlight(elementId, highlightElementSelector);
                 }

            } else {
                console.error(`Tab input for week ${week} not found.`);
                return; // Exit if tab doesn't exist
            }
        }

        // Separated scroll and highlight logic for clarity
        function scrollAndHighlight(elementId, highlightElementSelector) {
             const targetElement = document.getElementById(elementId);
             if (targetElement) {
                 targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });

                 // Highlight the main target element (day section)
                 targetElement.style.transition = 'background-color 0.5s';
                 targetElement.style.backgroundColor = 'var(--current-day-bg)';
                 setTimeout(() => {
                     targetElement.style.backgroundColor = '';
                 }, 2000);

                 // If a specific element within the day needs highlighting (like the note button)
                 if (highlightElementSelector) {
                     // Need a slight delay here too, for the scroll to potentially finish
                     setTimeout(() => {
                         const elementToHighlight = targetElement.querySelector(highlightElementSelector);
                         if (elementToHighlight) {
                              // Optional: scroll the specific element into view if needed
                              // elementToHighlight.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

                              elementToHighlight.style.transition = 'outline 0.5s';
                              elementToHighlight.style.outline = '3px solid var(--focus-color)';
                              elementToHighlight.style.borderRadius = '5px';

                              setTimeout(() => {
                                  elementToHighlight.style.outline = 'none';
                              }, 3000);
                         } else {
                             console.warn(`Highlight element "${highlightElementSelector}" not found within #${elementId}`);
                         }
                     }, 300); // Small delay after scrolling day section
                 }
             } else {
                  console.error(`Target element with ID ${elementId} not found after tab switch attempt.`);
             }
        }


        function initializePlanLogic(totalWeeks) {
            const themeToggle = document.getElementById('theme-toggle');
            themeToggle.addEventListener('change', () => {
                document.body.classList.toggle('dark-mode');
                localStorage.setItem('tiroMaestroTheme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
                if(document.getElementById('tab-progress').checked) { generateProgressChart(totalWeeks); generateHeatmap(); }
                if(document.getElementById('tab-analysis').checked) { generatePerformanceChart(totalWeeks); generateWeeklyRatingChart(totalWeeks); }
            });
            if (localStorage.getItem('tiroMaestroTheme') === 'dark') { document.body.classList.add('dark-mode'); themeToggle.checked = true; }

            const mobileNav = document.getElementById('mobile-nav');
            const tabsContainer = document.getElementById('tabs-container');
            const btnResetCurrent = document.getElementById('btn-reset-current-week');

            function handleTabChange(e) {
                if(e.target.checked) {
                    const tabId = e.target.id;
                    // Hide all content immediately
                    document.querySelectorAll('.tab-content').forEach(tc => tc.style.display = 'none');

                    // Find and display the correct content
                    const contentId = `content${tabId.substring(3)}`;
                    const contentElement = document.getElementById(contentId);
                    if (contentElement) {
                       contentElement.style.display = 'block'; // Make it visible
                    }

                    if (mobileNav.value !== tabId) mobileNav.value = tabId;

                    if (tabId.startsWith('tab-') || tabId === 'tab-custom-session') {
                        btnResetCurrent.style.display = 'none';
                    } else {
                        btnResetCurrent.style.display = 'inline-block';
                        const weekNum = tabId.replace('tab', '');
                        btnResetCurrent.dataset.week = weekNum;
                        btnResetCurrent.textContent = `Reiniciar Semana ${weekNum}`;
                    }

                    // Load state for the now visible tab
                    // This is kept here to optimize loading non-week tabs
                    if (tabId === 'tab-progress') { generateProgressChart(totalWeeks); generateHeatmap(); }
                    if (tabId === 'tab-reinforce') populateReinforceList(totalWeeks);
                    if (tabId === 'tab-achievements') populateAchievementsTab(totalWeeks);
                    if (tabId === 'tab-analysis') { generatePerformanceChart(totalWeeks); generateWeeklyRatingChart(totalWeeks); }
                    if (tabId === 'tab-notes') populateAllNotesList(totalWeeks);
                    if (tabId === 'tab-create-session') populateCreateSessionList(totalWeeks);
                }
            }


            // Event delegation for tab changes
            tabsContainer.addEventListener('change', (e) => {
                if (e.target.matches('.tab-input')) {
                    handleTabChange(e);
                }
            });

            mobileNav.addEventListener('change', (e) => {
                const tabInput = document.getElementById(e.target.value);
                if (tabInput) { tabInput.checked = true; tabInput.dispatchEvent(new Event('change', { bubbles: true })); }
            });

            function updateProgressForWeek(weekNumber) {
                const weekContent = document.getElementById(`content${weekNumber}`);
                if (!weekContent) return;
                const checkboxes = weekContent.querySelectorAll('input[type="checkbox"]');
                const checkedCount = Array.from(checkboxes).filter(cb => cb.checked).length;
                const totalCount = checkboxes.length;
                const percentage = (totalCount > 0) ? (checkedCount / totalCount) * 100 : 0;
                const progressBarFill = weekContent.querySelector('.progress-bar-fill');
                const taskCounter = weekContent.querySelector('.task-counter');
                if(progressBarFill) { progressBarFill.style.width = `${percentage}%`; progressBarFill.textContent = `${Math.round(percentage)}%`; }
                if(taskCounter) taskCounter.textContent = `Tareas: ${checkedCount} / ${totalCount}`;

                // --- INICIO DE LA MODIFICACIÓN 3 ---
                // Modificado para añadir/quitar bonus semanal
                const assessmentSection = weekContent.querySelector('.assessment-section');
                if (assessmentSection) {
                    const profiles = getProfiles();
                    if (!currentProfile || !profiles[currentProfile]) return; // Check profile exists
                    const progress = profiles[currentProfile].progress || {};
                    const isWeekComplete = (checkedCount === totalCount && totalCount > 0);
                    const weekKey = `week${weekNumber}Completed`;
                    const wasWeekComplete = progress[weekKey] === true; // Comprobar estado anterior

                    // Solo añadir o quitar puntos si el estado ha cambiado
                    if (isWeekComplete && !wasWeekComplete) {
                        addPoints(50); // Bonus por completar la semana
                        progress[weekKey] = true;
                        saveProfiles(profiles); // Guardar el progreso actualizado
                    } else if (!isWeekComplete && wasWeekComplete) {
                        removePoints(50); // Quitar bonus si se descompleta la semana
                        progress[weekKey] = false;
                        saveProfiles(profiles); // Guardar el progreso actualizado
                    }
                    
                    // Siempre actualizar la visualización basado en el estado actual
                    assessmentSection.style.display = isWeekComplete ? 'block' : 'none';
                }
                // --- FIN DE LA MODIFICACIÓN 3 ---
            }


            mainContainer.addEventListener('click', e => {
                if (e.target.classList.contains('star-icon')) {
                    const star = e.target;
                    star.classList.toggle('marked');
                    star.innerHTML = star.classList.contains('marked') ? '&#9733;' : '&#9734;';
                    toggleMarkedShot(star.dataset.taskId);
                } else if (e.target.closest('.rating-stars')) {
                    const star = e.target;
                    const container = e.target.closest('.rating-stars');
                    if (star.tagName !== 'SPAN') return;

                    const newRating = parseInt(star.dataset.value, 10);
                    const taskId = container.dataset.taskId;

                    const profiles = getProfiles();
                    const currentRating = profiles[currentProfile]?.progress?.ratings?.[taskId];
                    let finalRating = (currentRating === newRating) ? 0 : newRating;

                    saveRating(taskId, finalRating);
                    updateStarsUI(taskId, finalRating);

                } else if (e.target.classList.contains('jump-to-task-btn')) { // Button in reinforce list
                    const week = e.target.dataset.week;
                    const daySectionId = e.target.dataset.daySectionId;
                    showModal(null); // Close any open modal
                    navigateToElement(week, daySectionId); // Use the helper function

                } else if (e.target.classList.contains('jump-to-note-btn')) { // Button in notes list
                     const week = e.target.dataset.week;
                     const daySectionId = e.target.dataset.daySectionId;
                     const taskId = e.target.dataset.taskId;
                     showModal(null); // Close any open modal
                     // Use the helper, passing the selector for the note button
                     navigateToElement(week, daySectionId, `.btn-task-note[data-task-id="${taskId}"]`);

                } else if (e.target.classList.contains('btn-start-session')) {
                    const time = e.target.dataset.time;
                    startTimerSession(time);
                } else if (e.target.classList.contains('btn-practice-task')) {
                    const taskId = e.target.dataset.taskId;
                    const taskText = e.target.dataset.taskText;
                    const taskGoal = e.target.dataset.taskGoal;
                    startExerciseSession(taskId, taskText, taskGoal, false);
                } else if (e.target.classList.contains('btn-ghost-mode')) {
                    const taskId = e.target.dataset.taskId;
                    const taskText = e.target.dataset.taskText;
                    const taskGoal = e.target.dataset.taskGoal;
                    startExerciseSession(taskId, taskText, taskGoal, true);
                } else if (e.target.classList.contains('btn-task-note')) {
                    const taskId = e.target.dataset.taskId;
                    const taskText = e.target.dataset.taskText;
                    const profiles = getProfiles();

                    const noteEntry = profiles[currentProfile]?.progress?.taskNotes?.[taskId] || { content: '', lastModified: null };

                    const notesModal = document.getElementById('task-notes-modal');
                    notesModal.dataset.taskId = taskId;

                    document.getElementById('task-notes-title').textContent = taskText;
                    document.getElementById('task-notes-textarea').value = noteEntry.content || '';

                    const lastModifiedElement = document.getElementById('task-notes-last-modified');
                    if (noteEntry.lastModified) {
                        const date = new Date(noteEntry.lastModified);
                        lastModifiedElement.textContent = `Última modificación: ${date.toLocaleDateString()} ${date.toLocaleTimeString()}`;
                        lastModifiedElement.style.display = 'block';
                    } else {
                        lastModifiedElement.style.display = 'none';
                    }

                    showModal(notesModal);
                } else if (e.target.classList.contains('btn-view-diagram-single')) {
                     const shotNumber = parseInt(e.target.dataset.shotNumber, 10);
                     document.getElementById('pdf-modal-title').textContent = `Diagrama: Tiro #${shotNumber}`;
                     showPdfDiagram(shotNumber);
                }
            });

            // --- INICIO DE LA MODIFICACIÓN 2 ---
            // Modificado para sumar o restar puntos
            document.querySelectorAll('input[type="checkbox"]').forEach(item => {
                item.addEventListener('change', (e) => {
                    if (e.target.checked) {
                        addPoints(10); // Sumar 10 puntos al marcar
                    } else {
                        removePoints(10); // Restar 10 puntos al desmarcar
                    }

                    saveState(e.target.id, e.target.checked);
                    const weekNumber = item.id.split('-')[0].replace('w','');
                    updateProgressForWeek(parseInt(weekNumber, 10)); // Update display after change
                    updatePracticeStreak(totalWeeks);
                    checkAndAwardAchievements(totalWeeks);
                });
            });
            // --- FIN DE LA MODIFICACIÓN 2 ---

             document.querySelectorAll('.diary-textarea').forEach(item => {
                item.addEventListener('blur', e => {
                    const currentValue = e.target.value;
                    const profiles = getProfiles();
                    const previousValue = profiles[currentProfile]?.progress[e.target.id] || '';
                    if (currentValue !== previousValue) {
                         saveState(e.target.id, currentValue);
                         showToast('Diario guardado');
                    }
                });
            });

            const resetModal = document.getElementById('reset-modal');
            const modalText = resetModal.querySelector('p');
            const confirmBtn = document.getElementById('modal-confirm');
            const cancelBtn = document.getElementById('modal-cancel');
            let weekToReset = null;
            let resetScope = 'current';

            btnResetCurrent.addEventListener('click', (e) => {
                weekToReset = e.currentTarget.dataset.week; resetScope = 'current';
                modalText.textContent = `¿Estás seguro de que quieres borrar el progreso de la Semana ${weekToReset}?`;
                showModal(resetModal);
            });
            document.getElementById('btn-reset-all').addEventListener('click', () => {
                resetScope = 'all'; modalText.textContent = '¿Estás seguro de que quieres borrar el progreso de TODAS las semanas? Esta acción también eliminará tus tiros marcados, notas y logros.';
                showModal(resetModal);
            });
            cancelBtn.addEventListener('click', () => showModal(null));

            confirmBtn.addEventListener('click', () => {
                if (resetScope === 'current' && weekToReset) {
                    resetWeek(weekToReset);
                } else if (resetScope === 'all') {
                    const profiles = getProfiles();
                    if (profiles[currentProfile]) {
                        const config = profiles[currentProfile].config;
                        profiles[currentProfile].progress = {
                            points: 0,
                            level: 1
                        }; // Reset progress but keep config
                        saveProfiles(profiles);
                    }
                    // Reload or re-generate plan instead of full page reload
                    startSession(currentProfile); // Re-initialize with cleared progress
                }
                showModal(null);
            });


            function resetWeek(weekNum) {
                const weekContent = document.getElementById(`content${weekNum}`);
                if(!weekContent) return;
                const profiles = getProfiles();
                if (!profiles[currentProfile]?.progress) return;
                const progress = profiles[currentProfile].progress;

                weekContent.querySelectorAll('input[type="checkbox"]').forEach(item => {
                     if (progress[item.id]) delete progress[item.id];
                     item.checked = false;
                });
                 weekContent.querySelectorAll('.diary-textarea').forEach(item => {
                     if (progress[item.id]) delete progress[item.id];
                     item.value = '';
                });
                weekContent.querySelectorAll('.star-icon').forEach(item => {
                     const taskId = item.dataset.taskId;
                     if (progress.markedShots && progress.markedShots[taskId]) delete progress.markedShots[taskId];
                    item.classList.remove('marked');
                    item.innerHTML = '&#9734;';
                });
                weekContent.querySelectorAll('.rating-stars').forEach(item => {
                    const taskId = item.dataset.taskId;
                    if(progress.ratings && progress.ratings[taskId]) delete progress.ratings[taskId];
                    item.querySelectorAll('span').forEach(star => { star.classList.remove('filled'); star.innerHTML = '&#9734;'; });
                    item.style.display = 'none'; // Hide stars again
                });
                 weekContent.querySelectorAll('.btn-task-note').forEach(item => {
                    const taskId = item.dataset.taskId;
                    if (progress.taskNotes && progress.taskNotes[taskId]) delete progress.taskNotes[taskId];
                    item.classList.remove('has-note');
                });
                 weekContent.querySelectorAll('.btn-ghost-mode').forEach(item => {
                    const taskId = item.dataset.taskId;
                    // Reset best scores specifically for this week's tasks if needed,
                    // or decide if resetting a week should reset best scores at all.
                    // For now, let's keep best scores unless it's a full reset.
                    // If bestScores[taskId] exists, keep the button visible.
                     const bestScores = progress.bestScores || {};
                     item.style.display = bestScores[taskId] !== undefined ? 'inline-block' : 'none';
                 });

                 // Remove the week completion flag
                 const weekKey = `week${weekNum}Completed`;
                 if (progress[weekKey]) delete progress[weekKey];

                saveProfiles(profiles);
                updateProgressForWeek(weekNum); // Update UI for the reset week
            }


            const glossaryModal = document.getElementById('glossary-modal');
            const termDefinitionModal = document.getElementById('term-definition-modal');
            const tooltip = document.getElementById('tooltip');

            mainContainer.addEventListener('mouseover', (e) => {
                if (e.target.classList.contains('glossary-term')) {
                    const term = e.target.dataset.term;
                    tooltip.innerHTML = `<strong>${term} / ${glossaryData[term].translation}</strong>: ${glossaryData[term].definition}`;
                    tooltip.style.display = 'block';
                    const rect = e.target.getBoundingClientRect();
                    tooltip.style.left = `${rect.left + window.scrollX}px`;
                    tooltip.style.top = `${rect.bottom + window.scrollY + 5}px`;
                }
            });
             mainContainer.addEventListener('mouseout', (e) => {
                if (e.target.classList.contains('glossary-term')) tooltip.style.display = 'none';
            });
             mainContainer.addEventListener('click', (e) => {
                 if (e.target.classList.contains('glossary-term')) {
                    tooltip.style.display = 'none';
                    const term = e.target.dataset.term;
                    const data = glossaryData[term];
                    document.getElementById('term-modal-title').textContent = `${term} / ${data.translation}`;
                    document.getElementById('term-modal-definition').textContent = data.definition;
                    showModal(termDefinitionModal);
                 }
             });

            document.querySelectorAll('.modal-close-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const modal = e.target.closest('.modal-overlay');
                    showModal(null);

                    if (modal && modal.id === 'pdf-viewer-modal') {
                        const context = pdfCanvas.getContext('2d');
                        context.clearRect(0, 0, pdfCanvas.width, pdfCanvas.height);
                    }
                    if (sessionTimerInterval) {
                        clearInterval(sessionTimerInterval);
                        sessionTimerInterval = null;
                    }
                });
            });

            document.querySelectorAll('.btn-get-recommendation').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const form = e.target.closest('form');
                    const errorMessage = form.querySelector('.error-message');
                    const criteriaMet = form.querySelector('input[name="criteria-met"]:checked');

                    errorMessage.style.display = 'none';

                    if (!criteriaMet) {
                        errorMessage.style.display = 'block';
                        return;
                    }

                    const weekNum = parseInt(e.target.dataset.week, 10);
                    const confidence = form.querySelector('select[name="confidence"]');
                    const recommendationText = document.getElementById('recommendation-text');

                    if (criteriaMet.value === 'no' || (criteriaMet.value === 'somewhat' && parseInt(confidence.value) < 3)) {
                        recommendationText.innerHTML = "<strong>Recomendación: Repetir la semana.</strong><br>Parece que todavía hay conceptos clave que necesitan refuerzo. Repetir los ejercicios te ayudará a construir una base más sólida antes de avanzar. ¡La consistencia es la clave!";
                        showModal(document.getElementById('recommendation-modal'));
                    } else {
                        recommendationText.innerHTML = "<strong>Recomendación: ¡Avanzar a la siguiente semana!</strong><br>¡Excelente trabajo! Has demostrado un buen dominio de los conceptos de esta semana. Estás listo para enfrentar nuevos desafíos.<br><br><i>Avanzando automáticamente...</i>";
                        showModal(document.getElementById('recommendation-modal'));

                        setTimeout(() => {
                            showModal(null); // Close modal first
                            const nextWeek = weekNum + 1;
                            const nextTab = document.getElementById(`tab${nextWeek}`);
                            if (nextTab) {
                                nextTab.checked = true;
                                nextTab.dispatchEvent(new Event('change', { bubbles: true }));

                                // The `totalWeeks` variable is available from the parent scope of initializePlanLogic
                                displayTodaysFocus(totalWeeks);

                                // Scroll to the top of the main container to show the new week
                                mainContainer.scrollIntoView({ behavior: 'smooth' });
                            }
                        }, 2500);
                    }
                });
            });

            document.getElementById('btn-glossary').addEventListener('click', () => showModal(glossaryModal));
            document.getElementById('btn-print').addEventListener('click', () => window.print());

            document.getElementById('btn-change-user').addEventListener('click', () => {
                exitCustomSessionMode();
                mainContainer.style.display = 'none';
                currentProfile = null;
                isGuest = false;
                pdfDoc = null;
                if(myProgressChart) myProgressChart.destroy();
                if(myPerformanceChart) myPerformanceChart.destroy();
                if(weeklyRatingChart) weeklyRatingChart.destroy();
                myProgressChart = null;
                myPerformanceChart = null;
                weeklyRatingChart = null;
                showModal(welcomeModal);
            });

            document.getElementById('btn-export-profile').addEventListener('click', () => {
                if (!currentProfile || isGuest) {
                    showCustomAlert('Error', 'Solo los perfiles guardados pueden ser exportados.');
                    return;
                }
                const profiles = getProfiles();
                const profileData = profiles[currentProfile];
                if (!profileData) {
                    showCustomAlert('Error', 'No se encontraron datos para el perfil actual.');
                    return;
                }

                const exportObj = { profileName: currentProfile, profileData: profileData };
                const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportObj, null, 2));
                const downloadAnchorNode = document.createElement('a');
                downloadAnchorNode.setAttribute("href", dataStr);
                downloadAnchorNode.setAttribute("download", `tiro_maestro_perfil_${currentProfile}.json`);
                document.body.appendChild(downloadAnchorNode);
                downloadAnchorNode.click();
                downloadAnchorNode.remove();
            });

            document.getElementById('btn-edit-plan').addEventListener('click', () => {
                if (isGuest) { window.location.reload(); return; }

                const profiles = getProfiles();
                const userConfig = profiles[currentProfile].config;

                setupForm.dataset.mode = 'edit';
                setupForm.dataset.originalName = currentProfile;
                document.getElementById('new-user-title').textContent = `Editar Perfil de ${currentProfile}`;
                document.getElementById('user-name').value = currentProfile;
                document.getElementById('user-name').disabled = false;
                setupForm.querySelector('button[type="submit"]').textContent = 'Actualizar Mi Plan';

                document.querySelectorAll('#training-days-group input').forEach(cb => {
                    cb.checked = userConfig.selectedDays.includes(cb.value);
                });

                document.getElementById('btn-cancel-edit').style.display = 'inline-block';
                document.getElementById('back-button-container').style.display = 'none';
                showModal(newUserModal);
            });
            document.getElementById('btn-cancel-edit').addEventListener('click', () => {
                 showModal(null);
                 mainContainer.style.display = 'block';
            });

            // Load the state for all weeks *before* displaying
            loadState();

            // --- INICIO DE LA MODIFICACIÓN 4 ---
            // Este bucle se movió aquí (desde arriba)
            // Se ejecuta DESPUÉS de loadState() para que las barras de progreso
            // se inicialicen con los valores correctos guardados.
            for(let i=1; i<=totalWeeks; i++) {
                updateProgressForWeek(i); // Actualizar la UI de progreso al cargar
                document.querySelectorAll(`#content${i} .day-section`).forEach(daySection => {
                    const dayId = parseInt(daySection.id.replace('day-section-', ''), 10);
                    const dayData = allTrainingDays.find(d => d.id === dayId);
                    if(!dayData) return;

                    const container = daySection.querySelector('.pdf-shot-buttons-container');
                    container.innerHTML = '';
                    let buttonsHTML = '<div class="pdf-shot-buttons"><span>Diagramas: </span>';

                    dayData.tasks.forEach(task => {
                         const match = task.text.match(/<b>(\d+)(?:-(\d+))?:/);
                         if(match) {
                             const start = parseInt(match[1]);
                             const end = match[2] ? parseInt(match[2]) : start;
                             for(let shotNum = start; shotNum <= end; shotNum++) {
                                 buttonsHTML += `<button class="btn-view-diagram-single" data-shot-number="${shotNum}">${shotNum}</button>`;
                             }
                         }
                    });
                    buttonsHTML += '</div>';
                    container.innerHTML = buttonsHTML;
                });
            }
            // --- FIN DE LA MODIFICACIÓN 4 ---

            const checkedTab = document.querySelector('.tab-input:checked');
            if (checkedTab) {
                checkedTab.dispatchEvent(new Event('change', { bubbles: true }));
            } else {
                // Fallback just in case
                const firstTab = document.querySelector('.tab-input');
                if (firstTab) {
                    firstTab.checked = true;
                    firstTab.dispatchEvent(new Event('change', { bubbles: true }));
                }
            }

             displayTodaysFocus(totalWeeks);
             initializeNewFeatures(totalWeeks);
             initializeTutorial(); // Initialize the tutorial logic
        }

        const glossaryContent = document.getElementById('glossary-content');
        const sortedGlossary = Object.keys(glossaryData).sort((a, b) => a.localeCompare(b));
        let glossaryHTML = '<dl>';
        sortedGlossary.forEach(term => glossaryHTML += `<dt>${term} / ${glossaryData[term].translation}</dt><dd>${glossaryData[term].definition}</dd>`);
        glossaryHTML += '</dl>';
        glossaryContent.innerHTML = glossaryHTML;

        document.getElementById('alert-ok').addEventListener('click', () => {
            showModal(null);
        });

        document.getElementById('session-stop-btn').addEventListener('click', () => {
            showModal(null);
            if (sessionTimerInterval) {
                clearInterval(sessionTimerInterval);
                sessionTimerInterval = null;
            }
        });

        document.getElementById('achievement-ok-btn').addEventListener('click', () => {
             showModal(null);
        });

        document.getElementById('level-up-ok-btn').addEventListener('click', () => {
             showModal(null);
        });

        const importFileInput = document.getElementById('import-file-input');
        const overwriteModal = document.getElementById('overwrite-modal');
        let pendingImport = null;

        document.getElementById('btn-import-profile').addEventListener('click', () => {
            importFileInput.click();
        });

        importFileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const imported = JSON.parse(event.target.result);
                    if (!imported.profileName || !imported.profileData || !imported.profileData.config || !imported.profileData.progress) {
                        showCustomAlert('Error de Importación', 'El archivo de perfil no tiene el formato correcto.');
                        return;
                    }

                    const { profileName, profileData } = imported;
                    const profiles = getProfiles();

                    if (profiles[profileName]) {
                        document.getElementById('overwrite-modal-text').textContent = `Ya existe un perfil llamado "${profileName}". ¿Deseas sobrescribirlo con los datos del archivo? Se perderá el progreso actual de ese perfil.`;
                        pendingImport = { profileName, profileData };
                        showModal(overwriteModal);
                    } else {
                        profiles[profileName] = profileData;
                        saveProfiles(profiles);
                        showCustomAlert('Éxito', `El perfil "${profileName}" se ha importado correctamente.`);
                    }
                } catch (err) {
                    showCustomAlert('Error de Importación', 'El archivo seleccionado no es un JSON válido.');
                } finally {
                    importFileInput.value = '';
                }
            };
            reader.readAsText(file);
        });

        document.getElementById('overwrite-confirm').addEventListener('click', () => {
            if (pendingImport) {
                const { profileName, profileData } = pendingImport;
                const profiles = getProfiles();
                profiles[profileName] = profileData;
                saveProfiles(profiles);
                showCustomAlert('Éxito', `El perfil "${profileName}" se ha sobrescrito e importado correctamente.`);
                pendingImport = null;
            }
            showModal(null);
        });

        document.getElementById('overwrite-cancel').addEventListener('click', () => {
            pendingImport = null;
            showModal(null);
        });

        setupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const isEditMode = setupForm.dataset.mode === 'edit';
            const userNameInput = document.getElementById('user-name');
            const nameError = document.getElementById('name-error');
            const daysError = document.getElementById('days-error');
            const selectedCheckboxes = document.querySelectorAll('#training-days-group input:checked');
            const selectedDays = Array.from(selectedCheckboxes).map(cb => cb.value);

            let isValid = true;
            nameError.style.display = 'none'; daysError.style.display = 'none';
            if (userNameInput.value.trim() === '') { nameError.style.display = 'block'; isValid = false; }
            if (selectedDays.length < 2) { daysError.style.display = 'block'; isValid = false; }
            if (!isValid) return;

            const userName = userNameInput.value.trim();
            const userConfig = { selectedDays };

            if (isEditMode) {
                const originalName = setupForm.dataset.originalName;
                const profiles = getProfiles();

                if (originalName !== userName && profiles[userName]) {
                    nameError.textContent = 'Este nombre de perfil ya existe. Por favor, elige otro.';
                    nameError.style.display = 'block';
                    return;
                }

                const currentProgress = profiles[originalName] ? profiles[originalName].progress : {};
                if (originalName !== userName) {
                    delete profiles[originalName];
                }

                profiles[userName] = { config: userConfig, progress: currentProgress };
                saveProfiles(profiles);
                startSession(userName);

            } else {
                const profiles = getProfiles();
                if (profiles[userName] && !isGuest) {
                    nameError.textContent = 'Este nombre de perfil ya existe. Por favor, elige otro.';
                    nameError.style.display = 'block';
                    return;
                }
                profiles[userName] = { config: userConfig, progress: { points: 0, level: 1 } };
                saveProfiles(profiles);
                startSession(userName, isGuest ? userConfig : null);
            }

            const submitButton = setupForm.querySelector('button[type="submit"]');
            submitButton.textContent = 'Crear Mi Plan';
            userNameInput.disabled = false;
            setupForm.removeAttribute('data-mode');
            setupForm.removeAttribute('data-original-name');
            setupForm.reset();
        });

        function populateReinforceList(totalWeeks) {
            const list = document.getElementById('reinforce-list');
            const profiles = getProfiles();
            if (!currentProfile || !profiles[currentProfile]) return;
            const markedShots = profiles[currentProfile].progress?.markedShots || {};

            list.innerHTML = '';

            if (Object.keys(markedShots).length === 0) {
                list.innerHTML = '<p>Aún no has marcado ningún tiro como problemático. Haz clic en la estrella (&#9734;) junto a un ejercicio para añadirlo aquí.</p>';
                return;
            }

            for (const taskId in markedShots) {
                const taskInfo = findTaskById(taskId);
                if (taskInfo) {
                    const { dayData, taskData, weekNum } = taskInfo;
                    const li = document.createElement('li');
                    li.className = 'reinforce-item';
                    li.innerHTML = `
                        <div class="reinforce-item-text">
                            ${parseGlossaryTerms(taskData.text)}
                            <span class="reinforce-item-source">De: Semana ${weekNum}, ${dayData.title}</span>
                        </div>
                        <button class="jump-to-task-btn" data-week="${weekNum}" data-day-section-id="day-section-${dayData.id}">Ir al Ejercicio</button>
                    `;
                    list.appendChild(li);
                }
            }
        }

        function startTimerSession(minutes) {
            const sessionModal = document.getElementById('session-modal');
            const timerView = document.getElementById('timer-view');
            const loggerView = document.getElementById('shot-logger-ui');
            const timerDisplay = document.getElementById('timer-display');

            timerView.style.display = 'block';
            loggerView.style.display = 'none';
            document.getElementById('session-modal-title').textContent = 'Sesión de Práctica General';
            document.getElementById('session-stop-btn').style.display = 'block';
            document.getElementById('btn-save-and-exit-logger').style.display = 'none';

            let duration = parseInt(minutes, 10) * 60;
            if (sessionTimerInterval) clearInterval(sessionTimerInterval);

            function updateTimer() {
                const mins = Math.floor(duration / 60).toString().padStart(2, '0');
                const secs = (duration % 60).toString().padStart(2, '0');
                timerDisplay.textContent = `${mins}:${secs}`;

                if (--duration < 0) {
                    clearInterval(sessionTimerInterval);
                    timerDisplay.textContent = "¡Listo!";
                }
            }
            updateTimer();
            sessionTimerInterval = setInterval(updateTimer, 1000);

            showModal(sessionModal);
        }

        function startExerciseSession(taskId, taskText, taskGoal, isGhostMode) {
            const sessionModal = document.getElementById('session-modal');
            const timerView = document.getElementById('timer-view');
            const loggerView = document.getElementById('shot-logger-ui');
            const bestScoreEl = document.getElementById('shot-logger-best-score');
            const shotSelector = document.getElementById('shot-logger-shot-selector');
            const nextPrompt = document.getElementById('shot-logger-next-prompt');
            const btnSaveExit = document.getElementById('btn-save-and-exit-logger');

            shotSelector.style.display = 'none';
            nextPrompt.style.display = 'none';
            btnSaveExit.style.display = 'none';
            document.getElementById('shot-logger-counter').style.display = 'block';
            document.querySelector('.shot-logger-buttons').style.display = 'flex';

            const attemptsMatch = taskGoal.match(/(\d+)\s*Intentos/i);
            const rangeMatch = taskText.match(/<b>(\d+)-(\d+):/);

            if (!attemptsMatch) {
                startTimerSession(15);
                return;
            }

            const totalAttempts = parseInt(attemptsMatch[1], 10);

            shotLoggerState = {
                taskId: taskId,
                isGhostMode: isGhostMode,
                isRange: !!rangeMatch,
                rangeShots: [],
                currentRangeIndex: 0,
                rangeResults: {}, // Store individual shot results
                totalAttempts: totalAttempts,
            };

            if (shotLoggerState.isRange) {
                const start = parseInt(rangeMatch[1]);
                const end = parseInt(rangeMatch[2]);
                shotLoggerState.rangeBaseText = taskText.split(':')[0];
                for (let i = start; i <= end; i++) {
                    shotLoggerState.rangeShots.push(i);
                }
                shotSelector.innerHTML = shotLoggerState.rangeShots.map(s => `<option value="${s}">Tiro #${s}</option>`).join('');
                shotSelector.style.display = 'block';
                shotSelector.removeEventListener('change', setupCurrentShotInLogger); // Remove previous listener
                shotSelector.addEventListener('change', setupCurrentShotInLogger);

                // Load partial progress for this range
                const profiles = getProfiles();
                const savedProgress = profiles[currentProfile]?.progress?.rangeProgress?.[taskId];
                if (savedProgress) {
                    shotLoggerState.rangeResults = savedProgress.results || {};
                    const nextIndex = (savedProgress.lastIndex || -1) + 1;
                    if (nextIndex < shotLoggerState.rangeShots.length) {
                        shotLoggerState.currentRangeIndex = nextIndex;
                        shotSelector.selectedIndex = nextIndex;
                    }
                }
                btnSaveExit.style.display = 'block';
            }

            setupCurrentShotInLogger();

            timerView.style.display = 'none';
            loggerView.style.display = 'block';
            document.getElementById('session-stop-btn').style.display = 'none';
            showModal(sessionModal);
        }

        function setupCurrentShotInLogger() {
            const { isRange, rangeShots, currentRangeIndex, isGhostMode, taskId, totalAttempts } = shotLoggerState;
            const bestScoreEl = document.getElementById('shot-logger-best-score');

            let currentShotNumber = null;
            let shotBestScore = 0;
            let currentBestScoreId = taskId; // Default for non-range tasks

            if (isRange) {
                currentShotNumber = parseInt(document.getElementById('shot-logger-shot-selector').value);
                shotLoggerState.currentRangeIndex = rangeShots.indexOf(currentShotNumber);
                document.getElementById('shot-logger-task-text').innerHTML = `${shotLoggerState.rangeBaseText} - <b>Tiro #${currentShotNumber}</b>`;
                currentBestScoreId = `${taskId}-${currentShotNumber}`;
            } else {
                document.getElementById('shot-logger-task-text').innerHTML = parseGlossaryTerms(document.querySelector(`.btn-practice-task[data-task-id="${taskId}"]`).dataset.taskText);
                const match = document.querySelector(`.btn-practice-task[data-task-id="${taskId}"]`).dataset.taskText.match(/<b>(\d+):/);
                if (match) currentShotNumber = parseInt(match[1]);
            }

            // Render diagram in the logger canvas
            if (currentShotNumber) {
                renderPdfInCanvas(document.getElementById('shot-logger-canvas'), currentShotNumber);
            } else {
                document.getElementById('shot-logger-pdf-loader').textContent = 'Diagrama no disponible para este ejercicio.';
            }


            const existingResult = shotLoggerState.rangeResults[currentShotNumber] || { hits: 0, attempts: 0 };
            shotLoggerState.hits = existingResult.hits;
            shotLoggerState.attempts = existingResult.attempts;

            const profiles = getProfiles();
            const rangeBestScores = profiles[currentProfile]?.progress?.rangeBestScores || {};
            const bestScores = profiles[currentProfile]?.progress?.bestScores || {};

            if(isRange) {
                shotBestScore = rangeBestScores[currentBestScoreId] || 0;
            } else {
                shotBestScore = bestScores[currentBestScoreId] || 0;
            }

            bestScoreEl.style.display = 'block';
            if(isGhostMode) {
                 bestScoreEl.textContent = `👻 Récord a batir: ${shotBestScore} / ${totalAttempts}`;
                 document.getElementById('session-modal-title').textContent = 'Modo Fantasma';
            } else {
                 bestScoreEl.textContent = `Mejor Puntuación: ${shotBestScore} / ${totalAttempts}`;
                 document.getElementById('session-modal-title').textContent = 'Práctica de Ejercicio';
            }

            updateLoggerUI();
        }

        function updateLoggerUI() {
            const { hits, attempts } = shotLoggerState;
            document.getElementById('shot-logger-counter').textContent = `${hits} Aciertos / ${attempts} Intentos`;
        }

        function handleShotLoggerClick(isHit) {
            const { attempts, totalAttempts } = shotLoggerState;
            if(attempts >= totalAttempts) return;

            shotLoggerState.attempts++;
            if (isHit) {
                shotLoggerState.hits++;
            }
            updateLoggerUI();

            if (shotLoggerState.attempts === totalAttempts) {
                if (shotLoggerState.isRange) {
                    const currentShotNumber = shotLoggerState.rangeShots[shotLoggerState.currentRangeIndex];
                    shotLoggerState.rangeResults[currentShotNumber] = { hits: shotLoggerState.hits, attempts: shotLoggerState.attempts };

                    const currentBestScoreId = `${shotLoggerState.taskId}-${currentShotNumber}`;
                    const profiles = getProfiles();
                    const rangeBestScores = profiles[currentProfile]?.progress?.rangeBestScores || {};
                    const oldBest = rangeBestScores[currentBestScoreId] || 0;

                    if (shotLoggerState.hits > oldBest) {
                        saveState(currentBestScoreId, shotLoggerState.hits, 'rangeBestScores');
                        if(shotLoggerState.isGhostMode) showToast('¡Nuevo Récord!');
                    }

                    const nextPrompt = document.getElementById('shot-logger-next-prompt');
                    nextPrompt.style.display = 'block';
                    document.getElementById('shot-logger-counter').style.display = 'none';
                    document.querySelector('.shot-logger-buttons').style.display = 'none';

                    const isLastShot = shotLoggerState.currentRangeIndex === shotLoggerState.rangeShots.length - 1;
                    document.getElementById('btn-next-shot').style.display = isLastShot ? 'none' : 'inline-block';
                    document.getElementById('btn-finish-session').textContent = isLastShot ? 'Terminar y Calificar' : 'Siguiente Tiro';

                } else {
                    setTimeout(() => {
                        showModal(null);
                        showRatingSuggestion();
                    }, 500);
                }
            }
        }

        document.getElementById('btn-next-shot').addEventListener('click', () => {
            const nextIndex = shotLoggerState.currentRangeIndex + 1;
            if (nextIndex < shotLoggerState.rangeShots.length) {
                document.getElementById('shot-logger-shot-selector').selectedIndex = nextIndex;
                setupCurrentShotInLogger();
                 document.getElementById('shot-logger-next-prompt').style.display = 'none';
                document.getElementById('shot-logger-counter').style.display = 'block';
                document.querySelector('.shot-logger-buttons').style.display = 'flex';
            }
        });

        document.getElementById('btn-finish-session').addEventListener('click', () => {
             // Clear partial progress since the range is now fully completed and will be rated.
             saveState(shotLoggerState.taskId, null, 'rangeProgress');
             const allAttempted = shotLoggerState.rangeShots.every(shotNum => shotLoggerState.rangeResults[shotNum]);
             if (allAttempted) {
                showRatingSuggestion();
             } else {
                 showModal(null);
             }
        });

        function calculateStars(hits, total) {
            if (total === 0) return 0;
            const ratio = hits / total;
            if (ratio >= 0.9) return 5;
            if (ratio >= 0.8) return 4;
            if (ratio >= 0.6) return 3;
            if (ratio >= 0.4) return 2;
            return 1;
        }

        function showRatingSuggestion() {
            const { hits, totalAttempts, taskId, isRange, rangeResults, isGhostMode } = shotLoggerState;
            let finalHits = hits;
            let finalAttempts = totalAttempts;
            let text;

            if (isRange) {
                finalHits = Object.values(rangeResults).reduce((sum, res) => sum + res.hits, 0);
                finalAttempts = Object.values(rangeResults).reduce((sum, res) => sum + res.attempts, 0);
            }

            const suggestedStars = calculateStars(finalHits, finalAttempts);
            text = `Tu resultado fue <strong>${finalHits}/${finalAttempts}</strong>. Te sugerimos una calificación de <strong>${suggestedStars} estrellas</strong>. ¿Aceptar?`;

            document.getElementById('rating-suggestion-text').innerHTML = text;

            const acceptBtn = document.getElementById('accept-rating-btn');

            acceptBtn.onclick = () => {
                saveRating(taskId, suggestedStars);
                updateStarsUI(taskId, suggestedStars);

                const profiles = getProfiles();
                // This now applies to both regular and ghost mode, saving the best score.
                const bestScores = profiles[currentProfile]?.progress?.bestScores || {};
                const oldBest = bestScores[taskId] || 0;
                if (finalHits > oldBest) {
                    saveState(taskId, finalHits, 'bestScores');
                }
                document.querySelector(`.btn-ghost-mode[data-task-id="${taskId}"]`).style.display = 'inline-block';
                document.querySelector(`.rating-stars[data-task-id="${taskId}"]`).style.display = 'flex';


                showModal(null);
            };

            showModal(document.getElementById('rating-suggestion-modal'));
        }

        function initializeNewFeatures(totalWeeks) {
            document.getElementById('btn-hit').addEventListener('click', () => handleShotLoggerClick(true));
            document.getElementById('btn-miss').addEventListener('click', () => handleShotLoggerClick(false));
            document.getElementById('btn-generate-session').addEventListener('click', () => {
                showModal(document.getElementById('session-duration-modal'));
            });
            document.getElementById('session-duration-modal').addEventListener('click', (e) => {
                if(e.target.dataset.duration) {
                    generateDynamicSession(parseInt(e.target.dataset.duration, 10));
                }
            });

            document.getElementById('btn-save-and-exit-logger').addEventListener('click', () => {
                const { taskId, rangeResults, currentRangeIndex, isRange } = shotLoggerState;
                if (isRange) {
                    const progressToSave = {
                        results: rangeResults,
                        lastIndex: currentRangeIndex
                    };
                    saveState(taskId, progressToSave, 'rangeProgress');
                    showToast('Progreso guardado');
                }
                showModal(null);
            });

            document.getElementById('save-task-note-btn').addEventListener('click', () => {
                const notesModal = document.getElementById('task-notes-modal');
                const taskId = notesModal.dataset.taskId;
                const noteText = document.getElementById('task-notes-textarea').value;

                const noteEntry = {
                    content: noteText,
                    lastModified: new Date().toISOString()
                };

                saveState(taskId, noteEntry, 'taskNotes');
                showToast('Nota guardada');

                document.querySelector(`.btn-task-note[data-task-id="${taskId}"]`).classList.toggle('has-note', noteText.trim().length > 0);

                if (document.getElementById('tab-notes').checked) {
                    populateAllNotesList(totalWeeks);
                }

                showModal(null);
            });

            document.getElementById('glossary-search').addEventListener('input', (e) => {
                const searchTerm = e.target.value.toLowerCase();
                const dts = document.querySelectorAll('#glossary-content dt');
                const dds = document.querySelectorAll('#glossary-content dd');
                dts.forEach((dt, index) => {
                    const term = dt.textContent.toLowerCase();
                    const definition = dds[index].textContent.toLowerCase();
                    const isVisible = term.includes(searchTerm) || definition.includes(searchTerm);
                    dt.style.display = isVisible ? '' : 'none';
                    dds[index].style.display = isVisible ? '' : 'none';
                });
            });

             document.getElementById('btn-my-sessions').addEventListener('click', () => {
                populateMySessionsList();
                showModal(document.getElementById('my-sessions-modal'));
            });

             document.getElementById('btn-exit-custom-session').addEventListener('click', exitCustomSessionMode);

            document.getElementById('btn-save-custom-session').addEventListener('click', () => {
                const name = document.getElementById('custom-session-name').value.trim();
                if (!name) {
                    showCustomAlert('Error', 'Por favor, dale un nombre a tu sesión.');
                    return;
                }
                const selectedShots = Array.from(document.querySelectorAll('#create-session-shot-list input:checked')).map(cb => cb.value);
                if (selectedShots.length === 0) {
                    showCustomAlert('Error', 'Selecciona al menos un tiro para tu sesión.');
                    return;
                }
                const newSession = { name, shots: selectedShots, id: `custom-${Date.now()}` };
                saveState(newSession.id, newSession, 'customSessions');
                showToast('Sesión guardada');
                document.getElementById('custom-session-name').value = '';
                document.querySelectorAll('#create-session-shot-list input:checked').forEach(cb => cb.checked = false);
            });

            function generateDynamicSession(duration) {
                const profiles = getProfiles();
                const progress = profiles[currentProfile]?.progress || {};
                const ratings = progress.ratings || {};
                const markedShots = progress.markedShots || {};

                let p1_task = null, p2_task = null, p3_task = null;

                const markedShotIds = Object.keys(markedShots);
                const ratedTasks = Object.entries(ratings).sort(([,a], [,b]) => a - b);
                if (markedShotIds.length > 0) {
                    p1_task = findTaskById(markedShotIds[Math.floor(Math.random() * markedShotIds.length)]);
                } else if (ratedTasks.length > 0 && ratedTasks[0][1] < 3) {
                    p1_task = findTaskById(ratedTasks[0][0]);
                }

                 for(const day of allTrainingDays) {
                    for(const task of day.tasks) {
                        if (!task.type) continue;
                        const taskInfo = findTaskById(`w1-d${day.id}-${task.id}`); // Correctly find task info using any week structure
                        if (!taskInfo) continue;
                        const taskId = `w${taskInfo.weekNum}-d${day.id}-${task.id}`; // Construct correct taskId
                        if (!progress[taskId]) { // Check progress using correct taskId
                             p2_task = taskInfo;
                             break;
                        }
                    }
                    if (p2_task) break;
                 }


                const strongTasks = ratedTasks.filter(([,rating]) => rating >= 4);
                if (strongTasks.length > 0) {
                    p3_task = findTaskById(strongTasks[Math.floor(Math.random() * strongTasks.length)][0]);
                }

                const sessionContent = document.getElementById('generated-session-content');
                let sessionHTML = '';
                const timeRatios = { p1: 0.45, p2: 0.35, p3: 0.20 };
                const p1_time = Math.round(duration * timeRatios.p1);
                const p2_time = Math.round(duration * timeRatios.p2);
                const p3_time = duration - p1_time - p2_time;

                if (p1_task) {
                     sessionHTML += `<div class="session-part priority-1">
                        <h4>Prioridad #1: Reforzar Debilidad (${p1_time} min)</h4>
                        <p>${parseGlossaryTerms(p1_task.taskData.text)}</p>
                        <div class="task-source">De: Semana ${p1_task.weekNum}, ${p1_task.dayData.title}</div>
                    </div>`;
                } else {
                    sessionHTML += `<div class="session-part priority-1"><h4>Prioridad #1: Reforzar Debilidad (${p1_time} min)</h4><p>¡No se encontraron debilidades claras! Buen trabajo. Usa este tiempo para repasar la Semana 1.</p></div>`;
                }

                 if (p2_task) {
                     sessionHTML += `<div class="session-part priority-2">
                        <h4>Prioridad #2: Nuevo Concepto (${p2_time} min)</h4>
                        <p>${parseGlossaryTerms(p2_task.taskData.text)}</p>
                        <div class="task-source">De: Semana ${p2_task.weekNum}, ${p2_task.dayData.title}</div>
                    </div>`;
                } else {
                     sessionHTML += `<div class="session-part priority-2"><h4>Prioridad #2: Nuevo Concepto (${p2_time} min)</h4><p>¡Has completado todo el plan! Reinicia el ciclo para alcanzar la maestría.</p></div>`;
                }

                if (p3_task) {
                     sessionHTML += `<div class="session-part priority-3">
                        <h4>Prioridad #3: Mantener Fortaleza (${p3_time} min)</h4>
                        <p>${parseGlossaryTerms(p3_task.taskData.text)}</p>
                         <div class="task-source">De: Semana ${p3_task.weekNum}, ${p3_task.dayData.title}</div>
                    </div>`;
                } else {
                     sessionHTML += `<div class="session-part priority-3"><h4>Prioridad #3: Mantener Fortaleza (${p3_time} min)</h4><p>Completa más ejercicios con 4-5 estrellas para que aparezcan aquí.</p></div>`;
                }

                sessionContent.innerHTML = sessionHTML;
                showModal(document.getElementById('generated-session-modal'));
            }

            document.getElementById('btn-shot-of-the-day').addEventListener('click', () => {
                const profiles = getProfiles();
                const progress = profiles[currentProfile]?.progress || {};
                const markedShots = progress.markedShots || {};
                const ratings = progress.ratings || {};

                const markedShotIds = Object.keys(markedShots);
                if (markedShotIds.length > 0) {
                    const randomMarkedId = markedShotIds[Math.floor(Math.random() * markedShotIds.length)];
                    displayIntelligentShot(randomMarkedId, "Reforzar un tiro problemático:");
                    return;
                }

                let completedWeeksTasks = [];
                let dayIndexOffset = 0;
                for (let i = 1; i <= totalWeeks; i++) {
                    const daysInThisWeek = allTrainingDays.slice(dayIndexOffset, dayIndexOffset + (profiles[currentProfile].config.selectedDays.length || 0));
                    if (daysInThisWeek.length === 0) break;

                    const tasksInWeek = daysInThisWeek.flatMap(d => d.tasks.map(t => ({ taskId: `w${i}-d${d.id}-${t.id}`, day: d, task: t, week: i })));
                    const totalTasks = tasksInWeek.length;
                    const completedTasksCount = tasksInWeek.filter(t => progress[t.taskId]).length;

                    if (totalTasks > 0 && completedTasksCount === totalTasks) {
                        completedWeeksTasks.push(...tasksInWeek);
                    }
                    dayIndexOffset += profiles[currentProfile].config.selectedDays.length;
                }

                const lowRatedTasks = completedWeeksTasks.filter(t => ratings[t.taskId] && ratings[t.taskId] < 3);
                 if (lowRatedTasks.length > 0) {
                    const randomLowRated = lowRatedTasks[Math.floor(Math.random() * lowRatedTasks.length)];
                    displayIntelligentShot(randomLowRated.taskId, "Reforzar un tiro con bajo rendimiento:");
                    return;
                }

                if (completedWeeksTasks.length > 0) {
                    const randomTask = completedWeeksTasks[Math.floor(Math.random() * completedWeeksTasks.length)];
                    displayIntelligentShot(randomTask.taskId, "Para repasar, te sugerimos practicar:");
                } else {
                     document.getElementById('shot-of-the-day-content').innerHTML = `<p style="text-align: center;">Completa al menos una semana al 100% para desbloquear el "Tiro del Día". ¡Sigue practicando!</p>`;
                }
                showModal(document.getElementById('shot-of-the-day-modal'));
            });

            function displayIntelligentShot(taskId, reasonText) {
                const taskInfo = findTaskById(taskId);
                if (taskInfo) {
                    const { dayData, taskData, weekNum } = taskInfo;
                    document.getElementById('shot-of-the-day-content').innerHTML = `
                        <p>${reasonText}</p>
                        <div class="reinforce-item">
                           <div class="reinforce-item-text">
                                ${parseGlossaryTerms(taskData.text)}
                                <span class="reinforce-item-source">De: Semana ${weekNum}, ${dayData.title}</span>
                           </div>
                           <button class="jump-to-task-btn" data-week="${weekNum}" data-day-section-id="day-section-${dayData.id}">Ir al Ejercicio</button>
                        </div>
                    `;
                    showModal(document.getElementById('shot-of-the-day-modal'));
                }
            }
        }

        function populateAchievementsTab(totalWeeks) {
            const grid = document.getElementById('achievements-grid');
            const profiles = getProfiles();
            const progress = profiles[currentProfile]?.progress || {};
            const unlocked = progress.unlockedAchievements || {};
            grid.innerHTML = '';

            for (const id in achievementsData) {
                const ach = achievementsData[id];
                const isUnlocked = unlocked[id];
                const div = document.createElement('div');
                div.className = 'achievement-item';
                if (isUnlocked) {
                    div.classList.add('unlocked');
                }
                div.innerHTML = `
                    <div class="achievement-icon">${ach.icon}</div>
                    <div class="achievement-details">
                        <h4>${ach.name}</h4>
                        <p>${ach.desc}</p>
                    </div>
                `;
                grid.appendChild(div);
            }
            const streak = progress.currentStreak || 0;
            document.getElementById('streak-counter').innerHTML = `${streak} 🔥`;
        }

        function checkAndAwardAchievements(totalWeeks) {
            const profiles = getProfiles();
            if (!currentProfile || !profiles[currentProfile]) return;
            const progress = profiles[currentProfile].progress || {};
            const userConfig = profiles[currentProfile].config;
            if (!progress.unlockedAchievements) progress.unlockedAchievements = {};

            for (const id in achievementsData) {
                if (!progress.unlockedAchievements[id]) {
                    const ach = achievementsData[id];
                    if (ach.condition(progress, userConfig, totalWeeks)) {
                        progress.unlockedAchievements[id] = true;
                        addPoints(100); // Achievement bonus
                        saveProfiles(profiles);
                        document.getElementById('unlocked-achievement-icon').textContent = ach.icon;
                        document.getElementById('unlocked-achievement-name').textContent = ach.name;
                        document.getElementById('unlocked-achievement-desc').textContent = ach.desc;
                        showModal(document.getElementById('achievement-unlocked-modal'));
                    }
                }
            }
        }

        function updatePracticeStreak(totalWeeks) {
            const profiles = getProfiles();
            if (!currentProfile || !profiles[currentProfile]) return;
            const progress = profiles[currentProfile].progress || {};
            const today = new Date().toISOString().split('T')[0];

            if (progress.lastPracticeDate === today) return;

            if (!progress.practiceDates) progress.practiceDates = {};
            progress.practiceDates[today] = (progress.practiceDates[today] || 0) + 1;

            const lastPractice = progress.lastPracticeDate;
            let streak = progress.currentStreak || 0;

            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];

            if (lastPractice === yesterdayStr) {
                streak++;
                addPoints(20 * streak); // Streak bonus
            } else if (lastPractice !== today) { // Only reset if the last practice wasn't today either
                streak = 1;
            }


            progress.currentStreak = streak;
            progress.lastPracticeDate = today;
            saveProfiles(profiles);
        }

        function addPoints(points) {
            if(isGuest) return;
            const profiles = getProfiles();
            if (!currentProfile || !profiles[currentProfile]) return; // Add safety check
            const progress = profiles[currentProfile].progress;
            if (!progress) { // Initialize progress if it doesn't exist
                 profiles[currentProfile].progress = { points: 0, level: 1 };
            }
            if (!progress.points) progress.points = 0;
            if (!progress.level) progress.level = 1;


            const oldLevel = progress.level;
            progress.points += points;

            const newLevel = Math.floor(progress.points / 500) + 1;
            if (newLevel > oldLevel) {
                progress.level = newLevel;
                document.getElementById('level-up-name').textContent = `¡Alcanzaste el Nivel ${newLevel}!`;
                document.getElementById('level-up-icon').textContent = '⭐';
                showModal(document.getElementById('level-up-modal'));
            }
            saveProfiles(profiles);
            updatePointsUI();
        }

        // --- INICIO DE LA MODIFICACIÓN 1 ---
        // Nueva función para restar puntos de experiencia
        function removePoints(points) {
            if(isGuest) return; // No hacer nada si es invitado
            const profiles = getProfiles();
            if (!currentProfile || !profiles[currentProfile] || !profiles[currentProfile].progress) return;
            
            const progress = profiles[currentProfile].progress;

            const oldLevel = progress.level;
            progress.points = Math.max(0, progress.points - points); // Asegurarse de que los puntos no sean negativos

            const newLevel = Math.floor(progress.points / 500) + 1;
            if (newLevel < oldLevel) {
                progress.level = newLevel;
                // Opcional: Podrías mostrar una notificación de "bajada de nivel" aquí
            }
            saveProfiles(profiles);
            updatePointsUI(); // Actualizar la barra de XP y Nivel
        }
        // --- FIN DE LA MODIFICACIÓN 1 ---

        function updatePointsUI() {
            if(isGuest) {
                document.getElementById('player-level-info').style.display = 'none';
                document.getElementById('xp-bar-container').style.display = 'none';
                return;
            }
            document.getElementById('player-level-info').style.display = 'block';
            document.getElementById('xp-bar-container').style.display = 'block';

            const profiles = getProfiles();
            // Add safety checks for profile and progress existence
            const progress = profiles[currentProfile]?.progress || {level: 1, points: 0};
            const level = progress.level || 1;
            const points = progress.points || 0;
            const pointsForNextLevel = 500;
            const pointsInCurrentLevel = points % pointsForNextLevel;
            const xpPercentage = (pointsForNextLevel > 0) ? (pointsInCurrentLevel / pointsForNextLevel) * 100 : 0; // Avoid division by zero


            document.getElementById('player-level-info').textContent = `Nivel ${level} (${points} XP)`;
            document.getElementById('xp-bar').style.width = `${xpPercentage}%`;
        }

        function populateCreateSessionList(totalWeeks) {
            const listContainer = document.getElementById('create-session-shot-list');
            listContainer.innerHTML = '';
            let currentWeek = 0;

            allTrainingDays.forEach(day => {
                const profileData = getProfiles()[currentProfile];
                if (!profileData || !profileData.config || !profileData.config.selectedDays) return; // Add check

                const daysPerWeek = profileData.config.selectedDays.length;
                if (daysPerWeek === 0) return; // Avoid division by zero

                const weekNum = Math.floor(allTrainingDays.findIndex(d => d.id === day.id) / daysPerWeek) + 1;


                if (weekNum !== currentWeek) {
                    currentWeek = weekNum;
                    const h4 = document.createElement('h4');
                    h4.textContent = `Semana ${currentWeek}`;
                    listContainer.appendChild(h4);
                }
                day.tasks.forEach(task => {
                    if (!task.type) return;
                    const taskId = `w${weekNum}-d${day.id}-${task.id}`;
                    const li = document.createElement('li');
                    li.innerHTML = `<label><input type="checkbox" value="${taskId}"> ${parseGlossaryTerms(task.text)}</label>`;
                    listContainer.appendChild(li);
                });
            });
        }

        function populateMySessionsList() {
            const list = document.getElementById('my-sessions-list');
            list.innerHTML = '';
            const profiles = getProfiles();
            const sessions = profiles[currentProfile]?.progress?.customSessions || {};

            if (Object.keys(sessions).length === 0) {
                list.innerHTML = '<p>No tienes sesiones personalizadas. ¡Crea una en la pestaña "Crear Sesión"!</p>';
                return;
            }

            for(const sessionId in sessions) {
                const session = sessions[sessionId];
                const li = document.createElement('li');
                li.className = 'my-session-item';
                li.innerHTML = `
                    <div class="my-session-item-text">
                        <strong>${session.name}</strong><br>
                        <small>${session.shots.length} tiros</small>
                    </div>
                    <div class="my-session-item-actions">
                        <button class="btn-start-custom-session" data-session-id="${session.id}">Iniciar</button>
                        <button class="btn-delete-custom-session" data-session-id="${session.id}" style="background-color:var(--danger-color)">Borrar</button>
                    </div>`;
                list.appendChild(li);
            }

            list.querySelectorAll('.btn-delete-custom-session').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const sessionId = e.target.dataset.sessionId;
                    saveState(sessionId, null, 'customSessions');
                    populateMySessionsList();
                });
            });

             list.querySelectorAll('.btn-start-custom-session').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const sessionId = e.target.dataset.sessionId;
                    startCustomSession(sessionId);
                });
            });
        }

        function startCustomSession(sessionId) {
            const profiles = getProfiles();
            const session = profiles[currentProfile]?.progress?.customSessions[sessionId];
            if (!session) return;

            showModal(null);

            // Remove existing custom session tab if it exists
            const existingTab = document.getElementById('tab-custom-session');
            if (existingTab) {
                existingTab.remove();
                document.querySelector('label[for="tab-custom-session"]')?.remove();
                document.getElementById('content-custom-session')?.remove();
            }

            // Create new tab elements
            const tabsContainer = document.getElementById('tabs-container');
            const wrapper = tabsContainer.querySelector('.tab-content-wrapper');

            const tabInput = document.createElement('input');
            tabInput.type = 'radio';
            tabInput.name = 'tabs';
            tabInput.id = 'tab-custom-session';
            tabInput.className = 'tab-input';

            const tabLabel = document.createElement('label');
            tabLabel.htmlFor = 'tab-custom-session';
            tabLabel.className = 'tab-label';
            tabLabel.textContent = session.name;

            const contentDiv = document.createElement('div');
            contentDiv.id = 'content-custom-session';
            contentDiv.className = 'tab-content';

            let sessionHTML = `<h2>${session.name}</h2>`;
            session.shots.forEach(taskId => {
                const taskInfo = findTaskById(taskId);
                if (taskInfo) {
                    sessionHTML += `<div class="day-section">
                        <ul><li class="task-item">
                            <span class="star-icon" data-task-id="${taskId}" title="Marcar como tiro problemático">&#9734;</span>
                            <input type="checkbox" id="${taskId}">
                            <label for="${taskId}">${parseGlossaryTerms(taskInfo.taskData.text)} ${taskInfo.taskData.goal ? `<span class="task-goal">(${taskInfo.taskData.goal})</span>` : ''}</label>
                            <button class="btn-task-note" data-task-id="${taskId}" data-task-text="${taskInfo.taskData.text.replace(/"/g, '&quot;')}">📝</button>
                            <button class="btn-practice-task" data-task-id="${taskId}" data-task-text="${taskInfo.taskData.text.replace(/"/g, '&quot;')}" data-task-goal="${taskInfo.taskData.goal || ''}">Practicar</button>
                            <button class="btn-ghost-mode" data-task-id="${taskId}" data-task-text="${taskInfo.taskData.text.replace(/"/g, '&quot;')}" data-task-goal="${taskInfo.taskData.goal || ''}">👻</button>
                            <div class="rating-stars" data-task-id="${taskId}">
                                <span data-value="5" title="5 Estrellas">&#9734;</span><span data-value="4" title="4 Estrellas">&#9734;</span><span data-value="3" title="3 Estrellas">&#9734;</span><span data-value="2" title="2 Estrellas">&#9734;</span><span data-value="1" title="1 Estrella">&#9734;</span>
                            </div>
                        </li></ul>
                        <div class="pdf-shot-buttons-container"></div>
                    </div>`;
                }
            });
            contentDiv.innerHTML = sessionHTML;

            tabsContainer.insertBefore(tabInput, wrapper);
            tabsContainer.insertBefore(tabLabel, wrapper);
            wrapper.appendChild(contentDiv);

            // Re-run the diagram button generation for the new content
            contentDiv.querySelectorAll('.day-section').forEach((daySection, index) => {
                 const taskId = session.shots[index];
                 const taskInfo = findTaskById(taskId);
                 if(!taskInfo) return;

                 const container = daySection.querySelector('.pdf-shot-buttons-container');
                 container.innerHTML = '';
                 let buttonsHTML = '<div class="pdf-shot-buttons"><span>Diagramas: </span>';
                 const match = taskInfo.taskData.text.match(/<b>(\d+)(?:-(\d+))?:/);
                 if(match) {
                     const start = parseInt(match[1]);
                     const end = match[2] ? parseInt(match[2]) : start;
                     for(let shotNum = start; shotNum <= end; shotNum++) {
                         buttonsHTML += `<button class="btn-view-diagram-single" data-shot-number="${shotNum}">${shotNum}</button>`;
                     }
                 }
                 buttonsHTML += '</div>';
                 container.innerHTML = buttonsHTML;
            });

            // Hide week tabs and show exit button
            document.querySelectorAll('.week-tab-label, .week-option').forEach(el => el.style.display = 'none');
            document.getElementById('btn-exit-custom-session').style.display = 'inline-block';

            tabInput.checked = true;
            tabInput.dispatchEvent(new Event('change', { bubbles: true }));
        }

        function exitCustomSessionMode() {
            document.querySelectorAll('.week-tab-label, .week-option').forEach(el => el.style.display = '');
            document.getElementById('btn-exit-custom-session').style.display = 'none';

            const customTab = document.getElementById('tab-custom-session');
             if (customTab) {
                customTab.remove();
                document.querySelector('label[for="tab-custom-session"]')?.remove();
                document.getElementById('content-custom-session')?.remove();
            }

            const firstWeekTab = document.getElementById('tab1');
            if (firstWeekTab) {
                firstWeekTab.checked = true;
                firstWeekTab.dispatchEvent(new Event('change', { bubbles: true }));
            }
        }

        // --- Interactive Tutorial Logic ---
        function initializeTutorial() {
            const tutorialSteps = [
                {
                    title: '¡Bienvenido a Tiro Maestro!',
                    content: 'Esta es una guía rápida para mostrarte las funciones principales. Puedes terminarla en cualquier momento.',
                    position: 'center'
                },
                {
                    element: '#user-welcome-container',
                    title: 'Tu Perfil y Nivel',
                    content: 'Aquí verás tu nombre y tu progreso. Gana puntos (XP) completando tareas, manteniendo rachas y desbloqueando logros para subir de nivel.'
                },
                {
                    element: '#todays-focus-container',
                    title: 'Foco del Día',
                    content: 'Si es uno de tus días de entrenamiento, aquí aparecerá un resumen de tu sesión. Haz clic en "Ir al Entrenamiento" para saltar directamente a los ejercicios de hoy.'
                },
                {
                    element: '.tabs-container .tab-label.week-tab-label',
                    title: 'Plan Semanal',
                    content: 'Tu entrenamiento está organizado en semanas. Avanza a la siguiente solo cuando cumplas el "Criterio de Avance" de la semana actual.'
                },
                {
                    element: '.day-section',
                    title: 'Sesión Diaria',
                    content: 'Cada sesión tiene un foco, tareas específicas y, a veces, un tiro clave para estudiar. Al final del día, puedes escribir en tu diario de práctica.'
                },
                {
                    element: '.task-item input[type="checkbox"]',
                    title: 'Completar Tareas',
                    content: 'Marca esta casilla cuando completes un ejercicio. Esto actualiza tu barra de progreso semanal y te da puntos de experiencia (XP).'
                },
                {
                    element: '.task-item .star-icon',
                    title: 'Marcar Tiros Difíciles',
                    content: 'Si un ejercicio te resulta difícil, haz clic en la estrella. Se guardará en la pestaña "Tiros a Reforzar" para que puedas practicarlo más tarde.'
                },
                {
                    element: '.task-item .btn-practice-task',
                    title: 'Práctica Interactiva',
                    content: 'Usa este botón para abrir el "Registrador de Tiros". Te permite llevar la cuenta de aciertos y fallos, y al final, te sugiere una calificación de estrellas.'
                },
                {
                    element: '.task-item .rating-stars',
                    title: 'Calificar tu Rendimiento',
                    content: 'Después de practicar, califica tu desempeño de 1 a 5 estrellas. Estas calificaciones alimentan los gráficos en la pestaña "Análisis".'
                },
                {
                    element: '#btn-generate-session',
                    title: 'Generar Sesión Inteligente',
                    content: '¿No sabes qué practicar? Esta función crea una sesión personalizada basada en tus debilidades (tiros marcados o con baja calificación) y tus fortalezas.'
                },
                {
                    element: 'label[for="tab-analysis"]',
                    title: 'Analiza tu Progreso',
                    content: 'Esta pestaña (y otras como Logros, Juego Mental, etc.) contiene herramientas adicionales para llevar tu juego al siguiente nivel. ¡Explóralas!',
                    action: () => document.querySelector('label[for="tab1"]').scrollIntoView()
                },
                {
                    title: '¡Listo para Empezar!',
                    content: '¡Eso es todo! Ya conoces lo básico. La maestría requiere práctica constante. ¡A la mesa!',
                    position: 'center'
                }
            ];

            let currentStep = 0;
            const overlay = document.getElementById('tutorial-overlay');
            const stepBox = document.getElementById('tutorial-step-box');

            function endTutorial() {
                overlay.classList.remove('visible');
                stepBox.classList.remove('visible');
                document.querySelector('.tutorial-highlight')?.classList.remove('tutorial-highlight');
            }

            function showTutorialStep(index) {
                document.querySelector('.tutorial-highlight')?.classList.remove('tutorial-highlight');

                const step = tutorialSteps[index];
                const targetElement = step.element ? document.querySelector(step.element) : null;

                document.getElementById('tutorial-title').textContent = step.title;
                document.getElementById('tutorial-content').textContent = step.content;
                document.getElementById('tutorial-step-counter').textContent = `${index + 1} / ${tutorialSteps.length}`;
                document.getElementById('tutorial-prev').disabled = index === 0;
                document.getElementById('tutorial-next').disabled = index === tutorialSteps.length - 1;

                if (step.action) {
                    step.action();
                }

                const isMobile = window.innerWidth <= 768;

                if (isMobile) {
                    // On mobile, just pin to the bottom. Clear any desktop styles.
                    stepBox.style.top = '';
                    stepBox.style.left = '';
                    stepBox.style.transform = '';
                    stepBox.style.bottom = '10px';
                    stepBox.style.left = '50%';
                    stepBox.style.transform = 'translateX(-50%)';
                    if (targetElement) {
                         targetElement.classList.add('tutorial-highlight');
                         targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                } else {
                    // On desktop, clear mobile style
                    stepBox.style.bottom = '';

                    if (targetElement) {
                        // Clear centered-style transform
                        stepBox.style.transform = '';

                        targetElement.classList.add('tutorial-highlight');
                        targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });

                        setTimeout(() => {
                            const targetRect = targetElement.getBoundingClientRect();
                            const boxWidth = stepBox.offsetWidth;
                            const boxHeight = stepBox.offsetHeight;

                            let top = targetRect.bottom + 15;
                            if (top + boxHeight > window.innerHeight - 10) {
                                top = targetRect.top - boxHeight - 15;
                            }
                            if (top < 10) { top = 10; }

                            let left = targetRect.left + (targetRect.width / 2) - (boxWidth / 2);
                            if (left < 10) { left = 10; }
                            if (left + boxWidth > window.innerWidth - 10) {
                                left = window.innerWidth - boxWidth - 10;
                            }

                            stepBox.style.top = `${top}px`;
                            stepBox.style.left = `${left}px`;
                        }, 300);

                    } else if (step.position === 'center') {
                        // Set centered styles, overriding any previous top/left in px
                        stepBox.style.top = '50%';
                        stepBox.style.left = '50%';
                        stepBox.style.transform = 'translate(-50%, -50%)';
                    }
                }
            }

            document.getElementById('btn-tutorial').addEventListener('click', () => {
                currentStep = 0;
                overlay.classList.add('visible');
                stepBox.classList.add('visible');
                showTutorialStep(currentStep);
            });

            document.getElementById('tutorial-next').addEventListener('click', () => {
                if(currentStep < tutorialSteps.length - 1) {
                    currentStep++;
                    showTutorialStep(currentStep);
                }
            });

             document.getElementById('tutorial-prev').addEventListener('click', () => {
                if(currentStep > 0) {
                    currentStep--;
                    showTutorialStep(currentStep);
                }
            });

            [overlay, document.getElementById('tutorial-end')].forEach(el => el.addEventListener('click', endTutorial));
        }

        // Auto-ingreso con el jugador global único de Tiro Maestro (sin pedir crear usuario duplicado)
        try {
            const unified = JSON.parse(localStorage.getItem('tiroMaestro_profile') || 'null');
            let globalUser = unified && unified.activeUser ? String(unified.activeUser).trim() : '';
            if (!globalUser && window.parent && window.parent !== window) globalUser = 'Invitado';
            if (globalUser) {
                const profiles = getProfiles();
                let matchKey = Object.keys(profiles).find(k => k.toLowerCase() === globalUser.toLowerCase());
                if (!matchKey) {
                    matchKey = globalUser;
                    profiles[matchKey] = {
                        config: { selectedDays: ['Lunes', 'Miércoles', 'Viernes'] },
                        progress: { points: 0, level: 1 }
                    };
                    saveProfiles(profiles);
                } else if (!profiles[matchKey].config || !profiles[matchKey].config.selectedDays || profiles[matchKey].config.selectedDays.length === 0) {
                    profiles[matchKey].config = { selectedDays: ['Lunes', 'Miércoles', 'Viernes'] };
                    saveProfiles(profiles);
                }
                startSession(matchKey);
            }
            // Si el usuario pulsa Cambiar Perfil dentro del iframe, abrir el portal único de Tiro Maestro
            const changeProfileBtn = document.getElementById('btn-change-profile');
            if (changeProfileBtn && window.parent && window.parent !== window) {
                changeProfileBtn.addEventListener('click', (e) => {
                    e.stopImmediatePropagation();
                    window.parent.postMessage({ type: 'tiro-maestro:open-entry' }, '*');
                }, true);
            }
        } catch (e) {}

    });
