import {config} from "./stage4-config.js";
import {createStage4Api} from "./stage4-api.mjs";
const root=document.getElementById("accountRoot"), admin=document.getElementById("adminRoot");
const l=(bg,en)=>document.documentElement.lang==="en"?en:bg;
const el=(tag,txt="",cls="")=>{const e=document.createElement(tag);e.textContent=txt;if(cls)e.className=cls;return e;};
const b=(bg,en,fn)=>{const e=el("button",l(bg,en),"btn");e.type="button";e.onclick=fn;return e;};
const field=(type,placeholder)=>{const e=el("input");e.type=type;e.placeholder=placeholder;e.setAttribute("aria-label",placeholder);return e;};
const msg=(bg,en)=>notify(l(bg,en));
const configured=Boolean(config.url && config.publishableKey);
let api, current, profile, all=[], mine=[], adminBooks=[], records=[], busy=false;
let editingId=null;
const displayError=()=>msg("Операцията не успя. Провери данните или връзката.","Action failed. Check your input or connection.");
async function run(fn){if(busy)return;busy=true;try{await fn();}catch(e){console.warn("BookConnect request failed",e.message);displayError();}finally{busy=false;}}
function translate(preserve=false){
  const oldValues=preserve?[...root.querySelectorAll("input"),...admin.querySelectorAll("input,select")].map(e=>e.value):[];
  document.getElementById("accountLink").textContent=l("Профил","Account");
  renderAccount();renderMine();if(current?.app_metadata?.bookconnect_role==="admin")renderAdmin();
  if(preserve){[...root.querySelectorAll("input"),...admin.querySelectorAll("input,select")].forEach((e,i)=>{if(i<oldValues.length)e.value=oldValues[i];if(e.type==="search")e.dispatchEvent(new Event("input"));});}
}
function renderAccount(){
  root.replaceChildren(el("h2",l("Моят профил","My account")));
  if(!configured){root.append(el("p",l("Демонстрационен режим. Supabase не е конфигуриран.","Demo mode. Supabase is not configured.")));return;}
  if(!api){root.append(el("p",l("Връзката не е готова.","Connection is not ready.")));return;}
  if(!current){
    const email=field("email",l("Имейл","Email")),pass=field("password",l("Парола","Password"));pass.autocomplete="current-password";
    const form=el("div","","filters");
    const auth=signUp=>run(async()=>{if(!email.validity.valid||!email.value||pass.value.length<6){msg("Въведи валиден имейл и поне 6 символа.","Enter a valid email and at least 6 characters.");return;}if(signUp){await api.signUp(email.value,pass.value);msg("Провери имейла си за потвърждение.","Check your email for confirmation.");}else{await api.signIn(email.value,pass.value);}pass.value="";await refresh();});
    form.append(email,pass,b("Вход","Sign in",()=>auth(false)),b("Регистрация","Register",()=>auth(true)));root.append(form);return;
  }
  const name=field("text",l("Име","Name"));name.value=profile?.display_name||"";
  const form=el("div","","filters");
  form.append(name,b("Запази","Save",()=>run(async()=>{profile=await api.updateProfile(name.value);msg("Запазено.","Saved.");})),b("Изход","Sign out",()=>run(async()=>{await api.signOut();current=null;profile=null;mine=[];adminBooks=[];records=[];editingId=null;admin.replaceChildren();document.getElementById("admin").hidden=true;await refresh();})));
  root.append(form);if(current.app_metadata?.bookconnect_role==="admin"){const a=el("a",l("Административен панел","Admin panel"),"btn");a.href="#admin";root.append(a);}
}
function renderMine(){
  if(!configured)return;
  const list=document.getElementById("reservationList");
  document.querySelector("[data-i18n=demoNote]").textContent=l("Резервации в Supabase.","Reservations in Supabase.");
  if(current==null){list.replaceChildren(el("p",l("Влез в профила си.","Sign in first.")));return;}
  list.replaceChildren();
  if(!mine.length)list.append(el("p",l("Нямаш резервации.","No reservations.")));
  for(const r of mine){const row=el("div","","my-item");const states={reserved:l("Резервирана","Reserved"),borrowed:l("Заета","Borrowed"),returned:l("Върната","Returned"),cancelled:l("Отказана","Cancelled")};row.append(el("span",(all.find(x=>x.id===r.book_id)?.title||r.book_id)+" — "+states[r.status]));if(r.status==="reserved")row.append(b("Откажи","Cancel",()=>run(async()=>{if(!confirm(l("Да откажем ли резервацията?","Cancel reservation?")))return;await api.cancel(r.id);await refresh();msg("Отказана.","Cancelled.");})));list.append(row);}
}
function renderAdmin(){
  const section=document.getElementById("admin");
  if(current?.app_metadata?.bookconnect_role!=="admin"){section.hidden=true;admin.replaceChildren();return;}
  section.hidden=false;admin.replaceChildren(el("h2",l("Административен панел","Admin panel")));
  admin.append(el("p",l("Книги: ","Books: ")+adminBooks.length+" · "+l("Активни резервации / заемания: ","Active reservations / loans: ")+records.filter(x=>["reserved","borrowed"].includes(x.status)).length));
  const form=el("div","","filters"), title=field("text",l("Заглавие","Title")),author=field("text",l("Автор","Author")),genre=el("select"),stock=el("select");
  for(const k of ["classic","children","fantasy","modern"]){const o=el("option",t(k));o.value=k;genre.append(o);}
  for(const [v,bg,en] of [["true","Налична","Available"],["false","Неналична","Unavailable"]]){const o=el("option",l(bg,en));o.value=v;stock.append(o);}
  form.append(title,author,genre,stock,b("Нова книга","New book",()=>{editingId=null;title.value="";author.value="";genre.value="classic";stock.value="true";}),b("Запази книга","Save book",()=>run(async()=>{await api.saveBook(editingId,{title:title.value,author:author.value,genre:genre.value,available:stock.value==="true"});editingId=null;await refresh();msg("Запазено.","Saved.");})));
  admin.append(form);const search=field("search",l("Търси книги","Search books"));admin.append(search);const rows=el("div");admin.append(rows);
  function draw(){rows.replaceChildren();for(const book of adminBooks.filter(x=>(x.title+" "+x.author).toLowerCase().includes(search.value.toLowerCase()))){const row=el("div","","my-item");row.append(el("span",book.title+" — "+book.author),b("Редактирай","Edit",()=>{editingId=book.id;title.value=book.title;author.value=book.author;genre.value=book.genre;stock.value=String(book.available);title.focus();}),b("Изтрий","Delete",()=>run(async()=>{if(!confirm(l("Да изтрием ли книгата?","Delete this book?")))return;await api.removeBook(book.id);await refresh();msg("Изтрита.","Deleted.");})));rows.append(row);}}
  search.oninput=draw;draw();admin.append(el("h3",l("Резервации и заемания","Reservations and loans")));
  for(const r of records){const row=el("div","","my-item");row.append(el("span","#"+r.id+" · "+(adminBooks.find(x=>x.id===r.book_id)?.title||r.book_id)+" · "+({reserved:l("Резервирана","Reserved"),borrowed:l("Заета","Borrowed"),returned:l("Върната","Returned"),cancelled:l("Отказана","Cancelled")}[r.status])));for(const [status,bg,en] of r.status==="reserved"?[["borrowed","Заеми","Check out"],["cancelled","Откажи","Cancel"]]:r.status==="borrowed"?[["returned","Върни","Return"]]:[]){row.append(b(bg,en,()=>run(async()=>{if(!confirm(l("Потвърди промяната?","Confirm change?")))return;await api.transition(r.id,status);editingId=null;await refresh();msg("Запазено.","Saved.");})));}admin.append(row);}
}
async function refresh(){
  // Clear private views before network requests; failed refresh must not leave another user's data.
  current=null;profile=null;mine=[];adminBooks=[];records=[];editingId=null;
  admin.replaceChildren();document.getElementById("admin").hidden=true;
  closeModal();renderAccount();renderMine();
  try{
    const session=await api.session();
    if(session){current=await api.user();profile=await api.profile();mine=await api.mine();}
    all=await api.catalog();books=all;reservations=[];displayBooks();
    if(current?.app_metadata?.bookconnect_role==="admin"){adminBooks=await api.allBooks();records=await api.allReservations();}
  }finally{translate();}
}
let client;
if(configured){
  // Never fall back to local writes when a live configuration is present.
  window.libraryLive={translate:()=>translate(true),renderMine:()=>{document.getElementById("myBooks").style.display="block";renderMine();},reserve:book=>run(async()=>{if(!api||!current){msg("Влез в профила си.","Sign in first.");return;}if(!book?.available){msg("Книгата не е налична.","Book unavailable.");return;}await api.reserve(book.id);closeModal();await refresh();window.libraryLive.renderMine();msg("Резервирана.","Reserved.");})};
  books=[];reservations=[];displayBooks();
  try{const {createClient}=await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");client=createClient(config.url,config.publishableKey);api=createStage4Api(client);await run(refresh);}catch{displayError();renderAccount();}
}else{renderAccount();document.getElementById("accountLink").textContent=l("Профил","Account");const old=window.setLanguage;window.setLanguage=function(lang){old(lang);renderAccount();document.getElementById("accountLink").textContent=l("Профил","Account");};}
