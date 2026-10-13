import { useState } from "react";
import { slugify } from "../../utils/slugify";
import RichEditor from "./RichEditor";
import MediaManager from "./MediaManager";

export default function CardForm({
  initialData,
  onSubmit,
  onCancel,
  onMediaDeleted,
}) {
  const [form, setForm] = useState({
    name: initialData?.name ?? "",
    slug: initialData?.slug ?? "",
    content: initialData?.content ?? "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [stagedMedia, setStagedMedia] = useState([]);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleNameChange(value) {
    update("name", value);
    update("slug", slugify(value));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim(),
        content: form.content.trim() || null,
        _stagedMedia: stagedMedia,
      };

      await onSubmit(payload);
    } catch (err) {
      setError(err.message || "Kaydedilemedi.");
    } finally {
      setSubmitting(false);
    }
  }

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
          placeholder="İçerik başlığı"
        />
        {form.slug && (
          <p className="mt-2 text-xs text-slate-400 font-mono">
            /kart/{form.slug}
          </p>
        )}
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
          İçerik
        </label>
        <RichEditor
          value={form.content}
          onChange={(html) => update("content", html)}
          placeholder="Yazmaya başla..."
        />
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
          Görsel / Video
        </label>
        <p className="mb-3 text-xs text-slate-400">
          * slider medyası için.
        </p>
        <MediaManager
          existingMedia={initialData?._existingMedia ?? []}
          stagedMedia={stagedMedia}
          setStagedMedia={setStagedMedia}
          onExistingDeleted={onMediaDeleted || initialData?._onMediaDeleted}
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