/**
 * Deekshan Cement Works — Lightweight Local Server (Zero Dependencies)
 * - Reads ADMIN_EMAIL, ADMIN_PASSWORD, and PORT from .env
 * - Authenticates Admin securely on the server without exposing credentials to browser JS
 * - Serves the static website files
 *
 * Run: node server.js
 */

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = __dirname;

function loadEnv(filePath) {
  const env = {};
  if (!fs.existsSync(filePath)) return env;
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    env[key] = val;
  }
  return env;
}

const fileEnv = loadEnv(path.join(ROOT, ".env"));
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || fileEnv.ADMIN_EMAIL || "").trim().toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || fileEnv.ADMIN_PASSWORD || "";
const PORT = Number(process.env.PORT || fileEnv.PORT || 3000);

// In-memory active admin sessions (token -> { email, createdAt })
const adminSessions = new Map();

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a), "utf8");
  const bufB = Buffer.from(String(b), "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function parseCookies(req) {
  const header = req.headers.cookie || "";
  const map = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    map[k] = decodeURIComponent(v);
  }
  return map;
}

function sendJSON(res, status, data, extraHeaders = {}) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders,
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1e6) {
        req.destroy();
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};

const BLOCKED_FILES = new Set([".env", ".env.example", ".gitignore", "server.js"]);

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || "/").split("?")[0];

  // Unified Admin Check Endpoint
  if (urlPath === "/api/auth/login" && req.method === "POST") {
    try {
      const raw = await readBody(req);
      const { email = "", password = "" } = JSON.parse(raw || "{}");
      const normalizedEmail = String(email).trim().toLowerCase();

      if (
        ADMIN_EMAIL &&
        ADMIN_PASSWORD &&
        safeEqual(normalizedEmail, ADMIN_EMAIL) &&
        safeEqual(String(password), ADMIN_PASSWORD)
      ) {
        const token = crypto.randomBytes(32).toString("hex");
        adminSessions.set(token, { email: ADMIN_EMAIL, createdAt: Date.now() });
        return sendJSON(
          res,
          200,
          { ok: true, role: "admin", email: ADMIN_EMAIL, name: "Admin" },
          { "Set-Cookie": `dcw_admin=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/` }
        );
      }
      return sendJSON(res, 200, { ok: false, isAdmin: false });
    } catch {
      return sendJSON(res, 400, { ok: false, error: "Invalid request" });
    }
  }

  if (urlPath === "/api/auth/session" && req.method === "GET") {
    const cookies = parseCookies(req);
    const token = cookies.dcw_admin;
    if (token && adminSessions.has(token)) {
      const sess = adminSessions.get(token);
      return sendJSON(res, 200, { ok: true, role: "admin", email: sess.email, name: "Admin" });
    }
    return sendJSON(res, 200, { ok: false });
  }

  if (urlPath === "/api/auth/logout" && req.method === "POST") {
    const cookies = parseCookies(req);
    if (cookies.dcw_admin) adminSessions.delete(cookies.dcw_admin);
    return sendJSON(
      res,
      200,
      { ok: true },
      { "Set-Cookie": "dcw_admin=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0" }
    );
  }

  // Serve static files safely (never serve .env or server.js)
  let relPath = urlPath === "/" ? "/index.html" : urlPath;
  const safePath = path.normalize(relPath).replace(/^(\.\.[/\\])+/, "");
  const baseName = path.basename(safePath);

  if (BLOCKED_FILES.has(baseName) || baseName.startsWith(".")) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  const fullPath = path.join(ROOT, safePath);
  if (!fullPath.startsWith(ROOT) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  const ext = path.extname(fullPath).toLowerCase();
  res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
  fs.createReadStream(fullPath).pipe(res);
});

server.listen(PORT, () => {
  console.log(`Deekshan Cement Works running at http://localhost:${PORT}`);
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.warn("Warning: ADMIN_EMAIL or ADMIN_PASSWORD is missing in .env");
  }
});
