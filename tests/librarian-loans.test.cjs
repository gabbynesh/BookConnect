const test=require("node:test");
const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");
const path=require("node:path");
const js=fs.readFileSync(path.join(__dirname,"../librarian-loans.js"),"utf8");
const html=fs.readFileSync(path.join(__dirname,"../librarian.html"),"utf8");
class Element {
  constructor(){this.children=[];this.handlers={};this.textContent="";this.value="";this.hidden=true;this.dataset={};}
  append(...a){this.children.push(...a);}
  replaceChildren(){this.children=[];}
  addEventListener(name,fn){this.handlers[name]=fn;}
  querySelectorAll(){return [];}
}
function setup(){
  const nodes=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(([,id])=>[id,new Element()]));
  nodes.loanDays.value="14";nodes.loanFilter.value="all";
  const records=[
    {id:1,book_title_bg:"Книга 1",book_title_en:"Book 1",status:"active",inventory_number:"X1",reader_ref:"reader01",overdue:false},
    {id:2,book_title_bg:"Книга 2",book_title_en:"Book 2",status:"borrowed",inventory_number:"X2",reader_ref:"reader02",due_at:"2020-01-01T00:00:00Z",overdue:true},
    {id:3,book_title_bg:"Книга 3",book_title_en:"Book 3",status:"returned",inventory_number:"X3",reader_ref:"reader03",overdue:false}
  ];
  const calls=[];let failure=null;
  const ctx={document:{getElementById:id=>nodes[id],createElement:()=>new Element(),documentElement:{lang:"bg"}},window:{},sessionUser:null,confirm:()=>true,setTimeout:fn=>{void fn()},loadData:async()=>{},db:{rpc:async(name,args)=>{calls.push({name,args});return name==="loans_list"?{data:records,error:failure}:{error:failure};}},Date};
  vm.runInNewContext(js,ctx);
  const api=ctx.window.BookConnectLoans;
  return {nodes,api,calls,records,setFailure:e=>failure=e};
}
const staff={id:"lib1",app_metadata:{role:"librarian"}};
const flush=()=>new Promise(resolve=>setImmediate(resolve));
test("only staff can see module; no RPC for normal reader or anonymous user",async()=>{
 const x=setup();x.api.updateAuth({id:"reader",app_metadata:{role:"user"}});assert.equal(x.nodes.loanPanel.hidden,true);
 x.api.updateAuth({...staff,is_anonymous:true});assert.equal(x.nodes.loanPanel.hidden,true);
 assert.equal(x.calls.length,0);x.api.updateAuth(staff);await flush();
 assert.equal(x.nodes.loanPanel.hidden,false);assert.equal(x.calls[0].name,"loans_list");
 x.api.updateAuth(null);assert.equal(x.nodes.loanPanel.hidden,true);assert.equal(x.nodes.loanRows.children.length,0);
});
test("status counts, overdue filter and action availability",async()=>{
 const x=setup();x.api.updateAuth(staff);await flush();
 assert.equal(x.nodes.loanCountactive.textContent,1);assert.equal(x.nodes.loanCountborrowed.textContent,1);assert.equal(x.nodes.loanCountoverdue.textContent,1);
 const buttons=x.nodes.loanRows.children.map(r=>r.children[5].children.length);
 assert.deepEqual(buttons,[2,1,0]);
 x.nodes.loanFilter.value="overdue";x.nodes.loanFilter.handlers.change();assert.equal(x.nodes.loanRows.children.length,1);
 assert.equal(x.nodes.loanRows.children[0].children[0].textContent,"Книга 2");
});
test("search and language switch",async()=>{
 const x=setup();x.api.updateAuth(staff);await flush();x.api.updateLanguage("en");
 x.nodes.loanSearch.value="x1";x.nodes.loanSearch.handlers.input();
 assert.equal(x.nodes.loanRows.children[0].children[0].textContent,"Book 1");
 assert.equal(x.nodes.loanRows.children[0].children[5].children[0].textContent,"Check out");
});
test("validate duration; checkout and return send correct RPC arguments",async()=>{
 const x=setup();x.api.updateAuth(staff);await flush();
 x.nodes.loanDays.value="0";await x.nodes.loanRows.children[0].children[5].children[0].handlers.click();
 assert.equal(x.calls.filter(c=>c.name==="loans_change").length,0);
 x.nodes.loanDays.value="21";await x.nodes.loanRows.children[0].children[5].children[0].handlers.click();
 let c=x.calls.find(c=>c.name==="loans_change");assert.equal(c.args.p_action,"checkout");assert.equal(c.args.p_days,21);assert.equal(c.args.p_reservation_id,1);
 await x.nodes.loanRows.children[1].children[5].children[0].handlers.click();
 c=x.calls.filter(c=>c.name==="loans_change").at(-1);assert.equal(c.args.p_action,"return");assert.equal(c.args.p_reservation_id,2);
});
test("missing migration fails closed and clears rows",async()=>{
 const x=setup();x.api.updateAuth(staff);await flush();x.setFailure({code:"PGRST202"});await x.api.refresh();
 assert.match(x.nodes.loanStatus.textContent,/MIGRATION/);assert.equal(x.nodes.loanCountactive.textContent,0);
});
