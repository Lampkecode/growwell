-- Run this in your Supabase project's SQL editor (supabase.com → SQL Editor)

create table public.children (
  id          uuid primary key default gen_random_uuid(),
  parent_id   uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  birth_date  date not null,
  weight_kg   numeric(5, 2) not null,
  created_at  timestamptz not null default now()
);

-- Row Level Security: users can only see and edit their own children
alter table public.children enable row level security;

create policy "Users manage their own children"
  on public.children
  for all
  using (auth.uid() = parent_id)
  with check (auth.uid() = parent_id);
