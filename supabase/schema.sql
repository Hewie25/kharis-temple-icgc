-- Run in the Supabase SQL Editor. Safe to re-run after a successful run.

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  role text not null default 'member'
    check (role in ('member', 'media', 'admin', 'pastor'))
);

create table if not exists public.sermons (
  id bigint generated always as identity primary key,
  title text not null,
  category text not null default 'Sermon'
    check (category in ('Sermon', 'Worship', 'Song Ministration')),
  speaker text,
  preached_on date,
  youtube_url text,
  audio_url text,
  created_at timestamptz not null default now()
);

alter table public.sermons
  add column if not exists category text not null default 'Sermon';

create table if not exists public.events (
  id bigint generated always as identity primary key,
  title text not null,
  date_text text,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.testimonies (
  id bigint generated always as identity primary key,
  name text,
  body text not null,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.quizzes (
  id bigint generated always as identity primary key,
  title text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.quiz_questions (
  id bigint generated always as identity primary key,
  quiz_id bigint not null references public.quizzes on delete cascade,
  question text not null,
  options jsonb not null
    check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) >= 2),
  answer int not null check (answer >= 0 and answer < jsonb_array_length(options))
);

create table if not exists public.quiz_scores (
  id bigint generated always as identity primary key,
  quiz_id bigint not null references public.quizzes on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  name text,
  score int not null check (score >= 0),
  total int not null check (total > 0 and score <= total),
  created_at timestamptz not null default now(),
  unique (quiz_id, user_id)
);

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('Suggestion', 'Prayer Topic')),
  name text,
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.sermons enable row level security;
alter table public.events enable row level security;
alter table public.testimonies enable row level security;
alter table public.quizzes enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_scores enable row level security;
alter table public.messages enable row level security;

create or replace function public.is_staff()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role <> 'member'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

drop trigger if exists on_signup on auth.users;
create trigger on_signup
  after insert on auth.users
  for each row execute function public.handle_new_user();

drop policy if exists "own or staff" on public.profiles;
create policy "own or staff" on public.profiles
  for select using (id = (select auth.uid()) or (select public.is_staff()));

drop policy if exists "public read" on public.sermons;
create policy "public read" on public.sermons
  for select using (true);
drop policy if exists "staff write" on public.sermons;
create policy "staff write" on public.sermons
  for all using ((select public.is_staff()))
  with check ((select public.is_staff()));

drop policy if exists "public read" on public.events;
create policy "public read" on public.events
  for select using (true);
drop policy if exists "staff write" on public.events;
create policy "staff write" on public.events
  for all using ((select public.is_staff()))
  with check ((select public.is_staff()));

drop policy if exists "approved or staff" on public.testimonies;
create policy "approved or staff" on public.testimonies
  for select using (approved or (select public.is_staff()));
drop policy if exists "anyone can submit" on public.testimonies;
create policy "anyone can submit" on public.testimonies
  for insert to anon, authenticated
  with check (approved = false);
drop policy if exists "staff manage" on public.testimonies;
create policy "staff manage" on public.testimonies
  for all using ((select public.is_staff()))
  with check ((select public.is_staff()));

drop policy if exists "public read" on public.quizzes;
create policy "public read" on public.quizzes
  for select using (true);
drop policy if exists "staff write" on public.quizzes;
create policy "staff write" on public.quizzes
  for all using ((select public.is_staff()))
  with check ((select public.is_staff()));

drop policy if exists "public read" on public.quiz_questions;
create policy "public read" on public.quiz_questions
  for select using (true);
drop policy if exists "staff only" on public.quiz_questions;
create policy "staff only" on public.quiz_questions
  for all using ((select public.is_staff()))
  with check ((select public.is_staff()));

drop policy if exists "scores are public" on public.quiz_scores;
drop policy if exists "own score" on public.quiz_scores;
create policy "own score" on public.quiz_scores
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "anyone can send" on public.messages;
create policy "anyone can send" on public.messages
  for insert to anon, authenticated
  with check (true);
drop policy if exists "staff read" on public.messages;
create policy "staff read" on public.messages
  for select to authenticated
  using ((select public.is_staff()));
drop policy if exists "staff delete" on public.messages;
create policy "staff delete" on public.messages
  for delete to authenticated
  using ((select public.is_staff()));

revoke all on public.profiles, public.sermons, public.events, public.testimonies,
  public.quizzes, public.quiz_questions, public.quiz_scores, public.messages
  from public, anon, authenticated;
revoke all on public.quiz_public, public.quiz_leaderboard
  from public, anon, authenticated;

grant usage on schema public to anon, authenticated;
grant select on public.sermons, public.events, public.quizzes to anon, authenticated;
grant insert, update, delete on public.sermons, public.events, public.quizzes to authenticated;
grant select, insert, update, delete on public.testimonies to anon, authenticated;
grant select on public.profiles to authenticated;
revoke all on public.quiz_questions from public, anon, authenticated;
revoke select (id, quiz_id, question, options, answer)
  on public.quiz_questions from public, anon, authenticated;
