/* La Guilde des Cartographes — relais Pl@ntNet (Edge Function Supabase).
   v0.2.106 : Pl@ntNet refuse les appels navigateur venant d'un domaine
   non déclaré sur le compte propriétaire de la clé (403 « CORS error:
   Origin not allowed ») ; le relais appelle de serveur à serveur (sans
   entête Origin, le contrôle CORS de Pl@ntNet ne tire plus) et rend le
   verdict brut avec son statut : le Cabinet du naturaliste décode déjà
   les causes (expliquerPlantnet, v0.2.103).
   La clé de l'arpenteur voyage en champ de formulaire, JAMAIS en
   paramètre d'URL (les journaux du serveur). La fonction vit sans
   session : vérification JWT désactivée, l'herbier ne réclame pas de
   compte Supabase. L'origine autorisée est le site publié de la Guilde
   (https://benjamin-meslin.github.io) ; le test local se déclare dans
   ORIGINES. Déploiement : Dashboard Supabase, Edge Functions, créer
   la fonction « plantnet », y coller ce fichier, Deploy. */

const ORIGINES = ["https://benjamin-meslin.github.io"];
const PLANTNET_URL = "https://my-api.plantnet.org/v2/identify/all";

function entetesCors(req) {
  var h = new Headers();
  var origine = req.headers.get("origin") || "";
  if (ORIGINES.indexOf(origine) !== -1) {
    h.set("Access-Control-Allow-Origin", origine);
  }
  h.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  h.set("Access-Control-Allow-Headers", "content-type");
  return h;
}

function direJson(statut, message, cors) {
  var h = new Headers(cors);
  h.set("Content-Type", "application/json");
  return new Response(JSON.stringify({ message: message }), { status: statut, headers: h });
}

Deno.serve(async function (req) {
  var cors = entetesCors(req);
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: cors });
  }
  if (req.method !== "POST") {
    return direJson(405, "le relais n'entend que POST", cors);
  }
  var recu = null;
  try {
    recu = await req.formData();
  } catch (e) {
    return direJson(400, "le relais n'a pas su lire la planche (formulaire attendu)", cors);
  }
  var cle = String(recu.get("cle") || "").trim();
  if (!cle) {
    return direJson(400, "lettre de créance absente : saisis ta clé Pl@ntNet dans le volet du Cabinet", cors);
  }
  var form = new FormData();
  var images = 0;
  var i = 0;
  var recues = recu.getAll("images");
  for (i = 0; i < recues.length; i++) {
    if (recues[i] instanceof File) {
      form.append("images", recues[i], recues[i].name || "plante.jpg");
      images++;
    }
  }
  if (images < 1) {
    return direJson(400, "aucune image reçue", cors);
  }
  var organes = recu.getAll("organs");
  for (i = 0; i < images; i++) {
    form.append("organs", String((organes[i] !== undefined && organes[i] !== null) ? organes[i] : "auto") || "auto");
  }
  var url = PLANTNET_URL +
    "?api-key=" + encodeURIComponent(cle) +
    "&lang=fr&include-related-images=false";
  var verdict = null;
  try {
    verdict = await fetch(url, { method: "POST", body: form });
  } catch (e) {
    return direJson(502, "le relais n'a pas joint Pl@ntNet (réseau)", cors);
  }
  var texte = await verdict.text();
  var h = new Headers(cors);
  h.set("Content-Type", "application/json");
  return new Response(texte, { status: verdict.status, headers: h });
});
