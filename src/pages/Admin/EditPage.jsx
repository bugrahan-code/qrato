import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import CardForm from "../../components/admin/CardForm";
import {
  DATA_PATH,
  MEDIA_DIR,
  REPO_LABEL,
  getToken,
  setToken,
  readJson,
  writeJson,
  uploadFile,
} from "../../services/github";
import { pendingFilesIn, forgetPending } from "../../services/media";
import kayitlar from "../../data/kayitlar.json";

// GitHub'daki güncel listeden ürünü form için hazırla
function toFormCard(p) {
  return {
    ...p,
    _existingMedia: (p.media ?? []).map((m, i) => ({ ...m, id: `m${i}`, position: i })),
  };
}

function TokenForm({ onSaved }) {
  const [value, setValue] = useState("");
  return (
    <div className="bg-white rounded-3xl shadow-lg shadow-slate-200/60 p-6 md:p-8 space-y-4">
      <p className="text-slate-700">
        Düzenleme yapmak için GitHub token'ı gerekli. Token yalnızca bu tarayıcıda saklanır.
      </p>
      <ol className="list-decimal pl-5 text-sm text-slate-600 space-y-1">
        <li>
          <a
            className="text-blue-600 hover:underline"
            href="https://github.com/settings/personal-access-tokens/new"
            target="_blank"
            rel="noopener noreferrer"
          >
            Yeni fine-grained token oluştur
          </a>
        </li>
        <li>Repository access: Only select repositories → {REPO_LABEL.split(" ")[0]}</li>
        <li>Permissions → Contents: Read and write</li>
        <li>Oluşan token'ı aşağıya yapıştır. Ya da başkası için kurulum linki yap: <code className="text-xs">site-adresi/#token=TOKEN</code></li>
      </ol>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!value.trim()) return;
          setToken(value);
          onSaved();
        }}
        className="flex flex-col sm:flex-row gap-2"
      >
        <input
          type="password"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="github_pat_..."
          className="flex-1 px-4 py-3 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
        />
        <button
          type="submit"
          className="px-6 py-2.5 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-700 transition-colors"
        >
          Kaydet
        </button>
      </form>
    </div>
  );
}