grant select (id, quiz_id, question, options)
  on public.quiz_questions to anon, authenticated;
grant insert, update, delete on public.quiz_questions to authenticated;
grant select (quiz_id, user_id, score, total)
  on public.quiz_scores to authenticated;
grant insert on public.messages to anon, authenticated;
grant select, delete on public.messages to authenticated;

-- This invoker view can read only columns granted above, never the answer column.
create or replace view public.quiz_public
with (security_invoker = true)
as
  select id, quiz_id, question, options
  from public.quiz_questions;
grant select on public.quiz_public to anon, authenticated;

-- Deliberately expose only leaderboard fields; user IDs remain private.
create or replace view public.quiz_leaderboard
with (security_invoker = false)
as
  select id, quiz_id, name, score, total, created_at
  from public.quiz_scores;
grant select on public.quiz_leaderboard to anon, authenticated;

create or replace function public.submit_quiz(p_quiz bigint, p_answers int[])
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  s int;
  t int;
  n text;
begin
  if (select auth.uid()) is null then
    raise exception 'Sign in to play';
  end if;

  select count(*) into t
  from public.quiz_questions
  where quiz_id = p_quiz;

  if t = 0 or p_answers is null or cardinality(p_answers) <> t then
    raise exception 'Submit one answer for every quiz question';
  end if;

  select count(*) into s
  from (
    select answer, row_number() over (order by id) as rn
    from public.quiz_questions
    where quiz_id = p_quiz
  ) q
  where p_answers[q.rn] = q.answer;

  select full_name into n
  from public.profiles
  where id = (select auth.uid());

  insert into public.quiz_scores (quiz_id, user_id, name, score, total)
  values (p_quiz, (select auth.uid()), coalesce(n, 'Member'), s, t);

  return s;
end;
$$;
revoke all on function public.submit_quiz(bigint, int[]) from public, anon;
grant execute on function public.submit_quiz(bigint, int[]) to authenticated;

create or replace function public.publish_quiz(p_title text, p_questions jsonb)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  quiz_id bigint;
  item jsonb;
  option_value jsonb;
  question_count int;
  option_count int;
  answer_index int;
begin
  if (select auth.uid()) is null or not (select public.is_staff()) then
    raise exception 'Staff access required';
  end if;

  if p_title is null or char_length(trim(p_title)) not between 1 and 120 then
    raise exception 'Quiz title must be between 1 and 120 characters';
  end if;
  if jsonb_typeof(p_questions) is distinct from 'array' then
    raise exception 'Quiz questions must be an array';
  end if;

  question_count := jsonb_array_length(p_questions);
  if question_count < 1 or question_count > 100 then
    raise exception 'A quiz must contain between 1 and 100 questions';
  end if;

  for item in select value from jsonb_array_elements(p_questions)
  loop
    if jsonb_typeof(item) is distinct from 'object'
      or jsonb_typeof(item -> 'question') is distinct from 'string'
      or char_length(trim(item ->> 'question')) not between 1 and 500
      or jsonb_typeof(item -> 'options') is distinct from 'array'
      or jsonb_typeof(item -> 'answer') is distinct from 'number'
      or (item ->> 'answer') !~ '^\d+$'
    then
      raise exception 'Each question must include valid question, options, and answer fields';
    end if;

    option_count := jsonb_array_length(item -> 'options');
    answer_index := (item ->> 'answer')::int;
    if option_count < 2 or option_count > 12
      or answer_index < 0 or answer_index >= option_count
    then
      raise exception 'Each question needs 2 to 12 options and one valid answer';
    end if;

    for option_value in select value from jsonb_array_elements(item -> 'options')
    loop
      if jsonb_typeof(option_value) is distinct from 'string'
        or char_length(trim(option_value #>> '{}')) not between 1 and 300
      then
        raise exception 'Answer options must be non-empty strings under 300 characters';
      end if;
    end loop;
  end loop;

  insert into public.quizzes (title)
  values (trim(p_title))
  returning id into quiz_id;

  insert into public.quiz_questions (quiz_id, question, options, answer)
  select
    quiz_id,
    item ->> 'question',
    item -> 'options',
    (item ->> 'answer')::int
  from jsonb_array_elements(p_questions) as questions(item);

  return quiz_id;
end;
$$;
revoke all on function public.publish_quiz(text, jsonb) from public, anon;
grant execute on function public.publish_quiz(text, jsonb) to authenticated;

insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "media read" on storage.objects;
create policy "media read" on storage.objects
  for select using (bucket_id = 'media');
drop policy if exists "staff upload" on storage.objects;
create policy "staff upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_staff()));

  update profiles set role = 'pastor' where id = (select id from auth.users where email = 'hubertsackey60@gmail.com');

-- Promote the first pastor manually after signup:
-- update public.profiles
-- set role = 'pastor'
-- where id = (select id from auth.users where email = 'YOUR_EMAIL');
