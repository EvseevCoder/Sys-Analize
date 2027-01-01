// Old module flags and project/checklist flags remain readable; expanded lessons use separate progress.
let done=read("done",{}),ready=read("ready",{}),stages=read("stages",{}),lessonDone=read("lessonDone",{}),notes=read("notes",{}),capDone=read("capDone",{});
const topicBy=id=>TOPICS.find(t=>t.id===id);
const allLessons=TOPICS.flatMap(t=>CHAPTERS[t.id]??[]);
const complete=t=>(CHAPTERS[t.id]??[]).every(c=>!!lessonDone[c.id]);
const planText=t=>t.hours+" ч план: "+t.plan[0]+" теория · "+t.plan[1]+" практика · "+t.plan[2]+" тест/повтор";
$("topicCount").textContent=TOPICS.length;
$("lessonCount").textContent=allLessons.length;
$("questionCount").textContent=Object.values(QUESTIONS).reduce((a,b)=>a+b.length,0);
$("hours").textContent=TOPICS.reduce((n,t)=>n+t.hours,0);
$("market").innerHTML=MARKET+'<p class="note">Расширенная редакция курса: 01.01.2027. Вакансии и частоты оставлены по исходному срезу, а не выданы за новое исследование.</p>';
$("toc").innerHTML=TOPICS.map((t,i)=>'<a href="#'+t.id+'">'+(i+1)+'. '+esc(t.title)+'</a>').join("");
$("roadmapList").innerHTML=TOPICS.map((t,i)=>'<div class="road-row"><div class="num">'+(i+1)+'</div><div><a href="#'+t.id+'"><b>'+esc(t.title)+'</b></a> <span class="pill">'+esc(t.priority)+'</span><p class="note">'+esc(planText(t))+'</p><p>'+ (t.prerequisites.length?"После: "+t.prerequisites.map(id=>'<a href="#'+id+'">'+esc(topicBy(id).title)+'</a>').join("; "):"Начальная точка")+'</p><p><b>Переносишь:</b> '+esc(t.transfer)+' <b>С нуля:</b> '+esc(t.fresh)+'</p></div></div>').join("");
function updateProgress(){
 const n=allLessons.filter(c=>lessonDone[c.id]).length, m=TOPICS.filter(complete).length;
 $("progress").max=allLessons.length;$("progress").value=n;$("progressLabel").textContent=n+" / "+allLessons.length+" уроков · "+m+" / "+TOPICS.length+" модулей";
 for(const t of TOPICS){const b=$("badge-"+t.id);if(b)b.textContent=(CHAPTERS[t.id]??[]).filter(c=>lessonDone[c.id]).length+"/"+CHAPTERS[t.id].length+" уроков";}
}
const noteBox=(id,label="Твой черновик / ошибки")=>'<label class="note-label">'+esc(label)+'<textarea data-note="'+esc(id)+'" rows="3" placeholder="Запиши своё решение до открытия эталона...">'+esc(notes[id]??"")+'</textarea></label>';
function lessonContent(c,i,open){return '<details class="chapter" id="'+c.id+'" '+(open?"open":"")+'><summary><span class="chapter-num">'+(i+1)+'.</span> '+esc(c.title)+' '+(lessonDone[c.id]?'<span class="pill">Изучено</span>':'')+'</summary><div class="chapter-body">'+c.reading+'<h3>Подробнее о методе</h3>'+c.theory+'<h3>Разобранный пример</h3><p>'+esc(c.example)+'</p><div class="warning"><b>Типичные ошибки</b><p>'+esc(c.mistakes)+'</p></div><div class="practice"><h3>Самостоятельно</h3><p>'+esc(c.task)+'</p>'+noteBox(c.id)+detail("Решение и критерии","<p>"+esc(c.answer)+"</p>")+'<h3>На интервью</h3>'+detail("Вопрос и ориентир ответа","<p>"+esc(c.interview)+"</p>")+'</div><label class="check"><input type="checkbox" data-lesson="'+c.id+'" '+(lessonDone[c.id]?"checked":"")+'> Урок изучен и задание выполнено</label></div></details>';}
function renderLessons(){
 const needle=$("search").value.trim().toLowerCase(),pr=$("priority").value,st=$("status").value;
 const matches=c=>[c.title,c.reading,c.theory,c.example,c.task,c.answer,c.interview,c.mistakes].join(" ").toLowerCase().includes(needle);
 const ts=TOPICS.filter(t=>(!pr||t.priority===pr)&&(!st||(st==="yes")===complete(t))&&(!needle||[t.title,t.lesson,t.task,t.solution,t.interview,t.transfer,t.fresh].join(" ").toLowerCase().includes(needle)||CHAPTERS[t.id].some(matches)));
 $("results").textContent="Показано "+ts.length+" из "+TOPICS.length+" модулей";
 $("lessons").innerHTML=ts.map(t=>'<article id="'+t.id+'" class="lesson"><div class="meta"><span class="pill">'+esc(t.priority)+'</span><span id="badge-'+t.id+'"></span> · '+QUESTIONS[t.id].length+' вопросов</div><h2>'+esc(t.title)+'</h2><p class="note">'+esc(planText(t))+'</p><div class="transfer"><div><b>Из фронтенд-разработки</b><br>'+esc(t.transfer)+'</div><div><b>Новый навык</b><br>'+esc(t.fresh)+'</div></div>'+detail("Вводный обзор и базовый пример",t.lesson)+(done[t.id]&&!complete(t)?'<p class="note">Есть отметка прежней редакции. Новые уроки необходимо пройти отдельно.</p>':'')+'<h3>Уроки и упражнения</h3>'+CHAPTERS[t.id].map((c,i)=>lessonContent(c,i,!!needle&&matches(c))).join("")+'<details class="module-task"><summary>Итоговое задание модуля</summary><p>'+esc(t.task)+'</p>'+noteBox("module-"+t.id)+detail("Проверить своё решение","<p>"+esc(t.solution)+"</p>")+'<p><b>На собеседовании:</b> '+esc(t.interview)+'</p>'+detail("Критерии хорошего ответа","<p>"+esc(t.rubric)+"</p>")+'</details><div class="row"><label class="check"><input type="checkbox" data-module="'+t.id+'" '+(complete(t)?"checked":"")+'> Все 4 урока изучены</label><a class="btn" href="quiz.html#'+t.id+'">Пройти тест</a></div></article>').join("");
 if(!ts.length)$("lessons").innerHTML='<div class="panel">Модулей не найдено. Измени фильтры.</div>';
 updateProgress();
}
["search","priority","status"].forEach(id=>$(id).addEventListener(id==="search"?"input":"change",renderLessons));
$("lessons").addEventListener("change",e=>{
 if(e.target.dataset.lesson){lessonDone[e.target.dataset.lesson]=e.target.checked;write("lessonDone",lessonDone);const t=TOPICS.find(t=>CHAPTERS[t.id].some(c=>c.id===e.target.dataset.lesson));const b=document.querySelector('[data-module="'+t.id+'"]');if(b)b.checked=complete(t);updateProgress();if($("status").value)renderLessons()}
 if(e.target.dataset.module){const t=topicBy(e.target.dataset.module);CHAPTERS[t.id].forEach(c=>lessonDone[c.id]=e.target.checked);write("lessonDone",lessonDone);renderLessons()}
});
document.addEventListener("input",e=>{if(e.target.dataset.note){notes[e.target.dataset.note]=e.target.value;write("notes",notes)}});
function renderExtras(){
 $("projectStages").innerHTML=PROJECT.map(([title,brief,task,answer],i)=>'<details><summary>'+esc(title)+'</summary><p><b>Вводные:</b> '+esc(brief)+'</p><p><b>Задание:</b> '+esc(task)+'</p>'+noteBox("orderflow-"+i)+detail("Эталон и разбор","<p>"+esc(answer)+"</p>")+'<label class="check"><input type="checkbox" data-stage="'+i+'" '+(stages[i]?"checked":"")+'> Артефакты этапа готовы</label></details>').join("");
 $("capstoneList").innerHTML=CAPSTONES.map(p=>'<article class="capstone"><div class="meta"><span class="pill">'+esc(p.level)+'</span></div><h3>'+esc(p.title)+'</h3><p>'+esc(p.intro)+'</p>'+p.stages.map(([title,brief,task,answer],i)=>'<details><summary>'+(i+1)+'. '+esc(title)+'</summary><p><b>Вводные:</b> '+esc(brief)+'</p><p><b>Задание:</b> '+esc(task)+'</p>'+noteBox(p.id+"-"+i)+detail("Вариант сильного решения","<p>"+esc(answer)+"</p>")+'<label class="check"><input type="checkbox" data-cap="'+p.id+"-"+i+'" '+(capDone[p.id+"-"+i]?"checked":"")+'> Артефакты этапа готовы</label></details>').join("")+detail("Критерии защиты","<p>"+esc(p.rubric)+"</p><p>Оценка 0–3 по 6 областям: discovery/rules, diagrams/data, API/integration, NFR/security, acceptance/release, argumentation. 0 — отсутствует, 1 — только с подсказкой, 2 — самостоятельно, 3 — аргументированно с компромиссами. Ориентир ≥14/18 без критических дефектов.</p>")+'</article>').join("");
 const extendedReady=READY.map(v=>v.replace("три пробных интервью","восемь пробных интервью")).concat(["Выполнил 32 SQL-задачи с проверкой результатов и разбираю grain.","Выполнил хотя бы два независимых проекта без подсказки и получил содержательное ревью.","Могу объяснить blast radius, outbox/inbox, late event version, recovery и SLO.","Проработал миграцию legacy: mapping, rejected, reconciliation, cutover, rollback."]);
 $("readyList").innerHTML=extendedReady.map((v,i)=>'<label class="check"><input type="checkbox" data-ready="'+i+'" '+(ready[i]?"checked":"")+'>'+esc(v)+'</label>').join("");
}
$("projectStages").addEventListener("change",e=>{if(e.target.dataset.stage!==undefined){stages[e.target.dataset.stage]=e.target.checked;write("stages",stages)}});
$("capstoneList").addEventListener("change",e=>{if(e.target.dataset.cap){capDone[e.target.dataset.cap]=e.target.checked;write("capDone",capDone)}});
$("readyList").addEventListener("change",e=>{if(e.target.dataset.ready!==undefined){ready[e.target.dataset.ready]=e.target.checked;write("ready",ready)}});
$("mockList").innerHTML=MOCKS.map((m,i)=>'<details><summary>'+esc(m.title)+' · '+esc(m.time)+'</summary><h4>Теория</h4><p>'+esc(m.theory)+'</p>'+detail("Критерии ответа","<p>"+esc(m.theoryAnswer)+"</p>")+'<h4>SQL</h4><p>'+esc(m.sql)+'</p>'+detail("Решение","<pre>"+esc(m.sqlAnswer)+"</pre>")+'<h4>Ревью API</h4><p>'+esc(m.api)+'</p>'+detail("Решение","<p>"+esc(m.apiAnswer)+"</p>")+'<h4>Моделирование</h4><p>'+esc(m.model)+'</p>'+detail("Ориентир модели","<p>"+esc(m.modelAnswer)+"</p>")+'<h4>Открытый кейс</h4><p>'+esc(m.case)+'</p>'+noteBox("mock-"+i,"Твой план ответа")+detail("Уточняющие вопросы интервьюера","<p>"+esc(m.prompts)+"</p>")+detail("Разбор и компромиссы","<p><b>Слабый:</b> "+esc(m.weak)+"</p><p><b>Сильный:</b> "+esc(m.strong)+"</p><p><b>Допустимо:</b> "+esc(m.trade)+"</p>")+'<h4>Оценка уровня</h4><p>Пять критериев по 0–2 балла: теория; SQL с правильным grain/результатом; контракт и failure paths; корректные модели; открытый кейс с вопросами, инвариантами, NFR, тестами и компромиссами. 0 — не раскрыто, 1 — частично с подсказкой, 2 — самостоятельно и аргументированно. Ориентир ≥8/10 без нуля в SQL/API/кейсе и без критического нарушения целостности или доступа. Не официальный грейдинг.</p></details>').join("");
const templates=[
["Спецификация","spec.md","spec-blank.md"],["API-контракт OpenAPI","openapi.yaml","openapi-blank.yaml"],["Интеграция","integration.md","integration-blank.md"],["Маппинг полей","mapping.csv","mapping-blank.csv"],["Модель данных","data-model.md","data-model-blank.md"],["Sequence (текстовый PlantUML)","sequence.puml","sequence-blank.puml"],["Критерии приёмки и трассировка","acceptance.csv","acceptance-blank.csv"],
["Discovery и журнал вопросов","discovery.md","discovery-blank.md"],["Таблица переходов","state-table.csv","state-table-blank.csv"],["Failure matrix","failure-matrix.csv","failure-matrix-blank.csv"],["ADR / decision record","decision.md","decision-blank.md"],["NFR и матрица прав","nfr-access.md","nfr-access-blank.md"],["Миграция и выпуск","release-plan.md","release-plan-blank.md"],["UAT и портфолио review","uat.md","uat-blank.md"]];
$("templateList").innerHTML=templates.map(([label,filled,blank])=>'<div class="road-row"><div><b>'+esc(label)+'</b><p><a download href="templates/'+filled+'">Заполненный образец</a> · <a download href="templates/'+blank+'">Пустой шаблон</a></p></div></div>').join("");
$("glossaryList").innerHTML=GLOSSARY.concat([["RACI","Responsible / Accountable / Consulted / Informed"],["DoR / DoD","Локальный договор о готовности / определение готовности инкремента"],["CAS","Compare-and-set: условное атомарное изменение"],["CDC","Change data capture"],["SCD2","Историзация измерения с версиями и effective periods"],["CQRS","Разделение моделей изменений и чтения"],["ETL/ELT","Извлечение–преобразование–загрузка / загрузка перед преобразованием"],["Watermark","Согласованная граница обработанных изменений"],["Replay","Контролируемая повторная обработка исходного сообщения"],["Business key","Идентификатор с доменной семантикой и scope"],["Invariant","Условие, истинное во всяком допустимом состоянии"],["Reconciliation","Сверка с авторитетным источником и обработка расхождений"]]).map(([w,d])=>'<dt>'+esc(w)+'</dt><dd>'+esc(d)+'</dd>').join("");
$("sourceList").innerHTML=SOURCES.map(([w,url,d])=>'<p><a href="'+esc(url)+'">'+esc(w)+'</a> — '+esc(d)+'</p>').join("");
$("exportProgress").onclick=()=>download("sa-progress-v2.json",JSON.stringify({done,ready,stages,lessonDone,notes,capDone},null,2));
$("importProgress").onchange=async e=>{try{const file=e.target.files[0];if(!file)return;const data=JSON.parse(await file.text());for(const k of ["done","ready","stages"])if(!data[k]||typeof data[k]!=="object"||Array.isArray(data[k]))throw Error("Некорректный формат");done=data.done;ready=data.ready;stages=data.stages;lessonDone=data.lessonDone??{};notes=data.notes??{};capDone=data.capDone??{};for(const [k,v] of Object.entries({done,ready,stages,lessonDone,notes,capDone}))write(k,v);renderLessons();renderExtras();showChapter(+selector.value,false);$("storageNotice").textContent="Прогресс восстановлен."}catch(err){$("storageNotice").textContent="Не удалось импортировать: "+err.message}e.target.value=""};
renderLessons();renderExtras();updateProgress();
function revealHash(){const id=decodeURIComponent(location.hash.slice(1));if(!id)return;let el=$(id);if(!el&&(topicBy(id)||allLessons.some(c=>c.id===id))){ $("search").value="";$("priority").value="";$("status").value="";renderLessons();el=$(id)}if(el){if(el.tagName==="DETAILS")el.open=true;setTimeout(()=>el.scrollIntoView(),40)}}
window.addEventListener("hashchange",revealHash);revealHash();

