// Small adapter; database RLS remains the authorization boundary.
export function createStage4Api(client) {
  async function value(request) {
    const result = await request;
    if (result.error) throw new Error(result.error.message);
    return result.data;
  }
  async function user() {
    const data = await value(client.auth.getUser());
    if (!data.user) throw new Error("Not signed in");
    return data.user;
  }
  return {
    signUp: (email,password) => value(client.auth.signUp({email,password})),
    signIn: (email,password) => value(client.auth.signInWithPassword({email,password})),
    signOut: () => value(client.auth.signOut()),
    user,
    async session() { const data=await value(client.auth.getSession()); return data.session; },
    async profile() {
      const u=await user();
      let profile=await value(client.from("profiles").select("id,display_name").eq("id",u.id).maybeSingle());
      if (!profile) profile=await value(client.from("profiles").insert({id:u.id,display_name:"Reader"}).select().single());
      return profile;
    },
    async updateProfile(display_name) {
      const u=await user();
      const name=typeof display_name==="string"?display_name.trim():"";
      if(!name || name.length>80) throw new Error("Invalid name");
      return value(client.from("profiles").update({display_name:name}).eq("id",u.id).select().single());
    },
    catalog: () => value(client.rpc("library_catalog")),
    async mine() {
      const u=await user();
      return value(client.from("reservations").select("id,book_id,status,created_at").eq("user_id",u.id).order("created_at",{ascending:false}));
    },
    async reserve(book_id) {
      const u=await user();
      return value(client.from("reservations").insert({user_id:u.id,book_id,status:"reserved"}).select().single());
    },
    async cancel(id) {
      const u=await user();
      return value(client.from("reservations").update({status:"cancelled"}).eq("id",id).eq("user_id",u.id).eq("status","reserved").select().single());
    },
    allBooks: () => value(client.from("books").select("*").order("title")),
    allReservations: () => value(client.from("reservations").select("id,book_id,user_id,status,created_at").order("created_at",{ascending:false})),
    saveBook(id,input) {
      const book=validateBook(input);
      return value(id==null?client.from("books").insert(book).select().single():client.from("books").update(book).eq("id",id).select().single());
    },
    removeBook: id => value(client.from("books").delete().eq("id",id).select().single()),
    transition: (id,status) => value(client.rpc("library_admin_transition",{reservation_id:id,next_status:status}))
  };
}
export function validateBook(input) {
  if(!input || typeof input.title!=="string" || typeof input.author!=="string" || typeof input.genre!=="string") throw new Error("Invalid book");
  const title=input.title.trim(), author=input.author.trim();
  const genre=input.genre;
  if(!title||!author||title.length>200||author.length>120||!["classic","children","fantasy","modern"].includes(genre)||typeof input.available!=="boolean") throw new Error("Invalid book");
  return {title,author,genre,available:input.available};
}
