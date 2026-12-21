-- BookConnect: reservation -> borrowed -> returned, by approved library staff.
-- Run only after reviewing on a test Supabase project. Existing data kept.
begin;

alter table public.reservations
  add column if not exists borrowed_at timestamptz,
  add column if not exists due_at timestamptz,
  add column if not exists returned_at timestamptz;
alter table public.reservations drop constraint if exists reservations_status_check;
alter table public.reservations add constraint reservations_status_check
  check (status in ('active','cancelled','borrowed','returned'));
alter table public.reservations drop constraint if exists reservations_loan_dates_check;
alter table public.reservations add constraint reservations_loan_dates_check check (
  (status in ('active','cancelled') and borrowed_at is null and due_at is null and returned_at is null)
  or (status='borrowed' and borrowed_at is not null and due_at is not null and due_at > borrowed_at and returned_at is null)
  or (status='returned' and borrowed_at is not null and due_at is not null and due_at > borrowed_at and returned_at is not null and returned_at >= borrowed_at)
);
-- An inconsistent pre-existing duplicate makes migration fail safely, rather than silently deleting it.
create unique index if not exists reservations_one_open_per_copy
  on public.reservations(copy_id) where status in ('active','borrowed');
create unique index if not exists reservations_one_open_per_reader_book
  on public.reservations(user_id,book_id) where status in ('active','borrowed');
create index if not exists reservations_loan_due_idx on public.reservations(due_at) where status='borrowed';

create or replace function public.loans_require_staff()
returns void language plpgsql security definer set search_path=''
as $$
begin
  if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false)
    or not exists (select 1 from auth.users u where u.id=auth.uid()
      and u.raw_app_meta_data->>'role' in ('admin','librarian') and u.email_confirmed_at is not null) then
    raise exception 'Verified librarian or administrator required' using errcode='42501';
  end if;
end $$;

create or replace function public.loans_list()
returns table(id bigint,book_title_bg text,book_title_en text,inventory_number text,
  reader_ref text,status text,created_at timestamptz,borrowed_at timestamptz,
  due_at timestamptz,returned_at timestamptz,overdue boolean)
language plpgsql security definer set search_path=''
as $$
begin
  perform public.loans_require_staff();
  return query
    select r.id,b.title_bg,b.title_en,c.inventory_number,left(r.user_id::text,8),
      r.status,r.created_at,r.borrowed_at,r.due_at,r.returned_at,
      (r.status='borrowed' and r.due_at < now())
    from public.reservations r join public.books b on b.id=r.book_id
    join public.copies c on c.id=r.copy_id
    where r.status in ('active','borrowed') or r.id in (
      select h.id from public.reservations h where h.status in ('returned','cancelled')
      order by h.created_at desc,h.id desc limit 100
    )
    order by case when r.status='borrowed' and r.due_at < now() then 0
      when r.status='active' then 1 when r.status='borrowed' then 2 else 3 end,
      r.due_at nulls last,r.created_at desc,r.id desc;
end $$;

create or replace function public.loans_change(p_reservation_id bigint,p_action text,p_days integer default 14)
returns void language plpgsql security definer set search_path=''
as $$
declare v_res public.reservations%rowtype; v_status text; v_now timestamptz:=now();
begin
  perform public.loans_require_staff();
  if p_action is null or p_action not in ('checkout','return','cancel') then
    raise exception 'Unknown action' using errcode='22023';
  end if;
  if p_action='checkout' and (p_days is null or p_days not between 1 and 60) then
    raise exception 'Loan duration must be 1–60 days' using errcode='22023';
  end if;
  select * into v_res from public.reservations where id=p_reservation_id for update;
  if not found then raise exception 'Reservation not found' using errcode='P0002'; end if;
  select status into v_status from public.copies where id=v_res.copy_id for update;
  if not found then raise exception 'Copy not found' using errcode='P0002'; end if;
  if p_action='checkout' and v_res.status='active' and v_status='reserved' then
    update public.reservations set status='borrowed',borrowed_at=v_now,
      due_at=v_now+make_interval(days=>p_days) where id=v_res.id;
    update public.copies set status='borrowed' where id=v_res.copy_id;
  elsif p_action='return' and v_res.status='borrowed' and v_status='borrowed' then
    update public.reservations set status='returned',returned_at=v_now where id=v_res.id;
    update public.copies set status='available' where id=v_res.copy_id;
  elsif p_action='cancel' and v_res.status='active' and v_status='reserved' then
    update public.reservations set status='cancelled',cancelled_at=v_now where id=v_res.id;
    update public.copies set status='available' where id=v_res.copy_id;
  else
    raise exception 'Invalid transition; refresh the list before trying again' using errcode='22023';
  end if;
end $$;

revoke all on function public.loans_require_staff() from public,anon,authenticated;
revoke all on function public.loans_list() from public,anon,authenticated;
revoke all on function public.loans_change(bigint,text,integer) from public,anon,authenticated;
grant execute on function public.loans_list() to authenticated;
grant execute on function public.loans_change(bigint,text,integer) to authenticated;

CREATE OR REPLACE FUNCTION public.reserve_book(p_book_id bigint)
 RETURNS bigint
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_user uuid := auth.uid(); v_copy bigint; v_res_id bigint;
begin
  if v_user is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean,false) then
    raise exception 'Sign in with a verified user account before reserving' using errcode='42501';
  end if;
  if p_book_id is null or not exists (select 1 from public.books where id=p_book_id) then
    raise exception 'Unknown book' using errcode='22023';
  end if;
  -- Serialize reservations for a given book to prevent overbooking and races.
  perform pg_advisory_xact_lock(64231,p_book_id::integer);
  if exists(select 1 from public.reservations where user_id=v_user and book_id=p_book_id and status in ('active','borrowed')) then
    raise exception 'This book is already reserved by your account' using errcode='23505';
  end if;
  select id into v_copy from public.copies
    where book_id=p_book_id and status='available'
    order by id asc limit 1 for update;
  if v_copy is null then
    raise exception 'No available copies' using errcode='P0001';
  end if;
  update public.copies set status='reserved' where id=v_copy;
  insert into public.reservations(user_id,book_id,copy_id) values (v_user,p_book_id,v_copy)
    returning id into v_res_id;
  return v_res_id;
end $function$;

CREATE OR REPLACE FUNCTION public.stage4_admin_set_copy_status(p_copy_id bigint, p_status text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_current text;
begin
  perform public.stage4_require_admin();
  if p_status not in ('available','borrowed') then
    raise exception 'Only available or borrowed status can be set directly' using errcode='22023';
  end if;
  select status into v_current from public.copies where id=p_copy_id for update;
  if v_current is null then raise exception 'Copy not found' using errcode='P0002'; end if;
  if v_current='reserved' or exists(
    select 1 from public.reservations r where r.copy_id=p_copy_id and r.status in ('active','borrowed')
  ) then
    raise exception 'Use loan workflow for active reservations and loans' using errcode='42501';
  end if;
  update public.copies set status=p_status where id=p_copy_id;
end $function$;

-- Existing grants on replaced functions are preserved.
commit;
