"use strict";

const AdminState = {
  user: null,
  allPermissions: [],
  roleDefaults: {},
  categories: [],
  products: [],
  inventory: { variants: [], movements: [] },
  orders: [],
  customers: [],
  promotions: [],
  settings: null,
  users: [],
  auditLogs: [],
  currentView: "dashboard",
  currentSettingsTab: "general"
};

// ----------------------------------------------------------------------------
// Core Utilities & API Client
// ----------------------------------------------------------------------------
function escapeHtml(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatARS(num) {
  return `$ ${Math.round(Number(num) || 0).toLocaleString("es-AR")}`;
}

function formatDateTime(iso) {
  if (!iso) return "—";
  return iso.slice(0, 16).replace("T", " ");
}

function hasPerm(perm) {
  const perms = AdminState.user?.permissions || [];
  return perms.includes("*") || perms.includes(perm);
}

function showToast(msg, type = "success") {
  const container = document.getElementById("adminToastContainer");
  if (!container) return;
  const el = document.createElement("div");
  el.className = `admin-toast ${type}`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transition = "opacity 0.25s ease";
    setTimeout(() => el.remove(), 260);
  }, 3400);
}

async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    cache: "no-store",
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {})
    }
  });

  if (res.status === 401) {
    window.location.replace("/login.html");
    throw new Error("Sesión expirada.");
  }

  const contentType = res.headers.get("content-type") || "";
  const data = contentType.includes("application/json") ? await res.json() : await res.text();
  if (!res.ok) {
    throw new Error((data && data.error) || "Error procesando la solicitud.");
  }
  return data;
}

function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add("active");
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove("active");
}

function toggleSidebar(show) {
  const sb = document.getElementById("adminSidebar");
  const bd = document.getElementById("sidebarBackdrop");
  if (!sb || !bd) return;
  sb.classList.toggle("open", !!show);
  bd.classList.toggle("active", !!show);
}

async function logoutAdmin() {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } catch {}
  window.location.replace("/login.html");
}

function applyPermissionsToDOM() {
  document.querySelectorAll("[data-perm]").forEach(el => {
    const reqPerm = el.getAttribute("data-perm");
    el.style.display = hasPerm(reqPerm) ? "" : "none";
  });
}

// ----------------------------------------------------------------------------
// Navigation & Bootstrap
// ----------------------------------------------------------------------------
const VIEW_TITLES = {
  dashboard: "Dashboard",
  products: "Productos y Catálogo",
  inventory: "Inventario y Stock",
  sales: "Ventas y Pedidos",
  customers: "Clientes",
  promotions: "Promociones",
  reports: "Estadísticas y Reportes",
  settings: "Configuración"
};

function switchView(viewName) {
  const nav = document.querySelector(`.nav-item[data-view="${viewName}"]`);
  const reqPerm = nav?.getAttribute("data-perm");
  if (reqPerm && !hasPerm(reqPerm)) {
    showToast("No tenés permisos para acceder a este módulo.", "warning");
    return;
  }

  AdminState.currentView = viewName;
  document.querySelectorAll(".nav-item").forEach(el => {
    el.classList.toggle("active", el.getAttribute("data-view") === viewName);
  });
  document.querySelectorAll(".admin-view").forEach(sec => {
    sec.classList.toggle("active", sec.id === `view-${viewName}`);
  });

  const label = document.getElementById("topbarCurrentViewLabel");
  if (label) label.textContent = VIEW_TITLES[viewName] || viewName;
  toggleSidebar(false);

  if (viewName === "dashboard") loadDashboard();
  else if (viewName === "products") loadProductsModule();
  else if (viewName === "inventory") loadInventoryModule();
  else if (viewName === "sales") loadOrders();
  else if (viewName === "customers") loadCustomers();
  else if (viewName === "promotions") loadPromotionsModule();
  else if (viewName === "reports") loadReports();
  else if (viewName === "settings") loadSettingsModule();
}

async function initAdminPanel() {
  try {
    const me = await apiFetch("/api/auth/me");
    AdminState.user = me.user;
    AdminState.allPermissions = me.allPermissions || [];
    AdminState.roleDefaults = me.roleDefaults || {};

    document.getElementById("sidebarUserName").textContent = me.user.name;
    document.getElementById("sidebarUserRole").textContent = me.user.role;
    document.getElementById("sidebarAvatar").textContent = me.user.name.slice(0, 2).toUpperCase();

    applyPermissionsToDOM();
    initDateDefaults();

    // Load categories & settings silently for modals/dropdowns
    await Promise.all([refreshCategories(), refreshSettings()]);

    // Open first permitted view
    const firstAllowed = Array.from(document.querySelectorAll(".nav-item[data-view]"))
      .find(el => !el.getAttribute("data-perm") || hasPerm(el.getAttribute("data-perm")));
    switchView(firstAllowed ? firstAllowed.getAttribute("data-view") : "dashboard");
  } catch (err) {
    console.error("[AdminInit]", err);
  }
}

function initDateDefaults() {
  const today = new Date().toISOString().slice(0, 10);
  const d30 = new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10);
  const dashS = document.getElementById("dashStartDate");
  const dashE = document.getElementById("dashEndDate");
  const repS = document.getElementById("repStartDate");
  const repE = document.getElementById("repEndDate");
  if (dashS) dashS.value = d30;
  if (dashE) dashE.value = today;
  if (repS) repS.value = d30;
  if (repE) repE.value = today;
}

async function refreshCategories() {
  if (!hasPerm("products.view")) return;
  const data = await apiFetch("/api/admin/categories");
  AdminState.categories = data.categories || [];
  const filterCat = document.getElementById("prodFilterCategory");
  if (filterCat) {
    const cur = filterCat.value;
    filterCat.innerHTML = `<option value="all">Todas las categorías</option>` +
      AdminState.categories.map(c => `<option value="${escapeHtml(c.slug)}">${escapeHtml(c.name)}</option>`).join("");
    filterCat.value = cur || "all";
  }
}

async function refreshSettings() {
  if (!hasPerm("settings.view")) return;
  const data = await apiFetch("/api/admin/settings");
  AdminState.settings = data.settings;
}

// ----------------------------------------------------------------------------
// 1. DASHBOARD
// ----------------------------------------------------------------------------
function applyDashboardPreset(val) {
  if (val === "custom") return;
  const today = new Date();
  const endStr = today.toISOString().slice(0, 10);
  let startStr = endStr;

  if (val === "7") {
    startStr = new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);
  } else if (val === "30") {
    startStr = new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10);
  } else if (val === "month") {
    startStr = `${endStr.slice(0, 7)}-01`;
  }

  document.getElementById("dashStartDate").value = startStr;
  document.getElementById("dashEndDate").value = endStr;
  loadDashboard();
}

async function loadDashboard() {
  try {
    const startDate = document.getElementById("dashStartDate")?.value || "";
    const endDate = document.getElementById("dashEndDate")?.value || "";
    const qs = new URLSearchParams({ ...(startDate ? { startDate } : {}), ...(endDate ? { endDate } : {}) });
    const data = await apiFetch(`/api/admin/dashboard?${qs.toString()}`);

    document.getElementById("kpiDailyRevenue").textContent = formatARS(data.kpis.dailyRevenueARS);
    document.getElementById("kpiDailyOrders").textContent = `${data.kpis.dailyOrdersCount} pedido(s) hoy`;
    document.getElementById("kpiMonthlyRevenue").textContent = formatARS(data.kpis.monthlyRevenueARS);
    document.getElementById("kpiMonthlyOrders").textContent = `${data.kpis.monthlyOrdersCount} pedido(s) en el mes`;
    document.getElementById("kpiPeriodRevenue").textContent = formatARS(data.kpis.periodRevenueARS);
    document.getElementById("kpiPeriodOrders").textContent = `${data.kpis.periodOrdersCount} pedido(s)`;
    document.getElementById("kpiAvgTicket").textContent = formatARS(data.kpis.avgTicketARS);

    const totalAlerts = data.kpis.lowStockCount + data.kpis.outOfStockCount;
    document.getElementById("kpiStockAlerts").textContent = totalAlerts;
    document.getElementById("kpiLowStockPill").textContent = `${data.kpis.lowStockCount} bajo`;
    document.getElementById("kpiOutStockPill").textContent = `${data.kpis.outOfStockCount} agotados`;
    document.getElementById("navStockAlertBadge").textContent = totalAlerts;

    renderSvgSalesChart("dashSalesChartContainer", data.salesSeries);
    renderCategoryBars("dashCategoryChartContainer", data.popularCategories);
    renderDashTopProducts(data.topSelling, data.highestDemand);
    renderDashStockAlerts(data.outOfStockItems, data.lowStockItems);
  } catch (err) {
    showToast(err.message, "danger");
  }
}

