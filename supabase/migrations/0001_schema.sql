-- HICFND ACADEMIA — schéma production (aucun secret)
create extension if not exists pgcrypto;

create table if not exists profiles (
  id uuid primary key,
  nom text not null,
  email text unique,
  telephone text,
  pays text,
  ville text,
  photo_url text,
  statut text not null default 'actif' check (statut in ('actif','banni')),
  certifie boolean not null default false,
  vip boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists courses (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  titre text not null,
  description text,
  prix_normal integer,
  prix_promo integer not null,
  publie boolean not null default true,
  ordre integer not null default 0
);

create table if not exists packs (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  nom text not null,
  prix integer not null,
  vip boolean not null default false
);

create table if not exists pack_courses (
  pack_id uuid references packs(id) on delete cascade,
  course_id uuid references courses(id) on delete cascade,
  primary key (pack_id, course_id)
);

create table if not exists modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid references courses(id) on delete cascade,
  titre text not null,
  ordre integer not null default 0,
  epingle boolean not null default false,
  publie boolean not null default true
);

create table if not exists lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid references modules(id) on delete cascade,
  titre text not null,
  contenu text,
  ordre integer not null default 0,
  epingle boolean not null default false,
  publie boolean not null default true
);

create table if not exists enrollments (
  profile_id uuid references profiles(id) on delete cascade,
  course_id uuid references courses(id) on delete cascade,
  source text not null check (source in ('achat','pack','vip','admin')),
  statut text not null default 'actif',
  created_at timestamptz not null default now(),
  primary key (profile_id, course_id)
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references profiles(id),
  selection jsonb not null,
  montant integer not null,
  statut text not null default 'pending'
    check (statut in ('pending','paid','failed','cancelled')),
  saspay_session_id text,
  reference text,
  charged integer,
  net_amount integer,
  created_at timestamptz not null default now()
);

create table if not exists access_codes (
  id uuid primary key default gen_random_uuid(),
  code_hash text unique not null,
  cible text not null,
  selection jsonb not null,
  profile_id uuid references profiles(id),
  revoque boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists admin_code (
  id integer primary key check (id = 1),
  hash text not null,
  tentatives integer not null default 0,
  bloque_jusqua timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists certificates (
  id uuid primary key default gen_random_uuid(),
  numero text unique not null,
  profile_id uuid references profiles(id),
  course_id uuid references courses(id),
  statut text not null default 'valide' check (statut in ('valide','revoque')),
  created_at timestamptz not null default now()
);

create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  detail text,
  created_at timestamptz not null default now()
);

-- RLS : refus par défaut, lecture publique limitée aux contenus publiés.
alter table profiles enable row level security;
alter table courses enable row level security;
alter table packs enable row level security;
alter table enrollments enable row level security;
alter table orders enable row level security;
alter table access_codes enable row level security;
alter table admin_code enable row level security;
alter table certificates enable row level security;
alter table audit_logs enable row level security;

create policy "formations publiees lisibles" on courses
  for select using (publie = true);
create policy "packs lisibles" on packs
  for select using (true);
create policy "profil personnel" on profiles
  for select using (auth.uid() = id);
create policy "inscriptions personnelles" on enrollments
  for select using (auth.uid() = profile_id);
create policy "commandes personnelles" on orders
  for select using (auth.uid() = profile_id);
-- Aucune politique client pour admin_code, access_codes, audit_logs :
-- accès serveur uniquement (service_role), administration invisible.
