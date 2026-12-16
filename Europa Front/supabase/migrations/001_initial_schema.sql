create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  start_date date,
  end_date date,
  base_currency text not null default 'EUR',
  budget numeric(12,2),
  created_at timestamptz not null default now()
);

create table if not exists public.trip_members (
  trip_id uuid not null references public.trips(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('owner','editor','viewer')),
  primary key (trip_id, user_id)
);

create table if not exists public.stops (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  city text not null,
  country text,
  latitude double precision,
  longitude double precision,
  start_date date,
  end_date date,
  sort_order integer not null default 0
);

create table if not exists public.transportation (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  stop_id uuid references public.stops(id) on delete set null,
  type text not null,
  origin text,
  destination text,
  departure_at timestamptz,
  arrival_at timestamptz,
  reference text
);

create table if not exists public.accommodations (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  stop_id uuid references public.stops(id) on delete set null,
  name text not null,
  address text,
  check_in timestamptz,
  check_out timestamptz,
  reservation_reference text
);

create table if not exists public.places (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  stop_id uuid references public.stops(id) on delete cascade,
  name text not null,
  category text not null,
  status text not null default 'want',
  latitude double precision,
  longitude double precision
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  stop_id uuid references public.stops(id) on delete set null,
  paid_by uuid not null references public.profiles(id),
  amount numeric(12,2) not null,
  currency text not null,
  category text not null,
  description text,
  spent_at date not null default current_date
);

create table if not exists public.expense_splits (
  expense_id uuid not null references public.expenses(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount numeric(12,2) not null,
  primary key (expense_id, user_id)
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  title text not null,
  type text not null,
  details jsonb not null default '{}'::jsonb,
  file_path text,
  created_at timestamptz not null default now()
);

create table if not exists public.checklist_templates (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete cascade,
  name text not null
);

create table if not exists public.checklist_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid references public.trips(id) on delete cascade,
  template_id uuid references public.checklist_templates(id) on delete cascade,
  label text not null,
  completed boolean not null default false
);

create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  entry_date date not null,
  title text,
  content text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.trips enable row level security;
alter table public.trip_members enable row level security;
alter table public.stops enable row level security;
alter table public.transportation enable row level security;
alter table public.accommodations enable row level security;
alter table public.places enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_splits enable row level security;
alter table public.documents enable row level security;
alter table public.checklist_templates enable row level security;
alter table public.checklist_items enable row level security;
alter table public.journal_entries enable row level security;

create policy "profiles own record" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "trip members read" on public.trips for select using (exists (select 1 from public.trip_members m where m.trip_id = trips.id and m.user_id = auth.uid()));
create policy "trip owners insert" on public.trips for insert with check (owner_id = auth.uid());
create policy "trip editors update" on public.trips for update using (exists (select 1 from public.trip_members m where m.trip_id = trips.id and m.user_id = auth.uid() and m.role in ('owner','editor')));
create policy "trip owners delete" on public.trips for delete using (owner_id = auth.uid());

create policy "trip_members visible" on public.trip_members for select using (exists (select 1 from public.trip_members m where m.trip_id = trip_members.trip_id and m.user_id = auth.uid()));
create policy "trip owners manage members" on public.trip_members for all using (exists (select 1 from public.trip_members m where m.trip_id = trip_members.trip_id and m.user_id = auth.uid() and m.role = 'owner')) with check (exists (select 1 from public.trip_members m where m.trip_id = trip_members.trip_id and m.user_id = auth.uid() and m.role = 'owner'));

create policy "shared trip content" on public.stops for all using (exists (select 1 from public.trip_members m where m.trip_id = stops.trip_id and m.user_id = auth.uid())) with check (exists (select 1 from public.trip_members m where m.trip_id = stops.trip_id and m.user_id = auth.uid() and m.role in ('owner','editor')));
create policy "transportation shared" on public.transportation for all using (exists (select 1 from public.trip_members m where m.trip_id = transportation.trip_id and m.user_id = auth.uid())) with check (exists (select 1 from public.trip_members m where m.trip_id = transportation.trip_id and m.user_id = auth.uid() and m.role in ('owner','editor')));
create policy "accommodations shared" on public.accommodations for all using (exists (select 1 from public.trip_members m where m.trip_id = accommodations.trip_id and m.user_id = auth.uid())) with check (exists (select 1 from public.trip_members m where m.trip_id = accommodations.trip_id and m.user_id = auth.uid() and m.role in ('owner','editor')));
create policy "places shared" on public.places for all using (exists (select 1 from public.trip_members m where m.trip_id = places.trip_id and m.user_id = auth.uid())) with check (exists (select 1 from public.trip_members m where m.trip_id = places.trip_id and m.user_id = auth.uid() and m.role in ('owner','editor')));
create policy "expenses shared" on public.expenses for all using (exists (select 1 from public.trip_members m where m.trip_id = expenses.trip_id and m.user_id = auth.uid())) with check (exists (select 1 from public.trip_members m where m.trip_id = expenses.trip_id and m.user_id = auth.uid() and m.role in ('owner','editor')));
create policy "expense splits shared" on public.expense_splits for all using (exists (select 1 from public.expenses e join public.trip_members m on m.trip_id = e.trip_id where e.id = expense_splits.expense_id and m.user_id = auth.uid())) with check (exists (select 1 from public.expenses e join public.trip_members m on m.trip_id = e.trip_id where e.id = expense_splits.expense_id and m.user_id = auth.uid() and m.role in ('owner','editor')));
create policy "documents shared" on public.documents for all using (exists (select 1 from public.trip_members m where m.trip_id = documents.trip_id and m.user_id = auth.uid())) with check (exists (select 1 from public.trip_members m where m.trip_id = documents.trip_id and m.user_id = auth.uid() and m.role in ('owner','editor')));
create policy "templates own" on public.checklist_templates for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "checklists shared" on public.checklist_items for all using (trip_id is not null and exists (select 1 from public.trip_members m where m.trip_id = checklist_items.trip_id and m.user_id = auth.uid())) with check (trip_id is not null and exists (select 1 from public.trip_members m where m.trip_id = checklist_items.trip_id and m.user_id = auth.uid() and m.role in ('owner','editor')));
create policy "journal shared" on public.journal_entries for all using (exists (select 1 from public.trip_members m where m.trip_id = journal_entries.trip_id and m.user_id = auth.uid())) with check (exists (select 1 from public.trip_members m where m.trip_id = journal_entries.trip_id and m.user_id = auth.uid() and m.role in ('owner','editor')));
