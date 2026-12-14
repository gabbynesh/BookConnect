import test from "node:test";
import assert from "node:assert/strict";
import {validateBook,createStage4Api} from "../stage4-api.mjs";
const book={title:" Под игото ",author:" Иван Вазов ",genre:"classic",available:true};
test("valid book is trimmed",()=>assert.deepEqual(validateBook(book),{title:"Под игото",author:"Иван Вазов",genre:"classic",available:true}));
test("blank title rejected",()=>assert.throws(()=>validateBook({...book,title:"  "})));
test("blank author rejected",()=>assert.throws(()=>validateBook({...book,author:""})));
test("invalid genre rejected",()=>assert.throws(()=>validateBook({...book,genre:"x"})));
test("nonboolean stock rejected",()=>assert.throws(()=>validateBook({...book,available:"false"})));
test("oversized title rejected",()=>assert.throws(()=>validateBook({...book,title:"a".repeat(201)})));
test("catalog passes through RPC result (mock)",async()=>{const rows=[{id:1}];const api=createStage4Api({rpc:async name=>{assert.equal(name,"library_catalog");return {data:rows};}});assert.deepEqual(await api.catalog(),rows);});
test("database errors propagate (mock)",async()=>{const api=createStage4Api({rpc:async()=>({error:{message:"Forbidden"}})});await assert.rejects(api.transition(1,"borrowed"),/Forbidden/);});
test("unknown session cannot reserve (mock)",async()=>{const api=createStage4Api({auth:{getUser:async()=>({data:{user:null}})}});await assert.rejects(api.reserve(1),/Not signed in/);});

test("reject non-text fields",()=>assert.throws(()=>validateBook({...book,title:123}),/Invalid book/));
test("reject missing book",()=>assert.throws(()=>validateBook(null),/Invalid book/));
test("session errors are not silently treated as signed out",async()=>{
  const api=createStage4Api({auth:{getSession:async()=>({error:{message:"Session failed"}})}});
  await assert.rejects(api.session(),/Session failed/);
});
test("anonymous session returns null",async()=>{
  const api=createStage4Api({auth:{getSession:async()=>({data:{session:null}})}});
  assert.equal(await api.session(),null);
});
function mockTable(response) {
  const calls=[];
  const chain={};
  for(const method of ["select","insert","update","eq","order","delete"]){
    chain[method]=(...args)=>{calls.push([method,...args]);return chain;};
  }
  chain.single=async()=>response;
  chain.then=(resolve,reject)=>Promise.resolve(response).then(resolve,reject);
  return {calls,client:{auth:{getUser:async()=>({data:{user:{id:"reader-1"}}})},from:table=>{calls.push(["from",table]);return chain;}}};
}
test("reservation derives owner from auth instead of caller",async()=>{
  const {calls,client}=mockTable({data:{id:8}});
  await createStage4Api(client).reserve(4);
  assert.deepEqual(calls,[["from","reservations"],["insert",{user_id:"reader-1",book_id:4,status:"reserved"}],["select"]]);
});
test("cancel scopes write to owner and reserved status",async()=>{
  const {calls,client}=mockTable({data:{id:8,status:"cancelled"}});
  await createStage4Api(client).cancel(8);
  assert.deepEqual(calls,[["from","reservations"],["update",{status:"cancelled"}],["eq","id",8],["eq","user_id","reader-1"],["eq","status","reserved"],["select"]]);
});
test("profile update rejects invalid name before database call",async()=>{
  const {calls,client}=mockTable({data:{}});
  await assert.rejects(createStage4Api(client).updateProfile(" "),/Invalid name/);
  assert.deepEqual(calls,[]);
});
test("book creation and update send validated fields only",async()=>{
  const {calls,client}=mockTable({data:{id:8}});
  const api=createStage4Api(client);
  await api.saveBook(null,{...book,role:"admin"});
  await api.saveBook(8,book);
  const payload={title:"Под игото",author:"Иван Вазов",genre:"classic",available:true};
  assert.deepEqual(calls,[["from","books"],["insert",payload],["select"],["from","books"],["update",payload],["eq","id",8],["select"]]);
});
