import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { consumeTokenFromUrl } from "./services/github";
import "./styles/global.css";
import "swiper/css";
import "swiper/css/pagination";

// Kurulum linkiyle gelindiyse token'ı kaydet ve adresten sil
consumeTokenFromUrl();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);