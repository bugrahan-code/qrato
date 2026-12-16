import { useEffect, useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ListItem from "@tiptap/extension-list-item";
import Link from "@tiptap/extension-link";
import { DragHandle } from "@tiptap/extension-drag-handle-react";
import {
  uploadMediaFile,
  detectMediaType,
  normalizeMediaUrl,
} from "../../services/media";
import { Video } from "../../utils/VideoExtension";
import { ImageAlign } from "../../utils/ImageAlign";
import { IframeEmbed } from "../../utils/IframeEmbed";
import { MoveNode } from "../../utils/MoveNode";
import { VeriBlok } from "../../utils/VeriBlok";
import { VERI_TURLERI } from "../../utils/veri";
function ToolbarButton({ onClick, isActive, children, title, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      disabled={disabled}
      className={`px-2.5 py-1.5 rounded text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
        isActive
          ? "bg-slate-900 text-white"
          : "text-slate-600 hover:bg-slate-200"
      }`}
    >
      {children}
    </button>
  );
}

export default function RichEditor({ value, onChange, placeholder, veriStats }) {
  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const editorRef = useRef(null);
  const repeatRef = useRef(null);
  const isRepeatingRef = useRef(false);

  const [imageSelected, setImageSelected] = useState(false);
  const [videoSelected, setVideoSelected] = useState(false);
  const [currentAlign, setCurrentAlign] = useState("center");
  const [hoveredPos, setHoveredPos] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  // Tek URL panel state'i
  const [showUrlPanel, setShowUrlPanel] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [displayTextInput, setDisplayTextInput] = useState("");
  const [showDisplayInput, setShowDisplayInput] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ listItem: false }),
      ListItem.extend({ isolating: true }),
      ImageAlign.configure({ inline: false, allowBase64: false }),
      Video,
      IframeEmbed,
      Link.configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
        HTMLAttributes: {
          class: "text-koyu underline hover:text-gece cursor-pointer",
          rel: "noopener noreferrer",
          target: "_blank",
        },
      }),
      MoveNode,
      // veriStats verilirse kayıtlardan gelen veri kutuları kullanılabilir
      ...(veriStats !== undefined ? [VeriBlok.configure({ stats: veriStats })] : []),
    ],
    content: value || "",
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-slate max-w-none focus:outline-none min-h-[300px] max-h-[60vh] sm:max-h-[70vh] overflow-y-auto px-4 py-3",
        "data-placeholder": placeholder || "",
      },
    },
  });

  editorRef.current = editor;

  useEffect(() => {
    if (!editor) return;

    const update = () => {
      const isImg = editor.isActive("image");
      const isVid = editor.isActive("video");
      setImageSelected(isImg);
      setVideoSelected(isVid);

      if (isImg) {
        setCurrentAlign(editor.getAttributes("image").align || "center");
      } else if (isVid) {
        setCurrentAlign(editor.getAttributes("video").align || "center");
      }
    };

    editor.on("selectionUpdate", update);
    editor.on("transaction", update);
    update();

    return () => {
      editor.off("selectionUpdate", update);
      editor.off("transaction", update);
    };
  }, [editor]);

  useEffect(() => {
    function handleDragStart() {
      setIsDragging(true);
    }
    function handleDragEnd() {
      setIsDragging(false);
    }
    document.addEventListener("dragstart", handleDragStart);
    document.addEventListener("dragend", handleDragEnd);
    document.addEventListener("drop", handleDragEnd);

    return () => {
      document.removeEventListener("dragstart", handleDragStart);
      document.removeEventListener("dragend", handleDragEnd);
      document.removeEventListener("drop", handleDragEnd);
    };
  }, []);

  useEffect(() => {
    if (!isDragging) return;

    let scrollInterval = null;
    const EDGE_ZONE = 200;
    const MAX_SPEED = 30;
    const MIN_SPEED = 5;

    function scrollEditor(direction, speed) {
      const editorEl = document.querySelector(".ProseMirror");
      if (!editorEl) return;
      const canScrollInside = editorEl.scrollHeight > editorEl.clientHeight;
      if (canScrollInside) {
        editorEl.scrollBy(0, speed * direction);
      } else {
        window.scrollBy(0, speed * direction);
      }
    }

    function startScroll(direction, speed) {
      if (scrollInterval) return;
      scrollInterval = setInterval(() => scrollEditor(direction, speed), 16);
    }

    function stopScroll() {
      if (scrollInterval) {
        clearInterval(scrollInterval);
        scrollInterval = null;
      }
    }

    function handleMouseMove(e) {
      const y = e.clientY;
      const h = window.innerHeight;

      if (y > h - EDGE_ZONE) {
        const d = h - y;
        const t = 1 - Math.min(d / EDGE_ZONE, 1);
        const speed = MIN_SPEED + (MAX_SPEED - MIN_SPEED) * t * t;
        startScroll(1, speed);
      } else if (y < EDGE_ZONE) {
        const d = y;
        const t = 1 - Math.min(d / EDGE_ZONE, 1);
        const speed = MIN_SPEED + (MAX_SPEED - MIN_SPEED) * t * t;
        startScroll(-1, speed);
      } else {
        stopScroll();
      }
    }

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", stopScroll);
    document.addEventListener("dragend", stopScroll);
    document.addEventListener("drop", stopScroll);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", stopScroll);
      document.removeEventListener("dragend", stopScroll);
      document.removeEventListener("drop", stopScroll);
      stopScroll();
    };
  }, [isDragging]);

  useEffect(() => {
    return () => {
      if (repeatRef.current) clearInterval(repeatRef.current);
    };
  }, []);

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file || !editorRef.current) return;

    if (!file.type.startsWith("image/")) {
      alert("Sadece görsel yükleyebilirsin.");
      return;
    }

    try {
      const url = await uploadMediaFile(file);
      editorRef.current.chain().focus().setImage({ src: url }).run();
    } catch (err) {
      alert("Görsel yüklenemedi: " + err.message);
    } finally {
      if (imageInputRef.current) imageInputRef.current.value = "";
    }
  }

  async function handleVideoUpload(e) {
    const file = e.target.files?.[0];
    if (!file || !editorRef.current) return;

    if (!file.type.startsWith("video/")) {
      alert("Sadece video yükleyebilirsin.");
      return;
    }

    try {
      const url = await uploadMediaFile(file);
      editorRef.current
        .chain()
        .focus()
        .insertContent({ type: "video", attrs: { src: url } })
        .run();
    } catch (err) {
      alert("Video yüklenemedi: " + err.message);
    } finally {
      if (videoInputRef.current) videoInputRef.current.value = "";
    }
  }

  // Tek URL butonu — akıllı davranış
  function openUrlPanel() {
    const existingLink = editor.getAttributes("link").href;
    if (existingLink) {
      setUrlInput(existingLink);
    } else {
      setUrlInput("");
    }

    const { from, to } = editor.state.selection;
    if (from !== to) {
      // Metin seçiliyse görünen alanı aç ve doldur
      const selectedText = editor.state.doc.textBetween(from, to, " ");
      setDisplayTextInput(selectedText);
      setShowDisplayInput(true);
    } else {
      // Metin seçili değilse görünen alanı kapat
      setDisplayTextInput("");
      setShowDisplayInput(false);
    }

    setShowUrlPanel(true);
  }

  function handleUrlAction() {
    const raw = urlInput.trim();
    if (!raw || !editorRef.current) return;

    const displayText = displayTextInput.trim();

    // ÖNCELİK 1: Görünen metin doldurulmuşsa → her zaman LINK olarak ekle
    if (displayText) {
      editorRef.current
        .chain()
        .focus()
        .insertContent({
          type: "text",
          text: displayText,
          marks: [{ type: "link", attrs: { href: raw } }],
        })
        .run();

      setUrlInput("");
      setDisplayTextInput("");
      setShowDisplayInput(false);
      setShowUrlPanel(false);
      return;
    }

    // ÖNCELİK 2: Görünen metin yok → metin seçiliyse seçili metne link ekle
    const { from, to } = editor.state.selection;
    const hasSelection = from !== to;

    // ÖNCELİK 3: Medya algıla
    const type = detectMediaType(raw);
    const finalUrl = normalizeMediaUrl(raw);

    // Seçili metin VARSA ve medya değilse → seçili metne link ekle
    if (hasSelection && type === "link") {
      editorRef.current
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: raw })
        .run();

      setUrlInput("");
      setDisplayTextInput("");
      setShowDisplayInput(false);
      setShowUrlPanel(false);
      return;
    }

    // ÖNCELİK 4: Medya olarak ekle
    if (type === "youtube" || type === "iframe") {
      editorRef.current
        .chain()
        .focus()
        .insertContent({ type: "iframeEmbed", attrs: { src: finalUrl } })
        .run();
    } else if (type === "video") {
      editorRef.current
        .chain()
        .focus()
        .insertContent({ type: "video", attrs: { src: raw } })
        .run();
    } else if (type === "image") {
      editorRef.current.chain().focus().setImage({ src: raw }).run();
    } else {
      // Link (yeni metin olarak)
      editorRef.current
        .chain()
        .focus()
        .insertContent({
          type: "text",
          text: raw,
          marks: [{ type: "link", attrs: { href: raw } }],
        })
        .run();
    }

    setUrlInput("");
    setDisplayTextInput("");
    setShowDisplayInput(false);
    setShowUrlPanel(false);
  }

  function removeLink() {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    setShowUrlPanel(false);
    setUrlInput("");
    setDisplayTextInput("");
    setShowDisplayInput(false);
  }

  function setAlign(align) {
    if (imageSelected) {
      editor.chain().focus().setImageAlign(align).run();
    } else if (videoSelected) {
      editor.chain().focus().setVideoAlign(align).run();
    }
  }

  function startRepeat(direction) {
    if (!editor || hoveredPos == null) return;

    let targetPos = hoveredPos;
    isRepeatingRef.current = true;

    const action = () => {
      const { state } = editor;
      const $pos = state.doc.resolve(targetPos);
      const topIndex = $pos.index(0);

      if (direction === "down") {
        if (topIndex >= state.doc.childCount - 1) {
          stopRepeat();
          return;
        }
        const nextNode = state.doc.child(topIndex + 1);
        const newTargetPos = targetPos + nextNode.nodeSize;
        editor.chain().focus().moveNodeDownAt(targetPos).run();
        targetPos = newTargetPos;
      } else {
        if (topIndex === 0) {
          stopRepeat();
          return;
        }
        const prevNode = state.doc.child(topIndex - 1);
        const newTargetPos = targetPos - prevNode.nodeSize;
        editor.chain().focus().moveNodeUpAt(targetPos).run();
        targetPos = newTargetPos;
      }

      requestAnimationFrame(() => {
        try {
          const domAtPos = editor.view.domAtPos(targetPos + 1);
          const node = domAtPos.node;
          const el = node.nodeType === 3 ? node.parentElement : node;
          if (el && el.scrollIntoView) {
            el.scrollIntoView({ block: "nearest", behavior: "smooth" });
          }
        } catch (e) {
          // sessizce geç
        }
      });
    };

    action();

    if (repeatRef.current) clearInterval(repeatRef.current);
    repeatRef.current = setInterval(action, 600);
  }

  function stopRepeat() {
    if (repeatRef.current) {
      clearInterval(repeatRef.current);
      repeatRef.current = null;
    }
    isRepeatingRef.current = false;
  }

  if (!editor) return null;

  const mediaSelected = imageSelected || videoSelected;
  const isLinkActive = editor.isActive("link");

  return (
    <div className="border border-stone-300 rounded-lg overflow-hidden bg-white">
      {/* Araç Çubuğu */}
      <div className="flex flex-wrap items-center gap-1 p-2 border-b border-stone-200 bg-stone-50">
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editor.isActive("bold")}
          title="Kalın (Ctrl+B)"
        >
          <strong>K</strong>
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editor.isActive("italic")}
          title="İtalik (Ctrl+I)"
        >
          <em>I</em>
        </ToolbarButton>

        <div className="w-px h-5 bg-stone-300 mx-1" />

        <ToolbarButton
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 1 }).run()
          }
          isActive={editor.isActive("heading", { level: 1 })}
          title="Büyük Başlık"
        >
          H1
        </ToolbarButton>

        <ToolbarButton
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          isActive={editor.isActive("heading", { level: 2 })}
          title="Orta Başlık"
        >
          H2
        </ToolbarButton>

        <ToolbarButton
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
          isActive={editor.isActive("heading", { level: 3 })}
          title="Küçük Başlık"
        >
          H3
        </ToolbarButton>

        <div className="w-px h-5 bg-stone-300 mx-1" />

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          isActive={editor.isActive("bulletList")}
          title="Madde Listesi"
        >
          •
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          isActive={editor.isActive("orderedList")}
          title="Numaralı Liste"
        >
          1.
        </ToolbarButton>

        <div className="w-px h-5 bg-stone-300 mx-1" />

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          isActive={editor.isActive("blockquote")}
          title="Alıntı"
        >
          "
        </ToolbarButton>

        <div className="w-px h-5 bg-stone-300 mx-1" />

        {/* 🔗 TEK BUTON — Link / URL / Medya */}
        <ToolbarButton
          onClick={openUrlPanel}
          isActive={showUrlPanel || isLinkActive}
          title="Link veya URL Ekle"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
          </svg>
        </ToolbarButton>

        {/* Görsel Yükle */}
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
        />
        <ToolbarButton
          onClick={() => imageInputRef.current?.click()}
          title="Görsel Yükle"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <circle cx="9" cy="9" r="2" />
            <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
          </svg>
        </ToolbarButton>

        {/* Video Yükle */}
        <input
          ref={videoInputRef}
          type="file"
          accept="video/*"
          onChange={handleVideoUpload}
          className="hidden"
        />
        <ToolbarButton
          onClick={() => videoInputRef.current?.click()}
          title="Video Yükle"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m22 8-6 4 6 4V8Z" />
            <rect x="2" y="6" width="14" height="12" rx="2" ry="2" />
          </svg>
        </ToolbarButton>

        {/* Medya Hizalama */}
        {mediaSelected && (
          <>
            <div className="w-px h-5 bg-stone-300 mx-1" />

            <ToolbarButton
              onClick={() => setAlign("left")}
              isActive={currentAlign === "left"}
              title="Sola Yasla"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <rect x="3" y="10" width="8" height="8" rx="1" />
                <line x1="13" y1="12" x2="21" y2="12" />
                <line x1="13" y1="16" x2="21" y2="16" />
              </svg>
            </ToolbarButton>

            <ToolbarButton
              onClick={() => setAlign("center")}
              isActive={currentAlign === "center"}
              title="Ortala"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <rect x="8" y="10" width="8" height="8" rx="1" />
                <line x1="3" y1="12" x2="6" y2="12" />
                <line x1="18" y1="12" x2="21" y2="12" />
              </svg>
            </ToolbarButton>

            <ToolbarButton
              onClick={() => setAlign("right")}
              isActive={currentAlign === "right"}
              title="Sağa Yasla"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <rect x="13" y="10" width="8" height="8" rx="1" />
                <line x1="3" y1="12" x2="11" y2="12" />
                <line x1="3" y1="16" x2="11" y2="16" />
              </svg>
            </ToolbarButton>
          </>
        )}

        <div className="w-px h-5 bg-stone-300 mx-1" />

        {veriStats !== undefined && (
          <>
            <select
              value=""
              onChange={(e) => {
                const tur = e.target.value;
                if (tur) editor.chain().focus().insertContent({ type: "veriBlok", attrs: { tur } }).run();
              }}
              title="Kayıtlardan otomatik gelen veri kutusu ekle"
              className="px-2 py-1.5 rounded text-sm font-medium text-koyu bg-nane/40 border border-nane hover:bg-nane cursor-pointer"
            >
              <option value="">+ Veri kutusu</option>
              {VERI_TURLERI.map((t) => (
                <option key={t.id} value={t.id}>{t.title}</option>
              ))}
            </select>
            <div className="w-px h-5 bg-stone-300 mx-1" />
          </>
        )}

        <ToolbarButton
          onClick={() => editor.chain().undo().run()}
          title="Geri Al"
        >
          ↶
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().redo().run()}
          title="İleri Al"
        >
          ↷
        </ToolbarButton>
      </div>

      {/* Tek URL Panel */}
      {showUrlPanel && (
        <div className="p-3 border-b border-stone-200 bg-nane/40 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-600 font-medium min-w-[60px]">
              URL:
            </span>
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleUrlAction();
                }
                if (e.key === "Escape") {
                  setShowUrlPanel(false);
                  setUrlInput("");
                  setDisplayTextInput("");
                  setShowDisplayInput(false);
                }
              }}
              placeholder="https://..."
              autoFocus
              className="flex-1 min-w-[200px] px-3 py-1.5 text-sm border border-stone-300 rounded focus:outline-none focus:border-slate-500"
            />
          </div>

          {showDisplayInput && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-600 font-medium min-w-[60px]">
                Görünen:
              </span>
              <input
                type="text"
                value={displayTextInput}
                onChange={(e) => setDisplayTextInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleUrlAction();
                  }
                }}
                placeholder="Tıklanabilir metin"
                className="flex-1 min-w-[200px] px-3 py-1.5 text-sm border border-stone-300 rounded focus:outline-none focus:border-slate-500"
              />
            </div>
          )}

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleUrlAction}
              disabled={!urlInput.trim()}
              className="px-4 py-1.5 bg-slate-900 text-white text-sm rounded hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Ekle
            </button>
            {isLinkActive && (
              <button
                type="button"
                onClick={removeLink}
                className="px-3 py-1.5 text-red-600 text-sm rounded hover:bg-red-50"
              >
                Linki Kaldır
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setShowUrlPanel(false);
                setUrlInput("");
                setDisplayTextInput("");
                setShowDisplayInput(false);
              }}
              className="text-xs text-slate-500 hover:text-slate-900"
            >
              İptal
            </button>
            <button
              type="button"
              onClick={() => setShowDisplayInput((v) => !v)}
              className="text-xs text-koyu hover:text-gece ml-auto"
            >
              {showDisplayInput ? "— Görünen metni kaldır" : "+ Görünen metin"}
            </button>
          </div>
        </div>
      )}

      {/* Editör */}
      <div className="relative pl-10">
        <DragHandle
          editor={editor}
          onNodeChange={({ pos }) => {
            if (pos != null && !isRepeatingRef.current) {
              setHoveredPos(pos);
            }
          }}
        >
          <div className="flex flex-col items-center gap-0.5 p-0.5 rounded-md transition-colors">
            <div
              className="hidden sm:flex items-center justify-center w-6 h-6 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-grab active:cursor-grabbing transition-colors"
              title="Sürükle"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="9" cy="6" r="1.3" />
                <circle cx="15" cy="6" r="1.3" />
                <circle cx="9" cy="12" r="1.3" />
                <circle cx="15" cy="12" r="1.3" />
                <circle cx="9" cy="18" r="1.3" />
                <circle cx="15" cy="18" r="1.3" />
              </svg>
            </div>

            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                startRepeat("up");
              }}
              onPointerUp={stopRepeat}
              onPointerLeave={stopRepeat}
              onPointerCancel={stopRepeat}
              title="Bloğu Yukarı Taşı (basılı tut)"
              style={{ touchAction: "none" }}
              className="flex items-center justify-center w-6 h-6 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors select-none"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="18 15 12 9 6 15" />
              </svg>
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                startRepeat("down");
              }}
              onPointerUp={stopRepeat}
              onPointerLeave={stopRepeat}
              onPointerCancel={stopRepeat}
              title="Bloğu Aşağı Taşı (basılı tut)"
              style={{ touchAction: "none" }}
              className="flex items-center justify-center w-6 h-6 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors select-none"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
          </div>
        </DragHandle>

        <EditorContent editor={editor} />
      </div>
    </div>
  );
}