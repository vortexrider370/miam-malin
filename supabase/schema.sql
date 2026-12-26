-- Table des abonnements Premium, à exécuter une fois dans l'éditeur SQL de Supabase.
create table if not exists public.abonnements (
  email text primary key,
  stripe_customer_id text,
  stripe_subscription_id text,
  statut text not null default 'inactive',
  premium boolean not null default false,
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

-- Sécurité : aucun accès public. Seul le webhook (clé service_role, côté serveur) écrit dans cette table.
alter table public.abonnements enable row level security;
