import { useState } from "react";
import { slugify } from "../../utils/slugify";
import { TABS } from "../../utils/tabs";
import { tabClass } from "../../utils/ui";
import { urunIstatistik, nf } from "../../utils/stats";
import RichEditor from "./RichEditor";
import MediaManager from "./MediaManager";
import ProductPreview from "./ProductPreview";

const BOS_ALANLAR = { yetisme: "", mevsimsellik: "", cografi_yorum: "", besinsel: "", saklama: "", israf: "" };
const BOS_TARIF = { ad: "", malzemeler: "", hazirlanis: "", alerjen: "" };

const inputCls =
  "w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-slate-900 text-[17px] leading-relaxed focus:outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition";

function Section({ title, hint, children }) {
  return (
    <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm">
      <h2 className="text-2xl text-slate-900 mb-1" style={{ fontFamily: "var(--font-display)" }}>{title}</h2>
      {hint && <p className="text-sm text-slate-500 mb-5">{hint}</p>}
      <div className={hint ? "" : "mt-4"}>{children}</div>
    </section>
  );
}

function Field({ label, value, onChange, placeholder, rows }) {
  const r = rows ?? Math.min(12, Math.max(3, Math.ceil((value?.length ?? 0) / 70) + 1));
  return (
    <label className="block mb-5 last:mb-0">
      <span className="block mb-1.5 text-[15px] text-slate-700" style={{ fontFamily: "var(--font-display)" }}>{label}</span>
      <textarea rows={r} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={inputCls + " resize-y"} />
    </label>
  );
}

function Bilgi({ children }) {
  return <div className="mb-5 rounded-2xl bg-blue-50 border border-blue-100 px-4 py-3 text-sm text-blue-900">{children}</div>;
}

