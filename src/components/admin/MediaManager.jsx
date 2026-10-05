import { useRef, useState } from "react";
import { uploadMediaFile, deleteCardMedia } from "../../services/cardService";

export default function MediaManager({
  existingMedia = [],
  stagedMedia = [],
  setStagedMedia,
  onExistingDeleted,
}) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFileSelect(e) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setError("");
    setUploading(true);

    try {
      for (const file of files) {
        const isVideo = file.type.startsWith("video/");
        const isImage = file.type.startsWith("image/");

        if (!isVideo && !isImage) {
          throw new Error("Sadece görsel veya video yükleyebilirsin.");
        }

        const url = await uploadMediaFile(file);

        setStagedMedia((prev) => [
          ...prev,
          {
            type: isVideo ? "video" : "image",
            url,
            caption: "",
            position: prev.length,
          },
        ]);
      }
    } catch (err) {
      setError(err.message || "Yükleme başarısız.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function removeStaged(index) {
    setStagedMedia((prev) => prev.filter((_, i) => i !== index));
  }

  async function removeExisting(media) {
    if (!window.confirm("Bu medyayı silmek istediğine emin misin?")) return;

    try {
      await deleteCardMedia(media.id, media.url);
      onExistingDeleted?.(media.id);
    } catch (err) {
      alert("Silinemedi: " + err.message);
    }
  }

  function updateStagedCaption(index, caption) {
    setStagedMedia((prev) =>
      prev.map((item, i) => (i === index ? { ...item, caption } : item))
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
          Görsel / Video Ekle
        </label>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          multiple
          onChange={handleFileSelect}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="px-4 py-2 border border-stone-300 rounded text-sm text-stone-700 hover:bg-stone-50 disabled:opacity-50 transition-colors"
        >
          {uploading ? "Yükleniyor..." : "+ Dosya Seç"}
        </button>

        <p className="mt-2 text-xs text-stone-400">
          Görsel (jpg, png) veya video (mp4, webm) yükleyebilirsin.
        </p>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {/* Mevcut medya (DB'de olanlar) */}
      {existingMedia.length > 0 && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
            Kayıtlı Medya
          </p>
          <ul className="space-y-2">
            {existingMedia.map((item) => (
              <MediaRow
                key={item.id}
                item={item}
                onRemove={() => removeExisting(item)}
              />
            ))}
          </ul>
        </div>
      )}

      {/* Bekletilen medya (henüz kaydedilmedi) */}
      {stagedMedia.length > 0 && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
            Kaydedilecek Medya
          </p>
          <ul className="space-y-2">
            {stagedMedia.map((item, i) => (
              <MediaRow
                key={i}
                item={item}
                onRemove={() => removeStaged(i)}
                onCaptionChange={(val) => updateStagedCaption(i, val)}
              />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function MediaRow({ item, onRemove, onCaptionChange }) {
  return (
    <li className="flex items-start gap-3 p-3 bg-white border border-stone-200 rounded">
      <div className="w-20 h-20 shrink-0 bg-stone-100 rounded overflow-hidden flex items-center justify-center">
        {item.type === "image" ? (
          <img
            src={item.url}
            alt=""
            className="w-full h-full object-cover"
          />
        ) : (
          <video src={item.url} className="w-full h-full object-cover" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-xs text-stone-400 uppercase tracking-wide mb-1">
          {item.type === "image" ? "Görsel" : "Video"}
        </p>

        {onCaptionChange ? (
          <input
            type="text"
            value={item.caption ?? ""}
            onChange={(e) => onCaptionChange(e.target.value)}
            placeholder="Alt yazı (opsiyonel)"
            className="w-full px-2 py-1 text-sm border border-stone-200 rounded focus:outline-none focus:border-stone-400"
          />
        ) : (
          item.caption && (
            <p className="text-sm text-stone-600">{item.caption}</p>
          )
        )}
      </div>

      <button
        type="button"
        onClick={onRemove}
        className="text-xs text-red-600 hover:text-red-800 shrink-0"
      >
        Sil
      </button>
    </li>
  );
}