function renderSvgSalesChart(containerId, series) {
  const container = document.getElementById(containerId);
  if (!container) return;
  if (!series || series.length === 0 || series.every(s => s.revenueARS === 0)) {
    container.innerHTML = `<div class="empty-state-box">Aún no hay ventas registradas en el período seleccionado.</div>`;
    return;
  }

  const W = 620, H = 220, padL = 58, padR = 16, padT = 18, padB = 30;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const maxVal = Math.max(1000, ...series.map(s => s.revenueARS));
  const stepX = series.length > 1 ? chartW / (series.length - 1) : chartW / 2;

  const points = series.map((s, i) => {
    const x = series.length === 1 ? padL + chartW / 2 : padL + i * stepX;
    const y = padT + chartH - (s.revenueARS / maxVal) * chartH;
    return { x, y, ...s };
  });

  const linePts = points.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const areaPath = `M ${points[0].x.toFixed(1)},${padT + chartH} L ${linePts} L ${points[points.length - 1].x.toFixed(1)},${padT + chartH} Z`;

  const gridLines = [0, 0.5, 1].map(ratio => {
    const y = padT + chartH - ratio * chartH;
    const lbl = formatARS(maxVal * ratio);
    return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(154,123,84,0.16)" stroke-dasharray="3 3"/>
            <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="9.5" fill="#8C8275">${escapeHtml(lbl)}</text>`;
  }).join("");

  const labelStep = Math.max(1, Math.ceil(points.length / 7));
  const xLabels = points
    .filter((_, idx) => idx % labelStep === 0 || idx === points.length - 1)
    .map(p => `<text x="${p.x.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="9.5" fill="#8C8275">${p.date.slice(5)}</text>`)
    .join("");

  const dots = points.map(p =>
    `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" fill="#9A7B54" stroke="#FFFFFF" stroke-width="1.5">
      <title>${p.date}: ${formatARS(p.revenueARS)} (${p.orders} pedido/s)</title>
    </circle>`
  ).join("");

  container.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; overflow:visible;">
      <defs>
        <linearGradient id="ezChartFill_${containerId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#C8A976" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#C8A976" stop-opacity="0.02"/>
        </linearGradient>
      </defs>
      ${gridLines}
      <path d="${areaPath}" fill="url(#ezChartFill_${containerId})"/>
      <polyline points="${linePts}" fill="none" stroke="#9A7B54" stroke-width="2.2"/>
      ${dots}
      ${xLabels}
    </svg>
  `;
}

function renderCategoryBars(containerId, categories) {
  const container = document.getElementById(containerId);
  if (!container) return;
  if (!categories || categories.length === 0) {
    container.innerHTML = `<div class="empty-state-box">Sin movimientos de categorías en este rango.</div>`;
    return;
  }
  const totalRev = categories.reduce((s, c) => s + c.revenueARS, 0) || 1;
  container.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:0.8rem; padding-top:0.4rem;">
      ${categories.map(c => {
        const pct = Math.round((c.revenueARS / totalRev) * 100);
        return `
          <div>
            <div style="display:flex; justify-content:space-between; font-size:0.8rem; margin-bottom:0.25rem;">
              <strong style="text-transform:capitalize;">${escapeHtml(c.category)}</strong>
              <span>${formatARS(c.revenueARS)} (${c.units} u. · ${pct}%)</span>
            </div>
            <div style="height:8px; background:var(--bg-ivory); border-radius:99px; overflow:hidden;">
              <div style="width:${pct}%; height:100%; background:var(--gold-gradient); border-radius:99px;"></div>
            </div>
          </div>
        `;
      }).join("")}
    </div>
  `;
}

function renderDashTopProducts(topSelling, highestDemand) {
  const tbody = document.getElementById("dashTopProductsTbody");
  if (!tbody) return;
  const map = new Map();
  for (const d of (highestDemand || [])) {
    map.set(d.productId, { name: d.name, sold: 0, demand: d.units, revenueARS: d.revenueARS });
  }
  for (const s of (topSelling || [])) {
    const cur = map.get(s.productId) || { name: s.name, sold: 0, demand: s.units, revenueARS: s.revenueARS };
    cur.sold = s.units;
    map.set(s.productId, cur);
  }
  const rows = Array.from(map.values()).slice(0, 6);
  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="empty-state-box">Sin ventas registradas en este rango.</td></tr>`;
    return;
  }
  tbody.innerHTML = rows.map(r => `
    <tr>
      <td><strong>${escapeHtml(r.name)}</strong></td>
      <td>${r.sold} u.</td>
      <td>${r.demand} u.</td>
      <td><strong>${formatARS(r.revenueARS)}</strong></td>
    </tr>
  `).join("");
}

function renderDashStockAlerts(outItems, lowItems) {
  const tbody = document.getElementById("dashStockAlertsTbody");
  if (!tbody) return;
  const combined = [
    ...(outItems || []).map(x => ({ ...x, status: "out" })),
    ...(lowItems || []).map(x => ({ ...x, status: "low" }))
  ].slice(0, 8);
  if (combined.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="empty-state-box">Todo el stock está por encima del mínimo configurado.</td></tr>`;
    return;
  }
  tbody.innerHTML = combined.map(it => `
    <tr>
      <td>
        <strong>${escapeHtml(it.name)}</strong>
        <div style="font-size:0.72rem; color:var(--ink-muted);">${escapeHtml(it.label)}</div>
      </td>
      <td><code>${escapeHtml(it.sku)}</code></td>
      <td><span class="status-pill ${it.status === "out" ? "negative" : "warning"}">${it.stock} u.</span></td>
      <td>${it.minStock} u.</td>
    </tr>
  `).join("");
}

// ----------------------------------------------------------------------------
// 2. PRODUCTS & VARIANTS MODULE
// ----------------------------------------------------------------------------
async function loadProductsModule() {
  try {
    await refreshCategories();
    const data = await apiFetch("/api/admin/products");
    AdminState.products = data.products || [];
    renderProductsTable();
  } catch (err) {
    showToast(err.message, "danger");
  }
}

function renderProductsTable() {
  const tbody = document.getElementById("productsTableBody");
  if (!tbody) return;

  const q = (document.getElementById("prodFilterSearch")?.value || "").trim().toLowerCase();
  const cat = document.getElementById("prodFilterCategory")?.value || "all";
  const st = document.getElementById("prodFilterStatus")?.value || "all";

  let list = [...AdminState.products];
  if (q) {
    list = list.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  }
  if (cat !== "all") list = list.filter(p => p.category === cat);
  if (st === "published") list = list.filter(p => p.active);
  else if (st === "draft") list = list.filter(p => !p.active);
  else if (st === "featured") list = list.filter(p => p.featured);
  else if (st === "new") list = list.filter(p => p.isNew);

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="empty-state-box">No se encontraron productos con los filtros actuales.</td></tr>`;
    return;
  }

  const canWrite = hasPerm("products.write");
  tbody.innerHTML = list.map(p => `
    <tr>
      <td>
        <div style="display:flex; align-items:center; gap:0.75rem;">
          <img src="${escapeHtml(p.image || "assets/logo-symbol.svg")}" alt="" class="product-thumb" onerror="this.src='assets/logo-symbol.svg'">
          <div>
            <strong>${escapeHtml(p.name)}</strong>
            ${p.subcategory ? `<div style="font-size:0.72rem; color:var(--ink-muted);">${escapeHtml(p.subcategory)}</div>` : ""}
          </div>
        </div>
      </td>
      <td><code>${escapeHtml(p.sku)}</code></td>
      <td style="text-transform:capitalize;">${escapeHtml(p.category)}</td>
      <td>
        <strong>${formatARS(p.finalPriceARS)}</strong>
        ${p.effectiveDiscountPercent > 0 ? `<div style="font-size:0.71rem; color:var(--status-danger);">-${p.effectiveDiscountPercent}% (Base: ${formatARS(p.priceARS)})</div>` : ""}
      </td>
      <td>
        <span class="status-pill ${p.totalStock <= 0 ? "negative" : (p.hasLowStock ? "warning" : "positive")}">${p.totalStock} u.</span>
        <div style="font-size:0.7rem; color:var(--ink-muted); margin-top:2px;">${p.variants.length} variante(s)</div>
      </td>
      <td>
        <div style="display:flex; gap:0.3rem; flex-wrap:wrap;">
          ${p.featured ? `<span class="status-pill info">Destacado</span>` : ""}
          ${p.isNew ? `<span class="status-pill warning">Novedad</span>` : ""}
          ${!p.featured && !p.isNew ? `<span style="color:var(--ink-muted); font-size:0.74rem;">—</span>` : ""}
        </div>
      </td>
      <td>
        <button type="button" class="status-pill ${p.active ? "active" : "inactive"}" style="border:none; cursor:${canWrite ? "pointer" : "default"};"
          ${canWrite ? `onclick="toggleProductFlag('${escapeHtml(p.id)}', 'active', ${!p.active})"` : ""}>
          ${p.active ? "Publicado" : "Oculto"}
        </button>
      </td>
      <td style="text-align:right; white-space:nowrap;">
        ${canWrite ? `
          <button class="btn-secondary btn-sm" onclick="openProductModal('${escapeHtml(p.id)}')">Editar</button>
          <button class="btn-danger btn-sm" onclick="deleteProduct('${escapeHtml(p.id)}')">Eliminar</button>
        ` : `<span style="color:var(--ink-muted); font-size:0.75rem;">Solo lectura</span>`}
      </td>
    </tr>
  `).join("");
}

function populateSubcategoryOptions(catSlug) {
  const dl = document.getElementById("prodSubcategoryList");
  if (!dl) return;
  const cat = AdminState.categories.find(c => c.slug === catSlug);
  const subs = cat?.subcategories || [];
  dl.innerHTML = subs.map(s => `<option value="${escapeHtml(s)}">`).join("");
}

function addProductVariantRow(v = null) {
  const container = document.getElementById("prodVariantsContainer");
  if (!container) return;
  const row = document.createElement("div");
  row.className = "variant-row-editor";
  row.dataset.variantId = v?.id || "";
  row.innerHTML = `
    <input type="text" class="form-control var-material" placeholder="Material (Plata 925)" value="${escapeHtml(v?.material || "Plata 925")}">
    <input type="text" class="form-control var-size" placeholder="Talle/Medida" value="${escapeHtml(v?.size || "Única")}">
    <input type="text" class="form-control var-model" placeholder="Modelo" value="${escapeHtml(v?.model || "Original Atelier")}">
    <input type="text" class="form-control var-sku" placeholder="SKU variante" value="${escapeHtml(v?.sku || "")}">
    <input type="number" min="0" class="form-control var-stock" title="Stock" placeholder="Stock" value="${v ? v.stock : 5}">
    <input type="number" min="0" class="form-control var-min" title="Stock mínimo" placeholder="Mín" value="${v ? v.minStock : 3}">
    <input type="number" class="form-control var-delta" title="Diferencia precio ARS" placeholder="Δ $" value="${v ? v.priceDeltaARS : 0}">
    <button type="button" class="btn-danger btn-sm" onclick="this.parentElement.remove()" title="Quitar variante">✕</button>
  `;
  container.appendChild(row);
}

function openProductModal(productId = null) {
  const catSel = document.getElementById("prodCategory");
  catSel.innerHTML = AdminState.categories.map(c => `<option value="${escapeHtml(c.slug)}">${escapeHtml(c.name)}</option>`).join("");

  const container = document.getElementById("prodVariantsContainer");
  container.innerHTML = "";
  document.getElementById("productForm").reset();
  document.getElementById("prodId").value = "";

  if (productId) {
    const p = AdminState.products.find(x => x.id === productId);
    if (!p) return;
    document.getElementById("modalProductTitle").textContent = "Editar Producto";
    document.getElementById("prodId").value = p.id;
    document.getElementById("prodName").value = p.name;
    document.getElementById("prodSku").value = p.sku;
    catSel.value = p.category;
    populateSubcategoryOptions(p.category);
    document.getElementById("prodSubcategory").value = p.subcategory || "";
    document.getElementById("prodPrice").value = p.priceARS;
    document.getElementById("prodDiscount").value = p.discountPercent || 0;
    document.getElementById("prodCost").value = p.costARS || 0;
    document.getElementById("prodBadge").value = p.badge || "";
    document.getElementById("prodDescription").value = p.description || "";
    document.getElementById("prodImage").value = p.image || "";
    document.getElementById("prodGallery").value = (p.gallery || []).slice(1).join(", ");
    document.getElementById("prodActive").checked = !!p.active;
    document.getElementById("prodFeatured").checked = !!p.featured;
    document.getElementById("prodIsNew").checked = !!p.isNew;

    if (p.variants && p.variants.length) p.variants.forEach(v => addProductVariantRow(v));
    else addProductVariantRow();
  } else {
    document.getElementById("modalProductTitle").textContent = "Nuevo Producto";
    document.getElementById("prodActive").checked = true;
    populateSubcategoryOptions(catSel.value);
    addProductVariantRow();
  }
  openModal("modalProduct");
}

async function handleProductImageUpload(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const res = await apiFetch("/api/admin/upload", {
        method: "POST",
        body: JSON.stringify({ dataUrl: reader.result })
      });
      const mainInput = document.getElementById("prodImage");
      if (!mainInput.value.trim()) {
        mainInput.value = res.url;
      } else {
        const galInput = document.getElementById("prodGallery");
        galInput.value = galInput.value.trim() ? `${galInput.value.trim()}, ${res.url}` : res.url;
      }
      showToast("Imagen subida correctamente.");
    } catch (err) {
      showToast(err.message, "danger");
    }
  };
  reader.readAsDataURL(file);
}

async function submitProductForm(e) {
  e.preventDefault();
  const id = document.getElementById("prodId").value;
  const mainImg = document.getElementById("prodImage").value.trim();
  const extraGallery = document.getElementById("prodGallery").value.split(",").map(s => s.trim()).filter(Boolean);
  const gallery = Array.from(new Set([mainImg, ...extraGallery].filter(Boolean)));

  const variantEls = Array.from(document.querySelectorAll("#prodVariantsContainer .variant-row-editor"));
  const variants = variantEls.map(row => ({
    id: row.dataset.variantId || undefined,
    material: row.querySelector(".var-material").value.trim() || "Plata 925",
    size: row.querySelector(".var-size").value.trim() || "Única",
    model: row.querySelector(".var-model").value.trim() || "Original Atelier",
    sku: row.querySelector(".var-sku").value.trim(),
    stock: Number(row.querySelector(".var-stock").value) || 0,
    minStock: Number(row.querySelector(".var-min").value) || 3,
    priceDeltaARS: Number(row.querySelector(".var-delta").value) || 0,
    active: true
  }));

  const payload = {
    name: document.getElementById("prodName").value.trim(),
    sku: document.getElementById("prodSku").value.trim(),
    category: document.getElementById("prodCategory").value,
    subcategory: document.getElementById("prodSubcategory").value.trim(),
    priceARS: Number(document.getElementById("prodPrice").value),
    discountPercent: Number(document.getElementById("prodDiscount").value) || 0,
    costARS: Number(document.getElementById("prodCost").value) || 0,
    badge: document.getElementById("prodBadge").value.trim(),
    description: document.getElementById("prodDescription").value.trim(),
    image: mainImg || gallery[0] || "assets/products_hq/ez-real-01_main.jpg",
    hoverImage: gallery[1] || mainImg || "assets/products_hq/ez-real-01_main.jpg",
    gallery,
    active: document.getElementById("prodActive").checked,
    featured: document.getElementById("prodFeatured").checked,
    isNew: document.getElementById("prodIsNew").checked,
    variants
  };

  try {
    if (id) {
      await apiFetch(`/api/admin/products/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(payload) });
      showToast("Producto actualizado y sincronizado con la tienda.");
    } else {
      await apiFetch("/api/admin/products", { method: "POST", body: JSON.stringify(payload) });
      showToast("Producto creado y publicado.");
    }
    closeModal("modalProduct");
    await loadProductsModule();
  } catch (err) {
    showToast(err.message, "danger");
  }
}

