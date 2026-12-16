import { useState } from "react";
import { slugify } from "../../utils/slugify";
import RichEditor from "./RichEditor";
import MediaManager from "./MediaManager";
import { DEFAULT_TABS } from "../../utils/tabs";

export default function CardForm({
  initialData,
  isNew,
  onSubmit,
  onCancel,
  onMediaDeleted,
  onMediaChange,
}) {
  const [form, setForm] = useState({
    name: initialData?.name ?? "",
    slug: initialData?.slug ?? "",
    tabs: initialData?.tabs?.length ? initialData.tabs : DEFAULT_TABS,
  });
  const [activeTab, setActiveTab] = useState(0);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [stagedMedia, setStagedMedia] = useState([]);

  function handleNameChange(value) {
    // Var olan üründe slug değişmez: basılı QR kodlar bu adrese gidiyor
    setForm((prev) => ({
      ...prev,
      name: value,
      slug: isNew ? slugify(value) : prev.slug,
    }));
  }

  function updateTabContent(index, html) {
    setForm((prev) => ({
      ...prev,
      tabs: prev.tabs.map((t, i) => (i === index ? { ...t, content: html } : t)),
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await onSubmit({
        name: form.name.trim(),
        slug: form.slug.trim(),
        tabs: form.tabs.map((t) => ({ ...t, content: t.content.trim() })),
        _stagedMedia: stagedMedia,
      });
    } catch (err) {
      setError(err.message || "Kaydedilemedi.");
    } finally {
      setSubmitting(false);
    }
  }

  const tab = form.tabs[activeTab];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
          Başlık *
        </label>
        <input
          type="text"
          value={form.name}
          onChange={(e) => handleNameChange(e.target.value)}
          required
          className="w-full px-4 py-3 border border-slate-300 rounded-lg text-slate-900 text-lg focus:outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200 transition-all"
          placeholder="Ürün adı"
        />
        {form.slug && (
          <p className="mt-2 text-xs text-slate-400 font-mono">
            /kart/{form.slug}
            {!isNew && " · adres sabit (QR kodlar bu adrese gider)"}
          </p>
        )}
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
          Sekmeler
        </label>
        <div role="tablist" className="mb-3 flex gap-2 overflow-x-auto pb-1">
          {form.tabs.map((t, i) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={i === activeTab}
              onClick={() => setActiveTab(i)}
              className={
                "flex-1 min-w-max px-5 py-2.5 rounded-full text-[15px] font-medium transition-colors " +
                (i === activeTab
                  ? "bg-slate-900 text-white shadow-md shadow-slate-400/30"
                  : "bg-white text-slate-700 border border-slate-200 hover:text-slate-900")
              }
            >
              {t.title}
            </button>
          ))}
        </div>
        {/* key: sekme değişince editör o sekmenin içeriğiyle yeniden açılır */}
        <RichEditor
          key={tab.id}
          value={tab.content}
          onChange={(html) => updateTabContent(activeTab, html)}
          placeholder={`${tab.title} içeriğini yaz...`}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
          Görsel / Video
        </label>
        <p className="mb-3 text-xs text-slate-400">
          * slider medyası için. Dosyalar "Kaydet"e basınca yüklenir.
        </p>
        <MediaManager
          existingMedia={initialData?._existingMedia ?? []}
          stagedMedia={stagedMedia}
          setStagedMedia={setStagedMedia}
          onExistingDeleted={onMediaDeleted}
          onExistingChange={onMediaChange}
        />
      </div>
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}
      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-2.5 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md shadow-slate-400/30"
        >
          {submitting ? "Kaydediliyor..." : "Kaydet"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2.5 text-sm text-slate-600 hover:text-slate-900 transition-colors"
        >
          İptal
        </button>
      </div>
    </form>
  );
}
