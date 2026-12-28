/**
 * Deekshan Cement Works — Storefront, Firebase Auth, User Portal & Admin Dashboard
 */

const HERO_IMAGE_KEY = "hero_banner";

const state = {
  config: DCWStore.getCachedConfig(),
  products: DCWStore.getCachedProducts(),
  images: {},
  session: null,
  selectedIds: new Set(),
  currentFilter: "all",
  pendingFormImage: null,
  pendingRemoveImage: false,
};

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDate(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

function applyBusinessConfig() {
  document.title = `${state.config.businessName} — Precast Posts, Bricks, AAC Blocks, Sand & Jalli`;

  document.querySelectorAll("[data-bind]").forEach((el) => {
    const key = el.getAttribute("data-bind");
    if (key && state.config[key] !== undefined) {
      el.textContent = state.config[key];
    }
  });

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const cleanPhone = (state.config.phoneDisplay || "").replace(/[^\d+]/g, "");
  document.querySelectorAll(".js-phone-link").forEach((link) => {
    link.setAttribute("href", /\d{7,}/.test(cleanPhone) ? `tel:${cleanPhone}` : "#enquiry");
  });

  document.querySelectorAll(".js-email-link").forEach((link) => {
    link.setAttribute("href", state.config.businessEmail ? `mailto:${state.config.businessEmail}` : "#enquiry");
  });

  const generalMsg = `Hello ${state.config.businessName}, I would like to enquire about prices and delivery.`;
  document.querySelectorAll(".js-wa-general").forEach((link) => {
    const url = buildWhatsAppUrl(generalMsg);
    if (url) {
      link.setAttribute("href", url);
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
    } else {
      link.setAttribute("href", "#enquiry");
      link.removeAttribute("target");
      link.removeAttribute("rel");
    }
  });
}

function buildWhatsAppUrl(message) {
  const num = (state.config.whatsappNumber || "").replace(/\D/g, "");
  return num ? `https://wa.me/${num}?text=${encodeURIComponent(message)}` : "";
}

function buildMailtoUrl(to, subject, body) {
  return `mailto:${encodeURIComponent(to || "")}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function renderHeroImage() {
  const imgEl = document.getElementById("hero-custom-img");
  const svgEl = document.getElementById("hero-default-svg");
  const adminPreview = document.getElementById("hero-admin-preview");
  const heroData = state.images[HERO_IMAGE_KEY];

  if (imgEl && svgEl) {
    if (heroData) {
      imgEl.src = heroData;
      imgEl.alt = `${state.config.businessName} — Yard & Materials`;
      imgEl.hidden = false;
      imgEl.style.display = "block";
      svgEl.setAttribute("hidden", "");
      svgEl.style.display = "none";
    } else {
      imgEl.removeAttribute("src");
      imgEl.hidden = true;
      imgEl.style.display = "none";
      svgEl.removeAttribute("hidden");
      svgEl.style.display = "block";
    }
  }

  if (adminPreview) {
    if (heroData) {
      adminPreview.innerHTML = `<img src="${heroData}" alt="Hero preview" />`;
    } else {
      adminPreview.innerHTML = `<span>Using default architectural diagram</span>`;
    }
  }
}

function getProductVisualHTML(item, className = "product-photo") {
  const photo = state.images[item.id];
  if (photo) {
    return `<img class="${className}" src="${photo}" alt="${escapeHtml(item.name)}" />`;
  }
  return item.art || `<svg viewBox="0 0 110 86" fill="none" aria-hidden="true"><rect x="18" y="18" width="74" height="50" fill="#e6e1d7" stroke="#1b1c1e" stroke-width="2"/><text x="55" y="47" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#5c5f66">NO PHOTO</text></svg>`;
}

function updateCatalogCounts() {
  const count = state.products.length;
  const padded = String(count).padStart(2, "0");
  const heroCount = document.getElementById("hero-product-count");
  const heroRange = document.getElementById("hero-range-label");
  const kicker = document.getElementById("catalog-kicker");
  if (heroCount) heroCount.textContent = `${count} Core Lines`;
  if (heroRange) heroRange.textContent = `01 — ${padded}`;
  if (kicker) kicker.textContent = `CATALOG · ${padded} ITEMS`;
}

function renderProducts(filter = state.currentFilter) {
  state.currentFilter = filter;
  const grid = document.getElementById("product-grid");
  if (!grid) return;

  const list = filter === "all" ? state.products : state.products.filter((p) => p.category === filter);

  if (list.length === 0) {
    grid.innerHTML = `<p class="muted-text">No products in this category yet.</p>`;
    return;
  }

  grid.innerHTML = list
    .map((item) => {
      const hasPhoto = Boolean(state.images[item.id]);
      const isSelected = state.selectedIds.has(item.id);
      return `
        <article class="product-card" data-category="${escapeHtml(item.category)}">
          <div class="product-art ${hasPhoto ? "has-photo" : ""}">
            ${getProductVisualHTML(item)}
            <span class="product-code">${escapeHtml(item.code)}</span>
          </div>
          <div class="product-body">
            <span class="product-cat">${escapeHtml(item.categoryLabel || CATEGORY_LABELS[item.category] || item.category)}</span>
            <h3 class="product-name">${escapeHtml(item.name)}</h3>
            <p class="product-tamil" lang="ta">${escapeHtml(item.tamil || "")}</p>
            ${item.price ? `<span class="product-price-tag">${escapeHtml(item.price)}</span>` : ""}
            <p class="product-desc">${escapeHtml(item.description || "")}</p>
            <div class="product-meta">
              <span class="product-unit">${escapeHtml(item.unit || "")}</span>
              <div class="product-actions">
                <button type="button" class="btn-card-add ${isSelected ? "is-selected" : ""}" data-toggle-id="${escapeHtml(item.id)}">
                  ${isSelected ? "Added" : "+ List"}
                </button>
                <a href="#enquiry" class="btn-card-enquire" data-enquire-id="${escapeHtml(item.id)}">
                  Enquire
                </a>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderChecklist() {
  const container = document.getElementById("item-checklist");
  if (!container) return;
  container.innerHTML = state.products
    .map((item) => {
      const checked = state.selectedIds.has(item.id);
      return `
        <label class="check-pill ${checked ? "is-checked" : ""}">
          <input type="checkbox" value="${escapeHtml(item.id)}" ${checked ? "checked" : ""} />
          <span>${escapeHtml(item.name)}</span>
        </label>
      `;
    })
    .join("");
}

function syncSelectionUI() {
  renderChecklist();
  renderProducts(state.currentFilter);
}

function updateAuthUI() {
  const s = state.session;

  const loginBtn = document.getElementById("auth-open-btn");
  const sessionControls = document.getElementById("session-controls");
  const portalBtn = document.getElementById("portal-open-btn");
  const adminBtn = document.getElementById("admin-open-btn");

  const mobileAuthBtn = document.getElementById("mobile-auth-btn");
  const mobileAdminBtn = document.getElementById("mobile-admin-btn");
  const mobilePortalBtn = document.getElementById("mobile-portal-btn");
  const mobileLogoutBtn = document.getElementById("mobile-logout-btn");

  if (!s) {
    if (loginBtn) loginBtn.hidden = false;
    if (sessionControls) sessionControls.hidden = true;
    if (mobileAuthBtn) mobileAuthBtn.hidden = false;
    if (mobileAdminBtn) mobileAdminBtn.hidden = true;
    if (mobilePortalBtn) mobilePortalBtn.hidden = true;
    if (mobileLogoutBtn) mobileLogoutBtn.hidden = true;
    closeAdminDashboard();
    return;
  }

  if (loginBtn) loginBtn.hidden = true;
  if (sessionControls) sessionControls.hidden = false;
  if (mobileAuthBtn) mobileAuthBtn.hidden = true;
  if (mobileLogoutBtn) mobileLogoutBtn.hidden = false;

  if (s.role === "admin") {
    if (portalBtn) portalBtn.hidden = true;
    if (adminBtn) adminBtn.hidden = false;
    if (mobileAdminBtn) mobileAdminBtn.hidden = false;
    if (mobilePortalBtn) mobilePortalBtn.hidden = true;
    const pill = document.getElementById("admin-email-pill");
    if (pill) pill.textContent = s.email;
  } else {
    if (portalBtn) portalBtn.hidden = false;
    if (adminBtn) adminBtn.hidden = true;
    if (mobileAdminBtn) mobileAdminBtn.hidden = true;
    if (mobilePortalBtn) mobilePortalBtn.hidden = false;

    const qName = document.getElementById("q-name");
    const qEmail = document.getElementById("q-email");
    const qPhone = document.getElementById("q-phone");
    if (qName && !qName.value) qName.value = s.name || "";
    if (qEmail && !qEmail.value) qEmail.value = s.email || "";
    if (qPhone && !qPhone.value) qPhone.value = s.phone || "";
  }
}

/* Modals */
function openAuthModal(defaultTab = "user-login") {
  const modal = document.getElementById("auth-modal");
  if (!modal) return;
  modal.hidden = false;
  switchAuthTab(defaultTab);
}

function closeAuthModal() {
  const modal = document.getElementById("auth-modal");
  if (modal) modal.hidden = true;
}

function switchAuthTab(tabName) {
  document.querySelectorAll(".auth-tab").forEach((t) => {
    t.classList.toggle("is-active", t.getAttribute("data-auth-tab") === tabName);
  });
  document.querySelectorAll("[data-auth-panel]").forEach((panel) => {
    panel.hidden = panel.getAttribute("data-auth-panel") !== tabName;
  });
}

async function openPortalModal() {
  const modal = document.getElementById("portal-modal");
  if (!modal || !state.session || state.session.role !== "user") return;
  const info = document.getElementById("portal-user-info");
  if (info) info.textContent = `${state.session.name} · ${state.session.email}`;

  const container = document.getElementById("portal-quotes-list");
  if (container) container.innerHTML = `<p class="muted-text">Loading your quotations...</p>`;
  modal.hidden = false;

  const quotes = await DCWStore.fetchUserQuotations(state.session.email);
  if (!container) return;

  if (quotes.length === 0) {
    container.innerHTML = `<p class="muted-text">No quotations submitted yet. Use the Quick Quotation Request form to send one.</p>`;
  } else {
    container.innerHTML = quotes
      .map(
        (q) => `
          <article class="quote-card">
            <div class="quote-card-head">
              <strong class="mono">${escapeHtml(q.id)} · ${formatDate(q.createdAt)}</strong>
              <span class="status-badge ${q.status === "Sent" ? "is-sent" : ""}">${escapeHtml(q.status)}</span>
            </div>
            <p class="quote-items-text"><strong>Materials:</strong> ${escapeHtml((q.items || []).join(", ") || "General enquiry")}</p>
            ${q.location ? `<p class="quote-items-text"><strong>Site:</strong> ${escapeHtml(q.location)}</p>` : ""}
            ${q.notes ? `<p class="quote-items-text"><strong>Notes:</strong> ${escapeHtml(q.notes)}</p>` : ""}
            ${q.quotedTotal ? `<p class="quote-items-text"><strong>Quoted Total:</strong> ${escapeHtml(q.quotedTotal)}</p>` : ""}
            ${q.adminReply ? `<p class="quote-items-text"><strong>Yard Reply:</strong> ${escapeHtml(q.adminReply)}</p>` : ""}
          </article>
        `
      )
      .join("");
  }
}

function closePortalModal() {
  const modal = document.getElementById("portal-modal");
  if (modal) modal.hidden = true;
}

/* Admin Dashboard */
async function openAdminDashboard() {
  if (!state.session || state.session.role !== "admin") {
    openAuthModal("user-login");
    return;
  }
  document.body.classList.add("is-admin-view");
  const ws = document.getElementById("admin-workspace");
  if (ws) ws.hidden = false;
  switchAdminTab("overview");
  window.scrollTo({ top: 0, behavior: "instant" });
  await refreshAdminData();
}

function closeAdminDashboard() {
  document.body.classList.remove("is-admin-view");
  const ws = document.getElementById("admin-workspace");
  if (ws) ws.hidden = true;
}

function switchAdminTab(tab) {
  const titles = {
    overview: ["DASHBOARD", "Overview"],
    products: ["CATALOG", "Products & Images"],
    quotations: ["EMAIL QUOTES", "Quotations"],
    customers: ["USERS", "Registered Customers"],
    settings: ["CONFIGURATION", "Business & Email Settings"],
  };
  document.querySelectorAll(".admin-nav-btn").forEach((b) => {
    b.classList.toggle("is-active", b.getAttribute("data-admin-tab") === tab);
  });
  document.querySelectorAll("[data-tab-panel]").forEach((p) => {
    p.hidden = p.getAttribute("data-tab-panel") !== tab;
  });
  const [kicker, title] = titles[tab] || ["DASHBOARD", "Overview"];
  const kEl = document.getElementById("admin-panel-kicker");
  const tEl = document.getElementById("admin-panel-title");
  if (kEl) kEl.textContent = kicker;
  if (tEl) tEl.textContent = title;
}

async function refreshAdminData() {
  const [products, images, quotes, users, cfg] = await Promise.all([
    DCWStore.fetchProducts(),
    DCWImageStore.getAll(),
    DCWStore.fetchAllQuotations(),
    DCWStore.fetchUsers(),
    DCWStore.fetchConfig(),
  ]);

  state.products = products;
  state.images = images;
  state.config = cfg;

  const imgCount = state.products.filter((p) => Boolean(state.images[p.id])).length;
  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = String(val);
  };
  setText("kpi-products", state.products.length);
  setText("kpi-images", `${imgCount}/${state.products.length}`);
  setText("kpi-quotes", quotes.length);
  setText("kpi-users", users.length);
  setText("admin-products-count", state.products.length);
  setText("admin-quotes-count", `${quotes.length} requests`);

  renderHeroImage();
  renderAdminProductList();
  renderAdminQuotesList(quotes);
  renderAdminUsersTable(users);
  populateSettingsForms();
}

function renderAdminProductList() {
  const container = document.getElementById("admin-product-list");
  if (!container) return;

  container.innerHTML = state.products
    .map((item) => {
      const hasPhoto = Boolean(state.images[item.id]);
      return `
        <div class="admin-product-row">
          <div class="admin-thumb">${getProductVisualHTML(item, "")}</div>
          <div class="admin-row-info">
            <strong>${escapeHtml(item.name)} <span class="mono" style="font-size:0.75rem;color:#5c5f66;">(${escapeHtml(item.code)})</span></strong>
            <small>${escapeHtml(item.tamil || "")} · ${hasPhoto ? "Photo added" : "SVG illustration"}</small>
          </div>
          <div class="admin-row-actions">
            <label class="btn btn-outline btn-sm quick-upload-label">
              Photo
              <input type="file" accept="image/*" hidden data-quick-photo-id="${escapeHtml(item.id)}" />
            </label>
            <button type="button" class="btn btn-outline btn-sm" data-edit-product="${escapeHtml(item.id)}">Edit</button>
            <button type="button" class="btn btn-ghost btn-sm" data-delete-product="${escapeHtml(item.id)}">Delete</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function resetProductForm() {
  const form = document.getElementById("admin-product-form");
  if (form) form.reset();
  document.getElementById("p-id").value = "";
  const heading = document.getElementById("product-form-heading");
  if (heading) heading.textContent = "Add New Product";
  const nextNum = String(state.products.length + 1).padStart(2, "0");
  document.getElementById("p-code").value = `DCW-${nextNum}`;
  state.pendingFormImage = null;
  state.pendingRemoveImage = false;
  updateProductImagePreview(null);
}

function updateProductImagePreview(dataUrl) {
  const preview = document.getElementById("p-image-preview");
  if (!preview) return;
  if (dataUrl) {
    preview.innerHTML = `<img src="${dataUrl}" alt="Preview" />`;
  } else {
    preview.innerHTML = `<span>No photo uploaded</span>`;
  }
}

function loadProductIntoForm(productId) {
  const item = state.products.find((p) => p.id === productId);
  if (!item) return;
  document.getElementById("p-id").value = item.id;
  document.getElementById("p-code").value = item.code || "";
  document.getElementById("p-category").value = item.category || "boundary";
  document.getElementById("p-name").value = item.name || "";
  document.getElementById("p-tamil").value = item.tamil || "";
  document.getElementById("p-unit").value = item.unit || "";
  document.getElementById("p-price").value = item.price || "";
  document.getElementById("p-desc").value = item.description || "";
  const heading = document.getElementById("product-form-heading");
  if (heading) heading.textContent = `Edit: ${item.name}`;
  state.pendingFormImage = null;
  state.pendingRemoveImage = false;
  updateProductImagePreview(state.images[item.id] || null);
  document.getElementById("admin-product-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderAdminQuotesList(quotes) {
  const container = document.getElementById("admin-quotes-list");
  if (!container) return;

  if (quotes.length === 0) {
    container.innerHTML = `<p class="muted-text">No quotation requests yet. Requests submitted from the storefront appear here immediately.</p>`;
    return;
  }

  container.innerHTML = quotes
    .map(
      (q) => `
        <article class="quote-card" data-quote-id="${escapeHtml(q.id)}">
          <div class="quote-card-head">
            <div>
              <strong class="mono">${escapeHtml(q.id)}</strong> · ${escapeHtml(q.name || "Customer")}
              <div class="muted-text">${escapeHtml(q.email || "No email")} · ${escapeHtml(q.phone || "No phone")} · ${formatDate(q.createdAt)}</div>
            </div>
            <span class="status-badge ${q.status === "Sent" ? "is-sent" : ""}">${escapeHtml(q.status)}</span>
          </div>
          <p class="quote-items-text"><strong>Materials:</strong> ${escapeHtml((q.items || []).join(", ") || "General enquiry")}</p>
          ${q.location ? `<p class="quote-items-text"><strong>Site Location:</strong> ${escapeHtml(q.location)}</p>` : ""}
          ${q.notes ? `<p class="quote-items-text"><strong>Customer Notes:</strong> ${escapeHtml(q.notes)}</p>` : ""}
          <div class="quote-admin-controls">
            <label class="field">
              <span>Quoted Total / Rates</span>
              <input type="text" data-q-total="${escapeHtml(q.id)}" value="${escapeHtml(q.quotedTotal || "")}" placeholder="e.g. ₹24,500 incl. delivery" />
            </label>
            <label class="field">
              <span>Status</span>
              <select data-q-status="${escapeHtml(q.id)}">
                <option value="New" ${q.status === "New" ? "selected" : ""}>New</option>
                <option value="Reviewed" ${q.status === "Reviewed" ? "selected" : ""}>Reviewed</option>
                <option value="Sent" ${q.status === "Sent" ? "selected" : ""}>Sent</option>
                <option value="Completed" ${q.status === "Completed" ? "selected" : ""}>Completed</option>
              </select>
            </label>
            <label class="field full-span">
              <span>Quotation Reply / Delivery Note</span>
              <textarea rows="2" data-q-reply="${escapeHtml(q.id)}" placeholder="Rates valid for 7 days. Transport charges included...">${escapeHtml(q.adminReply || "")}</textarea>
            </label>
          </div>
          <div class="form-actions">
            <button type="button" class="btn btn-outline btn-sm" data-save-quote="${escapeHtml(q.id)}">Save</button>
            <button type="button" class="btn btn-accent btn-sm" data-email-quote="${escapeHtml(q.id)}">Send Email Quotation</button>
            <button type="button" class="btn btn-ghost btn-sm" data-delete-quote="${escapeHtml(q.id)}">Delete</button>
          </div>
        </article>
      `
    )
    .join("");
}

function renderAdminUsersTable(users) {
  const tbody = document.getElementById("admin-users-tbody");
  if (!tbody) return;
  if (users.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="muted-text">No registered users yet.</td></tr>`;
    return;
  }
  tbody.innerHTML = users
    .map(
      (u) => `
        <tr>
          <td>${escapeHtml(u.name)}</td>
          <td>${escapeHtml(u.email)}</td>
          <td>${escapeHtml(u.phone || "—")}</td>
          <td>${formatDate(u.createdAt)}</td>
        </tr>
      `
    )
    .join("");
}

function populateSettingsForms() {
  const cfg = state.config;
  const setVal = (id, v) => {
    const el = document.getElementById(id);
    if (el) el.value = v || "";
  };
  setVal("s-business-name", cfg.businessName);
  setVal("s-tamil-name", cfg.tamilName);
  setVal("s-phone", cfg.phoneDisplay);
  setVal("s-wa-num", cfg.whatsappNumber);
  setVal("s-wa-display", cfg.whatsappDisplay);
  setVal("s-email", cfg.businessEmail);
  setVal("s-short-loc", cfg.shortLocation);
  setVal("s-full-loc", cfg.fullLocation);
  setVal("s-hours", cfg.hours);
  setVal("s-formspree", cfg.formspreeEndpoint);
}

/* Enquiry Helpers */
function collectQuotePayload() {
  const name = (document.getElementById("q-name")?.value || "").trim();
  const email = (document.getElementById("q-email")?.value || "").trim();
  const phone = (document.getElementById("q-phone")?.value || "").trim();
  const location = (document.getElementById("q-location")?.value || "").trim();
  const notes = (document.getElementById("q-notes")?.value || "").trim();
  const chosen = state.products.filter((p) => state.selectedIds.has(p.id));
  const items = chosen.map((p) => `${p.name} (${p.tamil || p.code})`);
  return { name, email, phone, location, notes, items };
}

function composeEnquiryMessage(payload) {
  const lines = [`Hello ${state.config.businessName},`];
  lines.push("I would like a quotation and delivery details for:");
  if (payload.items.length > 0) {
    payload.items.forEach((item) => lines.push(`- ${item}`));
  } else {
    lines.push("- (General material enquiry)");
  }
  if (payload.name) lines.push(`Name: ${payload.name}`);
  if (payload.email) lines.push(`Email: ${payload.email}`);
  if (payload.phone) lines.push(`Phone: ${payload.phone}`);
  if (payload.location) lines.push(`Site Location: ${payload.location}`);
  if (payload.notes) lines.push(`Notes: ${payload.notes}`);
  return lines.join("\n");
}

async function sendViaFormspreeIfConfigured(subject, data) {
  const endpoint = (state.config.formspreeEndpoint || "").trim();
  if (!endpoint) return { used: false };
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ _subject: subject, ...data }),
    });
    return { used: true, ok: res.ok };
  } catch {
    return { used: true, ok: false };
  }
}

function copyToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "absolute";
  area.style.left = "-9999px";
  document.body.appendChild(area);
  area.select();
  try {
    document.execCommand("copy");
  } catch {
    // ignore
  }
  document.body.removeChild(area);
}

function formatFirebaseError(err, fallback) {
  const code = err?.code || "";
  if (code === "permission-denied") {
    return "Permission denied — paste & publish firestore.rules in Firebase Console → Firestore Database → Rules.";
  }
  return err?.message ? `${fallback} (${code || err.message})` : fallback;
}

/* Events */
function setupEvents() {
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");
      renderProducts(btn.getAttribute("data-filter") || "all");
    });
  });

  document.getElementById("product-grid")?.addEventListener("click", (e) => {
    const toggleBtn = e.target.closest("[data-toggle-id]");
    if (toggleBtn) {
      const id = toggleBtn.getAttribute("data-toggle-id");
      if (!id) return;
      if (state.selectedIds.has(id)) state.selectedIds.delete(id);
      else state.selectedIds.add(id);
      syncSelectionUI();
      return;
    }
    const enquireLink = e.target.closest("[data-enquire-id]");
    if (enquireLink) {
      const id = enquireLink.getAttribute("data-enquire-id");
      if (id) {
        state.selectedIds.add(id);
        syncSelectionUI();
      }
    }
  });

  document.getElementById("item-checklist")?.addEventListener("change", (e) => {
    const input = e.target;
    if (!(input instanceof HTMLInputElement)) return;
    if (input.checked) state.selectedIds.add(input.value);
    else state.selectedIds.delete(input.value);
    syncSelectionUI();
  });

  const quoteForm = document.getElementById("quote-form");
  const statusEl = document.getElementById("form-status");
  quoteForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = collectQuotePayload();
    if (!payload.name || !payload.email) {
      if (statusEl) statusEl.textContent = "Please enter your name and email address.";
      return;
    }
    if (statusEl) statusEl.textContent = "Sending quotation request...";
    try {
      const savedQuote = await DCWStore.addQuotation(payload);
      const subject = `Quotation Request ${savedQuote.id} — ${state.config.businessName}`;
      const body = composeEnquiryMessage(payload);
      const fsResult = await sendViaFormspreeIfConfigured(subject, { quoteId: savedQuote.id, ...payload, message: body });
      if (fsResult.used && fsResult.ok) {
        if (statusEl) statusEl.textContent = `Quotation ${savedQuote.id} saved & emailed automatically!`;
        return;
      }
      if (statusEl) statusEl.textContent = `Quotation ${savedQuote.id} saved! Opening your email app...`;
      window.location.href = buildMailtoUrl(state.config.businessEmail, subject, body);
    } catch {
      if (statusEl) statusEl.textContent = "Could not save quotation online. Check Firestore rules / connection.";
    }
  });

  document.getElementById("send-wa-btn")?.addEventListener("click", async () => {
    const payload = collectQuotePayload();
    let savedQuote = null;
    if (payload.name && payload.email) {
      try {
        savedQuote = await DCWStore.addQuotation(payload);
      } catch {
        // still allow WhatsApp send
      }
    }
    const msg = composeEnquiryMessage(payload);
    const waUrl = buildWhatsAppUrl(msg);
    if (waUrl) {
      window.open(waUrl, "_blank", "noopener,noreferrer");
      if (statusEl) statusEl.textContent = savedQuote ? `Saved ${savedQuote.id} and opened WhatsApp.` : "Opening WhatsApp...";
    } else {
      copyToClipboard(msg);
      if (statusEl) statusEl.textContent = "Message copied! Add your WhatsApp number in Dashboard → Settings.";
    }
  });

  document.getElementById("copy-msg-btn")?.addEventListener("click", () => {
    copyToClipboard(composeEnquiryMessage(collectQuotePayload()));
    if (statusEl) statusEl.textContent = "Enquiry message copied to clipboard.";
  });

  // Mobile menu
  const menuBtn = document.querySelector(".menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  menuBtn?.addEventListener("click", () => {
    const isOpen = menuBtn.getAttribute("aria-expanded") === "true";
    menuBtn.setAttribute("aria-expanded", String(!isOpen));
    if (mobileNav) mobileNav.hidden = isOpen;
  });
  mobileNav?.querySelectorAll("a, button").forEach((el) => {
    el.addEventListener("click", () => {
      menuBtn?.setAttribute("aria-expanded", "false");
      if (mobileNav) mobileNav.hidden = true;
    });
  });

  // Modals & header auth triggers
  document.getElementById("auth-open-btn")?.addEventListener("click", () => openAuthModal("user-login"));
  document.getElementById("mobile-auth-btn")?.addEventListener("click", () => openAuthModal("user-login"));
  document.getElementById("auth-close-btn")?.addEventListener("click", closeAuthModal);
  document.getElementById("auth-modal")?.addEventListener("click", (e) => {
    if (e.target === e.currentTarget) closeAuthModal();
  });

  document.getElementById("portal-open-btn")?.addEventListener("click", openPortalModal);
  document.getElementById("mobile-portal-btn")?.addEventListener("click", openPortalModal);
  document.getElementById("portal-close-btn")?.addEventListener("click", closePortalModal);
  document.getElementById("portal-modal")?.addEventListener("click", (e) => {
    if (e.target === e.currentTarget) closePortalModal();
  });

  document.getElementById("admin-open-btn")?.addEventListener("click", openAdminDashboard);
  document.getElementById("mobile-admin-btn")?.addEventListener("click", openAdminDashboard);
  document.getElementById("admin-back-store-btn")?.addEventListener("click", () => {
    closeAdminDashboard();
    applyBusinessConfig();
    renderHeroImage();
    updateCatalogCounts();
    renderProducts(state.currentFilter);
    renderChecklist();
  });

  const handleLogout = async () => {
    await DCWStore.logout();
    state.session = null;
    updateAuthUI();
    closePortalModal();
    closeAdminDashboard();
  };
  document.getElementById("logout-btn")?.addEventListener("click", handleLogout);
  document.getElementById("mobile-logout-btn")?.addEventListener("click", handleLogout);
  document.getElementById("admin-logout-btn")?.addEventListener("click", handleLogout);

  document.querySelectorAll(".auth-tab").forEach((tab) => {
    tab.addEventListener("click", () => switchAuthTab(tab.getAttribute("data-auth-tab")));
  });

  // Unified Firebase Login (works identically for Admin and Customers)
  document.getElementById("user-login-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("ul-email").value.trim();
    const password = document.getElementById("ul-password").value;
    const st = document.getElementById("ul-status");
    if (st) st.textContent = "Signing in...";

    const res = await DCWStore.login(email, password);
    if (!res.ok) {
      if (st) st.textContent = res.error;
      return;
    }
    if (st) st.textContent = "";
    state.session = res.session;
    closeAuthModal();
    updateAuthUI();
    if (res.role === "admin") {
      openAdminDashboard();
    } else {
      openPortalModal();
    }
  });

  // User Register
  document.getElementById("user-register-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const st = document.getElementById("ur-status");
    if (st) st.textContent = "Creating account...";
    const res = await DCWStore.registerUser({
      name: document.getElementById("ur-name").value,
      email: document.getElementById("ur-email").value,
      phone: document.getElementById("ur-phone").value,
      password: document.getElementById("ur-password").value,
    });
    if (!res.ok) {
      if (st) st.textContent = res.error;
      return;
    }
    if (st) st.textContent = "";
    state.session = res.session;
    closeAuthModal();
    updateAuthUI();
    openPortalModal();
  });

  // Admin nav
  document.querySelectorAll(".admin-nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchAdminTab(btn.getAttribute("data-admin-tab"));
      refreshAdminData();
    });
  });
  document.querySelectorAll("[data-jump-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchAdminTab(btn.getAttribute("data-jump-tab"));
      refreshAdminData();
    });
  });

  // Hero image upload / reset
  document.getElementById("hero-image-input")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const status = document.getElementById("hero-admin-status");
    if (status) status.textContent = "Uploading hero photo to cloud...";
    try {
      const dataUrl = await DCWImageStore.compressFile(file, 1080, 0.74);
      await DCWImageStore.save(HERO_IMAGE_KEY, dataUrl);
      state.images[HERO_IMAGE_KEY] = dataUrl;
      renderHeroImage();
      if (status) status.textContent = "Hero photo saved live for all visitors!";
    } catch (err) {
      if (status) status.textContent = formatFirebaseError(err, "Upload failed.");
    }
    e.target.value = "";
  });

  document.getElementById("hero-image-remove-btn")?.addEventListener("click", async () => {
    const status = document.getElementById("hero-admin-status");
    try {
      await DCWImageStore.remove(HERO_IMAGE_KEY);
      delete state.images[HERO_IMAGE_KEY];
      renderHeroImage();
      if (status) status.textContent = "Reverted to default architectural diagram.";
    } catch (err) {
      if (status) status.textContent = formatFirebaseError(err, "Could not remove hero photo.");
    }
  });

  // Product form image upload
  document.getElementById("p-image-input")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await DCWImageStore.compressFile(file, 720, 0.72);
      state.pendingFormImage = dataUrl;
      state.pendingRemoveImage = false;
      updateProductImagePreview(dataUrl);
    } catch {
      document.getElementById("product-admin-status").textContent = "Could not process that image file.";
    }
  });

  document.getElementById("p-image-remove-btn")?.addEventListener("click", () => {
    state.pendingFormImage = null;
    state.pendingRemoveImage = true;
    const input = document.getElementById("p-image-input");
    if (input) input.value = "";
    updateProductImagePreview(null);
  });

  document.getElementById("product-reset-form-btn")?.addEventListener("click", resetProductForm);

  // Save product to Firestore
  document.getElementById("admin-product-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = document.getElementById("product-admin-status");
    const existingId = document.getElementById("p-id").value.trim();
    const category = document.getElementById("p-category").value;
    const name = document.getElementById("p-name").value.trim();
    if (!name) return;

    const id = existingId || `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;
    const existing = state.products.find((p) => p.id === existingId);

    const updatedProduct = {
      id,
      code: document.getElementById("p-code").value.trim() || "DCW",
      category,
      categoryLabel: CATEGORY_LABELS[category] || category,
      name,
      tamil: document.getElementById("p-tamil").value.trim(),
      unit: document.getElementById("p-unit").value.trim(),
      price: document.getElementById("p-price").value.trim(),
      description: document.getElementById("p-desc").value.trim(),
      art: existing?.art || "",
    };

    if (status) status.textContent = "Saving to cloud...";
    try {
      await DCWStore.saveProduct(updatedProduct);
      if (state.pendingFormImage) {
        await DCWImageStore.save(id, state.pendingFormImage);
        state.images[id] = state.pendingFormImage;
      } else if (state.pendingRemoveImage) {
        await DCWImageStore.remove(id);
        delete state.images[id];
      }
      state.pendingFormImage = null;
      state.pendingRemoveImage = false;
      await refreshAdminData();
      updateCatalogCounts();
      renderProducts(state.currentFilter);
      renderChecklist();
      resetProductForm();
      if (status) status.textContent = `Saved "${name}" live to Firestore!`;
    } catch (err) {
      if (status) status.textContent = formatFirebaseError(err, "Save failed.");
    }
  });

  // Quick photo upload / edit / delete
  const productListEl = document.getElementById("admin-product-list");
  productListEl?.addEventListener("change", async (e) => {
    const input = e.target;
    if (!(input instanceof HTMLInputElement)) return;
    const pid = input.getAttribute("data-quick-photo-id");
    const file = input.files?.[0];
    if (!pid || !file) return;
    const status = document.getElementById("product-admin-status");
    if (status) status.textContent = "Uploading product photo...";
    try {
      const dataUrl = await DCWImageStore.compressFile(file, 720, 0.72);
      await DCWImageStore.save(pid, dataUrl);
      state.images[pid] = dataUrl;
      renderProducts(state.currentFilter);
      await refreshAdminData();
      if (status) status.textContent = "Product photo uploaded & live for everyone!";
    } catch (err) {
      if (status) status.textContent = formatFirebaseError(err, "Upload failed.");
    }
  });

  productListEl?.addEventListener("click", async (e) => {
    const editBtn = e.target.closest("[data-edit-product]");
    if (editBtn) {
      loadProductIntoForm(editBtn.getAttribute("data-edit-product"));
      return;
    }
    const delBtn = e.target.closest("[data-delete-product]");
    if (delBtn) {
      const pid = delBtn.getAttribute("data-delete-product");
      const target = state.products.find((p) => p.id === pid);
      if (!target || !window.confirm(`Delete "${target.name}"?`)) return;
      const status = document.getElementById("product-admin-status");
      try {
        await DCWStore.deleteProduct(pid);
        await DCWImageStore.remove(pid);
        delete state.images[pid];
        state.selectedIds.delete(pid);
        await refreshAdminData();
        updateCatalogCounts();
        renderProducts(state.currentFilter);
        renderChecklist();
        if (status) status.textContent = `Deleted "${target.name}".`;
      } catch (err) {
        if (status) status.textContent = formatFirebaseError(err, "Delete failed.");
      }
    }
  });

  document.getElementById("restore-defaults-btn")?.addEventListener("click", async () => {
    if (!window.confirm("Save/restore the default 9 products into Firestore?")) return;
    await DCWStore.seedDefaultProducts();
    await refreshAdminData();
    updateCatalogCounts();
    renderProducts(state.currentFilter);
    renderChecklist();
    resetProductForm();
  });

  // Admin quotations
  document.getElementById("admin-quotes-list")?.addEventListener("click", async (e) => {
    const saveBtn = e.target.closest("[data-save-quote]");
    const emailBtn = e.target.closest("[data-email-quote]");
    const delBtn = e.target.closest("[data-delete-quote]");

    if (delBtn) {
      const qid = delBtn.getAttribute("data-delete-quote");
      if (!window.confirm(`Delete quotation ${qid}?`)) return;
      await DCWStore.deleteQuotation(qid);
      await refreshAdminData();
      return;
    }

    const qid = saveBtn?.getAttribute("data-save-quote") || emailBtn?.getAttribute("data-email-quote");
    if (!qid) return;

    const total = document.querySelector(`[data-q-total="${qid}"]`)?.value.trim() || "";
    const status = document.querySelector(`[data-q-status="${qid}"]`)?.value || "Reviewed";
    const reply = document.querySelector(`[data-q-reply="${qid}"]`)?.value.trim() || "";

    const updated = await DCWStore.updateQuotation(qid, { quotedTotal: total, status, adminReply: reply });
    if (saveBtn) {
      await refreshAdminData();
      return;
    }
    if (emailBtn && updated) {
      await DCWStore.updateQuotation(qid, { status: "Sent" });
      const subject = `Quotation ${updated.id} from ${state.config.businessName}`;
      const bodyLines = [
        `Hello ${updated.name || "Customer"},`,
        "",
        `Thank you for contacting ${state.config.businessName}. Here is your quotation:`,
        `Quotation ID: ${updated.id}`,
        `Materials: ${(updated.items || []).join(", ") || "General enquiry"}`,
      ];
      if (updated.location) bodyLines.push(`Site Location: ${updated.location}`);
      if (total) bodyLines.push(`Quoted Total: ${total}`);
      if (reply) bodyLines.push(`Notes: ${reply}`);
      bodyLines.push("", `Phone: ${state.config.phoneDisplay}`, `Email: ${state.config.businessEmail}`, state.config.businessName);
      const body = bodyLines.join("\n");

      const fsRes = await sendViaFormspreeIfConfigured(subject, {
        quoteId: updated.id,
        toCustomer: updated.email,
        quotedTotal: total,
        reply,
        message: body,
      });

      await refreshAdminData();
      if (!(fsRes.used && fsRes.ok)) {
        window.location.href = buildMailtoUrl(updated.email, subject, body);
      }
    }
  });

  // Admin settings save
  document.getElementById("admin-settings-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = document.getElementById("settings-status");
    if (status) status.textContent = "Saving settings...";
    try {
      state.config = await DCWStore.saveConfig({
        businessName: document.getElementById("s-business-name").value.trim(),
        tamilName: document.getElementById("s-tamil-name").value.trim(),
        phoneDisplay: document.getElementById("s-phone").value.trim(),
        whatsappNumber: document.getElementById("s-wa-num").value.replace(/\D/g, ""),
        whatsappDisplay: document.getElementById("s-wa-display").value.trim(),
        businessEmail: document.getElementById("s-email").value.trim(),
        shortLocation: document.getElementById("s-short-loc").value.trim(),
        fullLocation: document.getElementById("s-full-loc").value.trim(),
        hours: document.getElementById("s-hours").value.trim(),
        formspreeEndpoint: document.getElementById("s-formspree").value.trim(),
      });
      applyBusinessConfig();
      if (status) status.textContent = "Business & email settings saved live!";
    } catch {
      if (status) status.textContent = "Save failed. Check Firestore rules.";
    }
  });
}

async function init() {
  DCWStore.init();
  applyBusinessConfig();
  updateCatalogCounts();
  updateAuthUI();
  resetProductForm();
  setupEvents();

  // 1. Show cached images instantly on refresh (no waiting for Firestore download)
  try {
    const cachedImages = await DCWImageStore.getCachedAll();
    if (Object.keys(cachedImages).length > 0) {
      state.images = cachedImages;
    }
  } catch {
    // ignore cache read error
  }
  renderHeroImage();
  renderProducts("all");
  renderChecklist();

  DCWStore.onAuthChange((session) => {
    state.session = session;
    updateAuthUI();
  });

  // 2. Refresh latest live data from Cloud Firestore in the background
  try {
    const [cfg, products, images] = await Promise.all([
      DCWStore.fetchConfig(),
      DCWStore.fetchProducts(),
      DCWImageStore.getAll(),
    ]);
    state.config = cfg;
    state.products = products;
    state.images = images;
    applyBusinessConfig();
    renderHeroImage();
    updateCatalogCounts();
    renderProducts(state.currentFilter);
    renderChecklist();
  } catch {
    // fallback cached/default data already rendered
  }
}

init();