async function toggleProductFlag(id, field, value) {
  try {
    await apiFetch(`/api/admin/products/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ [field]: value })
    });
    showToast("Estado actualizado en tienda.");
    if (AdminState.currentView === "products") await loadProductsModule();
    else if (AdminState.currentView === "promotions") await loadPromotionsModule();
  } catch (err) {
    showToast(err.message, "danger");
  }
}

async function deleteProduct(id) {
  if (!confirm("¿Confirmás eliminar este producto del catálogo?")) return;
  try {
    await apiFetch(`/api/admin/products/${encodeURIComponent(id)}`, { method: "DELETE" });
    showToast("Producto eliminado.");
    await loadProductsModule();
  } catch (err) {
    showToast(err.message, "danger");
  }
}

// ----------------------------------------------------------------------------
// 3. INVENTORY MODULE
// ----------------------------------------------------------------------------
function switchInventoryTab(tab) {
  document.getElementById("invTabStockBtn").classList.toggle("active", tab === "stock");
  document.getElementById("invTabMovementsBtn").classList.toggle("active", tab === "movements");
  document.getElementById("invPanelStock").style.display = tab === "stock" ? "block" : "none";
  document.getElementById("invPanelMovements").style.display = tab === "movements" ? "block" : "none";
}

async function loadInventoryModule() {
  try {
    const data = await apiFetch("/api/admin/inventory");
    AdminState.inventory = data;
    renderInventoryTables();
  } catch (err) {
    showToast(err.message, "danger");
  }
}

function renderInventoryTables() {
  const tbody = document.getElementById("inventoryVariantsTbody");
  const movBody = document.getElementById("inventoryMovementsTbody");
  if (!tbody || !movBody) return;

  const q = (document.getElementById("invSearchInput")?.value || "").trim().toLowerCase();
  const alertFilter = document.getElementById("invAlertFilter")?.value || "all";

  let vars = [...(AdminState.inventory.variants || [])];
  if (q) {
    vars = vars.filter(v =>
      v.productName.toLowerCase().includes(q) ||
      v.sku.toLowerCase().includes(q) ||
      `${v.material} ${v.size} ${v.model}`.toLowerCase().includes(q)
    );
  }
  if (alertFilter === "low") vars = vars.filter(v => v.stock > 0 && v.stock <= v.minStock);
  else if (alertFilter === "out") vars = vars.filter(v => v.stock <= 0);

  const canWrite = hasPerm("inventory.write");
  if (vars.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="empty-state-box">No hay variantes que coincidan con el filtro.</td></tr>`;
  } else {
    tbody.innerHTML = vars.map(v => {
      const statusHtml = v.stock <= 0
        ? `<span class="status-pill negative">Agotado</span>`
        : (v.stock <= v.minStock ? `<span class="status-pill warning">Stock Bajo</span>` : `<span class="status-pill positive">Óptimo</span>`);
      return `
        <tr>
          <td>
            <strong>${escapeHtml(v.productName)}</strong>
            <div style="font-size:0.74rem; color:var(--ink-muted);">${escapeHtml(v.material)} · Talle/Med: ${escapeHtml(v.size)} · ${escapeHtml(v.model)}</div>
          </td>
          <td><code>${escapeHtml(v.sku)}</code></td>
          <td><strong>${v.stock} u.</strong></td>
          <td>
            <span>${v.minStock} u.</span>
            ${canWrite ? `<button class="btn-secondary btn-sm" style="margin-left:0.35rem;" onclick="updateMinStockPrompt('${escapeHtml(v.id)}', ${v.minStock})">Editar</button>` : ""}
          </td>
          <td>${statusHtml}</td>
          <td style="text-align:right; white-space:nowrap;">
            ${canWrite ? `
              <button class="btn-secondary btn-sm" onclick="quickStockDelta('${escapeHtml(v.id)}', -1)">-1</button>
              <button class="btn-secondary btn-sm" onclick="quickStockDelta('${escapeHtml(v.id)}', 1)">+1</button>
              <button class="btn-primary btn-sm" onclick="openStockMovementModal('${escapeHtml(v.id)}')">Mov.</button>
            ` : "—"}
          </td>
        </tr>
      `;
    }).join("");
  }

  const movs = AdminState.inventory.movements || [];
  if (movs.length === 0) {
    movBody.innerHTML = `<tr><td colspan="8" class="empty-state-box">Sin movimientos de inventario registrados aún.</td></tr>`;
  } else {
    movBody.innerHTML = movs.map(m => `
      <tr>
        <td>${formatDateTime(m.createdAt)}</td>
        <td><span class="status-pill ${m.quantityDelta >= 0 ? "positive" : "warning"}">${escapeHtml(m.type)}</span></td>
        <td>
          <strong>${escapeHtml(m.productName)}</strong>
          <div style="font-size:0.72rem; color:var(--ink-muted);">${escapeHtml(m.variantLabel)}</div>
        </td>
        <td><code>${escapeHtml(m.sku)}</code></td>
        <td><strong>${m.quantityDelta >= 0 ? "+" : ""}${m.quantityDelta}</strong></td>
        <td>${m.previousStock} → <strong>${m.newStock}</strong></td>
        <td>${escapeHtml(m.reason)}</td>
        <td>${escapeHtml(m.userName)}</td>
      </tr>
    `).join("");
  }
}

function openStockMovementModal(variantId = null) {
  const sel = document.getElementById("movVariantId");
  const vars = AdminState.inventory.variants || [];
  sel.innerHTML = vars.map(v =>
    `<option value="${escapeHtml(v.id)}">${escapeHtml(v.productName)} (${escapeHtml(v.size)} · ${escapeHtml(v.sku)}) — Stock: ${v.stock}</option>`
  ).join("");
  if (variantId) sel.value = variantId;
  document.getElementById("movQuantity").value = 1;
  document.getElementById("movReason").value = "";
  openModal("modalStockMovement");
}

async function submitStockMovement(e) {
  e.preventDefault();
  const type = document.getElementById("movType").value;
  const val = Number(document.getElementById("movQuantity").value);
  const payload = {
    variantId: document.getElementById("movVariantId").value,
    type,
    quantity: type === "AJUSTE" ? 0 : val,
    newStockExact: type === "AJUSTE" ? val : undefined,
    reason: document.getElementById("movReason").value.trim()
  };

  try {
    await apiFetch("/api/admin/inventory/movements", { method: "POST", body: JSON.stringify(payload) });
    showToast("Movimiento de stock registrado.");
    closeModal("modalStockMovement");
    await loadInventoryModule();
  } catch (err) {
    showToast(err.message, "danger");
  }
}

async function quickStockDelta(variantId, delta) {
  try {
    await apiFetch("/api/admin/inventory/movements", {
      method: "POST",
      body: JSON.stringify({
        variantId,
        type: delta > 0 ? "ENTRADA" : "SALIDA",
        quantity: Math.abs(delta),
        reason: "Ajuste rápido desde inventario"
      })
    });
    showToast("Stock actualizado.");
    await loadInventoryModule();
  } catch (err) {
    showToast(err.message, "danger");
  }
}

async function updateMinStockPrompt(variantId, currentMin) {
  const raw = prompt("Ingresá el nuevo umbral de stock mínimo para alerta:", String(currentMin));
  if (raw === null) return;
  const minStock = Math.max(0, Math.round(Number(raw)));
  if (!Number.isFinite(minStock)) return;
  try {
    await apiFetch("/api/admin/inventory/min-stock", {
      method: "PATCH",
      body: JSON.stringify({ variantId, minStock })
    });
    showToast("Alerta de stock mínimo actualizada.");
    await loadInventoryModule();
  } catch (err) {
    showToast(err.message, "danger");
  }
}

// ----------------------------------------------------------------------------
// 4. ORDERS & MANUAL SALES
// ----------------------------------------------------------------------------
async function loadOrders() {
  try {
    const qs = new URLSearchParams({
      search: document.getElementById("ordersSearchInput")?.value.trim() || "",
      channel: document.getElementById("ordersChannelFilter")?.value || "all",
      orderStatus: document.getElementById("ordersStatusFilter")?.value || "all",
      paymentStatus: document.getElementById("ordersPaymentFilter")?.value || "all"
    });
    const data = await apiFetch(`/api/admin/orders?${qs.toString()}`);
    AdminState.orders = data.orders || [];
    renderOrdersTable();
  } catch (err) {
    showToast(err.message, "danger");
  }
}

function getOrderBadgeClass(st) {
  if (["entregado", "pagado", "confirmado"].includes(st)) return "positive";
  if (["cancelado", "devuelto", "fallido", "reembolsado"].includes(st)) return "negative";
  if (["preparando", "enviado"].includes(st)) return "info";
  return "warning";
}

function renderOrdersTable() {
  const tbody = document.getElementById("ordersTableBody");
  if (!tbody) return;
  const list = AdminState.orders;
  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" class="empty-state-box">No hay pedidos registrados aún con estos filtros.</td></tr>`;
    return;
  }

  const channelLabel = { tienda_online: "Tienda Online", whatsapp: "WhatsApp", presencial: "Presencial" };
  tbody.innerHTML = list.map(o => `
    <tr>
      <td><strong>${escapeHtml(o.id)}</strong></td>
      <td>${formatDateTime(o.createdAt)}</td>
      <td><span class="status-pill neutral">${escapeHtml(channelLabel[o.channel] || o.channel)}</span></td>
      <td>
        <strong>${escapeHtml(o.customerName)}</strong>
        <div style="font-size:0.72rem; color:var(--ink-muted);">${escapeHtml(o.customerPhone || o.customerEmail || "Sin contacto")}</div>
      </td>
      <td>${o.items.reduce((s, it) => s + it.quantity, 0)} u.</td>
      <td><strong>${formatARS(o.totalARS)}</strong></td>
      <td>
        <span class="status-pill ${getOrderBadgeClass(o.paymentStatus)}">${escapeHtml(o.paymentStatus)}</span>
        <div style="font-size:0.71rem; color:var(--ink-muted);">${escapeHtml(o.paymentMethod)}</div>
      </td>
      <td><span class="status-pill ${getOrderBadgeClass(o.orderStatus)}">${escapeHtml(o.orderStatus)}</span></td>
      <td style="text-align:right;">
        <button class="btn-secondary btn-sm" onclick="openOrderDetail('${escapeHtml(o.id)}')">Gestionar</button>
      </td>
    </tr>
  `).join("");
}

