/**
 * Deekshan Cement Works — Firebase Auth & Cloud Firestore Store
 * Works live on GitHub Pages, Vercel, Netlify, mobile, and localhost.
 * All products, hero & product images, business settings, users, and quotations
 * sync in real time via Cloud Firestore.
 */

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyD1Qnv22YukO5tZR2rwhjbtalRt5l9f24w",
  authDomain: "deekshan-cement-works.firebaseapp.com",
  projectId: "deekshan-cement-works",
  storageBucket: "deekshan-cement-works.firebasestorage.app",
  messagingSenderId: "823177905751",
  appId: "1:823177905751:web:97df9450534a68a128c512",
  measurementId: "G-XTGE1HVNPC",
};

const STORE_CACHE = {
  config: "dcw_cache_config_v2",
  products: "dcw_cache_products_v2",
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
  const s = String(str || "").trim().toLowerCase();
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `h_${(h >>> 0).toString(16)}`;
}

// UI-routing hash only; real security is enforced on Google servers by firestore.rules
const ADMIN_EMAIL_HASH = simpleHash("ajaisankar362" + "@" + "gmail.com");

function isAdminEmail(email) {
  return simpleHash(email) === ADMIN_EMAIL_HASH;
}

function readCache(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeCache(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore cache errors
  }
}

let fbApp = null;
let fbAuth = null;
let fbDb = null;

function ensureFirebase() {
  if (fbApp && fbAuth && fbDb) return true;
  if (typeof firebase === "undefined") return false;
  fbApp = firebase.apps.length ? firebase.app() : firebase.initializeApp(FIREBASE_CONFIG);
  fbAuth = firebase.auth();
  fbDb = firebase.firestore();
  return true;
}

function friendlyAuthError(err) {
  const code = err?.code || "";
  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
    return "Invalid email or password.";
  }
  if (code === "auth/email-already-in-use") {
    return "An account with this email already exists.";
  }
  if (code === "auth/weak-password") {
    return "Password must be at least 6 characters.";
  }
  if (code === "auth/invalid-email") {
    return "Please enter a valid email address.";
  }
  return err?.message || "Authentication failed. Please try again.";
}

