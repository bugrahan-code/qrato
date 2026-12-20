import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import CardForm from "../../components/admin/CardForm";
import { getAnahtar, urunleriOku, urunKaydet, urunSil } from "../../services/github";
import { pendingFilesIn, forgetPending } from "../../services/media";
import kayitlar from "../../data/kayitlar.json";

// GitHub'daki güncel listeden ürünü form için hazırla
function toFormCard(p) {
  return {
    ...p,
    _existingMedia: (p.media ?? []).map((m, i) => ({ ...m, id: `m${i}`, position: i })),
  };
}

function AnahtarYok() {
  return (
    <div className="bg-white rounded-3xl shadow-lg shadow-slate-200/60 p-6 md:p-8 space-y-3">
      <p className="text-slate-700">Bu tarayıcıda düzenleme açık değil.</p>
      <p className="text-sm text-slate-500">Sana verilen özel düzenleme bağlantısını bu tarayıcıda bir kez aç, sonra buraya geri dön.</p>
    </div>
  );
}

export default function EditPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const isNew = !slug;

  const [hasToken] = useState(() => Boolean(getAnahtar()));
  const [card, setCard] = useState(null);
  const [formKey, setFormKey] = useState(0);
  const [loading, setLoading] = useState(!isNew);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  useEffect(() => {
    if (isNew || !hasToken) return;
    let cancelled = false;
    urunleriOku()
      .then((data) => {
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
    const { _stagedMedia = [], name, slug: newSlug } = payload;
    let sekmeler = payload.sekmeler;
    if (!newSlug) throw new Error("Başlık gerekli.");

    let media = [...(card?._existingMedia ?? []), ..._stagedMedia].map((m) => ({
      type: m.type,
      url: m.url,
      caption: m.caption || null,
    }));

    // Önizlemedeki dosyalara kalıcı ad ver; metin ve fotoğraflar tek seferde kaydedilir
    const dosyalar = [];
    const texts = [...Object.values(sekmeler), ...media.map((m) => m.url)];
    for (const [blobUrl, file] of pendingFilesIn(texts)) {
      const ext = (file.name.split(".").pop() || "bin").toLowerCase();
      const ad = `${newSlug}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.${ext}`;
      const publicUrl = `/urunler/${ad}`;
      dosyalar.push({ ad, file, blobUrl });
      sekmeler = Object.fromEntries(Object.entries(sekmeler).map(([k, v]) => [k, v.split(blobUrl).join(publicUrl)]));
      media = media.map((m) => (m.url === blobUrl ? { ...m, url: publicUrl } : m));
    }

    const product = { slug: newSlug, name, media, sekmeler };
    await urunKaydet({ eskiSlug: isNew ? null : slug, urun: product, dosyalar });
    dosyalar.forEach((d) => forgetPending(d.blobUrl));

    if (isNew) {
      navigate(`/duzenle/${newSlug}`, { replace: true });
    }
    setCard(toFormCard(product));
    setFormKey((k) => k + 1);
    setSaved(`${name} kaydedildi. Değişiklik sitede 1–2 dakika içinde görünür.`);
  }

  async function handleDelete() {
    if (!window.confirm(`"${card.name}" silinsin mi? Bu işlem geri alınamaz.`)) return;
    try {
      await urunSil(slug);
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
        <AnahtarYok />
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

        <div className="py-8 flex flex-wrap items-center justify-end gap-3 text-sm">
          <div className="flex gap-4">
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
