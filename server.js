"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { URL } = require("node:url");
const { createDatabase } = require("./server/db");
const { createServices, HttpError } = require("./server/services");

const ROOT_DIR = __dirname;
const UPLOADS_DIR = path.join(ROOT_DIR, "assets", "uploads");
const SESSION_COOKIE = "ezust_session";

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
  ".woff2": "font/woff2"
};

function parseCookies(req) {
  const header = req.headers.cookie || "";
  const out = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

function readJsonBody(req, maxBytes = 6 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on("data", chunk => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new HttpError(413, "El cuerpo de la solicitud supera el límite permitido."));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (chunks.length === 0) return resolve({});
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new HttpError(400, "JSON inválido en el cuerpo de la solicitud."));
      }
    });
    req.on("error", err => reject(err));
  });
}

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...extraHeaders
  });
  res.end(body);
}

function getClientIp(req) {
  return String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "").split(",")[0].trim();
}

function createApp(options = {}) {
  const ctx = createDatabase(options.dbPath);
  const svc = createServices(ctx);

  function getAuthenticatedUser(req) {
    const cookies = parseCookies(req);
    const token = cookies[SESSION_COOKIE];
    return svc.getSessionUser(token);
  }

  function requireAuth(req) {
    const user = getAuthenticatedUser(req);
    if (!user) throw new HttpError(401, "Sesión requerida. Iniciá sesión nuevamente.");
    return user;
  }

  function requirePerm(user, perm) {
    if (!ctx.hasPermission(user, perm)) {
      throw new HttpError(403, `No tenés permisos suficientes (${perm}).`);
    }
  }

  async function handleApi(req, res, parsedUrl) {
    const pathname = parsedUrl.pathname;
    const method = req.method.toUpperCase();
    const ip = getClientIp(req);

    // --- Auth endpoints ---
    if (pathname === "/api/auth/login" && method === "POST") {
      const body = await readJsonBody(req);
      const result = svc.login(body.email, body.password, req.headers["user-agent"] || "", ip);
      const maxAge = 7 * 24 * 60 * 60;
      return sendJson(
        res,
        200,
        { user: result.user },
        {
          "Set-Cookie": `${SESSION_COOKIE}=${encodeURIComponent(result.token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}`
        }
      );
    }

    if (pathname === "/api/auth/logout" && method === "POST") {
      const cookies = parseCookies(req);
      svc.logout(cookies[SESSION_COOKIE], ip);
      return sendJson(
        res,
        200,
        { ok: true },
        {
          "Set-Cookie": `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`
        }
      );
    }

    if (pathname === "/api/auth/me" && method === "GET") {
      const user = requireAuth(req);
      return sendJson(res, 200, { user, allPermissions: svc.ALL_PERMISSIONS, roleDefaults: svc.ROLE_DEFAULT_PERMISSIONS });
    }

    // --- Public Storefront endpoints ---
    if (pathname === "/api/store/bootstrap" && method === "GET") {
      return sendJson(res, 200, svc.getStoreBootstrap());
    }

    if (pathname === "/api/store/promotions/validate" && method === "POST") {
      const body = await readJsonBody(req);
      const result = svc.evaluateCoupon(body.code, body.items || [], body.subtotalARS ?? null);
      return sendJson(res, 200, result);
    }

    if (pathname === "/api/store/orders" && method === "POST") {
      const body = await readJsonBody(req);
      const order = svc.createOrder(body, { isAdminManual: false, actor: null, ipAddress: ip });
      return sendJson(res, 201, { order, loyaltyCard: order.loyaltyCard || null });
    }

    if (pathname === "/api/store/loyalty/lookup" && method === "POST") {
      const body = await readJsonBody(req);
      const card = svc.lookupLoyaltyCard(body || {});
      return sendJson(res, 200, { card: card || null });
    }

    if (pathname === "/api/store/loyalty/register" && method === "POST") {
      const body = await readJsonBody(req);
      const card = svc.registerLoyaltyCard(body || {});
      return sendJson(res, 200, { card });
    }

    // --- Protected Admin endpoints ---
    if (pathname.startsWith("/api/admin/")) {
      const user = requireAuth(req);

      // Dashboard
      if (pathname === "/api/admin/dashboard" && method === "GET") {
        requirePerm(user, "dashboard.view");
        const startDate = parsedUrl.searchParams.get("startDate") || undefined;
        const endDate = parsedUrl.searchParams.get("endDate") || undefined;
        return sendJson(res, 200, svc.getDashboardAndReports({ startDate, endDate }));
      }

      // Image Upload
      if (pathname === "/api/admin/upload" && method === "POST") {
        requirePerm(user, "products.write");
        const body = await readJsonBody(req, 6 * 1024 * 1024);
        const dataUrl = String(body.dataUrl || "");
        const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/);
        if (!match) {
          throw new HttpError(400, "Formato de imagen inválido. Usá PNG, JPG o WEBP.");
        }
        const ext = match[1] === "jpeg" ? "jpg" : match[1];
        const buf = Buffer.from(match[2], "base64");
        if (buf.length > 4 * 1024 * 1024) {
          throw new HttpError(400, "La imagen supera el máximo de 4 MB.");
        }
        fs.mkdirSync(UPLOADS_DIR, { recursive: true });
        const filename = `prod-${Date.now()}-${crypto.randomBytes(3).toString("hex")}.${ext}`;
        fs.writeFileSync(path.join(UPLOADS_DIR, filename), buf);
        return sendJson(res, 201, { url: `assets/uploads/${filename}` });
      }

      // Products
      if (pathname === "/api/admin/products" && method === "GET") {
        requirePerm(user, "products.view");
        return sendJson(res, 200, { products: svc.getAllProductsMapped({ onlyPublished: false }) });
      }

      if (pathname === "/api/admin/products" && method === "POST") {
        requirePerm(user, "products.write");
        const body = await readJsonBody(req);
        const product = svc.createProduct(body, user, ip);
        return sendJson(res, 201, { product });
      }

      const prodStatusMatch = pathname.match(/^\/api\/admin\/products\/([^/]+)\/status$/);
      if (prodStatusMatch && method === "PATCH") {
        requirePerm(user, "products.write");
        const body = await readJsonBody(req);
        const product = svc.patchProductFlags(decodeURIComponent(prodStatusMatch[1]), body, user, ip);
        return sendJson(res, 200, { product });
      }

      const prodIdMatch = pathname.match(/^\/api\/admin\/products\/([^/]+)$/);
      if (prodIdMatch) {
        const prodId = decodeURIComponent(prodIdMatch[1]);
        if (method === "PUT") {
          requirePerm(user, "products.write");
          const body = await readJsonBody(req);
          const product = svc.updateProduct(prodId, body, user, ip);
          return sendJson(res, 200, { product });
        }
        if (method === "DELETE") {
          requirePerm(user, "products.write");
          return sendJson(res, 200, svc.deleteProduct(prodId, user, ip));
        }
      }

      // Inventory
      if (pathname === "/api/admin/inventory" && method === "GET") {
        requirePerm(user, "inventory.view");
        return sendJson(res, 200, svc.getInventoryOverview());
      }

      if (pathname === "/api/admin/inventory/movements" && method === "POST") {
        requirePerm(user, "inventory.write");
        const body = await readJsonBody(req);
        const result = svc.recordInventoryMovement(body, user, ip);
        return sendJson(res, 201, result);
      }

      if (pathname === "/api/admin/inventory/min-stock" && method === "PATCH") {
        requirePerm(user, "inventory.write");
        const body = await readJsonBody(req);
        const result = svc.updateVariantMinStock(body.variantId, body.minStock, user, ip);
        return sendJson(res, 200, result);
      }

      // Orders & Manual Sales
      if (pathname === "/api/admin/orders" && method === "GET") {
        requirePerm(user, "orders.view");
        const orders = svc.listOrders({
          orderStatus: parsedUrl.searchParams.get("orderStatus") || "all",
          paymentStatus: parsedUrl.searchParams.get("paymentStatus") || "all",
          channel: parsedUrl.searchParams.get("channel") || "all",
          startDate: parsedUrl.searchParams.get("startDate") || undefined,
          endDate: parsedUrl.searchParams.get("endDate") || undefined,
          search: parsedUrl.searchParams.get("search") || ""
        });
        return sendJson(res, 200, { orders });
      }

      if (pathname === "/api/admin/orders/manual" && method === "POST") {
        requirePerm(user, "orders.write");
        const body = await readJsonBody(req);
        const order = svc.createOrder(body, { isAdminManual: true, actor: user, ipAddress: ip });
        return sendJson(res, 201, { order });
      }

      const orderStatusMatch = pathname.match(/^\/api\/admin\/orders\/([^/]+)\/status$/);
      if (orderStatusMatch && method === "PATCH") {
        requirePerm(user, "orders.write");
        const body = await readJsonBody(req);
        const order = svc.updateOrderStatus(decodeURIComponent(orderStatusMatch[1]), body, user, ip);
        return sendJson(res, 200, { order });
      }

      const orderIdMatch = pathname.match(/^\/api\/admin\/orders\/([^/]+)$/);
      if (orderIdMatch && method === "GET") {
        requirePerm(user, "orders.view");
        return sendJson(res, 200, { order: svc.getOrderById(decodeURIComponent(orderIdMatch[1])) });
      }

      // Customers
      if (pathname === "/api/admin/customers" && method === "GET") {
        requirePerm(user, "customers.view");
        const search = parsedUrl.searchParams.get("search") || "";
        const filter = parsedUrl.searchParams.get("filter") || "all";
        return sendJson(res, 200, { customers: svc.listCustomers({ search, filter }) });
      }

      if (pathname === "/api/admin/customers" && method === "POST") {
        requirePerm(user, "customers.write");
        const body = await readJsonBody(req);
        return sendJson(res, 201, { customer: svc.saveCustomer(body, null, user, ip) });
      }

      const custIdMatch = pathname.match(/^\/api\/admin\/customers\/([^/]+)$/);
      if (custIdMatch) {
        const custId = decodeURIComponent(custIdMatch[1]);
        if (method === "GET") {
          requirePerm(user, "customers.view");
          return sendJson(res, 200, { customer: svc.getCustomerDetail(custId) });
        }
        if (method === "PUT") {
          requirePerm(user, "customers.write");
          const body = await readJsonBody(req);
          return sendJson(res, 200, { customer: svc.saveCustomer(body, custId, user, ip) });
        }
      }

      // Reports
      if (pathname === "/api/admin/reports" && method === "GET") {
        requirePerm(user, "reports.view");
        const startDate = parsedUrl.searchParams.get("startDate") || undefined;
        const endDate = parsedUrl.searchParams.get("endDate") || undefined;
        return sendJson(res, 200, svc.getDashboardAndReports({ startDate, endDate }));
      }

      if (pathname === "/api/admin/reports/export" && method === "GET") {
        requirePerm(user, "reports.view");
        const type = parsedUrl.searchParams.get("type") || "sales";
        const startDate = parsedUrl.searchParams.get("startDate") || undefined;
        const endDate = parsedUrl.searchParams.get("endDate") || undefined;
        const csv = svc.exportCsv(type, { startDate, endDate });
        const today = new Date().toISOString().slice(0, 10);
        res.writeHead(200, {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="ezust_${type}_${today}.csv"`,
          "Cache-Control": "no-store"
        });
        res.end(csv);
        return;
      }

      // Promotions
      if (pathname === "/api/admin/promotions" && method === "GET") {
        requirePerm(user, "promotions.view");
        return sendJson(res, 200, { promotions: svc.listPromotions() });
      }

      if (pathname === "/api/admin/promotions" && method === "POST") {
        requirePerm(user, "promotions.write");
        const body = await readJsonBody(req);
        return sendJson(res, 201, { promotion: svc.savePromotion(body, null, user, ip) });
      }

      const promoIdMatch = pathname.match(/^\/api\/admin\/promotions\/([^/]+)$/);
      if (promoIdMatch) {
        const promoId = decodeURIComponent(promoIdMatch[1]);
        if (method === "PUT") {
          requirePerm(user, "promotions.write");
          const body = await readJsonBody(req);
          return sendJson(res, 200, { promotion: svc.savePromotion(body, promoId, user, ip) });
        }
        if (method === "DELETE") {
          requirePerm(user, "promotions.write");
          return sendJson(res, 200, svc.deletePromotion(promoId, user, ip));
        }
      }

      // Settings & Categories & Users & Audit
      if (pathname === "/api/admin/settings" && method === "GET") {
        requirePerm(user, "settings.view");
        return sendJson(res, 200, { settings: svc.getSettings() });
      }

      if (pathname === "/api/admin/settings" && method === "PUT") {
        requirePerm(user, "settings.write");
        const body = await readJsonBody(req);
        return sendJson(res, 200, { settings: svc.updateSettings(body, user, ip) });
      }

      if (pathname === "/api/admin/categories" && method === "GET") {
        requirePerm(user, "products.view");
        return sendJson(res, 200, { categories: svc.listCategories() });
      }

      if (pathname === "/api/admin/categories" && method === "POST") {
        requirePerm(user, "settings.write");
        const body = await readJsonBody(req);
        return sendJson(res, 201, { category: svc.saveCategory(body, null, user, ip) });
      }

      const catIdMatch = pathname.match(/^\/api\/admin\/categories\/([^/]+)$/);
      if (catIdMatch) {
        const catId = decodeURIComponent(catIdMatch[1]);
        if (method === "PUT") {
          requirePerm(user, "settings.write");
          const body = await readJsonBody(req);
          return sendJson(res, 200, { category: svc.saveCategory(body, catId, user, ip) });
        }
        if (method === "DELETE") {
          requirePerm(user, "settings.write");
          return sendJson(res, 200, svc.deleteCategory(catId, user, ip));
        }
      }

      if (pathname === "/api/admin/users" && method === "GET") {
        requirePerm(user, "settings.write");
        return sendJson(res, 200, {
          users: svc.listUsers(),
          allPermissions: svc.ALL_PERMISSIONS,
          roleDefaults: svc.ROLE_DEFAULT_PERMISSIONS
        });
      }

      if (pathname === "/api/admin/users" && method === "POST") {
        requirePerm(user, "settings.write");
        const body = await readJsonBody(req);
        return sendJson(res, 201, { user: svc.saveUser(body, null, user, ip) });
      }

      const usrIdMatch = pathname.match(/^\/api\/admin\/users\/([^/]+)$/);
      if (usrIdMatch) {
        const usrId = decodeURIComponent(usrIdMatch[1]);
        if (method === "PUT") {
          requirePerm(user, "settings.write");
          const body = await readJsonBody(req);
          return sendJson(res, 200, { user: svc.saveUser(body, usrId, user, ip) });
        }
        if (method === "DELETE") {
          requirePerm(user, "settings.write");
          return sendJson(res, 200, svc.deleteUser(usrId, user, ip));
        }
      }

      if (pathname === "/api/admin/audit" && method === "GET") {
        requirePerm(user, "settings.view");
        return sendJson(res, 200, { logs: svc.listAuditLogs(200) });
      }

      throw new HttpError(404, "Ruta administrativa no encontrada.");
    }

    throw new HttpError(404, "Endpoint no encontrado.");
  }

  function handleStatic(req, res, parsedUrl) {
    let pathname = decodeURIComponent(parsedUrl.pathname);
    if (pathname === "/") pathname = "/index.html";
    if (pathname === "/admin") pathname = "/admin.html";
    if (pathname === "/login") pathname = "/login.html";

    // Block private server/database/script files and dotfiles
    const normalized = path.posix.normalize(pathname);
    if (
      normalized.includes("..") ||
      normalized.startsWith("/server") ||
      normalized.startsWith("/data") ||
      normalized === "/server.js" ||
      path.basename(normalized).startsWith(".") ||
      normalized.endsWith(".py") ||
      normalized.endsWith(".db")
    ) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }

    // Protect administrative route /admin.html on the server!
    if (normalized === "/admin.html") {
      const user = getAuthenticatedUser(req);
      if (!user) {
        res.writeHead(302, {
          Location: "/login.html",
          "Cache-Control": "no-store"
        });
        res.end();
        return;
      }
    }

    const filePath = path.join(ROOT_DIR, normalized.replace(/^\/+/, ""));
    if (!filePath.startsWith(ROOT_DIR)) {
      res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Forbidden");
      return;
    }

    fs.stat(filePath, (err, stat) => {
      if (err || !stat.isFile()) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Not found");
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const mime = MIME_TYPES[ext] || "application/octet-stream";
      const headers = {
        "Content-Type": mime,
        "X-Content-Type-Options": "nosniff"
      };
      if (normalized === "/admin.html" || normalized === "/login.html") {
        headers["Cache-Control"] = "no-store";
      }

      res.writeHead(200, headers);
      fs.createReadStream(filePath).pipe(res);
    });
  }

  const server = http.createServer(async (req, res) => {
    try {
      const parsedUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);
      if (parsedUrl.pathname.startsWith("/api/")) {
        await handleApi(req, res, parsedUrl);
      } else {
        handleStatic(req, res, parsedUrl);
      }
    } catch (err) {
      if (err instanceof HttpError) {
        sendJson(res, err.status, { error: err.message });
      } else {
        console.error("[EzustServer] Unhandled error:", err);
        sendJson(res, 500, { error: "Error interno del servidor." });
      }
    }
  });

  return { server, ctx, svc };
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 8000;
  const { server, ctx } = createApp();
  server.listen(port, () => {
    console.log(`[Ezüst Joyas] Servidor activo en http://localhost:${port}`);
    if (ctx.seedInfo.adminBootstrapped) {
      console.log(`[Ezüst Joyas] Usuario administrador inicial creado -> ${ctx.seedInfo.initialEmail} / ${ctx.seedInfo.initialPassword}`);
    }
  });
}

module.exports = { createApp };
