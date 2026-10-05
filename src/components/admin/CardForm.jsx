import { useState } from "react";
import Editor from "react-simple-wysiwyg";
import { slugify } from "../../utils/slugify";
import MediaManager from "./MediaManager";

export default function CardForm({ initialData, onSubmit, onCancel }) {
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
      {/* Başlık */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
          Başlık *
        </label>
        <input
          type="text"
          value={form.name}
          onChange={(e) => handleNameChange(e.target.value)}
          required
          className="w-full px-3 py-2 border border-stone-300 rounded text-stone-900 focus:outline-none focus:border-stone-500"
        />
        {form.slug && (
          <p className="mt-1 text-xs text-stone-400">
            URL: /kart/{form.slug}
          </p>
        )}
      </div>

    {/* İçerik */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
          İçerik
        </label>
        <p className="text-xs text-stone-500 mb-3">
          Yukarıdaki araç çubuğunu kullanarak yazını biçimlendir.
        </p>
        <div className="border border-stone-300 rounded overflow-hidden">
          <Editor
            value={form.content}
            onChange={(e) => update("content", e.target.value)}
            placeholder="Buraya yazmaya başla..."
          />
        </div>
      </div>

      {/* Medya */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
          Görsel / Video
        </label>
        <MediaManager
          existingMedia={initialData?._existingMedia ?? []}
          stagedMedia={stagedMedia}
          setStagedMedia={setStagedMedia}
          onExistingDeleted={initialData?._onMediaDeleted}
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="px-4 py-2 bg-stone-900 text-white rounded text-sm font-medium hover:bg-stone-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {submitting ? "Kaydediliyor..." : "Kaydet"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm text-stone-600 hover:text-stone-900 transition-colors"
        >
          İptal
        </button>
      </div>
    </form>
  );
}