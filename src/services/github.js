// GitHub üzerinden veri okuma/yazma (Contents API).
// Token yalnızca bu tarayıcıda saklanır; koda gömülmez.

const OWNER = import.meta.env.VITE_GITHUB_OWNER || "bugrahan-code";
const REPO = import.meta.env.VITE_GITHUB_REPO || "qrato";
const BRANCH = import.meta.env.VITE_GITHUB_BRANCH || "main";
const TOKEN_KEY = "qrato_github_token";

export const DATA_PATH = "src/data/urunler.json";
export const MEDIA_DIR = "public/urunler";
export const REPO_LABEL = `${OWNER}/${REPO} (${BRANCH})`;

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token.trim());
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Depolama kapalıysa token yalnızca bu oturumda kullanılamaz
  }
}

async function api(path, options = {}) {
  const token = getToken();
  if (!token) throw new Error("GitHub token'ı girilmemiş.");

  const res = await fetch(
    `https://api.github.com/repos/${OWNER}/${REPO}/contents/${path}`,
    {
      ...options,
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": "2022-11-28",
        ...(options.headers || {}),
      },
    }
  );

  if (!res.ok) {
    let msg = "";
    try {
      msg = (await res.json()).message || "";
    } catch {
      // gövde yok
    }
    if (res.status === 401) throw new Error("Token geçersiz ya da süresi dolmuş.");
    if (res.status === 403) throw new Error("Token'ın bu depoya yazma izni yok (Contents: Read and write gerekli).");
    if (res.status === 404) throw new Error(`Dosya ya da depo bulunamadı: ${path}`);
    if (res.status === 409 || res.status === 422)
      throw new Error("Dosya bu arada başka biri tarafından değiştirilmiş. Sayfayı yenileyip tekrar dene.");
    throw new Error(`GitHub hatası (${res.status}): ${msg}`);
  }
  return res.json();
}

// UTF-8 metin <-> base64
function textToBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

function base64ToText(b64) {
  const bin = atob(b64.replace(/\n/g, ""));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1]);
    r.onerror = () => reject(new Error("Dosya okunamadı."));
    r.readAsDataURL(file);
  });
}

// JSON dosyasını oku → { data, sha }
export async function readJson(path) {
  const file = await api(`${path}?ref=${encodeURIComponent(BRANCH)}`);
  return { data: JSON.parse(base64ToText(file.content)), sha: file.sha };
}

// JSON dosyasını yaz (sha: okunduğu andaki sürüm; çakışmayı yakalar)
export async function writeJson(path, data, sha, message) {
  return api(path, {
    method: "PUT",
    body: JSON.stringify({
      message,
      content: textToBase64(JSON.stringify(data, null, 2) + "\n"),
      sha,
      branch: BRANCH,
    }),
  });
}

// Yeni bir ikili dosya yükle (görsel/video)
export async function uploadFile(path, file, message) {
  return api(path, {
    method: "PUT",
    body: JSON.stringify({
      message,
      content: await fileToBase64(file),
      branch: BRANCH,
    }),
  });
}

// Tek tıklık kurulum: site/#token=github_pat_... linki açılınca
// token bu tarayıcıya kaydedilir ve adres çubuğundan hemen silinir.
// (# sonrası sunucuya gönderilmez.)
export function consumeTokenFromUrl() {
  const m = window.location.hash.match(/(?:^#|&)token=([^&]+)/);
  if (!m) return false;
  setToken(decodeURIComponent(m[1]));
  window.history.replaceState(
    null,
    "",
    window.location.pathname + window.location.search
  );
  try {
    sessionStorage.setItem("qrato_token_saved", "1");
  } catch {
    // önemli değil: yalnızca bilgi mesajı için
  }
  return true;
}

// Kurulum linkinden sonra bir kez "kaydedildi" mesajı göstermek için
export function takeTokenSavedNotice() {
  try {
    const v = sessionStorage.getItem("qrato_token_saved");
    sessionStorage.removeItem("qrato_token_saved");
    return Boolean(v);
  } catch {
    return false;
  }
}