export default function EditPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const isNew = !slug;

  const [hasToken, setHasToken] = useState(() => Boolean(getToken()));
  const [card, setCard] = useState(null);
  const [formKey, setFormKey] = useState(0);
  const [loading, setLoading] = useState(!isNew);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  useEffect(() => {
    if (isNew || !hasToken) return;
    let cancelled = false;
    readJson(DATA_PATH)
      .then(({ data }) => {
        if (cancelled) return;
        const p = data.find((u) => u.slug === slug);
        if (!p) setError("İçerik bulunamadı.");
        else setCard(toFormCard(p));
      })
      .catch((err) => !cancelled && setError(err.message || "İçerik yüklenemedi."))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [slug, isNew, hasToken]);

  function handleMediaDeleted(mediaId) {
    setCard((prev) => ({
      ...prev,
      _existingMedia: prev._existingMedia.filter((m) => m.id !== mediaId),
    }));
  }

  function handleMediaChange(list) {
    setCard((prev) => ({ ...prev, _existingMedia: list }));
  }

  async function handleSubmit(payload) {
    const { _stagedMedia = [], name, slug: newSlug, alanlar, tarifler } = payload;
    let ekler = payload.ekler;
    if (!newSlug) throw new Error("Başlık gerekli.");

    let media = [...(card?._existingMedia ?? []), ..._stagedMedia].map((m) => ({
      type: m.type,
      url: m.url,
      caption: m.caption || null,
    }));

    // Önizlemedeki dosyaları GitHub'a yükle, adresleri kalıcı yolla değiştir
    const texts = [...Object.values(ekler), ...media.map((m) => m.url)];
    for (const [blobUrl, file] of pendingFilesIn(texts)) {
      const ext = (file.name.split(".").pop() || "bin").toLowerCase();
      const fileName = `${newSlug}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.${ext}`;
      await uploadFile(`${MEDIA_DIR}/${fileName}`, file, `${name}: medya eklendi`);
      const publicUrl = `/urunler/${fileName}`;
      ekler = Object.fromEntries(Object.entries(ekler).map(([k, v]) => [k, v.split(blobUrl).join(publicUrl)]));
      media = media.map((m) => (m.url === blobUrl ? { ...m, url: publicUrl } : m));
      forgetPending(blobUrl);
    }

    // Güncel listeyi oku, yalnızca bu ürünü değiştir, yaz
    const { data, sha } = await readJson(DATA_PATH);
    const product = { slug: newSlug, name, media, alanlar, tarifler, ekler };
    let next;
    if (isNew) {
      if (data.some((u) => u.slug === newSlug)) {
        throw new Error(`"/kart/${newSlug}" adresi zaten kullanılıyor. Başlığı değiştir.`);
      }
      next = [...data, product];
    } else {
      if (!data.some((u) => u.slug === slug)) {
        throw new Error("Bu ürün GitHub'da bulunamadı; silinmiş olabilir.");
      }
      next = data.map((u) => (u.slug === slug ? product : u));
    }
    await writeJson(DATA_PATH, next, sha, `${name} ${isNew ? "eklendi" : "güncellendi"}`);

    if (isNew) {
      navigate(`/duzenle/${newSlug}`, { replace: true });
    }
    setCard(toFormCard(product));
    setFormKey((k) => k + 1);
    setSaved(`${name} kaydedildi. Değişiklik sitede 1–2 dakika içinde görünür.`);
  }

  async function handleDelete() {
    if (!window.confirm(`"${card.name}" silinsin mi? Bu işlem GitHub'a yazılır.`)) return;
    try {
      const { data, sha } = await readJson(DATA_PATH);
      await writeJson(DATA_PATH, data.filter((u) => u.slug !== slug), sha, `${card.name} silindi`);
      navigate("/");
    } catch (err) {
      setError(err.message || "Silinemedi.");
    }
  }

  const header = (
    <>
      <Link
        to="/"
        className="inline-block text-sm text-slate-500 hover:text-slate-900 mb-6 transition-colors"
      >
        ← Geri
      </Link>
      <h1 className="text-4xl text-slate-900 mb-8" style={{ fontFamily: "var(--font-display)" }}>
        {isNew ? "Yeni ürün" : "Ürünü düzenle"}
      </h1>
    </>
  );

  if (!hasToken) {
    return (
      <div className="min-h-screen max-w-3xl mx-auto px-6 py-12">
        {header}
        <TokenForm onSaved={() => setHasToken(true)} />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-500">Yükleniyor...</p>
      </div>
    );
  }

  if (error && !card) {
    return (
      <div className="min-h-screen max-w-3xl mx-auto px-6 py-12">
        {header}
        <p className="text-red-600">{error}</p>
        <button
          type="button"
          onClick={() => {
            setToken("");
            setHasToken(false);
            setError("");
          }}
          className="mt-4 text-sm text-slate-500 hover:text-slate-900 underline"
        >
          Token'ı değiştir
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-6xl mx-auto px-6 pt-12">
        {header}

        {saved && (
          <div className="mb-6 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
            <p className="text-sm text-emerald-800">{saved}</p>
          </div>
        )}
        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <CardForm
          key={formKey}
          initialData={card}
          isNew={isNew}
          kayitlar={kayitlar}
          onSubmit={handleSubmit}
          onCancel={() => navigate("/")}
          onMediaDeleted={handleMediaDeleted}
          onMediaChange={handleMediaChange}
        />

        <div className="py-8 flex flex-wrap items-center justify-between gap-3 text-sm">
          <span className="text-slate-400">Kayıt yeri: {REPO_LABEL}</span>
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => {
                setToken("");
                setHasToken(false);
              }}
              className="text-slate-500 hover:text-slate-900 underline"
            >
              Token'ı değiştir
            </button>
            {!isNew && card && (
              <button
                type="button"
                onClick={handleDelete}
                className="text-red-600 hover:text-red-800 underline"
              >
                Ürünü sil
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
