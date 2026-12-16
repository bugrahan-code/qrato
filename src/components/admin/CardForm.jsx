import { useState } from "react";
import { slugify } from "../../utils/slugify";
import { TABS } from "../../utils/tabs";
import { tabClass } from "../../utils/ui";
import { urunIstatistik, nf } from "../../utils/stats";
import RichEditor from "./RichEditor";
import MediaManager from "./MediaManager";
import ProductPreview from "./ProductPreview";

const inputCls =
  "w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-slate-900 text-[17px] leading-relaxed focus:outline-none focus:border-deniz focus:ring-4 focus:ring-nane transition";

function Section({ title, hint, children }) {
  return (
    <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm">
      <h2 className="text-2xl text-slate-900 mb-1" style={{ fontFamily: "var(--font-display)" }}>{title}</h2>
      {hint && <p className="text-sm text-slate-500 mb-5">{hint}</p>}
      <div className={hint ? "" : "mt-4"}>{children}</div>
    </section>
  );
}

function Bilgi({ children }) {
  return <div className="mb-5 rounded-2xl bg-nane/40 border border-nane px-4 py-3 text-sm text-gece">{children}</div>;
}

export default function CardForm({ initialData, isNew, kayitlar, onSubmit, onCancel, onMediaDeleted, onMediaChange }) {
  const [form, setForm] = useState(() => ({
    name: initialData?.name ?? "",
    slug: initialData?.slug ?? "",
    sekmeler: { ...(initialData?.sekmeler ?? {}) },
  }));
  const [activeTab, setActiveTab] = useState(0);
  const [view, setView] = useState("form"); // telefonda: form | onizleme
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [stagedMedia, setStagedMedia] = useState([]);

  const setSekme = (k, v) => setForm((f) => ({ ...f, sekmeler: { ...f.sekmeler, [k]: v } }));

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
        sekmeler: Object.fromEntries(
          Object.entries(form.sekmeler).map(([k, v]) => [k, v && v !== "<p></p>" ? v : ""])
        ),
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

          <Section title="Sekmeler" hint="Her sekmenin içeriği serbest: başlık, metin, liste, görsel ekleyebilirsin. Harita ve grafikler saha kayıtlarından otomatik gelir.">
            <div role="tablist" className="mb-6 flex gap-2 overflow-x-auto pb-1">
              {TABS.map((t, i) => (
                <button key={t.id} type="button" role="tab" aria-selected={i === activeTab} onClick={() => setActiveTab(i)} className={tabClass(i === activeTab, "text-base")}>
                  {t.title}
                </button>
              ))}
            </div>

            {tab.id === "cografyasi" && stats && (
              <Bilgi>
                Bu sekmenin sonunda <b>temsili menşe haritası</b> otomatik gösterilir; iller ve kayıt sayıları saha kayıtlarından gelir.
                {baskin && <> Kayıtlara göre baskın menşe: <b>{baskin}</b> (%{nf(stats.baskinYuzde, 1)}).</>}
              </Bilgi>
            )}
            {tab.id === "arastirmamiz" && (
              <Bilgi>
                Bu sekmenin başında <b>sayılar ve çubuk grafikler</b> otomatik gösterilir{stats ? ` (bu ürünün ${stats.kayitSayisi} saha kaydından)` : ""}. Aşağıya yazdığın metin onların altında görünür.
              </Bilgi>
            )}
            {/* key: sekme değişince editör o sekmenin içeriğiyle yeniden açılır */}
            <RichEditor
              key={tab.id}
              value={form.sekmeler[tab.id] ?? ""}
              onChange={(html) => setSekme(tab.id, html)}
              placeholder={`${tab.title} sekmesinin içeriğini yaz... (başlık, metin, görsel, video)`}
            />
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
            className="px-7 py-3 bg-koyu text-white rounded-full text-base font-medium hover:bg-gece disabled:opacity-50 disabled:cursor-not-allowed transition shadow-md shadow-koyu/30"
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
