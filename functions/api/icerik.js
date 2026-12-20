// Kaydetme fonksiyonu: /api/icerik (Cloudflare Worker, worker/index.js üzerinden çağrılır)
// Düzenleme sayfası buraya gelir; GitHub'a bu fonksiyon yazar.
//
// Cloudflare'de tanımlanacak gizli değişkenler (Settings → Variables and Secrets):
//   GITHUB_TOKEN        Yalnızca qrato deposunda "Contents: Read and write" izinli fine-grained token
//   DUZENLEME_ANAHTARI  Uzun, rastgele bir metin (özel düzenleme bağlantısında kullanılır)
//   GITHUB_REPO         İsteğe bağlı, varsayılan bugrahan-code/qrato
//   GITHUB_BRANCH       İsteğe bağlı, varsayılan urun-sayfasi
//
// Her kayıt GitHub'a TEK commit olarak gider (fotoğraflar + metin birlikte),
// böylece Cloudflare siteyi kayıt başına bir kez yeniden yayınlar.

const DATA_PATH = "src/data/urunler.json";
const MEDIA_DIR = "public/urunler";
const DOSYA_ADI = /^[a-z0-9][a-z0-9-]*\.(jpe?g|png|webp|gif|avif|mp4|webm|mov)$/;
const SLUG = /^[a-z0-9][a-z0-9-]*$/;

const json = (veri, status = 200) =>
  new Response(JSON.stringify(veri), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

function yetkili(request, env) {
  const gelen = request.headers.get("X-Duzenleme-Anahtari") || "";
  const beklenen = env.DUZENLEME_ANAHTARI || "";
  if (beklenen.length < 20 || gelen.length !== beklenen.length) return false;
  let fark = 0;
  for (let i = 0; i < gelen.length; i++) fark |= gelen.charCodeAt(i) ^ beklenen.charCodeAt(i);
  return fark === 0;
}

function github(env) {
  const repo = env.GITHUB_REPO || "bugrahan-code/qrato";
  const branch = env.GITHUB_BRANCH || "urun-sayfasi";
  async function gh(yol, options = {}) {
    const res = await fetch(`https://api.github.com/repos/${repo}/${yol}`, {
      ...options,
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "qrato-duzenleme",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
      },
    });
    if (!res.ok) {
      const e = new Error(`GitHub ${res.status}`);
      e.status = res.status;
      throw e;
    }
    return res.json();
  }
  return { gh, branch };
}

function base64Metin(b64) {
  const bin = atob(b64.replace(/\n/g, ""));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

async function urunleriGetir({ gh, branch }) {
  const f = await gh(`contents/${DATA_PATH}?ref=${encodeURIComponent(branch)}`);
  return JSON.parse(base64Metin(f.content));
}

export async function onRequestGet({ request, env }) {
  if (!yetkili(request, env)) return json({ hata: "Yetki yok." }, 401);
  try {
    return json({ urunler: await urunleriGetir(github(env)) });
  } catch (e) {
    return json({ hata: "Ürünler okunamadı." }, e.status === 404 ? 502 : 502);
  }
}

function urunGecerli(u) {
  return (
    u && typeof u === "object" && SLUG.test(u.slug || "") && typeof u.name === "string" && u.name.trim() &&
    Array.isArray(u.media) && u.sekmeler && typeof u.sekmeler === "object" &&
    Object.values(u.sekmeler).every((v) => typeof v === "string")
  );
}

export async function onRequestPost({ request, env }) {
  if (!yetkili(request, env)) return json({ hata: "Yetki yok." }, 401);
  let istek;
  try {
    istek = await request.json();
  } catch {
    return json({ hata: "İstek okunamadı." }, 400);
  }
  const { islem, eskiSlug, urun, dosyalar = [] } = istek || {};
  if (islem !== "kaydet" && islem !== "sil") return json({ hata: "Bilinmeyen işlem." }, 400);
  if (islem === "kaydet" && !urunGecerli(urun)) return json({ hata: "Ürün bilgisi eksik ya da hatalı." }, 400);
  if (!Array.isArray(dosyalar) || dosyalar.some((d) => !DOSYA_ADI.test(d?.ad || "") || typeof d.icerik !== "string"))
    return json({ hata: "Dosya adı ya da içeriği hatalı." }, 400);

  const g = github(env);
  const { gh, branch } = g;
  // Aynı anda iki kayıt gelirse ikincisi dal ilerlediği için reddedilir; birkaç kez yeniden dene.
  for (let deneme = 0; deneme < 3; deneme++) {
    try {
      const ref = await gh(`git/ref/heads/${encodeURIComponent(branch)}`);
      const sonCommit = ref.object.sha;
      const commit = await gh(`git/commits/${sonCommit}`);

      // En güncel listeyi oku, yalnızca bu ürünü değiştir
      const liste = await urunleriGetir(g);
      let yeni;
      let mesaj;
      if (islem === "sil") {
        if (!liste.some((u) => u.slug === eskiSlug)) return json({ hata: "Ürün bulunamadı." }, 404);
        yeni = liste.filter((u) => u.slug !== eskiSlug);
        mesaj = `${liste.find((u) => u.slug === eskiSlug).name} silindi`;
      } else {
        const temiz = { slug: urun.slug, name: urun.name.trim(), media: urun.media, sekmeler: urun.sekmeler };
        const baskasi = liste.some((u) => u.slug === temiz.slug && u.slug !== eskiSlug);
        if (baskasi) return json({ hata: `"/kart/${temiz.slug}" adresi zaten kullanılıyor. Başlığı değiştir.` }, 400);
        if (eskiSlug) {
          if (!liste.some((u) => u.slug === eskiSlug)) return json({ hata: "Bu ürün bulunamadı; silinmiş olabilir." }, 404);
          yeni = liste.map((u) => (u.slug === eskiSlug ? temiz : u));
          mesaj = `${temiz.name} güncellendi`;
        } else {
          yeni = [...liste, temiz];
          mesaj = `${temiz.name} eklendi`;
        }
      }

      const agac = [];
      for (const d of dosyalar) {
        const blob = await gh("git/blobs", { method: "POST", body: JSON.stringify({ content: d.icerik, encoding: "base64" }) });
        agac.push({ path: `${MEDIA_DIR}/${d.ad}`, mode: "100644", type: "blob", sha: blob.sha });
      }
      const veri = await gh("git/blobs", {
        method: "POST",
        body: JSON.stringify({ content: JSON.stringify(yeni, null, 2) + "\n", encoding: "utf-8" }),
      });
      agac.push({ path: DATA_PATH, mode: "100644", type: "blob", sha: veri.sha });

      const tree = await gh("git/trees", { method: "POST", body: JSON.stringify({ base_tree: commit.tree.sha, tree: agac }) });
      const yeniCommit = await gh("git/commits", {
        method: "POST",
        body: JSON.stringify({ message: mesaj, tree: tree.sha, parents: [sonCommit] }),
      });
      await gh(`git/refs/heads/${encodeURIComponent(branch)}`, {
        method: "PATCH",
        body: JSON.stringify({ sha: yeniCommit.sha, force: false }),
      });
      return json({ tamam: true, mesaj });
    } catch (e) {
      if (e.status === 422 && deneme < 2) continue; // dal bu arada ilerledi
      if (e.status === 401 || e.status === 403) return json({ hata: "Sunucunun GitHub izni yok ya da süresi dolmuş." }, 502);
      return json({ hata: "Kaydedilemedi, birazdan tekrar dene." }, e.status === 422 ? 409 : 502);
    }
  }
  return json({ hata: "İçerik bu arada değişmiş, tekrar dene." }, 409);
}
