let store=read("quiz",{attempts:{},results:{}}),current=null;
function persist(){write("quiz",store)}
function catalog(){
 $("catalog").hidden=false;$("runner").hidden=true;current=null;
 const needle=$("quizSearch")?.value.trim().toLowerCase()??"";
 $("quizCards").innerHTML=TOPICS.filter(t=>!needle||t.title.toLowerCase().includes(needle)).map(t=>{const a=store.attempts[t.id],r=store.results[t.id],qs=QUESTIONS[t.id],theory=qs.filter(q=>q.type==="Т").length;return '<article class="quiz-card"><div><h3>'+esc(t.title)+'</h3><p class="note">'+qs.length+' вопросов · '+theory+' теория / '+(qs.length-theory)+' практика</p><p>'+ (r?'Последний полный тест: <b>'+r.correct+'/'+r.total+' ('+Math.round(r.correct/r.total*100)+'%)</b>'+(r.total!==qs.length?' <span class="pill">Прежняя редакция</span>':''):'Нет завершённого теста')+'</p>'+(a?'<p>Незавершённая попытка: '+Object.keys(a.answers).length+'/'+a.ids.length+(a.mode==="full"&&a.ids.length!==qs.length?' (прежняя редакция)':'')+'</p>':'')+'</div><div><button data-start="'+t.id+'">'+(a?'Продолжить':'Начать тест')+'</button> '+ (a?'<button class="secondary" data-new="'+t.id+'">Заново</button>':'')+' '+(r?.errors?.length?'<button class="secondary" data-errors="'+t.id+'">Повтор ошибок ('+r.errors.length+')</button>':'')+'<p><a href="index.html#'+t.id+'">Материал модуля</a></p></div></article>'}).join("");
}
function newAttempt(id,errors=false){
 const ids=errors?store.results[id].errors:QUESTIONS[id].map(q=>q.id);
 const order={};ids.forEach(q=>order[q]=shuffle([0,1,2,3]));
 store.attempts[id]={ids:shuffle(ids),order,index:0,answers:{},mode:errors?"errors":"full"};persist();
}
function start(id,mode){if(!QUESTIONS[id])return;
 if(mode==="new"||mode==="errors"||!store.attempts[id])newAttempt(id,mode==="errors");
 current=id;history.replaceState(null,"","#"+id);render();
}
function render(){
 const a=store.attempts[current],t=TOPICS.find(x=>x.id===current);
 if(!a)return catalog();
 $("catalog").hidden=true;$("runner").hidden=false;
 const q=QUESTIONS[current].find(x=>x.id===a.ids[a.index]);const chosen=a.answers[q.id];const answered=chosen!==undefined;
 $("runner").innerHTML='<div class="panel"><div class="row"><button id="back" class="secondary">← Каталог</button><span class="pill">'+(a.mode==="errors"?"Повтор ошибок":"Полный тест")+'</span></div><h2>'+esc(t.title)+'</h2><div class="row"><span>Вопрос '+(a.index+1)+' / '+a.ids.length+'</span><span class="note">'+(q.type==="Т"?"Теория":"Практика")+' · '+Object.keys(a.answers).length+' отвечено</span></div><progress max="'+a.ids.length+'" value="'+Object.keys(a.answers).length+'"></progress><p class="question">'+esc(q.prompt)+'</p><div id="options">'+a.order[q.id].map((n,j)=>'<button class="option '+(answered?(n===0?"correct":n===chosen?"wrong":""):"")+'" data-answer="'+n+'" '+(answered?"disabled":"")+'><strong>'+String.fromCharCode(65+j)+'.</strong> '+esc(q.options[n].label)+'</button>').join("")+'</div>'+(answered?'<div role="status"><h3>'+(chosen===0?"Верно!":"Не совсем. Разберём варианты.")+'</h3>'+a.order[q.id].map(n=>'<div class="explain"><b>'+(n===0?"Верный вариант: ":"Неверный вариант: ")+esc(q.options[n].label)+'</b><p>'+esc(q.options[n].why)+'</p></div>').join("")+'</div>':'<p class="note">Выбери один вариант, ответ сразу сохранится.</p>')+'<div class="row"><button id="prev" class="secondary" '+(a.index===0?"disabled":"")+'>Назад</button><button id="next" '+(!answered?"disabled":"")+'>'+(a.index===a.ids.length-1?"Завершить":"Следующий вопрос")+'</button></div></div>';
 $("back").onclick=()=>{history.replaceState(null,"",location.href.split("#")[0]);catalog()};
 $("options").onclick=e=>{const b=e.target.closest("[data-answer]");if(!b||answered)return;a.answers[q.id]=Number(b.dataset.answer);persist();render();$("next").focus()};
 $("prev").onclick=()=>{a.index--;persist();render();window.scrollTo(0,0)};
 $("next").onclick=()=>{if(!answered)return;if(a.index===a.ids.length-1){finish()}else{a.index++;persist();render();window.scrollTo(0,0)}};
}
function finish(){
 const a=store.attempts[current],errors=a.ids.filter(id=>a.answers[id]!==0),correct=a.ids.length-errors.length,total=a.ids.length,mode=a.mode,id=current;
 if(mode==="full")store.results[id]={correct,total,errors,at:new Date().toISOString()};
 else if(store.results[id])store.results[id].errors=errors;
 delete store.attempts[id];persist();
 $("runner").innerHTML='<div class="panel"><h2>Результат · '+esc(TOPICS.find(t=>t.id===id).title)+'</h2><div class="score">'+Math.round(correct/total*100)+'%</div><p>'+correct+' из '+total+' верных. '+(mode==="errors"?"Повтор ошибок завершён.":correct/total>=.8?"Хороший результат; проверь навыки в открытой задаче.":"Вернись к материалу и исправь ошибки.")+'</p><h3>Ошибки ('+errors.length+')</h3>'+(errors.length?errors.map(qid=>{const q=QUESTIONS[id].find(x=>x.id===qid);return detail(q.prompt,'<p><b>Твой ответ:</b> '+esc(q.options[a.answers[qid]].label)+'</p><p><b>Верно:</b> '+esc(q.options[0].label)+' — '+esc(q.options[0].why)+'</p>')}).join(""):'<p>Все ответы верны.</p>')+'<div class="row"><button id="return" class="secondary">Каталог</button>'+(errors.length?'<button id="repeat">Повторить ошибки</button>':'')+'<a href="index.html#'+id+'">Материал</a></div></div>';
 $("return").onclick=()=>{history.replaceState(null,"",location.href.split("#")[0]);catalog()};
 if($("repeat"))$("repeat").onclick=()=>start(id,"errors");window.scrollTo(0,0);
}
$("quizCards").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.start)start(b.dataset.start);if(b.dataset.new&&confirm("Начать заново? Незавершённая попытка будет удалена."))start(b.dataset.new,"new");if(b.dataset.errors){if(store.attempts[b.dataset.errors]&&!confirm("Заменить незавершённую попытку повтором ошибок?"))return;start(b.dataset.errors,"errors")}};
$("quizSearch")?.addEventListener("input",catalog);
catalog();if(QUESTIONS[location.hash.slice(1)])start(location.hash.slice(1));
