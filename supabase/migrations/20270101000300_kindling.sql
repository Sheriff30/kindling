-- Kindling, in its own schema: the Supabase project is shared by the portfolio's apps.
create schema if not exists kindling;
grant usage on schema kindling to authenticated, service_role;

create table kindling.habits (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  colour smallint not null default 1 check (colour between 1 and 6),
  -- How many days a week. Seven is every day.
  goal smallint not null default 7 check (goal between 1 and 7),
  created_at timestamptz not null default clock_timestamp()
);
-- A day it was done, by the calendar of whoever did it.
create table kindling.marks (
  habit_id uuid not null references kindling.habits (id) on delete cascade,
  day date not null check (day > '2000-01-01'),
  primary key (habit_id, day)
);
create index habits_owner_id_idx on kindling.habits (owner_id, created_at);

alter table kindling.habits enable row level security;
alter table kindling.marks enable row level security;
grant select, delete, insert (name, colour, goal), update (name, colour, goal) on kindling.habits to authenticated;
grant select, insert, delete on kindling.marks to authenticated;
grant all on all tables in schema kindling to service_role;

create policy "People keep their habits" on kindling.habits for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "People mark their habits" on kindling.marks for all to authenticated
  using (exists (select 1 from kindling.habits h where h.id = habit_id and h.owner_id = (select auth.uid())))
  with check (day <= current_date + 1 and exists (select 1 from kindling.habits h where h.id = habit_id and h.owner_id = (select auth.uid())));

create function kindling.limit_habits() returns trigger language plpgsql set search_path = '' as $$
begin
  if (select count(*) from kindling.habits where owner_id = new.owner_id) >= 40 then
    raise exception 'Too many habits' using errcode = '54000';
  end if;
  return new;
end $$;
create trigger limit_habits before insert on kindling.habits for each row execute function kindling.limit_habits();

-- Sample data for someone trying the app without an account: five months of it, with a gap here and there. Once each.
create function kindling.fill_demo(language text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  h record;
  made uuid;
begin
  if me is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  if exists (select 1 from kindling.habits where owner_id = me) then return; end if;
  for h in select * from (values
    ('Read ten pages', 'قراءة عشر صفحات', 1, 7, 23, 0.86, true),
    ('Walk before work', 'المشي قبل العمل', 3, 7, 9, 0.74, false),
    ('Strength training', 'تمرين القوة', 5, 3, 40, 0.45, false),
    ('Practise the oud', 'التدرب على العود', 4, 5, 16, 0.7, true),
    ('Phone out of the bedroom', 'الهاتف خارج غرفة النوم', 2, 7, 4, 0.55, false)
  ) v (name, name_ar, colour, goal, run, odds, today) loop
    insert into kindling.habits (owner_id, name, colour, goal)
    values (me, case when language = 'ar' then h.name_ar else h.name end, h.colour, h.goal) returning id into made;
    insert into kindling.marks (habit_id, day)
    select made, current_date - ago from generate_series(case when h.today then 0 else 1 end, 150) ago
    where case
      when h.goal = 7 and ago <= h.run then true
      when h.goal = 7 and ago = h.run + 1 then false
      -- The same days each time: whether a day counts comes from the day itself.
      else (hashtext(h.name || (current_date - ago)::text) & 1023) / 1023.0 < h.odds
    end;
  end loop;
end $$;
revoke execute on all functions in schema kindling from public, anon;
grant execute on function kindling.fill_demo to authenticated;
