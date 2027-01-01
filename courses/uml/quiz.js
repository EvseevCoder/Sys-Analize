function mix(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function begin(ids){state.runs[n]={ids,answers:[],at:0,order:ids.map(()=>mix([0,1,2,3]))};save();quiz()}
function quiz(){
run=state.runs[n];let previous=state.results[n];
if(!run){if(previous){root.innerHTML='<article><h1>Результат · '+previous.correct+' / '+previous.total+'</h1><p>'+ (previous.bad.length?'Ошибок: '+previous.bad.length:'Все ответы верны.')+'</p><div class="row">'+(previous.bad.length?btn('Повторить ошибки','begin(state.results[n].bad)'):'')+btn('Новая попытка','restart()')+link('tests',0,'Каталог')+'</div></article>';return}restart();return}
let j=run.at,b=bank[run.ids[j]],ans=run.answers[j];
root.innerHTML='<article><small>'+(titles[n]||'Экзамен')+' · '+(j+1)+' / '+run.ids.length+'</small><progress max="'+run.ids.length+'" value="'+j+'"></progress><h2>'+h(b.q)+'</h2>'+(b.d?figure(svg(build(...b.d))):'')+run.order[j].map(i=>{let [label,correct,why]=b.opts[i];return ans===undefined?'<button class="choice" onclick="answer('+i+')">'+h(label)+'</button>':'<div class="'+(correct?'good':'bad')+'"><b>'+(ans===i?'Твой ответ · ':'')+(correct?'Верно · ':'')+h(label)+'</b><br>'+h(why)+'</div>'}).join('')+'<div class="row">'+(ans!==undefined?btn(j+1===run.ids.length?'Итог':'Дальше','next()'):'')+link('tests',0,'Сохранить и выйти')+'</div></article>'}
function restart(){begin(n===14?mix(bank.map((_,i)=>i)).slice(0,30):idsFor(n))}
function answer(i){run.answers[run.at]=i;save();quiz()}
function next(){if(++run.at===run.ids.length){let bad=run.ids.filter((id,j)=>!bank[id].opts[run.answers[j]][1]);state.results[n]={correct:run.ids.length-bad.length,total:run.ids.length,bad};delete state.runs[n]}save();quiz();scrollTo(0,0)}
