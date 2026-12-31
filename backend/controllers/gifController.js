// GIF search for chats. The browser never talks to GIPHY directly: it calls
// these endpoints, and the server adds the API key. Set GIPHY_API_KEY in
// backend/.env (free key: https://developers.giphy.com/).

const BASE = "https://api.giphy.com/v1/gifs";
const PAGE = 24;

function enabled() {
  return Boolean(process.env.GIPHY_API_KEY);
}

async function fetchGiphy(path, params) {
  const url = new URL(`${BASE}/${path}`);
  url.search = new URLSearchParams({ api_key: process.env.GIPHY_API_KEY, rating: "pg-13", lang: "en", ...params }).toString();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      const err = new Error(res.status === 429 ? "GIF search is busy — try again in a moment" : "GIF search failed");
      err.status = 502;
      throw err;
    }
    return await res.json();
  } catch (err) {
    if (err.name === "AbortError") {
      const e = new Error("GIF search timed out");
      e.status = 504;
      throw e;
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

// Trim GIPHY's huge response down to what the picker needs.
function simplify(body) {
  const data = (body.data || [])
    .map((g) => {
      const full = g.images?.fixed_height || g.images?.downsized || g.images?.original;
      const preview = g.images?.fixed_height_small || g.images?.fixed_height || full;
      if (!full?.url) return null;
      return {
        id: g.id,
        title: g.title || "",
        url: full.url,
        preview: preview.url,
        width: Number(full.width) || 200,
        height: Number(full.height) || 200,
      };
    })
    .filter(Boolean);
  const { offset = 0, count = data.length, total_count: total = 0 } = body.pagination || {};
  return { data, nextOffset: offset + count < total ? offset + count : null };
}

function guard(handler) {
  return async (req, res, next) => {
    if (!enabled()) {
      return res.status(503).json({
        message: "GIF search isn't set up on this server yet — add GIPHY_API_KEY to backend/.env",
        enabled: false,
      });
    }
    try {
      await handler(req, res);
    } catch (err) {
      if (err.status) return res.status(err.status).json({ message: err.message });
      next(err);
    }
  };
}

const offsetOf = (req) => Math.max(0, Math.min(4000, parseInt(req.query.offset) || 0));

// GET /api/gifs/status
function status(_req, res) {
  res.json({ enabled: enabled() });
}

// GET /api/gifs/search?q=&offset=
const search = guard(async (req, res) => {
  const q = String(req.query.q || "").trim().slice(0, 80);
  if (!q) return res.json(simplify(await fetchGiphy("trending", { limit: PAGE, offset: offsetOf(req) })));
  res.json(simplify(await fetchGiphy("search", { q, limit: PAGE, offset: offsetOf(req) })));
});

// GET /api/gifs/trending?offset=
const trending = guard(async (req, res) => {
  res.json(simplify(await fetchGiphy("trending", { limit: PAGE, offset: offsetOf(req) })));
});

module.exports = { status, search, trending, _simplify: simplify };
