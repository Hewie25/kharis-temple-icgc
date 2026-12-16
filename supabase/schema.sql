-- Supabase: SQL Editor > New query > paste all > Run.
create table profiles (id uuid primary key references auth.users on delete cascade, full_name text,
  role text not null default 'member' check (role in ('member','media','admin','pastor')));
create function is_staff() returns boolean language sql security definer stable set search_path = '' as
$$ select exists(select 1 from public.profiles where id = auth.uid() and role <> 'member') $$;
create function handle_new_user() returns trigger language plpgsql security definer set search_path = '' as
$$ begin insert into public.profiles(id, full_name) values (new.id, new.raw_user_meta_data->>'full_name'); return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function handle_new_user();

create table sermons (id bigint generated always as identity primary key, title text not null, category text not null default 'Sermon' check (category in ('Sermon','Worship','Song Ministration')), speaker text, preached_on date, youtube_url text, audio_url text, created_at timestamptz default now());
create table events (id bigint generated always as identity primary key, title text not null, date_text text, description text, created_at timestamptz default now());
create table testimonies (id bigint generated always as identity primary key, name text, body text not null, approved boolean default false, created_at timestamptz default now());
create table quizzes (id bigint generated always as identity primary key, title text not null, created_at timestamptz default now());
create table quiz_questions (id bigint generated always as identity primary key, quiz_id bigint references quizzes on delete cascade, question text not null, options jsonb not null, answer int not null);
create table quiz_scores (id bigint generated always as identity primary key, quiz_id bigint references quizzes on delete cascade, user_id uuid references auth.users on delete cascade, name text, score int, total int, created_at timestamptz default now(), unique (quiz_id, user_id));

do $$ declare t text; begin
  foreach t in array array['profiles','sermons','events','testimonies','quizzes','quiz_questions','quiz_scores'] loop
    execute format('alter table %I enable row level security', t);
  end loop;
  foreach t in array array['sermons','events','quizzes'] loop
    execute format('create policy "public read" on %I for select using (true)', t);
    execute format('create policy "staff write" on %I for all using (is_staff()) with check (is_staff())', t);
  end loop;
end $$;

create policy "own or staff" on profiles for select using (id = auth.uid() or is_staff());
create policy "approved or staff" on testimonies for select using (approved or is_staff());
create policy "anyone can submit" on testimonies for insert with check (approved = false);
create policy "staff manage" on testimonies for all using (is_staff()) with check (is_staff());
create policy "staff only" on quiz_questions for all using (is_staff()) with check (is_staff());
create policy "scores are public" on quiz_scores for select using (true);  -- inserts only through submit_quiz()

-- Players see questions but never the answers.
create view quiz_public as select id, quiz_id, question, options from quiz_questions;
grant select on quiz_public to anon, authenticated;

-- Scoring happens on the server so answers can't be read from the browser.
create function submit_quiz(p_quiz bigint, p_answers int[]) returns int language plpgsql security definer set search_path = '' as $$
declare s int; t int; n text;
begin
  if auth.uid() is null then raise exception 'Sign in to play'; end if;
  select count(*) into t from public.quiz_questions where quiz_id = p_quiz;
  select count(*) into s from (select answer, row_number() over (order by id) rn from public.quiz_questions where quiz_id = p_quiz) q where p_answers[q.rn] = q.answer;
  select full_name into n from public.profiles where id = auth.uid();
  insert into public.quiz_scores(quiz_id, user_id, name, score, total) values (p_quiz, auth.uid(), coalesce(n, 'Member'), s, t);
  return s;
end $$;
revoke all on function public.submit_quiz(bigint, int[]) from public, anon;
grant execute on function public.submit_quiz(bigint, int[]) to authenticated;

insert into storage.buckets (id, name, public) values ('media', 'media', true);
create policy "media read" on storage.objects for select using (bucket_id = 'media');
create policy "staff upload" on storage.objects for insert with check (bucket_id = 'media' and is_staff());

-- Make yourself the first pastor AFTER signing up on the site:
-- update profiles set role = 'pastor' where id = (select id from auth.users where email = 'YOUR_EMAIL');

-- ===== ADDED LATER: Reach Out messages (suggestions, prayer topics). =====
-- If you already ran everything above, run ONLY this block.
create table messages (id bigint generated always as identity primary key, kind text, name text, body text not null, created_at timestamptz default now());
alter table messages enable row level security;
create policy "anyone can send" on messages for insert with check (true);
create policy "staff read" on messages for select using (is_staff());
create policy "staff delete" on messages for delete using (is_staff());

-- If the sermons table already exists, run this once: alter table sermons add column category text not null default 'Sermon' check (category in ('Sermon','Worship','Song Ministration'));