async function openManualOrderModal() {
  if (AdminState.products.length === 0) {
    const pData = await apiFetch("/api/admin/products");
    AdminState.products = pData.products || [];
  }
  if (!AdminState.settings) await refreshSettings();

  const paySel = document.getElementById("manPaymentMethod");
  const shipSel = document.getElementById("manShippingMethod");
  const pMethods = AdminState.settings?.paymentMethods || [];
  const sMethods = AdminState.settings?.shippingMethods || [];
  paySel.innerHTML = pMethods.map(m => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.name)}</option>`).join("");
  shipSel.innerHTML = sMethods.map(m => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.name)}</option>`).join("");

  document.getElementById("manCustName").value = "";
  document.getElementById("manCustPhone").value = "";
  document.getElementById("manCustEmail").value = "";
  document.getElementById("manDiscountARS").value = "0";
  document.getElementById("manNotes").value = "";
  document.getElementById("manItemsContainer").innerHTML = "";
  addManualOrderItemRow();
  openModal("modalManualOrder");
}

function addManualOrderItemRow() {
  const container = document.getElementById("manItemsContainer");
  const options = [];
  for (const p of AdminState.products) {
    for (const v of (p.variants || [])) {
      options.push({
        productId: p.id,
        variantId: v.id,
        label: `${p.name} — ${v.material} / ${v.size} (Stock: ${v.stock}) · ${formatARS(p.finalPriceARS + (v.priceDeltaARS || 0))}`
      });
    }
  }

  const row = document.createElement("div");
  row.style.cssText = "display:grid; grid-template-columns:1fr 90px 36px; gap:0.45rem; align-items:center;";
  row.innerHTML = `
    <select class="form-control man-item-variant">
      ${options.map(o => `<option value="${escapeHtml(o.productId)}|${escapeHtml(o.variantId)}">${escapeHtml(o.label)}</option>`).join("")}
    </select>
    <input type="number" min="1" value="1" class="form-control man-item-qty">
    <button type="button" class="btn-danger btn-sm" onclick="this.parentElement.remove()">✕</button>
  `;
  container.appendChild(row);
}

