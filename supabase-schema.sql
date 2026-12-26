/* Schéma Supabase de La Guilde des Cartographes - v0.2.64 (comptes),
   complété en v0.2.66 (amis : mes_amis rend aussi id_demande).
   À coller tel quel dans le SQL Editor du projet Supabase de la Guilde
   (https://kmhjsptstqzoqkujmptg.supabase.co), bouton Run, une seule fois.
   Ce fichier est VERSIONNÉ dans le repo : toute évolution de la base se
   fait ici puis se relit ici, jamais à la main dans le dashboard.
   Il est rejouable sans risque (if not exists / or replace / drop if exists).

   Principes gravés du design v1 (arbitré le 2026-12-26) :
   - la clé « anon » du navigateur est PUBLIQUE : ce sont les règles RLS
     ci-dessous qui protègent les données, pas le secret de la clé ;
   - AUCUNE table de positions : la position d'un arpenteur n'est jamais
     persistée. Le mode Rencontre (opt-in, tous les amis) passera par un
     canal realtime éphémère (broadcast), sans écriture en base ;
   - pas d'annuaire public : on ne trouve un arpenteur QUE par son code
     d'arpenteur, partagé hors de la base (de bouche à oreille, pigeon...).

   Rappel de réglage côté dashboard : Authentication > Providers > Email,
   décocher « Confirm email » (pas de SMTP en v1, comptes actifs aussitôt). */

-- ---------- 1. Les profils d'arpenteurs ----------

create table if not exists public.profils (
  id uuid primary key references auth.users (id) on delete cascade,
  pseudo text not null default 'Arpenteur',
  code_arpenteur text not null unique,
  rang text not null default 'Apprenti',
  xp integer not null default 0,
  feuilles integer not null default 0,
  cree_le timestamptz not null default now()
);

comment on table public.profils is
  'Le grand livre des arpenteurs : une ligne par compte, jamais de position.';

-- Le code d'arpenteur : six caractères tirés d'un alphabet sans confusion
-- (ni O/0, ni I/1, ni L/U/V), lisible à voix haute et à la plume.
create or replace function public.generer_code_arpenteur()
returns text
language plpgsql
as $$
declare
  alphabet text := 'ABCDEFGHJKMNPQRSTWXYZ23456789';
  code text;
begin
  loop
    code := '';
    for i in 1 .. 6 loop
      code := code || substr(alphabet, floor(random() * 29 + 1)::int, 1);
    end loop;
    exit when not exists (
      select 1 from public.profils where code_arpenteur = code
    );
  end loop;
  return code;
end;
$$;

-- Chaque inscription Auth grave aussitôt la ligne du profil (trigger).
create or replace function public.creer_profil_arpenteur()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profils (id, pseudo, code_arpenteur)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'pseudo'), ''), 'Arpenteur'),
    public.generer_code_arpenteur()
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.creer_profil_arpenteur();

-- Le code d'arpenteur ne se change jamais : c'est l'identité que les amis
-- ont déjà recopiée dans leur carnet.
create or replace function public.garder_code_arpenteur()
returns trigger
language plpgsql
as $$
begin
  new.code_arpenteur := old.code_arpenteur;
  return new;
end;
$$;

drop trigger if exists garde_code_arpenteur on public.profils;
create trigger garde_code_arpenteur
  before update on public.profils
  for each row execute function public.garder_code_arpenteur();

alter table public.profils enable row level security;

drop policy if exists profil_lu_par_son_arpenteur on public.profils;
create policy profil_lu_par_son_arpenteur
  on public.profils for select
  using (id = auth.uid());

drop policy if exists profil_cree_par_son_arpenteur on public.profils;
create policy profil_cree_par_son_arpenteur
  on public.profils for insert
  with check (id = auth.uid());

drop policy if exists profil_tenu_par_son_arpenteur on public.profils;
create policy profil_tenu_par_son_arpenteur
  on public.profils for update
  using (id = auth.uid());

-- Personne n'efface de profil depuis le navigateur : la ligne suit le
-- compte, et un compte ne s'efface que du côté Auth.

-- ---------- 2. Les amis ----------

create table if not exists public.amis (
  id bigint generated always as identity primary key,
  demandeur uuid not null references public.profils (id) on delete cascade,
  destinataire uuid not null references public.profils (id) on delete cascade,
  statut text not null default 'en_attente'
    check (statut in ('en_attente', 'accepte', 'refuse')),
  cree_le timestamptz not null default now(),
  unique (demandeur, destinataire),
  check (demandeur <> destinataire)
);

