/* Schéma Supabase de La Guilde des Cartographes - v0.2.64 (comptes),
   complété en v0.2.66 (amis : mes_amis rend aussi id_demande), puis en
   v0.2.67 (la Volière : tables perchoirs et pigeons voyageurs), puis en
   v0.2.72 (les alliances vivantes : la fondation, au nom unique), puis
   en v0.2.73 (le Nuage : la sauvegarde de compte), puis en v0.2.74 (le
   Comptoir : la Caisse commune et son journal), puis en v0.2.77 (le
   Registre des Charges : primes versées à la Caisse, don plafonné à
   1 000 florins), puis en v0.2.78 (la Volière : le vol du pigeon se
   juge entre les DEUX perchoirs, les dernières adresses déclarées,
   plus la position vivante de l'expéditeur), puis en v0.2.79 (les
   nominations : le Grand Maître et le Chancelier nomment, journal de
   la Cour, tout tranché côté serveur), puis en v0.2.80 (la volière de
   l'alliance devient réelle : pigeons gratuits entre membres d'une
   même alliance, la volière des amis quitte la roue), puis en
   v0.2.81 (la main des conseillers : chacun nomme et rétrograde ses
   assistants, et les Compagnons demandent un siège que la main qui
   le nomme accepte ou refuse).
   À coller tel quel dans le SQL Editor du projet Supabase de la Guilde
   (https://kmhjsptstqzoqkujmptg.supabase.co), bouton Run, une seule fois.
   Ce fichier est VERSIONNÉ dans le repo : toute évolution de la base se
   fait ici puis se relit ici, jamais à la main dans le dashboard.
   Il est rejouable sans risque (if not exists / or replace / drop if exists).

   Principes gravés du design v1 (arbitré le 2026-12-26) :
   - la clé « anon » du navigateur est PUBLIQUE : ce sont les règles RLS
     ci-dessous qui protègent les données, pas le secret de la clé ;
   - AUCUNE table de positions de trajet : la position d'un arpenteur
     n'est JAMAIS suivie ni persistée en continu. Le mode Rencontre
     (opt-in, tous les amis) passera par un canal realtime éphémère
     (broadcast), sans écriture en base. Exception UNIQUE arbitrée par
     Benjamin (2026-12-26, volière v0.2.67) : la table perchoirs garde
     la DERNIÈRE adresse déclarée par l'arpenteur lui-même à
     l'ouverture de sa volière, et pour un seul usage : calculer le
     temps de vol du pigeon qu'on lui envoie. Jamais le trajet, jamais
     l'historique, jamais une lecture publique ;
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
-- Correctif v0.2.75 : PostgreSQL interdit à create or replace de changer
-- le type de retour d'une fonction existante (l'ancienne mes_amis de la
-- v0.2.64 ne rendait pas id_demande, erreur 42P13 au rejeu). On la
-- laisse donc tomber d'abord : au rejeu suivant elle est identique et
-- le drop ne fait que repasser.
drop function if exists public.mes_amis();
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

-- ---------- 4. La Volière : perchoirs et pigeons voyageurs (v0.2.67) ----------

-- Le perchoir : la DERNIÈRE adresse déclarée par l'arpenteur lui-même,
-- à l'ouverture de sa volière. Exception unique et assumée au principe
-- « aucune position en base » (arbitrage de Benjamin, 2026-12-26) : ni
-- le trajet ni l'historique ne vivent ici, et personne ne lit le
-- perchoir d'un autre (seule la RPC du pigeon, security definer,
-- le consulte, au ras de ce que le design accorde).
create table if not exists public.perchoirs (
  id uuid primary key references public.profils (id) on delete cascade,
  latitude double precision not null,
  longitude double precision not null,
  maj_le timestamptz not null default now()
);

alter table public.perchoirs enable row level security;

drop policy if exists perchoir_par_son_arpenteur on public.perchoirs;
create policy perchoir_par_son_arpenteur
  on public.perchoirs
  for all
  using (id = auth.uid())
  with check (id = auth.uid());

-- Les pigeons voyageurs : un message (et un colis facultatif), un
-- temps de vol selon l'éloignement au moment de l'envoi, une arrivée.
-- Le colis est un jsonb : {type:"florins",montant} ou
-- {type:"objet",nom,emoji,valeur} ; le pigeon ne transporte RIEN d'autre.
create table if not exists public.pigeons (
  id bigint generated always as identity primary key,
  expediteur uuid not null references public.profils (id) on delete cascade,
  destinataire uuid not null references public.profils (id) on delete cascade,
  texte text not null check (char_length(trim(texte)) between 1 and 500),
  colis jsonb,
  envoye_le timestamptz not null default now(),
  arrive_le timestamptz not null,
  lu boolean not null default false,
  check (expediteur <> destinataire)
);

comment on table public.pigeons is
  'Les pigeons voyageurs : 10 fl le message (gratuit entre membres d''une
   même alliance, quand l''alliance aura de vrais membres), 1 à 5 jours
   de vol selon l''éloignement entre les deux perchoirs, les dernières
   adresses déclarées (v0.2.78).';

alter table public.pigeons enable row level security;

drop policy if exists pigeon_vue_par_les_deux on public.pigeons;
create policy pigeon_vue_par_les_deux
  on public.pigeons for select
  using (expediteur = auth.uid() or destinataire = auth.uid());

drop policy if exists pigeon_envoye_par_expediteur on public.pigeons;
create policy pigeon_envoye_par_expediteur
  on public.pigeons for insert
  with check (expediteur = auth.uid());

drop policy if exists pigeon_lu_par_destinataire on public.pigeons;
create policy pigeon_lu_par_destinataire
  on public.pigeons for update
  using (destinataire = auth.uid());

-- ---------- 5. Les fonctions RPC de la volière ----------

-- Poser son perchoir : l'arpenteur déclare SA dernière adresse (appelée
-- par l'app à l'ouverture de la volière, avec la position locale).
create or replace function public.poser_perchoir(latitude double precision, longitude double precision)
returns text
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return 'hors_session';
  end if;
  if latitude is null or longitude is null then
    return 'sans_adresse';
  end if;
  insert into public.perchoirs (id, latitude, longitude)
  values (auth.uid(), latitude, longitude)
  on conflict (id) do update
    set latitude = excluded.latitude,
        longitude = excluded.longitude,
        maj_le = now();
  return 'pose';
end;
$$;

-- Lâcher un pigeon : entre amis acceptés OU entre membres d'une même
-- alliance (v0.2.80 : la volière de l'alliance devient réelle, les
-- pigeons y volent GRATUITS, la règle convenue ; le prix de 10 fl ne
-- vit que côté client, dans l'onglet des amis). v0.2.78 (arbitré par
-- Benjamin le 2026-12-27 : le temps de trajet à vol d'oiseau se
-- calcule « par rapport à la dernière adresse enregistrée ») : le vol
-- se juge entre les DEUX PERCHOIRS, la dernière adresse déclarée de
-- l'expéditeur ET celle du destinataire ; la position vivante ne part
-- plus avec la demande (le serveur relit les perchoirs, aucune
-- coordonnée client). Un perchoir inconnu d'un côté ou de l'autre :
-- trois jours de vol au jugé. Changement de signature : PostgreSQL
-- interdit à create or replace de changer la liste d'arguments
-- (42P13, même remède que mes_amis v0.2.75) : l'ancienne tombe d'abord.
drop function if exists public.envoyer_pigeon(uuid, text, jsonb, double precision, double precision);
create or replace function public.envoyer_pigeon(
  destinataire uuid,
  texte text,
  colis jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  lies boolean;
  perchoirMoi record;
  perchoirLui record;
  km double precision;
  jours integer;
begin
  if auth.uid() is null then
    return 'hors_session';
  end if;
  if destinataire is null then
    return 'inconnu';
  end if;
  if destinataire = auth.uid() then
    return 'soi_meme';
  end if;
  select exists (
    select 1 from public.amis a
    where a.statut = 'accepte'
      and ((a.demandeur = auth.uid() and a.destinataire = destinataire)
        or (a.demandeur = destinataire and a.destinataire = auth.uid()))
  ) or exists (
    select 1 from public.membres_alliances moi
    join public.membres_alliances lui
      on lui.alliance = moi.alliance
    where moi.arpenteur = auth.uid()
      and lui.arpenteur = destinataire
  ) into lies;
  if not lies then
    return 'pas_ami';
  end if;
  if texte is null or char_length(trim(texte)) < 1 then
    return 'texte_vide';
  end if;
  jours := 3; -- un perchoir inconnu d'un côté ou de l'autre : au jugé
  select * into perchoirMoi from public.perchoirs where id = auth.uid();
  select * into perchoirLui from public.perchoirs where id = destinataire;
  if perchoirMoi.id is not null and perchoirLui.id is not null then
    km := 6371 * 2 * asin(sqrt(
      power(sin(radians(perchoirLui.latitude - perchoirMoi.latitude) / 2), 2) +
      cos(radians(perchoirMoi.latitude)) * cos(radians(perchoirLui.latitude)) *
      power(sin(radians(perchoirLui.longitude - perchoirMoi.longitude) / 2), 2)));
    jours := greatest(1, least(5, ceil(km / 300)::int));
  end if;
  insert into public.pigeons (expediteur, destinataire, texte, colis, arrive_le)
  values (auth.uid(), destinataire, trim(texte), colis,
          now() + (jours || ' days')::interval);
  return 'envoye_' || jours;
end;
$$;

-- Les pigeons de l'arpenteur : reçus et envoyés, avec l'autre partie.
create or replace function public.mes_pigeons()
returns table (
  id bigint,
  sens text,
  autre_id uuid,
  pseudo text,
  code_arpenteur text,
  texte text,
  colis jsonb,
  envoye_le timestamptz,
  arrive_le timestamptz,
  lu boolean
)
language sql
security definer
set search_path = public
stable
as $$
  select
    p.id,
    case when p.expediteur = auth.uid() then 'envoye' else 'recu' end,
    case when p.expediteur = auth.uid() then p.destinataire else p.expediteur end,
    pr.pseudo,
    pr.code_arpenteur,
    p.texte,
    p.colis,
    p.envoye_le,
    p.arrive_le,
    p.lu
  from public.pigeons p
  join public.profils pr
    on pr.id = (case when p.expediteur = auth.uid()
                     then p.destinataire else p.expediteur end)
  where p.expediteur = auth.uid() or p.destinataire = auth.uid()
  order by p.envoye_le desc;
$$;

-- Prendre le colis : le destinataire marque le pigeon lu (le colis est
-- appliqué côté client, dans le sac ou la bourse locale).
create or replace function public.lire_pigeon(id_pigeon bigint)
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
  update public.pigeons
  set lu = true
  where id = id_pigeon and destinataire = auth.uid() and lu = false;
  get diagnostics nb = row_count;
  if nb = 0 then
    return 'introuvable';
  end if;
  return 'lu';
end;
$$;

-- ---------- 6. Les alliances vivantes : la fondation (v0.2.72) ----------
-- Design « Alliances vivantes » arbitré le 2026-12-26 : fondation
-- MODÉRÉE à 200 florins (payés sur la bourse LOCALE du fondateur, la
-- base ne voit jamais cet argent), nom UNIQUE au monde (premier
-- arrivé), citation de 80 caractères au plus gravée sur la banderole,
-- le fondateur devient Grand Maître (rôle 'gm').

-- Le dernier passage : alimenté par mon_alliance(), il nourrit le
-- statut « en ligne / vu il y a... » de l'arbre hiérarchique. Jamais
-- une position : un horodatage de visite, rien d'autre.
alter table public.profils add column if not exists dernier_passage timestamptz;

-- L'alliance : la Caisse commune (tresorerie) vit en florins réels,
-- la renommée (renommee) est une JAUGE COLLECTIVE, pas de l'argent :
-- la Caisse achète, la jauge fait monter l'alliance de niveau.
create table if not exists public.alliances (
  id bigint generated always as identity primary key,
  nom text not null unique,
  citation text not null default '',
  fondee_le timestamptz not null default now(),
  tresorerie integer not null default 0,
  renommee integer not null default 0,
  niveau integer not null default 1,
  grand_maitre uuid not null references public.profils (id) on delete cascade
);

comment on table public.alliances is
  'Une alliance : nom unique au monde, citation sur la banderole, Caisse commune en florins, jauge de renommée et niveau collectif.';

-- Les membres : un arpenteur n'appartient qu'à une alliance à la fois
-- (contrainte unique), toute recrue entre directement Compagnon.
create table if not exists public.membres_alliances (
  id bigint generated always as identity primary key,
  alliance bigint not null references public.alliances (id) on delete cascade,
  arpenteur uuid not null references public.profils (id) on delete cascade,
  role text not null default 'compagnon',
  nomme_par uuid references public.profils (id),
  depuis timestamptz not null default now()
);

create unique index if not exists un_arpenteur_une_alliance
  on public.membres_alliances (arpenteur);

alter table public.alliances enable row level security;
alter table public.membres_alliances enable row level security;

-- Un membre lit SON alliance et le registre de ses collègues ; rien
-- ne se crée ni ne se modifie depuis le navigateur : tout passe par
-- les RPC security definer ci-dessous, qui valident côté serveur.
drop policy if exists alliance_lue_par_ses_membres on public.alliances;
create policy alliance_lue_par_ses_membres
  on public.alliances for select
  using (
    exists (
      select 1 from public.membres_alliances m
      where m.arpenteur = auth.uid()
        and m.alliance = alliances.id
    )
  );

drop policy if exists membres_lus_par_les_coles on public.membres_alliances;
create policy membres_lus_par_les_coles
  on public.membres_alliances for select
  using (
    exists (
      select 1 from public.membres_alliances m
      where m.arpenteur = auth.uid()
        and m.alliance = membres_alliances.alliance
    )
  );

-- Fonder : le nom est arbitré par la contrainte UNIQUE (premier
-- arrivé, l'exception unique_violation répond 'nom_pris'). Le rôle
-- 'gm' (Grand Maître) se pose avec la fondation.
create or replace function public.creer_alliance(nom text, citation text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  le_nom text := trim(coalesce(nom, ''));
  la_citation text := trim(coalesce(citation, ''));
  ma_ligne public.membres_alliances%rowtype;
  la_nouvelle public.alliances%rowtype;
begin
  if auth.uid() is null then
    return 'hors_session';
  end if;
  if char_length(le_nom) < 3 or char_length(le_nom) > 24 then
    return 'nom_invalide';
  end if;
  if la_citation ~ '[<>]' or char_length(la_citation) > 80 then
    return 'citation_invalide';
  end if;
  select * into ma_ligne from public.membres_alliances
    where arpenteur = auth.uid();
  if found then
    return 'deja_membre';
  end if;
  begin
    insert into public.alliances (nom, citation, grand_maitre)
      values (le_nom, la_citation, auth.uid());
  exception when unique_violation then
    return 'nom_pris';
  end;
  select * into la_nouvelle from public.alliances
    where grand_maitre = auth.uid()
    order by id desc limit 1;
  insert into public.membres_alliances (alliance, arpenteur, role, nomme_par)
    values (la_nouvelle.id, auth.uid(), 'gm', auth.uid());
  return 'fondee';
end;
$$;

-- Mon alliance : la ligne de l'alliance, mon rôle et le registre des
-- membres avec leur statut de passage. Met à jour mon dernier passage
-- (l'arbre affiche « en ligne » sans jamais savoir où je suis).
create or replace function public.mon_alliance()
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  ma_ligne public.membres_alliances%rowtype;
begin
  if moi is null then
    return null;
  end if;
  update public.profils set dernier_passage = now() where id = moi;
  select * into ma_ligne from public.membres_alliances where arpenteur = moi;
  if not found then
    return null;
  end if;
  return (
    select json_build_object(
      'id', a.id,
      'nom', a.nom,
      'citation', a.citation,
      'niveau', a.niveau,
      'renommee', a.renommee,
      'tresorerie', a.tresorerie,
      'fondee_le', extract(epoch from a.fondee_le),
      'mon_role', ma_ligne.role,
      'membres', coalesce((
        select json_agg(json_build_object(
          'id', p.id,
          'pseudo', p.pseudo,
          'role', m.role,
          'rang', p.rang,
          'xp', p.xp,
          'passe', case
            when p.dernier_passage is null then 'jamais vu'
            when p.dernier_passage > now() - interval '2 minutes' then 'en ligne'
            when p.dernier_passage > now() - interval '1 day' then 'vu aujourd''hui'
            else 'vu il y a ' || greatest(floor(extract(epoch from now() - p.dernier_passage) / 86400), 1)::int || ' jours'
          end,
          'depuis', extract(epoch from m.depuis)
        ) order by m.depuis)
        from public.membres_alliances m
          join public.profils p on p.id = m.arpenteur
        where m.alliance = a.id
      ), '[]'::json),
      -- v0.2.74 : le journal des écritures, les 10 dernières d'abord
      -- (l'Archiviste le tiendra, il se lit déjà au Comptoir).
      'ecritures', coalesce((
        select json_agg(json_build_object(
          'pseudo', t.pseudo,
          'sens', t.sens,
          'montant', t.montant,
          'libelle', t.libelle,
          'quand', extract(epoch from t.quand)
        ))
        from (
          select p.pseudo, e.sens, e.montant, e.libelle, e.quand
          from public.ecritures_alliances e
            join public.profils p on p.id = e.arpenteur
          where e.alliance = a.id
          order by e.id desc
          limit 10
        ) t
      ), '[]'::json),
      -- v0.2.79 : le journal de la Cour, les 10 dernières nominations
      -- d'abord (l'Archiviste l'hérite au registre).
      'nominations', coalesce((
        select json_agg(json_build_object(
          'acteur', t.acteur_pseudo,
          'membre', t.membre_pseudo,
          'ancien', t.ancien_role,
          'nouveau', t.nouveau_role,
          'quand', extract(epoch from t.quand)
        ))
        from (
          select pa.pseudo as acteur_pseudo, pm.pseudo as membre_pseudo,
                 n.ancien_role, n.nouveau_role, n.quand
          from public.nominations n
            join public.profils pa on pa.id = n.acteur
            join public.profils pm on pm.id = n.membre
          where n.alliance = a.id
          order by n.id desc
          limit 10
        ) t
      ), '[]'::json),
      -- v0.2.81 : les demandes de siège en attente (une par arpenteur
      -- au plus) : le Compagnon les pose, la main qui nomme les tranche.
      'demandes', coalesce((
        select json_agg(json_build_object(
          'id', t.id,
          'demandeur', t.demandeur,
          'pseudo', t.pseudo,
          'siege', t.siege,
          'quand', extract(epoch from t.quand)
        ))
        from (
          select d.id, d.demandeur, p.pseudo, d.siege, d.demandee_le as quand
          from public.demandes_postes d
            join public.profils p on p.id = d.demandeur
          where d.alliance = a.id and d.verdict is null
          order by d.id desc
        ) t
      ), '[]'::json)
    )
    from public.alliances a
    where a.id = ma_ligne.alliance
  );
end;
$$;

-- ----- Le Comptoir : la Caisse commune et son journal (v0.2.74) -----
-- Design « Alliances vivantes » point (b) : la Caisse se remplit par
-- les DONS VOLONTAIRES (pas de cotisation obligatoire), chaque
-- écriture rejoint le journal (l'Archiviste le tiendra), et JAMAIS de
-- retrait personnel : l'alliance n'est pas une banque, un membre qui
-- part ne récupère rien. Aucune écriture ne se fait hors RPC.

create table if not exists public.ecritures_alliances (
  id bigint generated always as identity primary key,
  alliance bigint not null references public.alliances (id) on delete cascade,
  arpenteur uuid not null references public.profils (id) on delete cascade,
  sens text not null,             -- 'don' pour l'heure ; 'depense', 'prime', 'pret' à venir
  montant integer not null,
  libelle text not null default '',
  quand timestamptz not null default now()
);

comment on table public.ecritures_alliances is
  'Le journal des écritures de la Caisse commune : chaque don (et demain chaque dépense) s''y grave.';

alter table public.ecritures_alliances enable row level security;

-- Un membre relit le journal de SON alliance ; aucune écriture ne se
-- crée ni ne se modifie depuis le navigateur : tout passe par RPC.
drop policy if exists ecritures_lues_par_les_membres on public.ecritures_alliances;
create policy ecritures_lues_par_les_membres
  on public.ecritures_alliances for select
  using (
    exists (
      select 1 from public.membres_alliances m
      where m.arpenteur = auth.uid()
        and m.alliance = ecritures_alliances.alliance
    )
  );

-- Déposer à la Caisse : le don (1 à 10 000 florins) crédite la Caisse
-- et grave l'écriture. Les florins viennent de la bourse LOCALE de
-- l'arpenteur : le serveur ne voit jamais cette bourse, il ne tient
-- que la Caisse.
create or replace function public.deposer_a_la_caisse(montant integer)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  ma_ligne public.membres_alliances%rowtype;
begin
  if moi is null then
    return 'hors_session';
  end if;
  -- v0.2.77 : plafond baissé de 10 000 à 1 000 (arbitré par Benjamin le
  -- 2026-12-27) ; le Registre des Charges versera des primes plus fines.
  if montant is null or montant < 1 or montant > 1000 then
    return 'montant_invalide';
  end if;
  select * into ma_ligne from public.membres_alliances where arpenteur = moi;
  if not found then
    return 'pas_membre';
  end if;
  update public.alliances
    set tresorerie = tresorerie + montant
    where id = ma_ligne.alliance;
  insert into public.ecritures_alliances (alliance, arpenteur, sens, montant, libelle)
    values (ma_ligne.alliance, moi, 'don', montant, 'don volontaire à la Caisse commune');
  return 'depose';
end;
$$;

-- v0.2.77 : le Registre des Charges. La part Caisse d'une Charge
-- accomplie se verse par ce RPC : la prime est frappée par la quête
-- (elle ne part PAS de la bourse du joueur, contrairement au don), le
-- sens 'prime' la distingue au journal. La PROGRESSION des Charges
-- reste locale au premier étage (mêmes moteurs que les commissions) ;
-- la validation serveur de la progression viendra avec les Charges
-- authentifiées côté base (design v1, point (e)).
create or replace function public.verser_prime_charge(montant integer, libelle text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  ma_ligne public.membres_alliances%rowtype;
begin
  if moi is null then
    return 'hors_session';
  end if;
  -- une prime de Charge est modeste : 500 florins au plus (design (d))
  if montant is null or montant < 1 or montant > 500 then
    return 'montant_invalide';
  end if;
  select * into ma_ligne from public.membres_alliances where arpenteur = moi;
  if not found then
    return 'pas_membre';
  end if;
  update public.alliances
    set tresorerie = tresorerie + montant
    where id = ma_ligne.alliance;
  insert into public.ecritures_alliances (alliance, arpenteur, sens, montant, libelle)
    values (ma_ligne.alliance, moi, 'prime', montant,
      coalesce(nullif(trim(libelle), ''), 'prime du Registre des Charges'));
  return 'prime_versee';
end;
$$;

-- v0.2.79 : le journal de la Cour : qui a nommé qui, d'un siège à
-- l'autre (l'Archiviste l'hérite au registre). Rien ne s'écrit
-- depuis le navigateur : le RPC nommer_membre seul grave.
create table if not exists public.nominations (
  id bigint generated always as identity primary key,
  alliance bigint not null references public.alliances (id) on delete cascade,
  acteur uuid not null references public.profils (id) on delete cascade,
  membre uuid not null references public.profils (id) on delete cascade,
  ancien_role text not null,
  nouveau_role text not null,
  quand timestamptz not null default now()
);

alter table public.nominations enable row level security;

drop policy if exists nominations_lues_par_les_coles on public.nominations;
create policy nominations_lues_par_les_coles
  on public.nominations for select
  using (
    exists (
      select 1 from public.membres_alliances m
      where m.arpenteur = auth.uid()
        and m.alliance = nominations.alliance
    )
  );

-- Nommer : le Grand Maître nomme qui il veut et TRANSFÈRE son titre
-- (l'ancien Grand Maître rejoint le corps des Compagnons) ; le
-- Chancelier nomme et rétrograde SOUS le rang de conseiller, il ne
-- touche jamais au Grand Maître ni aux sièges de conseiller ou de
-- Chancelier. v0.2.81 : chaque CONSEILLER nomme et rétrograde ses
-- ASSISTANTS, les sièges dont le sien est le parent dans l'arbre
-- (Cartographe en chef → Maréchal et Éclaireur, Trésorier →
-- Intendant, Naturaliste → Herboriste et Phytogéographe,
-- Ornithologue → Guetteur et Compteur d'oiseaux ; Diplomate et
-- Archiviste n'ont pas d'assistant, ils ne nomment pas).
-- Quotas : un seul Grand Maître, deux Chanceliers au
-- plus, un seul titulaire par siège de conseiller (Trésorier,
-- Diplomate, Cartographe en chef, Archiviste, Naturaliste,
-- Ornithologue), officiers et Compagnons illimités. Tout se tranche
-- ici : le client ne propose jamais, il ne décide jamais.
create or replace function public.nommer_membre(membre uuid, nouveau text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  ma_ligne public.membres_alliances%rowtype;
  sa_ligne public.membres_alliances%rowtype;
  ancien text;
  occupant integer;
begin
  if moi is null then
    return 'hors_session';
  end if;
  if membre is null then
    return 'inconnu';
  end if;
  if membre = moi then
    return 'soi_meme';
  end if;
  select * into ma_ligne from public.membres_alliances where arpenteur = moi;
  if not found then
    return 'pas_membre';
  end if;
  select * into sa_ligne from public.membres_alliances where arpenteur = membre;
  if not found or sa_ligne.alliance <> ma_ligne.alliance then
    return 'hors_alliance';
  end if;
  if ma_ligne.role not in ('gm', 'chancelier', 'tresorier', 'diplomate',
      'carto', 'archiviste', 'naturaliste', 'ornitho') then
    return 'interdit';
  end if;
  if nouveau is null or nouveau not in ('gm', 'chancelier', 'tresorier',
      'diplomate', 'carto', 'archiviste', 'naturaliste', 'ornitho',
      'marechal', 'intendant', 'eclaireur', 'herboriste', 'phyto',
      'guetteur', 'compteur', 'compagnon') then
    return 'role_inconnu';
  end if;
  -- le Chancelier s'arrête sous le rang de conseiller : jamais le
  -- Grand Maître (ni comme cible, ni comme siège), jamais un siège
  -- de Chancelier ni de conseiller, ni pour nommer NI pour rétrograder.
  if ma_ligne.role = 'chancelier' and (
      sa_ligne.role in ('gm', 'chancelier', 'tresorier', 'diplomate',
          'carto', 'archiviste', 'naturaliste', 'ornitho')
      or nouveau in ('gm', 'chancelier', 'tresorier', 'diplomate',
          'carto', 'archiviste', 'naturaliste', 'ornitho')) then
    return 'interdit';
  end if;
  -- v0.2.81 : chaque conseiller ne touche qu'à ses SEULS assistants :
  -- nommer un Compagnon vers un de ses sièges, ou rétrograder vers
  -- Compagnon le titulaire d'un de ses sièges. Jamais un autre
  -- domaine, jamais un autre conseiller, jamais au-dessus.
  if ma_ligne.role in ('tresorier', 'carto', 'naturaliste', 'ornitho')
      and not exists (
      select 1 from (values
        ('carto', 'marechal'), ('carto', 'eclaireur'),
        ('tresorier', 'intendant'),
        ('naturaliste', 'herboriste'), ('naturaliste', 'phyto'),
        ('ornitho', 'guetteur'), ('ornitho', 'compteur')
      ) as domaines(conseiller, assistant)
      where domaines.conseiller = ma_ligne.role
        and (
          (domaines.assistant = nouveau and sa_ligne.role = 'compagnon')
          or (nouveau = 'compagnon' and domaines.assistant = sa_ligne.role)
        )
    ) then
    return 'interdit';
  end if;
  if sa_ligne.role = nouveau then
    return 'deja';
  end if;
  -- les quotas : un seul Grand Maître (le transfert vide le siège de
  -- l'ancien), deux Chanceliers au plus, un titulaire par conseiller.
  if nouveau = 'gm' then
    select count(*) into occupant from public.membres_alliances
      where alliance = ma_ligne.alliance and role = 'gm'
        and arpenteur <> moi and arpenteur <> membre;
    if occupant > 0 then
      return 'siege_pris';
    end if;
  elsif nouveau = 'chancelier' then
    select count(*) into occupant from public.membres_alliances
      where alliance = ma_ligne.alliance and role = 'chancelier'
        and arpenteur <> membre;
    if occupant >= 2 then
      return 'siege_pris';
    end if;
  elsif nouveau in ('tresorier', 'diplomate', 'carto', 'archiviste',
      'naturaliste', 'ornitho') then
    select count(*) into occupant from public.membres_alliances
      where alliance = ma_ligne.alliance and role = nouveau;
    if occupant >= 1 then
      return 'siege_pris';
    end if;
  end if;
  ancien := sa_ligne.role;
  update public.membres_alliances set role = nouveau, nomme_par = moi
    where arpenteur = membre;
  -- le transfert du titre : l'ancien Grand Maître rejoint le corps.
  if nouveau = 'gm' then
    update public.membres_alliances set role = 'compagnon'
      where arpenteur = moi;
  end if;
  insert into public.nominations (alliance, acteur, membre, ancien_role, nouveau_role)
    values (ma_ligne.alliance, moi, membre, ancien, nouveau);
  -- v0.2.81 : une fois nommé, l'arpenteur n'a plus de demande de
  -- siège en attente : elle est exaucée ou dépassée.
  delete from public.demandes_postes
    where demandeur = membre and verdict is null;
  return 'nomme';
end;
$$;

-- ----- v0.2.81 : Les demandes de siège (la main des conseillers) -----
-- Demande de Benjamin du 2026-12-27 : « les compagnons peuvent faire
-- des demandes de poste qui peuvent être acceptées ou refusées ».
-- Un COMPAGNON demande un siège (jamais celui du Grand Maître : le
-- titre se transmet, il ne se demande pas) ; la main qui peut nommer
-- à ce siège l'ACCEPTERA ou la REFUSERA (Grand Maître partout,
-- Chancelier sous le rang de conseiller, conseiller sur ses
-- assistants). Une seule demande en attente par arpenteur : une
-- nouvelle chasse l'ancienne. L'acceptation REPASSE par nommer_membre
-- (mêmes droits, mêmes quotas, journal de la Cour gravé). Rien ne
-- s'écrit depuis le navigateur : les RPC seuls gravent.

create table if not exists public.demandes_postes (
  id bigint generated always as identity primary key,
  alliance bigint not null references public.alliances (id) on delete cascade,
  demandeur uuid not null references public.profils (id) on delete cascade,
  siege text not null,
  demandee_le timestamptz not null default now(),
  verdict text,
  tranchee_par uuid references public.profils (id) on delete set null,
  tranchee_le timestamptz
);

alter table public.demandes_postes enable row level security;

drop policy if exists demandes_lues_par_les_membres on public.demandes_postes;
create policy demandes_lues_par_les_membres
  on public.demandes_postes for select
  using (
    exists (
      select 1 from public.membres_alliances m
      where m.arpenteur = auth.uid()
        and m.alliance = demandes_postes.alliance
    )
  );

-- Demander : seul un Compagnon demande, et jamais le titre de Grand
-- Maître. Une seule demande en attente : la nouvelle chasse l'ancienne.
create or replace function public.demander_siege(siege text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  ma_ligne record;
begin
  if auth.uid() is null then
    return 'hors_session';
  end if;
  if siege is null or siege not in ('chancelier', 'tresorier', 'diplomate',
      'carto', 'archiviste', 'naturaliste', 'ornitho', 'marechal',
      'intendant', 'eclaireur', 'herboriste', 'phyto', 'guetteur',
      'compteur') then
    return 'siege_inconnu';
  end if;
  select * into ma_ligne from public.membres_alliances
    where arpenteur = auth.uid();
  if ma_ligne.alliance is null then
    return 'hors_alliance';
  end if;
  -- les sièges se donnent, ils ne se prennent pas : seul le corps
  -- des Compagnons demande.
  if ma_ligne.role <> 'compagnon' then
    return 'pas_compagnon';
  end if;
  delete from public.demandes_postes
    where demandeur = auth.uid() and verdict is null;
  insert into public.demandes_postes (alliance, demandeur, siege)
    values (ma_ligne.alliance, auth.uid(), siege);
  return 'demandee';
end;
$$;

-- Retirer sa demande : le Compagnon reprend sa candidature, la main
-- qui allait trancher n'aura rien à juger.
create or replace function public.retirer_demande()
returns text
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return 'hors_session';
  end if;
  delete from public.demandes_postes
    where demandeur = auth.uid() and verdict is null;
  return 'retiree';
end;
$$;

-- Trancher : accepter REPASSE par nommer_membre (mêmes droits, mêmes
-- quotas, journal de la Cour gravé) ; refuser exige la même main
-- qu'accepter, celle qui peut nommer au siège demandé.
create or replace function public.trancher_demande(demande bigint, accepte boolean)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  ma_ligne record;
  la_demande record;
  verdict text;
begin
  if auth.uid() is null then
    return 'hors_session';
  end if;
  select * into ma_ligne from public.membres_alliances
    where arpenteur = auth.uid();
  if ma_ligne.alliance is null then
    return 'hors_alliance';
  end if;
  select * into la_demande from public.demandes_postes
    where id = demande;
  if la_demande.id is null or la_demande.alliance <> ma_ligne.alliance then
    return 'inconnu';
  end if;
  if la_demande.verdict is not null then
    return 'deja';
  end if;
  -- trancher exige la main qui nomme à ce siège : le Grand Maître
  -- partout, le Chancelier sous le rang de conseiller, chaque
  -- conseiller sur ses seuls assistants (v0.2.81).
  if ma_ligne.role = 'gm' then
    null;
  elsif ma_ligne.role = 'chancelier' and la_demande.siege in
      ('marechal', 'intendant', 'eclaireur', 'herboriste', 'phyto',
       'guetteur', 'compteur') then
    null;
  elsif ma_ligne.role in ('tresorier', 'carto', 'naturaliste', 'ornitho')
      and exists (
        select 1 from (values
          ('carto', 'marechal'), ('carto', 'eclaireur'),
          ('tresorier', 'intendant'),
          ('naturaliste', 'herboriste'), ('naturaliste', 'phyto'),
          ('ornitho', 'guetteur'), ('ornitho', 'compteur')
        ) as domaines(conseiller, assistant)
        where domaines.conseiller = ma_ligne.role
          and domaines.assistant = la_demande.siege
      ) then
    null;
  else
    return 'interdit';
  end if;
  if not accepte then
    update public.demandes_postes
      set verdict = 'refuse', tranchee_par = auth.uid(), tranchee_le = now()
      where id = demande;
    return 'refuse';
  end if;
  verdict := public.nommer_membre(la_demande.demandeur, la_demande.siege);
  if verdict = 'nomme' then
    update public.demandes_postes
      set verdict = 'accepte', tranchee_par = auth.uid(), tranchee_le = now()
      where id = demande;
    return 'accepte';
  end if;
  -- siège déjà tenu, main dépassée, membre parti : la demande
  -- reste sur la table, le verdict se lit et se juge.
  return verdict;
end;
$$;

-- ---------- 7. Le Nuage : la sauvegarde de compte (v0.2.73) ----------
-- Incident du 2026-12-26 : « Effacer et réinitialiser » du site emporte
-- la sauvegarde locale (localStorage) avec le cache. Le Nuage corrige le
-- fond : chaque arpenteur connecté garde UNE copie de sa sauvegarde
-- dans la base, écrite par le jeu au plus une fois par minute, relue au
-- démarrage pour proposer la reprise. Personne d'autre que son
-- propriétaire ne lit ni n'écrit cette ligne (RLS ci-dessous).

create table if not exists public.sauvegardes (
  arpenteur uuid primary key references public.profils (id) on delete cascade,
  contenu jsonb not null,
  taille integer not null default 0,
  maj_le timestamptz not null default now()
);

comment on table public.sauvegardes is
  'Le Nuage de la Guilde : une copie de sauvegarde par arpenteur, relue pour reprendre après un appareil vidé.';

alter table public.sauvegardes enable row level security;

-- Un coffre de sauvegarde, pas un grenier : 2 Mo au plus. La paire
-- drop/add garde le schéma rejouable sans risque.
alter table public.sauvegardes
  drop constraint if exists taille_coffre;

alter table public.sauvegardes
  add constraint taille_coffre check (taille <= 2000000);

-- RLS : seul le propriétaire lit et écrit SA ligne ; jamais de delete
-- client (une sauvegarde dans le nuage ne disparaît pas par accident).
drop policy if exists sauvegarde_lue_par_son_propre on public.sauvegardes;
create policy sauvegarde_lue_par_son_propre
  on public.sauvegardes for select
  using (arpenteur = auth.uid());

drop policy if exists sauvegarde_ecrite_par_son_propre on public.sauvegardes;
create policy sauvegarde_ecrite_par_son_propre
  on public.sauvegardes for insert
  with check (arpenteur = auth.uid());

drop policy if exists sauvegarde_maj_par_son_propre on public.sauvegardes;
create policy sauvegarde_maj_par_son_propre
  on public.sauvegardes for update
  using (arpenteur = auth.uid())
  with check (arpenteur = auth.uid());

-- ---------- 8. Realtime ----------
-- Le mode Rencontre (v0.2.65 et suivantes) utilisera les canaux broadcast
-- de Supabase (supabase.channel('rencontre-...')) : éphémères, jamais
-- écrits en base, aucune table de positions à créer ici. La position
-- d'un arpenteur ne vit que dans la mémoire du canal, le temps du mode
-- Rencontre, et se coupe en le refermant.