async function submitManualOrder(e) {
  e.preventDefault();
  const rows = Array.from(document.querySelectorAll("#manItemsContainer > div"));
  if (rows.length === 0) {
    showToast("Agregá al menos un producto.", "warning");
    return;
  }

  const items = rows.map(r => {
    const [productId, variantId] = r.querySelector(".man-item-variant").value.split("|");
    return {
      productId,
      variantId,
      quantity: Math.max(1, Number(r.querySelector(".man-item-qty").value) || 1)
    };
  });

  const payload = {
    channel: document.getElementById("manChannel").value,
    customerName: document.getElementById("manCustName").value.trim(),
    customerPhone: document.getElementById("manCustPhone").value.trim(),
    customerEmail: document.getElementById("manCustEmail").value.trim(),
    paymentMethodId: document.getElementById("manPaymentMethod").value,
    paymentStatus: document.getElementById("manPaymentStatus").value,
    orderStatus: document.getElementById("manOrderStatus").value,
    shippingMethodId: document.getElementById("manShippingMethod").value,
    manualDiscountARS: Number(document.getElementById("manDiscountARS").value) || 0,
    notes: document.getElementById("manNotes").value.trim(),
    items
  };

  try {
    const res = await apiFetch("/api/admin/orders/manual", { method: "POST", body: JSON.stringify(payload) });
    showToast(`Venta ${res.order.id} registrada correctamente.`);
    closeModal("modalManualOrder");
    await loadOrders();
  } catch (err) {
    showToast(err.message, "danger");
  }
}

async function openOrderDetail(orderId) {
  try {
    const { order } = await apiFetch(`/api/admin/orders/${encodeURIComponent(orderId)}`);
    document.getElementById("modalOrderDetailTitle").textContent = `Pedido #${order.id}`;
    const canWrite = hasPerm("orders.write");

    document.getElementById("modalOrderDetailBody").innerHTML = `
      <div class="form-grid-2" style="background:var(--bg-ivory); padding:0.85rem; border-radius:var(--radius-sm);">
        <div>
          <div style="font-size:0.72rem; color:var(--ink-muted);">CLIENTE</div>
          <strong>${escapeHtml(order.customerName)}</strong>
          <div style="font-size:0.78rem;">${escapeHtml(order.customerPhone || "")} ${escapeHtml(order.customerEmail || "")}</div>
          <div style="font-size:0.78rem; color:var(--ink-secondary);">${escapeHtml(order.shippingAddress || "Sin dirección")}</div>
        </div>
        <div>
          <div style="font-size:0.72rem; color:var(--ink-muted);">OPERACIÓN</div>
          <div>Canal: <strong>${escapeHtml(order.channel)}</strong></div>
          <div>Pago: <strong>${escapeHtml(order.paymentMethod)}</strong></div>
          <div>Envío: <strong>${escapeHtml(order.shippingMethod)}</strong> (${formatARS(order.shippingCostARS)})</div>
        </div>
      </div>

      <div class="table-responsive">
        <table class="admin-table">
          <thead><tr><th>Producto</th><th>Variante</th><th>Cant.</th><th>Precio Unit.</th><th>Total</th></tr></thead>
          <tbody>
            ${order.items.map(it => `
              <tr>
                <td><strong>${escapeHtml(it.productName)}</strong><div style="font-size:0.71rem; color:var(--ink-muted);">${escapeHtml(it.sku)}</div></td>
                <td>${escapeHtml(it.variantLabel)}</td>
                <td>${it.quantity}</td>
                <td>${formatARS(it.unitPriceARS)}</td>
                <td><strong>${formatARS(it.lineTotalARS)}</strong></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>

      <div style="display:flex; justify-content:flex-end; gap:1.5rem; font-size:0.86rem;">
        <span>Subtotal: <strong>${formatARS(order.subtotalARS)}</strong></span>
        <span>Descuento: <strong>-${formatARS(order.discountARS)}</strong></span>
        <span>Total: <strong style="font-size:1.05rem; color:var(--gold-dark);">${formatARS(order.totalARS)}</strong></span>
      </div>

      ${canWrite ? `
        <div style="border-top:1px solid var(--border-light); padding-top:0.9rem;">
          <div class="form-grid-2">
            <div class="form-group">
              <label>Estado del Pedido (Cancelar/Devolver repone stock automáticamente)</label>
              <select id="detOrderStatus" class="form-control">
                ${["pendiente","confirmado","preparando","enviado","entregado","cancelado","devuelto"].map(st =>
                  `<option value="${st}" ${order.orderStatus === st ? "selected" : ""}>${st}</option>`
                ).join("")}
              </select>
            </div>
            <div class="form-group">
              <label>Estado del Pago</label>
              <select id="detPaymentStatus" class="form-control">
                ${["pendiente","pagado","reembolsado","fallido"].map(st =>
                  `<option value="${st}" ${order.paymentStatus === st ? "selected" : ""}>${st}</option>`
                ).join("")}
              </select>
            </div>
          </div>
          <div class="form-group" style="margin-top:0.65rem;">
            <label>Notas</label>
            <input id="detOrderNotes" class="form-control" value="${escapeHtml(order.notes || "")}">
          </div>
          <div style="text-align:right; margin-top:0.85rem;">
            <button type="button" class="btn-primary" onclick="submitOrderStatusUpdate('${escapeHtml(order.id)}')">Guardar Cambios de Estado</button>
          </div>
        </div>
      ` : ""}
    `;
    openModal("modalOrderDetail");
  } catch (err) {
    showToast(err.message, "danger");
  }
}

async function submitOrderStatusUpdate(orderId) {
  try {
    await apiFetch(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, {
      method: "PATCH",
      body: JSON.stringify({
        orderStatus: document.getElementById("detOrderStatus").value,
        paymentStatus: document.getElementById("detPaymentStatus").value,
        notes: document.getElementById("detOrderNotes").value.trim()
      })
    });
    showToast("Pedido actualizado correctamente.");
    closeModal("modalOrderDetail");
    await loadOrders();
  } catch (err) {
    showToast(err.message, "danger");
  }
}

// ----------------------------------------------------------------------------
// 5. CUSTOMERS MODULE
// ----------------------------------------------------------------------------
async function loadCustomers() {
  try {
    const qs = new URLSearchParams({
      search: document.getElementById("custSearchInput")?.value.trim() || "",
      filter: document.getElementById("custTypeFilter")?.value || "all"
    });
    const data = await apiFetch(`/api/admin/customers?${qs.toString()}`);
    AdminState.customers = data.customers || [];
    renderCustomersTable();
  } catch (err) {
    showToast(err.message, "danger");
  }
}

function renderCustomersTable() {
  const tbody = document.getElementById("customersTableBody");
  if (!tbody) return;
  const list = AdminState.customers;
  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="empty-state-box">No hay clientes registrados aún.</td></tr>`;
    return;
  }
  const canWrite = hasPerm("customers.write");
  tbody.innerHTML = list.map(c => `
    <tr>
      <td><strong>${escapeHtml(c.name)}</strong></td>
      <td>
        <div>${escapeHtml(c.phone || "—")}</div>
        <div style="font-size:0.72rem; color:var(--ink-muted);">${escapeHtml(c.email || "")}</div>
      </td>
      <td>${escapeHtml(c.city || "—")}</td>
      <td>${c.ordersCount}</td>
      <td><strong>${formatARS(c.totalSpent)}</strong></td>
      <td><span class="status-pill ${c.isRecurrent ? "positive" : "info"}">${c.isRecurrent ? "Recurrente" : "Nuevo"}</span></td>
      <td style="text-align:right; white-space:nowrap;">
        <button class="btn-secondary btn-sm" onclick="viewCustomerHistory('${escapeHtml(c.id)}')">Historial</button>
        ${canWrite ? `<button class="btn-secondary btn-sm" onclick="openCustomerModal('${escapeHtml(c.id)}')">Editar</button>` : ""}
      </td>
    </tr>
  `).join("");
}

function openCustomerModal(id = null) {
  document.getElementById("custId").value = "";
  document.getElementById("custName").value = "";
  document.getElementById("custPhone").value = "";
  document.getElementById("custEmail").value = "";
  document.getElementById("custCity").value = "";
  document.getElementById("custAddress").value = "";
  document.getElementById("custNotes").value = "";
  document.getElementById("modalCustomerTitle").textContent = id ? "Editar Cliente" : "Nuevo Cliente";

  if (id) {
    const c = AdminState.customers.find(x => x.id === id);
    if (c) {
      document.getElementById("custId").value = c.id;
      document.getElementById("custName").value = c.name;
      document.getElementById("custPhone").value = c.phone || "";
      document.getElementById("custEmail").value = c.email || "";
      document.getElementById("custCity").value = c.city || "";
      document.getElementById("custAddress").value = c.address || "";
      document.getElementById("custNotes").value = c.notes || "";
    }
  }
  openModal("modalCustomer");
}

