// Publica en Instagram la primera entrada con estado "aprobado" de cola.json
// Requiere variables de entorno: IG_TOKEN, IG_USER_ID
// La URL de la imagen se construye desde el repo de GitHub (GITHUB_REPOSITORY)
const fs = require("fs");

const TOKEN = process.env.IG_TOKEN;
const IG_USER = process.env.IG_USER_ID;
const REPO = process.env.GITHUB_REPOSITORY; // "usuario/repo"
const RAMA = process.env.GITHUB_REF_NAME || "main";
const API = "https://graph.facebook.com/v21.0";

if (!TOKEN || !IG_USER || !REPO) {
  console.error("Faltan IG_TOKEN, IG_USER_ID o GITHUB_REPOSITORY");
  process.exit(1);
}

const cola = JSON.parse(fs.readFileSync("cola.json", "utf8"));
const item = cola.find(c => c.estado === "aprobado");

if (!item) {
  console.log("No hay ninguna publicación aprobada. Nada que publicar hoy.");
  process.exit(0);
}

const imageUrl = `https://raw.githubusercontent.com/${REPO}/${RAMA}/posts/${item.archivo}`;

async function main() {
  // 1. Crear contenedor
  let res = await fetch(`${API}/${IG_USER}/media`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      image_url: imageUrl,
      caption: item.caption,
      access_token: TOKEN,
    }),
  });
  let data = await res.json();
  if (!data.id) throw new Error("Error creando contenedor: " + JSON.stringify(data));
  const creationId = data.id;

  // 2. Publicar
  res = await fetch(`${API}/${IG_USER}/media_publish`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ creation_id: creationId, access_token: TOKEN }),
  });
  data = await res.json();
  if (!data.id) throw new Error("Error publicando: " + JSON.stringify(data));

  // 3. Marcar como publicado
  item.estado = "publicado";
  item.fecha = new Date().toISOString().slice(0, 10);
  fs.writeFileSync("cola.json", JSON.stringify(cola, null, 2));
  console.log(`Publicado: ${item.archivo} (post ${data.id})`);
}

main().catch(e => { console.error(e.message); process.exit(1); });
