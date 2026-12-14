-- Apply ONLY after reviewing the existing DB. This extends the three-table
-- stage-3 schema.sql, not the original six-table conceptual diagram.
begin;
create or replace function public.is_library_admin()
returns boolean language sql stable security invoker set search_path = ''
as $$ select coalesce(auth.jwt()->'app_metadata'->>'bookconnect_role' = 'admin', false) $$;
revoke all on function public.is_library_admin() from public;
grant execute on function public.is_library_admin() to authenticated;

-- Explicit permissions; a student cannot change their identity or role.
revoke all on public.books, public.profiles, public.reservations from anon, authenticated;
grant select on public.books to anon, authenticated;
grant insert, update, delete on public.books to authenticated;
grant select, insert on public.profiles to authenticated;
grant update(display_name) on public.profiles to authenticated;
grant select, insert on public.reservations to authenticated;
grant update(status) on public.reservations to authenticated;
grant usage, select on sequence public.books_id_seq, public.reservations_id_seq to authenticated;
create policy admin_catalog_write on public.books for all to authenticated
using (public.is_library_admin()) with check (public.is_library_admin());
create policy admin_profile_read on public.profiles for select to authenticated
using (public.is_library_admin());
create policy admin_reservation_read on public.reservations for select to authenticated
using (public.is_library_admin());

-- Public catalog reports availability without disclosing another reader's data.
create or replace function public.library_catalog()
returns table(id bigint,title text,author text,genre text,available boolean)
language sql stable security definer set search_path = ''
as $$
 select b.id,b.title,b.author,b.genre,b.available and not exists(
   select 1 from public.reservations r where r.book_id=b.id and r.status in ('reserved','borrowed')
 ) from public.books b order by b.title,b.id
$$;
revoke all on function public.library_catalog() from public;
grant execute on function public.library_catalog() to anon, authenticated;

-- Admin-only transitions enforce the loan lifecycle at the database.
create or replace function public.library_admin_transition(reservation_id bigint, next_status text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
 if not public.is_library_admin() then raise exception 'Forbidden' using errcode='42501'; end if;
 update public.reservations set status=next_status
 where id=reservation_id and ((status='reserved' and next_status in ('borrowed','cancelled'))
 or (status='borrowed' and next_status='returned'));
 if not found then raise exception 'Invalid transition'; end if;
end
$$;
revoke all on function public.library_admin_transition(bigint,text) from public;
grant execute on function public.library_admin_transition(bigint,text) to authenticated;
commit;
