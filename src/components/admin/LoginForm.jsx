import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";

export default function LoginForm() {
  const { login } = useAuth();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(password);
    } catch (err) {
      setError("Hatalı şifre. Tekrar deneyin.");
      setPassword("");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-stone-50">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-white border border-stone-200 rounded p-8"
      >
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900 mb-1">
          Düzenleme Sayfası
        </h1>
        <p className="text-sm text-stone-500 mb-6">
          Devam etmek için şifreyi girin.
        </p>

        <label
          htmlFor="admin-password"
          className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2"
        >
          Şifre
        </label>
        <input
          id="admin-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
          required
          className="w-full px-3 py-2 border border-stone-300 rounded text-stone-900 focus:outline-none focus:border-stone-500"
        />

        {error && (
          <p className="mt-3 text-sm text-red-600">{error}</p>
        )}

        <button
          type="submit"
          disabled={submitting || password.length === 0}
          className="mt-6 w-full py-2 bg-stone-900 text-white rounded text-sm font-medium hover:bg-stone-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {submitting ? "Giriş yapılıyor..." : "Giriş Yap"}
        </button>
      </form>
    </div>
  );
}