import { useParams } from "react-router-dom";

export default function CardPage() {
  const { slug } = useParams();

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <h1 className="text-4xl font-semibold tracking-tight text-stone-900">
        Kart Sayfası
      </h1>
      <p className="mt-2 text-stone-600">
        Slug: <strong className="text-stone-900">{slug}</strong>
      </p>
      <p className="mt-6 text-sm text-stone-500">
        Kart bilgileri burada görünecek.
      </p>
    </div>
  );
}