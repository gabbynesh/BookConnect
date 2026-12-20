"use strict";
/* Stage 4 admin UI. All writes are secured by SQL RPC checks; hiding controls is NOT authorization. */
(() => {
  const el=id=>document.getElementById(id);
  const state={role:"",books:[],genres:[],reservations:[],lang:"bg"};
  const words={
    bg:{noAccess:"Само администратор има достъп.",loading:"Зареждане...",ready:"Административните данни са заредени.",error:"Грешка: ",edit:"Редакция",remove:"Изтрий",save:"Запази",cancel:"Отказ",manage:"Статус",confirmDelete:"Да изтрия ли тази книга и свободните ѝ екземпляри? Действието не може да се отмени.",confirmReservation:"Да отменя ли тази резервация?",ok:"Промяната е запазена.",none:"Няма записи.",reload:"Обнови",status:"Статус",admin:"Администрация",copies:"Екземпляри",res:"Резервации",search:"Търси по заглавие или автор"},
    en:{noAccess:"Administrator access only.",loading:"Loading...",ready:"Admin records loaded.",error:"Error: ",edit:"Edit",remove:"Delete",save:"Save",cancel:"Cancel",manage:"Status",confirmDelete:"Delete this book and its free copies? This cannot be undone.",confirmReservation:"Cancel this reservation?",ok:"Changes saved.",none:"No records.",reload:"Refresh",status:"Status",admin:"Administration",copies:"Copies",res:"Reservations",search:"Search title or author"}
  };
  const msg=k=>words[state.lang][k]||k;
  const status=(v,bad=false)=>{el("adminStatus").textContent=v;el("adminStatus").style.color=bad?"#b13a3a":"";};
  const cell=(tr,text)=>{const td=document.createElement("td");td.textContent=String(text??"");tr.append(td);return td;};
  function button(text,action,red=false){
    const b=document.createElement("button");b.type="button";b.className="btn"+(red?" admin-delete":"");b.textContent=text;b.addEventListener("click",action);return b;
  }
  function isAdmin(user){return Boolean(user&&!user.is_anonymous&&user.app_metadata?.role==="admin");}
  function updateAuth(user){
    const authorized=isAdmin(user);
    el("adminPanel").hidden=!authorized;
    if(!authorized){state.books=[];state.reservations=[];return;}
    if(!state.books.length)refresh();
  }
  function updateLanguage(language){
    state.lang=language==="en"?"en":"bg";
    const text=el("adminPanel").querySelectorAll("[data-admin-bg]");
    text.forEach(node=>{node.textContent=node.dataset[state.lang==="en"?"adminEn":"adminBg"]||node.textContent;});
    el("adminRefresh").textContent=msg("reload");
    el("adminSearch").placeholder=msg("search");
    el("adminEditHeading").textContent=msg("edit");
    el("adminCopiesHeading").textContent=msg("copies");
    el("adminReservationsHeading").textContent=msg("res");
    el("adminSave").textContent=msg("save");
    el("adminEditCancel").textContent=msg("cancel");
    renderBooks();renderCopies();renderReservations();
    for(const option of el("adminCopyBook").options){const book=state.books.find(b=>String(b.id)===option.value);if(book)option.textContent=book["title_"+state.lang];}
  }
  async function rpc(name,args={}){
    const {data,error}=await db.rpc(name,args);
    if(error)throw new Error(error.message);
    return data;
  }
  async function refresh(){
    if(el("adminPanel").hidden)return;
    status(msg("loading"));
    try{
      const [b,g,r]=await Promise.all([
        db.from("books").select("id,genre_id,title_bg,title_en,author_bg,author_en,copies(id,inventory_number,status)").order("id"),
        db.from("genres").select("id,name_bg,name_en").order("id"),
        rpc("stage4_admin_reservations")
      ]);
      if(b.error||g.error)throw new Error((b.error||g.error).message);
      state.books=b.data||[];state.genres=g.data||[];state.reservations=r||[];
      renderBooks();renderCopies();renderReservations();
      const bookSelect=el("adminCopyBook"),previous=bookSelect.value;bookSelect.replaceChildren();
      for(const book of state.books){const op=document.createElement("option");op.value=book.id;op.textContent=book["title_"+state.lang];bookSelect.append(op);}
      if(previous)bookSelect.value=previous;
      status(msg("ready"));
      await loadData();
    }catch(error){status(msg("error")+error.message,true);console.error("Stage4 admin",error);}
  }
  function renderBooks(){
    const body=el("adminBooksRows");body.replaceChildren();
    const q=el("adminSearch").value.trim().toLocaleLowerCase();
    const filtered=state.books.filter(b=>[b.title_bg,b.title_en,b.author_bg,b.author_en].join(" ").toLocaleLowerCase().includes(q));
    for(const book of filtered){
      const tr=document.createElement("tr");cell(tr,book["title_"+state.lang]);cell(tr,state.genres.find(g=>g.id===book.genre_id)?.["name_"+state.lang]||"");
      cell(tr,(book.copies||[]).length);
      const actions=cell(tr,"");
      actions.append(button(msg("edit"),()=>editBook(book)),button(msg("remove"),()=>removeBook(book),true));body.append(tr);
    }
    if(!filtered.length){const tr=document.createElement("tr");const td=cell(tr,msg("none"));td.colSpan=4;body.append(tr);}
  }
  function editBook(book){
    el("adminEditId").value=book.id;
    for(const [id,key] of [["adminTitleBg","title_bg"],["adminTitleEn","title_en"],["adminAuthorBg","author_bg"],["adminAuthorEn","author_en"]])el(id).value=book[key]||"";
    const options=el("adminGenre");options.replaceChildren();
    for(const genre of state.genres){const opt=document.createElement("option");opt.value=genre.id;opt.textContent=genre["name_"+state.lang];options.append(opt);}
    options.value=book.genre_id;el("adminEditForm").hidden=false;el("adminEditForm").scrollIntoView({block:"center",behavior:"smooth"});
  }
  async function saveBook(event){
    event.preventDefault();
    const btn=el("adminSave");btn.disabled=true;
    try{
      await rpc("stage4_admin_update_book",{p_book_id:Number(el("adminEditId").value),p_genre_id:Number(el("adminGenre").value),p_title_bg:el("adminTitleBg").value.trim(),p_title_en:el("adminTitleEn").value.trim(),p_author_bg:el("adminAuthorBg").value.trim(),p_author_en:el("adminAuthorEn").value.trim()});
      el("adminEditForm").hidden=true;await refresh();status(msg("ok"));
    }catch(e){status(msg("error")+e.message,true);}finally{btn.disabled=false;}
  }
  async function removeBook(book){
    if(!confirm(msg("confirmDelete")))return;
    try{await rpc("stage4_admin_delete_book",{p_book_id:book.id});await refresh();status(msg("ok"));}
    catch(e){status(msg("error")+e.message,true);}
  }
  function renderCopies(){
    const body=el("adminCopiesRows");body.replaceChildren();
    for(const book of state.books)for(const copy of book.copies||[]){
      const tr=document.createElement("tr");cell(tr,copy.inventory_number);cell(tr,book["title_"+state.lang]);
      const td=cell(tr,""),sel=document.createElement("select");
      for(const value of ["available","borrowed","reserved"]){const opt=document.createElement("option");opt.value=value;opt.textContent=value;sel.append(opt);}
      sel.value=copy.status;sel.disabled=copy.status==="reserved";td.append(sel);
      const act=cell(tr,"");const btn=button(msg("save"),async()=>{
        btn.disabled=true;
        try{await rpc("stage4_admin_set_copy_status",{p_copy_id:copy.id,p_status:sel.value});await refresh();status(msg("ok"));}
        catch(e){status(msg("error")+e.message,true);}finally{btn.disabled=false;}
      });btn.disabled=copy.status==="reserved";act.append(btn);
      if(copy.status==="available")act.append(button(msg("remove"),async()=>{
        if(!confirm(msg("confirmDelete")))return;
        try{await rpc("stage4_admin_delete_copy",{p_copy_id:copy.id});await refresh();status(msg("ok"));}
        catch(e){status(msg("error")+e.message,true);}
      },true));
      body.append(tr);
    }
  }
  function renderReservations(){
    const body=el("adminReservationsRows");body.replaceChildren();
    for(const item of state.reservations){
      const tr=document.createElement("tr");cell(tr,item.id);cell(tr,item.book_title);cell(tr,String(item.user_id||"").slice(0,8)+"…");
      cell(tr,item.status);
      const act=cell(tr,"");
      if(item.status==="active")act.append(button(msg("cancel"),async()=>{
        if(!confirm(msg("confirmReservation")))return;
        try{await rpc("stage4_admin_cancel_reservation",{p_reservation_id:item.id});await refresh();status(msg("ok"));}
        catch(e){status(msg("error")+e.message,true);}
      },true));
      body.append(tr);
    }
    if(!state.reservations.length){const tr=document.createElement("tr");const td=cell(tr,msg("none"));td.colSpan=5;body.append(tr);}
  }
  document.addEventListener("DOMContentLoaded",()=>{
    el("adminAddCopy").addEventListener("submit",async event=>{
      event.preventDefault();const btn=el("adminCopyCreate");btn.disabled=true;
      try{await rpc("stage4_admin_add_copy",{p_book_id:Number(el("adminCopyBook").value),p_inventory_number:el("adminCopyNumber").value.trim()});el("adminCopyNumber").value="";await refresh();status(msg("ok"));}
      catch(e){status(msg("error")+e.message,true);}finally{btn.disabled=false;}
    });
    el("adminSearch").addEventListener("input",renderBooks);
    el("adminRefresh").addEventListener("click",refresh);
    el("adminEditForm").addEventListener("submit",saveBook);
    el("adminEditCancel").addEventListener("click",()=>el("adminEditForm").hidden=true);
    updateLanguage(document.documentElement.lang);
    db.auth.onAuthStateChange((_event,session)=>updateAuth(session?.user));
    db.auth.getUser().then(({data,error})=>{if(!error)updateAuth(data.user);}).catch(e=>console.warn(e));
  });
  window.BookConnectAdmin={updateAuth,updateLanguage,refresh};
})();
