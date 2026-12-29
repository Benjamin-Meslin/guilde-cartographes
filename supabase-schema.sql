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
   le nomme accepte ou refuse), puis en v0.2.88 (le Marché : troc et
   ventes sous scellé entre amis, par pigeon porteur ou de la main à
   la main), puis en v0.2.89 (le Mode Rencontre : les policies des
   canaux privés sur realtime.messages, sans aucune table de
   positions), puis en v0.2.97 (les invitations à l'alliance : tout
   membre recrute ses amis liés, par pigeon voyageur ou de la main à
   la main).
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
     l'historique, jamais une lecture publique. Exception transitoire
     (v0.2.88, le Marché) : la proposition directe garde la position de
     l'offreur le temps de mesurer les 250 m de la main à la main,
     elle est mise à NULL à TOUTE résolution (accepté, refusé, annulé,
     expiré), jamais le trajet, jamais l'historique, jamais une
     lecture publique au-delà des deux amis ;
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
-- Leçon v0.2.102 (incident 42702, rapporté par Benjamin après le
-- recollage du schéma : « référence de colonne destinataire ambiguë »)
-- : le paramètre destinataire est homonyme de la colonne
-- amis.destinataire, et « a.destinataire = destinataire » est
-- ambigu pour PostgreSQL dès qu'une requête joint la table. Remède
-- canonique : #variable_conflict use_variable, un nom nu dans une
-- requête désigne TOUJOURS le paramètre, jamais la colonne (les
-- colonnes restent qualifiées par leur table, patron v0.2.88).
#variable_conflict use_variable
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
      ), '[]'::json),
      -- v0.2.83 : les ornements de banderole possédés (achetés à la
      -- Caisse), et les primes versées aux membres, les 10 dernières
      -- d'abord ('a_moi' dit si l'une m'attend encore à prendre).
      'ornements', coalesce((
        select json_agg(o.article order by o.id)
        from public.ornements_alliances o
        where o.alliance = a.id
      ), '[]'::json),
      'primes', coalesce((
        select json_agg(json_build_object(
          'id', t.id,
          'donateur', t.donateur_pseudo,
          'beneficiaire', t.beneficiaire_pseudo,
          'montant', t.montant,
          'libelle', t.libelle,
          'quand', extract(epoch from t.quand),
          'prise', t.prise_le is not null,
          'a_moi', t.beneficiaire = moi
        ))
        from (
          select pr.id, pa.pseudo as donateur_pseudo, pb.pseudo as beneficiaire_pseudo,
                 pr.beneficiaire, pr.montant, pr.libelle, pr.quand, pr.prise_le
          from public.primes_alliances pr
            join public.profils pa on pa.id = pr.donateur
            join public.profils pb on pb.id = pr.beneficiaire
          where pr.alliance = a.id
          order by pr.id desc
          limit 10
        ) t
      ), '[]'::json),
      -- v0.2.85 : l'expédition en cours (ou null) : le type, la
      -- marche, l'objectif, la récompense et l'heure de fin ; le
      -- volet Alliance en tire la barre et le compte à rebours.
      'expedition', (
        select json_build_object(
          'type', e.type,
          'objectif', e.objectif,
          'marche', e.marche,
          'cible_carto', e.cible_carto,
          'pas_carto', e.pas_carto,
          'cible_nat', e.cible_nat,
          'pas_nat', e.pas_nat,
          'recompense', e.recompense,
          'fin', extract(epoch from e.lancee_le) + (e.duree_heures * 3600),
          'atteinte', (e.atteinte_le is not null)
        )
        from public.expeditions e
        where e.alliance = a.id
          and e.lancee_le + (e.duree_heures * interval '1 hour') > now()
        order by e.id desc
        limit 1
      ),
      -- v0.2.114 : la Cartothèque de l'alliance (propositions,
      -- galerie, trophées, feuilles vendues) et le Marché des
      -- cartes des autres alliances (en vente seulement).
      'cartes', coalesce((
        select json_agg(json_build_object(
          'id', t.id,
          'createur', t.pseudo,
          'titre', t.titre,
          'fichier', t.fichier,
          'exposee', t.exposee,
          'prix', t.prix,
          'en_vente', t.en_vente,
          'vendue_a', t.vendue_a,
          'vendeuse', t.vendeuse,
          'acheteuse', t.acheteuse,
          'proposee_le', extract(epoch from t.proposee_le)
        ) order by t.id)
        from (
          select c.id, p.pseudo, c.titre, c.fichier, c.exposee, c.prix,
                 c.en_vente, c.vendue_a, c.proposee_le,
                 av.nom as vendeuse, aa.nom as acheteuse
          from public.cartes_alliances c
            join public.profils p on p.id = c.createur
            left join public.alliances av on av.id = c.alliance
            left join public.alliances aa on aa.id = c.vendue_a
          where c.alliance = a.id or c.vendue_a = a.id
          order by c.id desc
          limit 50
        ) t
      ), '[]'::json),
      'marche_cartes', coalesce((
        select json_agg(json_build_object(
          'id', t.id,
          'createur', t.pseudo,
          'titre', t.titre,
          'fichier', t.fichier,
          'prix', t.prix,
          'vendeuse', t.vendeuse
        ) order by t.prix)
        from (
          select c.id, p.pseudo, c.titre, c.fichier, c.prix,
                 av.nom as vendeuse
          from public.cartes_alliances c
            join public.profils p on p.id = c.createur
            join public.alliances av on av.id = c.alliance
          where c.en_vente and c.vendue_a is null and c.alliance <> a.id
        ) t
      ), '[]'::json),
      -- v0.2.115 : ma prime de la semaine : le montant selon MON étage
      -- (le barème vit au serveur, jamais chez le client) et si je l'ai
      -- déjà touchée. Le volet l'affiche, toucher_prime_hebdo marque.
      'prime_hebdo', (
        select json_build_object(
          'montant', public.montant_prime_hebdo(ma_ligne.role),
          'touchee', exists (
            select 1 from public.primes_hebdo ph
            where ph.membre = moi
              and ph.semaine = date_trunc('week', now())::date
          )
        )
      ),
      -- v0.2.116 : les faisceaux vivants de la triangulation d'équipe
      -- (24 heures, un par arpenteur) et les dix dernières
      -- triangulations validées. Le client révèle chaque cœur UNE
      -- fois (il tient le registre des identifiants), l'XP ne paie
      -- que les viseurs : a_moi tranche au serveur, jamais au client.
      'visees_equipe', coalesce((
        select json_agg(json_build_object(
          'pseudo', t.pseudo,
          'lat', t.latitude,
          'lon', t.longitude,
          'cap', t.cap,
          'portee', t.portee,
          'posee', extract(epoch from t.posee_le)
        ) order by t.posee_le desc)
        from (
          select v.id, p.pseudo, v.latitude, v.longitude, v.cap, v.portee, v.posee_le
          from public.visees_equipe v
            join public.profils p on p.id = v.arpenteur
          where v.alliance = a.id
            and v.posee_le > now() - interval '24 hours'
          order by v.posee_le desc
          limit 50
        ) t
      ), '[]'::json),
      'triangulations', coalesce((
        select json_agg(json_build_object(
          'id', t.id,
          'lat', t.latitude,
          'lon', t.longitude,
          'rayon', t.rayon,
          'xp', t.xp,
          'viseurs', t.pseudos,
          'a_moi', moi = any (t.les_viseurs),
          'quand', extract(epoch from t.validee_le)
        ) order by t.id desc)
        from (
          select tr.id, tr.latitude, tr.longitude, tr.rayon, tr.xp,
                 tr.viseurs as les_viseurs, tr.validee_le,
                 (select array_agg(p.pseudo)
                  from public.profils p
                  where p.id = any (tr.viseurs)) as pseudos
          from public.triangulations_equipe tr
          where tr.alliance = a.id
          order by tr.id desc
          limit 10
        ) t
      ), '[]'::json),
      -- v0.2.86 : les avants-postes de l'alliance (lieux réels où le
      -- tableau se lit) et MA nomination pendante (le siège attend
      -- mon passage à un avant-poste, ou null).
      'avant_postes', coalesce((
        select json_agg(json_build_object(
          'id', o.id,
          'nom', o.nom,
          'lat', o.latitude,
          'lon', o.longitude
        ) order by o.id)
        from public.avant_postes o
        where o.alliance = a.id
      ), '[]'::json),
      'ma_nomination', (
        select json_build_object(
          'nouveau', n.nouveau_role,
          'acteur', pa.pseudo,
          'quand', extract(epoch from n.quand)
        )
        from public.nominations n
          join public.profils pa on pa.id = n.acteur
        where n.membre = moi and n.acceptee_le is null
        order by n.id desc
        limit 1
      )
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
-- v0.2.83 : la prime porte AUSSI la renommée, 10 points fixes par
-- Charge finie (arbitré par Benjamin le 2026-12-27), et le niveau
-- suit les paliers (100, 300, 700, 1500 points). L'ancienne fonction
-- tombe avant la nouvelle (remède 42P13, déjà appliqué à mes_amis et
-- envoyer_pigeon).
drop function if exists public.verser_prime_charge(integer, text);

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
    set tresorerie = tresorerie + montant,
        renommee = renommee + 10,
        niveau = public.niveau_alliance(renommee + 10)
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
  le_pseudo text;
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
      'guetteur', 'compteur', 'compagnon', 'cartothequaire',
      'negociateur') then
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
  -- v0.2.114 : le Diplomate nomme le Négociateur de cartes,
  -- l'Archiviste nomme le Cartothécaire.
  if ma_ligne.role in ('tresorier', 'carto', 'naturaliste', 'ornitho',
      'diplomate', 'archiviste')
      and not exists (
      select 1 from (values
        ('carto', 'marechal'), ('carto', 'eclaireur'),
        ('tresorier', 'intendant'),
        ('naturaliste', 'herboriste'), ('naturaliste', 'phyto'),
        ('ornitho', 'guetteur'), ('ornitho', 'compteur'),
        ('archiviste', 'cartothequaire'), ('diplomate', 'negociateur')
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
  select pseudo into le_pseudo from public.profils where id = membre;
  insert into public.nominations (alliance, acteur, membre, ancien_role, nouveau_role, acceptee_le)
    values (ma_ligne.alliance, moi, membre, ancien, nouveau,
            case when nouveau = 'compagnon' then now() else null end);
  -- v0.2.81 : une fois nommé, l'arpenteur n'a plus de demande de
  -- siège en attente : elle est exaucée ou dépassée.
  delete from public.demandes_postes
    where demandeur = membre and verdict is null;
  -- v0.2.86 (arbitrage de Benjamin) : les RÔLES se prennent SUR
  -- PLACE, à un avant-poste de l'alliance, et l'officialisation est
  -- PUBLIQUE. Une rétrogradation n'attend personne : le siège se
  -- quitte sans l'accord du rétrogradé, l'annonce rejoint le tableau.
  if nouveau = 'compagnon' then
    update public.membres_alliances set role = 'compagnon', nomme_par = moi
      where arpenteur = membre;
    insert into public.tableau_alliances (alliance, auteur, nature, texte)
      values (ma_ligne.alliance, moi, 'role',
              'Rétrogradation : ' || le_pseudo || ' redevient compagnon.');
    return 'retrograde';
  end if;
  -- une promotion grave la nomination PENDANTE : le rôle ne change
  -- de main que lorsque le nommé l'accepte à un avant-poste, et
  -- l'annonce publique prévient toute l'alliance.
  insert into public.tableau_alliances (alliance, auteur, nature, texte)
    values (ma_ligne.alliance, moi, 'role',
            'La Cour nomme ' || le_pseudo || ' au siège de ' || nouveau ||
            ' : rendez-vous à un avant-poste pour l''accepter.');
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
      'compteur', 'cartothequaire', 'negociateur') then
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
       'guetteur', 'compteur', 'cartothequaire', 'negociateur') then
    null;
  elsif ma_ligne.role in ('tresorier', 'carto', 'naturaliste', 'ornitho',
      'diplomate', 'archiviste')
      and exists (
        select 1 from (values
          ('carto', 'marechal'), ('carto', 'eclaireur'),
          ('tresorier', 'intendant'),
          ('naturaliste', 'herboriste'), ('naturaliste', 'phyto'),
          ('ornitho', 'guetteur'), ('ornitho', 'compteur'),
          ('archiviste', 'cartothequaire'), ('diplomate', 'negociateur')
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

-- ----- La renommée, les niveaux, la Boutique et les primes (v0.2.83) -----
-- Design « Alliances vivantes » point (d), arbitré par Benjamin le
-- 2026-12-27 : la renommée est une JAUGE COLLECTIVE, pas de l'argent
-- (« la Caisse achète, la jauge fait grandir »). Chaque Charge finie
-- verse 10 POINTS DE RENOMMÉE (points fixes, arbitré), les paliers
-- montent l'alliance de NIVEAU : 100, 300, 700 puis 1500 points.
-- Chaque palier ouvre UNE PLACE DE CHARGE en plus et, selon le
-- palier, un ornement de banderole (niveaux 2 et 4) ou un sceau
-- amélioré (niveaux 3 et 5) : ces gains de palier se déduisent du
-- niveau côté client, rien ne se grave ici.
-- La Boutique achète des ornements de banderole À LA CAISSE et les
-- primes versées aux membres y puisent aussi : JAMAIS de retrait
-- personnel (le garde-fou du Comptoir tient : pas de prime à
-- soi-même), le Trésorier opère jusqu'à 100 florins, au-delà le
-- sceau du Grand Maître ou du Chancelier est requis (design : ici
-- tranché par le rôle de l'appelant, sans workflow d'approbation).
-- Tout passe par RPC : le catalogue des ornements est gravé côté
-- serveur, le client n'en tient que le miroir d'affichage.

-- Le niveau d'une alliance, miroir des paliers de renommée.
create or replace function public.niveau_alliance(points integer)
returns integer
language sql
as $$
  select case
    when points >= 1500 then 5
    when points >= 700 then 4
    when points >= 300 then 3
    when points >= 100 then 2
    else 1
  end;
$$;

-- Les ornements de banderole possédés : un par alliance et article,
-- gravés à l'achat (le RPC seul écrit, jamais le navigateur).
create table if not exists public.ornements_alliances (
  id bigint generated always as identity primary key,
  alliance bigint not null references public.alliances (id) on delete cascade,
  article text not null,
  achete uuid not null references public.profils (id) on delete cascade,
  quand timestamptz not null default now(),
  unique (alliance, article)
);

alter table public.ornements_alliances enable row level security;

drop policy if exists ornements_lus_par_les_membres on public.ornements_alliances;
create policy ornements_lus_par_les_membres
  on public.ornements_alliances for select
  using (
    exists (
      select 1 from public.membres_alliances m
      where m.arpenteur = auth.uid()
        and m.alliance = ornements_alliances.alliance
    )
  );

-- Acheter un ornement : le catalogue est gravé ICI (le client n'en
-- tient que le miroir). Tout ornement coûte plus de 100 florins :
-- l'achat vit au sceau du Grand Maître ou du Chancelier, le
-- Trésorier reçoit 'accord_requis' (le garde-fou du design).
create or replace function public.acheter_ornement(ornement text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  ma_ligne public.membres_alliances%rowtype;
  l_article text;
  le_prix integer;
begin
  if moi is null then
    return 'hors_session';
  end if;
  l_article := trim(coalesce(ornement, ''));
  le_prix := case l_article
    when 'lauriers' then 250
    when 'etoile' then 500
    when 'rose' then 1000
    when 'couronne' then 2500
    else null
  end;
  if le_prix is null then
    return 'article_inconnu';
  end if;
  select * into ma_ligne from public.membres_alliances where arpenteur = moi;
  if not found then
    return 'pas_membre';
  end if;
  if ma_ligne.role not in ('gm', 'chancelier') then
    return 'accord_requis';
  end if;
  if exists (
    select 1 from public.ornements_alliances
    where alliance = ma_ligne.alliance and article = l_article
  ) then
    return 'deja_achete';
  end if;
  if (select tresorerie from public.alliances where id = ma_ligne.alliance) < le_prix then
    return 'caisse_insuffisante';
  end if;
  update public.alliances
    set tresorerie = tresorerie - le_prix
    where id = ma_ligne.alliance;
  insert into public.ornements_alliances (alliance, achete, article)
    values (ma_ligne.alliance, moi, l_article);
  insert into public.ecritures_alliances (alliance, arpenteur, sens, montant, libelle)
    values (ma_ligne.alliance, moi, 'depense', le_prix, 'ornement de banderole : ' || l_article);
  return 'ornement_achete';
end;
$$;

-- Les primes versées aux membres depuis la Caisse : la prime se
-- RÉCLAME par son bénéficiaire (la bourse reste LOCALE, le serveur
-- ne la voit jamais : prendre_prime marque la prime, le client
-- crédite alors sa bourse, même patron que le colis du pigeon).
create table if not exists public.primes_alliances (
  id bigint generated always as identity primary key,
  alliance bigint not null references public.alliances (id) on delete cascade,
  donateur uuid not null references public.profils (id) on delete cascade,
  beneficiaire uuid not null references public.profils (id) on delete cascade,
  montant integer not null check (montant >= 1),
  libelle text not null default '',
  quand timestamptz not null default now(),
  prise_le timestamptz
);

alter table public.primes_alliances enable row level security;

drop policy if exists primes_lues_par_les_membres on public.primes_alliances;
create policy primes_lues_par_les_membres
  on public.primes_alliances for select
  using (
    exists (
      select 1 from public.membres_alliances m
      where m.arpenteur = auth.uid()
        and m.alliance = primes_alliances.alliance
    )
  );

-- Verser une prime à un membre : le Grand Maître et le Chancelier
-- opèrent jusqu'à 1000 florins, le Trésorier jusqu'à 100 (au-delà :
-- accord_requis, le garde-fou du design), personne ne se prime
-- soi-même (jamais de retrait personnel). La Caisse paie à la
-- signature, la prime attend son bénéficiaire.
create or replace function public.verser_prime_membre(beneficiaire uuid, montant integer, libelle text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  ma_ligne public.membres_alliances%rowtype;
  sa_ligne public.membres_alliances%rowtype;
  son_pseudo text;
begin
  if moi is null then
    return 'hors_session';
  end if;
  if montant is null or montant < 1 or montant > 1000 then
    return 'montant_invalide';
  end if;
  select * into ma_ligne from public.membres_alliances where arpenteur = moi;
  if not found then
    return 'pas_membre';
  end if;
  if beneficiaire is null or beneficiaire = moi then
    return 'pas_soi_meme';
  end if;
  if ma_ligne.role not in ('gm', 'chancelier', 'tresorier') then
    return 'interdit';
  end if;
  if ma_ligne.role = 'tresorier' and montant > 100 then
    return 'accord_requis';
  end if;
  select * into sa_ligne from public.membres_alliances
  where arpenteur = beneficiaire and alliance = ma_ligne.alliance;
  if not found then
    return 'destinataire_inconnu';
  end if;
  if (select tresorerie from public.alliances where id = ma_ligne.alliance) < montant then
    return 'caisse_insuffisante';
  end if;
  select pseudo into son_pseudo from public.profils where id = beneficiaire;
  update public.alliances
    set tresorerie = tresorerie - montant
    where id = ma_ligne.alliance;
  insert into public.primes_alliances (alliance, donateur, beneficiaire, montant, libelle)
    values (ma_ligne.alliance, moi, beneficiaire, montant,
      coalesce(nullif(trim(libelle), ''), 'prime de la Guilde'));
  insert into public.ecritures_alliances (alliance, arpenteur, sens, montant, libelle)
    values (ma_ligne.alliance, moi, 'prime', montant, 'prime à ' || coalesce(son_pseudo, 'un arpenteur'));
  return 'prime_versee';
end;
$$;

-- Prendre sa prime : le bénéficiaire seul, une fois. Le montant a
-- déjà quitté la Caisse au versement ; la prise ne fait que marquer
-- (le client crédite alors sa bourse locale, au verdict 'prise').
create or replace function public.prendre_prime(la_prime bigint)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  la_ligne public.primes_alliances%rowtype;
begin
  if moi is null then
    return 'hors_session';
  end if;
  select * into la_ligne from public.primes_alliances
  where id = la_prime for update;
  if not found then
    return 'introuvable';
  end if;
  if la_ligne.beneficiaire <> moi then
    return 'interdit';
  end if;
  if la_ligne.prise_le is not null then
    return 'deja_prise';
  end if;
  update public.primes_alliances
    set prise_le = now()
    where id = la_prime;
  return 'prise';
end;
$$;

-- ---------- 6bis. La part cartographiée de l'alliance (v0.2.84 + v0.2.85) ----------
-- Demande de Benjamin le 2026-12-27 : « la cartographie faite par un
-- membre de l'alliance cartographie également pour les autres membres
-- (+0,5 florin par feuille cartographiée pour l'alliance) », retouchée
-- quatre fois le jour même. Design final : TOUTE feuille NOUVELLE
-- marchée par un membre, même hors expédition, verse un DEMI-FLORIN
-- à la Caisse commune (le fin gravier marchée du Core, jamais le
-- papier pré-cartographié de la Guilde) ; le client annonce les CLÉS
-- de ses feuilles (morcelées par 1000, borne anti-spam), le serveur
-- dédoublonne par alliance : une feuille ne paie qu'une fois. La
-- Caisse est en florins ENTIERS, les demi-florins se bankent dans le
-- compteur feuilles_partagees (1 florin versé toutes les 2 feuilles,
-- jamais perdu, jamais arrondi). Les clés servent AUSSI d'Atlas
-- partagé : pendant une expédition (6ter), les feuilles nouvelles
-- rejoignent la carte des autres membres ; hors expédition, la
-- feuille paie pour la Caisse mais NE rejoint PAS l'atlas, rien ne
-- se simplifie au seul pas GPS (arbitrage de Benjamin). Le client ne
-- CRÉDITE RIEN : le serveur tient la Caisse et l'atlas.

alter table public.alliances
  add column if not exists feuilles_partagees integer not null default 0;

comment on column public.alliances.feuilles_partagees is
  'Les feuilles cartographiées par les membres : un demi-florin chacune, bankées ici et versées à la Caisse par florins entiers (1 toutes les 2 feuilles).';

-- L'Atlas de l'alliance : une ligne par feuille NOUVELLE annoncée par
-- un membre (cle = la cellule du fin gravier, la même que le
-- brouillard du Core). Le serveur dédoublonne par (alliance, cle) :
-- personne ne paie ni ne partage deux fois la même feuille. La
-- colonne partagee dit si la feuille a rejoint l'Atlas partagé (elle
-- ne le fait que pendant une expédition, voir 6ter).
create table if not exists public.feuilles_alliances (
  id bigint generated always as identity primary key,
  alliance bigint not null references public.alliances (id) on delete cascade,
  cle text not null,
  par uuid not null references public.profils (id) on delete cascade,
  partagee boolean not null default false,
  quand timestamptz not null default now(),
  unique (alliance, cle)
);

alter table public.feuilles_alliances enable row level security;

drop policy if exists feuilles_lues_par_les_membres on public.feuilles_alliances;
create policy feuilles_lues_par_les_membres
  on public.feuilles_alliances for select
  using (
    exists (
      select 1 from public.membres_alliances m
      where m.arpenteur = auth.uid()
        and m.alliance = feuilles_alliances.alliance
    )
  );

-- ---------- 6ter. Les expéditions de l'alliance (v0.2.85) ----------
-- Arbitrage final de Benjamin (2026-12-27) : « les florins de
-- l'alliance servent en fait à lancer des expéditions (par exemple
-- 200 florins = un jour d'expédition) » ; le lanceur, Grand Maître
-- ou Chancelier, CHOISIT l'objectif : feuilles trouvées, quêtes de
-- cartographe rendues ou quêtes de naturaliste rendues (les
-- commissions de botanique comptent naturaliste, les autres
-- cartographe) ; « il faudrait tout de même que tout le monde
-- puisse participer » : l'objectif compte les pas de TOUS les
-- membres, et l'objectif comme la récompense suivent la TAILLE de
-- l'alliance pour ne pas défavoriser les petites (50 feuilles ou
-- 3 quêtes PAR MEMBRE, 25 florins PAR MEMBRE). Pendant l'expédition,
-- l'ATLAS PARTAGÉ s'ouvre : les feuilles NOUVELLES marchées
-- rejoignent la carte des autres membres (sans payer la prime ni la
-- part, elles ne re-contribuent jamais : seules TES feuilles
-- partent). Une expédition à la fois, une seule récompense par
-- expédition, le serveur tranche tout.

create table if not exists public.expeditions (
  id bigint generated always as identity primary key,
  alliance bigint not null references public.alliances (id) on delete cascade,
  type text not null check (type in ('feuilles', 'cartographe', 'naturaliste', 'complete')),
  objectif integer not null,
  marche integer not null default 0,
  recompense integer not null,
  lancee_le timestamptz not null default now(),
  duree_heures integer not null default 24,
  atteinte_le timestamptz
);

alter table public.expeditions enable row level security;

drop policy if exists expeditions_lues_par_les_membres on public.expeditions;
create policy expeditions_lues_par_les_membres
  on public.expeditions for select
  using (
    exists (
      select 1 from public.membres_alliances m
      where m.arpenteur = auth.uid()
        and m.alliance = expeditions.alliance
    )
  );

-- v0.2.113 : L'EXPÉDITION COMPLÈTE (demande de Benjamin du 2026-12-27 :
-- « il faut également ajouter un nouveau type d'expédition :
-- l'expédition complète qui comprend 5 feuille par membre, 1 quête
-- de cartographie par membre et 1 quête de naturaliste par membre »,
-- arbitrée le même jour : récompense et coût identiques aux autres,
-- 200 florins par membre). Le type 'complete' rejoint la contrainte
-- (recollée ci-dessous, la table existe déjà en production) et la
-- ligne gagne les compteurs de ses quêtes : les feuilles restent
-- dans marche/objectif, les quêtes de cartographe et de naturaliste
-- vivent dans pas_carto/cible_carto et pas_nat/cible_nat (nulles
-- pour les autres types).
alter table public.expeditions
  drop constraint if exists expeditions_type_check;
alter table public.expeditions
  add constraint expeditions_type_check
  check (type in ('feuilles', 'cartographe', 'naturaliste', 'complete'));
alter table public.expeditions add column if not exists cible_carto integer;
alter table public.expeditions add column if not exists pas_carto integer not null default 0;
alter table public.expeditions add column if not exists cible_nat integer;
alter table public.expeditions add column if not exists pas_nat integer not null default 0;

-- Lancer l'expédition : le sceau du Grand Maître ou du Chancelier
-- (patron de acheter_ornement), la Caisse paie 200 florins pour
-- 24 heures, jamais deux expéditions à la fois. L'objectif et la
-- récompense se gravent ICI, à la taille de l'alliance du jour.
create or replace function public.lancer_expedition(objectif text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  ma_ligne public.membres_alliances%rowtype;
  membres integer;
begin
  if moi is null then
    return 'hors_session';
  end if;
  if objectif is null or objectif not in ('feuilles', 'cartographe', 'naturaliste', 'complete') then
    return 'objectif_invalide';
  end if;
  select * into ma_ligne from public.membres_alliances where arpenteur = moi;
  if not found then
    return 'pas_membre';
  end if;
  if ma_ligne.role not in ('gm', 'chancelier') then
    return 'accord_requis';
  end if;
  if exists (
    select 1 from public.expeditions e
    where e.alliance = ma_ligne.alliance
      and e.lancee_le + (e.duree_heures * interval '1 hour') > now()
  ) then
    return 'expedition_en_cours';
  end if;
  if (select tresorerie from public.alliances where id = ma_ligne.alliance) < 200 then
    return 'caisse_insuffisante';
  end if;
  select count(*) into membres from public.membres_alliances where alliance = ma_ligne.alliance;
  update public.alliances
    set tresorerie = tresorerie - 200
    where id = ma_ligne.alliance;
  -- v0.2.109 : arbitrage de Benjamin du 2026-12-27 (« il faut que
  -- cela augmente de manière logique en fonction des membres, on va
  -- plutôt dire 10 feuilles par membre pour les expéditions carto.
  -- Il faut également que les récompenses soient plus importantes,
  -- puisqu'une bonne partie va à la Guilde et que les expéditions
  -- coûtent 200 florins ») : l'objectif FEUILLES revient AU RYTHME
  -- PAR MEMBRE, à 10 feuilles (le v0.2.108 comptait 50 au total,
  -- raide pour une petite alliance ; le v0.2.85 comptait 50 par
  -- membre, trop), et la récompense triple : 200 florins par membre
  -- (600 pour 3 membres, contre les 200 du lancement). Les quêtes
  -- restent à 3 par membre.
  -- v0.2.113 : l'expédition complète grave SES trois cibles : 5
  -- feuilles, 1 quête de cartographe et 1 quête de naturaliste par
  -- membre (récompense et coût identiques aux autres, 200 florins
  -- par membre) ; les autres types laissent les cibles de quêtes
  -- nulles.
  insert into public.expeditions (alliance, type, objectif, recompense, cible_carto, cible_nat)
    values (
      ma_ligne.alliance,
      objectif,
      (case objectif when 'feuilles' then 10 when 'complete' then 5 else 3 end) * greatest(membres, 1),
      200 * greatest(membres, 1),
      case objectif when 'complete' then greatest(membres, 1) end,
      case objectif when 'complete' then greatest(membres, 1) end
    );
  insert into public.ecritures_alliances (alliance, arpenteur, sens, montant, libelle)
    values (ma_ligne.alliance, moi, 'depense', 200, 'expédition : ' || objectif);
  -- v0.2.86 : l'annonce part SEULE au tableau, l'alliance entière la
  -- lit aux avants-postes.
  insert into public.tableau_alliances (alliance, auteur, nature, texte)
    values (ma_ligne.alliance, moi, 'expedition',
            'Une expédition part : ' || objectif ||
            '. L''Atlas partagé est ouvert, bonne route à tous.');
  return 'expedition_lancee';
end;
$$;

-- La quête rendue compte pour l'expédition du même métier : le client
-- honnête ne compte que les commissions réellement accomplies (même
-- confiance que les feuilles), le serveur borne le reste, une seule
-- récompense par expédition.
create or replace function public.rendre_quete(metier text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  ma_ligne public.membres_alliances%rowtype;
  l_expedition public.expeditions%rowtype;
begin
  if moi is null then
    return 'hors_session';
  end if;
  if metier is null or metier not in ('cartographe', 'naturaliste') then
    return 'metier_invalide';
  end if;
  select * into ma_ligne from public.membres_alliances where arpenteur = moi;
  if not found then
    return 'pas_membre';
  end if;
  select * into l_expedition
    from public.expeditions e
    where e.alliance = ma_ligne.alliance
      and (e.type = metier or e.type = 'complete')
      and e.atteinte_le is null
      and e.lancee_le + (e.duree_heures * interval '1 hour') > now()
    order by e.id desc
    limit 1;
  if not found then
    return 'sans_expedition';
  end if;
  -- v0.2.113 : l'expédition complète compte la quête dans SA colonne
  -- à elle ; les autres types gardent leur compteur unique.
  if l_expedition.type = 'complete' then
    if metier = 'cartographe' then
      update public.expeditions
        set pas_carto = pas_carto + 1
        where id = l_expedition.id
        returning * into l_expedition;
    else
      update public.expeditions
        set pas_nat = pas_nat + 1
        where id = l_expedition.id
        returning * into l_expedition;
    end if;
  else
    update public.expeditions
      set marche = marche + 1
      where id = l_expedition.id
      returning * into l_expedition;
  end if;
  if l_expedition.marche >= l_expedition.objectif
     and (l_expedition.cible_carto is null or l_expedition.pas_carto >= l_expedition.cible_carto)
     and (l_expedition.cible_nat is null or l_expedition.pas_nat >= l_expedition.cible_nat) then
    update public.expeditions
      set atteinte_le = now()
      where id = l_expedition.id;
    update public.alliances
      set tresorerie = tresorerie + l_expedition.recompense
      where id = ma_ligne.alliance;
    insert into public.ecritures_alliances (alliance, arpenteur, sens, montant, libelle)
      values (ma_ligne.alliance, moi, 'expedition', l_expedition.recompense,
              'objectif d''expédition atteint : ' || metier);
    return 'objectif_atteint';
  end if;
  return 'quete_comptee';
end;
$$;

-- Remède 42P13 : la signature de la part cartographiée change (le
-- nombre devient un tableau de clés), l'ancienne tombe d'abord.
drop function if exists public.cartographier_feuilles(nb integer);

create or replace function public.cartographier_feuilles(cles text[])
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  la_ligne public.alliances%rowtype;
  l_expedition public.expeditions%rowtype;
  nouvelles integer;
  vers integer;
begin
  if moi is null then
    return 'hors_session';
  end if;
  if cles is null or cardinality(cles) < 1 or cardinality(cles) > 1000 then
    return 'montant_invalide';
  end if;
  select a.* into la_ligne
    from public.alliances a
    join public.membres_alliances m on m.alliance = a.id
    where m.arpenteur = moi;
  if la_ligne.id is null then
    return 'pas_membre';
  end if;
  -- L'expédition en cours (s'il y en a une) ouvre l'Atlas partagé.
  select * into l_expedition
    from public.expeditions e
    where e.alliance = la_ligne.id
      and e.lancee_le + (e.duree_heures * interval '1 hour') > now()
    order by e.id desc
    limit 1;
  insert into public.feuilles_alliances (alliance, cle, par, partagee)
    select la_ligne.id, c, moi, (l_expedition.id is not null)
      from unnest(cles) as c
    on conflict (alliance, cle) do nothing;
  get diagnostics nouvelles = row_count;
  if nouvelles > 0 then
    update public.alliances a
      set feuilles_partagees = a.feuilles_partagees + nouvelles
      where a.id = la_ligne.id
      returning a.* into la_ligne;
    vers := (la_ligne.feuilles_partagees / 2) - ((la_ligne.feuilles_partagees - nouvelles) / 2);
    if vers > 0 then
      update public.alliances
        set tresorerie = tresorerie + vers
        where id = la_ligne.id;
      insert into public.ecritures_alliances (alliance, arpenteur, sens, montant, libelle)
        values (la_ligne.id, moi, 'cartographie', vers, 'cartographie de l''alliance');
    end if;
    -- L'expédition des feuilles compte les feuilles NOUVELLES de
    -- TOUS les membres ; l'objectif tombé encaisse la récompense.
    -- v0.2.113 : l'expédition complète compte ses feuilles dans
    -- marche aussi, mais l'objectif ne tombe qu'avec les TROIS
    -- cibles atteintes (les quêtes vivent dans leurs colonnes).
    if l_expedition.id is not null and l_expedition.type in ('feuilles', 'complete') then
      update public.expeditions
        set marche = marche + nouvelles
        where id = l_expedition.id
        returning * into l_expedition;
      if l_expedition.atteinte_le is null
         and l_expedition.marche >= l_expedition.objectif
         and (l_expedition.cible_carto is null or l_expedition.pas_carto >= l_expedition.cible_carto)
         and (l_expedition.cible_nat is null or l_expedition.pas_nat >= l_expedition.cible_nat) then
        update public.expeditions
          set atteinte_le = now()
          where id = l_expedition.id;
        update public.alliances
          set tresorerie = tresorerie + l_expedition.recompense
          where id = la_ligne.id;
        insert into public.ecritures_alliances (alliance, arpenteur, sens, montant, libelle)
          values (la_ligne.id, moi, 'expedition', l_expedition.recompense,
                  'objectif d''expédition atteint : feuilles');
        return 'objectif_atteint';
      end if;
    end if;
  end if;
  return 'feuilles_partagees';
end;
$$;

-- Le tirage de l'Atlas partagé : pages de 5000 depuis un curseur, les
-- feuilles PARTAGÉES seules (partagee = true), les membres seuls.
-- LEÇON v0.2.87 (incident Supabase 42804) : dans une fonction LANGUAGE
-- SQL, une COLONNE homonyme éclipse le paramètre nommé ; la jointure
-- porte membres_alliances.depuis (timestamptz), le paramètre depuis
-- (bigint) ne se voit plus, coalesce(timestamptz, 0) échoue. Le
-- paramètre POSITIONNEL $1 ne se laisse pas éclipser.
create or replace function public.feuilles_de_l_alliance(depuis bigint)
returns table (cle text, curseur bigint)
language sql
security definer
set search_path = public
as $$
  select f.cle, f.id
    from public.feuilles_alliances f
    join public.membres_alliances m on m.alliance = f.alliance
    where m.arpenteur = auth.uid()
      and f.partagee
      and f.id > coalesce($1, 0)
    order by f.id
    limit 5000;
$$;

-- ---------- 6quater. Les avants-postes et le tableau (v0.2.86) ----------
-- Demande de Benjamin du 2026-12-27 : « les avants-postes, des vrais
-- lieux sur le terrain, permettent d'envoyer et recevoir des messages
-- groupés sur le tableau de l'alliance. Un message y est
-- automatiquement envoyé quand une expédition/quête collective est
-- lancée. Des quêtes individuelles peuvent toujours être envoyées
-- par pigeon voyageur aux membres de l'alliance. C'est aussi le
-- lieu où peuvent être acceptés les nouveaux rôles et où ils sont
-- officialisés : ces décisions sont publiques pour tous. »
-- Arbitré : avants-postes AUTOMATIQUES et GRATUITS, ancrés sur le
-- POI réel le plus proche (le client propose, à 1 km au plus, repli
-- sur les voies piétonnes), et chaque membre en a TOUJOURS un à
-- proximité (le volet en plante un s'il n'y en a pas à 1 km). Le
-- TABLEAU est UN par alliance : les avants-postes en sont les points
-- d'accès, la proximité de 250 m se vérifie CÔTÉ CLIENT (la position
-- ne quitte jamais l'appareil, la confiance est la même que les
-- feuilles et les pigeons).

-- Les nominations s'acceptent sur place : NULL = pendante.
alter table public.nominations add column if not exists acceptee_le timestamptz;

-- Un avant-poste : un LIEU PUBLIC (jamais une position personnelle),
-- posé par un membre, dédoublonné par une grille d'environ 25 m.
create table if not exists public.avant_postes (
  id bigint generated always as identity primary key,
  alliance bigint not null references public.alliances (id) on delete cascade,
  nom text not null,
  latitude double precision not null,
  longitude double precision not null,
  cle text not null,
  pose_par uuid references public.profils (id) on delete set null,
  quand timestamptz not null default now(),
  unique (alliance, cle)
);

alter table public.avant_postes enable row level security;

drop policy if exists avant_postes_lus_par_les_membres on public.avant_postes;
create policy avant_postes_lus_par_les_membres
  on public.avant_postes for select
  using (
    exists (
      select 1 from public.membres_alliances m
      where m.arpenteur = auth.uid()
        and m.alliance = avant_postes.alliance
    )
  );

-- Le tableau de l'alliance : UN par alliance, lu aux avants-postes.
-- Auteur NULL : le message du système.
create table if not exists public.tableau_alliances (
  id bigint generated always as identity primary key,
  alliance bigint not null references public.alliances (id) on delete cascade,
  auteur uuid references public.profils (id) on delete set null,
  nature text not null,
  texte text not null,
  quand timestamptz not null default now()
);

alter table public.tableau_alliances enable row level security;

drop policy if exists tableau_lu_par_les_membres on public.tableau_alliances;
create policy tableau_lu_par_les_membres
  on public.tableau_alliances for select
  using (
    exists (
      select 1 from public.membres_alliances m
      where m.arpenteur = auth.uid()
        and m.alliance = tableau_alliances.alliance
    )
  );

-- Poser un avant-poste : membre, gratuit, la cle de grille évite les
-- doublons posés par deux membres au même endroit, cap de 50 par
-- alliance (la couverture d'un territoire n'en demandera jamais tant).
create or replace function public.planter_avant_poste(latitude double precision, longitude double precision, nom text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  ma_ligne public.membres_alliances%rowtype;
  la_cle text;
  combien integer;
begin
  if moi is null then
    return 'hors_session';
  end if;
  if latitude is null or longitude is null
      or latitude < -90 or latitude > 90
      or longitude < -180 or longitude > 180 then
    return 'coordonnees_invalides';
  end if;
  if nom is null or char_length(trim(nom)) < 1 or char_length(nom) > 60 then
    return 'nom_invalide';
  end if;
  select * into ma_ligne from public.membres_alliances where arpenteur = moi;
  if not found then
    return 'pas_membre';
  end if;
  select count(*) into combien from public.avant_postes
    where alliance = ma_ligne.alliance;
  if combien >= 50 then
    return 'trop_d_avant_postes';
  end if;
  la_cle := (round((latitude / 0.0002)::numeric))::int::text || '|' ||
            (round((longitude / 0.0002)::numeric))::int::text;
  insert into public.avant_postes (alliance, nom, latitude, longitude, cle, pose_par)
    values (ma_ligne.alliance, trim(nom), latitude, longitude, la_cle, moi)
    on conflict (alliance, cle) do nothing;
  if not found then
    return 'deja_la';
  end if;
  return 'avant_poste_plante';
end;
$$;

-- Lire le tableau : pages de 30 depuis un curseur, membres seuls.
-- Même leçon v0.2.87 : $1 positionnel, la jointure porte
-- membres_alliances.depuis (timestamptz) qui éclipserait le paramètre.
create or replace function public.lire_le_tableau(depuis bigint)
returns table (id bigint, auteur text, nature text, texte text, quand bigint)
language sql
security definer
set search_path = public
stable
as $$
  select t.id, coalesce(p.pseudo, 'L''Alliance'), t.nature, t.texte,
         extract(epoch from t.quand)::bigint
    from public.tableau_alliances t
    left join public.profils p on p.id = t.auteur
    join public.membres_alliances m on m.alliance = t.alliance
    where m.arpenteur = auth.uid()
      and t.id > coalesce($1, 0)
    order by t.id
    limit 30;
$$;

-- Épingler un message au tableau : membre, 240 caractères au plus.
create or replace function public.ecrire_au_tableau(texte text)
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
  if texte is null or char_length(trim(texte)) < 1
      or char_length(texte) > 240 then
    return 'texte_invalide';
  end if;
  select * into ma_ligne from public.membres_alliances where arpenteur = moi;
  if not found then
    return 'pas_membre';
  end if;
  insert into public.tableau_alliances (alliance, auteur, nature, texte)
    values (ma_ligne.alliance, moi, 'message', trim(texte));
  return 'message_ecrit';
end;
$$;

-- Accepter SA nomination, sur place : les quotas se revalident (l'état
-- a pu changer depuis la nomination), le titre se transfère, et
-- l'officialisation rejoint le tableau pour toute l'alliance.
create or replace function public.accepter_nomination()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  ma_ligne public.membres_alliances%rowtype;
  la_nomination public.nominations%rowtype;
  occupant integer;
  le_pseudo text;
begin
  if moi is null then
    return 'hors_session';
  end if;
  select * into ma_ligne from public.membres_alliances where arpenteur = moi;
  if not found then
    return 'pas_membre';
  end if;
  select * into la_nomination from public.nominations
    where membre = moi and acceptee_le is null
    order by id desc
    limit 1;
  if la_nomination.id is null then
    return 'aucune_nomination';
  end if;
  if la_nomination.alliance <> ma_ligne.alliance then
    return 'hors_alliance';
  end if;
  -- le rôle a changé depuis la nomination (un autre siège pris et
  -- accepté entre-temps) : la nomination est dépassée.
  if ma_ligne.role <> la_nomination.ancien_role then
    return 'caduc';
  end if;
  -- les quotas se reprennent : le siège a pu se remplir pendant
  -- l'attente (le transfert du titre vide le siège de l'ancien).
  if la_nomination.nouveau_role = 'gm' then
    select count(*) into occupant from public.membres_alliances
      where alliance = ma_ligne.alliance and role = 'gm'
        and arpenteur <> moi and arpenteur <> la_nomination.acteur;
    if occupant > 0 then
      return 'siege_pris';
    end if;
  elsif la_nomination.nouveau_role = 'chancelier' then
    select count(*) into occupant from public.membres_alliances
      where alliance = ma_ligne.alliance and role = 'chancelier'
        and arpenteur <> moi;
    if occupant >= 2 then
      return 'siege_pris';
    end if;
  elsif la_nomination.nouveau_role in ('tresorier', 'diplomate', 'carto',
      'archiviste', 'naturaliste', 'ornitho') then
    select count(*) into occupant from public.membres_alliances
      where alliance = ma_ligne.alliance and role = la_nomination.nouveau_role;
    if occupant >= 1 then
      return 'siege_pris';
    end if;
  end if;
  select pseudo into le_pseudo from public.profils where id = moi;
  update public.membres_alliances
    set role = la_nomination.nouveau_role, nomme_par = la_nomination.acteur
    where arpenteur = moi;
  -- le transfert du titre : l'ancien Grand Maître rejoint le corps.
  if la_nomination.nouveau_role = 'gm' then
    update public.membres_alliances set role = 'compagnon'
      where arpenteur = la_nomination.acteur and role = 'gm';
  end if;
  update public.nominations set acceptee_le = now()
    where id = la_nomination.id;
  delete from public.nominations
    where membre = moi and acceptee_le is null and id <> la_nomination.id;
  insert into public.tableau_alliances (alliance, auteur, nature, texte)
    values (ma_ligne.alliance, moi, 'role',
            'Nomination officialisée : ' || le_pseudo ||
            ' prend le siège de ' || la_nomination.nouveau_role || '.');
  return 'siege_accepte';
end;
$$;

-- ---------- 6quinquies. Le Marché : échanges et ventes entre amis (v0.2.88) ----------

-- Le Marché des arpenteurs : TROC (objets contre objets) et VENTE
-- (objets contre florins) entre amis liés, arbitrés avec Benjamin le
-- 2026-12-27. Deux canaux : le PIGEON PORTEUR (vol 1 à 5 jours, jugé
-- entre les deux perchoirs, patron d'envoyer_pigeon) et le DIRECT de
-- la main à la main (immédiat, borné à 250 m entre les deux positions
-- du moment).
-- Le SCELLÉ : ce que l'offreur cède est décrit dans cede jsonb (l'objet
-- a déjà quitté son sac, les florins sa bourse : la Guilde ne tient pas
-- les comptes des bourses, le client rend le scellé aux refus,
-- annulations et expirations, une seule fois par échange). Ce qu'il
-- demande vit dans demande jsonb ; à l'acceptation, l'objet RÉEL
-- voyage en jsonb (resoudre_echange) pour porter sa fiche complète
-- (emoji, valeur) à l'offreur.
-- LA POSITION DU DIRECT NE SURVIT JAMAIS À L'ÉCHANGE : elle ne sert
-- qu'à mesurer les 250 m, elle est mise à NULL à TOUTE résolution
-- (accepté, refusé, annulé, expiré). Exception transitoire documentée,
-- patron du perchoir : jamais le trajet, jamais l'historique, jamais
-- de lecture publique.

create table if not exists public.echanges (
  id bigint generated always as identity primary key,
  offreur uuid not null references public.profils (id) on delete cascade,
  destinataire uuid not null references public.profils (id) on delete cascade,
  canal text not null check (canal in ('pigeon', 'direct')),
  cede jsonb not null,
  demande jsonb not null,
  statut text not null default 'propose'
    check (statut in ('propose', 'accepte', 'refuse', 'annule', 'expire')),
  propose_le timestamptz not null default now(),
  arrive_le timestamptz not null,
  reponse_le timestamptz,
  latitude double precision,
  longitude double precision,
  check (offreur <> destinataire)
);

comment on table public.echanges is
  'Le Marché des arpenteurs : troc et vente sous scellé entre amis
   acceptés. cede et demande sont des jsonb {objet, florins}. La
   position du canal direct ne survit jamais à la résolution (mise à
   NULL, patron du perchoir).';

alter table public.echanges enable row level security;

-- Vue par les deux parties seulement ; JAMAIS de policy insert ni
-- update : tout passe par les RPC security definer ci-dessous.
drop policy if exists echanges_visibles_par_les_deux on public.echanges;
create policy echanges_visibles_par_les_deux
  on public.echanges for select
  using (offreur = auth.uid() or destinataire = auth.uid());

-- Sceller une proposition : l'amitié acceptée est exigée (le Marché
-- est celui des AMIS, graphe distinct de l'alliance), les florins se
-- bornent à 10 000 fl par côté (patron de la Caisse commune), cede et
-- demande portent chacun au moins un objet OU des florins. Le pigeon
-- porteur vole 1 à 5 jours (3 au jugé sans perchoirs) ; le direct
-- exige la position du moment, bornée à 250 m à l'acceptation.
create or replace function public.proposer_echange(
  destinataire uuid,
  canal text,
  cede jsonb,
  demande jsonb,
  latitude double precision,
  longitude double precision
)
returns text
language plpgsql
security definer
set search_path = public
as $$
-- Leçon v0.2.102 (42702) : le paramètre destinataire est homonyme
-- de la colonne amis.destinataire, même mal et même remède
-- qu'envoyer_pigeon (la directive suit : un nom nu dans une requête
-- désigne toujours le paramètre, jamais la colonne).
#variable_conflict use_variable
declare
  lies boolean;
  perchoirMoi record;
  perchoirLui record;
  km double precision;
  jours integer;
  cedeFlorins integer;
  demandeFlorins integer;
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
  if canal is null or (canal <> 'pigeon' and canal <> 'direct') then
    return 'canal_invalide';
  end if;
  select exists (
    select 1 from public.amis a
    where a.statut = 'accepte'
      and ((a.demandeur = auth.uid() and a.destinataire = destinataire)
        or (a.demandeur = destinataire and a.destinataire = auth.uid()))
  ) into lies;
  if not lies then
    return 'pas_ami';
  end if;
  cedeFlorins := coalesce((cede->>'florins')::integer, 0);
  demandeFlorins := coalesce((demande->>'florins')::integer, 0);
  if ((cede->'objet') is null and cedeFlorins <= 0)
      or ((cede->'objet') is not null
          and (char_length(trim(coalesce(cede->'objet'->>'nom', ''))) < 1
            or char_length(coalesce(cede->'objet'->>'nom', '')) > 40)) then
    return 'cede_vide';
  end if;
  if ((demande->'objet') is null and demandeFlorins <= 0)
      or ((demande->'objet') is not null
          and (char_length(trim(coalesce(demande->'objet'->>'nom', ''))) < 1
            or char_length(coalesce(demande->'objet'->>'nom', '')) > 40)) then
    return 'demande_vide';
  end if;
  if cedeFlorins < 0 or cedeFlorins > 10000
      or demandeFlorins < 0 or demandeFlorins > 10000 then
    return 'montant_invalide';
  end if;
  if canal = 'direct' then
    if latitude is null or longitude is null
        or latitude < -90 or latitude > 90
        or longitude < -180 or longitude > 180 then
      return 'coordonnees_invalides';
    end if;
    insert into public.echanges
      (offreur, destinataire, canal, cede, demande, arrive_le, latitude, longitude)
    values (auth.uid(), destinataire, canal, cede, demande, now(), latitude, longitude);
    return 'propose';
  end if;
  -- Le pigeon porteur : même vol qu'un pigeon de la volière (1 à 5
  -- jours entre les deux perchoirs, 3 jours au jugé sinon).
  jours := 3;
  select * into perchoirMoi from public.perchoirs where id = auth.uid();
  select * into perchoirLui from public.perchoirs where id = destinataire;
  if perchoirMoi.id is not null and perchoirLui.id is not null then
    km := 6371 * 2 * asin(sqrt(
      power(sin(radians(perchoirLui.latitude - perchoirMoi.latitude) / 2), 2) +
      cos(radians(perchoirMoi.latitude)) * cos(radians(perchoirLui.latitude)) *
      power(sin(radians(perchoirLui.longitude - perchoirMoi.longitude) / 2), 2)));
    jours := greatest(1, least(5, ceil(km / 300)::int));
  end if;
  insert into public.echanges
    (offreur, destinataire, canal, cede, demande, arrive_le)
  values (auth.uid(), destinataire, canal, cede, demande,
          now() + (jours || ' days')::interval);
  return 'propose_' || jours;
