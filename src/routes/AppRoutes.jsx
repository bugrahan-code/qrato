import { Routes, Route, Navigate } from "react-router-dom";
import Home from "../pages/Home/Home";
import CardPage from "../pages/Card/CardPage";
// GEÇİCİ: 4b adımında EditPage yeni yapıyla geri gelecek
import EditPausedPage from "../pages/Admin/EditPausedPage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/kart/:slug" element={<CardPage />} />
      <Route path="/duzenle/:slug" element={<EditPausedPage />} />
      <Route path="/yeni" element={<EditPausedPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}