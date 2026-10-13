import { useEffect, useRef, useState } from "react";
import {
  uploadMediaFile,
  deleteCardMedia,
  updateCardMedia,
  toYouTubeEmbed,
  detectMediaType,
} from "../../services/cardService";

export default function MediaManager({
  existingMedia = [],
  stagedMedia = [],
  setStagedMedia,
  onExistingDeleted,
  onExistingOrderChanged,
}) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [localCaptions, setLocalCaptions] = useState({});

  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlInput, setUrlInput] = useState("");

  // Mevcut medya sıralı liste
  const [orderedExisting, setOrderedExisting] = useState([]);

  useEffect(() => {
    const sorted = [...existingMedia].sort(
      (a, b) => (a.position ?? 0) - (b.position ?? 0)
    );
    setOrderedExisting(sorted);
  }, [existingMedia]);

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

  function handleAddUrl() {
    const raw = urlInput.trim();
    if (!raw) return;

    const youtube = toYouTubeEmbed(raw);
    const type = detectMediaType(raw);
    const finalUrl = youtube || raw;

    setStagedMedia((prev) => [
      ...prev,
      {
        type,
        url: finalUrl,
        caption: "",
        position: prev.length,
      },
    ]);

    setUrlInput("");
    setShowUrlInput(false);
  }

  // ============ STAGED SIRALAMA ============
  function moveStaged(index, direction) {
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= stagedMedia.length) return;

    setStagedMedia((prev) => {
      const arr = [...prev];
      [arr[index], arr[newIndex]] = [arr[newIndex], arr[index]];
      return arr.map((m, i) => ({ ...m, position: i }));
    });
  }

  // ============ MEVCUT MEDYA SIRALAMA ============
  async function moveExisting(index, direction) {
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= orderedExisting.length) return;

    const item = orderedExisting[index];
    const swapWith = orderedExisting[newIndex];

    // Local state güncelle (anlık görsel)
    const newArr = [...orderedExisting];
    [newArr[index], newArr[newIndex]] = [newArr[newIndex], newArr[index]];
    const updated = newArr.map((m, i) => ({ ...m, position: i }));
    setOrderedExisting(updated);

    // Supabase'e kaydet — her ikisini de yeni index'e göre güncelle
    try {
      await updateCardMedia(item.id, { position: newIndex });
      await updateCardMedia(swapWith.id, { position: index });
      onExistingOrderChanged?.();
    } catch (err) {
      alert("Sıra kaydedilemedi: " + err.message);
      // Hata olursa eski haline döndür
      setOrderedExisting(
        [...existingMedia].sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
      );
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

  function handleExistingCaptionChange(mediaId, caption) {
    setLocalCaptions((prev) => ({ ...prev, [mediaId]: caption }));
  }

  async function saveExistingCaption(media) {
    const newCaption = localCaptions[media.id];
    if (newCaption === undefined) return;
    if (newCaption === (media.caption ?? "")) {
      setLocalCaptions((prev) => {
        const copy = { ...prev };
        delete copy[media.id];
        return copy;
      });
      return;
    }

    setSavingId(media.id);
    try {
      await updateCardMedia(media.id, {
        caption: newCaption.trim() || null,
      });
      setLocalCaptions((prev) => {
        const copy = { ...prev };
        delete copy[media.id];
        return copy;
      });
    } catch (err) {
      alert("Alt yazı kaydedilemedi: " + err.message);
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-4">
      {/* Üst butonlar */}
      <div className="flex flex-wrap gap-2">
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

        <button
          type="button"
          onClick={() => setShowUrlInput((v) => !v)}
          className="px-4 py-2 border border-stone-300 rounded text-sm text-stone-700 hover:bg-stone-50 transition-colors"
        >
          {showUrlInput ? "İptal" : "+ URL ile Ekle"}
        </button>
      </div>

      {showUrlInput && (
        <div className="p-3 bg-stone-50 border border-stone-200 rounded-lg space-y-2">
          <p className="text-xs text-stone-500">
            Görsel, video (mp4) veya YouTube linki yapıştır.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddUrl();
                }
              }}
              placeholder="https://..."
              className="flex-1 px-3 py-2 text-sm border border-stone-300 rounded focus:outline-none focus:border-slate-500"
            />
            <button
              type="button"
              onClick={handleAddUrl}
              disabled={!urlInput.trim()}
              className="px-4 py-2 bg-slate-900 text-white text-sm rounded hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Ekle
            </button>
          </div>
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      {/* MEVCUT MEDYA */}
      {orderedExisting.length > 0 && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
            Kayıtlı Medya — Swipe Sırası
          </p>
          <ul className="space-y-2">
            {orderedExisting.map((item, index) => {
              const currentCaption =
                localCaptions[item.id] !== undefined
                  ? localCaptions[item.id]
                  : item.caption ?? "";
              const isSaving = savingId === item.id;
              const typeLabel =
                item.type === "image"
                  ? "Görsel"
                  : item.type === "youtube"
                  ? "YouTube"
                  : "Video";

              return (
                <li
                  key={item.id}
                  className="flex items-start gap-3 p-3 bg-white border border-stone-200 rounded"
                >
                  <div className="flex flex-col items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveExisting(index, "up")}
                      disabled={index === 0}
                      title="Yukarı Taşı"
                      className="w-6 h-6 flex items-center justify-center rounded text-stone-400 hover:text-stone-700 hover:bg-stone-100 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="18 15 12 9 6 15" />
                      </svg>
                    </button>
                    <span className="text-[10px] text-stone-400 font-mono">
                      {index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => moveExisting(index, "down")}
                      disabled={index === orderedExisting.length - 1}
                      title="Aşağı Taşı"
                      className="w-6 h-6 flex items-center justify-center rounded text-stone-400 hover:text-stone-700 hover:bg-stone-100 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </button>
                  </div>

                  <div className="w-20 h-20 shrink-0 bg-stone-100 rounded overflow-hidden flex items-center justify-center">
                    {item.type === "image" ? (
                      <img src={item.url} alt="" className="w-full h-full object-cover" />
                    ) : item.type === "youtube" ? (
                      <div className="w-full h-full flex items-center justify-center bg-red-50">
                        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="#ef4444">
                          <path d="M23.5 6.5a3 3 0 0 0-2.1-2.1C19.5 4 12 4 12 4s-7.5 0-9.4.4A3 3 0 0 0 .5 6.5C0 8.4 0 12 0 12s0 3.6.5 5.5a3 3 0 0 0 2.1 2.1C4.5 20 12 20 12 20s7.5 0 9.4-.4a3 3 0 0 0 2.1-2.1C24 15.6 24 12 24 12s0-3.6-.5-5.5zM9.6 15.6V8.4L15.8 12l-6.2 3.6z" />
                        </svg>
                      </div>
                    ) : (
                      <video src={item.url} className="w-full h-full object-cover" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-stone-400 uppercase tracking-wide mb-1">
                      {typeLabel}
                      {isSaving && (
                        <span className="ml-2 text-slate-500 normal-case">
                          kaydediliyor...
                        </span>
                      )}
                    </p>

                    <input
                      type="text"
                      value={currentCaption}
                      onChange={(e) =>
                        handleExistingCaptionChange(item.id, e.target.value)
                      }
                      onBlur={() => saveExistingCaption(item)}
                      placeholder="Alt yazı - 100 karakter"
                      maxLength={100}
                      className="w-full px-2 py-1 text-sm border border-stone-200 rounded focus:outline-none focus:border-stone-400"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => removeExisting(item)}
                    className="text-xs text-red-600 hover:text-red-800 shrink-0"
                  >
                    Sil
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* STAGED MEDYA */}
      {stagedMedia.length > 0 && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
            Kaydedilecek Medya — Swipe Sırası
          </p>
          <ul className="space-y-2">
            {stagedMedia.map((item, index) => (
              <li
                key={index}
                className="flex items-start gap-3 p-3 bg-white border border-stone-200 rounded"
              >
                <div className="flex flex-col items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveStaged(index, "up")}
                    disabled={index === 0}
                    title="Yukarı Taşı"
                    className="w-6 h-6 flex items-center justify-center rounded text-stone-400 hover:text-stone-700 hover:bg-stone-100 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="18 15 12 9 6 15" />
                    </svg>
                  </button>
                  <span className="text-[10px] text-stone-400 font-mono">
                    {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => moveStaged(index, "down")}
                    disabled={index === stagedMedia.length - 1}
                    title="Aşağı Taşı"
                    className="w-6 h-6 flex items-center justify-center rounded text-stone-400 hover:text-stone-700 hover:bg-stone-100 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                </div>

                <div className="w-20 h-20 shrink-0 bg-stone-100 rounded overflow-hidden flex items-center justify-center">
                  {item.type === "image" ? (
                    <img src={item.url} alt="" className="w-full h-full object-cover" />
                  ) : item.type === "youtube" ? (
                    <div className="w-full h-full flex items-center justify-center bg-red-50">
                      <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="#ef4444">
                        <path d="M23.5 6.5a3 3 0 0 0-2.1-2.1C19.5 4 12 4 12 4s-7.5 0-9.4.4A3 3 0 0 0 .5 6.5C0 8.4 0 12 0 12s0 3.6.5 5.5a3 3 0 0 0 2.1 2.1C4.5 20 12 20 12 20s7.5 0 9.4-.4a3 3 0 0 0 2.1-2.1C24 15.6 24 12 24 12s0-3.6-.5-5.5zM9.6 15.6V8.4L15.8 12l-6.2 3.6z" />
                      </svg>
                    </div>
                  ) : (
                    <video src={item.url} className="w-full h-full object-cover" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs text-stone-400 uppercase tracking-wide mb-1">
                    {item.type === "image"
                      ? "Görsel"
                      : item.type === "youtube"
                      ? "YouTube"
                      : "Video"}
                  </p>

                  <input
                    type="text"
                    value={item.caption ?? ""}
                    onChange={(e) => updateStagedCaption(index, e.target.value)}
                    placeholder="Alt yazı (opsiyonel)"
                    className="w-full px-2 py-1 text-sm border border-stone-200 rounded focus:outline-none focus:border-stone-400"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => removeStaged(index)}
                  className="text-xs text-red-600 hover:text-red-800 shrink-0"
                >
                  Sil
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}