const DCWStore = {
  init() {
    return ensureFirebase();
  },

  /* Config */
  getCachedConfig() {
    return { ...DEFAULT_CONFIG, ...readCache(STORE_CACHE.config, {}) };
  },
  async fetchConfig() {
    if (!ensureFirebase()) return this.getCachedConfig();
    try {
      const snap = await fbDb.collection("config").doc("business").get();
      const merged = snap.exists ? { ...DEFAULT_CONFIG, ...snap.data() } : { ...DEFAULT_CONFIG };
      writeCache(STORE_CACHE.config, merged);
      return merged;
    } catch {
      return this.getCachedConfig();
    }
  },
  async saveConfig(next) {
    const merged = { ...this.getCachedConfig(), ...next };
    writeCache(STORE_CACHE.config, merged);
    if (!ensureFirebase()) throw new Error("Firebase not initialized");
    await fbDb.collection("config").doc("business").set(merged, { merge: true });
    return merged;
  },

  /* Products */
  getCachedProducts() {
    const cached = readCache(STORE_CACHE.products, null);
    if (Array.isArray(cached) && cached.length > 0) return cached;
    return DEFAULT_PRODUCTS.map((p) => ({ ...p }));
  },
  async fetchProducts() {
    if (!ensureFirebase()) return this.getCachedProducts();
    try {
      const snap = await fbDb.collection("products").get();
      if (snap.empty) {
        return DEFAULT_PRODUCTS.map((p) => ({ ...p }));
      }
      const list = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      list.sort((a, b) => String(a.code || "").localeCompare(String(b.code || ""), undefined, { numeric: true }));
      writeCache(STORE_CACHE.products, list);
      return list;
    } catch {
      return this.getCachedProducts();
    }
  },
  async saveProduct(product) {
    if (!ensureFirebase()) throw new Error("Firebase not initialized");
    const docData = {
      code: String(product.code || "DCW").trim(),
      category: String(product.category || "boundary"),
      categoryLabel: String(product.categoryLabel || CATEGORY_LABELS[product.category] || "Boundary & Posts"),
      name: String(product.name || "").trim(),
      tamil: String(product.tamil || "").trim(),
      unit: String(product.unit || "").trim(),
      price: String(product.price || "").trim(),
      description: String(product.description || "").trim(),
      art: String(product.art || ""),
      updatedAt: new Date().toISOString(),
    };
    await fbDb.collection("products").doc(product.id).set(docData, { merge: true });
    return { id: product.id, ...docData };
  },
  async deleteProduct(productId) {
    if (!ensureFirebase()) throw new Error("Firebase not initialized");
    await fbDb.collection("products").doc(productId).delete();
  },
  async seedDefaultProducts() {
    if (!ensureFirebase()) throw new Error("Firebase not initialized");
    const batch = fbDb.batch();
    DEFAULT_PRODUCTS.forEach((p) => {
      const ref = fbDb.collection("products").doc(p.id);
      batch.set(ref, { ...p, updatedAt: new Date().toISOString() }, { merge: true });
    });
    await batch.commit();
    writeCache(STORE_CACHE.products, DEFAULT_PRODUCTS);
    return DEFAULT_PRODUCTS.map((p) => ({ ...p }));
  },

  /* Auth */
  onAuthChange(cb) {
    if (!ensureFirebase()) {
      cb(null);
      return;
    }
    fbAuth.onAuthStateChanged(async (user) => {
      if (!user) {
        cb(null);
        return;
      }
      const role = isAdminEmail(user.email) ? "admin" : "user";
      let profile = { name: user.displayName || user.email.split("@")[0], phone: "" };
      if (role === "user") {
        try {
          const doc = await fbDb.collection("users").doc(user.uid).get();
          if (doc.exists) {
            profile = { ...profile, ...doc.data() };
          }
        } catch {
          // ignore profile read error
        }
      }
      cb({
        role,
        id: user.uid,
        uid: user.uid,
        email: user.email,
        name: role === "admin" ? "Admin" : profile.name,
        phone: profile.phone || "",
      });
    });
  },
  async login(email, password) {
    if (!ensureFirebase()) return { ok: false, error: "Firebase failed to load." };
    try {
      const cred = await fbAuth.signInWithEmailAndPassword(email.trim(), password);
      const role = isAdminEmail(cred.user.email) ? "admin" : "user";
      return {
        ok: true,
        role,
        session: {
          role,
          id: cred.user.uid,
          uid: cred.user.uid,
          email: cred.user.email,
          name: role === "admin" ? "Admin" : cred.user.displayName || cred.user.email.split("@")[0],
        },
      };
    } catch (err) {
      return { ok: false, error: friendlyAuthError(err) };
    }
  },
  async registerUser({ name, email, phone, password }) {
    if (!ensureFirebase()) return { ok: false, error: "Firebase failed to load." };
    try {
      const cred = await fbAuth.createUserWithEmailAndPassword(email.trim(), password);
      await cred.user.updateProfile({ displayName: name.trim() });
      const userDoc = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        createdAt: new Date().toISOString(),
      };
      await fbDb.collection("users").doc(cred.user.uid).set(userDoc);
      return {
        ok: true,
        session: { role: "user", id: cred.user.uid, uid: cred.user.uid, ...userDoc },
      };
    } catch (err) {
      return { ok: false, error: friendlyAuthError(err) };
    }
  },
  async logout() {
    if (!ensureFirebase()) return;
    await fbAuth.signOut();
  },

  /* Users (Admin) */
  async fetchUsers() {
    if (!ensureFirebase()) return [];
    try {
      const snap = await fbDb.collection("users").get();
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
      return list;
    } catch {
      return [];
    }
  },

  /* Quotations */
  async addQuotation(payload) {
    if (!ensureFirebase()) throw new Error("Firebase not initialized");
    const id = `QT-${String(Date.now()).slice(-6)}`;
    const record = {
      id,
      userId: fbAuth.currentUser ? fbAuth.currentUser.uid : null,
      name: String(payload.name || "").trim(),
      email: String(payload.email || "").trim().toLowerCase(),
      phone: String(payload.phone || "").trim(),
      location: String(payload.location || "").trim(),
      notes: String(payload.notes || "").trim(),
      items: Array.isArray(payload.items) ? payload.items : [],
      status: "New",
      quotedTotal: "",
      adminReply: "",
      createdAt: new Date().toISOString(),
    };
    await fbDb.collection("quotations").doc(id).set(record);
    return record;
  },
  async fetchAllQuotations() {
    if (!ensureFirebase()) return [];
    try {
      const snap = await fbDb.collection("quotations").get();
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
      return list;
    } catch {
      return [];
    }
  },
  async fetchUserQuotations(email) {
    if (!ensureFirebase()) return [];
    try {
      const normalized = String(email || "").trim().toLowerCase();
      const snap = await fbDb.collection("quotations").where("email", "==", normalized).get();
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
      return list;
    } catch {
      return [];
    }
  },
  async updateQuotation(id, patch) {
    if (!ensureFirebase()) throw new Error("Firebase not initialized");
    await fbDb.collection("quotations").doc(id).set(patch, { merge: true });
    const snap = await fbDb.collection("quotations").doc(id).get();
    return snap.exists ? { id: snap.id, ...snap.data() } : null;
  },
  async deleteQuotation(id) {
    if (!ensureFirebase()) throw new Error("Firebase not initialized");
    await fbDb.collection("quotations").doc(id).delete();
  },
};

