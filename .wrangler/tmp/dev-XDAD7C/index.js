var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// functions/api/icerik.js
var DATA_PATH = "src/data/urunler.json";
var MEDIA_DIR = "public/urunler";
var DOSYA_ADI = /^[a-z0-9][a-z0-9-]*\.(jpe?g|png|webp|gif|avif|mp4|webm|mov)$/;
var SLUG = /^[a-z0-9][a-z0-9-]*$/;
var json = /* @__PURE__ */ __name((veri, status = 200) => new Response(JSON.stringify(veri), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
}), "json");
function yetkili(request, env) {
  const gelen = request.headers.get("X-Duzenleme-Anahtari") || "";
  const beklenen = env.DUZENLEME_ANAHTARI || "";
  if (beklenen.length < 20 || gelen.length !== beklenen.length) return false;
  let fark = 0;
  for (let i = 0; i < gelen.length; i++) fark |= gelen.charCodeAt(i) ^ beklenen.charCodeAt(i);
  return fark === 0;
}
__name(yetkili, "yetkili");
function github(env) {
  const repo = env.GITHUB_REPO || "bugrahan-code/qrato";
  const branch = env.GITHUB_BRANCH || "urun-sayfasi";
  async function gh(yol, options = {}) {
    const res = await fetch(`https://api.github.com/repos/${repo}/${yol}`, {
      ...options,
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "qrato-duzenleme",
        ...options.body ? { "Content-Type": "application/json" } : {}
      }
    });
    if (!res.ok) {
      const e = new Error(`GitHub ${res.status}`);
      e.status = res.status;
      throw e;
    }
    return res.json();
  }
  __name(gh, "gh");
  return { gh, branch };
}
__name(github, "github");
function base64Metin(b64) {
  const bin = atob(b64.replace(/\n/g, ""));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}