async function submitCustomerForm(e) {
  e.preventDefault();
  const id = document.getElementById("custId").value;
  const payload = {
    name: document.getElementById("custName").value.trim(),
    phone: document.getElementById("custPhone").value.trim(),
    email: document.getElementById("custEmail").value.trim(),
    city: document.getElementById("custCity").value.trim(),
    address: document.getElementById("custAddress").value.trim(),
    notes: document.getElementById("custNotes").value.trim()
  };

  try {
    if (id) await apiFetch(`/api/admin/customers/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(payload) });
    else await apiFetch("/api/admin/customers", { method: "POST", body: JSON.stringify(payload) });
    showToast("Cliente guardado.");
    closeModal("modalCustomer");
    await loadCustomers();
  } catch (err) {
    showToast(err.message, "danger");
  }
}

async function viewCustomerHistory(id) {
  try {
    const { customer } = await apiFetch(`/api/admin/customers/${encodeURIComponent(id)}`);
    document.getElementById("modalCustDetailTitle").textContent = customer.name;
    document.getElementById("modalCustDetailBody").innerHTML = `
      <div class="form-grid-3" style="background:var(--bg-ivory); padding:0.85rem; border-radius:var(--radius-sm);">
        <div><small style="color:var(--ink-muted);">Pedidos Válidos</small><div><strong>${customer.ordersCount}</strong></div></div>
        <div><small style="color:var(--ink-muted);">Total Gastado</small><div><strong>${formatARS(customer.totalSpent)}</strong></div></div>
        <div><small style="color:var(--ink-muted);">Estado</small><div><strong>${customer.isRecurrent ? "Recurrente" : "Nuevo"}</strong></div></div>
      </div>
      <div class="table-responsive">
        <table class="admin-table">
          <thead><tr><th>Pedido</th><th>Fecha</th><th>Canal</th><th>Total</th><th>Estado</th></tr></thead>
          <tbody>
            ${customer.orders.length === 0 ? `<tr><td colspan="5" class="empty-state-box">Sin compras registradas.</td></tr>` :
              customer.orders.map(o => `
                <tr>
                  <td><strong>${escapeHtml(o.id)}</strong></td>
                  <td>${formatDateTime(o.createdAt)}</td>
                  <td>${escapeHtml(o.channel)}</td>
                  <td><strong>${formatARS(o.totalARS)}</strong></td>
                  <td><span class="status-pill ${getOrderBadgeClass(o.orderStatus)}">${escapeHtml(o.orderStatus)}</span></td>
                </tr>
              `).join("")}
          </tbody>
        </table>
      </div>
    `;
    openModal("modalCustomerDetail");
  } catch (err) {
    showToast(err.message, "danger");
  }
}

// ----------------------------------------------------------------------------
// 6. REPORTS & ANALYTICS MODULE
// ----------------------------------------------------------------------------
async function loadReports() {
  try {
    const startDate = document.getElementById("repStartDate")?.value || "";
    const endDate = document.getElementById("repEndDate")?.value || "";
    const qs = new URLSearchParams({ ...(startDate ? { startDate } : {}), ...(endDate ? { endDate } : {}) });
    const data = await apiFetch(`/api/admin/reports?${qs.toString()}`);

    document.getElementById("repRevenueVal").textContent = formatARS(data.kpis.periodRevenueARS);
    document.getElementById("repOrdersVal").textContent = data.kpis.periodOrdersCount;
    document.getElementById("repTicketVal").textContent = formatARS(data.kpis.avgTicketARS);
    document.getElementById("repCustomersMix").textContent = `${data.kpis.newCustomersCount} / ${data.kpis.returningCustomersCount}`;

    const setDelta = (id, delta) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.className = `kpi-pill ${delta > 0 ? "positive" : (delta < 0 ? "negative" : "neutral")}`;
      el.textContent = `${delta > 0 ? "+" : ""}${delta}% vs período anterior`;
    };
    setDelta("repRevenueDelta", data.comparison.revenueDeltaPercent);
    setDelta("repOrdersDelta", data.comparison.ordersDeltaPercent);
    setDelta("repTicketDelta", data.comparison.avgTicketDeltaPercent);

    renderSvgSalesChart("repEvolutionChart", data.salesSeries);

    const catBody = document.getElementById("repCategoriesTbody");
    catBody.innerHTML = data.popularCategories.length === 0
      ? `<tr><td colspan="3" class="empty-state-box">Sin datos en el período.</td></tr>`
      : data.popularCategories.map(c => `
          <tr>
            <td style="text-transform:capitalize;"><strong>${escapeHtml(c.category)}</strong></td>
            <td>${c.units} u.</td>
            <td><strong>${formatARS(c.revenueARS)}</strong></td>
          </tr>
        `).join("");

    const topBody = document.getElementById("repTopProductsTbody");
    topBody.innerHTML = data.highestDemand.length === 0
      ? `<tr><td colspan="4" class="empty-state-box">Sin productos vendidos en el período.</td></tr>`
      : data.highestDemand.map(p => `
          <tr>
            <td><strong>${escapeHtml(p.name)}</strong></td>
            <td><code>${escapeHtml(p.sku)}</code></td>
            <td>${p.units} u.</td>
            <td><strong>${formatARS(p.revenueARS)}</strong></td>
          </tr>
        `).join("");
  } catch (err) {
    showToast(err.message, "danger");
  }
}

function exportReportCsv(type) {
  const startDate = document.getElementById("repStartDate")?.value || "";
  const endDate = document.getElementById("repEndDate")?.value || "";
  const qs = new URLSearchParams({ type, ...(startDate ? { startDate } : {}), ...(endDate ? { endDate } : {}) });
  window.location.href = `/api/admin/reports/export?${qs.toString()}`;
}

// ----------------------------------------------------------------------------
// 7. PROMOTIONS & FEATURED PRODUCTS
// ----------------------------------------------------------------------------
async function loadPromotionsModule() {
  try {
    const [promoData, prodData] = await Promise.all([
      apiFetch("/api/admin/promotions"),
      hasPerm("products.view") ? apiFetch("/api/admin/products") : Promise.resolve({ products: [] })
    ]);
    AdminState.promotions = promoData.promotions || [];
    if (prodData.products) AdminState.products = prodData.products;
    renderPromotionsTables();
  } catch (err) {
    showToast(err.message, "danger");
  }
}

function renderPromotionsTables() {
  const tbody = document.getElementById("promotionsTableBody");
  const featBody = document.getElementById("promoFeaturedProductsTbody");
  const canWritePromo = hasPerm("promotions.write");
  const canWriteProd = hasPerm("products.write");

  if (tbody) {
    if (AdminState.promotions.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" class="empty-state-box">No hay promociones ni cupones creados.</td></tr>`;
    } else {
      tbody.innerHTML = AdminState.promotions.map(pr => `
        <tr>
          <td><strong>${escapeHtml(pr.name)}</strong></td>
          <td>${pr.type === "percent" ? `${pr.value}% OFF` : `${formatARS(pr.value)} fijo`}</td>
          <td>${escapeHtml(pr.scope)}${pr.targetId ? `: ${escapeHtml(pr.targetId)}` : ""}</td>
          <td>${pr.couponCode ? `<code>${escapeHtml(pr.couponCode)}</code>` : "Automática"}</td>
          <td>${pr.startsAt || "—"} / ${pr.endsAt || "—"}</td>
          <td>${pr.usesCount}${pr.maxUses ? ` / ${pr.maxUses}` : ""}</td>
          <td><span class="status-pill ${pr.active ? "active" : "inactive"}">${pr.active ? "Activa" : "Pausada"}</span></td>
          <td style="text-align:right; white-space:nowrap;">
            ${canWritePromo ? `
              <button class="btn-secondary btn-sm" onclick="openPromoModal('${escapeHtml(pr.id)}')">Editar</button>
              <button class="btn-danger btn-sm" onclick="deletePromotion('${escapeHtml(pr.id)}')">Eliminar</button>
            ` : "—"}
          </td>
        </tr>
      `).join("");
    }
  }

  if (featBody) {
    featBody.innerHTML = AdminState.products.map(p => `
      <tr>
        <td><strong>${escapeHtml(p.name)}</strong></td>
        <td style="text-transform:capitalize;">${escapeHtml(p.category)}</td>
        <td>${formatARS(p.finalPriceARS)}</td>
        <td>
          <input type="checkbox" ${p.featured ? "checked" : ""} ${canWriteProd ? "" : "disabled"}
            onchange="toggleProductFlag('${escapeHtml(p.id)}', 'featured', this.checked)">
        </td>
        <td>
          <input type="checkbox" ${p.isNew ? "checked" : ""} ${canWriteProd ? "" : "disabled"}
            onchange="toggleProductFlag('${escapeHtml(p.id)}', 'isNew', this.checked)">
        </td>
      </tr>
    `).join("");
  }
}

