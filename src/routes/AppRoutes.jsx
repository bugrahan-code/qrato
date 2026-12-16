import { Routes, Route, Navigate } from "react-router-dom";
import Home from "../pages/Home/Home";
import CardPage from "../pages/Card/CardPage";
import EditPage from "../pages/Admin/EditPage";
import AnaSayfa from "../pages/Sofra/AnaSayfa";
import UrunSayfasi from "../pages/Sofra/UrunSayfasi";
import KayitSayfasi from "../pages/Sofra/KayitSayfasi";
import KayitlarSayfasi from "../pages/Sofra/KayitlarSayfasi";
import KarsilastirSayfasi from "../pages/Sofra/KarsilastirSayfasi";
import QRSayfasi from "../pages/Sofra/QRSayfasi";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Soframın Coğrafyası */}
      <Route path="/" element={<AnaSayfa />} />
      <Route path="/urun/:id" element={<UrunSayfasi />} />
      <Route path="/kayit/:id" element={<KayitSayfasi />} />
      <Route path="/kayitlar" element={<KayitlarSayfasi />} />
      <Route path="/karsilastir" element={<KarsilastirSayfasi />} />
      <Route path="/qr" element={<QRSayfasi />} />

      {/* Mevcut kart sistemi (yönetim) */}
      <Route path="/yonetim" element={<Home />} />
      <Route path="/kart/:slug" element={<CardPage />} />
      <Route path="/duzenle/:slug" element={<EditPage />} />
      <Route path="/yeni" element={<EditPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
