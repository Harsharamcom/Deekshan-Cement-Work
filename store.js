/**
 * Deekshan Cement Works — Client-Side Data & Image Store
 * Persists business settings, products, users, sessions, and quotations in localStorage.
 * Stores uploaded product images in IndexedDB (with automatic compression & safe fallback).
 *
 * NOTE: This works immediately with no backend server.
 * For live multi-user production hosting, connect Firebase Auth / Firestore / Storage.
 */

const STORE_KEYS = {
  config: "dcw_config_v1",
  products: "dcw_products_v1",
  users: "dcw_users_v1",
  session: "dcw_session_v1",
  quotations: "dcw_quotations_v1",
  emailSettings: "dcw_email_settings_v1",
};

const DEFAULT_CONFIG = {
  businessName: "Deekshan Cement Works",
  tamilName: "தீக்ஷன் சிமெண்ட் ஒர்க்ஸ்",
  whatsappNumber: "",
  phoneDisplay: "+91 XXXXX XXXXX",
  whatsappDisplay: "+91 XXXXX XXXXX",
  businessEmail: "sales@deekshancement.com",
  shortLocation: "[Location — Add Address]",
  fullLocation: "[Street / Main Road, Town / Taluk, District, Tamil Nadu — PIN]",
  hours: "Mon – Sat · Confirm timings on call",
};

const DEFAULT_EMAIL_SETTINGS = {
  // Optional: Paste a Formspree endpoint (e.g. https://formspree.io/f/xxxxxx) for automatic background emails.
  // If blank, the site opens the user's/admin's email app (mailto:) pre-filled with the quotation.
  formspreeEndpoint: "",
};

