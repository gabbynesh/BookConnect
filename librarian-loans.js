"use strict";
/* Staff loan workflow. Authorization and timestamps are enforced in the SQL RPCs. */
(() => {
  const panel = document.getElementById("loanPanel");
  const by = id => document.getElementById(id);
  const words = {
    bg: {title:"Заемане и връщане",help:"Предай резервирана книга, определи срок и отбележи връщането ѝ.", refresh:"Обнови", days:"Срок (дни)",search:"Търси по книга, инвентарен № или резервация",filter:"Статус",all:"Всички",active:"Резервирани",borrowed:"Заети",overdue:"Просрочени",returned:"Върнати",cancelled:"Отменени",book:"Книга",reader:"Читател / резервация",inventory:"Инв. №",due:"Срок",status:"Статус",action:"Действие",checkout:"Предай",return:"Върната",cancel:"Отмени",loading:"Зареждане…",empty:"Няма записи.",ready:"Данните са заредени.",saved:"Промяната е запазена.",error:"Неуспешна операция. ",missing:"Модулът изисква SQL миграцията LIBRARIAN_LOANS_MIGRATION.sql.",invalid:"Въведи срок от 1 до 60 дни.",confirm:"Потвърждаваш ли действието?",activeOne:"Резервирана",borrowedOne:"Заета",returnedOne:"Върната",cancelledOne:"Отменена",overdueOne:"Просрочена"},
    en: {title:"Loans and returns",help:"Hand over a reserved book, set its deadline, and mark its return.",refresh:"Refresh",days:"Loan days",search:"Search by book, inventory no. or reservation",filter:"Status",all:"All",active:"Reserved",borrowed:"On loan",overdue:"Overdue",returned:"Returned",cancelled:"Cancelled",book:"Book",reader:"Reader / reservation",inventory:"Inventory no.",due:"Due date",status:"Status",action:"Action",checkout:"Check out",return:"Mark returned",cancel:"Cancel",loading:"Loading…",empty:"No records.",ready:"Records loaded.",saved:"Changes saved.",error:"Operation failed. ",missing:"Apply LIBRARIAN_LOANS_MIGRATION.sql to enable this module.",invalid:"Enter 1–60 loan days.",confirm:"Confirm this action?",activeOne:"Reserved",borrowedOne:"On loan",returnedOne:"Returned",cancelledOne:"Cancelled",overdueOne:"Overdue"}
  };
  let language="bg", identity=null, rows=[], version=0, working=false, feedback="";
  const tr=k=>words[language][k]||k;
  const allowed=u=>Boolean(u&&!u.is_anonymous&&["librarian","admin"].includes(u.app_metadata?.role));
  const matches=(r,q,f)=> (f==="all" || (f==="overdue"?r.overdue:r.status===f)) && [r.book_title_bg,r.book_title_en,r.inventory_number,r.reader_ref,r.id].some(x=>String(x??"").toLocaleLowerCase().includes(q));
  const actions=r=>r.status==="active"?["checkout","cancel"]:r.status==="borrowed"?["return"]:[];
  function status(key){feedback=key;by("loanStatus").textContent=tr(key);}
  function cell(row,val){const c=document.createElement("td");c.textContent=String(val??"");row.append(c);return c;}
  function render(){
    for(const f of ["active","borrowed","overdue"])by("loanCount"+f).textContent=rows.filter(r=>f==="overdue"?r.overdue:r.status===f).length;
    const target=by("loanRows");target.replaceChildren();
    if(!identity)return;
    const q=by("loanSearch").value.trim().toLocaleLowerCase(),f=by("loanFilter").value;
    for(const r of rows.filter(r=>matches(r,q,f))){
      const line=document.createElement("tr");
      cell(line,r["book_title_"+language]);cell(line,"#"+r.id+" / "+r.reader_ref+"…");cell(line,r.inventory_number);
      cell(line,r.due_at?new Date(r.due_at).toLocaleString(language==="en"?"en-GB":"bg-BG"):"—");
      cell(line,tr(r.overdue?"overdueOne":r.status+"One"));
      const targetActions=cell(line,"");
      for(const a of actions(r)){const b=document.createElement("button");b.type="button";b.className="btn btn-outline";b.disabled=working;b.textContent=tr(a);b.addEventListener("click",()=>change(r.id,a));targetActions.append(b);}
      target.append(line);
    }
    if(!target.children.length){const line=document.createElement("tr"),c=cell(line,tr("empty"));c.colSpan=6;target.append(line);}
  }
  async function refresh(){
    if(!identity)return;
    const token=++version;
    status("loading");
    try{
      const {data,error}=await db.rpc("loans_list");
      if(token!==version||!identity)return;
      if(error){rows=[];render();status(error.code==="PGRST202"||error.code==="42883"?"missing":"error");return;}
      rows=data||[];render();status("ready");
    }catch(e){if(token===version&&identity){rows=[];render();status("error");}}
  }
  async function change(id,action){
    if(!identity||working)return;
    const days=Number(by("loanDays").value);
    if(action==="checkout"&&(!Number.isInteger(days)||days<1||days>60)){status("invalid");return;}
    if(!confirm(tr("confirm")))return;
    const actor=identity;working=true;render();
    try{
      const {error}=await db.rpc("loans_change",{p_reservation_id:id,p_action:action,p_days:action==="checkout"?days:14});
      if(identity!==actor)return;
      if(error){status("error");return;}
      await refresh();
      if(identity===actor){await loadData();window.BookConnectAdmin?.refresh?.();}
      if(identity===actor&&feedback==="ready")status("saved");
    }catch(e){if(identity===actor)status("error");}
    finally{working=false;render();}
  }
  function updateAuth(user){
    const next=allowed(user)?user.id:null;
    panel.hidden=!next;
    if(next===identity)return;
    identity=next;version++;rows=[];render();
    if(next)setTimeout(refresh,0);else status("");
  }
  function updateLanguage(next){
    language=next==="en"?"en":"bg";
    panel.querySelectorAll("[data-loan]").forEach(e=>e.textContent=tr(e.dataset.loan));
    by("loanSearch").placeholder=tr("search");status(feedback);render();
  }
  by("loanRefresh").addEventListener("click",refresh);
  by("loanSearch").addEventListener("input",render);
  by("loanFilter").addEventListener("change",render);
  window.BookConnectLoans={updateAuth,updateLanguage,refresh};
  updateLanguage(document.documentElement.lang);
  updateAuth(sessionUser);
})();