function togglePromoTargetField() {
  const scope = document.getElementById("promoScope").value;
  const grp = document.getElementById("promoTargetGroup");
  const sel = document.getElementById("promoTargetId");
  if (scope === "all") {
    grp.style.display = "none";
    sel.innerHTML = "";
    return;
  }
  grp.style.display = "flex";
  if (scope === "category") {
    sel.innerHTML = AdminState.categories.map(c => `<option value="${escapeHtml(c.slug)}">${escapeHtml(c.name)}</option>`).join("");
  } else {
    sel.innerHTML = AdminState.products.map(p => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)}</option>`).join("");
  }
}

function openPromoModal(id = null) {
  document.getElementById("promoId").value = "";
  document.getElementById("promoName").value = "";
  document.getElementById("promoType").value = "percent";
  document.getElementById("promoValue").value = "10";
  document.getElementById("promoScope").value = "all";
  document.getElementById("promoCouponCode").value = "";
  document.getElementById("promoMinPurchase").value = "0";
  document.getElementById("promoStartsAt").value = "";
  document.getElementById("promoEndsAt").value = "";
  document.getElementById("promoMaxUses").value = "";
  document.getElementById("promoActive").checked = true;
  togglePromoTargetField();
  document.getElementById("modalPromoTitle").textContent = id ? "Editar Promoción" : "Nueva Promoción";

  if (id) {
    const p = AdminState.promotions.find(x => x.id === id);
    if (p) {
      document.getElementById("promoId").value = p.id;
      document.getElementById("promoName").value = p.name;
      document.getElementById("promoType").value = p.type;
      document.getElementById("promoValue").value = p.value;
      document.getElementById("promoScope").value = p.scope;
      togglePromoTargetField();
      if (p.targetId) document.getElementById("promoTargetId").value = p.targetId;
      document.getElementById("promoCouponCode").value = p.couponCode || "";
      document.getElementById("promoMinPurchase").value = p.minPurchaseARS || 0;
      document.getElementById("promoStartsAt").value = p.startsAt || "";
      document.getElementById("promoEndsAt").value = p.endsAt || "";
      document.getElementById("promoMaxUses").value = p.maxUses || "";
      document.getElementById("promoActive").checked = !!p.active;
    }
  }
  openModal("modalPromotion");
}

async function submitPromoForm(e) {
  e.preventDefault();
  const id = document.getElementById("promoId").value;
  const maxUsesRaw = document.getElementById("promoMaxUses").value;
  const payload = {
    name: document.getElementById("promoName").value.trim(),
    type: document.getElementById("promoType").value,
    value: Number(document.getElementById("promoValue").value),
    scope: document.getElementById("promoScope").value,
    targetId: document.getElementById("promoTargetId").value || "",
    couponCode: document.getElementById("promoCouponCode").value.trim().toUpperCase(),
    minPurchaseARS: Number(document.getElementById("promoMinPurchase").value) || 0,
    startsAt: document.getElementById("promoStartsAt").value || null,
    endsAt: document.getElementById("promoEndsAt").value || null,
    maxUses: maxUsesRaw ? Number(maxUsesRaw) : null,
    active: document.getElementById("promoActive").checked
  };

  try {
    if (id) await apiFetch(`/api/admin/promotions/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(payload) });
    else await apiFetch("/api/admin/promotions", { method: "POST", body: JSON.stringify(payload) });
    showToast("Promoción guardada.");
    closeModal("modalPromotion");
    await loadPromotionsModule();
  } catch (err) {
    showToast(err.message, "danger");
  }
}

async function deletePromotion(id) {
  if (!confirm("¿Eliminar esta promoción?")) return;
  try {
    await apiFetch(`/api/admin/promotions/${encodeURIComponent(id)}`, { method: "DELETE" });
    showToast("Promoción eliminada.");
    await loadPromotionsModule();
  } catch (err) {
    showToast(err.message, "danger");
  }
}

// ----------------------------------------------------------------------------
// 8. SETTINGS, CATEGORIES, USERS & AUDIT
// ----------------------------------------------------------------------------
function switchSettingsTab(tab) {
  AdminState.currentSettingsTab = tab;
  document.querySelectorAll("[data-cfg-tab]").forEach(btn => {
    btn.classList.toggle("active", btn.getAttribute("data-cfg-tab") === tab);
  });
  ["general", "methods", "categories", "users", "audit"].forEach(name => {
    const p = document.getElementById(`cfgPanel-${name}`);
    if (p) p.style.display = name === tab ? "block" : "none";
  });
}

async function loadSettingsModule() {
  try {
    await Promise.all([refreshSettings(), refreshCategories()]);
    const s = AdminState.settings || {};
    document.getElementById("cfgStoreName").value = s.storeName || "";
    document.getElementById("cfgSubtitle").value = s.subtitle || "";
    document.getElementById("cfgAddress").value = s.address || "";
    document.getElementById("cfgPhone").value = s.phone || "";
    document.getElementById("cfgWhatsapp").value = s.whatsappNumber || "";
    document.getElementById("cfgEmail").value = s.email || "";
    document.getElementById("cfgInstagram").value = s.instagram || "";
    document.getElementById("cfgCuit").value = s.cuit || "";
    document.getElementById("cfgDefaultCurrency").value = s.defaultCurrency || "ARS";
    document.getElementById("cfgLowStockThreshold").value = s.lowStockThreshold ?? 3;
    document.getElementById("cfgUsdRate").value = s.currencies?.USD?.rate ?? 0.00095;
    document.getElementById("cfgUsdActive").checked = s.currencies?.USD?.active !== false;
    document.getElementById("cfgEurRate").value = s.currencies?.EUR?.rate ?? 0.00088;
    document.getElementById("cfgEurActive").checked = !!s.currencies?.EUR?.active;

    renderMethodsEditor();
    renderCategoriesTable();

    if (hasPerm("settings.write")) {
      const uData = await apiFetch("/api/admin/users");
      AdminState.users = uData.users || [];
      renderUsersTable();
    }
    const aData = await apiFetch("/api/admin/audit");
    AdminState.auditLogs = aData.logs || [];
    renderAuditTable();
  } catch (err) {
    showToast(err.message, "danger");
  }
}

async function saveGeneralSettings(e) {
  e.preventDefault();
  const s = AdminState.settings || {};
  const payload = {
    ...s,
    storeName: document.getElementById("cfgStoreName").value.trim(),
    subtitle: document.getElementById("cfgSubtitle").value.trim(),
    address: document.getElementById("cfgAddress").value.trim(),
    phone: document.getElementById("cfgPhone").value.trim(),
    whatsappNumber: document.getElementById("cfgWhatsapp").value.trim(),
    email: document.getElementById("cfgEmail").value.trim(),
    instagram: document.getElementById("cfgInstagram").value.trim(),
    cuit: document.getElementById("cfgCuit").value.trim(),
    defaultCurrency: document.getElementById("cfgDefaultCurrency").value,
    lowStockThreshold: Number(document.getElementById("cfgLowStockThreshold").value) || 3,
    currencies: {
      ARS: { symbol: "$", rate: 1, active: true },
      USD: { symbol: "USD $", rate: Number(document.getElementById("cfgUsdRate").value) || 0.00095, active: document.getElementById("cfgUsdActive").checked },
      EUR: { symbol: "€", rate: Number(document.getElementById("cfgEurRate").value) || 0.00088, active: document.getElementById("cfgEurActive").checked }
    }
  };
  try {
    const res = await apiFetch("/api/admin/settings", { method: "PUT", body: JSON.stringify(payload) });
    AdminState.settings = res.settings;
    showToast("Configuración general guardada.");
  } catch (err) {
    showToast(err.message, "danger");
  }
}

function renderMethodsEditor() {
  const payList = document.getElementById("cfgPaymentMethodsList");
  const shipList = document.getElementById("cfgShippingMethodsList");
  const s = AdminState.settings || {};

  if (payList) {
    payList.innerHTML = (s.paymentMethods || []).map((m, i) => `
      <div class="pm-edit-row" data-id="${escapeHtml(m.id)}" style="display:grid; grid-template-columns:1fr 80px 60px 32px; gap:0.4rem; align-items:center;">
        <input class="form-control pm-name" value="${escapeHtml(m.name)}" placeholder="Método">
        <input type="number" class="form-control pm-disc" value="${m.discountPercent || 0}" title="% Descuento">
        <label style="font-size:0.74rem;"><input type="checkbox" class="pm-active" ${m.active ? "checked" : ""}> Act</label>
        <button type="button" class="btn-danger btn-sm" onclick="this.parentElement.remove()">✕</button>
      </div>
    `).join("");
  }

  if (shipList) {
    shipList.innerHTML = (s.shippingMethods || []).map(m => `
      <div class="ship-edit-row" data-id="${escapeHtml(m.id)}" style="display:grid; grid-template-columns:1fr 85px 85px 60px 32px; gap:0.4rem; align-items:center;">
        <input class="form-control ship-name" value="${escapeHtml(m.name)}" placeholder="Envío">
        <input type="number" class="form-control ship-cost" value="${m.costARS || 0}" title="Costo ARS">
        <input type="number" class="form-control ship-free" value="${m.freeOverARS || 0}" title="Gratis desde ARS">
        <label style="font-size:0.74rem;"><input type="checkbox" class="ship-active" ${m.active ? "checked" : ""}> Act</label>
        <button type="button" class="btn-danger btn-sm" onclick="this.parentElement.remove()">✕</button>
      </div>
    `).join("");
  }
}

function addPaymentMethodRow() {
  const payList = document.getElementById("cfgPaymentMethodsList");
  const div = document.createElement("div");
  div.className = "pm-edit-row";
  div.dataset.id = `pm-${Date.now()}`;
  div.style.cssText = "display:grid; grid-template-columns:1fr 80px 60px 32px; gap:0.4rem; align-items:center;";
  div.innerHTML = `
    <input class="form-control pm-name" placeholder="Nombre método">
    <input type="number" class="form-control pm-disc" value="0">
    <label style="font-size:0.74rem;"><input type="checkbox" class="pm-active" checked> Act</label>
    <button type="button" class="btn-danger btn-sm" onclick="this.parentElement.remove()">✕</button>
  `;
  payList.appendChild(div);
}

function addShippingMethodRow() {
  const shipList = document.getElementById("cfgShippingMethodsList");
  const div = document.createElement("div");
  div.className = "ship-edit-row";
  div.dataset.id = `ship-${Date.now()}`;
  div.style.cssText = "display:grid; grid-template-columns:1fr 85px 85px 60px 32px; gap:0.4rem; align-items:center;";
  div.innerHTML = `
    <input class="form-control ship-name" placeholder="Método envío">
    <input type="number" class="form-control ship-cost" value="0">
    <input type="number" class="form-control ship-free" value="0">
    <label style="font-size:0.74rem;"><input type="checkbox" class="ship-active" checked> Act</label>
    <button type="button" class="btn-danger btn-sm" onclick="this.parentElement.remove()">✕</button>
  `;
  shipList.appendChild(div);
}

