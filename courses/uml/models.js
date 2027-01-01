const services=['orders','login','tokens','profiles','payments','refunds','delivery','events','rooms','decisions','trips'];
const types=['Варианты использования','Последовательность','Деятельность','Состояния','Классы','Компоненты','Развёртывание','Объекты'];
const H=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function build(i,t,bad=false){
let [topic,actor,goal,verify,ext,obj,part,mult,start,ok,no,yes,fail,success,reject]=cases[i];
let p=['@startuml'],notes=['Открываем описание одной диаграммы.'],layers=[],g='',height=345,app=i===7?'Сервис событий':i===0?'Магазин':'Сервис';
const add=(s,w)=>{p.push(s);notes.push(w)},step=()=>{layers.push(g);g=''};
const text=(x,y,s,size=15)=>g+='<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="#15394c" text-anchor="middle" stroke="none">'+H(s)+'</text>';
const box=(x,y,w,s,r=9,hh=56)=>{g+='<rect x="'+(x-w/2)+'" y="'+(y-hh/2)+'" width="'+w+'" height="'+hh+'" rx="'+r+'" fill="#f3faf9"/>';text(x,y+5,s)};
const line=(pts,end='arrow',dash=false)=>g+='<polyline points="'+pts+'" fill="none" '+(end?'marker-end="url(#'+end+')"':'')+(dash?' stroke-dasharray="6 5"':'')+'/>';
const dot=(x,y,final=false)=>g+=(final?'<circle cx="'+x+'" cy="'+y+'" r="14" fill="white"/>':'')+'<circle cx="'+x+'" cy="'+y+'" r="8" fill="#15394c"/>';
if(t===0){
add('actor "'+actor+'" as U','Внешняя роль инициирует цель.');add('actor "'+ext+'" as P','Внешняя сторона участвует в обязательной проверке.');
for(let [x,v] of [[85,actor],[804,ext]]){g+='<circle cx="'+x+'" cy="120" r="13" fill="white"/>';line(x+',133 '+x+',175','');line((x-25)+',148 '+(x+25)+',148','');line((x-22)+',198 '+x+',175 '+(x+22)+',198','');text(x,223,v,14)}step();
add('rectangle "'+app+'" {','Задаём рассматриваемую границу.');box(445,165,510,'',0,300);text(445,43,app);for(let [y,v,id] of [[94,goal,'G'],[245,verify,'V']]){g+='<ellipse cx="445" cy="'+y+'" rx="155" ry="38" fill="white"/>';text(445,y+5,v);add('usecase "'+v+'" as '+id,'Овал описывает поведение внутри границы.')}add('}','Закрываем границу системы.');step();
line('110,148 290,94','');line('779,148 600,245','');line(bad?'445,207 445,132':'445,132 445,207','open',true);text(506,173,'«include»');
add('U -- G','Связываем роль с целью без указания порядка.');add('P -- V','Партнёр участвует в проверке.');add((bad?'V ..> G':'G ..> V')+' : <<include>>','Стрелка должна вести к необходимому фрагменту.');}
if(t===1){
let async=i===6||i===7,mid=i===7?'Kafka':app,ev=i===7?'Получить событие':verify;
height=585;let names=[actor,mid,ext],X=[115,445,775],ids=['U','S','P'];
names.forEach((v,j)=>{add('participant "'+v+'" as '+ids[j],'Объявляем участника обмена.');box(X[j],38,208,v);line(X[j]+',66 '+X[j]+',566','',true)});step();add('autonumber','Нумеруем обмены в порядке записи.');
let count=0;
function msg(a,b,y,v,kind='->'){add(ids[a]+' '+kind+' '+ids[b]+' : '+v,kind==='-->'?'Ответ на вызов.':kind==='->>'?'Асинхронная передача.':'Вызов операции.');line(X[a]+','+y+' '+X[b]+','+y,kind==='->>'?'open':'arrow',kind==='-->');text((X[a]+X[b])/2,y-9,++count+'. '+v,14)}
msg(0,1,103,goal,i===7?'->>':'->');
if(i===8){add('loop повтор с тем же ключом','Попытка повторяется при потере ответа.');box(449,174,830,'',0,120);text(159,133,'loop [повтор]',13)}
if(i===7)msg(2,1,163,'Запрос данных');else msg(1,2,163,ev);
if(i===8){msg(2,1,211,'Итог по ключу','-->');add('end','Закрываем повтор.')}
else if(async){if(i===6){msg(2,1,205,'Принято','-->');msg(1,0,241,'Номер','-->');msg(2,1,285,'Решение по номеру','->>')}else msg(1,2,230,'Запись','-->')}
else msg(2,1,229,'Решение','-->');
step();add('alt '+yes,'Первая ветвь при указанном результате.');g+='<rect x="28" y="312" width="835" height="242" fill="none"/>';line('28,337 68,337 79,328 79,312','');text(50,329,'alt',13);text(240,334,'['+yes+']');line('28,428 863,428','',true);text(240,453,'['+fail+']');
if(i===7){msg(2,1,407,'После эффекта: позиция','->>')}else msg(1,0,390,success,async?'->>':'-->');
step();add('else '+fail,'Альтернативный исход в этом примере.');if(i===7){msg(2,1,531,'После изоляции: позиция','->>')}else msg(1,0,510,reject,async?'->>':'-->');add('end','Закрываем блок альтернатив.');}
if(t===2){
dot(50,165);line('58,165 94,165');box(208,165,228,verify,22);add('start','У деятельности есть точка запуска.');add(':'+verify+';','Проверка даёт данные для выбора.');step();
line('322,165 362,165');line('362,165 390,137 418,165 390,193 362,165','');add('if (Результат?) then ('+yes+')','Охрана первого пути.');step();
for(let j of [0,1]){let y=j?268:62,guard=j?(bad?yes:fail):yes,v=j?reject:success;
if(j)add('else ('+guard+')','Второй путь должен покрывать отказ.');line('390,'+(j?193:137)+' 390,'+y+' 518,'+y);text(400,y-14,'['+guard+']',14);box(626,y,216,v,20);add(':'+v+';','Действие только своей ветви.');line('734,'+y+' 781,'+y+' 781,'+(j?191:139));step()}
line('755,165 781,139 807,165 781,191 755,165','');line('807,165 845,165');dot(860,165,true);add('endif','Сливаем альтернативы без синхронизации.');add('stop','Завершаем деятельность.');}
if(t===3){
dot(40,162);box(184,162,200,start);line('48,162 84,162');add('[*] --> '+start.replaceAll(' ','_'),'Начальное состояние экземпляра.');step();
for(let j of [0,1]){let y=j?265:65,v=j?no:ok,guard=j?fail:yes;box(690,y,245,v);if(bad&&j){text(393,y-14,'');}else{line('284,162 317,162 317,'+y+' 567,'+y);text(440,y-13,guard);add(start.replaceAll(' ','_')+' --> '+v.replaceAll(' ','_')+' : '+guard,'Событие меняет состояние одного объекта.')}step()}
if(bad)add('state '+no.replaceAll(' ','_'),'Вершина объявлена без достижимого входа.');}
if(t===4||t===7){
let snap=t===7;
for(let [j,v,id] of [[0,obj,'A'],[1,part,'B']]){
let x=j?686:192,label=snap?(j?'part7':'item42')+' : '+v:v;
add((snap?'object':'class')+' "'+label+'" as '+id+' {','Определяем '+(snap?'конкретный экземпляр':'тип сущности')+'.');
box(x,156,288,'',0,168);text(x,100,label,17);if(snap)line((x-90)+',105 '+(x+90)+',105','');line((x-144)+',117 '+(x+144)+',117','');
let fields=snap?['id = '+(j?7:42),j?'ownerId = 42':'state = '+start]:['+id : Integer',j?'+ownerId : Integer':'+state : String'];
fields.forEach((v,r)=>{text(x,149+r*34,v);add(v,'Задаём '+(snap?'значение':'свойство и тип')+'.')});add('}','Завершаем описание.');step()}
line('336,156 542,156','');if(!snap){text(350,143,'1');text(518,143,mult)}else text(443,140,'связь');add(snap?'A -- B':'A "1" -- "'+mult+'" B',snap?'Связываем два объекта.':'Кратность справа читаем для одного левого объекта.');}
if(t===5){
let names=[actor,app,ext];add('left to right direction','Подсказка для компоновки.');for(let j=0;j<3;j++){let x=136+306*j;box(x,160,222,'',0,110);text(x,143,'«component»',13);text(x,175,names[j]);add('component "'+names[j]+'" as C'+j,'Обозначаем логическую часть.')}step();for(let j=0;j<2;j++){let x=247+306*j;line(x+',160 '+(x+84)+',160','open',true);text(x+42,91,j?verify:goal,13);add('C'+j+' ..> C'+(j+1)+' : '+(j?verify:goal),'Потребитель зависит от поставщика операции.');step()}}
if(t===6){
for(let j=0;j<2;j++){let x=20+510*j,v=j?'Сервер '+services[i]:'Устройство',a=j?'runtime':'Браузер',b=services[i]+(j?'.jar':'.js');
line(x+',62 '+(x+20)+',42 '+(x+345)+',42 '+(x+345)+',275 '+(x+325)+',295','');line((x+325)+',62 '+(x+345)+',42','');box(x+162.5,178.5,325,'',0,233);text(x+162,90,v);box(x+162,184,275,'',0,155);text(x+162,130,'«executionEnvironment»');text(x+162,154,a);box(x+162,207,206,'',0,75);text(x+162,196,'«artifact»');text(x+162,222,b);
add('node "'+v+'" as N'+j+' {','Узел размещения.');add('node "'+a+'" <<executionEnvironment>> {','Вложенная среда.');add('artifact "'+b+'"','Конкретная единица поставки.');add('}','Закрываем среду.');add('}','Закрываем узел.');step()}
line('365,167 530,167','');text(448,150,'HTTPS');add('N0 -- N1 : HTTPS','Соединяем узлы каналом.')}
step();add('@enduml','Заканчиваем исходный файл.');
return {p,notes,layers:layers.filter(Boolean),height}}
function svg(d,limit=99){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 890 '+d.height+'" font-family="Arial,sans-serif"><defs><marker id="arrow" orient="auto" markerWidth="8" markerHeight="8" refX="7" refY="4"><path d="M0 0L7 4L0 8Z" fill="#15394c"/></marker><marker id="open" orient="auto" markerWidth="9" markerHeight="10" refX="8" refY="5"><path d="M0 1L8 5L0 9" fill="none" stroke="#15394c"/></marker></defs><rect width="100%" height="100%" fill="white"/><g stroke="#15394c" stroke-width="1.7">'+d.layers.slice(0,limit).join('')+'</g></svg>'}

