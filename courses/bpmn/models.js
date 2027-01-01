const kinds=['X','A','O','E'],names={X:'Исключающий',A:'Параллельный',O:'Включающий',E:'Событийный'}, tags={X:'exclusiveGateway',A:'parallelGateway',O:'inclusiveGateway',E:'eventBasedGateway'};
const models=DATA.cases.map((c,i)=>['EXAEXOAE X O A E'.replaceAll(' ','')[i],...c.slice(3,6)]).concat(DATA.graphs);
const escapeText=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const issues=[
['Взаимоисключающие пути ждут друг друга','X','A','После выбора одной ветви второй вход недостижим. Замени объединение на XOR.'],
['Итог выполняется дважды','A','X','Каждый пришедший токен независимо проходит XOR. Для двух обязательных работ нужен AND на слиянии.'],
['Одиночный выбор блокирует итог','O','A','Если выбрано только А, Б не придёт. В этой парной модели используй OR на слиянии.'],
['Победитель гонки остаётся ждать проигравшего','E','A','Оставшаяся подписка прекращается. Один путь должен проходить без ожидания второго.'],
['Обязательный шаг можно пропустить','X','X','По условию нужны обе работы. Переведи разделение и слияние в AND.']];
function shape(t,x,y,w=42,h=42,label=''){
let line=(d,fill='none')=>'<path d="'+d+'" fill="'+fill+'"/>', circle=(r,b=2)=>'<circle r="'+r+'" stroke-width="'+b+'"/>',icon={X:line('M-7 -8L7 8M7 -8L-7 8'),A:line('M-10 0H10M0 -10V10'),O:circle(10),E:circle(13)+circle(11,1)+line('M0 -8L8 -2L5 6H-5L-8 -2Z'),C:line('M0 -11V11M-11 0H11M-8 -8L8 8M8 -8L-8 8')};
let s=icon[t]?line('M0 -21L21 0L0 21L-21 0Z','white')+icon[t]:t==='task'?'<rect x="-'+w/2+'" y="-'+h/2+'" width="'+w+'" height="'+h+'" rx="10"/>':circle(16,t==='end'?4:2)+(['msg','timer'].includes(t)?circle(13,1):'')+(t==='msg'?line('M-9 -6H9V6H-9ZM-9 -6L0 1L9 -6'):t==='timer'?circle(10,1)+line('M0 -8V0L6 3'):'');
let rows=[''];for(let word of label.split(' ')){if((rows.at(-1)+word).length>17)rows.push('');rows[rows.length-1]+=word+' '}
return '<g transform="translate('+x+' '+y+')" stroke="#153c4d" stroke-width="2" fill="white">'+s+rows.map((r,j)=>'<text stroke="none" fill="#163746" text-anchor="middle" font-size="13" y="'+(5+(j-(rows.length-1)/2)*16)+'">'+escapeText(r.trim())+'</text>').join('')+'</g>'}
function diagram(i,error=-1,labels=[],phase=10,active=[]){
let [k,p,a,b]=models[i],e=issues[error],split=e?e[1]:k,join=e?e[2]:k==='E'?'X':k,wait=split==='E';
let nodes=[['s','start',28,150],['p','task',140,150,152,62,labels[0]||p],['g',split,262,150],...(wait?[['m','msg',324,58],['t','timer',324,242]]:[]),['a','task',458,58,170,70,labels[1]||a],['b','task',458,242,170,70,labels[2]||b],['j',join,607,150],['z','task',735,150,156,62,labels[3]||'Записать итог'],['f','end',858,150]];
let flows=[['s','p','44,150 64,150'],['p','g','216,150 241,150'],['g',wait?'m':'a','262,129 262,58 '+(wait?308:373)+',58'],['g',wait?'t':'b','262,171 262,242 '+(wait?308:373)+',242'],...(wait?[['m','a','340,58 373,58'],['t','b','340,242 373,242']]:[]),['a','j','543,58 607,58 607,129'],['b','j','543,242 607,242 607,171'],['j','z','628,150 657,150'],['z','f','813,150 842,150']];
let visible=id=>phase>=({s:0,p:1,g:2,m:3,t:3,a:3,b:3,j:4,z:5,f:5}[id]);
let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 890 300" font-family="Arial,sans-serif"><defs><marker id="tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#153c4d"/></marker></defs><rect width="890" height="300" fill="white"/>'+flows.filter(([u,v])=>visible(v)).map(([u,v,r])=>'<polyline points="'+r+'" fill="none" stroke="#153c4d" stroke-width="1.7" marker-end="url(#tip)"/>').join('')+nodes.filter(n=>visible(n[0])).map(([id,...args])=>shape(...args)).join('')+(phase>=3?'<g fill="#03675f" font-size="13"><text x="272" y="33">'+(wait?'Ответ':'А')+'</text><text x="272" y="274">'+(wait?'Срок 1 ч':'Б')+'</text></g>':'')+active.map((id,j)=>{let n=nodes.find(x=>x[0]===id);return '<circle cx="'+(n[2]+(j?10:-10))+'" cy="'+(n[3]-27)+'" r="9" stroke="#fff" stroke-width="2" fill="#e05219"/>'}).join('')+'</svg>';
let elements='',di='';
for(let [id,type,x,y,w,h,title] of nodes){
let tag=tags[type]||({start:'startEvent',end:'endEvent',task:'task',msg:'intermediateCatchEvent',timer:'intermediateCatchEvent'})[type];w=w||(tags[type]?42:32);h=h||w;
elements+='<'+tag+' id="'+id+'"'+(title?' name="'+escapeText(title)+'"':'')+'>'+flows.map(([u,v],j)=>v===id?'<incoming>F'+j+'</incoming>':'').join('')+flows.map(([u,v],j)=>u===id?'<outgoing>F'+j+'</outgoing>':'').join('')+(type==='msg'?'<messageEventDefinition messageRef="response"/>':type==='timer'?'<timerEventDefinition><timeDuration xsi:type="tFormalExpression">PT1H</timeDuration></timerEventDefinition>':'')+'</'+tag+'>';
di+='<d:BPMNShape id="D_'+id+'" bpmnElement="'+id+'"><dc:Bounds x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'"/></d:BPMNShape>'}
flows.forEach(([u,v,r],j)=>{let cond=u==='g'&&['X','O'].includes(split);
elements+='<sequenceFlow id="F'+j+'" sourceRef="'+u+'" targetRef="'+v+'">'+(cond?'<conditionExpression xsi:type="tFormalExpression">'+(v==='a'?'A':split==='X'?'not(A)':'B')+'</conditionExpression>':'')+'</sequenceFlow>';
di+='<d:BPMNEdge id="D_F'+j+'" bpmnElement="F'+j+'">'+r.split(' ').map(pt=>{let [x,y]=pt.split(',');return '<di:waypoint x="'+x+'" y="'+y+'"/>'}).join('')+'</d:BPMNEdge>'});
let xml='<?xml version="1.0" encoding="UTF-8"?><definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:d="http://www.omg.org/spec/BPMN/20100524/DI" xmlns:dc="http://www.omg.org/spec/DD/20100524/DC" xmlns:di="http://www.omg.org/spec/DD/20100524/DI" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" targetNamespace="urn:sa:training"><message id="response" name="Ответ"/><process id="Process" isExecutable="false">'+elements+'</process><d:BPMNDiagram id="diagram"><d:BPMNPlane id="plane" bpmnElement="Process">'+di+'</d:BPMNPlane></d:BPMNDiagram></definitions>';
return {svg,xml,split,join}}

const bugs=Array.from({length:25},(_,i)=>({id:12+Math.floor(i/5)*8+[0,1,2,3,5][i%5],err:i%5}));
const bank=[];
DATA.tests.forEach((g,i)=>g.slice(4).forEach((q,j)=>{let key=+q.slice(-1)-1;
bank.push({q:q.slice(0,-1),theory:j<2,opts:g.slice(0,4).map((a,n)=>{let [name,why]=a.split('=');return [name,n===key,'«'+name+'» — '+why+(n===key?'. Это соответствует условию.':'. Здесь требуется другое свойство — '+g[key].split('=')[1]+'.')]})})}));
const counts=['Ни одного','Один','Два','Три'];
function countQuestion(model,err,q,num,why,theory=false){
bank.push({model,err,q,theory,opts:counts.map((s,i)=>[s,i===num,(i===num?'Верно. ':['Нулевой результат означал бы, что продолжение не достигнуто. ','Один запуск требует ровно одного прохода к итогу. ','Два запуска требуют двух независимых проходов к итогу. ','Для трёх запусков нужны три прохода к итогу. '][i])+why])})}
bugs.forEach(({id,err})=>{
let [title,split,join,why]=issues[err];
countQuestion(id,err,'Ревью «'+models[id][1]+'». '+['Выбран путь А.','Завершились обе проверки.','Истинно только А.','Первым пришёл ответ.','По модели выбрано только Б, хотя бизнес требует обе работы.'][err]+' Сколько запусков «Записать итог» даёт схема за один экземпляр?', [0,2,0,0,1][err],why)
});
for(let i=0;i<35;i++){
let id=25+i,[k,p,a,b]=models[id],key=kinds.indexOf(k);
if(i<24)bank.push({model:id,q:'«'+p+'». Какова семантика первого ромба на рисунке?',theory:true,opts:['Один исход по данным','Все выходы одновременно активируются','Все подходящие выходы по данным','Ожидание победителя гонки событий'].map((v,n)=>[v,n===key,'Это правило для шлюза «'+names[kinds[n]]+'». На рисунке '+['крест, выбор ровно одного пути','плюс, нужны обе работы','окружность, допускается одна или обе работы','пятиугольник в окружностях, конкурируют ответ и срок'][key]+'.'])});
else countQuestion(id,-1,'«'+p+'». '+['Выбрано Б.','Обе работы завершились.','Выбраны А и Б, завершена только А.','Таймер уже победил, нижняя задача завершена.'][key]+' Сколько запусков записи итога уже произошло, если все активированные работы, кроме явно незавершённых, выполнены?',[1,1,0,1][key],['Альтернативный вход не ждут.','AND потребляет по одному с каждого входа и выпускает один токен.','Парный OR ждёт ещё активную Б.','После победы таймера ожидание ответа снято.'][key])}

