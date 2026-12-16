import { Link } from "react-router-dom";

// GEÇİCİ: Veri yapısı değişti; düzenleme formu yeni yapıya göre yenilenene kadar
// eski formun yeni alanların üzerine yazmasını engeller.
export default function EditPausedPage() {
  return (
    <div className="min-h-screen max-w-3xl mx-auto px-6 py-12">
      <Link to="/" className="inline-block text-sm text-slate-500 hover:text-slate-900 mb-6">
        ← Geri
      </Link>
      <div className="bg-white rounded-3xl shadow-lg shadow-slate-200/60 p-6 md:p-8">
        <p className="text-slate-700">
          Düzenleme sayfası yeni veri yapısına göre yenileniyor. Bu sırada kayıt yapılmaması için geçici olarak kapalı.
        </p>
      </div>
    </div>
  );
}