const DEFAULT_PRODUCTS = [
  {
    id: "compound-pillar",
    code: "DCW-01",
    category: "boundary",
    categoryLabel: "Boundary & Posts",
    name: "Compound Pillars",
    tamil: "காம்பவுண்ட் பில்லர்",
    description:
      "Reinforced concrete pillars designed to hold precast compound wall slabs securely for homes, plots, and commercial boundaries.",
    unit: "Per piece · Confirm sizes",
    price: "",
    art: `<svg viewBox="0 0 110 86" fill="none" aria-hidden="true">
      <rect x="34" y="16" width="24" height="62" fill="#dad4c8" stroke="#1b1c1e" stroke-width="2"/>
      <polygon points="30,16 46,6 62,16" fill="#1b1c1e"/>
      <rect x="58" y="30" width="38" height="16" fill="#ffffff" stroke="#1b1c1e" stroke-width="1.6"/>
      <rect x="58" y="46" width="38" height="16" fill="#e6e1d7" stroke="#1b1c1e" stroke-width="1.6"/>
      <rect x="58" y="62" width="38" height="16" fill="#ffffff" stroke="#1b1c1e" stroke-width="1.6"/>
      <line x1="14" y1="78" x2="100" y2="78" stroke="#1b1c1e" stroke-width="1.6"/>
    </svg>`,
  },
  {
    id: "cement-post",
    code: "DCW-02",
    category: "boundary",
    categoryLabel: "Boundary & Posts",
    name: "Cement Posts",
    tamil: "சிமெண்ட் போஸ்ட்",
    description:
      "Durable precast cement fencing posts with wire holes, suitable for barbed wire fencing, farm land, orchards, and plot demarcation.",
    unit: "Per piece · Confirm height",
    price: "",
    art: `<svg viewBox="0 0 110 86" fill="none" aria-hidden="true">
      <rect x="44" y="14" width="22" height="64" fill="#e6e1d7" stroke="#1b1c1e" stroke-width="2"/>
      <polygon points="44,14 55,6 66,14" fill="#b84222" stroke="#1b1c1e" stroke-width="1.5"/>
      <circle cx="55" cy="27" r="2.2" fill="#1b1c1e"/>
      <circle cx="55" cy="41" r="2.2" fill="#1b1c1e"/>
      <circle cx="55" cy="55" r="2.2" fill="#1b1c1e"/>
      <line x1="18" y1="27" x2="92" y2="27" stroke="#5c5f66" stroke-width="1.2" stroke-dasharray="4 3"/>
      <line x1="18" y1="41" x2="92" y2="41" stroke="#5c5f66" stroke-width="1.2" stroke-dasharray="4 3"/>
      <line x1="18" y1="55" x2="92" y2="55" stroke="#5c5f66" stroke-width="1.2" stroke-dasharray="4 3"/>
      <line x1="18" y1="78" x2="92" y2="78" stroke="#1b1c1e" stroke-width="1.6"/>
    </svg>`,
  },
  {
    id: "compound-stone",
    code: "DCW-03",
    category: "boundary",
    categoryLabel: "Boundary & Posts",
    name: "Compound Stones",
    tamil: "காம்பவுண்ட் கல்லு",
    description:
      "Solid precast compound wall panels and stones for clean, fast boundary erection with consistent finish and long service life.",
    unit: "Per slab / stone",
    price: "",
    art: `<svg viewBox="0 0 110 86" fill="none" aria-hidden="true">
      <rect x="16" y="18" width="78" height="18" fill="#ffffff" stroke="#1b1c1e" stroke-width="1.8"/>
      <rect x="16" y="36" width="78" height="18" fill="#dad4c8" stroke="#1b1c1e" stroke-width="1.8"/>
      <rect x="16" y="54" width="78" height="18" fill="#e6e1d7" stroke="#1b1c1e" stroke-width="1.8"/>
      <line x1="16" y1="72" x2="94" y2="72" stroke="#1b1c1e" stroke-width="2"/>
    </svg>`,
  },
  {
    id: "cement-bricks",
    code: "DCW-04",
    category: "masonry",
    categoryLabel: "Bricks, Blocks & Rings",
    name: "Cement Bricks",
    tamil: "சிமெண்ட் செங்கல்",
    description:
      "Dense, uniform cement bricks for load-bearing and partition masonry with sharp edges that reduce plastering wastage.",
    unit: "Per brick / bulk load",
    price: "",
    art: `<svg viewBox="0 0 110 86" fill="none" aria-hidden="true">
      <rect x="16" y="50" width="38" height="22" fill="#dad4c8" stroke="#1b1c1e" stroke-width="1.8"/>
      <rect x="56" y="50" width="38" height="22" fill="#e6e1d7" stroke="#1b1c1e" stroke-width="1.8"/>
      <rect x="34" y="28" width="42" height="22" fill="#b84222" stroke="#1b1c1e" stroke-width="1.8"/>
      <rect x="16" y="28" width="18" height="22" fill="#ffffff" stroke="#1b1c1e" stroke-width="1.8"/>
      <rect x="76" y="28" width="18" height="22" fill="#ffffff" stroke="#1b1c1e" stroke-width="1.8"/>
    </svg>`,
  },
  {
    id: "aac-block",
    code: "DCW-05",
    category: "masonry",
    categoryLabel: "Bricks, Blocks & Rings",
    name: "AAC Blocks",
    tamil: "ஏஏசி பிளாக்",
    description:
      "Lightweight autoclaved aerated concrete blocks for faster wall construction, clean dimensions, and good thermal insulation.",
    unit: "Per block / cubic meter",
    price: "",
    art: `<svg viewBox="0 0 110 86" fill="none" aria-hidden="true">
      <polygon points="18,32 70,32 90,20 38,20" fill="#ffffff" stroke="#1b1c1e" stroke-width="1.8"/>
      <rect x="18" y="32" width="52" height="36" fill="#e6e1d7" stroke="#1b1c1e" stroke-width="1.8"/>
      <polygon points="70,32 90,20 90,56 70,68" fill="#dad4c8" stroke="#1b1c1e" stroke-width="1.8"/>
      <circle cx="30" cy="44" r="1.4" fill="#5c5f66"/>
      <circle cx="44" cy="52" r="1.2" fill="#5c5f66"/>
      <circle cx="56" cy="42" r="1.3" fill="#5c5f66"/>
      <circle cx="34" cy="59" r="1.1" fill="#5c5f66"/>
    </svg>`,
  },
  {
    id: "septic-tank-ring",
    code: "DCW-06",
    category: "masonry",
    categoryLabel: "Bricks, Blocks & Rings",
    name: "Septic Tank Rings",
    tamil: "செப்டி டேங்க் உறை",
    description:
      "Heavy-duty precast concrete rings (urai) for septic tanks, soak pits, and drainage wells — ready for quick on-site installation.",
    unit: "Per ring · Confirm dia",
    price: "",
    art: `<svg viewBox="0 0 110 86" fill="none" aria-hidden="true">
      <ellipse cx="55" cy="24" rx="36" ry="11" fill="#ffffff" stroke="#1b1c1e" stroke-width="1.8"/>
      <ellipse cx="55" cy="24" rx="26" ry="6.5" fill="#edeae2" stroke="#1b1c1e" stroke-width="1.2"/>
      <path d="M19,24 L19,48 A36,11 0 0,0 91,48 L91,24" fill="#dad4c8" stroke="#1b1c1e" stroke-width="1.8"/>
      <path d="M19,48 L19,68 A36,11 0 0,0 91,68 L91,48" fill="#e6e1d7" stroke="#1b1c1e" stroke-width="1.8"/>
    </svg>`,
  },
  {
    id: "jalli",
    code: "DCW-07",
    category: "aggregates",
    categoryLabel: "Sand & Jalli",
    name: "Jalli (Aggregates)",
    tamil: "ஜல்லி",
    description:
      "Clean, crushed blue metal stone aggregates suitable for RCC roofing, columns, foundations, and general concrete mixing.",
    unit: "Per unit / load",
    price: "",
    art: `<svg viewBox="0 0 110 86" fill="none" aria-hidden="true">
      <polygon points="14,72 52,22 96,72" fill="#dad4c8" stroke="#1b1c1e" stroke-width="1.8"/>
      <polygon points="36,56 46,48 54,55 44,64" fill="#5c5f66" stroke="#1b1c1e" stroke-width="1.2"/>
      <polygon points="56,52 67,49 71,59 59,62" fill="#ffffff" stroke="#1b1c1e" stroke-width="1.2"/>
      <polygon points="48,36 56,31 61,40 50,43" fill="#b84222" stroke="#1b1c1e" stroke-width="1.2"/>
      <line x1="12" y1="72" x2="98" y2="72" stroke="#1b1c1e" stroke-width="2"/>
    </svg>`,
  },
  {
    id: "m-sand",
    code: "DCW-08",
    category: "aggregates",
    categoryLabel: "Sand & Jalli",
    name: "M-Sand",
    tamil: "எம்-சாண்ட்",
    description:
      "Well-graded manufactured sand ideal for concrete work, foundation filling, brickwork mortar, and block laying.",
    unit: "Per unit / load",
    price: "",
    art: `<svg viewBox="0 0 110 86" fill="none" aria-hidden="true">
      <path d="M12,72 Q55,14 98,72 Z" fill="#e6e1d7" stroke="#1b1c1e" stroke-width="1.8"/>
      <circle cx="42" cy="54" r="1.4" fill="#5c5f66"/>
      <circle cx="55" cy="46" r="1.3" fill="#1b1c1e"/>
      <circle cx="67" cy="58" r="1.4" fill="#5c5f66"/>
      <circle cx="52" cy="62" r="1.2" fill="#b84222"/>
      <circle cx="34" cy="65" r="1.3" fill="#1b1c1e"/>
      <circle cx="76" cy="66" r="1.2" fill="#5c5f66"/>
      <line x1="10" y1="72" x2="100" y2="72" stroke="#1b1c1e" stroke-width="2"/>
    </svg>`,
  },
  {
    id: "p-sand",
    code: "DCW-09",
    category: "aggregates",
    categoryLabel: "Sand & Jalli",
    name: "P-Sand",
    tamil: "பி-சாண்ட்",
    description:
      "Fine-screened plastering sand for smooth interior and exterior wall plastering with strong bonding and neat finish.",
    unit: "Per unit / load",
    price: "",
    art: `<svg viewBox="0 0 110 86" fill="none" aria-hidden="true">
      <path d="M12,72 Q55,26 98,72 Z" fill="#ffffff" stroke="#1b1c1e" stroke-width="1.8"/>
      <path d="M24,62 Q55,44 86,62" stroke="#b84222" stroke-width="1.2" stroke-dasharray="3 3"/>
      <circle cx="48" cy="54" r="1" fill="#5c5f66"/>
      <circle cx="62" cy="56" r="1" fill="#5c5f66"/>
      <circle cx="55" cy="64" r="1" fill="#5c5f66"/>
      <line x1="10" y1="72" x2="100" y2="72" stroke="#1b1c1e" stroke-width="2"/>
    </svg>`,
  },
];