const selector=$('bookSelect');
selector.innerHTML=TOPICS.map((t,i)=>'<option value="'+i+'">'+(i+1)+'. '+esc(t.title)+'</option>').join('');
function showChapter(n,scroll){
 const i=Number.isInteger(n)&&n>=0&&n<TOPICS.length?n:0,t=TOPICS[i];
 selector.value=i;write('chapterIndex',i);
 $('page').innerHTML='<h2>'+esc(t.title)+'</h2><a href="#studio">Перейти к мастерской этой главы</a>'+CHAPTERS[t.id].map(c=>'<h3>'+esc(c.title)+'</h3>'+c.reading+'<a href="#'+c.id+'">Разобрать пример и выполнить задание</a>').join('')+'<div id="studio">'+workshop(i)+'</div><hr><div class="row">'+(i?'<button data-turn="-1">Назад</button>':'')+'<a href="quiz.html#'+t.id+'">Тест по главе</a>'+(i<19?'<button data-turn="1">Дальше · '+esc(TOPICS[i+1].title)+'</button>':'<a href="#project">Перейти к проекту</a>')+'</div>';
 if(scroll)$('reader').scrollIntoView();
}
selector.onchange=()=>showChapter(+selector.value,true);
$('page').onclick=e=>{if(e.target.dataset.turn)showChapter(+selector.value+Number(e.target.dataset.turn),true)};
showChapter(read('chapterIndex',0),false);

$('page').addEventListener('change',e=>{if(e.target.dataset.key){notes[e.target.dataset.key]=e.target.checked;write('notes',notes)}});
$('page').addEventListener('click',e=>{if(e.target.hasAttribute('data-report'))download('portfolio.md',portfolioText(),'text/markdown;charset=utf-8')});
if(location.hash==='#studio')revealHash();
