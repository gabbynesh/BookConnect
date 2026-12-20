-- BookConnect Stage 4: administrator RPCs (review & execute in Supabase SQL Editor).
-- Do not run until the project DB is reachable. No test accounts or passwords here.
-- Only verified Auth users with auth.users.raw_app_meta_data.role='admin' may use these functions.
-- Authenticated users cannot bypass the check by changing their own user_metadata.

create or replace function public.stage4_require_admin()
returns void language plpgsql security definer set search_path=''
as $$
begin
  if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false)
    or not exists (
      select 1 from auth.users u
      where u.id=auth.uid() and u.raw_app_meta_data->>'role'='admin'
    ) then
    raise exception 'Administrator access required' using errcode='42501';
  end if;
end $$;

create or replace function public.stage4_admin_update_book(
  p_book_id bigint,p_genre_id bigint,
  p_title_bg text,p_title_en text,p_author_bg text,p_author_en text
) returns void language plpgsql security definer set search_path=''
as $$
begin
  perform public.stage4_require_admin();
  if p_book_id is null or p_genre_id is null
    or length(trim(coalesce(p_title_bg,'')))=0
    or length(trim(coalesce(p_title_en,'')))=0
    or length(trim(coalesce(p_author_bg,'')))=0
    or length(trim(coalesce(p_author_en,'')))=0
    or greatest(length(p_title_bg),length(p_title_en),length(p_author_bg),length(p_author_en))>200 then
      raise exception 'Valid title, author and genre required' using errcode='22023';
  end if;
  update public.books set genre_id=p_genre_id,
    title_bg=trim(p_title_bg),title_en=trim(p_title_en),
    author_bg=trim(p_author_bg),author_en=trim(p_author_en)
  where id=p_book_id;
  if not found then raise exception 'Book not found' using errcode='P0002'; end if;
end $$;

create or replace function public.stage4_admin_delete_book(p_book_id bigint)
returns void language plpgsql security definer set search_path=''
as $$
begin
  perform public.stage4_require_admin();
  -- Preserve all reservation history and prevent deletion of a checked-out copy.
  perform 1 from public.books where id=p_book_id for update;
  if not found then raise exception 'Book not found' using errcode='P0002'; end if;
  if exists(select 1 from public.reservations where book_id=p_book_id) then
    raise exception 'Cannot delete a book with reservation history' using errcode='23503';
  end if;
  if exists(select 1 from public.copies where book_id=p_book_id and status<>'available') then
    raise exception 'Return all copies before deletion' using errcode='23503';
  end if;
  delete from public.copies where book_id=p_book_id;
  delete from public.books where id=p_book_id;
end $$;

create or replace function public.stage4_admin_set_copy_status(p_copy_id bigint,p_status text)
returns void language plpgsql security definer set search_path=''
as $$
declare v_current text;
begin
  perform public.stage4_require_admin();
  if p_status not in ('available','borrowed') then
    raise exception 'Only available or borrowed status can be set directly' using errcode='22023';
  end if;
  select status into v_current from public.copies where id=p_copy_id for update;
  if v_current is null then raise exception 'Copy not found' using errcode='P0002'; end if;
  if v_current='reserved' or exists(
    select 1 from public.reservations r where r.copy_id=p_copy_id and r.status='active'
  ) then
    raise exception 'Use reservation workflow for reserved copies' using errcode='42501';
  end if;
  update public.copies set status=p_status where id=p_copy_id;
end $$;

create or replace function public.stage4_admin_cancel_reservation(p_reservation_id bigint)
returns void language plpgsql security definer set search_path=''
as $$
declare v_copy bigint;
begin
  perform public.stage4_require_admin();
  select r.copy_id into v_copy
    from public.reservations r
    where r.id=p_reservation_id and r.status='active'
    for update;
  if v_copy is null then raise exception 'Active reservation not found' using errcode='P0002'; end if;
  update public.reservations
    set status='cancelled',cancelled_at=now()
    where id=p_reservation_id;
  update public.copies set status='available' where id=v_copy and status='reserved';
end $$;

