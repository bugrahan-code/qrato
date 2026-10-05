import { useAuth } from "../../hooks/useAuth";
import LoginForm from "./LoginForm";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-stone-500">Yükleniyor...</p>
      </div>
    );
  }

  if (!user) {
    return <LoginForm />;
  }

  return children;
}