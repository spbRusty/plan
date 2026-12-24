const KEY="plan-data-v1";
const seed=[
{id:1,title:"Разобраться с Ростелекомом и подготовить заявление в прокуратуру",priority:"high",status:"todo",details:"Разобраться с начислением за кабельное ТВ, собрать подтверждения и подготовить обращение.",subtasks:[{id:101,title:"Собрать документы и подать заявление в прокуратуру",done:false}]},
{id:3,title:"Проверить остаток денег и финансовый горизонт до февраля",priority:"high",status:"todo"},
{id:20,title:"Подготовить запасной план на случай отсутствия дохода и возможного банкротства",priority:"high",status:"todo"},
{id:21,title:"Найти медицинскую карту и собрать ограничения для комплекса ОФК",priority:"medium",status:"todo"},
{id:4,title:"Проверить алгоритмическую стратегию: комиссии, просадка, устойчивость",priority:"high",status:"todo"},
{id:5,title:"Разобраться с реальным выводом средств и доступными способами",priority:"high",status:"todo"},
{id:6,title:"Изучить основы скальпинга и риск-менеджмента",priority:"medium",status:"todo"},
{id:7,title:"Сделать табуретку",priority:"medium",status:"todo"},
{id:8,title:"Собрать кровать",priority:"high",status:"todo"},
{id:9,title:"Перебрать монеты и организовать хранение",priority:"medium",status:"todo"},
{id:10,title:"Вымыть квартиру и постирать",priority:"medium",status:"todo"},
{id:11,title:"Подготовить безопасное место для кота",priority:"medium",status:"todo"},
{id:12,title:"Восстановить схему игровых ролей и подход к геймдеву",priority:"medium",status:"todo"},
{id:13,title:"Изучить основы геймдизайна и игровой цикл",priority:"medium",status:"todo"},
{id:14,title:"Выбрать одну игру и определить минимальный прототип",priority:"medium",status:"todo"},
{id:15,title:"Подтянуть математику для игр и алгоритмов",priority:"medium",status:"todo"},
{id:16,title:"Составить безопасный ежедневный комплекс ОФК",priority:"high",status:"todo"},
{id:17,title:"Найти YouTube-референс с плавными силовыми и координационными упражнениями",priority:"low",status:"todo"},
{id:18,title:"Организовать ежедневный учёт питания",priority:"medium",status:"todo"},
{id:19,title:"Подготовить обложку и загрузить Hi-Fi / постпанк альбом на YouTube с таймкодами",priority:"low",status:"todo"}
];
const ideaSeed=["Альбом для Яндекс Музыки: такси / шаверма","Книга по философии","Эротические рассказы и аудиочтение","Голосовые проекты для взрослых","Новые сайты и игровые идеи"];
let data;try{data=JSON.parse(localStorage.getItem(KEY))||{tasks:seed,ideas:ideaSeed,checks:{}}}catch(e){data={tasks:seed,ideas:ideaSeed,checks:{}}}
if(!Array.isArray(data.tasks))data.tasks=seed;if(!Array.isArray(data.ideas))data.ideas=ideaSeed;if(!data.checks)data.checks={};
const normalize=(x)=>{if(!Array.isArray(x.subtasks))x.subtasks=[];if(typeof x.details!=="string")x.details="";x.subtasks=x.subtasks.map(s=>typeof s==="string"?{id:Date.now()+Math.random(),title:s,done:false}:({...s,id:s.id||Date.now()+Math.random(),title:s.title||"",done:!!s.done,details:s.details||"",subtasks:Array.isArray(s.subtasks)?s.subtasks:[]}));return x};
data.tasks=data.tasks.map(normalize);
data.ideas=data.ideas.map((x,i)=>normalize(typeof x==="string"?{id:Date.now()+i,title:x,details:"",subtasks:[]}:x));
/* Сохраняем совместимость и объединяем старую отдельную задачу Ростелекома, если она осталась в локальном хранилище. */
const parent=data.tasks.find(t=>t.title&&t.title.startsWith("Разобраться с Ростелекомом"));
const ci=data.tasks.findIndex(t=>t.title&&t.title.startsWith("Собрать документы и подать заявление"));
if(parent&&ci>=0){const child=data.tasks.splice(ci,1)[0];if(!parent.subtasks.some(s=>s.title===child.title))parent.subtasks.push({id:child.id,title:child.title,done:child.status==="done",details:child.details||"",subtasks:child.subtasks||[]})}
let tab="today",dragged=null;
const $=s=>document.querySelector(s),save=()=>localStorage.setItem(KEY,JSON.stringify(data));
const esc=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const dateKey=()=>{let d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
function allCount(){let n=0;function walk(a){a.forEach(x=>{n++;walk(x.subtasks||[])})}walk(data.tasks);return n}
function doneCount(){let n=0;function walk(a){a.forEach(x=>{if(x.done||x.status==="done")n++;walk(x.subtasks||[])})}walk(data.tasks);return n}
function stats(){let n=allCount(),d=doneCount(),p=n?Math.round(d/n*100):0;$("#done-count").textContent=d;$("#overall-progress").style.width=p+"%";$("#progress-label").textContent=p+"%"}
function subHTML(s,parentId,kind){return '<div class="subtask '+(s.done?"done":"")+'" data-subitem="'+s.id+'"><input type="checkbox" data-subcheck="'+kind+':'+parentId+':'+s.id+'" '+(s.done?"checked":"")+'><input class="subtask-edit" data-subedit="'+kind+':'+parentId+':'+s.id+'" value="'+esc(s.title)+'" aria-label="Название подзадачи"><button class="delete" data-subdelete="'+kind+':'+parentId+':'+s.id+'" title="Удалить">×</button></div>'}
function cardHTML(t,kind){let n=t.subtasks.length,d=t.subtasks.filter(s=>s.done).length;let today=kind==="task"&&t.todayDate===dateKey();return '<article class="task priority-'+(t.priority||"medium")+'" draggable="true" data-card="'+kind+':'+t.id+'"><div class="task-row"><label class="task-check"><input type="checkbox" data-check="'+kind+':'+t.id+'" '+((t.done||t.status==="done")?"checked":"")+'></label><div class="task-main"><button class="task-title" data-expand="'+kind+':'+t.id+'">'+esc(t.title)+'</button>'+(n?'<div class="task-count">'+d+' из '+n+' подзадач</div>':'')+'</div>'+(kind==="task"?'<button class="today-toggle '+(today?"selected":"")+'" data-today="'+t.id+'" title="'+(today?"Убрать из Сегодня":"Добавить в Сегодня")+'">'+(today?"Сегодня ✓":"На сегодня +")+'</button>':'')+'<button class="priority-control" data-priority="'+kind+':'+t.id+'" title="Изменить приоритет"></button><button class="delete" data-delete="'+kind+':'+t.id+'" title="Удалить">×</button></div><div class="task-details" id="details-'+kind+'-'+t.id+'" hidden><input class="title-edit" data-title="'+kind+':'+t.id+'" value="'+esc(t.title)+'" aria-label="Название карточки"><textarea class="detail-input" data-details="'+kind+':'+t.id+'" placeholder="Описание и заметки…">'+esc(t.details)+'</textarea><div class="subtask-list">'+t.subtasks.map(s=>subHTML(s,t.id,kind)).join("")+'</div><form class="subtask-form" data-subform="'+kind+':'+t.id+'"><input name="title" maxlength="180" placeholder="Добавить подзадачу…" required><button type="submit">＋</button></form></div></article>'}
function group(title,tasks,kind){return '<section class="group"><h3 class="group-title">'+title+'</h3><div class="task-list" data-dropzone="'+kind+'">'+(tasks.length?tasks.map(t=>cardHTML(t,kind)).join(""):'<div class="empty">Пока пусто. Добавь сюда карточку или перетащи её из другого списка.</div>')+'</div></section>'}
function addForm(kind){return '<form class="add-row" id="add-'+kind+'"><input name="title" maxlength="180" placeholder="'+(kind==="task"?"Новая задача…":"Новая идея…")+'" required>'+(kind==="task"?'<select name="priority"><option value="medium">Обычный</option><option value="high">Важный</option><option value="low">Низкий</option></select>':'')+'<button class="primary">Добавить</button></form>'}
function render(){stats();document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));let v=$("#view");
if(tab==="today"){let today=data.tasks.filter(t=>t.todayDate===dateKey()&&t.status!=="done").sort((a,b)=>({high:0,medium:1,low:2}[a.priority]??1)-({high:0,medium:1,low:2}[b.priority]??1));v.innerHTML='<div class="section-head"><h2>Сегодня</h2></div>'+group("На сегодня",today,"task")+addForm("task")}
else if(tab==="all"){v.innerHTML='<div class="section-head"><h2>Все дела</h2></div>'+group("В работе",data.tasks.filter(t=>t.status!=="done"),"task")+group("Завершено",data.tasks.filter(t=>t.status==="done"),"task")+addForm("task")}
else if(tab==="routine"){let routines=["ОФК / лечебная физкультура по согласованному комплексу","Записать всё съеденное за день","Проверить расходы и остаток денег","Один завершённый практический шаг"];v.innerHTML='<div class="section-head"><h2>Каждый день</h2></div><div class="note">Физическую нагрузку подбирать с учётом текущего состояния.</div><div class="routine-grid">'+routines.map((s,i)=>'<label class="routine"><input type="checkbox" data-routine="'+i+'" '+(data.checks[dateKey()+":"+i]?"checked":"")+'>'+s+'</label>').join("")+'</div>'}
else{v.innerHTML='<div class="section-head"><h2>Идеи на потом</h2></div>'+group("Идеи",data.ideas,"idea")+addForm("idea")}
bind()}
function findCard(kind,id){return (kind==="task"?data.tasks:data.ideas).find(x=>String(x.id)===String(id))}
function removeCard(kind,id){let arr=kind==="task"?data.tasks:data.ideas;let i=arr.findIndex(x=>String(x.id)===String(id));if(i>=0)arr.splice(i,1)}
function findSub(arr,id){for(const s of arr){if(String(s.id)===String(id))return s;let x=findSub(s.subtasks||[],id);if(x)return x}return null}
function bind(){
document.querySelectorAll("[data-check]").forEach(x=>x.onchange=()=>{let [kind,id]=x.dataset.check.split(":");let t=findCard(kind,id);if(t){if(kind==="task")t.status=x.checked?"done":"todo";else t.done=x.checked}save();render()});
document.querySelectorAll("[data-subcheck]").forEach(x=>x.onchange=()=>{let [kind,pid,sid]=x.dataset.subcheck.split(":");let p=findCard(kind,pid),s=p&&findSub(p.subtasks,sid);if(s)s.done=x.checked;save();render();$("#details-"+kind+"-"+pid)?.removeAttribute("hidden")});
document.querySelectorAll("[data-delete]").forEach(x=>x.onclick=()=>{let [kind,id]=x.dataset.delete.split(":");removeCard(kind,id);save();render()});
document.querySelectorAll("[data-subdelete]").forEach(x=>x.onclick=()=>{let [kind,pid,sid]=x.dataset.subdelete.split(":");let p=findCard(kind,pid);if(p)p.subtasks=p.subtasks.filter(s=>String(s.id)!==sid);save();render();$("#details-"+kind+"-"+pid)?.removeAttribute("hidden")});
document.querySelectorAll("[data-expand]").forEach(x=>x.onclick=()=>{let [kind,id]=x.dataset.expand.split(":");let el=$("#details-"+kind+"-"+id);el.hidden=!el.hidden});
document.querySelectorAll("[data-priority]").forEach(x=>x.onclick=()=>{let [kind,id]=x.dataset.priority.split(":");let t=findCard(kind,id),order=["medium","high","low"];t.priority=order[(order.indexOf(t.priority)+1)%order.length];save();render()});
document.querySelectorAll("[data-title]").forEach(x=>x.onchange=()=>{let [kind,id]=x.dataset.title.split(":");let t=findCard(kind,id);if(t){t.title=x.value.trim()||t.title;save();render();$("#details-"+kind+"-"+id)?.removeAttribute("hidden")}});
document.querySelectorAll("[data-details]").forEach(x=>x.onchange=()=>{let [kind,id]=x.dataset.details.split(":");let t=findCard(kind,id);if(t){t.details=x.value;save()}});
document.querySelectorAll("[data-subedit]").forEach(x=>x.onchange=()=>{let [kind,pid,sid]=x.dataset.subedit.split(":");let p=findCard(kind,pid),s=p&&findSub(p.subtasks,sid);if(s){s.title=x.value.trim()||s.title;save();render();$("#details-"+kind+"-"+pid)?.removeAttribute("hidden")}});
document.querySelectorAll("[data-subform]").forEach(f=>f.onsubmit=e=>{e.preventDefault();let [kind,id]=f.dataset.subform.split(":");let t=findCard(kind,id),title=f.elements.title.value.trim();if(t&&title){t.subtasks.push({id:Date.now(),title,done:false,details:"",subtasks:[]});save();render();$("#details-"+kind+"-"+id)?.removeAttribute("hidden")}});
document.querySelectorAll("[data-today]").forEach(x=>x.onclick=()=>{let t=findCard("task",x.dataset.today);if(t){t.todayDate=t.todayDate===dateKey()?"":dateKey();save();render()}});
document.querySelectorAll("[data-routine]").forEach(x=>x.onchange=()=>{data.checks[dateKey()+":"+x.dataset.routine]=x.checked;save()});
for(const kind of ["task","idea"]){let f=$("#add-"+kind);if(f)f.onsubmit=e=>{e.preventDefault();let title=f.elements.title.value.trim();if(title){let obj={id:Date.now(),title,details:"",subtasks:[],priority:kind==="task"?f.elements.priority.value:"medium"};if(kind==="task"){obj.status="todo";if(tab==="today")obj.todayDate=dateKey();data.tasks.push(obj)}else data.ideas.push(obj);save();render()}}}
document.querySelectorAll("[data-card]").forEach(el=>{el.ondragstart=e=>{dragged=el.dataset.card;e.dataTransfer.setData("text/plain",dragged);e.dataTransfer.effectAllowed="move";el.classList.add("dragging")};el.ondragend=()=>{dragged=null;document.querySelectorAll(".drop-target").forEach(x=>x.classList.remove("drop-target"));el.classList.remove("dragging")};el.ondragover=e=>{if(dragged&&dragged!==el.dataset.card){e.preventDefault();el.classList.add("drop-target")}};el.ondragleave=()=>el.classList.remove("drop-target");el.ondrop=e=>{e.preventDefault();el.classList.remove("drop-target");let source=e.dataTransfer.getData("text/plain")||dragged,target=el.dataset.card;if(!source||source===target)return;let [sk,sid]=source.split(":"),[tk,tid]=target.split(":");if(sk!==tk)return;let child=findCard(sk,sid),parent=findCard(tk,tid);if(!child||!parent)return;let arr=sk==="task"?data.tasks:data.ideas;if(child===parent)return;arr.splice(arr.indexOf(child),1);parent.subtasks.push({id:child.id,title:child.title,done:child.done||child.status==="done",details:child.details||"",subtasks:child.subtasks||[]});if(sk==="task"&&child.todayDate&&parent.todayDate!==dateKey())parent.todayDate=child.todayDate;save();render();$("#details-"+tk+"-"+tid)?.removeAttribute("hidden")}})}
}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()});
$("#theme").onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("plan-theme",document.body.classList.contains("dark")?"dark":"light")};
if(localStorage.getItem("plan-theme")==="dark")document.body.classList.add("dark");
$("#export").onclick=()=>{let blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="plan-backup.json";a.click();URL.revokeObjectURL(a.href)};
$("#today").textContent=new Intl.DateTimeFormat("ru-RU",{day:"numeric",month:"long",weekday:"short"}).format(new Date());
PLAN_READY.then(ok=>{if(ok){$("#app").hidden=false;render()}});
