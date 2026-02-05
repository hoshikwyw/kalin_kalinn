# Kalin kalinnn

Expo (managed) + TypeScript app with Expo Router and Supabase auth.

## Supabase setup

Create a project at [supabase.com](https://supabase.com), then run the following SQL in the SQL Editor.

```sql
-- profiles table: id uuid PK references auth.users(id) on delete cascade
-- username unique, display_name, avatar_url, created_at
-- enable RLS
-- policies: select/insert/update only where auth.uid() = id

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text,
  avatar_url text,
  created_at timestamptz default now() not null
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Optional: for "Check availability" on signup and profile (anon + authenticated)
create or replace function public.username_available(uname text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select not exists (
    select 1 from public.profiles where username = lower(trim(uname))
  );
$$;
grant execute on function public.username_available(text) to anon, authenticated;
```

## Env

Copy `.env.example` to `.env` and set:

- `EXPO_PUBLIC_SUPABASE_URL` – project URL
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` – anon key

## Run

```bash
npm install
npx expo start
```
