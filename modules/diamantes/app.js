        // GLOBALS
        let isTrainingMode = false, solutionRevealed = false, globalClothColor = '#047857', globalGripColor = '#cbd5e1', systemToSave = null, isAudioEnabled = true;
        let globalMirrorX = false, globalMirrorY = false; 
        function changeMirror(){globalMirrorX = document.getElementById('mirrorX').value === 'true'; globalMirrorY = document.getElementById('mirrorY').value === 'true'; let a=document.querySelector('.tab-content.active'); if(a) switchTab(a.id);} window.changeMirror = changeMirror;
        const AudioEngine={ctx:new(window.AudioContext||window.webkitAudioContext)(),playCueHit:()=>{if(!isAudioEnabled)return;if(AudioEngine.ctx.state==='suspended')AudioEngine.ctx.resume();let o=AudioEngine.ctx.createOscillator(),g=AudioEngine.ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(600,AudioEngine.ctx.currentTime);o.frequency.exponentialRampToValueAtTime(100,AudioEngine.ctx.currentTime+0.1);g.gain.setValueAtTime(0.5,AudioEngine.ctx.currentTime);g.gain.exponentialRampToValueAtTime(0.01,AudioEngine.ctx.currentTime+0.1);o.connect(g);g.connect(AudioEngine.ctx.destination);o.start();o.stop(AudioEngine.ctx.currentTime+0.1);},playRailHit:()=>{if(!isAudioEnabled)return;if(AudioEngine.ctx.state==='suspended')AudioEngine.ctx.resume();let o=AudioEngine.ctx.createOscillator(),g=AudioEngine.ctx.createGain();o.type='sine';o.frequency.setValueAtTime(300,AudioEngine.ctx.currentTime);o.frequency.exponentialRampToValueAtTime(100,AudioEngine.ctx.currentTime+0.1);g.gain.setValueAtTime(0.3,AudioEngine.ctx.currentTime);g.gain.exponentialRampToValueAtTime(0.01,AudioEngine.ctx.currentTime+0.1);o.connect(g);g.connect(AudioEngine.ctx.destination);o.start();o.stop(AudioEngine.ctx.currentTime+0.1);},playBallHit:()=>{if(!isAudioEnabled)return;if(AudioEngine.ctx.state==='suspended')AudioEngine.ctx.resume();let o=AudioEngine.ctx.createOscillator(),g=AudioEngine.ctx.createGain();o.type='square';o.frequency.setValueAtTime(800,AudioEngine.ctx.currentTime);o.frequency.exponentialRampToValueAtTime(200,AudioEngine.ctx.currentTime+0.05);g.gain.setValueAtTime(0.4,AudioEngine.ctx.currentTime);g.gain.exponentialRampToValueAtTime(0.01,AudioEngine.ctx.currentTime+0.05);o.connect(g);g.connect(AudioEngine.ctx.destination);o.start();o.stop(AudioEngine.ctx.currentTime+0.05);}};
        function switchTab(id){document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));document.querySelectorAll('.tab-content').forEach(c=>c.classList.remove('active'));if(document.getElementById('btn-'+id.replace('tab-','')))document.getElementById('btn-'+id.replace('tab-','')).classList.add('active');if(document.getElementById(id))document.getElementById(id).classList.add('active');if(window.AppSimetria)window.AppSimetria.pause();if(window.AppTriangulacion)window.AppTriangulacion.pause();if(window.AppPlus)window.AppPlus.pause();if(window.AppSid)window.AppSid.pause();if(window.AppBase50)window.AppBase50.pause();solutionRevealed=false;if(id==='tab-simetria'&&window.AppSimetria){window.AppSimetria.resume();if(isTrainingMode)window.AppSimetria.randomize();}if(id==='tab-triangulacion'&&window.AppTriangulacion){window.AppTriangulacion.resume();if(isTrainingMode)window.AppTriangulacion.randomize();}if(id==='tab-plus'&&window.AppPlus){window.AppPlus.resume();if(isTrainingMode)window.AppPlus.randomize();}if(id==='tab-sid'&&window.AppSid){window.AppSid.resume();if(isTrainingMode)window.AppSid.randomize();}if(id==='tab-base50'&&window.AppBase50){window.AppBase50.resume();if(isTrainingMode)window.AppBase50.randomize();}} window.switchTab=switchTab;
        function toggleTrainingMode(){isTrainingMode=!isTrainingMode;solutionRevealed=false;const b=document.getElementById('btnTraining');if(isTrainingMode){b.classList.replace('bg-slate-700','bg-yellow-600');b.classList.replace('hover:bg-slate-600','hover:bg-yellow-500');b.classList.add('animate-pulse');let aT=document.querySelector('.tab-content.active').id;if(aT==='tab-simetria')window.AppSimetria.randomize();if(aT==='tab-triangulacion')window.AppTriangulacion.randomize();if(aT==='tab-plus')window.AppPlus.randomize();if(aT==='tab-sid')window.AppSid.randomize();if(aT==='tab-base50')window.AppBase50.randomize();}else{b.classList.replace('bg-yellow-600','bg-slate-700');b.classList.replace('hover:bg-yellow-500','hover:bg-slate-600');b.classList.remove('animate-pulse');let aT=document.querySelector('.tab-content.active').id;if(aT==='tab-simetria')window.AppSimetria.resume();if(aT==='tab-triangulacion')window.AppTriangulacion.resume();if(aT==='tab-plus')window.AppPlus.resume();if(aT==='tab-sid')window.AppSid.resume();if(aT==='tab-base50')window.AppBase50.resume();}} window.toggleTrainingMode=toggleTrainingMode;
        function toggleAudio(){isAudioEnabled=!isAudioEnabled;document.getElementById('btnAudio').textContent=isAudioEnabled?'🔊 Sonido':'🔇 Mute';document.getElementById('btnAudio').classList.toggle('text-slate-400',!isAudioEnabled);if(isAudioEnabled&&AudioEngine.ctx.state==='suspended')AudioEngine.ctx.resume();} window.toggleAudio=toggleAudio;
        function toggleFullscreen(){const f=document.body.classList.contains('is-fullscreen');const next=!f;document.body.classList.toggle('is-fullscreen',next);if(!next)document.body.classList.remove('ui-hidden');document.querySelectorAll('.btn-toggle-ui').forEach(b=>b.innerHTML='👁️ Ocultar Herramientas');if(window.parent&&window.parent!==window){window.parent.postMessage({type:'tiro-maestro:immersive',active:next,hideShellFab:next},'*');}} window.toggleFullscreen=toggleFullscreen; document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement){document.body.classList.remove('is-fullscreen');if(window.parent&&window.parent!==window){window.parent.postMessage({type:'tiro-maestro:immersive',active:false},'*');}}}); document.addEventListener('keydown',(e)=>{if(e.key==='Escape'&&document.body.classList.contains('is-fullscreen'))toggleFullscreen();});
        function toggleUI() { document.body.classList.toggle('ui-hidden'); const isHidden = document.body.classList.contains('ui-hidden'); document.querySelectorAll('.btn-toggle-ui').forEach(b => b.innerHTML = isHidden ? '👁️ Ver Herramientas' : '👁️ Ocultar Herramientas'); } window.toggleUI = toggleUI;
        function rotateCurrentApp() { let aT = document.querySelector('.tab-content.active'); if(aT) { let id = aT.id; if(id==='tab-simetria') window.AppSimetria.rotate(); if(id==='tab-triangulacion') window.AppTriangulacion.rotate(); if(id==='tab-plus') window.AppPlus.rotate(); if(id==='tab-sid') window.AppSid.rotate(); if(id==='tab-base50') window.AppBase50.rotate(); } } window.rotateCurrentApp=rotateCurrentApp;
        function changeClothColor(c){globalClothColor=c;document.querySelectorAll('.customColorPicker').forEach(e=>e.value=c);let r=parseInt(c.substring(1,3),16),g=parseInt(c.substring(3,5),16),b=parseInt(c.substring(5,7),16);changeGripColor((0.299*r+0.587*g+0.114*b)>130?'#1e293b':'#ffffff');} window.changeClothColor=changeClothColor;
        function changeGripColor(c){globalGripColor=c;document.querySelectorAll('.customGripPicker').forEach(e=>e.value=c);} window.changeGripColor=changeGripColor;
        function openSaveModal(s){systemToSave=s;document.getElementById('saveShotName').value='';document.getElementById('saveModal').classList.remove('hidden');} function closeSaveModal(){document.getElementById('saveModal').classList.add('hidden');}
        function confirmSaveShot(){let n=document.getElementById('saveShotName').value.trim()||"Tiro Estratégico",st=null;if(systemToSave==='simetria')st=window.AppSimetria.getState();if(systemToSave==='triangulacion')st=window.AppTriangulacion.getState();if(systemToSave==='plus')st=window.AppPlus.getState();if(systemToSave==='sid')st=window.AppSid.getState();if(systemToSave==='base50')st=window.AppBase50.getState();let sv=JSON.parse(localStorage.getItem('billarSavedShots'))||[];sv.push({id:Date.now(),systemId:systemToSave,name:n,date:new Date().toLocaleDateString(),state:st});localStorage.setItem('billarSavedShots',JSON.stringify(sv));closeSaveModal();} window.openSaveModal=openSaveModal;window.closeSaveModal=closeSaveModal;window.confirmSaveShot=confirmSaveShot;
        function openShotsModal(){renderShotsList();document.getElementById('shotsModal').classList.remove('hidden');} function closeShotsModal(){document.getElementById('shotsModal').classList.add('hidden');}
        function renderShotsList(){let sv=JSON.parse(localStorage.getItem('billarSavedShots'))||[],h=sv.length===0?'<p class="text-slate-400 text-sm text-center py-6">No tienes tiros guardados.</p>':'';sv.reverse().forEach(s=>{let n={'simetria':'Mitades','triangulacion':'Triangulación','plus':'Sis. Plus','sid':'Sis. SID','base50':'Base 50'}[s.systemId];h+=`<div class="shot-item bg-slate-900 border border-slate-700 rounded-lg p-3 flex justify-between items-center transition-colors"><div class="overflow-hidden"><h4 class="text-emerald-400 font-bold text-sm truncate pr-2">${s.name}</h4><p class="text-slate-500 text-[10px] uppercase">${n} • ${s.date}</p></div><div class="flex gap-2 flex-shrink-0"><button onclick="loadShot(${s.id})" class="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded text-xs font-bold transition">Cargar</button><button onclick="deleteShot(${s.id})" class="bg-red-900/50 hover:bg-red-600 text-white px-2.5 py-1.5 rounded text-xs font-bold transition border border-red-800">✕</button></div></div>`;});document.getElementById('shotsList').innerHTML=h;}
        function deleteShot(i){let sv=JSON.parse(localStorage.getItem('billarSavedShots'))||[];localStorage.setItem('billarSavedShots',JSON.stringify(sv.filter(s=>s.id!==i)));renderShotsList();}
        function loadShot(i){let s=(JSON.parse(localStorage.getItem('billarSavedShots'))||[]).find(x=>x.id===i);if(!s)return;if(isTrainingMode)toggleTrainingMode();switchTab('tab-'+s.systemId);if(s.systemId==='simetria')window.AppSimetria.loadState(s.state);if(s.systemId==='triangulacion')window.AppTriangulacion.loadState(s.state);if(s.systemId==='plus')window.AppPlus.loadState(s.state);if(s.systemId==='sid')window.AppSid.loadState(s.state);if(s.systemId==='base50')window.AppBase50.loadState(s.state);closeShotsModal();} window.openShotsModal=openShotsModal;window.closeShotsModal=closeShotsModal;window.deleteShot=deleteShot;window.loadShot=loadShot;
        
        const helpData = {
            'mitades': {
                title: 'Sistema de Mitades',
                content: `<p><b>El Sistema de Mitades</b> te permite encontrar el punto de ataque exacto en la banda contraria basándote en la simetría geométrica.</p>
                <ul class="list-disc pl-5 mt-2 space-y-1 text-slate-300">
                    <li>Identifica el valor de tu bola blanca (Salida).</li>
                    <li>Identifica el valor hacia donde quieres enviar la bola (Llegada).</li>
                    <li>Encuentra el punto medio exacto entre ambos valores.</li>
                    <li>Apunta a ese número en la banda contraria sin efecto (golpe seco y centrado).</li>
                </ul>
                <p class="mt-2 text-[11px] text-slate-400">Útil para resolver situaciones de "banda previa" sencillas (tiros de frente) donde no se requiere efecto para ganar ángulo.</p>`
            },
            'triangulacion': {
                title: 'Triangulación',
                content: `<p><b>Triangulación</b> es un método puramente visual y geométrico para calcular desplazamientos sin necesidad de memorizar numeraciones complejas.</p>
                <div class="bg-emerald-900/30 p-3 rounded mt-2 border border-emerald-700/50">
                    <span class="font-mono text-emerald-300 block mb-1">Desplazamiento = L × [ A ÷ (A+B) ]</span>
                </div>
                <ul class="list-disc pl-5 mt-2 space-y-1 text-slate-300">
                    <li><b>L (Separación):</b> Distancia horizontal base entre la bola blanca y la bola objetivo.</li>
                    <li><b>A (Altura Blanca):</b> Distancia vertical de tu bola hacia la banda de ataque.</li>
                    <li><b>B (Altura Objetivo):</b> Distancia vertical de la bola destino a la banda de ataque.</li>
                </ul>
                <p class="mt-2 text-[11px] text-slate-400">Calculas la proporción visual de la altura y desplazas esa misma fracción sobre la separación base. Golpea sin efecto.</p>`
            },
            'plus': {
                title: 'Sistema Plus',
                content: `<p><b>El Sistema Plus</b> se utiliza para tiros de dos o más bandas (ataque corta - larga - larga).</p>
                <div class="bg-purple-900/30 p-3 rounded mt-2 border border-purple-700/50">
                    <span class="text-purple-300 font-bold block mb-1 text-[13px]">Modo Clásico (Numérico):</span>
                    <span class="font-mono text-white text-[12px]">Llegada - Salida = Ataque (Banda Corta)</span><br>
                    <span class="text-[11px] text-slate-400">Utilizado tradicionalmente contando la mesa en decenas (10, 20, 30, etc.).</span>
                </div>
                <div class="bg-fuchsia-900/30 p-3 rounded mt-2 border border-fuchsia-700/50">
                    <span class="text-fuchsia-300 font-bold block mb-1 text-[13px]">Modo Vallejo (Espacios):</span>
                    <i class="text-[11px] block mb-1 text-slate-300">Basado en las lecciones de Marco T. Vallejo</i>
                    <span class="font-mono text-white text-[12px]">Distancia (Espacios) ÷ 2 = Ataque en Diamantes</span><br>
                    <span class="text-[11px] text-slate-400">Olvida las restas grandes: cuenta cuántos <b>espacios físicos de diamantes</b> hay entre tu Salida y tu Llegada en la banda larga. Divide esos espacios a la mitad para obtener el diamante al que debes apuntar en la banda corta.</span>
                </div>
                <p class="mt-2 text-[11px] text-slate-400 text-center border-t border-slate-700 pt-2"><b>Técnica:</b> Requiere efecto 2 o 3 (a favor) y un golpe penetrado para que la bola "agarre" la segunda banda. Considera compensar restando medio diamante si llegas al rincón.</p>`
            },
            'sid': {
                title: 'Sistema SID',
                content: `<p><b>El Sistema SID</b> es un sistema de naturaleza multiplicativa, excelente para resolver bricoles cortos (jugar por banda antes que tocar bola).</p>
                <div class="bg-orange-900/30 p-3 rounded mt-2 border border-orange-700/50">
                    <span class="font-mono text-orange-300 block mb-1">Ataque = Salida × Llegada</span>
                </div>
                <ul class="list-disc pl-5 mt-2 space-y-1 text-slate-300">
                    <li>El sistema asigna valores pequeños (1 a 8) a la banda de salida.</li>
                    <li>Asigna valores decimales multiplicadores (ej: 0.5, 1, 1.5, 2) a la banda de llegada.</li>
                    <li>El producto exacto proyecta el número al que debes apuntar en la primera banda.</li>
                </ul>
                <p class="mt-2 text-[11px] text-slate-400">Se ejecuta normalmente con <b>efecto favor máximo</b> (Efecto 3 o 4) para garantizar que la geometría responda correctamente a la multiplicación de ángulos cortos.</p>`
            },
            'base50': {
                title: 'Sistema Base 50 (LKL)',
                content: `<p><b>El Sistema Base 50 (LKL)</b> es el rey del billar a tres bandas. Funciona para rodadas, cajones y doble vueltas.</p>
                <div class="bg-indigo-900/30 p-3 rounded mt-2 border border-indigo-700/50">
                    <span class="font-mono text-indigo-300 block mb-1">Salida (CB) - Llegada (3R) = Ataque (1R)</span>
                </div>
                <ul class="list-disc pl-5 mt-2 space-y-1 text-[12px] text-slate-300">
                    <li><b>Llegadas Variables (El secreto de Carrasco):</b> Según el maestro Jaime Carrasco, la llegada al rincón varía dependiendo de tu zona de salida ("cabaña"). Salir desde el 50 para llegar al 20 no hace el mismo rincón que si sales del 90.</li>
                    <li><b>Zonas de Color en Ataque:</b> Representan las 4 "cabañas" del sistema.
                        <ul class="list-none pl-2 mt-1 space-y-1 border-l-2 border-slate-600">
                            <li><span class="text-cyan-400 font-bold">■ Celeste (0-20):</span> Cabaña Pequeña</li>
                            <li><span class="text-emerald-400 font-bold">■ Verde (20-40):</span> Cabaña Mediana</li>
                            <li><span class="text-yellow-400 font-bold">■ Amarillo (40-55):</span> Cabaña Grande</li>
                            <li><span class="text-red-400 font-bold">■ Rojo (55+):</span> Cabaña Súper Grande</li>
                        </ul>
                    </li>
                    <li><b>No te encasilles en el Efecto 3:</b> Modula tu efecto. Usa efecto 1 o 2 para llegadas muy cortas (ej: 10 o 20) y reserva el efecto 3 o 4 para llegadas largas por encima del 30 o 40.</li>
                </ul>
                <div class="bg-slate-800 p-2 mt-2 border-l-2 border-yellow-400 rounded">
                    <span class="text-yellow-400 font-bold text-[11px] block uppercase">💡 Tip del Maestro José Gómez:</span>
                    <span class="text-slate-400 text-[11px]">En posiciones estrechas (banda previa a un espacio cerrado), olvida los números. Fija visualmente el punto exacto en el paño al que la blanca debe rebotar, acomódate mirando ese punto, lanza el taco y <b>"no parpadees"</b>.</span>
                </div>`
            }
        };
        function showHelp(i){document.getElementById('helpTitle').textContent=helpData[i].title;document.getElementById('helpContent').innerHTML=helpData[i].content;document.getElementById('helpModal').classList.remove('hidden');} function closeHelp(){document.getElementById('helpModal').classList.add('hidden');} window.showHelp=showHelp;window.closeHelp=closeHelp;
        
        const MathUtils={lerp:(s,e,a)=>s+(e-s)*(1-Math.pow(1-a,3)),distToSegment:(p,v,w)=>{let l2=(w.x-v.x)**2+(w.y-v.y)**2;if(l2===0)return Math.hypot(p.x-v.x,p.y-v.y);let t=Math.max(0,Math.min(1,((p.x-v.x)*(w.x-v.x)+(p.y-v.y)*(w.y-v.y))/l2));return Math.hypot(p.x-(v.x+t*(w.x-v.x)),p.y-(v.y+t*(w.y-v.y)));},applySnapping:(v,s)=>Math.round(v/s)*s,projectPointOnSegment:(p,v,w)=>{let l2=(w.x-v.x)**2+(w.y-v.y)**2;if(l2===0)return{x:v.x,y:v.y};let t=Math.max(0,Math.min(1,((p.x-v.x)*(w.x-v.x)+(p.y-v.y)*(w.y-v.y))/l2));return{x:v.x+t*(w.x-v.x),y:v.y+t*(w.y-v.y)};},isPointInPocket:(pt,pX,pY,pW,pH,r=32)=>{const pks=[{x:pX,y:pY},{x:pX+pW/2,y:pY},{x:pX+pW,y:pY},{x:pX,y:pY+pH},{x:pX+pW/2,y:pY+pH},{x:pX+pW,y:pY+pH}];return pks.some(pk=>Math.hypot(pt.x-pk.x,pt.y-pk.y)<r);}};
        
        const CanvasUtils={
            setupRetina:(c,x,w,h)=>{const d=window.devicePixelRatio||1;c.width=w*d;c.height=h*d;x.scale(d,d);c._logW=w;c._logH=h;},
            getTouchPos:(c,e)=>{const r=c.getBoundingClientRect();let cx=e.clientX,cy=e.clientY;if(e.touches&&e.touches.length>0){cx=e.touches[0].clientX;cy=e.touches[0].clientY;}const s=Math.min(r.width/c._logW,r.height/c._logH);return{x:(cx-r.left-(r.width-c._logW*s)/2)/s,y:(cy-r.top-(r.height-c._logH*s)/2)/s};},
            drawBaseTable:(cx,pX,pY,pW,pH,op=1)=>{cx.save();cx.globalAlpha=op;cx.fillStyle='#451a03';cx.fillRect(pX-45,pY-45,pW+90,pH+90);cx.fillStyle=globalClothColor;cx.fillRect(pX,pY,pW,pH);cx.strokeStyle='#000';cx.lineWidth=6;cx.strokeRect(pX,pY,pW,pH);cx.fillStyle='#0a0a0a';[{x:pX,y:pY},{x:pX+pW/2,y:pY},{x:pX+pW,y:pY},{x:pX,y:pY+pH},{x:pX+pW/2,y:pY+pH},{x:pX+pW,y:pY+pH}].forEach(p=>{cx.beginPath();cx.arc(p.x,p.y,25,0,Math.PI*2);cx.fill();});cx.restore();},
            drawStandardDiamonds:(cx,pX,pY,pW,pH,sG=false)=>{let dX=pW/8,dY=pH/4;if(sG&&(!isTrainingMode||solutionRevealed)){cx.save();cx.globalAlpha=0.2;cx.strokeStyle=globalGripColor;cx.lineWidth=1;for(let i=1;i<=7;i++){cx.beginPath();cx.moveTo(pX+i*dX,pY);cx.lineTo(pX+i*dX,pY+pH);cx.stroke();}for(let i=1;i<=3;i++){cx.beginPath();cx.moveTo(pX,pY+i*dY);cx.lineTo(pX+pW,pY+i*dY);cx.stroke();}cx.strokeStyle='#ef4444';cx.setLineDash([4,4]);for(let i=0;i<=7;i++){cx.beginPath();cx.moveTo(pX+(i+0.5)*dX,pY);cx.lineTo(pX+(i+0.5)*dX,pY+pH);cx.stroke();}for(let i=0;i<=3;i++){cx.beginPath();cx.moveTo(pX,pY+(i+0.5)*dY);cx.lineTo(pX+pW,pY+(i+0.5)*dY);cx.stroke();}cx.restore();}const dS=(x1,y1,x2,y2)=>{cx.lineWidth=1.5;for(let j=1;j<10;j++){let px=x1+(x2-x1)*(j/10),py=y1+(y2-y1)*(j/10);if(j===5){cx.fillStyle='#ef4444';cx.beginPath();cx.arc(px,py,2.5,0,Math.PI*2);cx.fill();}else{cx.strokeStyle='#38bdf8';cx.beginPath();if(y1===y2){cx.moveTo(px,py-3);cx.lineTo(px,py+3);}else{cx.moveTo(px-3,py);cx.lineTo(px+3,py);}cx.stroke();}}};for(let i=0;i<8;i++){let px1=pX+i*dX,px2=pX+(i+1)*dX;dS(px1,pY-15,px2,pY-15);dS(px1,pY+pH+15,px2,pY+pH+15);if(i>0){cx.fillStyle=globalGripColor;cx.beginPath();cx.arc(px1,pY-15,4,0,Math.PI*2);cx.fill();cx.beginPath();cx.arc(px1,pY+pH+15,4,0,Math.PI*2);cx.fill();}}for(let i=0;i<4;i++){let py1=pY+i*dY,py2=pY+(i+1)*dY;dS(pX-15,py1,pX-15,py2);dS(pX+pW+15,py1,pX+pW+15,py2);if(i>0){cx.fillStyle=globalGripColor;cx.beginPath();cx.arc(pX-15,py1,4,0,Math.PI*2);cx.fill();cx.beginPath();cx.arc(pX+pW+15,py1,4,0,Math.PI*2);cx.fill();}}},
            drawPostImpact:(cx,x1,y1,x2,y2)=>{let dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy);if(d===0)return;dx/=d;dy/=d;cx.beginPath();cx.moveTo(x2,y2);cx.lineTo(x2-dy*40,y2+dx*40);cx.moveTo(x2,y2);cx.lineTo(x2+dy*40,y2-dx*40);cx.strokeStyle='rgba(255,255,255,0.6)';cx.lineWidth=2;cx.setLineDash([4,4]);cx.stroke();cx.setLineDash([]);},
            drawObstacle:(cx,ob)=>{if(!ob.active)return;cx.beginPath();cx.arc(ob.x,ob.y,ob.radius+Math.sin(Date.now()/150)*2,0,Math.PI*2);cx.fillStyle='rgba(239,68,68,0.4)';cx.fill();cx.beginPath();cx.arc(ob.x,ob.y,ob.radius,0,Math.PI*2);cx.fillStyle='#dc2626';cx.fill();cx.strokeStyle='#fff';cx.lineWidth=2;cx.stroke();}
        };

        // APP 1: SIMETRÍA
        window.AppSimetria = (() => {
            const cv = document.getElementById('canvasSimetria'), cx = cv.getContext('2d');
            const uSal = document.getElementById('simSalida'), uDes = document.getElementById('simDestino'), uAtq = document.getElementById('simAtaque');
            const bAn = document.getElementById('btnAnimarSim'), sel = document.getElementById('mitadesSelect');
            const uDec = document.getElementById('simDecor'), uTit = document.getElementById('simTitle'), fsF = document.getElementById('fsFormulaSim');
            const pd = 60, pW = 800, pH = 400, pX = pd, sX = pW / 8, sY = pH / 8;
            const cwS = pW + pd * 2, cwD = pW * 2 + pd * 2, ch = pH + pd * 2, chD = pH * 2 + pd * 2;
            let flipX=false, flipY=false;
            let pY_base = pd, sG = false, isA = false, sM = false, sP = false, aP = 0, tr = [], isAct = false, lId, isP = true, isB = false, isSF = false;
            const mX=x=>flipX?pX+pW-(x-pX):x, mY=y=>flipY?pY_base+pH-(y-pY_base):y;
            const lX=x=>flipX?pX+pW-(x-pX):x, lY=y=>flipY?pY_base+pH-(y-pY_base):y;
            let bl = {x: 0, y: 0, radius: 15}, tg = {x: 0, y: 0, radius: 15}, ob = {active: false, x: pX + pW / 2, y: pY_base + pH / 2, radius: 16};
            let pS = {x: 0, y: 0}, pAt = {x: 0, y: 0}, pT = {x: 0, y: 0}, dI = null, oB = {x: 0, y: 0};
            function rP() {if (sel.value === 'larga') { bl.x = pX + sX * 6; bl.y = pY_base + pH - 20; tg.x = pX + sX * 2; tg.y = pY_base + pH - 20; } else { bl.x = pX + sX * 4; bl.y = pY_base + pH - 20; tg.x = pX + sX * 2; tg.y = pY_base + sY * 2; } pS = {x: bl.x, y: bl.y}; pT = {x: tg.x, y: tg.y}; ob.x = pX + pW / 2; ob.y = pY_base + pH / 2; isSF = false; sCS();}
            function rmP() {let at = 0; sCS(); do {bl.x = pX + sX + Math.random() * (pW - 2 * sX); bl.y = pY_base + sY + Math.random() * (pH - 2 * sY); tg.x = pX + sX + Math.random() * (pW - 2 * sX); tg.y = pY_base + sY + Math.random() * (pH - 2 * sY); pS = {x: bl.x, y: bl.y}; pT = {x: tg.x, y: tg.y}; uM(); at++;} while (!isP && at < 100); if (ob.active) { ob.x = MathUtils.lerp(pS.x, pAt.x, 0.5); ob.y = MathUtils.lerp(pS.y, pAt.y, 0.5); } oB = {x: bl.x, y: bl.y}; isSF = false; solutionRevealed = false; uM();}
            function sCS() {let lW = sM && sel.value === 'corta' ? cwD : cwS; let lH = sM && sel.value === 'larga' ? chD : ch; let nY = sM && sel.value === 'larga' ? pd + pH : pd; CanvasUtils.setupRetina(cv, cx, lW, lH); let dY = nY - pY_base; pY_base = nY; bl.y += dY; tg.y += dY; pS.y += dY; pT.y += dY; ob.y += dY; bl.x = Math.max(pX, Math.min(pX + pW, bl.x)); bl.y = Math.max(pY_base, Math.min(pY_base + pH, bl.y)); tg.x = Math.max(pX, Math.min(pX + pW, tg.x)); tg.y = Math.max(pY_base, Math.min(pY_base + pH, tg.y)); ob.x = Math.max(pX, Math.min(pX + pW, ob.x)); ob.y = Math.max(pY_base, Math.min(pY_base + pH, ob.y)); pS.x = bl.x; pS.y = bl.y; pT.x = tg.x; pT.y = tg.y; oB = {x: bl.x, y: bl.y}; uM();}
            function hD(e) {if (e.touches && e.touches.length > 1) return; if (isA || !isAct) return; const p = CanvasUtils.getTouchPos(cv, e); let px = lX(p.x), py = lY(p.y); let d = (p1, p2) => Math.hypot(p2.y - p1.y, p2.x - p1.x); if (d({x:px,y:py}, pS) <= bl.radius * 4) { dI = 'ball'; e.preventDefault(); } else if (d({x:px,y:py}, tg) <= tg.radius * 4) { dI = 'target'; e.preventDefault(); } else if (ob.active && d({x:px,y:py}, ob) <= ob.radius * 4) { dI = 'obstacle'; e.preventDefault(); }}
            function hM(e) {if (e.touches && e.touches.length > 1) return; if (!dI || isA || !isAct) return; e.preventDefault(); const p = CanvasUtils.getTouchPos(cv, e); let px=lX(p.x), py=lY(p.y); let bX = Math.max(pX + 15, Math.min(pX + pW - 15, px)), bY = Math.max(pY_base + 15, Math.min(pY_base + pH - 15, py)); if (sG && dI !== 'obstacle') {bX = MathUtils.applySnapping(bX - pX, sX / 2) + pX; bY = MathUtils.applySnapping(bY - pY_base, sY / 2) + pY_base; bX = Math.max(pX, Math.min(pX + pW, bX)); bY = Math.max(pY_base, Math.min(pY_base + pH, bY));} if (dI === 'ball') { pS.x = bX; pS.y = bY; bl.x = pS.x; bl.y = pS.y; } else if (dI === 'target') { tg.x = bX; tg.y = bY; pT.x = tg.x; pT.y = tg.y; } else if (dI === 'obstacle') { ob.x = bX; ob.y = bY; } uM();}
            function uM() {let m = sel.value, lS = (pX + pW - pS.x) / sX; if (m === 'corta') {const rW = pX + pW, mTX = rW + (rW - tg.x); let iY = pY_base + pH / 2; if (mTX !== pS.x) iY = pS.y + (rW - pS.x) * ((tg.y - pS.y) / (mTX - pS.x)); pAt.x = rW; pAt.y = iY; isP = (iY >= pY_base && iY <= pY_base + pH && rW > pS.x && mTX > pS.x);} else {const tW = pY_base, mTY = tW - (tg.y - tW); let iX = pX + pW / 2; if (mTY !== pS.y) iX = pS.x + (tW - pS.y) * ((tg.x - pS.x) / (mTY - pS.y)); pAt.y = tW; pAt.x = iX; isP = (iX >= pX && iX <= pX + pW && pS.y > tW && mTY < tW);} if (isP) isP = !MathUtils.isPointInPocket(pAt, pX, pY_base, pW, pH); isB = ob.active && (MathUtils.distToSegment(ob, pS, pAt) < 30 || MathUtils.distToSegment(ob, pAt, pT) < 30); if(dI){document.getElementById('simInSalida').value=lS.toFixed(1);document.getElementById('simInLlegada').value=(m==='corta'?((pY_base+pH-tg.y)/sY):((pX+pW-tg.x)/sX)).toFixed(1);} if (isTrainingMode && !solutionRevealed) {uSal.textContent = '???'; uDes.textContent = '???'; uAtq.textContent = '???'; uTit.textContent = '¡CALCULA EL TIRO!'; uTit.style.color = '#facc15'; uDec.style.backgroundColor = '#facc15'; uAtq.style.color = '#facc15'; fsF.textContent = "Ataque = ???"; bAn.innerHTML = '👀 Ver Solución'; bAn.disabled = false; bAn.className = "btn-disparar w-full max-w-md mt-4 mb-2 py-3 rounded-2xl font-black text-xl bg-gradient-to-r from-yellow-500 to-orange-500 text-white hover:from-yellow-400 hover:to-orange-400 transition-all transform active:scale-95 shadow-lg border border-yellow-400";} else {uSal.textContent = lS.toFixed(1); let vA = 0; if (m === 'corta') { uDes.textContent = `Hacia (${((pX + pW - tg.x) / sX).toFixed(1)}, ${((pY_base + pH - tg.y) / sY).toFixed(1)})`; vA = (pY_base + pH - pAt.y) / sY; uAtq.textContent = vA.toFixed(1); } else { uDes.textContent = `Banda Larga (${((pX + pW - tg.x) / sX).toFixed(1)})`; vA = (pX + pW - pAt.x) / sX; uAtq.textContent = vA.toFixed(1); } fsF.textContent = `Punto Medio ➔ Ataque = ${vA.toFixed(1)}`; if (isTrainingMode && isSF) { bAn.innerHTML = '🎯 Siguiente Tiro'; bAn.disabled = false; bAn.className = "btn-disparar w-full max-w-md mt-4 mb-2 py-3 rounded-2xl font-black text-xl bg-indigo-600 text-white hover:bg-indigo-500 transition-all transform active:scale-95 shadow-lg border border-indigo-500"; } else { bAn.innerHTML = '🎱 Disparar'; bAn.disabled = !isP || isB; bAn.className = "btn-disparar w-full max-w-md mt-4 mb-2 py-3 rounded-2xl font-black text-xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white hover:from-blue-400 hover:to-cyan-400 transition-all transform active:scale-95 shadow-lg border border-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed"; } if (!isP) { uAtq.style.color = '#ef4444'; uTit.style.color = '#ef4444'; uTit.textContent = 'TIRO IMPOSIBLE'; uDec.style.backgroundColor = '#ef4444'; } else if (isB) { uAtq.style.color = '#f97316'; uTit.style.color = '#f97316'; uTit.textContent = 'RUTA BLOQUEADA'; uDec.style.backgroundColor = '#f97316'; } else { uAtq.style.color = ''; uTit.style.color = ''; uTit.textContent = 'Punto de Ataque'; uDec.style.backgroundColor = ''; }} if (!isA) { bl.x = pS.x; bl.y = pS.y; tr = []; }}
            function dT(x, y, op, iL = false) {CanvasUtils.drawBaseTable(cx, x, y, pW, pH, op); CanvasUtils.drawStandardDiamonds(cx, x, y, pW, pH, sG); cx.font = 'bold 16px Inter'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#fde047'; for (let i = 0; i <= 8; i++) { let vX = 8 - i; cx.fillText(vX, mX(x + i * sX), mY(y + pH + 35)); if (!iL) cx.fillText(vX, mX(x + i * sX), mY(y - 35)); let vY = 8 - i, py = y + i * sY; if (!iL && i % 2 === 0) { cx.fillText(vY, mX(x - 35), mY(py)); cx.fillText(vY, mX(x + pW + 35), mY(py)); } }}
            function dr() {
                if (!isAct) return; cx.save(); cx.clearRect(0, 0, cv.width, cv.height); let m = sel.value; 
                let pY = pY_base;
                if (sM && (!isTrainingMode || solutionRevealed)) {
                    if (m === 'corta') { dT(pX + pW, pY, 0.4, false); cx.beginPath(); cx.moveTo(mX(pX + pW), mY(pY)); cx.lineTo(mX(pX + pW), mY(pY + pH)); cx.strokeStyle = '#fff'; cx.lineWidth = 3; cx.setLineDash([15, 15]); cx.stroke(); cx.setLineDash([]); let mX_val = pX + pW + (pX + pW - tg.x); cx.beginPath(); cx.arc(mX(mX_val), mY(tg.y), tg.radius, 0, Math.PI * 2); cx.fillStyle = 'rgba(239,68,68,0.5)'; cx.fill(); } 
                    else { dT(pX, pY - pH, 0.4, true); cx.beginPath(); cx.moveTo(mX(pX), mY(pY)); cx.lineTo(mX(pX + pW), mY(pY)); cx.strokeStyle = '#fff'; cx.lineWidth = 3; cx.setLineDash([15, 15]); cx.stroke(); cx.setLineDash([]); let mY_val = pY - (tg.y - pY); cx.beginPath(); cx.arc(mX(tg.x), mY(mY_val), tg.radius, 0, Math.PI * 2); cx.fillStyle = 'rgba(239,68,68,0.5)'; cx.fill(); }
                } 
                dT(pX, pY, 1, m === 'larga'); CanvasUtils.drawObstacle(cx, {active: ob.active, x: mX(ob.x), y: mY(ob.y), radius: ob.radius}); 
                cx.beginPath(); cx.arc(mX(tg.x), mY(tg.y), tg.radius + 3 * Math.sin(Date.now() / 200), 0, Math.PI * 2); cx.fillStyle = 'rgba(239,68,68,0.3)'; cx.fill(); 
                cx.beginPath(); cx.arc(mX(tg.x), mY(tg.y), tg.radius, 0, Math.PI * 2); cx.fillStyle = '#ef4444'; cx.fill(); cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.stroke(); 
                if (!isA && aP === 0 && (!isTrainingMode || solutionRevealed)) {
                    let sB = !isP ? 'rgba(239,68,68,0.15)' : (isB ? 'rgba(249,115,22,0.15)' : 'rgba(34,211,238,0.15)'); let sL = !isP ? '#ef4444' : (isB ? '#f97316' : 'rgba(34,211,238,0.8)'); 
                    if (sP) { cx.strokeStyle = '#fde047'; cx.lineWidth = 2; cx.setLineDash([5, 5]); cx.beginPath(); cx.moveTo(mX(bl.x), mY(bl.y)); cx.lineTo(mX(tg.x), mY(tg.y)); cx.stroke(); let mX_m = (bl.x + tg.x) / 2, mY_m = (bl.y + tg.y) / 2; cx.beginPath(); cx.arc(mX(mX_m), mY(mY_m), 5, 0, Math.PI * 2); cx.fillStyle = '#fde047'; cx.fill(); cx.beginPath(); cx.moveTo(mX(mX_m), mY(mY_m)); cx.lineTo(mX(pAt.x), mY(pAt.y)); cx.stroke(); cx.setLineDash([]); } 
                    cx.beginPath(); cx.moveTo(mX(pS.x), mY(pS.y)); cx.lineTo(mX(pAt.x), mY(pAt.y)); cx.lineTo(mX(pT.x), mY(pT.y)); cx.strokeStyle = sB; cx.lineWidth = 24; cx.stroke(); cx.strokeStyle = sM && !isP ? '#ef4444' : (isB ? '#f97316' : 'rgba(34,211,238,0.3)'); cx.lineWidth = 4; cx.stroke(); 
                    if (sM) { cx.beginPath(); cx.moveTo(mX(pS.x), mY(pS.y)); if (m === 'corta') cx.lineTo(mX(pX + pW + (pX + pW - tg.x)), mY(tg.y)); else cx.lineTo(mX(tg.x), mY(pY - (tg.y - pY))); cx.strokeStyle = sL; cx.setLineDash([10, 10]); cx.lineWidth = 4; cx.stroke(); cx.setLineDash([]); } 
                    else { cx.beginPath(); cx.moveTo(mX(pS.x), mY(pS.y)); cx.lineTo(mX(pAt.x), mY(pAt.y)); cx.lineTo(mX(pT.x), mY(pT.y)); cx.strokeStyle = sL; cx.setLineDash([10, 10]); cx.lineWidth = 4; cx.stroke(); cx.setLineDash([]); } 
                    cx.beginPath(); cx.arc(mX(pAt.x), mY(pAt.y), 7, 0, Math.PI * 2); cx.fillStyle = !isP ? '#ef4444' : (isB ? '#f97316' : '#22d3ee'); cx.fill(); 
                    if (isP && !isB) CanvasUtils.drawPostImpact(cx, mX(pAt.x), mY(pAt.y), mX(pT.x), mY(pT.y));
                } 
                tr.forEach((t, i) => { cx.beginPath(); cx.arc(mX(t.x), mY(t.y), bl.radius * 0.7, 0, Math.PI * 2); cx.fillStyle = `rgba(255,255,255,${(i / tr.length) * 0.4})`; cx.fill(); }); 
                cx.beginPath(); cx.arc(mX(bl.x), mY(bl.y), bl.radius, 0, Math.PI * 2); cx.fillStyle = '#e2e8f0'; cx.fill(); cx.strokeStyle = '#94a3b8'; cx.lineWidth = 1; cx.stroke(); 
                cx.beginPath(); cx.arc(mX(bl.x), mY(bl.y), 4, 0, Math.PI * 2); cx.fillStyle = '#ef4444'; cx.fill(); cx.font = 'bold 10px Inter'; cx.fillStyle = '#fff'; cx.fillText('Sin efecto', mX(bl.x), mY(bl.y - 20)); cx.restore();
            }
            function an() {if (!isA || !isAct || !isP || isB) return; let pv = aP; aP += 0.03; tr.push({x: bl.x, y: bl.y}); if (tr.length > 25) tr.shift(); if (pv === 0) AudioEngine.playCueHit(); if (aP <= 1) { bl.x = MathUtils.lerp(pS.x, pAt.x, aP); bl.y = MathUtils.lerp(pS.y, pAt.y, aP); } else if (aP <= 2) { if (pv < 1 && aP >= 1) AudioEngine.playRailHit(); let a2 = aP - 1; bl.x = MathUtils.lerp(pAt.x, pT.x, a2); bl.y = MathUtils.lerp(pAt.y, pT.y, a2); } else { if (pv < 2 && aP >= 2) AudioEngine.playBallHit(); isA = false; bl.x = pT.x; bl.y = pT.y; setTimeout(() => { bl.x = pS.x; bl.y = pS.y; tr = []; aP = 0; isA = false; isSF = true; bAn.classList.remove('hidden'); uM(); }, 1200); let f = setInterval(() => { tr.shift(); if (tr.length === 0) clearInterval(f); }, 40); }}
            cv.addEventListener('mousedown', hD); window.addEventListener('mousemove', hM); window.addEventListener('mouseup', () => dI = null); cv.addEventListener('touchstart', hD, {passive: false}); window.addEventListener('touchmove', hM, {passive: false}); window.addEventListener('touchend', () => dI = null);
            bAn.addEventListener('click', () => {if (isTrainingMode) { if (isSF) { rmP(); return; } if (!solutionRevealed) { solutionRevealed = true; uM(); return; } } if (isA || !isP || isB) return; isA = true; aP = 0; tr = []; oB = {x: bl.x, y: bl.y}; bAn.classList.add('hidden');});
            document.getElementById('espejoToggle').addEventListener('change', e => { sM = e.target.checked; sCS(); }); sel.addEventListener('change', () => { rP(); sCS(); }); document.getElementById('gridToggleSim').addEventListener('change', e => { sG = e.target.checked; uM(); }); document.getElementById('projToggleSim').addEventListener('change', e => { sP = e.target.checked; uM(); }); document.getElementById('obsToggleSim').addEventListener('change', e => { ob.active = e.target.checked; if (ob.active) { ob.x = MathUtils.lerp(pS.x, pAt.x, 0.5); ob.y = MathUtils.lerp(pS.y, pAt.y, 0.5); } uM(); });
            function lp() { if (isAct) { if (isA) an(); dr(); } lId = requestAnimationFrame(lp); }
            function setManual() { let s = parseFloat(document.getElementById('simInSalida').value); let l = parseFloat(document.getElementById('simInLlegada').value); if(isNaN(s) || isNaN(l)) return; pS.x = pX + pW - (s*sX); pS.y = pY_base + pH - 15; bl.x = pS.x; bl.y = pS.y; if(sel.value === 'corta') { tg.x = pX + pW - 15; tg.y = pY_base + pH - (l*sY); } else { tg.x = pX + pW - (l*sX); tg.y = pY_base + 15; } pT.x = tg.x; pT.y = tg.y; uM(); }
            return { init: () => { rP(); sCS(); lp(); }, pause: () => { isAct = false; cancelAnimationFrame(lId); }, resume: () => { isAct = true; sCS(); uM(); lp(); }, reset: rP, randomize: rmP, setManual: setManual, rotate: () => { let s = (flipX ? 1 : 0) + (flipY ? 2 : 0); s = (s + 1) % 4; flipX = (s % 2) !== 0; flipY = (s >= 2); rP(); }, getState: () => ({modo: sel.value, showGrid: sG, showProj: sP, showMirror: sM, obs: {active: ob.active, x: ob.x, y: ob.y}, ball: {x: pS.x, y: pS.y}, targetObj: {x: pT.x, y: pT.y}}), loadState: (st) => { sel.value = st.modo; document.getElementById('gridToggleSim').checked = st.showGrid; sG = st.showGrid; document.getElementById('projToggleSim').checked = st.showProj || false; sP = st.showProj || false; document.getElementById('espejoToggle').checked = st.showMirror; sM = st.showMirror; document.getElementById('obsToggleSim').checked = st.obs.active; ob.active = st.obs.active; ob.x = st.obs.x; ob.y = st.obs.y; bl.x = st.ball.x; bl.y = st.ball.y; tg.x = st.targetObj.x; tg.y = st.targetObj.y; pS.x=bl.x; pS.y=bl.y; pT.x=tg.x; pT.y=tg.y; isSF = false; solutionRevealed = false; sCS(); } };
        })();

        // APP 2: TRIANGULACIÓN
        window.AppTriangulacion = (() => {
            const cv = document.getElementById('canvasTriangulacion'), cx = cv.getContext('2d');
            const bAn = document.getElementById('btnAnimarTri'), sB = document.getElementById('bandaSelect');
            const uB = document.getElementById('triBase'), uA1 = document.getElementById('triAlt1'), uA2 = document.getElementById('triAlt2');
            const uF = document.getElementById('triFormula'), uP = document.getElementById('triPunto');
            const uS1 = document.getElementById('triStep1'), uS2 = document.getElementById('triStep2'), uS3 = document.getElementById('triStep3');
            const uDec = document.getElementById('triDecor'), uTit = document.getElementById('triTitle');
            const gT = document.getElementById('gridToggleTri'), sE = document.getElementById('triEscalaSelect');
            const oT = document.getElementById('obsToggleTri'), pT = document.getElementById('projToggleTri'), fsF = document.getElementById('fsFormulaTri');
            const pd = 80, pW = 840, pH = 420, pX = pd, pY = pd, dia = pW / 8;
            let flipX=false, flipY=false;
            const mX=x=>flipX?pX+pW-(x-pX):x, mY=y=>flipY?pY+pH-(y-pY):y;
            const lX=x=>flipX?pX+pW-(x-pX):x, lY=y=>flipY?pY+pH-(y-pY):y;
            let isAct = false, isA = false, aP = 0, tr = [], lId, isP = true, isB = false, sG = true, sPj = false, isSF = false;
            let bl = {x: pX + dia * 1.5, y: pY + pH - dia * 1.5, radius: 15}, tg = {x: pX + dia * 6.5, y: pY + pH - dia * 3.5, radius: 15}, ob = {active: false, x: pX + pW / 2, y: pY + pH / 2, radius: 16};
            let pAt = {x: 0, y: pY}, dI = null, oB = {x: 0, y: 0}, cD = {base: 0, h1: 0, h2: 0, shift: 0, banda: 'bottom', ataqueCoord: 0};
            function rP() { bl.x = pX + dia * 1.5; bl.y = pY + pH - dia * 1.5; tg.x = pX + dia * 6.5; tg.y = pY + pH - dia * 3.5; ob.x = pX + pW / 2; ob.y = pY + pH / 2; isSF = false; CanvasUtils.setupRetina(cv, cx, pW + pd * 2, pH + pd * 2); uM(); }
            function rmP() {let at = 0; CanvasUtils.setupRetina(cv, cx, pW + pd * 2, pH + pd * 2); do { bl.x = pX + dia + Math.random() * (pW - 2 * dia); bl.y = pY + dia + Math.random() * (pH - 2 * dia); tg.x = pX + dia + Math.random() * (pW - 2 * dia); tg.y = pY + dia + Math.random() * (pH - 2 * dia); uM(); at++; } while (!isP && at < 100); if (ob.active) { ob.x = MathUtils.lerp(bl.x, pAt.x, 0.5); ob.y = MathUtils.lerp(bl.y, pAt.y, 0.5); } oB = {x: bl.x, y: bl.y}; isSF = false; solutionRevealed = false; uM();}
            function hD(e) {if (e.touches && e.touches.length > 1) return; if (isA || !isAct) return; const p = CanvasUtils.getTouchPos(cv, e); let px=lX(p.x), py=lY(p.y); let d = (p1, p2) => Math.hypot(p2.x - p1.x, p2.y - p1.y); if (d({x:px,y:py}, bl) <= bl.radius * 4) { dI = 'ball'; e.preventDefault(); } else if (d({x:px,y:py}, tg) <= tg.radius * 4) { dI = 'target'; e.preventDefault(); } else if (ob.active && d({x:px,y:py}, ob) <= ob.radius * 4) { dI = 'obstacle'; e.preventDefault(); }}
            function hM(e) {if (e.touches && e.touches.length > 1) return; if (!dI || isA || !isAct) return; e.preventDefault(); const p = CanvasUtils.getTouchPos(cv, e); let px=lX(p.x), py=lY(p.y); px = Math.max(pX + 15, Math.min(pX + pW - 15, px)); py = Math.max(pY + 15, Math.min(pY + pH - 15, py)); if (dI === 'ball') { bl.x = px; bl.y = py; } else if (dI === 'target') { tg.x = px; tg.y = py; } else if (dI === 'obstacle') { ob.x = px; ob.y = py; } uM();}
            function uM() {let sc = parseInt(sE.value); cD.banda = sB.value; let mX_ = tg.x, mY_ = tg.y, h1Px = 0, h2Px = 0, bPx = 0; if (cD.banda === 'bottom') { mY_ = (pY + pH) + ((pY + pH) - tg.y); h1Px = (pY + pH) - bl.y; h2Px = (pY + pH) - tg.y; bPx = Math.abs(tg.x - bl.x); let dx = mX_ - bl.x, dy = mY_ - bl.y; pAt.y = pY + pH; pAt.x = bl.x + (pAt.y - bl.y) * (dx / dy); } else if (cD.banda === 'top') { mY_ = pY - (tg.y - pY); h1Px = bl.y - pY; h2Px = tg.y - pY; bPx = Math.abs(tg.x - bl.x); let dx = mX_ - bl.x, dy = mY_ - bl.y; pAt.y = pY; pAt.x = bl.x + (pAt.y - bl.y) * (dx / dy); } else if (cD.banda === 'left') { mX_ = pX - (tg.x - pX); h1Px = bl.x - pX; h2Px = tg.x - pX; bPx = Math.abs(tg.y - bl.y); let dx = mX_ - bl.x, dy = mY_ - bl.y; pAt.x = pX; pAt.y = bl.y + (pAt.x - bl.x) * (dy / dx); } else if (cD.banda === 'right') { mX_ = (pX + pW) + ((pX + pW) - tg.x); h1Px = (pX + pW) - bl.x; h2Px = (pX + pW) - tg.x; bPx = Math.abs(tg.y - bl.y); let dx = mX_ - bl.x, dy = mY_ - bl.y; pAt.x = pX + pW; pAt.y = bl.y + (pAt.x - bl.x) * (dy / dx); } cD.h1 = h1Px / dia; cD.h2 = h2Px / dia; cD.base = bPx / dia; cD.shift = cD.base * (cD.h1 / (cD.h1 + cD.h2)); if (cD.banda === 'bottom' || cD.banda === 'top') { isP = (pAt.x >= pX && pAt.x <= pX + pW); cD.ataqueCoord = (pAt.x - pX) / dia; } else { isP = (pAt.y >= pY && pAt.y <= pY + pH); cD.ataqueCoord = (pAt.y - pY) / dia; } if (isP) isP = !MathUtils.isPointInPocket(pAt, pX, pY, pW, pH); isB = ob.active && (MathUtils.distToSegment(ob, bl, pAt) < 30 || MathUtils.distToSegment(ob, pAt, tg) < 30); let s_h1 = cD.h1 * sc, s_h2 = cD.h2 * sc, s_b = cD.base * sc, s_s = cD.shift * sc, s_a = cD.ataqueCoord * sc, sum = s_h1 + s_h2, frc = sum === 0 ? 0 : s_h1 / sum; if (isTrainingMode && !solutionRevealed) {uB.textContent = '???'; uA1.textContent = '???'; uA2.textContent = '???'; uS1.textContent = '? + ? = ???'; uS2.textContent = '? ÷ ? = ???'; uS3.textContent = '? × ? = ???'; uF.textContent = 'Cálculo Oculto'; uP.textContent = '???'; fsF.textContent = "L × [A ÷ (A+B)] = ???"; uTit.textContent = '¡CALCULA EL TIRO!'; uTit.style.color = '#facc15'; uDec.style.backgroundColor = '#facc15'; uP.style.color = '#facc15'; bAn.innerHTML = '👀 Ver Solución'; bAn.disabled = false; bAn.className = "btn-disparar w-full max-w-md mt-4 mb-2 py-3 rounded-2xl font-black text-xl bg-gradient-to-r from-yellow-500 to-orange-500 text-white hover:from-yellow-400 hover:to-orange-400 transition-all transform active:scale-95 shadow-lg border border-yellow-400";} else {uB.textContent = Math.round(s_b); uA1.textContent = Math.round(s_h1); uA2.textContent = Math.round(s_h2); uS1.textContent = `${Math.round(s_h1)} + ${Math.round(s_h2)} = ${Math.round(sum)}`; uS2.textContent = `${Math.round(s_h1)} ÷ ${Math.round(sum)} = ${frc.toFixed(2)}`; uS3.textContent = `${Math.round(s_b)} × Fracc = ${Math.round(s_s)}`; uF.textContent = `Cálculo: ${Math.round(s_b)} × [${Math.round(s_h1)} ÷ ${Math.round(s_h1 + s_h2)}]`; uP.textContent = Math.round(s_a); fsF.textContent = `Desplaz. ${Math.round(s_b)} × [${Math.round(s_h1)} ÷ ${Math.round(s_h1 + s_h2)}] = ${Math.round(s_s)} ➔ Ataque: ${Math.round(s_a)}`; if (isTrainingMode && isSF) { bAn.innerHTML = '🎯 Siguiente Tiro'; bAn.disabled = false; bAn.className = "btn-disparar w-full max-w-md mt-4 mb-2 py-3 rounded-2xl font-black text-xl bg-indigo-600 text-white hover:bg-indigo-500 transition-all transform active:scale-95 shadow-lg border border-indigo-500"; } else { bAn.innerHTML = '🎱 Ejecutar Tiro'; bAn.disabled = !isP || isB; bAn.className = "btn-disparar w-full max-w-md mt-4 mb-2 py-3 rounded-2xl font-black text-xl bg-gradient-to-r from-emerald-500 to-green-500 text-white hover:from-emerald-400 hover:to-green-400 transition-all transform active:scale-95 shadow-lg border border-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed"; } if (!isP) { uP.style.color = '#ef4444'; uTit.style.color = '#ef4444'; uTit.textContent = 'TIRO IMPOSIBLE'; uDec.style.backgroundColor = '#ef4444'; } else if (isB) { uP.style.color = '#f97316'; uTit.style.color = '#f97316'; uTit.textContent = 'RUTA BLOQUEADA'; uDec.style.backgroundColor = '#f97316'; } else { uP.style.color = ''; uTit.style.color = ''; uTit.textContent = 'Cálculo Numérico'; uDec.style.backgroundColor = ''; }}}
            function drT() {
                CanvasUtils.drawBaseTable(cx, pX, pY, pW, pH); CanvasUtils.drawStandardDiamonds(cx, pX, pY, pW, pH, sG); let sc = parseInt(sE.value); cx.font = 'bold 16px Inter'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#fde047';
                for (let i = 0; i <= 8; i++) { cx.fillText(i * sc, mX(pX + i * dia), mY(pY + pH + 35)); cx.fillText(i * sc, mX(pX + i * dia), mY(pY - 35)); }
                for (let i = 0; i <= 4; i++) { cx.fillText(i * sc, mX(pX - 35), mY(pY + i * dia)); cx.fillText(i * sc, mX(pX + pW + 35), mY(pY + i * dia)); }
            }
            function dr() {
                if (!isAct) return; cx.save(); cx.clearRect(0, 0, cv.width, cv.height); drT(); CanvasUtils.drawObstacle(cx, {active: ob.active, x: mX(ob.x), y: mY(ob.y), radius: ob.radius});
                if (!isA && aP === 0 && (!isTrainingMode || solutionRevealed)) {
                    let bx = bl.x, by = bl.y, tx = tg.x, ty = tg.y, ax = pAt.x, ay = pAt.y, cX, cY, bxc, byc, txc, tyc;
                    if (sPj) {
                        cx.strokeStyle = '#fde047'; cx.lineWidth = 2; cx.setLineDash([5, 5]); let rX, rY;
                        if (cD.banda === 'bottom') { rX = bl.x; rY = pY + pH; cx.beginPath(); cx.moveTo(mX(bl.x), mY(bl.y)); cx.lineTo(mX(rX), mY(rY)); cx.stroke(); cx.beginPath(); cx.moveTo(mX(tg.x), mY(tg.y)); cx.lineTo(mX(tg.x), mY(pY + pH)); cx.stroke(); }
                        else if (cD.banda === 'top') { rX = bl.x; rY = pY; cx.beginPath(); cx.moveTo(mX(bl.x), mY(bl.y)); cx.lineTo(mX(rX), mY(rY)); cx.stroke(); cx.beginPath(); cx.moveTo(mX(tg.x), mY(tg.y)); cx.lineTo(mX(tg.x), mY(pY)); cx.stroke(); }
                        else if (cD.banda === 'left') { rX = pX; rY = bl.y; cx.beginPath(); cx.moveTo(mX(bl.x), mY(bl.y)); cx.lineTo(mX(rX), mY(rY)); cx.stroke(); cx.beginPath(); cx.moveTo(mX(tg.x), mY(tg.y)); cx.lineTo(mX(pX), mY(tg.y)); cx.stroke(); }
                        else if (cD.banda === 'right') { rX = pX + pW; rY = bl.y; cx.beginPath(); cx.moveTo(mX(bl.x), mY(bl.y)); cx.lineTo(mX(rX), mY(rY)); cx.stroke(); cx.beginPath(); cx.moveTo(mX(tg.x), mY(tg.y)); cx.lineTo(mX(pX + pW), mY(tg.y)); cx.stroke(); }
                        cx.setLineDash([]);
                    }
                    if (cD.banda === 'bottom' || cD.banda === 'top') { bxc = bx; byc = ay; txc = tx; tyc = ay; cX = ax; if (Math.abs(tx - bxc) > 0.01) { let m = (ty - byc) / (tx - bxc); cY = byc + m * (cX - bxc); } else { cY = byc + (ty - byc) / 2; } } 
                    else { bxc = ax; byc = by; txc = ax; tyc = ty; cY = ay; if (Math.abs(ty - byc) > 0.01) { let m = (tx - bxc) / (ty - byc); cX = bxc + m * (cY - byc); } else { cX = bxc + (tx - bxc) / 2; } }
                    cx.strokeStyle = 'rgba(255,255,255,0.8)'; cx.lineWidth = 3; cx.setLineDash([8, 8]); cx.beginPath(); cx.moveTo(mX(bx), mY(by)); cx.lineTo(mX(bxc), mY(byc)); cx.lineTo(mX(txc), mY(tyc)); cx.lineTo(mX(tx), mY(ty)); cx.stroke(); cx.setLineDash([]);
                    let sBase = !isP ? 'rgba(239,68,68,0.15)' : (isB ? 'rgba(249,115,22,0.15)' : 'rgba(52,211,153,0.15)'), sLine = !isP ? '#ef4444' : (isB ? '#f97316' : '#10b981'), cC = !isP ? '#ef4444' : (isB ? '#f97316' : '#ec4899');
                    cx.strokeStyle = cC; cx.lineWidth = 4; cx.setLineDash([8, 8]); cx.beginPath(); cx.moveTo(mX(bxc), mY(byc)); cx.lineTo(mX(tx), mY(ty)); cx.moveTo(mX(txc), mY(tyc)); cx.lineTo(mX(bx), mY(by)); cx.stroke(); cx.setLineDash([]);
                    cx.beginPath(); cx.arc(mX(cX), mY(cY), 8, 0, Math.PI * 2); cx.fillStyle = cC; cx.fill(); cx.beginPath(); cx.moveTo(mX(cX), mY(cY)); cx.lineTo(mX(ax), mY(ay)); cx.strokeStyle = cC; cx.lineWidth = 4; cx.stroke();
                    cx.beginPath(); cx.moveTo(mX(bx), mY(by)); cx.lineTo(mX(ax), mY(ay)); cx.lineTo(mX(tx), mY(ty)); cx.strokeStyle = sBase; cx.lineWidth = 24; cx.stroke(); cx.strokeStyle = sLine; cx.lineWidth = 6; cx.stroke();
                    cx.beginPath(); cx.arc(mX(ax), mY(ay), 10, 0, Math.PI * 2); cx.fillStyle = sLine; cx.fill();
                    if (isP && !isB) CanvasUtils.drawPostImpact(cx, mX(ax), mY(ay), mX(tx), mY(ty));
                }
                cx.beginPath(); cx.arc(mX(tg.x), mY(tg.y), tg.radius + Math.sin(Date.now() / 150) * 4, 0, Math.PI * 2); cx.fillStyle = 'rgba(239,68,68,0.3)'; cx.fill();
                cx.beginPath(); cx.arc(mX(tg.x), mY(tg.y), tg.radius, 0, Math.PI * 2); cx.fillStyle = '#ef4444'; cx.fill();
                tr.forEach((t, i) => { cx.beginPath(); cx.arc(mX(t.x), mY(t.y), bl.radius * 0.7, 0, Math.PI * 2); cx.fillStyle = `rgba(255,255,255,${(i / tr.length) * 0.4})`; cx.fill(); });
                cx.beginPath(); cx.arc(mX(bl.x), mY(bl.y), bl.radius, 0, Math.PI * 2); cx.fillStyle = '#e2e8f0'; cx.fill(); cx.strokeStyle = '#94a3b8'; cx.lineWidth = 1; cx.stroke();
                cx.beginPath(); cx.arc(mX(bl.x), mY(bl.y), 4, 0, Math.PI * 2); cx.fillStyle = '#ef4444'; cx.fill(); cx.font = 'bold 10px Inter'; cx.fillStyle = '#fff'; cx.fillText('Sin efecto', mX(bl.x), mY(bl.y - 20)); cx.restore();
            }
            function an() {if (!isA || !isAct || !isP || isB) return; let pv = aP; aP += 0.03; tr.push({x: bl.x, y: bl.y}); if (tr.length > 25) tr.shift(); if (pv === 0) AudioEngine.playCueHit(); if (aP <= 1) { bl.x = MathUtils.lerp(oB.x, pAt.x, aP); bl.y = MathUtils.lerp(oB.y, pAt.y, aP); } else if (aP <= 2) { if (pv < 1 && aP >= 1) AudioEngine.playRailHit(); let a2 = aP - 1; bl.x = MathUtils.lerp(pAt.x, tg.x, a2); bl.y = MathUtils.lerp(pAt.y, tg.y, a2); } else { if (pv < 2 && aP >= 2) AudioEngine.playBallHit(); isA = false; bl.x = tg.x; bl.y = tg.y; setTimeout(() => { bl.x = oB.x; bl.y = oB.y; tr = []; aP = 0; isA = false; isSF = true; bAn.classList.remove('hidden'); uM(); }, 1200); let f = setInterval(() => { tr.shift(); if (tr.length === 0) clearInterval(f); }, 40); }}
            cv.addEventListener('mousedown', hD); window.addEventListener('mousemove', hM); window.addEventListener('mouseup', () => dI = null); cv.addEventListener('touchstart', hD, {passive: false}); window.addEventListener('touchmove', hM, {passive: false}); window.addEventListener('touchend', () => dI = null);
            bAn.addEventListener('click', () => {if (isTrainingMode) { if (isSF) { rmP(); return; } if (!solutionRevealed) { solutionRevealed = true; uM(); return; } } if (isA || !isP || isB) return; isA = true; aP = 0; tr = []; oB = {x: bl.x, y: bl.y}; bAn.classList.add('hidden');});
            sB.addEventListener('change', uM); sE.addEventListener('change', uM); gT.addEventListener('change', e => { sG = e.target.checked; uM(); }); pT.addEventListener('change', e => { sPj = e.target.checked; uM(); }); oT.addEventListener('change', e => { ob.active = e.target.checked; if (ob.active) { ob.x = MathUtils.lerp(bl.x, pAt.x, 0.5); ob.y = MathUtils.lerp(bl.y, pAt.y, 0.5); } uM(); });
            function lp() { if (isAct) { if (isA) an(); dr(); } lId = requestAnimationFrame(lp); }
            return { init: () => { rP(); lp(); }, pause: () => { isAct = false; cancelAnimationFrame(lId); }, resume: () => { isAct = true; uM(); lp(); }, reset: rP, randomize: rmP, rotate: () => { let s = (flipX ? 1 : 0) + (flipY ? 2 : 0); s = (s + 1) % 4; flipX = (s % 2) !== 0; flipY = (s >= 2); rP(); }, getState: () => ({banda: sB.value, escala: sE.value, showGrid: sG, showProj: sPj, obs: {active: ob.active, x: ob.x, y: ob.y}, ball: {x: bl.x, y: bl.y}, targetObj: {x: tg.x, y: tg.y}}), loadState: (st) => { sB.value = st.banda; sE.value = st.escala; gT.checked = st.showGrid; sG = st.showGrid; pT.checked = st.showProj || false; sPj = st.showProj || false; oT.checked = st.obs.active; ob.active = st.obs.active; if(st.obs) {ob.x = st.obs.x; ob.y = st.obs.y;} bl.x = st.ball.x; bl.y = st.ball.y; tg.x = st.targetObj.x; tg.y = st.targetObj.y; isSF = false; solutionRevealed = false; CanvasUtils.setupRetina(cv, cx, pW + pd * 2, pH + pd * 2); uM(); } };
        })();

        // APP 3: SISTEMA PLUS (Clásico & Vallejo)
        window.AppPlus = (() => {
            const cv = document.getElementById('canvasPlus'), cx = cv.getContext('2d');
            const uSal = document.getElementById('plusSalida'), uAtq = document.getElementById('plusAtaque');
            const uLle = document.getElementById('plusLlegada'), bAn = document.getElementById('btnAnimarPlus');
            const gT = document.getElementById('gridTogglePlus'), oT = document.getElementById('obsTogglePlus');
            const pT = document.getElementById('projTogglePlus'), vT = document.getElementById('vallejoTogglePlus');
            const c4T = document.getElementById('cuartaBandaPlus'), uDec = document.getElementById('plusDecor');
            const uTit = document.getElementById('plusTitle'), fsF = document.getElementById('fsFormulaPlus');
            
            const pd = 80, pW = 800, pH = 400, pX = pd, pY = pd, sX = pW / 8, sY = pH / 4;
            let flipX=false, flipY=false;
            const mX=x=>flipX?pX+pW-(x-pX):x, mY=y=>flipY?pY+pH-(y-pY):y;
            const lX=x=>flipX?pX+pW-(x-pX):x, lY=y=>flipY?pY+pH-(y-pY):y;
            let isAct = false, isA = false, aP = 0, tr = [], lId, isP = true, isB = false;
            let sG = false, sPj = false, isSF = false, vM = false, s4 = false;
            let bl = {x:0, y:0, radius:15}, tg = {x:0, y:0, radius:15}, ob = {active:false, x:pX+pW/2, y:pY+pH/2, radius:16};
            let pAt = {x:0,y:0}, dI = null, oB = {x:0,y:0}, cD = {salida:0, ataque:0, llegada:0, animPath:[]};

            function get4RP(val) {
                if (val <= 80) return { x: pX + (val / 10) * sX, y: pY };
                else if (val <= 90) return { x: pX + pW, y: pY + ((val - 80) / 10) * sY };
                else return { x: pX + pW, y: pY + sY + ((val - 90) / 20) * sY };
            }
            function rP() { CanvasUtils.setupRetina(cv, cx, pW + pd*2, pH + pd*2); bl.y = pY + pH - 15; tg.y = pY + pH - 15; bl.x = pX + 3 * sX; tg.x = pX + 8 * sX; ob.x = pX + pW/2; ob.y = pY + pH/2; oB = {x: bl.x, y: bl.y}; isSF = false; uM(); }
            function rmP() { let at = 0; CanvasUtils.setupRetina(cv, cx, pW + pd*2, pH + pd*2); do { bl.x = pX + sX + Math.random() * (pW - 2*sX); tg.x = pX + sX + Math.random() * (pW - 2*sX); bl.y = pY + 15 + Math.random() * (pH - 30); tg.y = pY + 15 + Math.random() * (pH - 30); if (vM && bl.x > tg.x) { let tm = bl.x; bl.x = tg.x; tg.x = tm; } uM(); at++; } while (!isP && at < 100); if (ob.active) { ob.x = MathUtils.lerp(bl.x, pAt.x, 0.5); ob.y = MathUtils.lerp(bl.y, pAt.y, 0.5); } oB = {x: bl.x, y: bl.y}; isSF = false; solutionRevealed = false; uM(); }
            function hD(e) { if (e.touches && e.touches.length > 1) return; if (isA || !isAct) return; const p = CanvasUtils.getTouchPos(cv, e); let px=lX(p.x), py=lY(p.y); if (Math.hypot(px - bl.x, py - bl.y) <= bl.radius*4) { dI = 'ball'; e.preventDefault(); } else if (Math.hypot(px - tg.x, py - tg.y) <= tg.radius*4) { dI = 'target'; e.preventDefault(); } else if (ob.active && Math.hypot(px - ob.x, py - ob.y) <= ob.radius*4) { dI = 'obstacle'; e.preventDefault(); } }
            function hM(e) { if (e.touches && e.touches.length > 1) return; if (!dI || isA || !isAct) return; e.preventDefault(); const p = CanvasUtils.getTouchPos(cv, e); let px=lX(p.x), py=lY(p.y); let bX = Math.max(pX + 15, Math.min(pX + pW - 15, px)); let bY = Math.max(pY + 15, Math.min(pY + pH - 15, py)); if (sG && dI !== 'obstacle') { bX = MathUtils.applySnapping(bX - pX, sX/2) + pX; bY = MathUtils.applySnapping(bY - pY, sY/2) + pY; bX = Math.max(pX, Math.min(pX + pW, bX)); bY = Math.max(pY, Math.min(pY + pH, bY)); } if (dI === 'ball') { if (vM) bX = Math.min(bX, tg.x); bl.x = bX; bl.y = bY; } else if (dI === 'target') { if (vM) bX = Math.max(bX, bl.x); tg.x = bX; tg.y = bY; } else if (dI === 'obstacle') { ob.x = bX; ob.y = bY; } uM(); }

            function uM() {
                let aMin = vM ? 0 : 10, aMax = vM ? 4 : 90, aStep = vM ? 0.05 : 0.5;
                let bestA = 0, bestS = 0, bestL = 0, minDist = Infinity, bestPath = [];
                for (let A = aMin; A <= aMax; A += aStep) {
                    let pAt_y = vM ? (pY + A * sY) : (pY + ((A - 10) / 20) * sY);
                    let pAt_test = {x: pX, y: pAt_y};
                    if (bl.x <= pX + 5) continue; 
                    let dy = bl.y - pAt_test.y; if (dy === 0) dy = 0.001;
                    let m = (bl.x - pX) / dy; 
                    let S_pt_x = pX + m * (pY + pH - pAt_test.y);
                    let S = (S_pt_x - pX) / sX * 10;
                    if (S < -20 || S > 120) continue;
                    if (bl.y <= pAt_test.y && bl.x - pX < 40) continue; 

                    let L3 = 0, L4 = 0;
                    if (vM) {
                        let S_sp = S / 10; let L_sp1 = S_sp + 2 * A; let L_sp2 = S_sp + 2 * A + 1;
                        if (L_sp2 < 4) L3 = L_sp2 * 10; else L3 = L_sp1 * 10;
                        L4 = L3 * 2;
                    } else { L3 = A + S; L4 = L3 * 2; }
                    
                    let pLlegada3;
                    if (L3 <= 80) {
                        pLlegada3 = {x: pX + (L3 / 10) * sX, y: pY + pH};
                    } else {
                        pLlegada3 = {x: pX + pW, y: pY + pH - ((L3 - 80) / 20) * sY};
                    }
                    let totalY = (pLlegada3.y - pY) + (pAt_test.y - pY);
                    let pTR_x = pX + (pLlegada3.x - pX) * ((pAt_test.y - pY) / totalY);
                    let pTR_test = {x: pTR_x, y: pY};
                    let path = [{x: bl.x, y: bl.y}, pAt_test];
                    
                    if (pTR_x > pX + pW) {
                        let interY = pY + (pX + pW - pX) * (pY - pAt_test.y) / (pTR_test.x - pX);
                        path.push({x: pX + pW, y: interY});
                    } else {
                        path.push(pTR_test);
                        if (pLlegada3.x > pX + pW) {
                            let interY = pY + (pX + pW - pTR_test.x) * pH / (pLlegada3.x - pTR_test.x);
                            path.push({x: pX + pW, y: interY});
                        } else {
                            path.push(pLlegada3);
                            if (s4) {
                                let pTP_test = get4RP(L4); if (pTP_test.y < pY) pTP_test.y = pY; 
                                path.push(pTP_test);
                            }
                        }
                    }
                    
                    let dTarget = Infinity;
                    let maxCheck = Math.min(path.length - 1, s4 ? path.length - 1 : 3);
                    for(let i = 1; i < maxCheck; i++) { if (path[i] && path[i+1]) dTarget = Math.min(dTarget, MathUtils.distToSegment(tg, path[i], path[i+1])); }
                    if (dTarget < minDist) { minDist = dTarget; bestA = A; bestS = S; bestL = (s4 && vM) ? L4 : L3; bestPath = path; }
                }
                cD.ataque = bestA; cD.salida = bestS; cD.llegada = bestL; 
                if (bestPath.length > 1) pAt = bestPath[1];
                isP = (minDist < 18 && bl.x > pX + 5);
                if (vM && cD.ataque > 3.5 && !s4) isP = false;
                
                let finalPath = [bestPath[0]];
                if (isP && bestPath.length > 1) {
                    let hitTarget = false;
                    for (let i = 0; i < bestPath.length - 1; i++) {
                        let p1 = bestPath[i], p2 = bestPath[i+1];
                        if (i > 0 && MathUtils.distToSegment(tg, p1, p2) < tg.radius + bl.radius) {
                            finalPath.push(MathUtils.projectPointOnSegment(tg, p1, p2)); hitTarget = true; break;
                        } else finalPath.push(p2);
                    }
                    if (!hitTarget) finalPath = bestPath;
                } else finalPath = bestPath;
                cD.animPath = finalPath;
                isB = false;
                if (ob.active && isP) { for (let i = 0; i < cD.animPath.length - 1; i++) { if (cD.animPath[i] && cD.animPath[i+1] && MathUtils.distToSegment(ob, cD.animPath[i], cD.animPath[i+1]) < ob.radius + bl.radius) { isB = true; break; } } }

                if (isP) {
                    for(let i=1; i < cD.animPath.length - 1; i++) {
                        if (MathUtils.isPointInPocket(cD.animPath[i], pX, pY, pW, pH)) {
                            isP = false; break;
                        }
                    }
                }
                
                if(dI){document.getElementById('plusInSalida').value=(Math.round(cD.salida*10)/10).toString();document.getElementById('plusInLlegada').value=(Math.round(cD.llegada*10)/10).toString();}

                const container = document.getElementById('plusCalcContainer');
                const uAT = document.getElementById('plusAtaqueText');

                if (isTrainingMode && !solutionRevealed) {
                    uTit.textContent='¡CALCULA EL TIRO!'; uTit.style.color='#facc15'; uDec.style.backgroundColor='#facc15'; fsF.textContent=vM?"Espacios / 2 = ???":"Llegada - Salida = ???"; bAn.innerHTML='👀 Ver Solución'; bAn.disabled=false; bAn.className="btn-disparar w-full max-w-md mt-4 mb-2 py-3 rounded-2xl font-black text-xl bg-gradient-to-r from-yellow-500 to-orange-500 text-white hover:from-yellow-400 hover:to-orange-400 transition-all transform active:scale-95 shadow-lg border border-yellow-400";
                    if (container) { container.innerHTML = `<div class="text-center"><span class="block text-slate-400 text-[10px] uppercase">Llegada</span><span class="text-white font-black text-2xl">???</span></div><span class="text-slate-500 font-black text-xl">-</span><div class="text-center"><span class="block text-slate-400 text-[10px] uppercase">Salida</span><span class="text-yellow-400 font-black text-2xl">???</span></div><span class="text-slate-500 font-black text-xl">=</span><div class="text-center"><span class="block text-slate-400 text-[10px] uppercase">Ataque</span><span class="text-yellow-400 font-black text-3xl drop-shadow-[0_0_10px_rgba(250,204,21,0.5)] transition-colors">???</span></div>`; }
                    if (uAT) uAT.textContent = "???";
                } else {
                    if (vM) {
                        let S_val = Math.round(cD.salida), L3_val = s4 ? Math.round(cD.llegada / 2) : Math.round(cD.llegada), ataqueNum = L3_val - S_val, espacios = ataqueNum / 10, ataque = cD.ataque; 
                        if (container) { 
                            container.innerHTML = `
                                <div class="flex flex-col gap-2 w-full">
                                    <div class="flex justify-between items-center bg-slate-800/80 p-2 rounded-lg border border-slate-700 w-full">
                                        <div class="text-center w-1/4"><span class="block text-slate-400 text-[9px] uppercase">Llegada Num</span><span class="text-white font-black text-xl">${L3_val}</span></div>
                                        <span class="text-slate-500 font-black text-sm">-</span>
                                        <div class="text-center w-1/4"><span class="block text-slate-400 text-[9px] uppercase">Salida Num</span><span class="text-yellow-400 font-black text-xl">${S_val}</span></div>
                                        <span class="text-slate-500 font-black text-sm">=</span>
                                        <div class="text-center w-1/4"><span class="block text-slate-400 text-[9px] uppercase">Ataque Num</span><span class="text-purple-400 font-black text-xl">${ataqueNum}</span></div>
                                    </div>
                                    <div class="flex justify-between items-center bg-slate-800/80 p-2 rounded-lg border border-slate-700 w-full">
                                        <div class="text-center w-2/5"><span class="block text-slate-400 text-[9px] uppercase">Distancia (Espacios)</span><span class="text-emerald-400 font-black text-xl">${Number(espacios.toFixed(1))}</span></div>
                                        <span class="text-slate-500 font-black text-sm">÷ 2 =</span>
                                        <div class="text-center w-2/5"><span class="block text-slate-400 text-[9px] uppercase">Ataque (Diamantes)</span><span class="text-fuchsia-400 font-black text-2xl drop-shadow-[0_0_8px_rgba(232,121,249,0.5)]">${Number(ataque.toFixed(2))}</span></div>
                                    </div>
                                </div>
                            `; 
                        }
                        if (uAT) uAT.textContent = Number(ataque.toFixed(2)); fsF.textContent = `Numérico: ${L3_val} - ${S_val} = ${ataqueNum} | Vallejo: ${Number(espacios.toFixed(1))} ÷ 2 = ${Number(ataque.toFixed(2))} D.`;
                    } else {
                        if (container) { container.innerHTML = `<div class="text-center"><span class="block text-slate-400 text-[10px] uppercase">Llegada</span><span class="text-white font-black text-2xl">${Math.round(cD.llegada)}</span></div><span class="text-slate-500 font-black text-xl">-</span><div class="text-center"><span class="block text-slate-400 text-[10px] uppercase">Salida</span><span class="text-yellow-400 font-black text-2xl">${Math.round(cD.salida)}</span></div><span class="text-slate-500 font-black text-xl">=</span><div class="text-center"><span class="block text-slate-400 text-[10px] uppercase">Ataque</span><span class="text-purple-400 font-black text-3xl drop-shadow-[0_0_10px_rgba(168,85,247,0.5)] transition-colors">${Math.round(cD.ataque)}</span></div>`; }
                        if (uAT) uAT.textContent = Math.round(cD.ataque); fsF.textContent = `${Math.round(cD.llegada)} (Llegada) - ${Math.round(cD.salida)} (Salida) = ${Math.round(cD.ataque)} (Ataque)`;
                    }
                    if (isTrainingMode && isSF) { bAn.innerHTML='🎯 Siguiente Tiro'; bAn.disabled=false; bAn.className="btn-disparar w-full max-w-md mt-4 mb-2 py-3 rounded-2xl font-black text-xl bg-indigo-600 text-white hover:bg-indigo-500 transition-all transform active:scale-95 shadow-lg border border-indigo-500"; } 
                    else { bAn.innerHTML='🎱 Ejecutar Tiro'; bAn.disabled=!isP||isB; bAn.className="btn-disparar w-full max-w-md mt-4 mb-2 py-3 rounded-2xl font-black text-xl bg-gradient-to-r from-purple-500 to-fuchsia-500 text-white hover:from-purple-400 hover:to-fuchsia-400 transition-all transform active:scale-95 shadow-lg border border-purple-400 disabled:opacity-50 disabled:cursor-not-allowed"; }
                    if (!isP) { uTit.style.color='#ef4444'; uTit.textContent='TIRO IMPOSIBLE'; uDec.style.backgroundColor='#ef4444'; } 
                    else if (isB) { uTit.style.color='#f97316'; uTit.textContent='RUTA BLOQUEADA'; uDec.style.backgroundColor='#f97316'; } 
                    else { uTit.style.color=''; uTit.textContent=vM?'Modo Vallejo (Espacios)':'Cálculo de Banda Corta'; uDec.style.backgroundColor=''; }
                }
                document.getElementById('plusDescText').innerHTML = vM ? `Tiro a 2 o más bandas. <b>Fórmula Vallejo:</b> Cuenta los espacios y divídelos entre 2.` : `Tiro a 2 o más bandas. <b>Fórmula Clásica:</b> Resta simple usando la banda corta izquierda como ataque.`;
            }

            function drT() {
                CanvasUtils.drawBaseTable(cx, pX, pY, pW, pH); CanvasUtils.drawStandardDiamonds(cx, pX, pY, pW, pH, sG);
                cx.font = 'bold 16px Inter'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
                for(let i=0; i<=8; i++) { cx.fillStyle = '#fde047'; cx.fillText(i*10, mX(pX + i*sX), mY(pY + pH + 35)); }
                if (!vM) { for(let i=1; i<=4; i++) { cx.fillStyle = '#fde047'; cx.fillText(80 + i*10, mX(pX + pW + (s4 ? 20 : 35)), mY(pY + pH - (i/2)*sY)); } }
                if (vM) { cx.textAlign = 'right'; for(let i=0; i<=4; i++) { cx.fillStyle = '#ef4444'; cx.fillText(`${i} (${10 + i*20})`, mX(pX - 25), mY(pY + i*sY)); } cx.textAlign = 'center'; } 
                else { for(let i=0; i<=4; i++) { cx.fillStyle = '#ef4444'; cx.fillText(10 + i*20, mX(pX - 35), mY(pY + i*sY)); } }
                if (s4) {
                    for(let i=0; i<=8; i++) { cx.fillStyle = '#10b981'; cx.fillText(i*10, mX(pX + i*sX), mY(pY - 35)); }
                    cx.fillStyle = '#10b981'; let gX = pX + pW + 45;
                    cx.fillText(90, mX(gX), mY(pY + sY)); cx.fillText(100, mX(gX), mY(pY + 1.5*sY)); cx.fillText(110, mX(gX), mY(pY + 2*sY)); cx.fillText(120, mX(gX), mY(pY + 2.5*sY)); cx.fillText(130, mX(gX), mY(pY + 3*sY)); cx.fillText(140, mX(gX), mY(pY + 3.5*sY));
                    if (vM) {
                        cx.strokeStyle='rgba(56, 189, 248, 0.3)'; cx.lineWidth=1.5; cx.setLineDash([4,4]);
                        [40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140].forEach(val => { 
                            let p4 = get4RP(val); let p3 = {x: pX + (val / 2 / 10) * sX, y: pY + pH};
                            cx.beginPath(); cx.moveTo(mX(p3.x), mY(p3.y)); cx.lineTo(mX(p4.x), mY(p4.y)); cx.stroke(); 
                        }); cx.setLineDash([]);
                    }
                }
            }

            function dr() {
                if(!isAct) return; cx.save(); cx.clearRect(0, 0, cv.width, cv.height); drT(); CanvasUtils.drawObstacle(cx, {active: ob.active, x: mX(ob.x), y: mY(ob.y), radius: ob.radius});
                if (!isA && aP === 0 && (!isTrainingMode || solutionRevealed)) {
                    if (sPj && cD.animPath.length > 1) { 
                        let dy = bl.y - pAt.y; if(dy === 0) dy = 0.001; let m = (bl.x - pAt.x) / dy; let S_pt_x = pAt.x + m * (pY + pH - pAt.y);
                        cx.strokeStyle='#ef4444'; cx.lineWidth=2; cx.setLineDash([5,5]); 
                        cx.beginPath(); cx.moveTo(mX(S_pt_x), mY(pY + pH)); cx.lineTo(mX(bl.x), mY(bl.y)); cx.stroke(); 
                        let L3_val = (s4 && vM) ? cD.llegada / 2 : cD.llegada; let tgt_pt; 
                        if (L3_val <= 80) tgt_pt = {x: pX + (L3_val / 10) * sX, y: pY + pH}; 
                        else tgt_pt = {x: pX + pW, y: pY + pH - ((L3_val - 80) / 20) * sY};
                        if (s4) { let L4_val = (s4 && vM) ? cD.llegada : cD.llegada * 2; tgt_pt = get4RP(L4_val); }
                        cx.strokeStyle='#ef4444'; cx.beginPath(); cx.moveTo(mX(tg.x), mY(tg.y)); cx.lineTo(mX(tgt_pt.x), mY(tgt_pt.y)); cx.stroke(); cx.setLineDash([]); 
                    }
                    let sB=!isP?'rgba(239, 68, 68, 0.15)':(isB?'rgba(249, 115, 22, 0.15)':'rgba(232, 121, 249, 0.25)'); let sL=!isP?'#ef4444':(isB?'#f97316':'#e879f9');
                    cx.beginPath(); cx.moveTo(mX(bl.x), mY(bl.y)); for (let i = 1; i < cD.animPath.length; i++) cx.lineTo(mX(cD.animPath[i].x), mY(cD.animPath[i].y));
                    cx.strokeStyle=sB; cx.lineWidth=24; cx.stroke(); cx.strokeStyle=sL; cx.setLineDash([8,8]); cx.lineWidth=4; cx.stroke(); cx.setLineDash([]);
                    for(let i=1; i<cD.animPath.length-1; i++){ cx.beginPath(); cx.arc(mX(cD.animPath[i].x), mY(cD.animPath[i].y), 7, 0, Math.PI*2); cx.fillStyle=sL; cx.fill(); }
                }
                cx.beginPath(); cx.arc(mX(tg.x), mY(tg.y), tg.radius + Math.sin(Date.now() / 150) * 4, 0, Math.PI * 2); cx.fillStyle = 'rgba(239,68,68,0.3)'; cx.fill();
                cx.beginPath(); cx.arc(mX(tg.x), mY(tg.y), tg.radius, 0, Math.PI * 2); cx.fillStyle = '#ef4444'; cx.fill();
                tr.forEach((t, i) => { cx.beginPath(); cx.arc(mX(t.x), mY(t.y), bl.radius * 0.7, 0, Math.PI * 2); cx.fillStyle = `rgba(255,255,255,${(i / tr.length) * 0.4})`; cx.fill(); });
                cx.beginPath(); cx.arc(mX(bl.x), mY(bl.y), bl.radius, 0, Math.PI * 2); cx.fillStyle = '#e2e8f0'; cx.fill(); cx.strokeStyle = '#94a3b8'; cx.lineWidth = 1; cx.stroke();
                let sA = vM ? 0 : (-Math.PI/4); let dX = vM ? bl.x + (bl.radius*0.6) : bl.x + Math.cos(sA) * (bl.radius*0.6); let dY = vM ? bl.y : bl.y + Math.sin(sA) * (bl.radius*0.6);
                cx.beginPath(); cx.arc(mX(dX), mY(dY), 4, 0, Math.PI*2); cx.fillStyle='#ef4444'; cx.fill(); cx.font='bold 10px Inter'; cx.fillStyle='#fff'; cx.fillText(vM ? 'Efecto 3' : '2h', mX(bl.x + 20), mY(bl.y-15)); cx.restore();
            }

            function an() {
                if (!isA || !isAct || !isP || isB) return; let pv = aP; aP += 0.03; tr.push({x: bl.x, y: bl.y}); if (tr.length > 25) tr.shift(); if (pv === 0) AudioEngine.playCueHit();
                let tS = cD.animPath.length - 1, cS = Math.floor(aP);
                if (cS < tS) {
                    if (pv < cS && aP >= cS && cS > 0) AudioEngine.playRailHit();
                    let t = aP - cS; bl.x = MathUtils.lerp(cD.animPath[cS].x, cD.animPath[cS+1].x, t); bl.y = MathUtils.lerp(cD.animPath[cS].y, cD.animPath[cS+1].y, t);
                } else {
                    if (pv < tS && aP >= tS) AudioEngine.playBallHit();
                    isA = false; bl.x = cD.animPath[tS].x; bl.y = cD.animPath[tS].y;
                    setTimeout(()=>{bl.x=oB.x; bl.y=oB.y; tr=[]; aP=0; isA=false; isSF=true; bAn.classList.remove('hidden'); uM();}, 1200); let f = setInterval(()=>{tr.shift(); if(tr.length===0) clearInterval(f);}, 40);
                }
            }

            cv.addEventListener('mousedown', hD); window.addEventListener('mousemove', hM); window.addEventListener('mouseup', () => dI = null); cv.addEventListener('touchstart', hD, {passive:false}); window.addEventListener('touchmove', hM, {passive:false}); window.addEventListener('touchend', () => dI = null);
            bAn.addEventListener('click', () => { if (isTrainingMode) { if (isSF) { rmP(); return; } if (!solutionRevealed) { solutionRevealed = true; uM(); return; } } if (isA || !isP || isB) return; isA = true; aP = 0; tr = []; oB = {x: bl.x, y: bl.y}; bAn.classList.add('hidden'); });
            gT.addEventListener('change', e => { sG = e.target.checked; uM(); }); pT.addEventListener('change', e => { sPj = e.target.checked; uM(); });
            vT.addEventListener('change', e => { vM = e.target.checked; document.getElementById('c4t-container-plus').classList.toggle('hidden-control', !vM); if (!vM) { s4 = false; c4T.checked = false; } uM(); });
            c4T.addEventListener('change', e => { s4 = e.target.checked; uM(); }); oT.addEventListener('change', e => { ob.active = e.target.checked; uM(); if(ob.active){ob.x=MathUtils.lerp(bl.x,pAt.x,0.5); ob.y=MathUtils.lerp(bl.y,pAt.y,0.5);} uM(); });
            function lp() { if (isAct) { if (isA) an(); dr(); } lId = requestAnimationFrame(lp); }
            function setManual() { let s = parseFloat(document.getElementById('plusInSalida').value); let l = parseFloat(document.getElementById('plusInLlegada').value); if(isNaN(s) || isNaN(l)) return; if(s <= 80) { bl.x = pX + (s/10)*sX; bl.y = pY + pH - 15; } else { bl.x = pX + pW - 15; bl.y = pY + pH - ((s-80)/20)*sY; } if(l <= 80) { tg.x = pX + (l/10)*sX; tg.y = pY + pH - 15; } else { tg.x = pX + pW - 15; tg.y = pY + pH - ((l-80)/20)*sY; } uM(); }
            return { init: () => { rP(); lp(); document.getElementById('c4t-container-plus').classList.toggle('hidden-control', !vM); }, pause: () => { isAct = false; cancelAnimationFrame(lId); }, resume: () => { isAct = true; uM(); lp(); }, reset: rP, randomize: rmP, setManual: setManual, rotate: () => { let s = (flipX ? 1 : 0) + (flipY ? 2 : 0); s = (s + 1) % 4; flipX = (s % 2) !== 0; flipY = (s >= 2); rP(); }, getState: () => ({showGrid:sG, showProj:sPj, vM:vM, s4:s4, obs:{active:ob.active, x:ob.x, y:ob.y}, ball:{x:bl.x, y:bl.y}, targetObj:{x:tg.x, y:tg.y}}), loadState: (st) => { gT.checked=st.showGrid; sG=st.showGrid; pT.checked=st.showProj||false; sPj=st.showProj||false; vT.checked=st.vM||false; vM=st.vM||false; document.getElementById('c4t-container-plus').classList.toggle('hidden-control', !vM); c4T.checked=st.s4||false; s4=st.s4||false; oT.checked=st.obs.active; ob.active=st.obs.active; if(st.obs){ob.x=st.obs.x; ob.y=st.obs.y;} bl.x=st.ball.x; bl.y=st.ball.y; tg.x=st.targetObj.x; tg.y=st.targetObj.y; isSF=false; solutionRevealed=false; CanvasUtils.setupRetina(cv,cx,pW+pd*2,pH+pd*2); uM(); } };
        })();

        // APP 4: SID
        window.AppSid = (() => {
            const cv=document.getElementById('canvasSid'),cx=cv.getContext('2d'),uSal=document.getElementById('sidSalida'),uLle=document.getElementById('sidLlegada'),uAtq=document.getElementById('sidAtaque'),uAT=document.getElementById('sidAtaqueText'),bAn=document.getElementById('btnAnimarSid'),sel=document.getElementById('sidSelect'),uDec=document.getElementById('sidDecor'),uTit=document.getElementById('sidTitle'),gT=document.getElementById('gridToggleSid'),oT=document.getElementById('obsToggleSid'),pT=document.getElementById('projToggleSid'),fsF=document.getElementById('fsFormulaSid');
            const pd=60,pW=800,pH=400,pX=pd,pY=pd,sX=pW/8,sY=pH/4;
            let flipX=false, flipY=false;
            const mX=x=>flipX?pX+pW-(x-pX):x, mY=y=>flipY?pY+pH-(y-pY):y;
            const lX=x=>flipX?pX+pW-(x-pX):x, lY=y=>flipY?pY+pH-(y-pY):y;
            let isAct=false,isA=false,aP=0,tr=[],lId,isP=true,isB=false,sG=false,sPj=false,isSF=false;
            let bl={x:0,y:0,radius:15},tg={x:0,y:0,radius:15},ob={active:false,x:pX+pW/2,y:pY+pH/2,radius:16};
            let pAt={x:pX+pW/2,y:pY},pLP={x:0,y:0},pTP={x:0,y:0},dI=null,oB={x:0,y:0},cD={salida:0,llegada:0,ataque:0};
            
            function rP(){ CanvasUtils.setupRetina(cv,cx,pW+pd*2,pH+pd*2); if(sel.value==='larga'){bl.x=pX+60;bl.y=pY+pH-sY*2;tg.x=pX+sX*4;tg.y=pY+pH-60;} else{bl.x=pX+sX*4;bl.y=pY+pH-60;tg.x=pX+pW-60;tg.y=pY+pH-sY*2;} ob.x=pX+pW/2;ob.y=pY+pH/2;oB={x:bl.x,y:bl.y};isSF=false;uM(); }
            function rmP(){ let at=0;CanvasUtils.setupRetina(cv,cx,pW+pd*2,pH+pd*2); do{bl.x=pX+sX+Math.random()*(pW-2*sX);bl.y=pY+sY+Math.random()*(pH-2*sY);tg.x=pX+sX+Math.random()*(pW-2*sX);tg.y=pY+sY+Math.random()*(pH-2*sY);uM();at++;}while(!isP&&at<100); if(ob.active){let S_p=sel.value==='larga'?{x:pX,y:pY+pH-cD.salida*sY}:{x:pX+pW-cD.salida*sX,y:pY+pH};ob.x=MathUtils.lerp(S_p.x,pAt.x,0.5);ob.y=MathUtils.lerp(S_p.y,pAt.y,0.5);} oB={x:bl.x,y:bl.y};isSF=false;solutionRevealed=false;uM(); }
            function hD(e){if(e.touches&&e.touches.length>1)return;if(isA||!isAct)return;const p=CanvasUtils.getTouchPos(cv,e);let px=lX(p.x),py=lY(p.y);if(Math.hypot(px-bl.x,py-bl.y)<=bl.radius*4){dI='ball';e.preventDefault();}else if(Math.hypot(px-tg.x,py-tg.y)<=tg.radius*4){dI='target';e.preventDefault();}else if(ob.active&&Math.hypot(px-ob.x,py-ob.y)<=ob.radius*4){dI='obstacle';e.preventDefault();}}
            function hM(e){
                if(e.touches&&e.touches.length>1)return;if(!dI||isA||!isAct)return;e.preventDefault();
                const p=CanvasUtils.getTouchPos(cv,e);
                let px=lX(p.x), py=lY(p.y);
                let bX=Math.max(pX+15,Math.min(pX+pW-15,px)),bY=Math.max(pY+15,Math.min(pY+pH-15,py));
                if(sG&&dI!=='obstacle'){bX=MathUtils.applySnapping(bX-pX,sX/2)+pX;bY=MathUtils.applySnapping(bY-pY,sY/2)+pY;bX=Math.max(pX,Math.min(pX+pW,bX));bY=Math.max(pY,Math.min(pY+pH,bY));}
                if(dI==='ball'){bl.x=bX;bl.y=bY;}else if(dI==='target'){tg.x=bX;tg.y=bY;}else if(dI==='obstacle'){ob.x=bX;ob.y=bY;}
                uM();
            }
            function uM(){
                let m=sel.value,bA=0,mDA=Infinity,fS=0,fL=0,tL={x:0,y:0};
                for(let A=1;A<=80;A+=0.5){
                    if(m==='larga'){
                        if(A>40)continue; let xA=pX+pW,yA=pY+pH-(A/10)*sY,xSR=pX,dxS=bl.x-xA;if(dxS===0)dxS=0.0001;let yS=yA+(xSR-xA)*(bl.y-yA)/dxS,S=(pY+pH-yS)/sY,yL=pY+pH,dyL=tg.y-yA;if(dyL===0)dyL=0.0001;let xL=xA+(yL-yA)*(tg.x-xA)/dyL,dFR=(pX+pW-xL)/sX,L=dFR<=2?dFR:2+(dFR-2)*0.5,err=Math.abs(A-(S*L));if(err<mDA){mDA=err;bA=A;fS=S;fL=L;tL={x:xL,y:yL};}
                    }else{
                        let yA=pY,xA=pX+pW-(A/10)*sX,ySR=pY+pH,dyS=bl.y-yA;if(dyS===0)dyS=0.0001;let xS=xA+(ySR-yA)*(bl.x-xA)/dyS,S=(pX+pW-xS)/sX,xL=pX+pW,dxL=tg.x-xA;if(dxL===0)dxL=0.0001;let yL=yA+(xL-xA)*(tg.y-yA)/dxL,dFT=(yL-pY)/sY,L=dFT<=1?dFT*2:2+(dFT-1),err=Math.abs(A-(S*L));if(err<mDA){mDA=err;bA=A;fS=S;fL=L;tL={x:xL,y:yL};}
                    }
                }
                cD.ataque=bA;cD.salida=fS;cD.llegada=fL;pLP=tL;
                if(m==='larga'){pAt.x=pX+pW;pAt.y=pY+pH-(bA/10)*sY;}else{pAt.y=pY;pAt.x=pX+pW-(bA/10)*sX;}
                isP=(mDA<5.0&&fS>=-5&&fL>=-5);pTP=MathUtils.projectPointOnSegment(tg,pAt,pLP);
                if(isP)isP=!(MathUtils.isPointInPocket(pAt,pX,pY,pW,pH));
                let S_p=m==='larga'?{x:pX,y:pY+pH-cD.salida*sY}:{x:pX+pW-cD.salida*sX,y:pY+pH};
                isB=ob.active&&(MathUtils.distToSegment(ob,S_p,pAt)<30||MathUtils.distToSegment(ob,pAt,pTP)<30);
                if(dI){document.getElementById('sidInSalida').value=cD.salida.toFixed(1);document.getElementById('sidInLlegada').value=cD.llegada.toFixed(1);}
                if(isTrainingMode&&!solutionRevealed){
                    uSal.textContent='???';uLle.textContent='???';uAtq.textContent='???';uAT.textContent='???';uTit.textContent='¡CALCULA EL TIRO!';uTit.style.color='#facc15';uDec.style.backgroundColor='#facc15';uAtq.style.color='#facc15';uAT.style.color='#facc15';fsF.textContent="Salida × Llegada = ???";bAn.innerHTML='👀 Ver Solución';bAn.disabled=false;bAn.className="btn-disparar w-full max-w-md mt-4 mb-2 py-3 rounded-2xl font-black text-xl bg-gradient-to-r from-yellow-500 to-orange-500 text-white hover:from-yellow-400 hover:to-orange-400 transition-all transform active:scale-95 shadow-lg border border-yellow-400";
                }else{
                    uSal.textContent=cD.salida.toFixed(1);uLle.textContent=cD.llegada.toFixed(1);uAtq.textContent=cD.ataque.toFixed(1);uAT.textContent=cD.ataque.toFixed(1);fsF.textContent=`${cD.salida.toFixed(1)} (Salida) × ${cD.llegada.toFixed(1)} (Llegada) = ${cD.ataque.toFixed(1)} (Ataque)`;
                    if(isTrainingMode&&isSF){bAn.innerHTML='🎯 Siguiente Tiro';bAn.disabled=false;bAn.className="btn-disparar w-full max-w-md mt-4 mb-2 py-3 rounded-2xl font-black text-xl bg-indigo-600 text-white hover:bg-indigo-500 transition-all transform active:scale-95 shadow-lg border border-indigo-500";}
                    else{bAn.innerHTML='🎱 Ejecutar Bricole';bAn.disabled=!isP||isB;bAn.className="btn-disparar w-full max-w-md mt-4 mb-2 py-3 rounded-2xl font-black text-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:from-orange-400 hover:to-amber-400 transition-all transform active:scale-95 shadow-lg border border-orange-400 disabled:opacity-50 disabled:cursor-not-allowed";}
                    if(!isP){uAtq.style.color='#ef4444';uAT.style.color='#ef4444';uTit.style.color='#ef4444';uTit.textContent='TIRO IMPOSIBLE';uDec.style.backgroundColor='#ef4444';}else if(isB){uAtq.style.color='#f97316';uAT.style.color='#f97316';uTit.style.color='#f97316';uTit.textContent='RUTA BLOQUEADA';uDec.style.backgroundColor='#f97316';}else{uAtq.style.color='';uAT.style.color='';uTit.style.color='';uTit.textContent='Ecuación SID';uDec.style.backgroundColor='';}
                }
            }
            function drT(){
                CanvasUtils.drawBaseTable(cx,pX,pY,pW,pH);CanvasUtils.drawStandardDiamonds(cx,pX,pY,pW,pH,sG);cx.font='bold 16px Inter';cx.textAlign='center';cx.textBaseline='middle';let m=sel.value;
                if(m==='larga'){for(let i=0;i<=4;i++){cx.fillStyle='#fde047';cx.fillText(i,mX(pX-35),mY(pY+pH-i*sY));}for(let i=0;i<=8;i++){let v=i<=2?i:2+(i-2)*0.5;cx.fillStyle='#f87171';cx.fillText(v.toFixed(1),mX(pX+pW-i*sX),mY(pY+pH+35));}for(let i=0;i<=4;i++){cx.fillStyle='#fb923c';cx.fillText(i*10,mX(pX+pW+35),mY(pY+pH-i*sY));}}
                else{for(let i=0;i<=8;i++){cx.fillStyle='#fde047';cx.fillText(i,mX(pX+pW-i*sX),mY(pY+pH+35));}for(let i=0;i<=4;i++){let v=i===0?0:i+1;cx.fillStyle='#f87171';cx.fillText(v.toFixed(1),mX(pX+pW+35),mY(pY+i*sY));}for(let i=0;i<=8;i++){cx.fillStyle='#fb923c';cx.fillText(i*10,mX(pX+pW-i*sX),mY(pY-35));}}
            }
            function dr(){
                if(!isAct)return;cx.save();cx.clearRect(0,0,cv.width,cv.height);drT();CanvasUtils.drawObstacle(cx,{active:ob.active,x:mX(ob.x),y:mY(ob.y),radius:ob.radius});
                if(!isA&&aP===0&&(!isTrainingMode||solutionRevealed)){
                    let S_pt=sel.value==='larga'?{x:pX,y:pY+pH-cD.salida*sY}:{x:pX+pW-cD.salida*sX,y:pY+pH};
                    if(sPj){cx.strokeStyle='#fde047';cx.lineWidth=2;cx.setLineDash([5,5]);cx.beginPath();cx.moveTo(mX(S_pt.x),mY(S_pt.y));cx.lineTo(mX(bl.x),mY(bl.y));cx.stroke();cx.beginPath();cx.moveTo(mX(pAt.x),mY(pAt.y));cx.lineTo(mX(pLP.x),mY(pLP.y));cx.stroke();cx.setLineDash([]);}
                    let sB=!isP?'rgba(239, 68, 68, 0.15)':(isB?'rgba(249, 115, 22, 0.15)':'rgba(249, 115, 22, 0.15)'),sL=!isP?'#ef4444':(isB?'#f97316':'#fb923c');
                    cx.beginPath();cx.moveTo(mX(S_pt.x),mY(S_pt.y));cx.lineTo(mX(pAt.x),mY(pAt.y));cx.lineTo(mX(pTP.x),mY(pTP.y));cx.strokeStyle=sB;cx.lineWidth=24;cx.stroke();cx.strokeStyle=sL;cx.setLineDash([8,8]);cx.lineWidth=4;cx.stroke();cx.setLineDash([]);cx.beginPath();cx.arc(mX(pAt.x),mY(pAt.y),7,0,Math.PI*2);cx.fillStyle=sL;cx.fill();
                    if(isP&&!isB)CanvasUtils.drawPostImpact(cx,mX(pAt.x),mY(pAt.y),mX(pTP.x),mY(pTP.y));
                }
                cx.beginPath();cx.arc(mX(tg.x),mY(tg.y),tg.radius+Math.sin(Date.now()/150)*4,0,Math.PI*2);cx.fillStyle='rgba(239, 68, 68, 0.4)';cx.fill();cx.beginPath();cx.arc(mX(tg.x),mY(tg.y),tg.radius,0,Math.PI*2);cx.fillStyle='#ef4444';cx.fill();
                tr.forEach((t,i)=>{cx.beginPath();cx.arc(mX(t.x),mY(t.y),bl.radius*0.7,0,Math.PI*2);cx.fillStyle=`rgba(255, 255, 255, ${(i/tr.length)*0.4})`;cx.fill();});
                cx.beginPath();cx.arc(mX(bl.x),mY(bl.y),bl.radius,0,Math.PI*2);cx.fillStyle='#fff';cx.fill();cx.strokeStyle='#94a3b8';cx.lineWidth=1;cx.stroke();
                cx.beginPath();cx.arc(mX(bl.x),mY(bl.y),4,0,Math.PI*2);cx.fillStyle='#ef4444';cx.fill();cx.font='bold 10px Inter';cx.fillStyle='#fff';cx.fillText('Sin efecto',mX(bl.x),mY(bl.y-20));cx.restore();
            }
            function an(){
                if(!isA||!isAct||!isP||isB)return;let pv=aP;aP+=0.03;tr.push({x:bl.x,y:bl.y});if(tr.length>25)tr.shift();if(pv===0)AudioEngine.playCueHit();
                if(aP<=1){bl.x=MathUtils.lerp(oB.x,pAt.x,aP);bl.y=MathUtils.lerp(oB.y,pAt.y,aP);}else if(aP<=2){if(pv<1&&aP>=1)AudioEngine.playRailHit();bl.x=MathUtils.lerp(pAt.x,pTP.x,aP-1);bl.y=MathUtils.lerp(pAt.y,pTP.y,aP-1);}else{if(pv<2&&aP>=2)AudioEngine.playBallHit();isA=false;bl.x=pTP.x;bl.y=pTP.y;setTimeout(()=>{bl.x=oB.x;bl.y=oB.y;tr=[];aP=0;isA=false;isSF=true;bAn.classList.remove('hidden');uM();},1200);let f=setInterval(()=>{tr.shift();if(tr.length===0)clearInterval(f);},40);}
            }
            cv.addEventListener('mousedown',hD);window.addEventListener('mousemove',hM);window.addEventListener('mouseup',()=>dI=null);cv.addEventListener('touchstart',hD,{passive:false});window.addEventListener('touchmove',hM,{passive:false});window.addEventListener('touchend',()=>dI=null);
            bAn.addEventListener('click',()=>{if(isTrainingMode){if(isSF){rmP();return;}if(!solutionRevealed){solutionRevealed=true;uM();return;}}if(isA||!isP||isB)return;isA=true;aP=0;tr=[];oB={x:bl.x,y:bl.y};bAn.classList.add('hidden');});
            sel.addEventListener('change',rP);gT.addEventListener('change',e=>{sG=e.target.checked;uM();});pT.addEventListener('change',e=>{sPj=e.target.checked;uM();});oT.addEventListener('change',e=>{ob.active=e.target.checked;uM();if(ob.active){let Sp=sel.value==='larga'?{x:pX,y:pY+pH-cD.salida*sY}:{x:pX+pW-cD.salida*sX,y:pY+pH};ob.x=MathUtils.lerp(Sp.x,pAt.x,0.5);ob.y=MathUtils.lerp(Sp.y,pAt.y,0.5);}uM();});
            function lp(){if(isAct){if(isA)an();dr();}lId=requestAnimationFrame(lp);}
            function setManual() { let s = parseFloat(document.getElementById('sidInSalida').value); let l = parseFloat(document.getElementById('sidInLlegada').value); if(isNaN(s) || isNaN(l)) return; if(sel.value === 'larga') { bl.y = pY + pH - (s*sY); bl.x = pX + 15; tg.x = pX + pW - (l*sX); tg.y = pY + pH - 15; } else { bl.x = pX + pW - (s*sX); bl.y = pY + pH - 15; tg.y = pY + (l*sY); tg.x = pX + pW - 15; } uM(); }
            return{init:()=>{rP();lp();},pause:()=>{isAct=false;cancelAnimationFrame(lId);},resume:()=>{isAct=true;uM();lp();},reset:rP,randomize:rmP,setManual:setManual,rotate: () => { let s = (flipX ? 1 : 0) + (flipY ? 2 : 0); s = (s + 1) % 4; flipX = (s % 2) !== 0; flipY = (s >= 2); rP(); },getState:()=>({select:sel.value,showGrid:sG,showProj:sPj,obs:{active:ob.active,x:ob.x,y:ob.y},ball:{x:bl.x,y:bl.y},targetObj:{x:tg.x,y:tg.y}}),loadState:(st)=>{sel.value=st.select;gT.checked=st.showGrid;sG=st.showGrid;pT.checked=st.showProj||false;sPj=st.showProj||false;oT.checked=st.obs.active||false;ob.active=st.obs.active||false;if(st.obs){ob.x=st.obs.x;ob.y=st.obs.y;}bl.x=st.ball.x;bl.y=st.ball.y;tg.x=st.targetObj.x;tg.y=st.targetObj.y;isSF=false;solutionRevealed=false;CanvasUtils.setupRetina(cv,cx,pW+pd*2,pH+pd*2);uM();}};
        })();

        // APP 5: BASE 50
        window.AppBase50 = (() => {
            const cv = document.getElementById('canvasBase50'), cx = cv.getContext('2d');
            const uSal = document.getElementById('base50Salida'), uLle = document.getElementById('base50Llegada');
            const uAtq = document.getElementById('base50Ataque'), uAT = document.getElementById('base50AtaqueText');
            const bAn = document.getElementById('btnAnimarBase50');
            const cB = document.getElementById('cuartaBandaToggle'), gT = document.getElementById('gridToggleBase');
            const oT = document.getElementById('obsToggleBase50'), pT = document.getElementById('projToggleBase50');
            const uDec = document.getElementById('base50Decor'), uTit = document.getElementById('base50Title'), fsF = document.getElementById('fsFormulaBase50');

            const pX=90, pYT=110, pYB=90, pW=800, pH=400, sX=pW/8, sY=pH/4, pY=pYT;
            let flipX=false, flipY=false;
            const mX=x=>flipX?pX+pW-(x-pX):x, mY=y=>flipY?pY+pH-(y-pY):y;
            const lX=x=>flipX?pX+pW-(x-pX):x, lY=y=>flipY?pY+pH-(y-pY):y;
            let isAct=false, isA=false, aP=0, tr=[], lId, isP=true, isB=false, s4=false, sG=false, sPj=false, isSF=false;
            let bl={x:pX+pW-20, y:pY+pH-20, radius:15}, tg={x:pX+sX*2, y:pY+pH-20, radius:15};
            let ob={active:false, x:pX+pW/2, y:pY+pH/2, radius:16}, pAt={x:pX,y:pY}, p2R={x:pX,y:pY+pH/2}, p3R={x:pX,y:pY+pH}, p4R={x:pX+pW,y:pY+pH}, pTP={x:0,y:0}, dI=null, oB={x:0,y:0};
            let cD={salida:0, llegada:0, ataque:0, targetSegment:3, animPath:[]};

            function rP(){ CanvasUtils.setupRetina(cv,cx,pW+pX*2,pH+pYT+pYB); bl.x=pX+pW-20; bl.y=pY+pH-20; tg.x=pX+sX*2; tg.y=pY+pH-20; ob.x=pX+pW/2; ob.y=pY+pH/2; oB={x:bl.x,y:bl.y}; isSF=false; uM(); }
            function rmP(){ let at=0; CanvasUtils.setupRetina(cv,cx,pW+pX*2,pH+pYT+pYB); do{ bl.x=pX+sX+Math.random()*(pW-2*sX); bl.y=pY+sY+Math.random()*(pH-2*sY); tg.x=pX+sX+Math.random()*(pW-2*sX); tg.y=pY+sY+Math.random()*(pH-2*sY); uM(); at++; }while(!isP&&at<100); if(ob.active){ let Sp=gSP(cD.salida); ob.x=MathUtils.lerp(Sp.x,pAt.x,0.5); ob.y=MathUtils.lerp(Sp.y,pAt.y,0.5); } oB={x:bl.x,y:bl.y}; isSF=false; solutionRevealed=false; uM(); }
            function hD(e){ if(e.touches&&e.touches.length>1)return; if(isA||!isAct)return; const p=CanvasUtils.getTouchPos(cv,e); let px=lX(p.x), py=lY(p.y); if(Math.hypot(px-bl.x,py-bl.y)<=bl.radius*4){dI='ball';e.preventDefault();}else if(Math.hypot(px-tg.x,py-tg.y)<=tg.radius*4){dI='target';e.preventDefault();}else if(ob.active&&Math.hypot(px-ob.x,py-ob.y)<=ob.radius*4){dI='obstacle';e.preventDefault();} }
            function hM(e){ if(e.touches&&e.touches.length>1)return; if(!dI||isA||!isAct)return; e.preventDefault(); const p=CanvasUtils.getTouchPos(cv,e); let px=lX(p.x), py=lY(p.y); let bX=Math.max(pX+15,Math.min(pX+pW-15,px)), bY=Math.max(pY+15,Math.min(pY+pH-15,py)); if(sG&&dI!=='obstacle'){ bX=MathUtils.applySnapping(bX-pX,sX/2)+pX; bY=MathUtils.applySnapping(bY-pY,sY/2)+pY; bX=Math.max(pX,Math.min(pX+pW,bX)); bY=Math.max(pY,Math.min(pY+pH,bY)); } if(dI==='ball'){bl.x=bX;bl.y=bY;}else if(dI==='target'){tg.x=bX;tg.y=bY;}else if(dI==='obstacle'){ob.x=bX;ob.y=bY;} uM(); }
            function gSP(S){ if(S<=50)return{x:pX+pW-((50-S)/5)*sX,y:pY+pH}; else if(S<=70)return{x:pX+pW,y:pY+pH-((S-50)/10)*sY}; else return{x:pX+pW,y:pY+pH-2*sY-((S-70)/20)*sY}; }
            function gAP(A){ let p={x:0,y:pY}; if(A<=50)p.x=pX+(A/10)*sX; else p.x=pX+5*sX+((A-50)/20)*sX; return p; }
            function g3RP(L){ let p={x:0,y:pY+pH}; if(L<=40)p.x=pX+(L/10)*sX; else p.x=pX+4*sX+((L-40)/20)*sX; return p; }
            function g4RP(L,A){ let cL=20; if(A<=20)cL=25; else if(A<=40)cL=20; else if(A<=60)cL=15; else cL=10; let nL=20+(L-cL), p={x:0,y:0}; if(nL<=20){p.x=pX+pW-((20-nL)/10)*sX;p.y=pY;}else if(nL<=30){p.x=pX+pW;p.y=pY+((nL-20)/10)*sY;}else if(nL<=50){p.x=pX+pW;p.y=pY+sY+((nL-30)/20)*sY;}else{p.x=pX+pW;p.y=pY+2*sY+((nL-50)/30)*sY;} return p; }
            
            function uM() {
                let fA=0, fL=0, mE=Infinity;
                for(let A=0; A<=100; A+=1) { let pA = gAP(A); for(let L=0; L<=100; L+=1) { let S = A+L; if(S>110) continue; let pS = gSP(S), d1 = MathUtils.distToSegment(bl, pS, pA); let p3 = g3RP(L), p4 = g4RP(L, A), ux = pX - (p3.x - pX); let p2 = {x: pX, y: pA.y + (pX - pA.x) * (p3.y - pA.y) / (ux - pA.x)}; if(ux === pA.x) p2.y = pY + pH/2; let dT = Math.min(MathUtils.distToSegment(tg, pA, p2), MathUtils.distToSegment(tg, p2, p3), MathUtils.distToSegment(tg, p3, p4)); let e = d1 + dT; if(e < mE) { mE = e; fA = A; fL = L; } } }
                let bA=fA, bL=fL; mE=Infinity;
                for(let A=Math.max(0,fA-2); A<=Math.min(100,fA+2); A+=0.2) { let pA = gAP(A); for(let L=Math.max(0,fL-2); L<=Math.min(100,fL+2); L+=0.2) { let S = A+L; if(S>110) continue; let pS = gSP(S), d1 = MathUtils.distToSegment(bl, pS, pA); let p3 = g3RP(L), p4 = g4RP(L, A), ux = pX - (p3.x - pX); let p2 = {x: pX, y: pA.y + (pX - pA.x) * (p3.y - pA.y) / (ux - pA.x)}; if(ux === pA.x) p2.y = pY + pH/2; let d2 = MathUtils.distToSegment(tg, pA, p2), d3 = MathUtils.distToSegment(tg, p2, p3), d4 = MathUtils.distToSegment(tg, p3, p4), dT = Math.min(d2, d3, d4), e = d1 + dT; if(e < mE) { mE = e; bA = A; bL = L; } } }
                cD.ataque=bA; cD.llegada=bL; cD.salida=bA+bL; pAt=gAP(bA); p3R=g3RP(bL); p4R=g4RP(bL,bA);
                let ux = pX - (p3R.x - pX); p2R = {x: pX, y: pAt.y + (pX - pAt.x) * (p3R.y - pAt.y) / (ux - pAt.x)}; if(ux === pAt.x) p2R.y = pY + pH/2;
                let dA2 = MathUtils.distToSegment(tg, pAt, p2R), d23 = MathUtils.distToSegment(tg, p2R, p3R), d34 = MathUtils.distToSegment(tg, p3R, p4R); let mDT = Math.min(dA2, d23, d34);
                if(mDT === dA2) { pTP = MathUtils.projectPointOnSegment(tg, pAt, p2R); cD.targetSegment = 1; } else if(mDT === d23) { pTP = MathUtils.projectPointOnSegment(tg, p2R, p3R); cD.targetSegment = 2; } else { pTP = MathUtils.projectPointOnSegment(tg, p3R, p4R); cD.targetSegment = 3; }
                tg.x = pTP.x; tg.y = pTP.y; cD.animPath = [{x: oB.x, y: oB.y}, {x: pAt.x, y: pAt.y}];
                if(cD.targetSegment === 1 && !s4) { cD.animPath.push({x: tg.x, y: tg.y}); } else { cD.animPath.push({x: p2R.x, y: p2R.y}); if(cD.targetSegment === 2 && !s4) { cD.animPath.push({x: tg.x, y: tg.y}); } else { cD.animPath.push({x: p3R.x, y: p3R.y}); cD.animPath.push(s4 ? {x: p4R.x, y: p4R.y} : {x: tg.x, y: tg.y}); } }
                isP = (pAt.x >= pX && pAt.x <= pX+pW && p2R.y >= pY && p2R.y <= pY+pH); 
                if(isP) { for(let i=1; i < cD.animPath.length - 1; i++) { if (MathUtils.isPointInPocket(cD.animPath[i], pX, pY, pW, pH)) { isP = false; break; } } }
                let Sp = gSP(cD.salida), pE = s4 ? p4R : tg; isB = ob.active && (MathUtils.distToSegment(ob, Sp, pAt) < 30 || MathUtils.distToSegment(ob, pAt, p2R) < 30 || MathUtils.distToSegment(ob, p2R, p3R) < 30 || MathUtils.distToSegment(ob, p3R, pE) < 30);
                if(dI){document.getElementById('base50InSalida').value=Math.round(cD.salida).toString();document.getElementById('base50InLlegada').value=Math.round(cD.llegada).toString();}
                if(isTrainingMode && !solutionRevealed) {
                    uSal.textContent='???'; uLle.textContent='???'; uAtq.textContent='???'; uAT.textContent='???'; uTit.textContent='¡CALCULA EL TIRO!'; uTit.style.color='#facc15'; uDec.style.backgroundColor='#facc15'; uAtq.style.color='#facc15'; uAT.style.color='#facc15'; fsF.textContent="Salida - Llegada = ???"; bAn.innerHTML='👀 Ver Solución'; bAn.disabled=false; bAn.className="btn-disparar w-full max-w-md mt-4 mb-2 py-3 rounded-2xl font-black text-xl bg-gradient-to-r from-yellow-500 to-orange-500 text-white hover:from-yellow-400 hover:to-orange-400 transition-all transform active:scale-95 shadow-lg border border-yellow-400";
                } else {
                    uSal.textContent=Math.round(cD.salida).toString(); uLle.textContent=Math.round(cD.llegada).toString(); uAtq.textContent=Math.round(cD.ataque).toString(); uAT.textContent=Math.round(cD.ataque).toString(); fsF.textContent=`${Math.round(cD.salida)} (Salida) - ${Math.round(cD.llegada)} (Llegada) = ${Math.round(cD.ataque)} (Ataque)`;
                    if(isTrainingMode && isSF) { bAn.innerHTML='🎯 Siguiente Tiro'; bAn.disabled=false; bAn.className="btn-disparar w-full max-w-md mt-4 mb-2 py-3 rounded-2xl font-black text-xl bg-indigo-600 text-white hover:bg-indigo-500 transition-all transform active:scale-95 shadow-lg border border-indigo-500"; }
                    else { bAn.innerHTML='🎱 Tiro a 3/4 Bandas'; bAn.disabled=!isP||isB; bAn.className="btn-disparar w-full max-w-md mt-4 mb-2 py-3 rounded-2xl font-black text-xl bg-gradient-to-r from-indigo-500 to-blue-500 text-white hover:from-indigo-400 hover:to-blue-400 transition-all transform active:scale-95 shadow-lg border border-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed"; }
                    if(!isP){ uAtq.style.color='#ef4444'; uAT.style.color='#ef4444'; uTit.style.color='#ef4444'; uTit.textContent='TIRO IMPOSIBLE'; uDec.style.backgroundColor='#ef4444'; } else if(isB){ uAtq.style.color='#f97316'; uAT.style.color='#f97316'; uTit.style.color='#f97316'; uTit.textContent='RUTA BLOQUEADA'; uDec.style.backgroundColor='#f97316'; } else{ uAtq.style.color=''; uAT.style.color=''; uTit.style.color=''; uTit.textContent='Cálculo de Sistema'; uDec.style.backgroundColor=''; }
                }
            }

            function drT() {
                CanvasUtils.drawBaseTable(cx, pX, pY, pW, pH); CanvasUtils.drawStandardDiamonds(cx, pX, pY, pW, pH, sG);
                cx.lineWidth = 6; cx.strokeStyle = 'rgba(34, 211, 238, 0.7)'; cx.beginPath(); cx.moveTo(mX(pX), mY(pY-3)); cx.lineTo(mX(pX+2*sX), mY(pY-3)); cx.stroke(); cx.strokeStyle = 'rgba(52, 211, 153, 0.7)'; cx.beginPath(); cx.moveTo(mX(pX+2*sX), mY(pY-3)); cx.lineTo(mX(pX+4*sX), mY(pY-3)); cx.stroke(); cx.strokeStyle = 'rgba(250, 204, 21, 0.7)'; cx.beginPath(); cx.moveTo(mX(pX+4*sX), mY(pY-3)); cx.lineTo(mX(pX+5.5*sX), mY(pY-3)); cx.stroke(); cx.strokeStyle = 'rgba(239, 68, 68, 0.7)'; cx.beginPath(); cx.moveTo(mX(pX+5.5*sX), mY(pY-3)); cx.lineTo(mX(pX+pW), mY(pY-3)); cx.stroke(); cx.font = 'bold 16px Inter'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
                for(let i=0; i<=8; i++) { let px = pX + (i*sX), val = i<=5 ? i*10 : 50+(i-5)*20; if(val<=90){ cx.fillStyle='#ef4444'; cx.fillText(val, mX(px), mY(pY-35)); } if(i===5||i===6){ cx.fillText(i===5?60:80, mX(px+sX/2), mY(pY-35)); cx.beginPath(); cx.arc(mX(px+sX/2), mY(pY-5), 2, 0, Math.PI*2); cx.fill(); } }
                for(let i=0; i<=8; i++) { cx.fillStyle='#fde047'; cx.fillText(50-i*5, mX(pX+pW-(i*sX)), mY(pY+pH+35)); }
                for(let i=1; i<=3; i++) { cx.fillStyle='#fde047'; cx.fillText(i===3?90:50+i*10, mX(pX+pW+35), mY(pY+pH-i*sY)); }
                for(let i=0; i<=7; i++) { let px = pX + (i*sX), val = i<=4 ? i*10 : 40+(i-4)*20; if(val<=100){ cx.fillStyle='#10b981'; cx.fillText(val, mX(px), mY(pY+pH-10)); } }
                if(s4) { cx.fillStyle='#38bdf8'; [20,15,10,5,0].forEach((v,i)=>cx.fillText(v, mX(pX+pW+(i===0?65:-0.5*i*sX)), mY(pY-65))); cx.fillText(30, mX(pX+pW+65), mY(pY+1*sY)); cx.fillText(40, mX(pX+pW+65), mY(pY+1.5*sY)); cx.fillText(50, mX(pX+pW+65), mY(pY+2*sY)); cx.fillText(60, mX(pX+pW+65), mY(pY+(2+1/3)*sY)); cx.fillText(70, mX(pX+pW+65), mY(pY+(2+2/3)*sY)); cx.fillText(80, mX(pX+pW+65), mY(pY+3*sY)); cx.strokeStyle='rgba(56, 189, 248, 0.3)'; cx.lineWidth=1.5; cx.setLineDash([4,4]); [0,5,10,15,20,30,40,50,60,70,80].forEach(v=>{ let p3=g3RP(v), p4=g4RP(v,30); cx.beginPath(); cx.moveTo(mX(p3.x), mY(p3.y)); cx.lineTo(mX(p4.x), mY(p4.y)); cx.stroke(); }); cx.setLineDash([]); }
            }

            function dr() {
                if(!isAct) return; cx.save(); cx.clearRect(0, 0, cv.width, cv.height); drT(); CanvasUtils.drawObstacle(cx, {active: ob.active, x: mX(ob.x), y: mY(ob.y), radius: ob.radius});
                if(!isA && aP===0 && (!isTrainingMode || solutionRevealed)) {
                    let Sp = gSP(cD.salida);
                    if (sPj) { cx.strokeStyle='#fde047'; cx.lineWidth=2; cx.setLineDash([5,5]); cx.beginPath(); cx.moveTo(mX(Sp.x), mY(Sp.y)); cx.lineTo(mX(bl.x), mY(bl.y)); cx.stroke(); cx.beginPath(); cx.moveTo(mX(p2R.x), mY(p2R.y)); cx.lineTo(mX(p3R.x), mY(p3R.y)); cx.stroke(); cx.setLineDash([]); }
                    let sB = !isP ? 'rgba(239, 68, 68, 0.15)' : (isB ? 'rgba(249, 115, 22, 0.15)' : 'rgba(99, 102, 241, 0.15)'); let sL = !isP ? '#ef4444' : (isB ? '#f97316' : '#6366f1');
                    cx.beginPath(); cx.moveTo(mX(Sp.x), mY(Sp.y)); for(let i=1; i<cD.animPath.length; i++) cx.lineTo(mX(cD.animPath[i].x), mY(cD.animPath[i].y)); cx.strokeStyle=sB; cx.lineWidth=24; cx.stroke(); cx.strokeStyle=sL; cx.setLineDash([8,8]); cx.lineWidth=4; cx.stroke(); cx.setLineDash([]);
                    for(let i=1; i<cD.animPath.length-1; i++){ cx.beginPath(); cx.arc(mX(cD.animPath[i].x), mY(cD.animPath[i].y), 7, 0, Math.PI*2); cx.fillStyle=sL; cx.fill(); }
                    if(s4 && cD.targetSegment===3){ cx.beginPath(); cx.arc(mX(p4R.x), mY(p4R.y), 7, 0, Math.PI*2); cx.fillStyle=isP?'#38bdf8':'#ef4444'; cx.fill(); }
                    if(isP && !isB) CanvasUtils.drawPostImpact(cx, mX(cD.animPath[cD.animPath.length-2].x), mY(cD.animPath[cD.animPath.length-2].y), mX(cD.animPath[cD.animPath.length-1].x), mY(cD.animPath[cD.animPath.length-1].y));
                }
                cx.beginPath(); cx.arc(mX(tg.x), mY(tg.y), tg.radius + Math.sin(Date.now() / 150) * 4, 0, Math.PI*2); cx.fillStyle='rgba(16, 185, 129, 0.4)'; cx.fill(); cx.beginPath(); cx.arc(mX(tg.x), mY(tg.y), tg.radius, 0, Math.PI*2); cx.fillStyle='#10b981'; cx.fill();
                tr.forEach((t, i) => { cx.beginPath(); cx.arc(mX(t.x), mY(t.y), bl.radius * 0.7, 0, Math.PI*2); cx.fillStyle=`rgba(255, 255, 255, ${(i / tr.length) * 0.4})`; cx.fill(); }); cx.beginPath(); cx.arc(mX(bl.x), mY(bl.y), bl.radius, 0, Math.PI*2); cx.fillStyle='#fff'; cx.fill(); cx.strokeStyle='#94a3b8'; cx.lineWidth=2; cx.stroke();
                let ar = cD.llegada, eT = "Efecto 3", dx = -0.7, dy = 0;
                if(ar<=10){eT="Efecto 1"; dx=-0.3;} else if(ar<20){eT="Efecto 2"; dx=-0.5;} else if(ar<=30){eT="Efecto 3"; dx=-0.7;} else{eT="Efecto 4"; dx=-0.5; dy=0.4;}
                cx.beginPath(); cx.arc(mX(bl.x+bl.radius*dx), mY(bl.y+bl.radius*dy), 4, 0, Math.PI*2); cx.fillStyle='#ef4444'; cx.fill(); cx.font='bold 10px Inter'; cx.fillStyle='#fff'; cx.fillText(eT, mX(bl.x), mY(bl.y-20)); cx.restore();
            }

            function an() {
                if(!isA||!isAct||!isP||isB)return; let pv=aP; aP+=0.03; tr.push({x: bl.x, y: bl.y}); if(tr.length>25) tr.shift(); if(pv===0) AudioEngine.playCueHit();
                let tS=cD.animPath.length-1, cS=Math.floor(aP);
                if(cS < tS) { if(pv<cS && aP>=cS && cS>0) AudioEngine.playRailHit(); let t = aP - cS; bl.x = MathUtils.lerp(cD.animPath[cS].x, cD.animPath[cS+1].x, t); bl.y = MathUtils.lerp(cD.animPath[cS].y, cD.animPath[cS+1].y, t); } 
                else { if(pv<tS && aP>=tS) AudioEngine.playBallHit(); isA=false; let eP=cD.animPath[cD.animPath.length-1]; bl.x=eP.x; bl.y=eP.y; setTimeout(()=>{bl.x=oB.x; bl.y=oB.y; tr=[]; aP=0; isA=false; isSF=true; bAn.classList.remove('hidden'); uM();}, 1200); let f = setInterval(()=>{tr.shift(); if(tr.length===0) clearInterval(f);}, 40); }
            }

            cv.addEventListener('mousedown', hD); window.addEventListener('mousemove', hM); window.addEventListener('mouseup', () => dI = null); cv.addEventListener('touchstart', hD, {passive:false}); window.addEventListener('touchmove', hM, {passive:false}); window.addEventListener('touchend', () => dI = null);
            bAn.addEventListener('click', () => { if(isTrainingMode){if(isSF){rmP();return;}if(!solutionRevealed){solutionRevealed=true;uM();return;}} if(isA||!isP||isB)return; isA=true; aP=0; tr=[]; oB={x:bl.x,y:bl.y}; bAn.classList.add('hidden'); });
            cB.addEventListener('change', e => { s4 = e.target.checked; uM(); }); gT.addEventListener('change', e => { sG = e.target.checked; uM(); }); pT.addEventListener('change', e => { sPj = e.target.checked; uM(); }); oT.addEventListener('change', e => { ob.active = e.target.checked; uM(); if(ob.active){let Sp=gSP(cD.salida); ob.x=MathUtils.lerp(Sp.x,pAt.x,0.5); ob.y=MathUtils.lerp(Sp.y,pAt.y,0.5);} uM(); });

            function lp() { if (isAct) { if (isA) an(); dr(); } lId = requestAnimationFrame(lp); }
            function setManual() { let s = parseFloat(document.getElementById('base50InSalida').value); let l = parseFloat(document.getElementById('base50InLlegada').value); if(isNaN(s) || isNaN(l)) return; let S_p = gSP(s); bl.x = S_p.x; bl.y = S_p.y; let L_p = g3RP(l); tg.x = L_p.x; tg.y = L_p.y; uM(); }
            
            return { init: () => { rP(); lp(); }, pause: () => { isAct = false; cancelAnimationFrame(lId); }, resume: () => { isAct = true; uM(); lp(); }, reset: rP, randomize: rmP, setManual: setManual, rotate: () => { let s = (flipX ? 1 : 0) + (flipY ? 2 : 0); s = (s + 1) % 4; flipX = (s % 2) !== 0; flipY = (s >= 2); rP(); }, getState: () => ({show4thRail:s4, showGrid:sG, showProj:sPj, obs:{active:ob.active, x:ob.x, y:ob.y}, ball:{x:bl.x, y:bl.y}, targetObj:{x:tg.x, y:tg.y}}), loadState: (st) => { cB.checked=st.show4thRail||false; s4=st.show4thRail||false; gT.checked=st.showGrid||false; sG=st.showGrid||false; pT.checked=st.showProj||false; sPj=st.showProj||false; oT.checked=st.obs.active||false; ob.active=st.obs.active||false; if(st.obs){ob.x=st.obs.x; ob.y=st.obs.y;} bl.x=st.ball.x; bl.y=st.ball.y; tg.x=st.targetObj.x; tg.y=st.targetObj.y; isSF=false; solutionRevealed=false; CanvasUtils.setupRetina(cv,cx,pW+pX*2,pH+pYT+pYB); uM(); } };
        })();

        // ==========================================
        // INICIALIZACIÓN DE LA APP
        // ==========================================
        window.addEventListener('DOMContentLoaded', () => {
            document.getElementById('currentYear').textContent = new Date().getFullYear();
            window.AppSimetria.init();
            window.AppTriangulacion.init();
            window.AppPlus.init();
            window.AppSid.init();
            window.AppBase50.init();
            
            const tabs = ['tab-simetria', 'tab-triangulacion', 'tab-plus', 'tab-sid', 'tab-base50'];
            switchTab(tabs[Math.floor(Math.random() * tabs.length)]);
        });