end;
$$;

-- Les propositions du Marché, dans les deux sens, avec l'expiration
-- PARESSEUSE : le direct ne garde la main tendue que 15 minutes, le
-- pigeon porteur attend 7 jours au plus. La position du direct ne
-- survit jamais à la résolution.
create or replace function public.mes_echanges()
returns table (
  id bigint,
  sens text,
  canal text,
  cede jsonb,
  demande jsonb,
  statut text,
  autre uuid,
  autre_pseudo text,
  propose_le timestamptz,
  arrive_le timestamptz,
  reponse_le timestamptz,
  arrive boolean
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return;
  end if;
  -- Leçon v0.2.88 (patron 42804 inversé) : en plpgsql, les variables
  -- OUT (id, canal, statut...) ÉCLIPSENT les colonnes du WHERE ; on
  -- qualifie donc TOUTES les colonnes par le nom de table, qui ne se
  -- laisse jamais éclipser.
  update public.echanges
    set statut = 'expire', reponse_le = now(), latitude = null, longitude = null
    where public.echanges.statut = 'propose'
      and ((public.echanges.canal = 'direct'
              and public.echanges.propose_le < now() - interval '15 minutes')
        or (public.echanges.canal = 'pigeon'
              and public.echanges.propose_le < now() - interval '7 days'))
      and (public.echanges.offreur = auth.uid()
            or public.echanges.destinataire = auth.uid());
  return query
    select e.id,
           case when e.offreur = auth.uid() then 'offert' else 'recu' end,
           e.canal,
           e.cede,
           e.demande,
           e.statut,
           case when e.offreur = auth.uid() then e.destinataire else e.offreur end,
           case when e.offreur = auth.uid() then p2.pseudo else p1.pseudo end,
           e.propose_le,
           e.arrive_le,
           e.reponse_le,
           (e.arrive_le <= now())
    from public.echanges e
    join public.profils p1 on p1.id = e.offreur
    join public.profils p2 on p2.id = e.destinataire
    where e.offreur = auth.uid() or e.destinataire = auth.uid()
    order by e.id desc
    limit 50;
end;
$$;

-- Répondre à une proposition : le destinataire seul, tant qu'elle
-- vit. Le pigeon non atterri ne se lit pas (trop_tot) ; le direct se
-- borne à 250 m entre la position de l'offreur au scellé et celle du
-- destinataire au moment de la réponse (trop_loin). À l'acceptation,
-- l'objet demandé voyage en fiche complète (objet_reel : le nom doit
-- correspondre à celui de la demande) et la position du direct
-- disparaît.
create or replace function public.resoudre_echange(
  id_echange bigint,
  accepte boolean,
  latitude double precision,
  longitude double precision,
  objet_reel jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  e public.echanges%rowtype;
  km double precision;
begin
  if auth.uid() is null then
    return 'hors_session';
  end if;
  select * into e from public.echanges where id = id_echange;
  if e.id is null then
    return 'inconnu';
  end if;
  if e.destinataire <> auth.uid() then
    return 'pas_a_toi';
  end if;
  if e.statut <> 'propose' then
    return 'pas_propose';
  end if;
  if (e.canal = 'direct' and e.propose_le < now() - interval '15 minutes')
      or (e.canal = 'pigeon' and e.propose_le < now() - interval '7 days') then
    update public.echanges
      set statut = 'expire', reponse_le = now(), latitude = null, longitude = null
      where id = e.id;
    return 'echange_expire';
  end if;
  if accepte is not true then
    update public.echanges
      set statut = 'refuse', reponse_le = now(), latitude = null, longitude = null
      where id = e.id;
    return 'echange_refuse';
  end if;
  if e.canal = 'pigeon' and e.arrive_le > now() then
    return 'trop_tot';
  end if;
  if e.canal = 'direct' then
    if latitude is null or longitude is null
        or latitude < -90 or latitude > 90
        or longitude < -180 or longitude > 180 then
      return 'coordonnees_invalides';
    end if;
    km := 6371 * 2 * asin(sqrt(
      power(sin(radians(latitude - e.latitude) / 2), 2) +
      cos(radians(e.latitude)) * cos(radians(latitude)) *
      power(sin(radians(longitude - e.longitude) / 2), 2)));
    if km > 0.25 then
      return 'trop_loin';
    end if;
  end if;
  if (e.demande->'objet') is not null and (objet_reel is null
      or coalesce(objet_reel->>'nom', '') <> e.demande->'objet'->>'nom') then
    return 'objet_manquant';
  end if;
  update public.echanges
    set statut = 'accepte',
        reponse_le = now(),
        latitude = null,
        longitude = null,
        demande = case
          when (e.demande->'objet') is not null
            then jsonb_set(e.demande, '{objet}', objet_reel)
          else e.demande end
    where id = e.id;
  return 'echange_accepte';
end;
$$;

-- Annuler une proposition : l'offreur seul, tant qu'elle vit. Le
-- scellé lui revient côté client (registre d'application unique).
create or replace function public.annuler_echange(id_echange bigint)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  e public.echanges%rowtype;
begin
  if auth.uid() is null then
    return 'hors_session';
  end if;
  select * into e from public.echanges where id = id_echange;
  if e.id is null then
    return 'inconnu';
  end if;
  if e.offreur <> auth.uid() then
    return 'pas_a_toi';
  end if;
  if e.statut <> 'propose' then
    return 'pas_propose';
  end if;
  if (e.canal = 'direct' and e.propose_le < now() - interval '15 minutes')
      or (e.canal = 'pigeon' and e.propose_le < now() - interval '7 days') then
    update public.echanges
      set statut = 'expire', reponse_le = now(), latitude = null, longitude = null
      where id = e.id;
    return 'echange_expire';
  end if;
  update public.echanges
    set statut = 'annule', reponse_le = now(), latitude = null, longitude = null
    where id = e.id;
  return 'echange_annule';
end;
$$;

-- ---------- 6septies. Les invitations à l'alliance (v0.2.97) ----------

-- Les invitations, arbitrées avec Benjamin le 2026-12-27 : jusqu'ici
-- seule creer_alliance existait, AUCUNE porte d'entrée. Désormais
-- TOUT membre invite (l'alliance ne se ferme pas au seul Grand
-- Maître), mais uniquement un AMI LIÉ (patron du Marché : le graphe
-- des amis, distinct de celui de l'alliance). Deux canaux, patrons
-- du Marché v0.2.88 : le PIGEON VOYAGEUR (vol 1 à 5 jours jugé entre
-- les deux perchoirs) et le DIRECT de la main à la main (250 m, la
-- main tendue ne dure que 15 minutes).
-- LA POSITION DU DIRECT NE SURVIT JAMAIS À L'INVITATION : elle sert à
-- mesurer les 250 m à l'acceptation, elle est mise à NULL à TOUTE
-- résolution (patron du perchoir : jamais le trajet, jamais
-- l'historique, jamais de lecture publique).
-- Aucune cotisation : l'entrée est gratuite, la recrue entre
-- directement Compagnon (patron de la fondation).

create table if not exists public.invitations_alliances (
  id bigint generated always as identity primary key,
  alliance bigint not null references public.alliances (id) on delete cascade,
  invite uuid not null references public.profils (id) on delete cascade,
  invite_par uuid not null references public.profils (id) on delete cascade,
  canal text not null check (canal in ('pigeon', 'direct')),
  statut text not null default 'propose'
    check (statut in ('propose', 'accepte', 'refuse', 'expire')),
  propose_le timestamptz not null default now(),
  arrive_le timestamptz not null,
  reponse_le timestamptz,
  latitude double precision,
  longitude double precision,
  check (invite <> invite_par)
);

comment on table public.invitations_alliances is
  'Les invitations à l''alliance : un membre propose à un ami lié
   d''entrer, par pigeon voyageur ou de la main à la main (250 m,
   15 minutes). La position du canal direct ne survit jamais à la
   résolution (mise à NULL, patron du perchoir).';

alter table public.invitations_alliances enable row level security;

-- Vue par les deux parties seulement ; JAMAIS de policy insert ni
-- update : tout passe par les RPC security definer ci-dessous.
drop policy if exists invitations_visibles_par_les_deux on public.invitations_alliances;
create policy invitations_visibles_par_les_deux
  on public.invitations_alliances for select
  using (invite = auth.uid() or invite_par = auth.uid());

-- Poser une invitation : l'invitant doit être membre (n'importe quel
-- rôle), l'invité un ami lié, sans alliance et sans invitation
-- déjà en attente entre les deux. Le pigeon vole 1 à 5 jours (3 au
-- jugé sans perchoirs) ; le direct exige la position du moment.
create or replace function public.inviter_dans_alliance(
  invite uuid,
  canal text,
  latitude double precision,
  longitude double precision
)
returns text
language plpgsql
security definer
set search_path = public
as $$
-- Leçon v0.2.102 (42702) : le paramètre invite est homonyme de la
-- colonne invitations_alliances.invite (« i.invite = invite »
-- ambigu), même mal que destinataire dans envoyer_pigeon ; la
-- directive suit : un nom nu dans une requête désigne toujours le
-- paramètre, jamais la colonne.
#variable_conflict use_variable
declare
  mon_alliance_id bigint;
  lies boolean;
  perchoirMoi record;
  perchoirLui record;
  km double precision;
  jours integer;
begin
  if auth.uid() is null then
    return 'hors_session';
  end if;
  if invite is null then
    return 'inconnu';
  end if;
  if invite = auth.uid() then
    return 'soi_meme';
  end if;
  if canal is null or (canal <> 'pigeon' and canal <> 'direct') then
    return 'canal_invalide';
  end if;
  select m.alliance into mon_alliance_id
    from public.membres_alliances m
    where m.arpenteur = auth.uid();
  if mon_alliance_id is null then
    return 'sans_alliance';
  end if;
  select exists (
    select 1 from public.amis a
    where a.statut = 'accepte'
      and ((a.demandeur = auth.uid() and a.destinataire = invite)
        or (a.demandeur = invite and a.destinataire = auth.uid()))
  ) into lies;
  if not lies then
    return 'pas_ami';
  end if;
  if exists (
    select 1 from public.membres_alliances m where m.arpenteur = invite
  ) then
    return 'deja_membre';
  end if;
  if exists (
    select 1 from public.invitations_alliances i
    where i.statut = 'propose'
      and ((i.invite = invite and i.invite_par = auth.uid())
        or (i.invite = auth.uid() and i.invite_par = invite))
  ) then
    return 'invitation_en_attente';
  end if;
  if canal = 'direct' then
    if latitude is null or longitude is null
        or latitude < -90 or latitude > 90
        or longitude < -180 or longitude > 180 then
      return 'coordonnees_invalides';
    end if;
    insert into public.invitations_alliances
      (alliance, invite, invite_par, canal, arrive_le, latitude, longitude)
    values (mon_alliance_id, invite, auth.uid(), canal, now(), latitude, longitude);
    return 'invitation_posee';
  end if;
  -- Le pigeon voyageur : même vol que la volière (1 à 5 jours entre
  -- les deux perchoirs, 3 jours au jugé sinon).
  jours := 3;
  select * into perchoirMoi from public.perchoirs where id = auth.uid();
  select * into perchoirLui from public.perchoirs where id = invite;
  if perchoirMoi.id is not null and perchoirLui.id is not null then
    km := 6371 * 2 * asin(sqrt(
      power(sin(radians(perchoirLui.latitude - perchoirMoi.latitude) / 2), 2) +
      cos(radians(perchoirMoi.latitude)) * cos(radians(perchoirLui.latitude)) *
      power(sin(radians(perchoirLui.longitude - perchoirMoi.longitude) / 2), 2)));
    jours := greatest(1, least(5, ceil(km / 300)::int));
  end if;
  insert into public.invitations_alliances
    (alliance, invite, invite_par, canal, arrive_le)
  values (mon_alliance_id, invite, auth.uid(), canal,
          now() + (jours || ' days')::interval);
  return 'invitation_posee_' || jours;
end;
$$;

-- Mes invitations, dans les deux sens, avec l'expiration PARESSEUSE
-- (patron mes_echanges) : le direct ne garde la main tendue que
-- 15 minutes, le pigeon 7 jours au plus. La position du direct ne
-- survit jamais à la résolution.
create or replace function public.mes_invitations_alliance()
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  les_recues json;
  les_envoyees json;
begin
  if auth.uid() is null then
    return null;
  end if;
  -- Leçon v0.2.88 (patron 42804 inversé) : on qualifie TOUTES les
  -- colonnes par le nom de la table.
  update public.invitations_alliances
    set statut = 'expire', reponse_le = now(), latitude = null, longitude = null
    where public.invitations_alliances.statut = 'propose'
      and ((public.invitations_alliances.canal = 'direct'
              and public.invitations_alliances.propose_le < now() - interval '15 minutes')
        or (public.invitations_alliances.canal = 'pigeon'
              and public.invitations_alliances.propose_le < now() - interval '7 days'))
      and (public.invitations_alliances.invite = auth.uid()
            or public.invitations_alliances.invite_par = auth.uid());
  select coalesce(json_agg(row_to_json(x) order by x.id desc), '[]'::json)
    into les_recues
    from (
      select i.id as id,
             a.nom as alliance,
             p.pseudo as invitant,
             i.canal as canal,
             (i.arrive_le <= now()) as arrive
      from public.invitations_alliances i
      join public.alliances a on a.id = i.alliance
      join public.profils p on p.id = i.invite_par
      where i.invite = auth.uid()
        and i.statut = 'propose'
    ) x;
  select coalesce(json_agg(row_to_json(x) order by x.id desc), '[]'::json)
    into les_envoyees
    from (
      select i.id as id,
             p.pseudo as invite,
             i.canal as canal,
             (i.arrive_le <= now()) as arrive
      from public.invitations_alliances i
      join public.profils p on p.id = i.invite
      where i.invite_par = auth.uid()
        and i.statut = 'propose'
    ) x;
  return json_build_object('recues', les_recues, 'envoyees', les_envoyees);
end;
$$;

-- Répondre à une invitation : l'invité seul, tant qu'elle vit. Le
-- pigeon non atterri ne se lit pas (trop_tot) ; le direct se borne à
-- 250 m entre la position de l'invitant à la pose et celle de l'invité
-- au moment de la réponse (trop_loin). L'entrée est protégée contre
-- la course : la contrainte unique un_arpenteur_une_alliance garde le
-- dernier mot, même si deux alliances invitent le même arpenteur à
-- la seconde près.
create or replace function public.repondre_invitation_alliance(
  id_invitation bigint,
  accepte boolean,
  latitude double precision,
  longitude double precision
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  i public.invitations_alliances%rowtype;
  km double precision;
begin
  if auth.uid() is null then
    return 'hors_session';
  end if;
  select * into i from public.invitations_alliances where id = id_invitation;
  if i.id is null then
    return 'inconnu';
  end if;
  if i.invite <> auth.uid() then
    return 'pas_a_toi';
  end if;
  if i.statut <> 'propose' then
    return 'pas_propose';
  end if;
  if (i.canal = 'direct' and i.propose_le < now() - interval '15 minutes')
      or (i.canal = 'pigeon' and i.propose_le < now() - interval '7 days') then
    update public.invitations_alliances
      set statut = 'expire', reponse_le = now(), latitude = null, longitude = null
      where id = i.id;
    return 'invitation_expiree';
  end if;
  if accepte is not true then
    update public.invitations_alliances
      set statut = 'refuse', reponse_le = now(), latitude = null, longitude = null
      where id = i.id;
    return 'invitation_refusee';
  end if;
  if i.canal = 'pigeon' and i.arrive_le > now() then
    return 'trop_tot';
  end if;
  if i.canal = 'direct' then
    if latitude is null or longitude is null
        or latitude < -90 or latitude > 90
        or longitude < -180 or longitude > 180 then
      return 'coordonnees_invalides';
    end if;
    km := 6371 * 2 * asin(sqrt(
      power(sin(radians(latitude - i.latitude) / 2), 2) +
      cos(radians(i.latitude)) * cos(radians(latitude)) *
      power(sin(radians(longitude - i.longitude) / 2), 2)));
    if km > 0.25 then
      return 'trop_loin';
    end if;
  end if;
  if exists (
    select 1 from public.membres_alliances m where m.arpenteur = auth.uid()
  ) then
    return 'deja_membre';
  end if;
  begin
    insert into public.membres_alliances (alliance, arpenteur, role, nomme_par)
      values (i.alliance, auth.uid(), 'compagnon', i.invite_par);
  exception when unique_violation then
    return 'deja_membre';
  end;
  update public.invitations_alliances
    set statut = 'accepte', reponse_le = now(), latitude = null, longitude = null
    where id = i.id;
  return 'invitation_acceptee';
end;
$$;

-- ---------- 6sexies. Le Mode Rencontre : l'autorisation des canaux (v0.2.89) ----------

-- Le Mode Rencontre, la position partagée aux amis (arbitré avec
-- Benjamin le 2026-12-27 : bouton dans le volet Amis + raccourci
-- dans la barre, JAMAIS d'auto-extinction). RÈGLES GRAVÉES du design
-- v1 : la position n'est JAMAIS suivie ni persistée, JAMAIS en
-- continu ; le mode s'active volontairement, il est visible, et il
-- partage avec TOUS LES AMIS acceptés (pas seulement l'alliance).
-- ICI, AUCUNE TABLE DE POSITIONS : le jeu diffuse la position par un
-- canal Realtime broadcast ÉPHÉMÈRE, rien ne s'écrit en table. Chaque
-- arpenteur diffuse sur SON canal « rencontre:<son uuid> » (canal
-- PRIVATE : Supabase vérifie les policies ci-dessous à l'abonnement
-- et à la diffusion, avec le JWT de la session ; sans session, rien
-- ne passe).
-- INCIDENT 42501 (2026-12-27, premier recollage de la v0.2.89) :
-- « must be owner of table messages ». realtime.messages est une
-- table SYSTÈME possédée par supabase_realtime_admin : le rôle
-- postgres du SQL Editor n'y peut JAMAIS « alter table » (Postgres
-- vérifie la propriété AVANT de vérifier si le réglage changerait,
-- et la RLS y est DÉJÀ active : aucun alter, ici). supautils lui
-- permet en revanche create / alter / drop policy sans en être
-- propriétaire : cette section ne touche à la table QUE par des
-- policies, avec le helper realtime.topic(), qui rend le topic
-- exact du canal rejoint (le client ouvre « rencontre:<uuid> » avec
-- config { private: true }). On s'abonne à MON canal (obligatoire
-- pour pouvoir y diffuser), ou au canal d'un AMI ACCEPTÉ, dans les
-- deux sens de la ligne d'amitié. Le payload broadcast ne porte QUE
-- lat/lon : le pseudo se résout localement chez le receveur, depuis
-- son propre carnet d'amis. Deux policies : LIRE (rejoindre un
-- canal, recevoir les positions) et DIFFUSER (émettre : seul le
-- propriétaire du canal, jamais l'ami qui écoute). RÉGLAGE DASHBOARD
-- EXIGÉ pour que les canaux privés soient réellement protégés :
-- Realtime Settings, désactiver « Allow public access » (la
-- Rencontre est le SEUL canal du jeu, rien d'autre ne bouge).

-- LIRE : rejoindre et recevoir les diffusions d'un canal Rencontre.
drop policy if exists rencontre_amis_visibles on realtime.messages;
create policy rencontre_amis_visibles
  on realtime.messages for select
  to authenticated
  using (
    realtime.messages.extension in ('broadcast')
    and (
      (select realtime.topic()) = 'rencontre:' || auth.uid()::text
      or exists (
        select 1 from public.amis a
        where a.statut = 'accepte'
          and ((a.demandeur = auth.uid()
                  and (select realtime.topic()) = 'rencontre:' || a.destinataire::text)
            or (a.destinataire = auth.uid()
                  and (select realtime.topic()) = 'rencontre:' || a.demandeur::text))
      )
    )
  );

-- DIFFUSER : émettre sur SON canal (positions et départ) ; l'ami qui
-- écoute n'y parle jamais.
drop policy if exists rencontre_diffuse_par_son_proprietaire on realtime.messages;
create policy rencontre_diffuse_par_son_proprietaire
  on realtime.messages for insert
  to authenticated
  with check (
    realtime.messages.extension in ('broadcast')
    and (select realtime.topic()) = 'rencontre:' || auth.uid()::text
  );

-- ---------- 6octies. La Cartothèque de l'alliance (v0.2.114) ----------
-- Redressement de Benjamin du 2026-12-27 : la cartothèque est une
-- fonction de l'ALLIANCE. Tout membre grave sa feuille (le bouton 🖼
-- de script.js) et la PROPOSE ; l'Archiviste et le Cartothécaire
-- (son nouvel assistant) exposent la proposition dans la galerie ou
-- l'écartent ; le Négociateur de cartes (nouvel assistant du
-- Diplomate) FIXE le prix de vente (1 à 10 000 florins : il ne
-- négocie pas, il fixe) ; le Diplomate met en vente, vend et achète
-- de Caisse à Caisse ; la carte vendue devient un TROPHÉE chez
-- l'alliance acheteuse. Le PNG vit dans un bucket Storage PUBLIC
-- « cartes » (2 Mo par feuille, cap de 20 cartes vivantes par
-- alliance) : le dépôt part du navigateur du membre, la proposition
-- et tous les verdicts passent par les RPC security definer.

-- Le bucket public : créé au recollage (idempotent), lisible par
-- son URL publique (aucune police select nécessaire).
insert into storage.buckets (id, name, public)
values ('cartes', 'cartes', true)
on conflict (id) do nothing;

-- Le dépôt : un membre authentifié pose sa feuille dans le dossier
-- de SON alliance (cartes/<alliance>/<feuille>.png). Jamais
-- d'écrase ni d'effacement client : un retrait supprime la ligne,
-- l'objet orphelin reste au bucket (le Dashboard le balaie).
drop policy if exists cartes_deposees_par_les_membres on storage.objects;
create policy cartes_deposees_par_les_membres
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'cartes'
    and (storage.foldername(name))[1] = 'cartes'
    and exists (
      select 1 from public.membres_alliances m
      where m.arpenteur = auth.uid()
        and m.alliance::text = (storage.foldername(name))[2]
    )
  );

-- La table des cartes : la proposition (exposee = false), la
-- galerie (exposee = true), la vente (prix + en_vente) et le
-- trophée (vendue_a). Le prix reste libre jusqu'à ce que le
-- Négociateur le fixe dans ses bornes.
create table if not exists public.cartes_alliances (
  id bigint generated always as identity primary key,
  alliance bigint not null references public.alliances (id) on delete cascade,
  createur uuid not null references public.profils (id) on delete cascade,
  titre text not null default '',
  fichier text not null,
  exposee boolean not null default false,
  prix integer,
  en_vente boolean not null default false,
  vendue_a bigint references public.alliances (id) on delete set null,
  proposee_le timestamptz not null default now(),
  vendue_le timestamptz,
  constraint cartes_prix_juste check (prix is null or (prix >= 1 and prix <= 10000))
);

comment on table public.cartes_alliances is
  'La Cartothèque de l''alliance : feuilles proposées, exposées, mises en vente et trophées achetés.';

alter table public.cartes_alliances enable row level security;

-- La lecture : les membres voient TOUTE la vie de leur alliance
-- (propositions, galerie, vendues) et leurs trophées (vendue_a) ;
-- les cartes EN VENTE se lisent de toute alliance authentifiée
-- (c'est le Marché). Aucune écriture directe : tout passe par RPC.
drop policy if exists cartes_lues_par_le_marche on public.cartes_alliances;
create policy cartes_lues_par_le_marche
  on public.cartes_alliances for select to authenticated
  using (
    exists (
      select 1 from public.membres_alliances m1
      where m1.arpenteur = auth.uid()
        and (m1.alliance = cartes_alliances.alliance
         or m1.alliance = cartes_alliances.vendue_a)
    )
    or cartes_alliances.en_vente
  );

-- Proposer sa feuille : tout membre, la feuille doit vivre dans le
-- dossier de SON alliance, la Cartothèque plafonne à 20 cartes
-- vivantes (propositions + galerie + trophées non vendus... : les
-- cartes vendues ne comptent plus, les trophées restent).
create or replace function public.proposer_carte(titre text, fichier text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  ma_ligne public.membres_alliances%rowtype;
  le_titre text;
  le_chemin text;
begin
  if moi is null then
    return 'hors_session';
  end if;
  select * into ma_ligne from public.membres_alliances where arpenteur = moi;
  if not found then
    return 'pas_membre';
  end if;
  le_titre := trim(coalesce(titre, ''));
  if le_titre = '' or length(le_titre) > 80 then
    return 'titre_invalide';
  end if;
  le_chemin := trim(coalesce(fichier, ''));
  if le_chemin not like 'cartes/' || ma_ligne.alliance || '/%' then
    return 'fichier_invalide';
  end if;
  if (select count(*) from public.cartes_alliances
      where alliance = ma_ligne.alliance and vendue_a is null) >= 20 then
    return 'pleine';
  end if;
  insert into public.cartes_alliances (alliance, createur, titre, fichier)
    values (ma_ligne.alliance, moi, le_titre, le_chemin);
  return 'proposee';
end;
$$;

-- Exposer la proposition (ou rien) : la main de l'Archiviste, du
-- Cartothécaire ou du Grand Maître. La carte reste à son alliance,
-- jamais une carte déjà vendue.
create or replace function public.exposer_carte(carte bigint)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  ma_ligne public.membres_alliances%rowtype;
  la_carte public.cartes_alliances%rowtype;
begin
  if moi is null then
    return 'hors_session';
  end if;
  select * into ma_ligne from public.membres_alliances where arpenteur = moi;
  if not found then
    return 'pas_membre';
  end if;
  if ma_ligne.role not in ('archiviste', 'cartothequaire', 'gm') then
    return 'interdit';
  end if;
  select * into la_carte from public.cartes_alliances where id = carte;
  if la_carte.id is null then
    return 'inconnue';
  end if;
  if la_carte.alliance <> ma_ligne.alliance then
    return 'hors_alliance';
  end if;
  if la_carte.vendue_a is not null then
    return 'deja_vendue';
  end if;
  update public.cartes_alliances set exposee = true
    where id = la_carte.id;
  return 'exposee';
end;
$$;

-- Écarter une proposition ou retirer une feuille de la galerie :
-- la LIGNE disparaît (l'objet du bucket reste, le Dashboard balaie).
create or replace function public.retirer_carte(carte bigint)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  ma_ligne public.membres_alliances%rowtype;
  la_carte public.cartes_alliances%rowtype;
begin
  if moi is null then
    return 'hors_session';
  end if;
  select * into ma_ligne from public.membres_alliances where arpenteur = moi;
  if not found then
    return 'pas_membre';
  end if;
  if ma_ligne.role not in ('archiviste', 'cartothequaire', 'gm') then
    return 'interdit';
  end if;
  select * into la_carte from public.cartes_alliances where id = carte;
  if la_carte.id is null then
    return 'inconnue';
  end if;
  if la_carte.alliance <> ma_ligne.alliance then
    return 'hors_alliance';
  end if;
  if la_carte.vendue_a is not null then
    return 'deja_vendue';
  end if;
  delete from public.cartes_alliances where id = la_carte.id;
  return 'retiree';
end;
$$;

-- Fixer le prix : la main du Négociateur de cartes ou du Grand
-- Maître, sur une carte EXPOSÉE de son alliance. Il ne négocie
-- pas, il fixe : 1 à 10 000 florins.
create or replace function public.fixer_prix_carte(carte bigint, prix integer)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  ma_ligne public.membres_alliances%rowtype;
  la_carte public.cartes_alliances%rowtype;
begin
  if moi is null then
    return 'hors_session';
  end if;
  select * into ma_ligne from public.membres_alliances where arpenteur = moi;
  if not found then
    return 'pas_membre';
  end if;
  if ma_ligne.role not in ('negociateur', 'gm') then
    return 'interdit';
  end if;
  if prix is null or prix < 1 or prix > 10000 then
    return 'prix_invalide';
  end if;
  select * into la_carte from public.cartes_alliances where id = carte;
  if la_carte.id is null then
    return 'inconnue';
  end if;
  if la_carte.alliance <> ma_ligne.alliance then
    return 'hors_alliance';
  end if;
  if la_carte.vendue_a is not null then
    return 'deja_vendue';
  end if;
  if not la_carte.exposee then
    return 'pas_exposee';
  end if;
  update public.cartes_alliances set prix = prix
    where id = la_carte.id;
  return 'fixe';
end;
$$;

-- Mettre en vente (ou retirer de la vente) : la main du Diplomate
-- ou du Grand Maître. La vente exige une carte exposée et un prix
-- fixé.
create or replace function public.mettre_en_vente(carte bigint, vendre boolean)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  ma_ligne public.membres_alliances%rowtype;
  la_carte public.cartes_alliances%rowtype;
begin
  if moi is null then
    return 'hors_session';
  end if;
  select * into ma_ligne from public.membres_alliances where arpenteur = moi;
  if not found then
    return 'pas_membre';
  end if;
  if ma_ligne.role not in ('diplomate', 'gm') then
    return 'interdit';
  end if;
  select * into la_carte from public.cartes_alliances where id = carte;
  if la_carte.id is null then
    return 'inconnue';
  end if;
  if la_carte.alliance <> ma_ligne.alliance then
    return 'hors_alliance';
  end if;
  if la_carte.vendue_a is not null then
    return 'deja_vendue';
  end if;
  if vendre and not la_carte.exposee then
    return 'pas_exposee';
  end if;
  if vendre and la_carte.prix is null then
    return 'prix_manquant';
  end if;
  update public.cartes_alliances set en_vente = vendre
    where id = la_carte.id;
  if vendre then
    return 'en_vente';
  end if;
  return 'hors_vente';
end;
$$;

-- Acheter la carte d'une AUTRE alliance : la main du Diplomate ou
-- du Grand Maître de l'acheteuse. Le prix passe de Caisse à Caisse,
-- deux écritures rejoignent les journaux, l'annonce part au
-- tableau des DEUX alliances, et la carte devient un trophée chez
-- l'acheteuse.
create or replace function public.acheter_carte(carte bigint)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  ma_ligne public.membres_alliances%rowtype;
  la_carte public.cartes_alliances%rowtype;
  le_prix integer;
  nom_acheteuse text;
  nom_vendeuse text;
  le_pseudo text;
begin
  if moi is null then
    return 'hors_session';
  end if;
  select * into ma_ligne from public.membres_alliances where arpenteur = moi;
  if not found then
    return 'pas_membre';
  end if;
  if ma_ligne.role not in ('diplomate', 'gm') then
    return 'interdit';
  end if;
  select * into la_carte from public.cartes_alliances where id = carte;
  if la_carte.id is null then
    return 'inconnue';
  end if;
  if la_carte.alliance = ma_ligne.alliance then
    return 'chez_soi';
  end if;
  if la_carte.vendue_a is not null then
    return 'deja_vendue';
  end if;
  if not la_carte.en_vente or not la_carte.exposee then
    return 'hors_vente';
  end if;
  if la_carte.prix is null then
    return 'prix_manquant';
  end if;
  le_prix := la_carte.prix;
  if (select tresorerie from public.alliances where id = ma_ligne.alliance) < le_prix then
    return 'caisse_insuffisante';
  end if;
  select nom into nom_acheteuse from public.alliances where id = ma_ligne.alliance;
  select nom into nom_vendeuse from public.alliances where id = la_carte.alliance;
  select pseudo into le_pseudo from public.profils where id = moi;
  update public.alliances
    set tresorerie = tresorerie + le_prix
    where id = la_carte.alliance;
  update public.alliances
    set tresorerie = tresorerie - le_prix
    where id = ma_ligne.alliance;
  update public.cartes_alliances
    set vendue_a = ma_ligne.alliance, vendue_le = now(), en_vente = false
    where id = la_carte.id;
  insert into public.ecritures_alliances (alliance, arpenteur, sens, montant, libelle)
    values (la_carte.alliance, moi, 'vente', le_prix,
            'carte vendue : « ' || la_carte.titre || ' » à ' || nom_acheteuse);
  insert into public.ecritures_alliances (alliance, arpenteur, sens, montant, libelle)
    values (ma_ligne.alliance, moi, 'carte', le_prix,
            'carte achetée : « ' || la_carte.titre || ' » chez ' || nom_vendeuse);
  insert into public.tableau_alliances (alliance, auteur, nature, texte)
    values (la_carte.alliance, moi, 'carte',
            'Carte vendue : « ' || la_carte.titre || ' » part chez ' || nom_acheteuse ||
            ' pour ' || le_prix || ' florins.');
  insert into public.tableau_alliances (alliance, auteur, nature, texte)
    values (ma_ligne.alliance, moi, 'carte',
            'Carte achetée : « ' || la_carte.titre || ' » arrive de ' || nom_vendeuse ||
            ' pour ' || le_prix || ' florins, elle rejoint les trophées.');
  return 'achetee';
end;
$$;

-- ---------- 6nonies. La prime hebdomadaire de l'alliance (v0.2.115) ----------
-- Arbitrage de Benjamin du 2026-12-27 : « plus on est bas dans la
-- hiérarchie, plus on remporte de florins (montant fixe) », versée sur
-- la bourse PERSONNELLE, authentifiée au serveur. Chaque semaine ISO
-- (lundi à lundi), tout membre d'alliance touche une prime fixe selon
-- son étage, RELEVÉ sur demande de Benjamin (« il faut que la prime
-- soit plus élevée puisqu'elle hebdomadaire (elle doit partir de 200
-- florins puis regresser) », pas régulier retenu) : Compagnon 200,
-- officiers 160, conseillers 120, Chancelier 80, Grand Maître 40.
-- Le barème vit ICI (le client ne le décide pas),
-- la prise se marque une fois par semaine, et la bourse LOCALE du
-- client ne se crédite qu'au verdict « touchee » (même patron que
-- prendre_prime : le serveur tranche, la bourse suit).

create table if not exists public.primes_hebdo (
  membre uuid not null references public.profils (id) on delete cascade,
  semaine date not null,
  role text not null default 'compagnon',
  montant integer not null check (montant >= 1),
  touchee_le timestamptz not null default now(),
  primary key (membre, semaine)
);

alter table public.primes_hebdo enable row level security;

-- Aucune politique de lecture : le registre ne se feuillette pas à la
-- main, seules les RPC security definer (mon_alliance pour l'afficher,
-- toucher_prime_hebdo pour la marque) le consultent, au ras du design.

-- Le barème par étage : plus le siège est bas, plus la prime est large
-- (pas régulier de 40 florins par étage, de 40 au Grand Maître à 200
-- au Compagnon ; un rôle inconnu paie comme le Compagnon, le plus
-- favorable au membre).
create or replace function public.montant_prime_hebdo(le_role text)
returns integer
language sql
stable
as $$
  select case le_role
    when 'gm' then 40
    when 'chancelier' then 80
    when 'tresorier' then 120
    when 'diplomate' then 120
    when 'carto' then 120
    when 'archiviste' then 120
    when 'naturaliste' then 120
    when 'ornitho' then 120
    when 'cartothequaire' then 160
    when 'negociateur' then 160
    when 'marechal' then 160
    when 'intendant' then 160
    when 'eclaireur' then 160
    when 'herboriste' then 160
    when 'phyto' then 160
    when 'guetteur' then 160
    when 'compteur' then 160
    else 200
  end
$$;

-- Toucher sa prime de la semaine : le serveur calcule le montant
-- (jamais le client), la semaine ISO tranche (lundi à lundi), la clé
-- primaire (membre, semaine) refuse la double prise.
create or replace function public.toucher_prime_hebdo()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  ma_ligne public.membres_alliances%rowtype;
  la_semaine date := date_trunc('week', now())::date;
begin
  if moi is null then
    return 'hors_session';
  end if;
  select * into ma_ligne from public.membres_alliances where arpenteur = moi;
  if not found then
    return 'sans_alliance';
  end if;
  insert into public.primes_hebdo (membre, semaine, role, montant)
    values (moi, la_semaine, ma_ligne.role, public.montant_prime_hebdo(ma_ligne.role))
    on conflict (membre, semaine) do nothing;
  if not found then
    return 'deja_touchee';
  end if;
  return 'touchee';
end;
$$;

-- ---------- 6decies. La triangulation d'équipe (v0.2.116) ----------
-- Redressement de Benjamin du 2026-12-27 : « concernant la
-- triangulation, il faut que ce soit un faisceau et non plus une
-- ligne que crée la prise d'une photo. Comme cela cela permet
-- d'être dans le faisceau et de ne pas devoir se situer sur une
-- ligne ». La photo ouvre un SECTEUR : sommet = position de
-- l'arpenteur, axe = cap au moment de la photo, demi-ouverture
-- 30 degrés, rayon = portée de l'optique. La cible est LIBRE :
-- c'est le RECOUPEMENT des faisceaux qui dessine la zone, et la
-- validation demande les faisceaux VIVANTS (24 heures) de DEUX
-- ARPENTEURS DIFFÉRENTS. Le cœur rejoint la carte de tous, chaque
-- viseur touche l'XP, la Caisse encaisse les florins, l'annonce
-- descend au tableau et l'écriture passe sens 'triangulation'.

create table if not exists public.visees_equipe (
  id bigint generated always as identity primary key,
  alliance bigint not null references public.alliances (id) on delete cascade,
  arpenteur uuid not null references public.profils (id) on delete cascade,
  latitude double precision not null,
  longitude double precision not null,
  cap double precision not null,
  portee double precision not null,
  posee_le timestamptz not null default now()
);
comment on table public.visees_equipe is
  'Les faisceaux de la triangulation d''équipe : un seul VIVANT par arpenteur (24 heures), remplacé à la pose, consommé à la validation.';
alter table public.visees_equipe enable row level security;

-- Les faisceaux se lisent entre membres d'une même alliance (le
-- volet les affiche, la carte les peint) ; la pose et la validation
-- passent par la RPC security definer, au ras du design.
drop policy if exists visees_lues_par_les_membres on public.visees_equipe;
create policy visees_lues_par_les_membres
  on public.visees_equipe for select
  using (
    exists (
      select 1 from public.membres_alliances m
      where m.arpenteur = auth.uid()
        and m.alliance = visees_equipe.alliance
    )
  );

create table if not exists public.triangulations_equipe (
  id bigint generated always as identity primary key,
  alliance bigint not null references public.alliances (id) on delete cascade,
  latitude double precision not null,
  longitude double precision not null,
  rayon integer not null check (rayon >= 1),
  xp integer not null check (xp >= 1),
  florins integer not null check (florins >= 1),
  viseurs uuid[] not null,
  validee_le timestamptz not null default now()
);
comment on table public.triangulations_equipe is
  'Les triangulations d''équipe validées : le cœur, son rayon, l''XP par viseur, les florins versés à la Caisse et la liste des viseurs.';
alter table public.triangulations_equipe enable row level security;

drop policy if exists triangulations_lues_par_les_membres on public.triangulations_equipe;
create policy triangulations_lues_par_les_membres
  on public.triangulations_equipe for select
  using (
    exists (
      select 1 from public.membres_alliances m
      where m.arpenteur = auth.uid()
        and m.alliance = triangulations_equipe.alliance
    )
  );

-- Poser son faisceau : le serveur garde les bornes (latitude ±90,
-- longitude ±180, portée de 100 à 6000 m, cap ramené entre 0 et 360),
-- l'ancienne visée de l'arpenteur s'envole, puis le recoupement se
-- juge par ÉCHANTILLONNAGE : le faisceau le plus frais sert de
-- base, 13 angles sur l'ouverture x 8 distances = 104 points ;
-- un point vit dans un autre faisceau s'il est à portée ET dans
-- l'ouverture de 30 degrés. L'aire estimée est la proportion de
-- points communs multipliée par l'aire du secteur (60 degrés :
-- pi x portée² / 6). Deux faisceaux d'arpenteurs DIFFÉRENTS et
-- 15000 m2 au moins valident : le cœur (moyenne des points
-- communs), rayon plafonné à 400 m, un XP par hectare (minimum 1),
-- dix florins au moins à la Caisse, l'annonce au tableau,
-- l'écriture sens 'triangulation', et les faisceaux vivants de
-- l'alliance sont CONSOMMÉS.
-- LEÇON plpgsql (incident 42601 au premier recollage, 2026-12-27 :
-- « syntax error at or near "by" ») : BY est un MOT-CLÉ RÉSERVÉ SQL,
-- interdit comme nom de variable plpgsql ; l'ordonnée du faisceau de
-- base se nomme by_b.
create or replace function public.poser_visee_equipe(latitude double precision, longitude double precision, le_cap double precision, portee double precision)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  ma_ligne public.membres_alliances%rowtype;
  vivantes public.visees_equipe%rowtype[];
  base public.visees_equipe%rowtype;
  autre public.visees_equipe%rowtype;
  lat_moy double precision;
  kx double precision;
  ky double precision := 111320;
  bx double precision;
  by_b double precision;
  cap_base double precision;
  ouv double precision := pi() / 6;
  echantillons int := 0;
  communs int := 0;
  sx double precision;
  sy double precision;
  dx double precision;
  dy double precision;
  theta double precision;
  ecart double precision;
  dedans boolean;
  commun_x double precision := 0;
  commun_y double precision := 0;
  aire double precision;
  rayon integer;
  xp int;
  florins int;
  i int;
  j int;
  k int;
begin
  if moi is null then
    return 'hors_session';
  end if;
  select * into ma_ligne from public.membres_alliances where arpenteur = moi;
  if not found then
    return 'pas_membre';
  end if;
  if latitude is null or longitude is null or le_cap is null or portee is null
     or latitude < -90 or latitude > 90
     or longitude < -180 or longitude > 180
     or portee < 100 or portee > 6000 then
    return 'visee_invalide';
  end if;
  -- une seule vivante par arpenteur : l'ancienne s'envole
  delete from public.visees_equipe where arpenteur = moi and alliance = ma_ligne.alliance;
  insert into public.visees_equipe (alliance, arpenteur, latitude, longitude, cap, portee)
    values (ma_ligne.alliance, moi, latitude, longitude, ((le_cap % 360) + 360) % 360, portee);
  -- les faisceaux vivants (24 heures) de l'alliance, le plus frais en base
  select array_agg(v order by v.posee_le desc) into vivantes
    from public.visees_equipe v
    where v.alliance = ma_ligne.alliance
      and v.posee_le > now() - interval '24 hours';
  if vivantes is null or array_length(vivantes, 1) < 2 then
    return 'visee_posee';
  end if;
  base := vivantes[1];
  select avg(f.latitude) into lat_moy from unnest(vivantes) f;
  kx := 111320 * greatest(0.2, cos(radians(lat_moy)));
  bx := base.longitude * kx;
  by_b := base.latitude * ky;
  cap_base := radians(base.cap);
  -- Leçon v0.2.119 : le cap est un AZIMUT (0 = nord, sens horaire).
  -- En plan local (x = est, y = nord), l'axe du cap pointe vers
  -- (sin cap, cos cap) : l'échantillon suit l'azimut et le cap du
  -- point testé se lit degrees(atan2(dx, dy)). L'ancienne version
  -- (cos, sin et atan2(dy, dx), convention mathématique) vivait le
  -- même miroir dans l'échantillon ET le test d'appartenance : le
  -- recoupement restait COHÉRENT (une réflexion préserve les
  -- intersections et les aires : verdict, aire et XP justes) mais
  -- le cœur validé atterrissait à l'endroit réfléchi.
  for i in 0..12 loop
    for j in 1..8 loop
      sx := bx + base.portee * (j / 8.0) * sin(cap_base + ouv * (i - 6) / 6.0);
      sy := by_b + base.portee * (j / 8.0) * cos(cap_base + ouv * (i - 6) / 6.0);
      echantillons := echantillons + 1;
      dedans := true;
      for k in 2..array_length(vivantes, 1) loop
        autre := vivantes[k];
        dx := sx - autre.longitude * kx;
        dy := sy - autre.latitude * ky;
        if sqrt(dx * dx + dy * dy) > autre.portee then
          dedans := false;
          exit;
        end if;
        theta := degrees(atan2(dx, dy));
        if theta < 0 then
          theta := theta + 360;
        end if;
        ecart := abs(theta - autre.cap);
        if ecart > 180 then
          ecart := 360 - ecart;
        end if;
        if ecart > 30 then
          dedans := false;
          exit;
        end if;
      end loop;
      if dedans then
        communs := communs + 1;
        commun_x := commun_x + sx;
        commun_y := commun_y + sy;
      end if;
    end loop;
  end loop;
  -- l'aire du secteur de 60 degres : pi x r² / 6 (le faisceau entier
  -- sert d'étalon, la proportion d'échantillons communs taille la zone)
  aire := (communs::double precision / echantillons) * pi() * base.portee * base.portee / 6;
  if communs = 0 or aire < 15000 then
    return 'recoupement_trop_petit';
  end if;
  rayon := greatest(1, least(400, floor(sqrt(aire) / 1.6)))::int;
  xp := greatest(1, round(aire / 10000))::int;
  florins := greatest(10, xp);
  insert into public.triangulations_equipe (alliance, latitude, longitude, rayon, xp, florins, viseurs)
    values (ma_ligne.alliance, commun_y / communs / ky, commun_x / communs / kx, rayon, xp, florins,
            (select array_agg(distinct v.arpenteur) from unnest(vivantes) v));
  update public.alliances
    set tresorerie = tresorerie + florins
    where id = ma_ligne.alliance;
  insert into public.ecritures_alliances (alliance, arpenteur, sens, montant, libelle)
    values (ma_ligne.alliance, moi, 'triangulation', florins,
            'triangulation d''équipe : +' || xp || ' XP aux viseurs');
  insert into public.tableau_alliances (alliance, auteur, nature, texte)
    values (ma_ligne.alliance, moi, 'triangulation',
            'Les faisceaux se recoupent : un cœur de ' || rayon || ' m de rayon rejoint la carte de l''alliance, +' || xp || ' XP aux viseurs, ' || florins || ' florins à la Caisse.');
  -- les faisceaux vivants sont consommés : la zone est dessinée
  delete from public.visees_equipe where alliance = ma_ligne.alliance;
  return 'triangulee';
