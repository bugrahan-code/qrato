// Cloudflare Worker girişi: /api/icerik kaydetme fonksiyonuna gider,
// geri kalan her şey dist/ içindeki statik siteden sunulur (SPA).
import { onRequestGet, onRequestPost } from "../functions/api/icerik.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/icerik") {
      if (request.method === "GET") return onRequestGet({ request, env });
      if (request.method === "POST") return onRequestPost({ request, env });
      return new Response("Method Not Allowed", { status: 405 });
    }
    return env.ASSETS.fetch(request);
  },
};