comment on table public.amis is
  'Les liens d''amitié (graphe distinct de l''alliance) : le mode Rencontre
   montrera la position à TOUS les amis acceptés, jamais à la seule alliance.';

alter table public.amis enable row level security;

drop policy if exists amis_visibles_par_les_deux on public.amis;
create policy amis_visibles_par_les_deux
  on public.amis for select
  using (demandeur = auth.uid() or destinataire = auth.uid());

drop policy if exists ami_propose_par_le_demandeur on public.amis;
create policy ami_propose_par_le_demandeur
  on public.amis for insert
  with check (demandeur = auth.uid() and statut = 'en_attente');

drop policy if exists ami_repondu_par_le_destinataire on public.amis;
create policy ami_repondu_par_le_destinataire
  on public.amis for update
  using (destinataire = auth.uid());

-- ---------- 3. Les fonctions RPC (chercher, proposer, répondre) ----------
-- security definer + search_path = public : elles seules contournent la
-- RLS, exactement au ras de ce que le design accorde.

-- Le SEUL moyen de trouver un arpenteur : son code (donné par lui).
create or replace function public.chercher_arpenteur(code text)
returns table (id uuid, pseudo text, code_arpenteur text)
language sql
security definer
set search_path = public
stable
as $$
  select p.id, p.pseudo, p.code_arpenteur
  from public.profils p
  where upper(p.code_arpenteur) = upper(trim(code));
$$;

-- Proposer l'amitié par code : tout le arbitrage (soi-même, déjà amis,
-- inconnu) est tranché côté serveur.
create or replace function public.envoyer_demande_ami(code text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  cible_id uuid;
begin
  if auth.uid() is null then
    return 'hors_session';
  end if;
  select p.id into cible_id
  from public.profils p
  where upper(p.code_arpenteur) = upper(trim(code));
  if cible_id is null then
    return 'inconnu';
  end if;
  if cible_id = auth.uid() then
    return 'soi_meme';
  end if;
  if exists (
    select 1 from public.amis a
    where (a.demandeur = auth.uid() and a.destinataire = cible_id)
       or (a.demandeur = cible_id and a.destinataire = auth.uid())
  ) then
    return 'deja_liens';
  end if;
  insert into public.amis (demandeur, destinataire)
  values (auth.uid(), cible_id);
  return 'envoyee';
end;
$$;

-- Répondre à une demande d'amitié (accepter ou refuser).
create or replace function public.repondre_demande_ami(id_demande bigint, accepte boolean)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  nb integer;
begin
  if auth.uid() is null then
    return 'hors_session';
  end if;
  update public.amis a
  set statut = case when accepte then 'accepte' else 'refuse' end
  where a.id = id_demande and a.destinataire = auth.uid()
    and a.statut = 'en_attente';
  get diagnostics nb = row_count;
  if nb = 0 then
    return 'introuvable';
  end if;
  return 'repondu';
end;
$$;

-- L'annuaire personnel : les liens d'un arpenteur, avec le pseudo et le
-- code de l'autre (la RLS empêche de lire les profils des autres, cette
-- fonction ne rend QUE la part partagée). v0.2.66 : elle rend aussi
-- id_demande, l'identifiant du lien, sans lequel on ne saurait répondre
-- à une demande reçue (repondre_demande_ami l'exige).
create or replace function public.mes_amis()
returns table (
  id_demande bigint,
  id uuid,
  pseudo text,
  code_arpenteur text,
  statut text,
  moi_demandeur boolean
)
language sql
security definer
set search_path = public
stable
as $$
  select
    a.id,
    case when a.demandeur = auth.uid() then a.destinataire else a.demandeur end,
    p.pseudo,
    p.code_arpenteur,
    a.statut,
    (a.demandeur = auth.uid())
  from public.amis a
  join public.profils p
    on p.id = (case when a.demandeur = auth.uid()
                    then a.destinataire else a.demandeur end)
  where a.demandeur = auth.uid() or a.destinataire = auth.uid();
$$;

-- ---------- 4. Realtime ----------
-- Le mode Rencontre (v0.2.65 et suivantes) utilisera les canaux broadcast
-- de Supabase (supabase.channel('rencontre-...')) : éphémères, jamais
-- écrits en base, aucune table de positions à créer ici. La position
-- d'un arpenteur ne vit que dans la mémoire du canal, le temps du mode
-- Rencontre, et se coupe en le refermant.