create or replace function public.stage4_admin_reservations()
returns table(id bigint,user_id uuid,book_id bigint,copy_id bigint,book_title text,status text,created_at timestamptz)
language plpgsql security definer set search_path=''
as $$
begin
  perform public.stage4_require_admin();
  return query select r.id,r.user_id,r.book_id,r.copy_id,b.title_bg,r.status,r.created_at
    from public.reservations r join public.books b on b.id=r.book_id
    order by r.created_at desc limit 200;
end $$;

-- Admins can add books via the already implemented stage-2 SECURITY INVOKER RPC.
-- The INSERT policy is expanded to allow both librarian and admin roles.
drop policy if exists "Librarians can add books" on public.books;
create policy "Staff can add books" on public.books
for insert to authenticated with check (
  (auth.jwt()->'app_metadata'->>'role') in ('admin','librarian')
  and (auth.jwt()->>'is_anonymous') is distinct from 'true'
);
drop policy if exists "Librarians can add copies" on public.copies;
create policy "Staff can add copies" on public.copies
for insert to authenticated with check (
  (auth.jwt()->'app_metadata'->>'role') in ('admin','librarian')
  and (auth.jwt()->>'is_anonymous') is distinct from 'true'
);

-- Extra copy CRUD: only admins may add or remove a free, never-reserved copy.
create or replace function public.stage4_admin_add_copy(p_book_id bigint,p_inventory_number text)
returns bigint language plpgsql security definer set search_path=''
as $$
declare v_id bigint;
begin
  perform public.stage4_require_admin();
  if p_book_id is null or length(trim(coalesce(p_inventory_number,'')))=0 or length(p_inventory_number)>60 then
    raise exception 'Book and inventory number are required' using errcode='22023';
  end if;
  insert into public.copies(book_id,inventory_number,status)
    values(p_book_id,trim(p_inventory_number),'available') returning id into v_id;
  return v_id;
end $$;

create or replace function public.stage4_admin_delete_copy(p_copy_id bigint)
returns void language plpgsql security definer set search_path=''
as $$
begin
  perform public.stage4_require_admin();
  perform 1 from public.copies where id=p_copy_id and status='available' for update;
  if not found then raise exception 'Only an available copy can be deleted' using errcode='42501';end if;
  if exists(select 1 from public.reservations where copy_id=p_copy_id) then
    raise exception 'This copy has reservation history' using errcode='23503';end if;
  delete from public.copies where id=p_copy_id;
end $$;

-- PostgreSQL functions default to PUBLIC executable: remove that default explicitly.
revoke all on function public.stage4_require_admin() from public,anon,authenticated;
revoke all on function public.stage4_admin_update_book(bigint,bigint,text,text,text,text) from public,anon,authenticated;
revoke all on function public.stage4_admin_delete_book(bigint) from public,anon,authenticated;
revoke all on function public.stage4_admin_set_copy_status(bigint,text) from public,anon,authenticated;
revoke all on function public.stage4_admin_cancel_reservation(bigint) from public,anon,authenticated;
revoke all on function public.stage4_admin_reservations() from public,anon,authenticated;
grant execute on function public.stage4_require_admin() to authenticated;
grant execute on function public.stage4_admin_update_book(bigint,bigint,text,text,text,text) to authenticated;
grant execute on function public.stage4_admin_delete_book(bigint) to authenticated;
grant execute on function public.stage4_admin_set_copy_status(bigint,text) to authenticated;
grant execute on function public.stage4_admin_cancel_reservation(bigint) to authenticated;
grant execute on function public.stage4_admin_reservations() to authenticated;

-- Verification after installation: test unauthenticated/ordinary-user rejection
-- and all admin operations through the real UI. No automatic PASS without doing so.

revoke all on function public.stage4_admin_add_copy(bigint,text) from public,anon,authenticated;
revoke all on function public.stage4_admin_delete_copy(bigint) from public,anon,authenticated;
grant execute on function public.stage4_admin_add_copy(bigint,text) to authenticated;
grant execute on function public.stage4_admin_delete_copy(bigint) to authenticated;
