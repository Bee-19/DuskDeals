-- ============================================================
-- Run ONCE in Supabase -> SQL Editor, AFTER `npx prisma migrate dev`.
-- OWNER: Nouman
-- ============================================================

-- 1) AUTH TRIGGER
-- When someone signs up (email or Google), Supabase adds a row to auth.users.
-- This trigger copies that person into our own public."User" table.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public."User" (id, email, name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2) BACKFILL: users who signed up before the trigger existed
insert into public."User" (id, email, name)
select id, email, coalesce(raw_user_meta_data ->> 'full_name', raw_user_meta_data ->> 'name')
from auth.users
on conflict (id) do nothing;

-- 3) SECURITY: turn on Row Level Security on our tables.
-- Our app talks to the database through Prisma (server only), which is not
-- affected by RLS. This blocks anyone from reading our tables directly with
-- the public anon key through the Supabase REST API.
alter table public."User"            enable row level security;
alter table public."Shop"            enable row level security;
alter table public."Listing"         enable row level security;
alter table public."ListingTemplate" enable row level security;
alter table public."Order"           enable row level security;
alter table public."OrderItem"       enable row level security;

-- TEST: sign up with a new email -> Table Editor -> "User" -> your row is there.
