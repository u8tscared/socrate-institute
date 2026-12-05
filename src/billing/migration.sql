-- Module devis et facturation (billing_module_v1) · migration NON destructive.
-- À appliquer sur le projet Supabase de l'espace réel (#cabinet).
alter table public.bills add column if not exists meta jsonb not null default '{}'::jsonb;
alter table public.bills add column if not exists payments jsonb not null default '[]'::jsonb;
alter table public.bills add column if not exists reminders jsonb not null default '[]'::jsonb;
alter table public.bills add column if not exists events jsonb not null default '[]'::jsonb;
alter table public.bills add column if not exists signature jsonb;
alter table public.bills add column if not exists sent_at timestamptz;
alter table public.bills add column if not exists viewed_at timestamptz;
alter table public.bills add column if not exists signed_at timestamptz;
alter table public.bills add column if not exists locked_at timestamptz;
alter table public.bills add column if not exists total_ttc numeric;
alter table public.bills add column if not exists paid_ttc numeric not null default 0;
alter table public.bills add column if not exists lang text not null default 'fr';
alter table public.bills add column if not exists updated_at timestamptz default now();

-- États supplémentaires « vu » et « expire » : on élargit la liste, aucune ligne existante n'est invalidée.
alter table public.bills drop constraint if exists bills_state_check;
alter table public.bills add constraint bills_state_check check (state = any (array['brouillon','envoye','vu','signe','refuse','expire','a-regler','en-retard','regle']));

-- Verrouillage côté serveur : une pièce émise ne change plus de contenu (état, paiements, relances, historique restent possibles).
create or replace function app.bills_lock_guard() returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  if old.locked_at is not null then
    if new.num is distinct from old.num or new.kind is distinct from old.kind or new.client_id is distinct from old.client_id
       or new.lines is distinct from old.lines or new.total_ht is distinct from old.total_ht or new.discount_ht is distinct from old.discount_ht
       or new.issued_on is distinct from old.issued_on or new.locked_at is distinct from old.locked_at then
      raise exception 'Pièce verrouillée : émettez un avoir pour la corriger.';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists bills_lock_guard on public.bills;
create trigger bills_lock_guard before update on public.bills for each row execute function app.bills_lock_guard();

-- Modèles de devis enregistrés (équipe uniquement).
create table if not exists public.bill_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  payload jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid(),
  created_at timestamptz default now()
);
alter table public.bill_templates enable row level security;
drop policy if exists staff_all on public.bill_templates;
create policy staff_all on public.bill_templates for all using (app.is_staff()) with check (app.is_staff());
