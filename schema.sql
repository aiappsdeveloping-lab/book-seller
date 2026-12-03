create extension if not exists "pgcrypto";
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  type text not null check (type in ('sale','purchase')),
  date date not null default current_date,
  party text not null,
  book text not null,
  qty integer not null check (qty > 0),
  cost numeric(12,2) not null default 0,
  price numeric(12,2) not null default 0,
  invoice text,
  receipt_url text,
  created_at timestamptz not null default now()
);
create table if not exists public.receipts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  mime_type text not null,
  drive_file_id text not null,
  web_view_link text,
  created_at timestamptz not null default now()
);
alter table public.transactions enable row level security;
alter table public.receipts enable row level security;
create policy "Users manage own transactions" on public.transactions for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy "Users manage own receipts" on public.receipts for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