/**
 * Firestore Image Store with instant IndexedDB local cache (stale-while-revalidate).
 * Cached photos display immediately on refresh while Firestore syncs updates in the background.
 */
const IMG_CACHE_DB = "dcw_img_cache_v1";
const IMG_CACHE_STORE = "images";

function openImgCacheDB() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = indexedDB.open(IMG_CACHE_DB, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IMG_CACHE_STORE)) {
        db.createObjectStore(IMG_CACHE_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function cachePutImage(key, dataUrl) {
  try {
    const db = await openImgCacheDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(IMG_CACHE_STORE, "readwrite");
      tx.objectStore(IMG_CACHE_STORE).put(dataUrl, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore cache errors
  }
}

async function cacheDeleteImage(key) {
  try {
    const db = await openImgCacheDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(IMG_CACHE_STORE, "readwrite");
      tx.objectStore(IMG_CACHE_STORE).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore cache errors
  }
}

async function cacheReplaceAllImages(map) {
  try {
    const db = await openImgCacheDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(IMG_CACHE_STORE, "readwrite");
      const store = tx.objectStore(IMG_CACHE_STORE);
      store.clear();
      Object.entries(map).forEach(([k, v]) => {
        if (v) store.put(v, k);
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore cache errors
  }
}

const DCWImageStore = {
  async getCachedAll() {
    const result = {};
    try {
      const db = await openImgCacheDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(IMG_CACHE_STORE, "readonly");
        const req = tx.objectStore(IMG_CACHE_STORE).openCursor();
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
    } catch {
      // ignore cache errors
    }
    return result;
  },
  async save(key, dataUrl) {
    if (!ensureFirebase()) return false;
    await fbDb.collection("images").doc(key).set({
      dataUrl,
      updatedAt: new Date().toISOString(),
    });
    await cachePutImage(key, dataUrl);
    return true;
  },
  async getAll() {
    const result = {};
    if (!ensureFirebase()) return result;
    try {
      const snap = await fbDb.collection("images").get();
      snap.forEach((doc) => {
        const d = doc.data();
        if (d && d.dataUrl) result[doc.id] = d.dataUrl;
      });
      await cacheReplaceAllImages(result);
    } catch {
      return this.getCachedAll();
    }
    return result;
  },
  async remove(key) {
    if (!ensureFirebase()) return;
    await fbDb.collection("images").doc(key).delete();
    await cacheDeleteImage(key);
  },
  compressFile(file, maxWidth = 720, quality = 0.72) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read file."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid image file."));
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxWidth) {
            const scale = maxWidth / w;
            w = Math.round(w * scale);
            h = Math.round(h * scale);
          }
          let q = quality;
          let dataUrl = "";
          const canvas = document.createElement("canvas");
          // Ensure final base64 string stays comfortably under Firestore 900KB limit
          for (let attempt = 0; attempt < 5; attempt += 1) {
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            dataUrl = canvas.toDataURL("image/jpeg", q);
            if (dataUrl.length <= 750000) break;
            w = Math.round(w * 0.8);
            h = Math.round(h * 0.8);
            q = Math.max(0.45, q - 0.1);
          }
          resolve(dataUrl);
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
