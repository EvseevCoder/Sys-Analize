const ORDER=["role","requirements","discovery","modeling","domain","data","sql","sql-advanced","rest","contracts","integration","messaging","enterprise","architecture","design","security","release","migration","artifacts","portfolio"];
window.TOPICS.sort((a,b)=>ORDER.indexOf(a.id)-ORDER.indexOf(b.id));
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
let volatile={};
function read(key,def){try{let v=localStorage.getItem("sa26."+key);return v===null?def:JSON.parse(v)}catch(e){return volatile[key]??def}}
function write(key,value){volatile[key]=value;try{localStorage.setItem("sa26."+key,JSON.stringify(value));return true}catch(e){if($("storageNotice"))$("storageNotice").textContent="Браузер блокирует локальное сохранение. Попытка доступна до закрытия страницы; разрешите локальное хранилище.";return false}}
function download(name,data,type="application/json"){const b=new Blob([data],{type});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function shuffle(items){const a=[...items];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function detail(title,body){return '<details><summary>'+esc(title)+'</summary>'+body+'</details>'}
function checkStorage(){try{localStorage.setItem("sa26.probe","1");localStorage.removeItem("sa26.probe")}catch(e){if($("storageNotice"))$("storageNotice").textContent="Локальное хранилище недоступно; прогресс может не сохраняться."}}
checkStorage();
