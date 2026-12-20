// BookConnect Stage 4 — static integration checks
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Script } from "node:vm";
const get=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const h=get("librarian.html"),j=get("admin-stage4.js"),s=get("docs/STAGE_4_ADMIN_MIGRATION.sql"),l=get("librarian.js");
new Script(j,{filename:"admin-stage4.js"});
for(const id of ["adminPanel","adminBooksRows","adminCopiesRows","adminReservationsRows","adminEditForm","adminAddCopy","adminCopyBook"]){
 assert.ok(h.includes('id="'+id+'"'),"Missing "+id);
}
assert.match(l,/function isAdmin\(/);
for(const rpc of ["stage4_admin_update_book","stage4_admin_delete_book","stage4_admin_add_copy","stage4_admin_delete_copy","stage4_admin_set_copy_status","stage4_admin_cancel_reservation","stage4_admin_reservations"]){
 assert.ok(j.includes(rpc),"Missing UI RPC "+rpc);
 assert.ok(s.includes("function public."+rpc),"Missing SQL RPC "+rpc);
}
assert.match(s,/raw_app_meta_data/);
assert.match(s,/auth\.uid\(\)/);
assert.match(s,/stage4_require_admin/);
console.log("PASS Stage 4 static checks");
