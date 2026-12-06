-- ============ 1. Businesses and members ============
create table public.businesses (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  created_at timestamptz not null default now()
);

create table public.members (
  business_id  uuid not null references public.businesses(id) on delete cascade,
  user_id      uuid not null references auth.users(id) on delete cascade,
  role         text not null check (role in ('owner', 'foreman', 'accountant')),
  display_name text not null default '',
  created_at   timestamptz not null default now(),
  primary key (business_id, user_id)
);

-- Is the logged-in user a member of this business?
create or replace function public.is_member(bid uuid)
returns boolean
language sql security definer stable set search_path = ''
as $$
  select exists (
    select 1 from public.members m
    where m.business_id = bid and m.user_id = auth.uid()
  );
$$;

-- Creates a business and makes the user its owner, in one go.
create or replace function public.create_business(business_name text, owner_name text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare new_id uuid;
begin
  if auth.uid() is null then
    raise exception 'not logged in';
  end if;
  insert into public.businesses (name) values (business_name) returning id into new_id;
  insert into public.members (business_id, user_id, role, display_name)
    values (new_id, auth.uid(), 'owner', owner_name);
  return new_id;
end;
$$;

-- ============ 2. The app's data ============
create table public.jobs (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name        text not null,
  client      text not null default '',
  location    text not null default '',
  price_cents bigint not null default 0,
  status      text not null default 'active' check (status in ('active', 'done')),
  created_at  date not null default current_date,
  created_by  uuid default auth.uid() references auth.users(id) on delete set null
);

create table public.workers (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name        text not null,
  role        text not null default '',
  rate_cents  bigint not null,
  active      boolean not null default true
);

create table public.attendance (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  date        date not null,
  job_id      uuid not null references public.jobs(id) on delete cascade,
  worker_id   uuid not null references public.workers(id) on delete cascade,
  rate_cents  bigint not null,
  created_by  uuid default auth.uid() references auth.users(id) on delete set null,
  unique (date, worker_id)
);

create table public.expenses (
  id           uuid primary key default gen_random_uuid(),
  business_id  uuid not null references public.businesses(id) on delete cascade,
  date         date not null,
  job_id       uuid references public.jobs(id) on delete set null,
  amount_cents bigint not null,
  category     text not null,
  supplier     text not null default '',
  photo_path   text,
  created_by   uuid default auth.uid() references auth.users(id) on delete set null
);

create table public.payments (
  id           uuid primary key default gen_random_uuid(),
  business_id  uuid not null references public.businesses(id) on delete cascade,
  date         date not null,
  job_id       uuid not null references public.jobs(id) on delete cascade,
  amount_cents bigint not null,
  note         text not null default '',
  created_by   uuid default auth.uid() references auth.users(id) on delete set null
);

create index on public.jobs (business_id);
create index on public.workers (business_id);
create index on public.attendance (business_id, date);
create index on public.attendance (job_id);
create index on public.expenses (business_id, date);
create index on public.expenses (job_id);
create index on public.payments (business_id, date);
create index on public.payments (job_id);

-- ============ 3. Security (RLS) ============
alter table public.businesses enable row level security;
alter table public.members    enable row level security;
alter table public.jobs       enable row level security;
alter table public.workers    enable row level security;
alter table public.attendance enable row level security;
alter table public.expenses   enable row level security;
alter table public.payments   enable row level security;

create policy "members see their business" on public.businesses
  for select to authenticated using (public.is_member(id));

create policy "members see their team" on public.members
  for select to authenticated using (public.is_member(business_id));

create policy "members manage jobs" on public.jobs
  for all to authenticated using (public.is_member(business_id)) with check (public.is_member(business_id));
create policy "members manage workers" on public.workers
  for all to authenticated using (public.is_member(business_id)) with check (public.is_member(business_id));
create policy "members manage attendance" on public.attendance
  for all to authenticated using (public.is_member(business_id)) with check (public.is_member(business_id));
create policy "members manage expenses" on public.expenses
  for all to authenticated using (public.is_member(business_id)) with check (public.is_member(business_id));
create policy "members manage payments" on public.payments
  for all to authenticated using (public.is_member(business_id)) with check (public.is_member(business_id));

-- ============ 4. Access ============
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke execute on function public.create_business(text, text) from public, anon;
grant execute on function public.create_business(text, text) to authenticated;
grant execute on function public.is_member(uuid) to authenticated;