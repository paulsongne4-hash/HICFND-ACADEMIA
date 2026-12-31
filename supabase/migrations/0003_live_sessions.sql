-- HICFND ACADEMIA — séances live en salle + signalisation WebRTC
-- (à appliquer dans Supabase SQL Editor ; idempotent, ré-exécutable)
-- Aucun service tiers : la signalisation passe par live_signals,
-- lue/écrite uniquement par le serveur (service_role) après
-- vérification d'accès à la salle dans /api/live et /api/live/signal.
create extension if not exists pgcrypto;

create table if not exists live_sessions (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  titre text not null check (char_length(titre) between 1 and 160),
  debut timestamptz not null,
  duree_min integer not null default 60 check (duree_min between 5 and 480),
  statut text not null default 'programme'
    check (statut in ('programme','en_direct','termine','annule')),
  created_at timestamptz not null default now(),
  started_at timestamptz,
  ended_at timestamptz
);

create table if not exists live_signals (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references live_sessions(id) on delete cascade,
  from_id text not null check (char_length(from_id) between 1 and 64),
  to_id text not null check (char_length(to_id) between 1 and 64),
  type text not null check (char_length(type) between 1 and 32),
  payload jsonb,
  created_at timestamptz not null default now()
);

create index if not exists live_sessions_course_debut_idx
  on live_sessions (course_id, debut desc);
create index if not exists live_sessions_statut_debut_idx
  on live_sessions (statut, debut);
create index if not exists live_signals_session_to_created_idx
  on live_signals (session_id, to_id, created_at);
create index if not exists live_signals_session_created_idx
  on live_signals (session_id, created_at);

-- RLS activé, aucune policy publique : accès serveur uniquement
-- (service_role contourne la RLS), comme messages (0002).
alter table live_sessions enable row level security;
alter table live_signals enable row level security;
