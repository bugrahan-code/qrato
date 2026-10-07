import { useEffect, useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";

export default function QRModal({ card, onClose }) {
  const qrRef = useRef(null);

  // Body scroll'unu kilitle + scrollbar genişliğini koru
  useEffect(() => {
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    document.body.style.setProperty(
      "--scrollbar-width",
      `${scrollbarWidth}px`
    );
    document.body.classList.add("modal-open");

    return () => {
      document.body.classList.remove("modal-open");
      document.body.style.removeProperty("--scrollbar-width");
    };
  }, []);

  const baseUrl = import.meta.env.VITE_PUBLIC_URL || window.location.origin;
  const url = `${baseUrl}/kart/${card.slug}`;

  function handleDownload() {
    const qrCanvas = qrRef.current?.querySelector("canvas");
    if (!qrCanvas) return;

    const PADDING = 60; // Beyaz çerçeve kalınlığı (px)

    const newCanvas = document.createElement("canvas");
    newCanvas.width = qrCanvas.width + PADDING * 2;
    newCanvas.height = qrCanvas.height + PADDING * 2;

    const ctx = newCanvas.getContext("2d");

    // Beyaz arka plan
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, newCanvas.width, newCanvas.height);

    // QR'ı ortaya çiz
    ctx.drawImage(qrCanvas, PADDING, PADDING);

    const link = document.createElement("a");
    link.download = `qr-${card.slug}.png`;
    link.href = newCanvas.toDataURL("image/png");
    link.click();
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 z-[100] overflow-y-auto flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center my-auto relative"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-semibold text-slate-900 mb-6">QR Kod</h2>

        <div
          ref={qrRef}
          className="inline-block p-4 bg-white border border-slate-200 rounded-xl"
        >
          <QRCodeCanvas
            value={url}
            size={200}
            level="M"
            includeMargin={false}
          />
        </div>

        <p className="mt-4 text-xs text-slate-400 break-all leading-relaxed">
          {url}
        </p>

        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
          <button
            onClick={handleDownload}
            className="px-4 py-2.5 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-700 transition-colors"
          >
            PNG İndir
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2.5 text-sm text-slate-600 hover:text-slate-900 transition-colors"
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
}