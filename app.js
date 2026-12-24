const KEY="plan-data-v1";
const seed=[
{id:1,title:"Разобраться с Ростелекомом и подготовить заявление в прокуратуру",priority:"high",status:"active",details:"Разобраться с начислением за кабельное ТВ, собрать подтверждения и подготовить обращение.",subtasks:[{id:101,title:"Собрать документы и подать заявление в прокуратуру",done:false}]},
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
const ideas=["Альбом для Яндекс Музыки: такси / шаверма","Книга по философии","Эротические рассказы и аудиочтение","Голосовые проекты для взрослых","Новые сайты и игровые идеи"];
let data;try{data=JSON.parse(localStorage.getItem(KEY))||{tasks:seed,ideas,checks:{}}}catch(e){data={tasks:seed,ideas,checks:{}}}
if(!data.tasks)data.tasks=seed;if(!data.ideas)data.ideas=ideas;if(!data.checks)data.checks={};
data.tasks.forEach(t=>{if(!Array.isArray(t.subtasks))t.subtasks=[];if(!t.details)t.details="";});
/* Объединяем ранее отдельную запись о заявлении с задачей Ростелекома. */
const parent=data.tasks.find(t=>t.title&&t.title.startsWith("Разобраться с Ростелекомом"));
const childIndex=data.tasks.findIndex(t=>t.title&&t.title.startsWith("Собрать документы и подать заявление"));
if(parent&&childIndex>=0){const child=data.tasks.splice(childIndex,1)[0];if(!parent.subtasks.some(s=>s.title===child.title))parent.subtasks.push({id:child.id,title:child.title,done:child.status==="done"});}
let tab="today";
const $=s=>document.querySelector(s),save=()=>localStorage.setItem(KEY,JSON.stringify(data));
const esc=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const dateKey=()=>{let d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
function progress(){let all=0,done=0;data.tasks.forEach(t=>{all++;if(t.status==="done")done++;(t.subtasks||[]).forEach(s=>{all++;if(s.done)done++})});return {all,done,pct:all?Math.round(done/all*100):0}}
function stats(){const p=progress();$("#done-count").textContent=p.done;$("#overall-progress").style.width=p.pct+"%";$("#progress-label").textContent=p.pct+"% выполнено"}
function subHTML(t,s){return '<label class="subtask '+(s.done?"done":"")+'"><input type="checkbox" data-subcheck="'+t.id+':'+s.id+'" '+(s.done?"checked":"")+'><span>'+esc(s.title)+'</span><button class="delete" data-subdelete="'+t.id+':'+s.id+'" title="Удалить">×</button></label>'}
function taskHTML(t){let count=(t.subtasks||[]).length,done=(t.subtasks||[]).filter(s=>s.done).length;return '<article class="task priority-'+(t.priority||"medium")+' '+(t.status==="done"?"done":"")+'" data-task="'+t.id+'"><div class="task-row"><label class="task-check"><input type="checkbox" data-check="'+t.id+'" '+(t.status==="done"?"checked":"")+'><span class="checkmark"></span></label><div class="task-main"><button class="task-title" data-expand="'+t.id+'">'+esc(t.title)+'</button>'+(count?'<div class="task-count">'+done+' из '+count+' подзадач</div>':'')+'</div><button class="priority-control" data-priority="'+t.id+'" title="Изменить приоритет" aria-label="Изменить приоритет"></button><button class="delete" data-delete="'+t.id+'" title="Удалить">×</button></div><div class="task-details" id="details-'+t.id+'" hidden>'+(t.details?'<p class="detail-text">'+esc(t.details)+'</p>':'')+'<textarea class="detail-input" data-details="'+t.id+'" placeholder="Добавить описание или заметки…">'+esc(t.details||"")+'</textarea><div class="subtask-list">'+(t.subtasks||[]).map(s=>subHTML(t,s)).join("")+'</div><form class="subtask-form" data-subform="'+t.id+'"><input name="title" maxlength="180" placeholder="Добавить подзадачу…" required><button type="submit">＋</button></form></div></article>'}
function group(title,tasks){return '<section class="group"><h3 class="group-title">'+title+'</h3><div class="task-list">'+(tasks.length?tasks.map(taskHTML).join(""):'<div class="empty">Нет задач</div>')+'</div></section>'}
function addForm(){return '<form class="add-row" id="add-form"><input id="new-task" maxlength="180" placeholder="Новая задача…" required><select id="new-priority" aria-label="Приоритет"><option value="medium">Обычный</option><option value="high">Важный</option><option value="low">Низкий</option></select><button class="primary">Добавить</button></form>'}
function render(){stats();document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));let v=$("#view");
if(tab==="today"){let active=data.tasks.filter(t=>t.status!=="done"&&t.status!=="later").sort((a,b)=>({high:0,medium:1,low:2}[a.priority]??1)-({high:0,medium:1,low:2}[b.priority]??1));v.innerHTML='<div class="section-head"><h2>Сегодня</h2></div>'+group("Важное",active.filter(t=>t.priority==="high"))+group("Остальное",active.filter(t=>t.priority!=="high"))+addForm()}
else if(tab==="all"){v.innerHTML='<div class="section-head"><h2>Все задачи</h2></div>'+group("В работе",data.tasks.filter(t=>t.status!=="done"))+group("Завершено",data.tasks.filter(t=>t.status==="done"))+addForm()}
else if(tab==="projects"){v.innerHTML='<div class="section-head"><h2>Общий прогресс</h2></div><div class="progress-card"><div class="progress-large">'+progress().pct+'%</div><div class="muted">'+progress().done+' из '+progress().all+' пунктов выполнено</div><div class="progress"><i style="width:'+progress().pct+'%"></i></div></div>'+group("Все задачи",data.tasks.filter(t=>t.status!=="done"))}
else if(tab==="routine"){let routines=["ОФК / лечебная физкультура по согласованному комплексу","Записать всё съеденное за день","Проверить расходы и остаток денег","Один завершённый практический шаг"];v.innerHTML='<div class="section-head"><h2>Каждый день</h2></div><div class="note">Физическую нагрузку подбирать с учётом болезни Бехтерева и текущего состояния.</div><div class="routine-grid">'+routines.map((s,i)=>'<label class="routine"><input type="checkbox" data-routine="'+i+'" '+(data.checks[dateKey()+":"+i]?"checked":"")+'>'+s+'</label>').join("")+'</div>'}
else{v.innerHTML='<div class="section-head"><h2>Идеи на потом</h2></div>'+data.ideas.map((s,i)=>'<div class="idea"><span>'+esc(s)+'</span><button class="delete" data-idea="'+i+'">×</button></div>').join("")+'<form class="add-row" id="idea-form"><input id="new-idea" maxlength="180" placeholder="Записать новую идею…" required><button class="primary">Сохранить</button></form>'}
bind()}
function bind(){
document.querySelectorAll("[data-check]").forEach(x=>x.onchange=()=>{let t=data.tasks.find(t=>t.id==x.dataset.check);if(t)t.status=x.checked?"done":"todo";save();render()});
document.querySelectorAll("[data-subcheck]").forEach(x=>x.onchange=()=>{let [tid,sid]=x.dataset.subcheck.split(":");let t=data.tasks.find(t=>t.id==tid),s=t&&t.subtasks.find(s=>s.id==sid);if(s)s.done=x.checked;save();render();$("#details-"+tid)?.removeAttribute("hidden")});
document.querySelectorAll("[data-delete]").forEach(x=>x.onclick=()=>{data.tasks=data.tasks.filter(t=>t.id!=x.dataset.delete);save();render()});
document.querySelectorAll("[data-subdelete]").forEach(x=>x.onclick=()=>{let [tid,sid]=x.dataset.subdelete.split(":");let t=data.tasks.find(t=>t.id==tid);if(t)t.subtasks=t.subtasks.filter(s=>s.id!=sid);save();render();$("#details-"+tid)?.removeAttribute("hidden")});
document.querySelectorAll("[data-expand]").forEach(x=>x.onclick=()=>{let el=$("#details-"+x.dataset.expand);el.hidden=!el.hidden});
document.querySelectorAll("[data-priority]").forEach(x=>x.onclick=()=>{let t=data.tasks.find(t=>t.id==x.dataset.priority),order=["medium","high","low"];t.priority=order[(order.indexOf(t.priority)+1)%order.length];save();render()});
document.querySelectorAll("[data-details]").forEach(x=>{x.onchange=()=>{let t=data.tasks.find(t=>t.id==x.dataset.details);if(t){t.details=x.value;save()}}});
document.querySelectorAll("[data-subform]").forEach(f=>f.onsubmit=e=>{e.preventDefault();let t=data.tasks.find(t=>t.id==f.dataset.subform),title=f.elements.title.value.trim();if(t&&title){t.subtasks.push({id:Date.now(),title,done:false});save();render();$("#details-"+t.id)?.removeAttribute("hidden")}});
document.querySelectorAll("[data-routine]").forEach(x=>x.onchange=()=>{data.checks[dateKey()+":"+x.dataset.routine]=x.checked;save()});
document.querySelectorAll("[data-idea]").forEach(x=>x.onclick=()=>{data.ideas.splice(+x.dataset.idea,1);save();render()});
let f=$("#add-form");if(f)f.onsubmit=e=>{e.preventDefault();let title=$("#new-task").value.trim();if(title){data.tasks.push({id:Date.now(),title,priority:$("#new-priority").value,status:"todo",details:"",subtasks:[]});save();render()}};
let fi=$("#idea-form");if(fi)fi.onsubmit=e=>{e.preventDefault();let s=$("#new-idea").value.trim();if(s){data.ideas.push(s);save();render()}}
}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()});
$("#theme").onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("plan-theme",document.body.classList.contains("dark")?"dark":"light")};
if(localStorage.getItem("plan-theme")==="dark")document.body.classList.add("dark");
$("#export").onclick=()=>{let blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="plan-backup.json";a.click();URL.revokeObjectURL(a.href)};
$("#today").textContent=new Intl.DateTimeFormat("ru-RU",{day:"numeric",month:"long",weekday:"short"}).format(new Date());
PLAN_READY.then(ok=>{if(ok){$("#app").hidden=false;render()}});