export default function CardForm({ initialData, isNew, kayitlar, onSubmit, onCancel, onMediaDeleted, onMediaChange }) {
  const [form, setForm] = useState(() => ({
    name: initialData?.name ?? "",
    slug: initialData?.slug ?? "",
    alanlar: { ...BOS_ALANLAR, ...(initialData?.alanlar ?? {}) },
    tarifler: initialData?.tarifler?.length ? initialData.tarifler : [],
    ekler: { ...(initialData?.ekler ?? {}) },
  }));
  const [activeTab, setActiveTab] = useState(0);
  const [view, setView] = useState("form"); // telefonda: form | onizleme
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [stagedMedia, setStagedMedia] = useState([]);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const setAlan = (k, v) => setForm((f) => ({ ...f, alanlar: { ...f.alanlar, [k]: v } }));
  const setEk = (k, v) => setForm((f) => ({ ...f, ekler: { ...f.ekler, [k]: v } }));
  const setTarif = (i, k, v) =>
    setForm((f) => ({ ...f, tarifler: f.tarifler.map((t, j) => (j === i ? { ...t, [k]: v } : t)) }));

  function handleNameChange(value) {
    // Var olan üründe adres değişmez: basılı QR kodlar bu adrese gidiyor
    setForm((f) => ({ ...f, name: value, slug: isNew ? slugify(value) : f.slug }));
  }

  const media = [...(initialData?._existingMedia ?? []), ...stagedMedia];
  const stats = urunIstatistik(kayitlar, form.slug);
  const baskin = stats?.baskin.join(", ");
  const tab = TABS[activeTab];
  const preview = { ...form, media };

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await onSubmit({
        name: form.name.trim(),
        slug: form.slug.trim(),
        alanlar: Object.fromEntries(Object.entries(form.alanlar).map(([k, v]) => [k, v.trim()])),
        tarifler: form.tarifler.filter((t) => t.ad.trim()),
        ekler: Object.fromEntries(Object.entries(form.ekler).filter(([, v]) => v && v !== "<p></p>")),
        _stagedMedia: stagedMedia,
      });
      setStagedMedia([]);
    } catch (err) {
      setError(err.message || "Kaydedilemedi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* Telefonda form / önizleme geçişi */}
      <div className="lg:hidden mb-5 grid grid-cols-2 gap-2">
        {[["form", "Düzenle"], ["onizleme", "Önizle"]].map(([k, l]) => (
          <button key={k} type="button" onClick={() => setView(k)} className={tabClass(view === k, "text-base")}>
            {l}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_400px] items-start">
        <div className={(view === "form" ? "" : "hidden ") + "lg:block space-y-6"}>
          <Section title="Ürün">
            <input
              type="text"
              value={form.name}
              onChange={(e) => handleNameChange(e.target.value)}
              required
              placeholder="Ürün adı (ör. Biber)"
              className={inputCls + " text-2xl"}
              style={{ fontFamily: "var(--font-display)" }}
            />
            {form.slug && (
              <p className="mt-2 text-sm text-slate-400">
                Adres: <span className="font-mono">/kart/{form.slug}</span>
                {!isNew && " · sabit, QR kodlar bu adrese gider"}
              </p>
            )}
          </Section>

          <Section title="Görseller" hint="Sayfanın üstündeki kaydırıcı. Dosyalar &quot;Kaydet&quot;e basınca yüklenir.">
            <MediaManager
              existingMedia={initialData?._existingMedia ?? []}
              stagedMedia={stagedMedia}
              setStagedMedia={setStagedMedia}
              onExistingDeleted={onMediaDeleted}
              onExistingChange={onMediaChange}
            />
          </Section>

          <Section title="Sekmeler" hint="Başlıklar sabit; yalnızca metinleri düzenle. Sayılar ve grafikler saha kayıtlarından otomatik gelir.">
            <div role="tablist" className="mb-6 flex gap-2 overflow-x-auto pb-1">
              {TABS.map((t, i) => (
                <button key={t.id} type="button" role="tab" aria-selected={i === activeTab} onClick={() => setActiveTab(i)} className={tabClass(i === activeTab, "text-base")}>
                  {t.title}
                </button>
              ))}
            </div>

            {tab.id === "cografyasi" && (
              <>
                <Field label="Yetişme koşulları" value={form.alanlar.yetisme} onChange={(v) => setAlan("yetisme", v)} />
                <Field label="Mevsimsellik" value={form.alanlar.mevsimsellik} onChange={(v) => setAlan("mevsimsellik", v)} />
                <Field
                  label={baskin ? `Neden ${baskin}? (coğrafi yorum)` : "Coğrafi yorum"}
                  value={form.alanlar.cografi_yorum}
                  onChange={(v) => setAlan("cografi_yorum", v)}
                />
                {stats && (
                  <Bilgi>
                    Başlıktaki il ve "baskın menşe %{nf(stats.baskinYuzde, 1)} · {stats.ortKm != null ? `${nf(stats.ortKm)} km` : "uzaklık yok"}" satırı kayıtlardan otomatik gelir.
                  </Bilgi>
                )}
              </>
            )}

            {tab.id === "arastirmamiz" && (
              <Bilgi>
                Bu sekmedeki her şey {stats ? `bu ürünün ${stats.kayitSayisi} saha kaydından` : "saha kayıtlarından"} otomatik hesaplanır: kayıt ve menşe sayısı, HHI, uzaklık ve grafikler. Değiştirmek için kayıt tablosunu düzenle (bir sonraki adımda geliyor).
              </Bilgi>
            )}

            {tab.id === "faydalari" && (
              <Field label="Besinsel özellikleri" value={form.alanlar.besinsel} onChange={(v) => setAlan("besinsel", v)} />
            )}

            {tab.id === "tarifler" && (
              <div className="space-y-4">
                {form.tarifler.map((t, i) => (
                  <div key={i} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5">
                    <div className="flex items-center gap-3 mb-4">
                      <input
                        value={t.ad}
                        onChange={(e) => setTarif(i, "ad", e.target.value)}
                        placeholder="Tarif adı"
                        className={inputCls + " text-xl"}
                        style={{ fontFamily: "var(--font-display)" }}
                      />
                      <button
                        type="button"
                        onClick={() => window.confirm(`"${t.ad || "Tarif"}" silinsin mi?`) && set({ tarifler: form.tarifler.filter((_, j) => j !== i) })}
                        className="shrink-0 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        Sil
                      </button>
                    </div>
                    <Field label="Malzemeler" value={t.malzemeler} onChange={(v) => setTarif(i, "malzemeler", v)} rows={2} />
                    <Field label="Hazırlanışı" value={t.hazirlanis} onChange={(v) => setTarif(i, "hazirlanis", v)} />
                    <Field label="Alerjen notu" value={t.alerjen} onChange={(v) => setTarif(i, "alerjen", v)} rows={1} />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => set({ tarifler: [...form.tarifler, { ...BOS_TARIF }] })}
                  className="w-full py-3 rounded-2xl border-2 border-dashed border-slate-300 text-slate-600 hover:border-blue-400 hover:text-blue-700 transition"
                >
                  + Tarif ekle
                </button>
              </div>
            )}

            {tab.id === "saklama" && (
              <>
                <Field label="Nasıl saklanmalı?" value={form.alanlar.saklama} onChange={(v) => setAlan("saklama", v)} />
                <Field label="İsrafı önle" value={form.alanlar.israf} onChange={(v) => setAlan("israf", v)} />
              </>
            )}

            <details key={"d-" + tab.id} className="mt-6 group" open={Boolean(form.ekler[tab.id])}>
              <summary className="cursor-pointer select-none text-[15px] text-slate-600 hover:text-slate-900">
                <span style={{ fontFamily: "var(--font-display)" }}>Ek içerik</span>{" "}
                <span className="text-slate-400">(isteğe bağlı · görsel, video, ek metin; sekmenin sonunda görünür)</span>
              </summary>
              <div className="mt-3">
                <RichEditor
                  key={"ek-" + tab.id}
                  value={form.ekler[tab.id] ?? ""}
                  onChange={(html) => setEk(tab.id, html)}
                  placeholder={`${tab.title} sekmesine ek içerik...`}
                />
              </div>
            </details>
          </Section>
        </div>

        <aside className={(view === "onizleme" ? "" : "hidden ") + "lg:block lg:sticky lg:top-6"}>
          <ProductPreview urun={preview} stats={stats} activeTab={activeTab} onTabChange={setActiveTab} />
        </aside>
      </div>

      {/* Sabit kaydet çubuğu */}
      <div className="sticky bottom-0 z-20 mt-8 -mx-6 px-6 py-4 bg-white/90 backdrop-blur border-t border-slate-200">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="px-7 py-3 bg-blue-600 text-white rounded-full text-base font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-md shadow-blue-300/50"
          >
            {submitting ? "Kaydediliyor..." : "Kaydet"}
          </button>
          <button type="button" onClick={onCancel} className="px-5 py-3 text-slate-600 hover:text-slate-900">
            İptal
          </button>
          {error && <p className="text-sm text-red-700">{error}</p>}
        </div>
      </div>
    </form>
  );
}