const CATEGORY_LABELS = {
  boundary: "Boundary & Posts",
  masonry: "Bricks, Blocks & Rings",
  aggregates: "Sand & Jalli",
};

function simpleHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `h_${(h >>> 0).toString(16)}`;
}

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

const DCWStore = {
  getConfig() {
    return { ...DEFAULT_CONFIG, ...readJSON(STORE_KEYS.config, {}) };
  },
  saveConfig(next) {
    const merged = { ...this.getConfig(), ...next };
    writeJSON(STORE_KEYS.config, merged);
    return merged;
  },

  getEmailSettings() {
    return { ...DEFAULT_EMAIL_SETTINGS, ...readJSON(STORE_KEYS.emailSettings, {}) };
  },
  saveEmailSettings(next) {
    const merged = { ...this.getEmailSettings(), ...next };
    writeJSON(STORE_KEYS.emailSettings, merged);
    return merged;
  },

  getProducts() {
    const saved = readJSON(STORE_KEYS.products, null);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    return DEFAULT_PRODUCTS.map((p) => ({ ...p }));
  },
  saveProducts(list) {
    writeJSON(STORE_KEYS.products, list);
  },
  resetProducts() {
    const fresh = DEFAULT_PRODUCTS.map((p) => ({ ...p }));
    writeJSON(STORE_KEYS.products, fresh);
    return fresh;
  },

  getUsers() {
    const users = readJSON(STORE_KEYS.users, []);
    return Array.isArray(users) ? users : [];
  },
  registerUser({ name, email, phone, password }) {
    const users = this.getUsers();
    const normalizedEmail = email.trim().toLowerCase();
    if (users.some((u) => u.email === normalizedEmail)) {
      return { ok: false, error: "An account with this email already exists." };
    }
    const newUser = {
      id: `usr_${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      passwordHash: simpleHash(password),
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    writeJSON(STORE_KEYS.users, users);
    const session = { role: "user", id: newUser.id, name: newUser.name, email: newUser.email, phone: newUser.phone };
    writeJSON(STORE_KEYS.session, session);
    return { ok: true, session };
  },
  loginUser(email, password) {
    const users = this.getUsers();
    const normalizedEmail = email.trim().toLowerCase();
    const found = users.find((u) => u.email === normalizedEmail);
    if (!found || found.passwordHash !== simpleHash(password)) {
      return { ok: false, error: "Invalid email or password." };
    }
    const session = { role: "user", id: found.id, name: found.name, email: found.email, phone: found.phone };
    writeJSON(STORE_KEYS.session, session);
    return { ok: true, session };
  },
  setAdminSession(email) {
    const session = { role: "admin", id: "admin", name: "Admin", email: email.trim().toLowerCase() };
    writeJSON(STORE_KEYS.session, session);
    return session;
  },
  getSession() {
    return readJSON(STORE_KEYS.session, null);
  },
  logout() {
    localStorage.removeItem(STORE_KEYS.session);
  },

  getQuotations() {
    const list = readJSON(STORE_KEYS.quotations, []);
    return Array.isArray(list) ? list : [];
  },
  addQuotation(quote) {
    const list = this.getQuotations();
    const record = {
      id: `QT-${String(Date.now()).slice(-6)}`,
      createdAt: new Date().toISOString(),
      status: "New",
      quotedTotal: "",
      adminReply: "",
      ...quote,
    };
    list.unshift(record);
    writeJSON(STORE_KEYS.quotations, list);
    return record;
  },
  updateQuotation(id, patch) {
    const list = this.getQuotations();
    const idx = list.findIndex((q) => q.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...patch };
    writeJSON(STORE_KEYS.quotations, list);
    return list[idx];
  },
  deleteQuotation(id) {
    const list = this.getQuotations().filter((q) => q.id !== id);
    writeJSON(STORE_KEYS.quotations, list);
  },
};

/**
 * IndexedDB helper for storing uploaded product photos cleanly without hitting localStorage limits.
 */
const DB_NAME = "dcw_images_db";
const DB_STORE = "product_images";

function openImageDB() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(DB_STORE)) {
        db.createObjectStore(DB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

const DCWImageStore = {
  async save(productId, dataUrl) {
    try {
      const db = await openImageDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, "readwrite");
        tx.objectStore(DB_STORE).put(dataUrl, productId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      return true;
    } catch {
      try {
        localStorage.setItem(`dcw_img_${productId}`, dataUrl);
        return true;
      } catch {
        return false;
      }
    }
  },
  async getAll() {
    const result = {};
    try {
      const db = await openImageDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, "readonly");
        const store = tx.objectStore(DB_STORE);
        const req = store.openCursor();
        req.onsuccess = (e) => {
          const cursor = e.target.result;
          if (cursor) {
            result[cursor.key] = cursor.value;
            cursor.continue();
          } else {
            resolve();
          }
        };
        req.onerror = () => reject(req.error);
      });
      return result;
    } catch {
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (k && k.startsWith("dcw_img_")) {
          result[k.replace("dcw_img_", "")] = localStorage.getItem(k);
        }
      }
      return result;
    }
  },
  async remove(productId) {
    try {
      const db = await openImageDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, "readwrite");
        tx.objectStore(DB_STORE).delete(productId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      localStorage.removeItem(`dcw_img_${productId}`);
    }
  },
  compressFile(file, maxWidth = 840, quality = 0.78) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read file."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid image file."));
        img.onload = () => {
          const scale = Math.min(1, maxWidth / img.width);
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  },
};

window.DCWStore = DCWStore;
window.DCWImageStore = DCWImageStore;
window.CATEGORY_LABELS = CATEGORY_LABELS;