end;
$$;

-- ---------- 6undecies. Le Marché vend des cartes (v0.2.126) ----------
-- Arbitré avec Benjamin le 2026-12-29 : la vente devient INDIVIDUELLE,
-- d'arpenteur à arpenteur, entre AMIS LIÉS (le patron du Marché des
-- arpenteurs de la 6quinquies) ; la carte achetée devient un TROPHÉE
-- que l'acheteur expose dans sa Cartothèque de la Guilde et
-- télécharge en PNG. Le PNG vit dans le bucket public « cartes »,
-- dossier cartes/marche/<arpenteur>/ (le vendeur seul y dépose) ; la
-- table et les RPC sont ses greffes : poser, retirer, acheter, lire.
-- Les bourses ne montent JAMAIS ici : l'acheteur paie de sa bourse
-- LOCALE au verdict « vendue », le vendeur encaisse à son prochain
-- passage (le registre localStorage côté client garde l'idempotence).

-- Le dépôt : un arpenteur authentifié pose sa feuille dans SON
-- dossier du Marché (cartes/marche/<arpenteur>/<feuille>.png).
drop policy if exists cartes_du_marche on storage.objects;
create policy cartes_du_marche
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'cartes'
    and (storage.foldername(name))[1] = 'cartes'
    and (storage.foldername(name))[2] = 'marche'
    and (storage.foldername(name))[3] = auth.uid()::text
  );