__name(base64Metin, "base64Metin");
async function urunleriGetir({ gh, branch }) {
  const f = await gh(`contents/${DATA_PATH}?ref=${encodeURIComponent(branch)}`);
  return JSON.parse(base64Metin(f.content));
}
__name(urunleriGetir, "urunleriGetir");
async function onRequestGet({ request, env }) {
  if (!yetkili(request, env)) return json({ hata: "Yetki yok." }, 401);
  try {
    return json({ urunler: await urunleriGetir(github(env)) });
  } catch (e) {
    return json({ hata: "\xDCr\xFCnler okunamad\u0131." }, e.status === 404 ? 502 : 502);
  }
}
__name(onRequestGet, "onRequestGet");
function urunGecerli(u) {
  return u && typeof u === "object" && SLUG.test(u.slug || "") && typeof u.name === "string" && u.name.trim() && Array.isArray(u.media) && u.sekmeler && typeof u.sekmeler === "object" && Object.values(u.sekmeler).every((v) => typeof v === "string");
}
__name(urunGecerli, "urunGecerli");
async function onRequestPost({ request, env }) {
  if (!yetkili(request, env)) return json({ hata: "Yetki yok." }, 401);
  let istek;
  try {
    istek = await request.json();
  } catch {
    return json({ hata: "\u0130stek okunamad\u0131." }, 400);
  }
  const { islem, eskiSlug, urun, dosyalar = [] } = istek || {};
  if (islem !== "kaydet" && islem !== "sil") return json({ hata: "Bilinmeyen i\u015Flem." }, 400);
  if (islem === "kaydet" && !urunGecerli(urun)) return json({ hata: "\xDCr\xFCn bilgisi eksik ya da hatal\u0131." }, 400);
  if (!Array.isArray(dosyalar) || dosyalar.some((d) => !DOSYA_ADI.test(d?.ad || "") || typeof d.icerik !== "string"))
    return json({ hata: "Dosya ad\u0131 ya da i\xE7eri\u011Fi hatal\u0131." }, 400);
  const g = github(env);
  const { gh, branch } = g;
  for (let deneme = 0; deneme < 3; deneme++) {
    try {
      const ref = await gh(`git/ref/heads/${encodeURIComponent(branch)}`);
      const sonCommit = ref.object.sha;
      const commit = await gh(`git/commits/${sonCommit}`);
      const liste = await urunleriGetir(g);
      let yeni;
      let mesaj;
      if (islem === "sil") {
        if (!liste.some((u) => u.slug === eskiSlug)) return json({ hata: "\xDCr\xFCn bulunamad\u0131." }, 404);
        yeni = liste.filter((u) => u.slug !== eskiSlug);
        mesaj = `${liste.find((u) => u.slug === eskiSlug).name} silindi`;
      } else {
        const temiz = { slug: urun.slug, name: urun.name.trim(), media: urun.media, sekmeler: urun.sekmeler };
        const baskasi = liste.some((u) => u.slug === temiz.slug && u.slug !== eskiSlug);
        if (baskasi) return json({ hata: `"/kart/${temiz.slug}" adresi zaten kullan\u0131l\u0131yor. Ba\u015Fl\u0131\u011F\u0131 de\u011Fi\u015Ftir.` }, 400);
        if (eskiSlug) {
          if (!liste.some((u) => u.slug === eskiSlug)) return json({ hata: "Bu \xFCr\xFCn bulunamad\u0131; silinmi\u015F olabilir." }, 404);
          yeni = liste.map((u) => u.slug === eskiSlug ? temiz : u);
          mesaj = `${temiz.name} g\xFCncellendi`;
        } else {
          yeni = [...liste, temiz];
          mesaj = `${temiz.name} eklendi`;
        }
      }
      const agac = [];
      for (const d of dosyalar) {
        const blob = await gh("git/blobs", { method: "POST", body: JSON.stringify({ content: d.icerik, encoding: "base64" }) });
        agac.push({ path: `${MEDIA_DIR}/${d.ad}`, mode: "100644", type: "blob", sha: blob.sha });
      }
      const veri = await gh("git/blobs", {
        method: "POST",
        body: JSON.stringify({ content: JSON.stringify(yeni, null, 2) + "\n", encoding: "utf-8" })
      });
      agac.push({ path: DATA_PATH, mode: "100644", type: "blob", sha: veri.sha });
      const tree = await gh("git/trees", { method: "POST", body: JSON.stringify({ base_tree: commit.tree.sha, tree: agac }) });
      const yeniCommit = await gh("git/commits", {
        method: "POST",
        body: JSON.stringify({ message: mesaj, tree: tree.sha, parents: [sonCommit] })
      });
      await gh(`git/refs/heads/${encodeURIComponent(branch)}`, {
        method: "PATCH",
        body: JSON.stringify({ sha: yeniCommit.sha, force: false })
      });
      return json({ tamam: true, mesaj });
    } catch (e) {
      if (e.status === 422 && deneme < 2) continue;
      if (e.status === 401 || e.status === 403) return json({ hata: "Sunucunun GitHub izni yok ya da s\xFCresi dolmu\u015F." }, 502);
      return json({ hata: "Kaydedilemedi, birazdan tekrar dene." }, e.status === 422 ? 409 : 502);
    }
  }
  return json({ hata: "\u0130\xE7erik bu arada de\u011Fi\u015Fmi\u015F, tekrar dene." }, 409);
}
__name(onRequestPost, "onRequestPost");

// worker/index.js
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/icerik") {
      if (request.method === "GET") return onRequestGet({ request, env });
      if (request.method === "POST") return onRequestPost({ request, env });
      return new Response("Method Not Allowed", { status: 405 });
    }
    return env.ASSETS.fetch(request);
  }
};

// C:/Users/aribu/AppData/Local/npm-cache/_npx/c943b712072b77c4/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// C:/Users/aribu/AppData/Local/npm-cache/_npx/c943b712072b77c4/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-HIxMPM/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_default;

// C:/Users/aribu/AppData/Local/npm-cache/_npx/c943b712072b77c4/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-HIxMPM/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=index.js.map
