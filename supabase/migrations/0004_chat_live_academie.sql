-- HICFND ACADEMIA — lot C : chat (réponses, épinglage, signalements)
-- + séances live (description, séance pour toute l'académie).
-- À appliquer dans Supabase SQL Editor. Idempotent, ré-exécutable.
-- Le code tolère l'absence de cette migration (fallback honnête),
-- mais réponses/épinglage/signalements/description/académie entière
-- ne deviennent pleinement actifs qu'après application.

-- 1) Chat : réponses + épinglage (admin)
alter table messages
  add column if not exists reply_to uuid references messages(id) on delete set null;
alter table messages
  add column if not exists pinned boolean not null default false;
create index if not exists messages_reply_to_idx on messages (reply_to);
create index if not exists messages_salon_pinned_idx
  on messages (salon, pinned, created_at desc);

-- 2) Chat : signalements de messages
create table if not exists message_reports (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references messages(id) on delete cascade,
  reporter_id uuid references profiles(id) on delete set null,
  motif text check (motif is null or char_length(motif) <= 500),
  statut text not null default 'nouveau'
    check (statut in ('nouveau','traite','ignore')),
  created_at timestamptz not null default now()
);
create unique index if not exists message_reports_unique_idx
  on message_reports (message_id, reporter_id)
  where reporter_id is not null;
create index if not exists message_reports_statut_idx
  on message_reports (statut, created_at desc);
alter table message_reports enable row level security;
-- Aucune policy publique : accès serveur uniquement (service_role),
-- comme messages (0002) et live_sessions (0003).

-- 3) Live : description de séance
alter table live_sessions
  add column if not exists description text
  check (description is null or char_length(description) <= 2000);

-- 4) Live : séance pour toute l'académie (course_id NULL =
-- visible par tout élève inscrit connecté, banni refusé)
alter table live_sessions alter column course_id drop not null;
create index if not exists live_sessions_academie_idx
  on live_sessions (statut, debut) where course_id is null;