async function saveMethodsSettings() {
  const paymentMethods = Array.from(document.querySelectorAll("#cfgPaymentMethodsList .pm-edit-row")).map(r => ({
    id: r.dataset.id,
    name: r.querySelector(".pm-name").value.trim(),
    discountPercent: Math.max(0, Number(r.querySelector(".pm-disc").value) || 0),
    active: r.querySelector(".pm-active").checked
  })).filter(m => m.name);

  const shippingMethods = Array.from(document.querySelectorAll("#cfgShippingMethodsList .ship-edit-row")).map(r => ({
    id: r.dataset.id,
    name: r.querySelector(".ship-name").value.trim(),
    costARS: Math.max(0, Number(r.querySelector(".ship-cost").value) || 0),
    freeOverARS: Math.max(0, Number(r.querySelector(".ship-free").value) || 0),
    active: r.querySelector(".ship-active").checked
  })).filter(m => m.name);

  try {
    const res = await apiFetch("/api/admin/settings", {
      method: "PUT",
      body: JSON.stringify({ ...AdminState.settings, paymentMethods, shippingMethods })
    });
    AdminState.settings = res.settings;
    showToast("Métodos de pago y envío actualizados.");
  } catch (err) {
    showToast(err.message, "danger");
  }
}

function renderCategoriesTable() {
  const tbody = document.getElementById("cfgCategoriesTbody");
  if (!tbody) return;
  const canWrite = hasPerm("settings.write");
  tbody.innerHTML = AdminState.categories.map(c => `
    <tr>
      <td><strong>${escapeHtml(c.name)}</strong></td>
      <td><code>${escapeHtml(c.slug)}</code></td>
      <td>${escapeHtml((c.subcategories || []).join(", ") || "—")}</td>
      <td>${c.sortOrder}</td>
      <td><span class="status-pill ${c.active ? "active" : "inactive"}">${c.active ? "Activa" : "Oculta"}</span></td>
      <td style="text-align:right; white-space:nowrap;">
        ${canWrite ? `
          <button class="btn-secondary btn-sm" onclick="openCategoryModal('${escapeHtml(c.id)}')">Editar</button>
          <button class="btn-danger btn-sm" onclick="deleteCategory('${escapeHtml(c.id)}')">Eliminar</button>
        ` : "—"}
      </td>
    </tr>
  `).join("");
}

function openCategoryModal(id = null) {
  document.getElementById("catId").value = "";
  document.getElementById("catName").value = "";
  document.getElementById("catSlug").value = "";
  document.getElementById("catSubcategories").value = "";
  document.getElementById("catSortOrder").value = "0";
  document.getElementById("catActive").checked = true;
  document.getElementById("modalCategoryTitle").textContent = id ? "Editar Categoría" : "Nueva Categoría";
  if (id) {
    const c = AdminState.categories.find(x => x.id === id);
    if (c) {
      document.getElementById("catId").value = c.id;
      document.getElementById("catName").value = c.name;
      document.getElementById("catSlug").value = c.slug;
      document.getElementById("catSubcategories").value = (c.subcategories || []).join(", ");
      document.getElementById("catSortOrder").value = c.sortOrder || 0;
      document.getElementById("catActive").checked = !!c.active;
    }
  }
  openModal("modalCategory");
}

async function submitCategoryForm(e) {
  e.preventDefault();
  const id = document.getElementById("catId").value;
  const payload = {
    name: document.getElementById("catName").value.trim(),
    slug: document.getElementById("catSlug").value.trim(),
    subcategories: document.getElementById("catSubcategories").value,
    sortOrder: Number(document.getElementById("catSortOrder").value) || 0,
    active: document.getElementById("catActive").checked
  };
  try {
    if (id) await apiFetch(`/api/admin/categories/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(payload) });
    else await apiFetch("/api/admin/categories", { method: "POST", body: JSON.stringify(payload) });
    showToast("Categoría guardada.");
    closeModal("modalCategory");
    await refreshCategories();
    renderCategoriesTable();
  } catch (err) {
    showToast(err.message, "danger");
  }
}

async function deleteCategory(id) {
  if (!confirm("¿Eliminar esta categoría?")) return;
  try {
    await apiFetch(`/api/admin/categories/${encodeURIComponent(id)}`, { method: "DELETE" });
    showToast("Categoría eliminada.");
    await refreshCategories();
    renderCategoriesTable();
  } catch (err) {
    showToast(err.message, "danger");
  }
}

function renderUsersTable() {
  const tbody = document.getElementById("cfgUsersTbody");
  if (!tbody) return;
  tbody.innerHTML = AdminState.users.map(u => `
    <tr>
      <td><strong>${escapeHtml(u.name)}</strong></td>
      <td>${escapeHtml(u.email)}</td>
      <td><span class="status-pill info">${escapeHtml(u.role)}</span></td>
      <td><span class="status-pill ${u.active ? "active" : "inactive"}">${u.active ? "Activo" : "Inactivo"}</span></td>
      <td>${formatDateTime(u.lastLoginAt)}</td>
      <td style="text-align:right; white-space:nowrap;">
        <button class="btn-secondary btn-sm" onclick="openUserModal('${escapeHtml(u.id)}')">Editar</button>
        ${u.id !== AdminState.user.id ? `<button class="btn-danger btn-sm" onclick="deleteUser('${escapeHtml(u.id)}')">Eliminar</button>` : ""}
      </td>
    </tr>
  `).join("");
}

function renderPermissionsCheckboxes(selectedPerms = []) {
  const grid = document.getElementById("usrPermissionsGrid");
  const isAll = selectedPerms.includes("*");
  grid.innerHTML = AdminState.allPermissions.map(p => `
    <label class="perm-checkbox-item">
      <input type="checkbox" class="usr-perm-cb" value="${escapeHtml(p.key)}" ${(isAll || selectedPerms.includes(p.key)) ? "checked" : ""}>
      <span>${escapeHtml(p.label)}</span>
    </label>
  `).join("");
}

function applyRoleDefaultPerms(role) {
  const defs = AdminState.roleDefaults[role] || [];
  renderPermissionsCheckboxes(defs);
}

function openUserModal(id = null) {
  document.getElementById("usrId").value = "";
  document.getElementById("usrName").value = "";
  document.getElementById("usrEmail").value = "";
  document.getElementById("usrRole").value = "operator";
  document.getElementById("usrPassword").value = "";
  document.getElementById("usrActive").checked = true;
  document.getElementById("modalUserTitle").textContent = id ? "Editar Usuario" : "Nuevo Usuario Administrativo";

  if (id) {
    const u = AdminState.users.find(x => x.id === id);
    if (u) {
      document.getElementById("usrId").value = u.id;
      document.getElementById("usrName").value = u.name;
      document.getElementById("usrEmail").value = u.email;
      document.getElementById("usrRole").value = u.role;
      document.getElementById("usrActive").checked = !!u.active;
      renderPermissionsCheckboxes(u.permissions);
      openModal("modalUser");
      return;
    }
  }
  applyRoleDefaultPerms("operator");
  openModal("modalUser");
}

async function submitUserForm(e) {
  e.preventDefault();
  const id = document.getElementById("usrId").value;
  const role = document.getElementById("usrRole").value;
  const checkedPerms = Array.from(document.querySelectorAll(".usr-perm-cb:checked")).map(cb => cb.value);
  const permissions = (role === "admin" && checkedPerms.length === AdminState.allPermissions.length) ? ["*"] : checkedPerms;

  const payload = {
    name: document.getElementById("usrName").value.trim(),
    email: document.getElementById("usrEmail").value.trim(),
    role,
    password: document.getElementById("usrPassword").value,
    active: document.getElementById("usrActive").checked,
    permissions
  };

  try {
    if (id) await apiFetch(`/api/admin/users/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(payload) });
    else await apiFetch("/api/admin/users", { method: "POST", body: JSON.stringify(payload) });
    showToast("Usuario guardado.");
    closeModal("modalUser");
    const uData = await apiFetch("/api/admin/users");
    AdminState.users = uData.users || [];
    renderUsersTable();
  } catch (err) {
    showToast(err.message, "danger");
  }
}

async function deleteUser(id) {
  if (!confirm("¿Eliminar este usuario?")) return;
  try {
    await apiFetch(`/api/admin/users/${encodeURIComponent(id)}`, { method: "DELETE" });
    showToast("Usuario eliminado.");
    const uData = await apiFetch("/api/admin/users");
    AdminState.users = uData.users || [];
    renderUsersTable();
  } catch (err) {
    showToast(err.message, "danger");
  }
}

function renderAuditTable() {
  const tbody = document.getElementById("cfgAuditTbody");
  if (!tbody) return;
  const logs = AdminState.auditLogs;
  if (logs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-state-box">Sin operaciones registradas aún.</td></tr>`;
    return;
  }
  tbody.innerHTML = logs.map(l => `
    <tr>
      <td><code>${formatDateTime(l.createdAt)}</code></td>
      <td><strong>${escapeHtml(l.userName)}</strong> <small style="color:var(--ink-muted);">(${escapeHtml(l.userRole)})</small></td>
      <td><span class="status-pill neutral">${escapeHtml(l.action)}</span></td>
      <td>${escapeHtml(l.entityType)}</td>
      <td>${escapeHtml(l.details)}</td>
    </tr>
  `).join("");
}

document.addEventListener("DOMContentLoaded", initAdminPanel);