-- La table : une carte vivante (vendue_a null) ou vendue (le trophée
-- de l'acheteur). Le prix (1 à 10 000 florins) est fixé par le
-- vendeur qui pose la feuille.
create table if not exists public.cartes_marche (
  id bigint generated always as identity primary key,
  vendeur uuid not null references public.profils (id) on delete cascade,
  titre text not null default '',
  fichier text not null,
  prix integer not null,
  posee_le timestamptz not null default now(),
  vendue_a uuid references public.profils (id) on delete set null,
  vendue_le timestamptz,
  constraint cartes_marche_prix_juste check (prix >= 1 and prix <= 10000)
);

comment on table public.cartes_marche is
  'Le Marché des arpenteurs : les cartes que les arpenteurs liés se vendent entre eux, de bourse à bourse.';

alter table public.cartes_marche enable row level security;

-- La lecture : le vendeur voit toute sa vente, l'acheteur ses
-- trophées, et les AMIS LIÉS du vendeur voient ses cartes vivantes
-- (c'est le Marché). Aucune écriture directe : tout passe par RPC.
drop policy if exists cartes_marche_visibles on public.cartes_marche;
create policy cartes_marche_visibles
  on public.cartes_marche for select to authenticated
  using (
    cartes_marche.vendeur = auth.uid()
    or cartes_marche.vendue_a = auth.uid()
    or (
      cartes_marche.vendue_a is null
      and exists (
        select 1 from public.amis a
        where a.statut = 'accepte'
          and (
            (a.demandeur = auth.uid() and a.destinataire = cartes_marche.vendeur)
            or (a.demandeur = cartes_marche.vendeur and a.destinataire = auth.uid())
          )
      )
    )
  );

-- Poser sa feuille en vente : la feuille doit vivre dans SON dossier
-- du Marché, l'étal plafonne à 10 cartes vivantes.
create or replace function public.poser_carte_marche(titre text, prix integer, fichier text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  le_titre text;
  le_chemin text;
begin
  if moi is null then
    return 'hors_session';
  end if;
  le_titre := trim(coalesce(titre, ''));
  if le_titre = '' or length(le_titre) > 80 then
    return 'titre_invalide';
  end if;
  if prix is null or prix < 1 or prix > 10000 then
    return 'prix_invalide';
  end if;
  le_chemin := trim(coalesce(fichier, ''));
  if le_chemin not like 'cartes/marche/' || moi || '/%' then
    return 'fichier_invalide';
  end if;
  if (select count(*) from public.cartes_marche
      where vendeur = moi and vendue_a is null) >= 10 then
    return 'pleine';
  end if;
  insert into public.cartes_marche (vendeur, titre, fichier, prix)
    values (moi, le_titre, le_chemin, prix);
  return 'posee';
end;
$$;

-- Retirer sa carte de la vente : le vendeur seul, jamais une carte
-- déjà vendue (le trophée de l'acheteur ne se reprend pas). La LIGNE
-- disparaît, l'objet du bucket reste (le Dashboard le balaie).
create or replace function public.retirer_carte_marche(id_carte bigint)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  la_carte public.cartes_marche%rowtype;
begin
  if moi is null then
    return 'hors_session';
  end if;
  select * into la_carte from public.cartes_marche where id = id_carte;
  if la_carte.id is null then
    return 'inconnue';
  end if;
  if la_carte.vendeur <> moi then
    return 'interdit';
  end if;
  if la_carte.vendue_a is not null then
    return 'deja_vendue';
  end if;
  delete from public.cartes_marche where id = la_carte.id;
  return 'retiree';
end;
$$;

-- Acheter la carte d'un ami : l'amitié ACCEPTÉE avec le vendeur est
-- exigée, jamais sa propre carte, jamais deux fois. Le prix ne passe
-- pas ici : chaque bourse est locale à son arpenteur, l'acheteur
-- paie au verdict « vendue », le vendeur encaisse à son prochain
-- passage.
create or replace function public.acheter_carte_marche(id_carte bigint)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  la_carte public.cartes_marche%rowtype;
begin
  if moi is null then
    return 'hors_session';
  end if;
  select * into la_carte from public.cartes_marche where id = id_carte;
  if la_carte.id is null then
    return 'inconnue';
  end if;
  if la_carte.vendeur = moi then
    return 'soi_meme';
  end if;
  if la_carte.vendue_a is not null then
    return 'deja_vendue';
  end if;
  if not exists (
    select 1 from public.amis a
    where a.statut = 'accepte'
      and (
        (a.demandeur = moi and a.destinataire = la_carte.vendeur)
        or (a.demandeur = la_carte.vendeur and a.destinataire = moi)
      )
  ) then
    return 'pas_ami';
  end if;
  update public.cartes_marche set vendue_a = moi, vendue_le = now()
    where id = la_carte.id;
  return 'vendue';
end;
$$;

-- Le Marché en un regard : mes cartes (vendues ou en vente), mes
-- trophées (les cartes achetées) et les cartes vivantes de mes amis
-- liés, du moins cher au plus cher.
create or replace function public.mes_cartes_marche()
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
begin
  if moi is null then
    return null;
  end if;
  return json_build_object(
    'miennes', coalesce((
      select json_agg(json_build_object(
        'id', c.id,
        'titre', c.titre,
        'prix', c.prix,
        'vendue', c.vendue_a is not null,
        'acheteur_pseudo', p.pseudo,
        'vendue_le', c.vendue_le
      ) order by c.id)
      from public.cartes_marche c
        left join public.profils p on p.id = c.vendue_a
      where c.vendeur = moi
    ), '[]'::json),
    'achetees', coalesce((
      select json_agg(json_build_object(
        'id', c.id,
        'titre', c.titre,
        'fichier', c.fichier,
        'vendeur_pseudo', p.pseudo,
        'vendue_le', c.vendue_le
      ) order by c.vendue_le desc)
      from public.cartes_marche c
        join public.profils p on p.id = c.vendeur
      where c.vendue_a = moi
    ), '[]'::json),
    'en_vente', coalesce((
      select json_agg(json_build_object(
        'id', c.id,
        'titre', c.titre,
        'fichier', c.fichier,
        'prix', c.prix,
        'vendeur_pseudo', p.pseudo,
        'posee_le', c.posee_le
      ) order by c.prix asc)
      from public.cartes_marche c
        join public.profils p on p.id = c.vendeur
      where c.vendue_a is null
        and c.vendeur <> moi
        and exists (
          select 1 from public.amis a
          where a.statut = 'accepte'
            and (
              (a.demandeur = moi and a.destinataire = c.vendeur)
              or (a.demandeur = c.vendeur and a.destinataire = moi)
            )
        )
    ), '[]'::json)
  );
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
