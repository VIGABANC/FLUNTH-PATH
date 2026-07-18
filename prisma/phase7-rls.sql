-- Phase 7 private audio storage and RLS policies for Supabase.
-- Run in the Supabase SQL editor after Prisma schema deployment.

insert into storage.buckets (id, name, public)
values
  ('speaking-recordings', 'speaking-recordings', false),
  ('listening-audio', 'listening-audio', false)
on conflict (id) do update set public = false;

alter table public.audio_assets enable row level security;
alter table public.speaking_submissions enable row level security;
alter table public.speech_transcripts enable row level security;
alter table public.speaking_assessments enable row level security;
alter table public.speaking_feedback_reports enable row level security;
alter table public.listening_attempts enable row level security;
alter table public.listening_responses enable row level security;

drop policy if exists "Learners own audio assets" on public.audio_assets;
create policy "Learners own audio assets"
on public.audio_assets
for select
using (
  owner_id = auth.uid()::text
  or access_level = 'PRIVATE_LEARNING'
);

drop policy if exists "Learners own speaking submissions" on public.speaking_submissions;
create policy "Learners own speaking submissions"
on public.speaking_submissions
for all
using (user_id = auth.uid()::text)
with check (user_id = auth.uid()::text);

drop policy if exists "Learners own transcripts" on public.speech_transcripts;
create policy "Learners own transcripts"
on public.speech_transcripts
for select
using (
  exists (
    select 1 from public.speaking_submissions s
    where s.id = submission_id and s.user_id = auth.uid()::text
  )
);

drop policy if exists "Learners own speaking assessments" on public.speaking_assessments;
create policy "Learners own speaking assessments"
on public.speaking_assessments
for select
using (
  exists (
    select 1 from public.speaking_submissions s
    where s.id = submission_id and s.user_id = auth.uid()::text
  )
);

drop policy if exists "Learners own speaking reports" on public.speaking_feedback_reports;
create policy "Learners own speaking reports"
on public.speaking_feedback_reports
for select
using (
  exists (
    select 1 from public.speaking_submissions s
    where s.id = submission_id and s.user_id = auth.uid()::text
  )
);

drop policy if exists "Learners own listening attempts" on public.listening_attempts;
create policy "Learners own listening attempts"
on public.listening_attempts
for all
using (user_id = auth.uid()::text)
with check (user_id = auth.uid()::text);

drop policy if exists "Learners own listening responses" on public.listening_responses;
create policy "Learners own listening responses"
on public.listening_responses
for all
using (
  exists (
    select 1 from public.listening_attempts a
    where a.id = attempt_id and a.user_id = auth.uid()::text
  )
)
with check (
  exists (
    select 1 from public.listening_attempts a
    where a.id = attempt_id and a.user_id = auth.uid()::text
  )
);

drop policy if exists "Users upload only their own recordings" on storage.objects;
create policy "Users upload only their own recordings"
on storage.objects
for insert
with check (
  bucket_id = 'speaking-recordings'
  and split_part(name, '/', 1) = auth.uid()::text
);

drop policy if exists "Users read only their own recordings" on storage.objects;
create policy "Users read only their own recordings"
on storage.objects
for select
using (
  bucket_id = 'speaking-recordings'
  and split_part(name, '/', 1) = auth.uid()::text
);

drop policy if exists "Users delete only their own recordings" on storage.objects;
create policy "Users delete only their own recordings"
on storage.objects
for delete
using (
  bucket_id = 'speaking-recordings'
  and split_part(name, '/', 1) = auth.uid()::text
);

-- No default editor/admin policy is created for speaking recordings.
-- Human review should be implemented by a separate consented workflow and time-limited grant table.
