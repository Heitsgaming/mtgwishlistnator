// Wishlist MTG: guarda os arquivos do app no celular para abrir sem internet.
// Com internet, sempre busca a versão nova primeiro; sem internet, usa a guardada.
// Só cuida desta pasta. A Scryfall e as imagens das cartas passam direto.
const CAIXA = "mtg-wishlist-p1";
const ARQUIVOS = ["./", "index.html", "manifest.json", "icone-180.png", "icone-192.png", "icone-512.png"];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CAIXA).then((c) => c.addAll(ARQUIVOS)).catch(() => {}));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith("mtg-wishlist-") && k !== CAIXA).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin !== self.location.origin) return;
  e.respondWith(
    fetch(r).then((res) => {
      if (res.ok) { const copia = res.clone(); caches.open(CAIXA).then((c) => c.put(r, copia)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then((m) => m || (r.mode === "navigate" ? caches.match("index.html") : Response.error())))
  );
});
