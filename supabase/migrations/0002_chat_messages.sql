-- HICFND ACADEMIA — chat des membres (à appliquer dans Supabase SQL Editor)
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  salon text not null default 'general',
  profile_id uuid references profiles(id) on delete set null,
  auteur text not null,
  texte text not null check (char_length(texte) between 1 and 2000),
  created_at timestamptz not null default now()
);
alter table messages enable row level security;
-- Aucune policy publique : lecture/écriture uniquement via le serveur
-- (service_role) après vérification de session dans /api/chat.
create index if not exists messages_salon_created_idx
  on messages (salon, created_at desc);
