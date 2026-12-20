import { Routes, Route, Navigate } from "react-router-dom";
import Home from "../pages/Home/Home";
import CardPage from "../pages/Card/CardPage";
import EditPage from "../pages/Admin/EditPage";
import KayitPage from "../pages/Kayit/KayitPage";
import AtlasPage from "../pages/Atlas/AtlasPage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/kart/:slug" element={<CardPage />} />
      <Route path="/duzenle/:slug" element={<EditPage />} />
      <Route path="/yeni" element={<EditPage />} />
      <Route path="/kayit/:id" element={<KayitPage />} />
      <Route path="/atlas" element={<AtlasPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
