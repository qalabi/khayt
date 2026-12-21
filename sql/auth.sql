-- خيط + المنتدى: تسجيل دخول حقيقي على سوبابيز
-- القراية مفتوحة للكل. الكتابة والتفاعل بحساب مسجّل بس.
-- الرسايل القديمة بتتعلّم «ضيف» ومبتتحذفش.

-- 1) الرسايل: صاحب الحساب + علامة الضيف
alter table public.khayt_messages add column if not exists user_id uuid references auth.users(id) on delete set null;
alter table public.khayt_messages add column if not exists is_guest boolean not null default false;
update public.khayt_messages set is_guest = true where user_id is null;

alter table public.khayt_reactions add column if not exists user_id uuid references auth.users(id) on delete cascade;

-- 2) البروفايل
create table if not exists public.khayt_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);
alter table public.khayt_profiles enable row level security;
drop policy if exists khayt_profiles_read on public.khayt_profiles;
create policy khayt_profiles_read on public.khayt_profiles for select using (true);
drop policy if exists khayt_profiles_insert on public.khayt_profiles;
create policy khayt_profiles_insert on public.khayt_profiles for insert to authenticated with check (auth.uid() = id);
drop policy if exists khayt_profiles_update on public.khayt_profiles;
create policy khayt_profiles_update on public.khayt_profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create or replace function public.khayt_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.khayt_profiles (id, display_name)
  values (new.id, coalesce(nullif(new.raw_user_meta_data->>'display_name',''), nullif(new.raw_user_meta_data->>'full_name',''), split_part(new.email,'@',1)))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists khayt_new_user_trg on auth.users;
create trigger khayt_new_user_trg after insert on auth.users for each row execute function public.khayt_new_user();

-- 3) سياسات الرسايل: قراية للكل، كتابة بحساب
alter table public.khayt_messages enable row level security;
do $$ declare p record; begin
  for p in select policyname from pg_policies where schemaname='public' and tablename='khayt_messages' loop
    execute format('drop policy %I on public.khayt_messages', p.policyname);
  end loop;
end $$;
create policy khayt_messages_read on public.khayt_messages for select using (true);
create policy khayt_messages_insert on public.khayt_messages for insert to authenticated with check (user_id = auth.uid() and is_guest = false);
create policy khayt_messages_delete on public.khayt_messages for delete to authenticated using (user_id = auth.uid());

-- 4) التفاعلات: قراية للكل، تفاعل بحساب
alter table public.khayt_reactions enable row level security;
do $$ declare p record; begin
  for p in select policyname from pg_policies where schemaname='public' and tablename='khayt_reactions' loop
    execute format('drop policy %I on public.khayt_reactions', p.policyname);
  end loop;
end $$;
create policy khayt_reactions_read on public.khayt_reactions for select using (true);
create policy khayt_reactions_insert on public.khayt_reactions for insert to authenticated with check (user_id = auth.uid());
create policy khayt_reactions_delete on public.khayt_reactions for delete to authenticated using (user_id = auth.uid());

-- 5) الحماية: حد للسرعة + منع الروابط في أول ٣ رسايل
create or replace function public.khayt_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare recent int; total int;
begin
  if new.user_id is null or new.user_id <> auth.uid() then
    raise exception 'AUTH_REQUIRED';
  end if;
  select count(*) into recent from public.khayt_messages
    where user_id = new.user_id and created_at > now() - interval '60 seconds';
  if recent >= 8 then raise exception 'RATE_LIMIT'; end if;
  if new.body ~* '(https?://|www\.)' then
    select count(*) into total from public.khayt_messages where user_id = new.user_id;
    if total < 3 then raise exception 'NO_LINKS_EARLY'; end if;
  end if;
  new.author := coalesce((select display_name from public.khayt_profiles where id = new.user_id), new.author, 'عضو');
  new.is_guest := false;
  return new;
end $$;
drop trigger if exists khayt_guard_trg on public.khayt_messages;
create trigger khayt_guard_trg before insert on public.khayt_messages for each row execute function public.khayt_guard();

-- 6) الغرف: قراية للكل، إنشاء غرفة بحساب
alter table public.khayt_rooms enable row level security;
do $$ declare p record; begin
  for p in select policyname from pg_policies where schemaname='public' and tablename='khayt_rooms' loop
    if p.policyname <> 'khayt_rooms_read' then execute format('drop policy %I on public.khayt_rooms', p.policyname); end if;
  end loop;
end $$;
drop policy if exists khayt_rooms_read on public.khayt_rooms;
create policy khayt_rooms_read on public.khayt_rooms for select using (true);
create policy khayt_rooms_insert on public.khayt_rooms for insert to authenticated with check (true);
