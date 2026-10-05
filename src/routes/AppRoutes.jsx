import { Routes, Route, Navigate } from "react-router-dom";
import Home from "../pages/Home/Home";
import Admin from "../pages/Admin/Admin";
import CardPage from "../pages/Card/CardPage";
import ProtectedRoute from "../components/admin/ProtectedRoute";

const ADMIN_PATH = "panel-x7k2m9p4";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/kart/:slug" element={<CardPage />} />
      <Route
        path={`/${ADMIN_PATH}`}
        element={
          <ProtectedRoute>
            <Admin />
          </ProtectedRoute>
        }
      />
      <Route path="/admin" element={<Navigate to="/" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}