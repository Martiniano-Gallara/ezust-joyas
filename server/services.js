"use strict";

const VALID_ORDER_STATUSES = [
  "pendiente",
  "confirmado",
  "preparando",
  "enviado",
  "entregado",
  "cancelado",
  "devuelto"
];

const VALID_PAYMENT_STATUSES = [
  "pendiente",
  "pagado",
  "reembolsado",
  "fallido"
];

const VALID_CHANNELS = ["tienda_online", "whatsapp", "presencial"];
const RESTORING_STATUSES = new Set(["cancelado", "devuelto"]);

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function createServices(ctx) {
  const {
    db,
    ROLE_DEFAULT_PERMISSIONS,
    ALL_PERMISSIONS,
    nowIso,
    generateId,
    hashPassword,
    verifyPassword,
    hashToken,
    safeJsonParse,
    withTransaction,
    getEffectivePermissions,
    logAudit,
    getSettings
  } = ctx;

  // --------------------------------------------------------------------------
  // Helpers
  // --------------------------------------------------------------------------
  function isPromotionCurrentlyValid(promo, nowStr = nowIso()) {
    if (!promo || !promo.active) return false;
    if (promo.starts_at && nowStr < promo.starts_at) return false;
    if (promo.ends_at && nowStr > promo.ends_at) return false;
    if (promo.max_uses !== null && promo.max_uses !== undefined && promo.uses_count >= promo.max_uses) return false;
    return true;
  }

  function computeAutoPromoForProduct(product, activeAutoPromos) {
    let bestDiscount = 0;
    let appliedPromoName = null;
    const basePrice = Number(product.price_ars ?? product.priceARS) || 0;

    // 1. Product's direct discount_percent
    const directPct = Number(product.discount_percent ?? product.discountPercent) || 0;
    if (directPct > 0) {
      bestDiscount = Math.round(basePrice * (directPct / 100));
    }

    // 2. Active automatic promotions (without coupon_code)
    for (const promo of activeAutoPromos) {
      let applies = false;
      if (promo.scope === "all") applies = true;
      else if (promo.scope === "category" && promo.target_id === product.category) applies = true;
      else if (promo.scope === "product" && promo.target_id === product.id) applies = true;

      if (!applies) continue;

      const disc = promo.type === "percent"
        ? Math.round(basePrice * (Number(promo.value) / 100))
        : Math.min(basePrice, Math.round(Number(promo.value)));

      if (disc > bestDiscount) {
        bestDiscount = disc;
        appliedPromoName = promo.name;
      }
    }

    const finalPrice = Math.max(0, basePrice - bestDiscount);
    const effectivePercent = basePrice > 0 ? Math.round((bestDiscount / basePrice) * 100) : 0;

    return {
      originalPriceARS: basePrice,
      finalPriceARS: finalPrice,
      discountAmountARS: bestDiscount,
      effectiveDiscountPercent: effectivePercent,
      appliedPromoName
    };
  }

  function mapProductRow(row, variants = [], activeAutoPromos = []) {
    const metals = safeJsonParse(row.metals_json, []);
    const sizes = safeJsonParse(row.sizes_json, []);
    const gallery = safeJsonParse(row.gallery_json, []);
    const mappedVariants = variants.map(v => ({
      id: v.id,
      productId: v.product_id,
      sku: v.sku,
      material: v.material,
      size: v.size,
      model: v.model,
      priceDeltaARS: v.price_delta_ars,
      stock: v.stock,
      minStock: v.min_stock,
      active: !!v.active
    }));

    const activeVars = mappedVariants.filter(v => v.active);
    const totalStock = activeVars.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
    const hasLowStock = activeVars.some(v => v.stock > 0 && v.stock <= v.minStock);
    const isOutOfStock = totalStock <= 0;
    const pricing = computeAutoPromoForProduct(row, activeAutoPromos);

    return {
      id: row.id,
      sku: row.sku,
      name: row.name,
      description: row.description,
      category: row.category,
      subcategory: row.subcategory || "",
      priceARS: row.price_ars,
      finalPriceARS: pricing.finalPriceARS,
      discountPercent: row.discount_percent,
      effectiveDiscountPercent: pricing.effectiveDiscountPercent,
      appliedPromoName: pricing.appliedPromoName,
      costARS: row.cost_ars,
      image: row.image,
      hoverImage: row.hover_image,
      gallery: gallery.length ? gallery : [row.image, row.hover_image].filter(Boolean),
      metals,
      sizes,
      badge: row.badge || "",
      featured: !!row.featured,
      isNew: !!row.is_new,
      active: !!row.active,
      minStock: row.min_stock,
      totalStock,
      hasLowStock,
      isOutOfStock,
      variants: mappedVariants,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  function getAllProductsMapped({ onlyPublished = false } = {}) {
    const sql = onlyPublished
      ? "SELECT * FROM products WHERE active = 1 ORDER BY featured DESC, is_new DESC, created_at ASC"
      : "SELECT * FROM products ORDER BY featured DESC, created_at DESC";
    const productRows = db.prepare(sql).all();
    const variantRows = db.prepare("SELECT * FROM product_variants ORDER BY id ASC").all();
    const variantsByProduct = new Map();
    for (const v of variantRows) {
      if (!variantsByProduct.has(v.product_id)) variantsByProduct.set(v.product_id, []);
      variantsByProduct.get(v.product_id).push(v);
    }

    const now = nowIso();
    const activeAutoPromos = db
      .prepare("SELECT * FROM promotions WHERE active = 1 AND (coupon_code IS NULL OR coupon_code = '')")
      .all()
      .filter(p => isPromotionCurrentlyValid(p, now));

    return productRows.map(r => mapProductRow(r, variantsByProduct.get(r.id) || [], activeAutoPromos));
  }

  function getProductMappedById(id) {
    const row = db.prepare("SELECT * FROM products WHERE id = ?").get(id);
    if (!row) return null;
    const vars = db.prepare("SELECT * FROM product_variants WHERE product_id = ? ORDER BY id ASC").all(id);
    const now = nowIso();
    const activeAutoPromos = db
      .prepare("SELECT * FROM promotions WHERE active = 1 AND (coupon_code IS NULL OR coupon_code = '')")
      .all()
      .filter(p => isPromotionCurrentlyValid(p, now));
    return mapProductRow(row, vars, activeAutoPromos);
  }

  // --------------------------------------------------------------------------
  // Authentication & Sessions
  // --------------------------------------------------------------------------
  function login(email, password, userAgent = "", ipAddress = "") {
    if (!email || !password) {
      throw new HttpError(400, "Ingresá tu email y contraseña.");
    }
    const cleanEmail = String(email).trim().toLowerCase();
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(cleanEmail);
    if (!user || !user.active || !verifyPassword(password, user.password_hash)) {
      logAudit({
        userName: cleanEmail,
        userRole: "anonymous",
        action: "Intento de Login Fallido",
        entityType: "seguridad",
        details: `Intento fallido para ${cleanEmail}`,
        ipAddress
      });
      throw new HttpError(401, "Credenciales inválidas o usuario inactivo.");
    }

    const token = require("node:crypto").randomBytes(32).toString("hex");
    const tokenHash = hashToken(token);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const now = nowIso();

    db.prepare(`
      INSERT INTO sessions (token_hash, user_id, expires_at, created_at, user_agent)
      VALUES (?, ?, ?, ?, ?)
    `).run(tokenHash, user.id, expiresAt, now, String(userAgent).slice(0, 200));

    db.prepare("UPDATE users SET last_login_at = ? WHERE id = ?").run(now, user.id);

    const permissions = getEffectivePermissions(user);
    logAudit({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: "Inicio de Sesión",
      entityType: "seguridad",
      entityId: user.id,
      details: `Acceso autorizado al panel administrativo`,
      ipAddress
    });

    return {
      token,
      expiresAt,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        permissions
      }
    };
  }

  function getSessionUser(token) {
    if (!token) return null;
    const tokenHash = hashToken(token);
    const row = db.prepare(`
      SELECT s.expires_at, u.*
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ?
    `).get(tokenHash);

    if (!row) return null;
    if (row.expires_at < nowIso() || !row.active) {
      db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash);
      return null;
    }

    return {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      active: !!row.active,
      permissions: getEffectivePermissions(row)
    };
  }

  function logout(token, ipAddress = "") {
    if (!token) return;
    const user = getSessionUser(token);
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
    if (user) {
      logAudit({
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: "Cierre de Sesión",
        entityType: "seguridad",
        entityId: user.id,
        details: "Sesión cerrada manualmente",
        ipAddress
      });
    }
  }

  // --------------------------------------------------------------------------
  // Storefront Bootstrap & Coupons
  // --------------------------------------------------------------------------
  function getStoreBootstrap() {
    const settings = getSettings();
    const categories = db
      .prepare("SELECT * FROM categories WHERE active = 1 ORDER BY sort_order ASC, name ASC")
      .all()
      .map(c => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
        subcategories: safeJsonParse(c.subcategories_json, [])
      }));

    const products = getAllProductsMapped({ onlyPublished: true });
    const now = nowIso();
    const activePromotions = db
      .prepare("SELECT id, name, type, value, scope, target_id, coupon_code, min_purchase_ars, starts_at, ends_at FROM promotions WHERE active = 1")
      .all()
      .filter(p => isPromotionCurrentlyValid({ ...p, active: 1, uses_count: 0, max_uses: null }, now));

    return {
      store: {
        storeName: settings.storeName,
        subtitle: settings.subtitle,
        address: settings.address,
        phone: settings.phone,
        whatsappNumber: settings.whatsappNumber,
        email: settings.email,
        instagram: settings.instagram,
        defaultCurrency: settings.defaultCurrency,
        currencies: settings.currencies,
        paymentMethods: (settings.paymentMethods || []).filter(m => m.active),
        shippingMethods: (settings.shippingMethods || []).filter(m => m.active)
      },
      categories,
      products,
      promotions: activePromotions
    };
  }

  function evaluateCoupon(code, itemsInput = [], subtotalOverride = null) {
    const cleanCode = String(code || "").trim().toUpperCase();
    if (!cleanCode) throw new HttpError(400, "Ingresá un código promocional.");

    const promo = db.prepare("SELECT * FROM promotions WHERE UPPER(coupon_code) = ?").get(cleanCode);
    if (!promo || !isPromotionCurrentlyValid(promo)) {
      throw new HttpError(400, "El cupón no es válido, expiró o alcanzó el límite de usos.");
    }

    let eligibleSubtotal = 0;
    let totalSubtotal = 0;

    if (Array.isArray(itemsInput) && itemsInput.length > 0) {
      for (const it of itemsInput) {
        const lineTotal = Number(it.lineSubtotalARS ?? (it.unitPriceARS * it.quantity)) || 0;
        totalSubtotal += lineTotal;
        if (
          promo.scope === "all" ||
          (promo.scope === "category" && promo.target_id === it.category) ||
          (promo.scope === "product" && promo.target_id === it.productId)
        ) {
          eligibleSubtotal += lineTotal;
        }
      }
    } else if (subtotalOverride !== null) {
      totalSubtotal = Number(subtotalOverride) || 0;
      eligibleSubtotal = promo.scope === "all" ? totalSubtotal : 0;
    }

    if (totalSubtotal < (promo.min_purchase_ars || 0)) {
      throw new HttpError(400, `Este cupón requiere una compra mínima de $${Number(promo.min_purchase_ars).toLocaleString("es-AR")}.`);
    }
    if (eligibleSubtotal <= 0) {
      throw new HttpError(400, "El cupón no aplica a los productos seleccionados.");
    }

    const discountARS = promo.type === "percent"
      ? Math.round(eligibleSubtotal * (Number(promo.value) / 100))
      : Math.min(eligibleSubtotal, Math.round(Number(promo.value)));

    return {
      valid: true,
      promotion: {
        id: promo.id,
        name: promo.name,
        code: promo.coupon_code,
        type: promo.type,
        value: promo.value,
        scope: promo.scope,
        targetId: promo.target_id
      },
      discountARS
    };
  }

  // --------------------------------------------------------------------------
  // Products & Variants CRUD
  // --------------------------------------------------------------------------
  function validateAndNormalizeProduct(payload, existingId = null) {
    const name = String(payload.name || "").trim();
    if (!name || name.length < 2) throw new HttpError(400, "El nombre del producto es obligatorio.");

    const category = String(payload.category || "").trim().toLowerCase();
    if (!category) throw new HttpError(400, "La categoría es obligatoria.");

    const priceARS = Math.round(Number(payload.priceARS));
    if (!Number.isFinite(priceARS) || priceARS < 0) {
      throw new HttpError(400, "El precio debe ser un número válido mayor o igual a 0.");
    }

    const costARS = Math.round(Number(payload.costARS) || 0);
    if (costARS < 0) throw new HttpError(400, "El costo no puede ser negativo.");

    const discountPercent = Math.min(95, Math.max(0, Number(payload.discountPercent) || 0));
    const minStock = Math.max(0, Math.round(Number(payload.minStock ?? 3)));

    let sku = String(payload.sku || "").trim().toUpperCase();
    if (!sku) {
      const catCode = category.substring(0, 3).toUpperCase().padEnd(3, "X");
      sku = `EZ-${catCode}-${Math.floor(100 + Math.random() * 900)}`;
    }

    // Check SKU uniqueness across other products
    const conflict = db
      .prepare("SELECT id FROM products WHERE sku = ? AND (? IS NULL OR id != ?)")
      .get(sku, existingId, existingId);
    if (conflict) throw new HttpError(409, `El SKU "${sku}" ya está asignado a otro producto.`);

    const gallery = Array.isArray(payload.gallery)
      ? payload.gallery.map(s => String(s).trim()).filter(Boolean)
      : [];
    const image = String(payload.image || gallery[0] || "assets/products_hq/ez-real-01_main.jpg").trim();
    const hoverImage = String(payload.hoverImage || gallery[1] || image).trim();
    const normalizedGallery = gallery.length ? gallery : Array.from(new Set([image, hoverImage].filter(Boolean)));

    const variantsInput = Array.isArray(payload.variants) ? payload.variants : [];
    const normalizedVariants = [];
    const seenSkus = new Set();

    if (variantsInput.length > 0) {
      variantsInput.forEach((v, idx) => {
        const material = String(v.material || "Plata 925").trim();
        const size = String(v.size || "Única").trim();
        const model = String(v.model || "Estándar").trim();
        const stock = Math.max(0, Math.round(Number(v.stock) || 0));
        const vMinStock = Math.max(0, Math.round(Number(v.minStock ?? minStock)));
        const priceDeltaARS = Math.round(Number(v.priceDeltaARS) || 0);
        let vSku = String(v.sku || "").trim().toUpperCase();
        if (!vSku) {
          const sCode = size.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 6) || `V${idx + 1}`;
          vSku = `${sku}-${sCode}-${idx + 1}`;
        }
        if (seenSkus.has(vSku)) vSku = `${vSku}-${idx + 1}`;
        seenSkus.add(vSku);

        normalizedVariants.push({
          id: v.id ? String(v.id) : null,
          sku: vSku,
          material,
          size,
          model,
          priceDeltaARS,
          stock,
          minStock: vMinStock,
          active: v.active !== false ? 1 : 0
        });
      });
    } else {
      const metalsArr = Array.isArray(payload.metals) && payload.metals.length
        ? payload.metals
        : ["Plata 925"];
      const sizesArr = Array.isArray(payload.sizes) && payload.sizes.length
        ? payload.sizes
        : ["Única"];
      const defaultStock = Math.max(0, Math.round(Number(payload.stock) || 0));
      sizesArr.forEach((sz, idx) => {
        const cleanSz = String(sz).trim() || "Única";
        const sCode = cleanSz.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 6) || `V${idx + 1}`;
        normalizedVariants.push({
          id: null,
          sku: `${sku}-${sCode}`,
          material: String(metalsArr[0] || "Plata 925").trim(),
          size: cleanSz,
          model: "Original Atelier",
          priceDeltaARS: 0,
          stock: defaultStock,
          minStock,
          active: 1
        });
      });
    }

    const metals = Array.from(new Set([
      ...(Array.isArray(payload.metals) ? payload.metals.map(m => String(m).trim()).filter(Boolean) : []),
      ...normalizedVariants.map(v => v.material)
    ]));
    const sizes = Array.from(new Set(normalizedVariants.map(v => v.size)));

    return {
      sku,
      name,
      description: String(payload.description || "").trim(),
      category,
      subcategory: String(payload.subcategory || "").trim(),
      priceARS,
      discountPercent,
      costARS,
      image,
      hoverImage,
      gallery: normalizedGallery,
      metals,
      sizes,
      badge: String(payload.badge || "").trim(),
      featured: payload.featured ? 1 : 0,
      isNew: payload.isNew ? 1 : 0,
      active: payload.active !== false ? 1 : 0,
      minStock,
      variants: normalizedVariants
    };
  }

  function createProduct(payload, actor, ipAddress = "") {
    const data = validateAndNormalizeProduct(payload, null);
    const id = generateId("ez-prod");
    const now = nowIso();

    withTransaction(() => {
      db.prepare(`
        INSERT INTO products (
          id, sku, name, description, category, subcategory,
          price_ars, discount_percent, cost_ars, image, hover_image,
          gallery_json, metals_json, sizes_json, badge, featured, is_new,
          active, min_stock, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        data.sku,
        data.name,
        data.description,
        data.category,
        data.subcategory,
        data.priceARS,
        data.discountPercent,
        data.costARS,
        data.image,
        data.hoverImage,
        JSON.stringify(data.gallery),
        JSON.stringify(data.metals),
        JSON.stringify(data.sizes),
        data.badge,
        data.featured,
        data.isNew,
        data.active,
        data.minStock,
        now,
        now
      );

      const insVar = db.prepare(`
        INSERT INTO product_variants (id, product_id, sku, material, size, model, price_delta_ars, stock, min_stock, active)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const insMov = db.prepare(`
        INSERT INTO inventory_movements (
          id, product_id, variant_id, product_name, variant_label, sku, type,
          quantity_delta, previous_stock, new_stock, reason, user_id, user_name, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, 'ENTRADA', ?, 0, ?, 'Stock inicial al crear producto', ?, ?, ?)
      `);

      for (const v of data.variants) {
        const varId = generateId("var");
        insVar.run(varId, id, v.sku, v.material, v.size, v.model, v.priceDeltaARS, v.stock, v.minStock, v.active);
        if (v.stock > 0) {
          insMov.run(
            generateId("inv"),
            id,
            varId,
            data.name,
            `${v.material} / ${v.size} / ${v.model}`,
            v.sku,
            v.stock,
            v.stock,
            actor.id,
            actor.name,
            now
          );
        }
      }

      logAudit({
        userId: actor.id,
        userName: actor.name,
        userRole: actor.role,
        action: "Producto Creado",
        entityType: "productos",
        entityId: id,
        details: `Alta de "${data.name}" (SKU: ${data.sku}) con ${data.variants.length} variante(s)`,
        ipAddress
      });
    });

    return getProductMappedById(id);
  }

  function updateProduct(id, payload, actor, ipAddress = "") {
    const existing = db.prepare("SELECT * FROM products WHERE id = ?").get(id);
    if (!existing) throw new HttpError(404, "Producto no encontrado.");

    const data = validateAndNormalizeProduct(payload, id);
    const now = nowIso();

    withTransaction(() => {
      db.prepare(`
        UPDATE products SET
          sku = ?, name = ?, description = ?, category = ?, subcategory = ?,
          price_ars = ?, discount_percent = ?, cost_ars = ?, image = ?, hover_image = ?,
          gallery_json = ?, metals_json = ?, sizes_json = ?, badge = ?, featured = ?, is_new = ?,
          active = ?, min_stock = ?, updated_at = ?
        WHERE id = ?
      `).run(
        data.sku,
        data.name,
        data.description,
        data.category,
        data.subcategory,
        data.priceARS,
        data.discountPercent,
        data.costARS,
        data.image,
        data.hoverImage,
        JSON.stringify(data.gallery),
        JSON.stringify(data.metals),
        JSON.stringify(data.sizes),
        data.badge,
        data.featured,
        data.isNew,
        data.active,
        data.minStock,
        now,
        id
      );

      const existingVars = db.prepare("SELECT * FROM product_variants WHERE product_id = ?").all(id);
      const existingById = new Map(existingVars.map(v => [v.id, v]));
      const keptIds = new Set();

      for (const v of data.variants) {
        if (v.id && existingById.has(v.id)) {
          const prev = existingById.get(v.id);
          keptIds.add(v.id);
          db.prepare(`
            UPDATE product_variants SET
              sku = ?, material = ?, size = ?, model = ?, price_delta_ars = ?, stock = ?, min_stock = ?, active = ?
            WHERE id = ?
          `).run(v.sku, v.material, v.size, v.model, v.priceDeltaARS, v.stock, v.minStock, v.active, v.id);

          if (prev.stock !== v.stock) {
            db.prepare(`
              INSERT INTO inventory_movements (
                id, product_id, variant_id, product_name, variant_label, sku, type,
                quantity_delta, previous_stock, new_stock, reason, user_id, user_name, created_at
              ) VALUES (?, ?, ?, ?, ?, ?, 'AJUSTE', ?, ?, ?, 'Edición desde catálogo', ?, ?, ?)
            `).run(
              generateId("inv"),
              id,
              v.id,
              data.name,
              `${v.material} / ${v.size} / ${v.model}`,
              v.sku,
              v.stock - prev.stock,
              prev.stock,
              v.stock,
              actor.id,
              actor.name,
              now
            );
          }
        } else {
          const newVarId = generateId("var");
          keptIds.add(newVarId);
          db.prepare(`
            INSERT INTO product_variants (id, product_id, sku, material, size, model, price_delta_ars, stock, min_stock, active)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(newVarId, id, v.sku, v.material, v.size, v.model, v.priceDeltaARS, v.stock, v.minStock, v.active);

          if (v.stock > 0) {
            db.prepare(`
              INSERT INTO inventory_movements (
                id, product_id, variant_id, product_name, variant_label, sku, type,
                quantity_delta, previous_stock, new_stock, reason, user_id, user_name, created_at
              ) VALUES (?, ?, ?, ?, ?, ?, 'ENTRADA', ?, 0, ?, 'Nueva variante añadida', ?, ?, ?)
            `).run(
              generateId("inv"),
              id,
              newVarId,
              data.name,
              `${v.material} / ${v.size} / ${v.model}`,
              v.sku,
              v.stock,
              v.stock,
              actor.id,
              actor.name,
              now
            );
          }
        }
      }

      for (const oldVar of existingVars) {
        if (!keptIds.has(oldVar.id)) {
          db.prepare("DELETE FROM product_variants WHERE id = ?").run(oldVar.id);
        }
      }

      logAudit({
        userId: actor.id,
        userName: actor.name,
        userRole: actor.role,
        action: "Producto Actualizado",
        entityType: "productos",
        entityId: id,
        details: `Actualización de "${data.name}" (SKU: ${data.sku})`,
        ipAddress
      });
    });

    return getProductMappedById(id);
  }

  function patchProductFlags(id, flags, actor, ipAddress = "") {
    const existing = db.prepare("SELECT * FROM products WHERE id = ?").get(id);
    if (!existing) throw new HttpError(404, "Producto no encontrado.");

    const active = flags.active !== undefined ? (flags.active ? 1 : 0) : existing.active;
    const featured = flags.featured !== undefined ? (flags.featured ? 1 : 0) : existing.featured;
    const isNew = flags.isNew !== undefined ? (flags.isNew ? 1 : 0) : existing.is_new;

    db.prepare("UPDATE products SET active = ?, featured = ?, is_new = ?, updated_at = ? WHERE id = ?")
      .run(active, featured, isNew, nowIso(), id);

    logAudit({
      userId: actor.id,
      userName: actor.name,
      userRole: actor.role,
      action: "Estado de Producto",
      entityType: "productos",
      entityId: id,
      details: `${existing.name}: publicado=${!!active}, destacado=${!!featured}, novedad=${!!isNew}`,
      ipAddress
    });

    return getProductMappedById(id);
  }

  function deleteProduct(id, actor, ipAddress = "") {
    const existing = db.prepare("SELECT * FROM products WHERE id = ?").get(id);
    if (!existing) throw new HttpError(404, "Producto no encontrado.");

    withTransaction(() => {
      db.prepare("DELETE FROM products WHERE id = ?").run(id);
      logAudit({
        userId: actor.id,
        userName: actor.name,
        userRole: actor.role,
        action: "Producto Eliminado",
        entityType: "productos",
        entityId: id,
        details: `Eliminado "${existing.name}" (SKU: ${existing.sku})`,
        ipAddress
      });
    });

    return { deleted: true, id };
  }

  // --------------------------------------------------------------------------
  // Inventory & Stock Movements
  // --------------------------------------------------------------------------
  function getInventoryOverview() {
    const products = getAllProductsMapped({ onlyPublished: false });
    const variants = [];
    for (const p of products) {
      for (const v of p.variants) {
        variants.push({
          ...v,
          productName: p.name,
          category: p.category,
          image: p.image,
          priceARS: p.priceARS + (v.priceDeltaARS || 0),
          productActive: p.active
        });
      }
    }

    const movements = db
      .prepare("SELECT * FROM inventory_movements ORDER BY created_at DESC LIMIT 300")
      .all()
      .map(m => ({
        id: m.id,
        productId: m.product_id,
        variantId: m.variant_id,
        productName: m.product_name,
        variantLabel: m.variant_label,
        sku: m.sku,
        type: m.type,
        quantityDelta: m.quantity_delta,
        previousStock: m.previous_stock,
        newStock: m.new_stock,
        reason: m.reason,
        referenceId: m.reference_id,
        userName: m.user_name,
        createdAt: m.created_at
      }));

    return { variants, movements };
  }

  function recordInventoryMovement({ variantId, productId, type, quantity, newStockExact, minStock, reason }, actor, ipAddress = "") {
    const cleanType = String(type || "").toUpperCase();
    if (!["ENTRADA", "SALIDA", "AJUSTE"].includes(cleanType)) {
      throw new HttpError(400, "Tipo de movimiento inválido (ENTRADA, SALIDA o AJUSTE).");
    }

    return withTransaction(() => {
      let variant = variantId
        ? db.prepare("SELECT * FROM product_variants WHERE id = ?").get(variantId)
        : null;
      if (!variant && productId) {
        variant = db.prepare("SELECT * FROM product_variants WHERE product_id = ? ORDER BY id ASC LIMIT 1").get(productId);
      }
      if (!variant) throw new HttpError(404, "Variante de producto no encontrada.");

      const prod = db.prepare("SELECT * FROM products WHERE id = ?").get(variant.product_id);
      if (!prod) throw new HttpError(404, "Producto no encontrado.");

      const prevStock = variant.stock;
      let nextStock = prevStock;
      let delta = 0;

      if (cleanType === "AJUSTE") {
        if (newStockExact !== undefined && newStockExact !== null && newStockExact !== "") {
          nextStock = Math.max(0, Math.round(Number(newStockExact)));
          delta = nextStock - prevStock;
        } else {
          delta = Math.round(Number(quantity) || 0);
          nextStock = Math.max(0, prevStock + delta);
        }
      } else if (cleanType === "ENTRADA") {
        const qty = Math.round(Number(quantity));
        if (!Number.isFinite(qty) || qty <= 0) throw new HttpError(400, "La cantidad de entrada debe ser mayor a 0.");
        delta = qty;
        nextStock = prevStock + qty;
      } else if (cleanType === "SALIDA") {
        const qty = Math.round(Number(quantity));
        if (!Number.isFinite(qty) || qty <= 0) throw new HttpError(400, "La cantidad de salida debe ser mayor a 0.");
        if (prevStock < qty) {
          throw new HttpError(409, `Stock insuficiente en ${variant.sku} (actual: ${prevStock}, solicitado: ${qty}).`);
        }
        delta = -qty;
        nextStock = prevStock - qty;
      }

      const nextMinStock = minStock !== undefined && minStock !== null && minStock !== ""
        ? Math.max(0, Math.round(Number(minStock)))
        : variant.min_stock;

      const now = nowIso();
      db.prepare("UPDATE product_variants SET stock = ?, min_stock = ? WHERE id = ?")
        .run(nextStock, nextMinStock, variant.id);
      db.prepare("UPDATE products SET updated_at = ? WHERE id = ?").run(now, prod.id);

      const movId = generateId("inv");
      const label = `${variant.material} / ${variant.size} / ${variant.model}`;
      db.prepare(`
        INSERT INTO inventory_movements (
          id, product_id, variant_id, product_name, variant_label, sku, type,
          quantity_delta, previous_stock, new_stock, reason, user_id, user_name, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        movId,
        prod.id,
        variant.id,
        prod.name,
        label,
        variant.sku,
        cleanType,
        delta,
        prevStock,
        nextStock,
        String(reason || "Movimiento manual de inventario").trim(),
        actor.id,
        actor.name,
        now
      );

      logAudit({
        userId: actor.id,
        userName: actor.name,
        userRole: actor.role,
        action: `Stock ${cleanType}`,
        entityType: "inventario",
        entityId: variant.id,
        details: `${prod.name} (${variant.sku}): ${prevStock} → ${nextStock} (${delta >= 0 ? "+" : ""}${delta}) · ${reason || "Sin motivo"}`,
        ipAddress
      });

      return {
        movementId: movId,
        variantId: variant.id,
        previousStock: prevStock,
        newStock: nextStock,
        minStock: nextMinStock
      };
    });
  }

  function updateVariantMinStock(variantId, minStock, actor, ipAddress = "") {
    const val = Math.max(0, Math.round(Number(minStock)));
    if (!Number.isFinite(val)) throw new HttpError(400, "Stock mínimo inválido.");

    const variant = db.prepare("SELECT * FROM product_variants WHERE id = ?").get(variantId);
    if (!variant) throw new HttpError(404, "Variante no encontrada.");

    db.prepare("UPDATE product_variants SET min_stock = ? WHERE id = ?").run(val, variantId);
    logAudit({
      userId: actor.id,
      userName: actor.name,
      userRole: actor.role,
      action: "Alerta de Stock Mínimo",
      entityType: "inventario",
      entityId: variantId,
      details: `Stock mínimo de ${variant.sku} configurado en ${val} u.`,
      ipAddress
    });
    return { variantId, minStock: val };
  }

  // --------------------------------------------------------------------------
  // Customers
  // --------------------------------------------------------------------------
  function upsertCustomerFromOrder({ customerId, name, phone, email, address }) {
    const now = nowIso();
    const cleanPhone = String(phone || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanName = String(name || "").trim();

    if (customerId) {
      const existing = db.prepare("SELECT * FROM customers WHERE id = ?").get(customerId);
      if (existing) return existing.id;
    }

    if (cleanPhone || cleanEmail) {
      const match = db.prepare(`
        SELECT * FROM customers
        WHERE (? != '' AND phone = ?) OR (? != '' AND LOWER(email) = ?)
        LIMIT 1
      `).get(cleanPhone, cleanPhone, cleanEmail, cleanEmail);

      if (match) {
        db.prepare(`
          UPDATE customers SET
            name = COALESCE(NULLIF(?, ''), name),
            phone = COALESCE(NULLIF(?, ''), phone),
            email = COALESCE(NULLIF(?, ''), email),
            address = COALESCE(NULLIF(?, ''), address),
            updated_at = ?
          WHERE id = ?
        `).run(cleanName, cleanPhone, cleanEmail, String(address || "").trim(), now, match.id);
        return match.id;
      }
    }

    const newId = generateId("cust");
    db.prepare(`
      INSERT INTO customers (id, name, email, phone, address, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(newId, cleanName || "Cliente", cleanEmail, cleanPhone, String(address || "").trim(), now, now);
    return newId;
  }

  function normalizePhoneDigits(phone) {
    return String(phone || "").replace(/\D+/g, "");
  }

  function formatStampDDMM(isoStr) {
    const d = isoStr ? new Date(isoStr) : new Date();
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    return `${dd}/${mm}`;
  }

  function generateUniqueCardNumber() {
    for (let i = 0; i < 30; i += 1) {
      const b3 = String(Math.floor(1000 + Math.random() * 9000));
      const b4 = String(Math.floor(1000 + Math.random() * 9000));
      const candidate = `1234 4558 ${b3} ${b4}`;
      if (!db.prepare("SELECT id FROM loyalty_cards WHERE card_number = ?").get(candidate)) {
        return candidate;
      }
    }
    return `1234 4558 ${String(Date.now()).slice(-4)} ${String(Math.floor(1000 + Math.random() * 9000))}`;
  }

  function getLoyaltyDiscountForStampCount(count) {
    if (count === 2) return 10;
    if (count === 5) return 15;
    if (count === 9) return 25;
    return 0;
  }

  function getNextMilestoneText(count) {
    if (count < 2) {
      const rem = 2 - count;
      return `Te ${rem === 1 ? "falta 1 compra" : `faltan ${rem} compras`} para desbloquear 10% OFF`;
    }
    if (count === 2) return "¡Tenés 10% OFF desbloqueado para tu próxima compra!";
    if (count < 5) {
      const rem = 5 - count;
      return `Te ${rem === 1 ? "falta 1 compra" : `faltan ${rem} compras`} para desbloquear 15% OFF`;
    }
    if (count === 5) return "¡Tenés 15% OFF desbloqueado para tu próxima compra!";
    if (count < 9) {
      const rem = 9 - count;
      return `Te ${rem === 1 ? "falta 1 compra" : `faltan ${rem} compras`} para desbloquear 25% OFF`;
    }
    if (count === 9) return "¡Tenés 25% OFF desbloqueado para tu próxima compra!";
    return "¡Completaste los 10 sellos VIP!";
  }

  function computeUpcomingReminder(birthday, specialDates = []) {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const daysUntilMonthDay = (month1to12, day) => {
      let target = new Date(now.getFullYear(), month1to12 - 1, day);
      if (target < todayStart) target = new Date(now.getFullYear() + 1, month1to12 - 1, day);
      return Math.round((target - todayStart) / 86400000);
    };

    if (birthday && /^\d{4}-\d{2}-\d{2}$/.test(birthday)) {
      const [, mm, dd] = birthday.split("-").map(Number);
      const diff = daysUntilMonthDay(mm, dd);
      if (diff === 0) return { type: "birthday", label: "¡Hoy es tu cumpleaños! Tenés un mimo VIP esperándote." };
      if (diff <= 10) return { type: "birthday", label: `¡Faltan ${diff} días para tu cumpleaños! Elegí tu regalo VIP.` };
    }
    if (specialDates.includes("dia_mujer")) {
      const diff = daysUntilMonthDay(3, 8);
      if (diff <= 10) return { type: "dia_mujer", label: "¡Se acerca el Día de la Mujer! Descubrí piezas pensadas para vos." };
    }
    if (specialDates.includes("dia_madre")) {
      // 3rd Sunday of October in Argentina
      const oct1 = new Date(now.getFullYear(), 9, 1);
      const firstSun = 1 + ((7 - oct1.getDay()) % 7);
      const thirdSun = firstSun + 14;
      const diff = daysUntilMonthDay(10, thirdSun);
      if (diff <= 14) return { type: "dia_madre", label: "¡Se acerca el Día de la Madre! Sorprendé con una joya eterna." };
    }
    return null;
  }

  function mapLoyaltyCard(row) {
    if (!row) return null;
    let stamps = [];
    try {
      stamps = JSON.parse(row.stamps_json || "[]");
      if (!Array.isArray(stamps)) stamps = [];
    } catch {
      stamps = [];
    }
    const cust = db.prepare("SELECT birthday, special_dates_json FROM customers WHERE id = ?").get(row.customer_id);
    let specialDates = [];
    try {
      specialDates = JSON.parse(cust?.special_dates_json || "[]");
      if (!Array.isArray(specialDates)) specialDates = [];
    } catch {
      specialDates = [];
    }
    const birthday = cust?.birthday || "";
    const stampCount = stamps.length;
    const unlockedDiscountPercent = getLoyaltyDiscountForStampCount(stampCount);
    return {
      id: row.id,
      customerId: row.customer_id,
      cardNumber: row.card_number,
      holderName: row.holder_name || "",
      phone: row.phone || "",
      email: row.email || "",
      birthday,
      specialDates,
      points: Number(row.points) || 0,
      stamps,
      stampCount,
      unlockedDiscountPercent,
      nextMilestoneText: getNextMilestoneText(stampCount),
      upcomingReminder: computeUpcomingReminder(birthday, specialDates),
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  function getOrCreateLoyaltyCardForCustomer(customerId, { name = "", phone = "", email = "" } = {}) {
    const existing = db.prepare("SELECT * FROM loyalty_cards WHERE customer_id = ?").get(customerId);
    const now = nowIso();
    if (existing) {
      db.prepare(`
        UPDATE loyalty_cards SET
          holder_name = COALESCE(NULLIF(?, ''), holder_name),
          phone = COALESCE(NULLIF(?, ''), phone),
          email = COALESCE(NULLIF(?, ''), email),
          updated_at = ?
        WHERE id = ?
      `).run(String(name || "").trim(), String(phone || "").trim(), String(email || "").trim().toLowerCase(), now, existing.id);
      return mapLoyaltyCard(db.prepare("SELECT * FROM loyalty_cards WHERE id = ?").get(existing.id));
    }

    const id = generateId("loy");
    const cardNumber = generateUniqueCardNumber();
    db.prepare(`
      INSERT INTO loyalty_cards (id, customer_id, card_number, holder_name, phone, email, stamps_json, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, '[]', ?, ?)
    `).run(id, customerId, cardNumber, String(name || "").trim(), String(phone || "").trim(), String(email || "").trim().toLowerCase(), now, now);
    return mapLoyaltyCard(db.prepare("SELECT * FROM loyalty_cards WHERE id = ?").get(id));
  }

  function stampCustomerLoyaltyCard(customerId, { name = "", phone = "", email = "", orderId = "", createdAt = "", orderTotalARS = 0 } = {}) {
    const card = getOrCreateLoyaltyCardForCustomer(customerId, { name, phone, email });
    const now = createdAt || nowIso();
    let stamps = Array.isArray(card.stamps) ? [...card.stamps] : [];
    if (stamps.length >= 10) {
      stamps = [];
    }
    stamps.push({
      index: stamps.length,
      date: formatStampDDMM(now),
      orderId: String(orderId || ""),
      createdAt: now
    });
    const earnedPoints = Math.max(10, Math.floor((Number(orderTotalARS) || 0) / 1000));
    const nextPoints = (Number(card.points) || 0) + earnedPoints;
    db.prepare("UPDATE loyalty_cards SET stamps_json = ?, points = ?, updated_at = ? WHERE id = ?")
      .run(JSON.stringify(stamps), nextPoints, nowIso(), card.id);
    return mapLoyaltyCard(db.prepare("SELECT * FROM loyalty_cards WHERE id = ?").get(card.id));
  }

  function lookupLoyaltyCard({ query = "", phone = "", email = "", cardNumber = "" } = {}) {
    const raw = String(query || "").trim();
    const cleanPhone = normalizePhoneDigits(phone || (raw && !raw.includes("@") ? raw : ""));
    const cleanEmail = String(email || (raw.includes("@") ? raw : "")).trim().toLowerCase();
    const cleanCardDigits = normalizePhoneDigits(cardNumber || raw);

    const allCards = db.prepare("SELECT * FROM loyalty_cards ORDER BY updated_at DESC").all();
    const found = allCards.find(c => {
      if (cleanCardDigits.length >= 12 && normalizePhoneDigits(c.card_number) === cleanCardDigits) return true;
      if (cleanEmail && String(c.email || "").trim().toLowerCase() === cleanEmail) return true;
      if (cleanPhone.length >= 6) {
        const cardDigits = normalizePhoneDigits(c.phone);
        if (cardDigits && (cardDigits === cleanPhone || cardDigits.endsWith(cleanPhone) || cleanPhone.endsWith(cardDigits))) {
          return true;
        }
      }
      return false;
    });

    return found ? mapLoyaltyCard(found) : null;
  }

  function registerLoyaltyCard({ contact = "", name = "", phone = "", email = "", birthday = "", specialDates = [] } = {}) {
    const cleanPhone = String(phone || (!String(contact).includes("@") ? contact : "")).trim();
    const cleanEmail = String(email || (String(contact).includes("@") ? contact : "")).trim().toLowerCase();
    const cleanName = String(name || "").trim();
    if (!cleanPhone && !cleanEmail) {
      throw new HttpError(400, "Ingresá tu WhatsApp o correo electrónico.");
    }
    const cleanBirthday = String(birthday || "").trim();
    const cleanDates = Array.isArray(specialDates) ? specialDates.map(s => String(s).trim()).filter(Boolean) : [];

    const existing = lookupLoyaltyCard({ phone: cleanPhone, email: cleanEmail, query: contact });
    let customerId = existing ? existing.customerId : null;
    if (!customerId) {
      customerId = upsertCustomerFromOrder({
        name: cleanName || "Clienta VIP",
        phone: cleanPhone,
        email: cleanEmail
      });
    } else {
      db.prepare(`
        UPDATE customers SET
          name = COALESCE(NULLIF(?, ''), name),
          phone = COALESCE(NULLIF(?, ''), phone),
          email = COALESCE(NULLIF(?, ''), email),
          updated_at = ?
        WHERE id = ?
      `).run(cleanName, cleanPhone, cleanEmail, nowIso(), customerId);
    }

    if (cleanBirthday) {
      db.prepare("UPDATE customers SET birthday = ?, updated_at = ? WHERE id = ?").run(cleanBirthday, nowIso(), customerId);
    }
    if (cleanDates.length > 0) {
      db.prepare("UPDATE customers SET special_dates_json = ?, updated_at = ? WHERE id = ?").run(JSON.stringify(cleanDates), nowIso(), customerId);
    }

    const card = getOrCreateLoyaltyCardForCustomer(customerId, {
      name: cleanName || "Clienta VIP",
      phone: cleanPhone,
      email: cleanEmail
    });
    if (!existing && Number(card.points) === 0) {
      db.prepare("UPDATE loyalty_cards SET points = 20, updated_at = ? WHERE id = ?").run(nowIso(), card.id);
    }
    return mapLoyaltyCard(db.prepare("SELECT * FROM loyalty_cards WHERE id = ?").get(card.id));
  }

  function listCustomers({ search = "", filter = "all" } = {}) {
    const rows = db.prepare(`
      SELECT
        c.*,
        l.card_number AS loyalty_card_number,
        l.points AS loyalty_points,
        l.stamps_json AS loyalty_stamps_json,
        COUNT(CASE WHEN o.order_status NOT IN ('cancelado', 'devuelto') THEN o.id END) AS orders_count,
        COALESCE(SUM(CASE WHEN o.order_status NOT IN ('cancelado', 'devuelto') THEN o.total_ars ELSE 0 END), 0) AS total_spent,
        MAX(o.created_at) AS last_order_at
      FROM customers c
      LEFT JOIN loyalty_cards l ON l.customer_id = c.id
      LEFT JOIN orders o ON o.customer_id = c.id
      GROUP BY c.id
      ORDER BY total_spent DESC, c.created_at DESC
    `).all();

    let list = rows.map(r => {
      let specialDates = [];
      let stampCount = 0;
      try { specialDates = JSON.parse(r.special_dates_json || "[]"); } catch { specialDates = []; }
      try { const st = JSON.parse(r.loyalty_stamps_json || "[]"); stampCount = Array.isArray(st) ? st.length : 0; } catch { stampCount = 0; }
      return {
        id: r.id,
        name: r.name,
        email: r.email,
        phone: r.phone,
        dni: r.dni,
        city: r.city,
        address: r.address,
        notes: r.notes,
        birthday: r.birthday || "",
        specialDates,
        cardNumber: r.loyalty_card_number || "",
        points: Number(r.loyalty_points) || 0,
        stampCount,
        ordersCount: Number(r.orders_count) || 0,
        totalSpent: Number(r.total_spent) || 0,
        isRecurrent: Number(r.orders_count) >= 2,
        lastOrderAt: r.last_order_at,
        createdAt: r.created_at
      };
    });

    const q = String(search).trim().toLowerCase();
    if (q) {
      list = list.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
      );
    }

    if (filter === "recurrent") list = list.filter(c => c.isRecurrent);
    else if (filter === "new") list = list.filter(c => c.ordersCount <= 1);

    return list;
  }

  function getCustomerDetail(id) {
    const cust = db.prepare("SELECT * FROM customers WHERE id = ?").get(id);
    if (!cust) throw new HttpError(404, "Cliente no encontrado.");
    const orders = listOrders({ customerId: id });
    const validOrders = orders.filter(o => !RESTORING_STATUSES.has(o.orderStatus));
    return {
      id: cust.id,
      name: cust.name,
      email: cust.email,
      phone: cust.phone,
      dni: cust.dni,
      city: cust.city,
      address: cust.address,
      notes: cust.notes,
      createdAt: cust.created_at,
      ordersCount: validOrders.length,
      totalSpent: validOrders.reduce((s, o) => s + o.totalARS, 0),
      isRecurrent: validOrders.length >= 2,
      orders
    };
  }

  function saveCustomer(payload, existingId = null, actor, ipAddress = "") {
    const name = String(payload.name || "").trim();
    if (!name) throw new HttpError(400, "El nombre del cliente es obligatorio.");
    const now = nowIso();

    if (existingId) {
      const prev = db.prepare("SELECT * FROM customers WHERE id = ?").get(existingId);
      if (!prev) throw new HttpError(404, "Cliente no encontrado.");
      db.prepare(`
        UPDATE customers SET name = ?, email = ?, phone = ?, dni = ?, city = ?, address = ?, notes = ?, updated_at = ?
        WHERE id = ?
      `).run(
        name,
        String(payload.email || "").trim().toLowerCase(),
        String(payload.phone || "").trim(),
        String(payload.dni || "").trim(),
        String(payload.city || "").trim(),
        String(payload.address || "").trim(),
        String(payload.notes || "").trim(),
        now,
        existingId
      );
      logAudit({
        userId: actor.id,
        userName: actor.name,
        userRole: actor.role,
        action: "Cliente Actualizado",
        entityType: "clientes",
        entityId: existingId,
        details: `Actualizados datos de ${name}`,
        ipAddress
      });
      return getCustomerDetail(existingId);
    }

    const id = generateId("cust");
    db.prepare(`
      INSERT INTO customers (id, name, email, phone, dni, city, address, notes, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      name,
      String(payload.email || "").trim().toLowerCase(),
      String(payload.phone || "").trim(),
      String(payload.dni || "").trim(),
      String(payload.city || "").trim(),
      String(payload.address || "").trim(),
      String(payload.notes || "").trim(),
      now,
      now
    );
    logAudit({
      userId: actor.id,
      userName: actor.name,
      userRole: actor.role,
      action: "Cliente Creado",
      entityType: "clientes",
      entityId: id,
      details: `Nuevo cliente ${name}`,
      ipAddress
    });
    return getCustomerDetail(id);
  }

  // --------------------------------------------------------------------------
  // Orders & Sales (Online Checkout + Manual Sales + Status Transitions)
  // --------------------------------------------------------------------------
  function generateOrderNumber() {
    const year = new Date().getFullYear();
    const row = db.prepare("SELECT COUNT(*) AS cnt FROM orders").get();
    const seq = (row ? row.cnt : 0) + 1;
    let candidate = `ORD-${year}-${String(seq).padStart(4, "0")}`;
    let bump = 0;
    while (db.prepare("SELECT id FROM orders WHERE id = ?").get(candidate)) {
      bump += 1;
      candidate = `ORD-${year}-${String(seq + bump).padStart(4, "0")}`;
    }
    return candidate;
  }

  function createOrder(payload, { isAdminManual = false, actor = null, ipAddress = "" } = {}) {
    const itemsInput = Array.isArray(payload.items) ? payload.items : [];
    if (itemsInput.length === 0) {
      throw new HttpError(400, "El pedido debe incluir al menos un producto.");
    }

    const customerName = String(payload.customerName || "").trim();
    if (!customerName) {
      throw new HttpError(400, "El nombre del cliente es obligatorio.");
    }

    const channel = isAdminManual
      ? (VALID_CHANNELS.includes(payload.channel) ? payload.channel : "whatsapp")
      : "tienda_online";

    const settings = getSettings();
    const now = nowIso();

    const activeAutoPromos = db
      .prepare("SELECT * FROM promotions WHERE active = 1 AND (coupon_code IS NULL OR coupon_code = '')")
      .all()
      .filter(p => isPromotionCurrentlyValid(p, now));

    return withTransaction(() => {
      const preparedItems = [];
      let subtotalARS = 0;

      for (const reqItem of itemsInput) {
        const qty = Math.round(Number(reqItem.quantity));
        if (!Number.isFinite(qty) || qty <= 0) {
          throw new HttpError(400, "Las cantidades de los productos deben ser mayores a 0.");
        }

        const prod = db.prepare("SELECT * FROM products WHERE id = ?").get(reqItem.productId);
        if (!prod) {
          throw new HttpError(404, `Producto no encontrado (${reqItem.productId}).`);
        }
        if (!isAdminManual && !prod.active) {
          throw new HttpError(400, `El producto "${prod.name}" no está disponible actualmente.`);
        }

        let variant = null;
        if (reqItem.variantId) {
          variant = db.prepare("SELECT * FROM product_variants WHERE id = ? AND product_id = ?").get(reqItem.variantId, prod.id);
        } else {
          const allVars = db.prepare("SELECT * FROM product_variants WHERE product_id = ? AND active = 1 ORDER BY id ASC").all(prod.id);
          if (allVars.length > 0) {
            variant = allVars.find(v =>
              (!reqItem.size || v.size === reqItem.size) &&
              (!reqItem.metal || v.material === reqItem.metal)
            ) || allVars.find(v => !reqItem.size || v.size === reqItem.size) || allVars[0];
          }
        }

        if (!variant) {
          throw new HttpError(400, `No se encontró una variante válida para "${prod.name}".`);
        }
        if (variant.stock < qty) {
          throw new HttpError(409, `Stock insuficiente para "${prod.name}" (${variant.size}). Disponible: ${variant.stock} u.`);
        }

        const baseUnitPrice = prod.price_ars + (variant.price_delta_ars || 0);
        const autoPricing = computeAutoPromoForProduct({ ...prod, price_ars: baseUnitPrice }, activeAutoPromos);
        const unitDiscount = autoPricing.discountAmountARS;
        const netUnitPrice = autoPricing.finalPriceARS;
        const lineTotalARS = netUnitPrice * qty;

        subtotalARS += lineTotalARS;
        preparedItems.push({
          product: prod,
          variant,
          qty,
          unitPriceARS: baseUnitPrice,
          discountARS: unitDiscount * qty,
          lineTotalARS
        });
      }

      // Coupon discount
      let promoDiscountARS = 0;
      let appliedPromoCode = null;
      if (payload.promoCode && String(payload.promoCode).trim()) {
        const evalRes = evaluateCoupon(
          payload.promoCode,
          preparedItems.map(pi => ({
            productId: pi.product.id,
            category: pi.product.category,
            lineSubtotalARS: pi.lineTotalARS
          }))
        );
        promoDiscountARS = evalRes.discountARS;
        appliedPromoCode = evalRes.promotion.code;
        db.prepare("UPDATE promotions SET uses_count = uses_count + 1 WHERE id = ?").run(evalRes.promotion.id);
      }

      // Payment method & discount
      let paymentMethodName = String(payload.paymentMethod || "").trim();
      let paymentDiscountARS = 0;
      const paymentMethods = settings.paymentMethods || [];
      const pmMatch = paymentMethods.find(m => m.id === payload.paymentMethodId || m.name === paymentMethodName);
      if (pmMatch) {
        paymentMethodName = pmMatch.name;
        if (pmMatch.discountPercent > 0) {
          const afterPromo = Math.max(0, subtotalARS - promoDiscountARS);
          paymentDiscountARS = Math.round(afterPromo * (pmMatch.discountPercent / 100));
        }
      } else if (!paymentMethodName) {
        paymentMethodName = "A coordinar";
      }

      const customerId = upsertCustomerFromOrder({
        customerId: payload.customerId || null,
        name: customerName,
        phone: payload.customerPhone,
        email: payload.customerEmail,
        address: payload.shippingAddress
      });

      // Loyalty Card Discount (automatic for returning VIP clients when milestone unlocked)
      let loyaltyDiscountARS = 0;
      const existingLoyalty = !isAdminManual
        ? lookupLoyaltyCard({ phone: payload.customerPhone, email: payload.customerEmail, cardNumber: payload.loyaltyCardNumber })
        : null;
      if (existingLoyalty && existingLoyalty.unlockedDiscountPercent > 0) {
        const afterPromoAndPay = Math.max(0, subtotalARS - promoDiscountARS - paymentDiscountARS);
        loyaltyDiscountARS = Math.round(afterPromoAndPay * (existingLoyalty.unlockedDiscountPercent / 100));
      }

      // Manual extra discount allowed only for admin manual sales
      const manualDiscount = isAdminManual ? Math.max(0, Math.round(Number(payload.manualDiscountARS) || 0)) : 0;
      const totalDiscountARS = Math.min(subtotalARS, promoDiscountARS + paymentDiscountARS + loyaltyDiscountARS + manualDiscount);

      // Shipping method
      let shippingMethodName = String(payload.shippingMethod || "").trim();
      let shippingCostARS = 0;
      const shippingMethods = settings.shippingMethods || [];
      const shipMatch = shippingMethods.find(s => s.id === payload.shippingMethodId || s.name === shippingMethodName);
      if (shipMatch) {
        shippingMethodName = shipMatch.name;
        const isFree = shipMatch.freeOverARS > 0 && subtotalARS >= shipMatch.freeOverARS;
        shippingCostARS = isFree ? 0 : Math.max(0, Math.round(Number(shipMatch.costARS) || 0));
      } else if (isAdminManual && payload.shippingCostARS !== undefined) {
        shippingCostARS = Math.max(0, Math.round(Number(payload.shippingCostARS) || 0));
      }

      const totalARS = Math.max(0, subtotalARS - totalDiscountARS + shippingCostARS);

      const orderStatus = isAdminManual && VALID_ORDER_STATUSES.includes(payload.orderStatus)
        ? payload.orderStatus
        : "pendiente";
      const paymentStatus = isAdminManual && VALID_PAYMENT_STATUSES.includes(payload.paymentStatus)
        ? payload.paymentStatus
        : "pendiente";

      const orderId = generateOrderNumber();

      db.prepare(`
        INSERT INTO orders (
          id, channel, customer_id, customer_name, customer_phone, customer_email,
          shipping_address, shipping_method, shipping_cost_ars, payment_method,
          payment_status, order_status, subtotal_ars, discount_ars, promo_code,
          total_ars, notes, created_by_user_id, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        orderId,
        channel,
        customerId,
        customerName,
        String(payload.customerPhone || "").trim(),
        String(payload.customerEmail || "").trim(),
        String(payload.shippingAddress || "").trim(),
        shippingMethodName || "A coordinar",
        shippingCostARS,
        paymentMethodName,
        paymentStatus,
        orderStatus,
        subtotalARS,
        totalDiscountARS,
        appliedPromoCode,
        totalARS,
        String(payload.notes || "").trim(),
        actor ? actor.id : null,
        now,
        now
      );

      const insItem = db.prepare(`
        INSERT INTO order_items (
          id, order_id, product_id, variant_id, sku, product_name, variant_label,
          unit_price_ars, discount_ars, quantity, line_total_ars
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const updVarStock = db.prepare("UPDATE product_variants SET stock = ? WHERE id = ?");
      const insMov = db.prepare(`
        INSERT INTO inventory_movements (
          id, product_id, variant_id, product_name, variant_label, sku, type,
          quantity_delta, previous_stock, new_stock, reason, reference_id, user_id, user_name, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, 'VENTA', ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const shouldDeduct = !RESTORING_STATUSES.has(orderStatus);

      for (const pi of preparedItems) {
        const label = `${pi.variant.material} / ${pi.variant.size}`;
        insItem.run(
          generateId("oit"),
          orderId,
          pi.product.id,
          pi.variant.id,
          pi.variant.sku,
          pi.product.name,
          label,
          pi.unitPriceARS,
          pi.discountARS,
          pi.qty,
          pi.lineTotalARS
        );

        if (shouldDeduct) {
          const prev = pi.variant.stock;
          const next = prev - pi.qty;
          updVarStock.run(next, pi.variant.id);
          insMov.run(
            generateId("inv"),
            pi.product.id,
            pi.variant.id,
            pi.product.name,
            label,
            pi.variant.sku,
            -pi.qty,
            prev,
            next,
            `Pedido ${orderId} (${channel})`,
            orderId,
            actor ? actor.id : null,
            actor ? actor.name : customerName,
            now
          );
        }
      }

      let stampedCard = null;
      if (!RESTORING_STATUSES.has(orderStatus)) {
        stampedCard = stampCustomerLoyaltyCard(customerId, {
          name: customerName,
          phone: payload.customerPhone,
          email: payload.customerEmail,
          orderId,
          createdAt: now,
          orderTotalARS: totalARS
        });
      }

      logAudit({
        userId: actor ? actor.id : null,
        userName: actor ? actor.name : customerName,
        userRole: actor ? actor.role : "cliente",
        action: isAdminManual ? "Venta Manual Registrada" : "Pedido Online Creado",
        entityType: "pedidos",
        entityId: orderId,
        details: `${orderId} (${channel}) · Total $${totalARS.toLocaleString("es-AR")} · ${preparedItems.length} ítem(s)`,
        ipAddress
      });

      const createdOrder = getOrderById(orderId);
      if (createdOrder && stampedCard) {
        createdOrder.loyaltyCard = stampedCard;
      }
      return createdOrder;
    });
  }

  function listOrders(filters = {}) {
    const where = [];
    const params = [];

    if (filters.orderStatus && filters.orderStatus !== "all") {
      where.push("order_status = ?");
      params.push(filters.orderStatus);
    }
    if (filters.paymentStatus && filters.paymentStatus !== "all") {
      where.push("payment_status = ?");
      params.push(filters.paymentStatus);
    }
    if (filters.channel && filters.channel !== "all") {
      where.push("channel = ?");
      params.push(filters.channel);
    }
    if (filters.customerId) {
      where.push("customer_id = ?");
      params.push(filters.customerId);
    }
    if (filters.startDate) {
      where.push("substr(created_at, 1, 10) >= ?");
      params.push(filters.startDate);
    }
    if (filters.endDate) {
      where.push("substr(created_at, 1, 10) <= ?");
      params.push(filters.endDate);
    }

    const sql = `SELECT * FROM orders ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY created_at DESC`;
    const rows = db.prepare(sql).all(...params);
    const itemsRows = db.prepare("SELECT * FROM order_items").all();
    const itemsByOrder = new Map();
    for (const it of itemsRows) {
      if (!itemsByOrder.has(it.order_id)) itemsByOrder.set(it.order_id, []);
      itemsByOrder.get(it.order_id).push({
        id: it.id,
        productId: it.product_id,
        variantId: it.variant_id,
        sku: it.sku,
        productName: it.product_name,
        variantLabel: it.variant_label,
        unitPriceARS: it.unit_price_ars,
        discountARS: it.discount_ars,
        quantity: it.quantity,
        lineTotalARS: it.line_total_ars
      });
    }

    let mapped = rows.map(o => ({
      id: o.id,
      channel: o.channel,
      customerId: o.customer_id,
      customerName: o.customer_name,
      customerPhone: o.customer_phone,
      customerEmail: o.customer_email,
      shippingAddress: o.shipping_address,
      shippingMethod: o.shipping_method,
      shippingCostARS: o.shipping_cost_ars,
      paymentMethod: o.payment_method,
      paymentStatus: o.payment_status,
      orderStatus: o.order_status,
      subtotalARS: o.subtotal_ars,
      discountARS: o.discount_ars,
      promoCode: o.promo_code,
      totalARS: o.total_ars,
      notes: o.notes,
      createdAt: o.created_at,
      updatedAt: o.updated_at,
      items: itemsByOrder.get(o.id) || []
    }));

    if (filters.search) {
      const q = String(filters.search).trim().toLowerCase();
      mapped = mapped.filter(o =>
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q)
      );
    }

    return mapped;
  }

  function getOrderById(orderId) {
    const o = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId);
    if (!o) throw new HttpError(404, "Pedido no encontrado.");
    const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(orderId).map(it => ({
      id: it.id,
      productId: it.product_id,
      variantId: it.variant_id,
      sku: it.sku,
      productName: it.product_name,
      variantLabel: it.variant_label,
      unitPriceARS: it.unit_price_ars,
      discountARS: it.discount_ars,
      quantity: it.quantity,
      lineTotalARS: it.line_total_ars
    }));
    return {
      id: o.id,
      channel: o.channel,
      customerId: o.customer_id,
      customerName: o.customer_name,
      customerPhone: o.customer_phone,
      customerEmail: o.customer_email,
      shippingAddress: o.shipping_address,
      shippingMethod: o.shipping_method,
      shippingCostARS: o.shipping_cost_ars,
      paymentMethod: o.payment_method,
      paymentStatus: o.payment_status,
      orderStatus: o.order_status,
      subtotalARS: o.subtotal_ars,
      discountARS: o.discount_ars,
      promoCode: o.promo_code,
      totalARS: o.total_ars,
      notes: o.notes,
      createdAt: o.created_at,
      updatedAt: o.updated_at,
      items
    };
  }

  function updateOrderStatus(orderId, { orderStatus, paymentStatus, notes }, actor, ipAddress = "") {
    return withTransaction(() => {
      const existing = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId);
      if (!existing) throw new HttpError(404, "Pedido no encontrado.");

      const nextOrderStatus = orderStatus !== undefined ? String(orderStatus) : existing.order_status;
      const nextPaymentStatus = paymentStatus !== undefined ? String(paymentStatus) : existing.payment_status;

      if (!VALID_ORDER_STATUSES.includes(nextOrderStatus)) {
        throw new HttpError(400, "Estado de pedido inválido.");
      }
      if (!VALID_PAYMENT_STATUSES.includes(nextPaymentStatus)) {
        throw new HttpError(400, "Estado de pago inválido.");
      }

      const wasRestored = RESTORING_STATUSES.has(existing.order_status);
      const willBeRestored = RESTORING_STATUSES.has(nextOrderStatus);
      const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(orderId);
      const now = nowIso();

      if (!wasRestored && willBeRestored) {
        // Restore stock on cancellation / return
        const movType = nextOrderStatus === "devuelto" ? "DEVOLUCION" : "CANCELACION";
        for (const it of items) {
          if (!it.variant_id) continue;
          const v = db.prepare("SELECT * FROM product_variants WHERE id = ?").get(it.variant_id);
          if (!v) continue;
          const prev = v.stock;
          const next = prev + it.quantity;
          db.prepare("UPDATE product_variants SET stock = ? WHERE id = ?").run(next, v.id);
          db.prepare(`
            INSERT INTO inventory_movements (
              id, product_id, variant_id, product_name, variant_label, sku, type,
              quantity_delta, previous_stock, new_stock, reason, reference_id, user_id, user_name, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(
            generateId("inv"),
            it.product_id,
            v.id,
            it.product_name,
            it.variant_label,
            it.sku,
            movType,
            it.quantity,
            prev,
            next,
            `${movType === "DEVOLUCION" ? "Devolución" : "Cancelación"} pedido ${orderId}`,
            orderId,
            actor.id,
            actor.name,
            now
          );
        }
      } else if (wasRestored && !willBeRestored) {
        // Re-deduct stock if reactivated
        for (const it of items) {
          if (!it.variant_id) continue;
          const v = db.prepare("SELECT * FROM product_variants WHERE id = ?").get(it.variant_id);
          if (!v) continue;
          if (v.stock < it.quantity) {
            throw new HttpError(409, `Stock insuficiente para reactivar ${it.product_name} (${v.sku}).`);
          }
          const prev = v.stock;
          const next = prev - it.quantity;
          db.prepare("UPDATE product_variants SET stock = ? WHERE id = ?").run(next, v.id);
          db.prepare(`
            INSERT INTO inventory_movements (
              id, product_id, variant_id, product_name, variant_label, sku, type,
              quantity_delta, previous_stock, new_stock, reason, reference_id, user_id, user_name, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, 'VENTA', ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(
            generateId("inv"),
            it.product_id,
            v.id,
            it.product_name,
            it.variant_label,
            it.sku,
            -it.quantity,
            prev,
            next,
            `Reactivación pedido ${orderId}`,
            orderId,
            actor.id,
            actor.name,
            now
          );
        }
      }

      const nextNotes = notes !== undefined ? String(notes).trim() : existing.notes;
      db.prepare(`
        UPDATE orders SET order_status = ?, payment_status = ?, notes = ?, updated_at = ?
        WHERE id = ?
      `).run(nextOrderStatus, nextPaymentStatus, nextNotes, now, orderId);

      logAudit({
        userId: actor.id,
        userName: actor.name,
        userRole: actor.role,
        action: "Pedido Actualizado",
        entityType: "pedidos",
        entityId: orderId,
        details: `${orderId}: pedido=${nextOrderStatus}, pago=${nextPaymentStatus}`,
        ipAddress
      });

      return getOrderById(orderId);
    });
  }

  // --------------------------------------------------------------------------
  // Dashboard & Reports Analytics (Real DB Aggregations, Zero Mock Data)
  // --------------------------------------------------------------------------
  function buildDateRangeSeries(orders, startDate, endDate) {
    const start = new Date(`${startDate}T00:00:00Z`);
    const end = new Date(`${endDate}T00:00:00Z`);
    const dayMap = new Map();

    const cur = new Date(start);
    let guard = 0;
    while (cur <= end && guard < 366) {
      const iso = cur.toISOString().slice(0, 10);
      dayMap.set(iso, { date: iso, revenueARS: 0, orders: 0 });
      cur.setUTCDate(cur.getUTCDate() + 1);
      guard += 1;
    }

    for (const o of orders) {
      const d = o.createdAt.slice(0, 10);
      if (!dayMap.has(d)) dayMap.set(d, { date: d, revenueARS: 0, orders: 0 });
      const entry = dayMap.get(d);
      entry.revenueARS += o.totalARS;
      entry.orders += 1;
    }

    return Array.from(dayMap.values()).sort((a, b) => a.date.localeCompare(b.date));
  }

  function getDashboardAndReports({ startDate, endDate } = {}) {
    const todayStr = new Date().toISOString().slice(0, 10);
    const monthStartStr = `${todayStr.slice(0, 7)}-01`;

    const cleanEnd = endDate || todayStr;
    const cleanStart = startDate || (() => {
      const d = new Date(`${cleanEnd}T00:00:00Z`);
      d.setUTCDate(d.getUTCDate() - 29);
      return d.toISOString().slice(0, 10);
    })();

    // Compute previous equal-length period for comparison
    const startMs = Date.parse(`${cleanStart}T00:00:00Z`);
    const endMs = Date.parse(`${cleanEnd}T00:00:00Z`);
    const spanDays = Math.max(1, Math.round((endMs - startMs) / 86400000) + 1);
    const prevEndDate = new Date(startMs - 86400000).toISOString().slice(0, 10);
    const prevStartDate = new Date(startMs - spanDays * 86400000).toISOString().slice(0, 10);

    const allOrders = listOrders();
    const validOrders = allOrders.filter(o => !RESTORING_STATUSES.has(o.orderStatus));

    const todayOrders = validOrders.filter(o => o.createdAt.slice(0, 10) === todayStr);
    const monthOrders = validOrders.filter(o => o.createdAt.slice(0, 10) >= monthStartStr && o.createdAt.slice(0, 10) <= todayStr);
    const periodOrders = validOrders.filter(o => {
      const d = o.createdAt.slice(0, 10);
      return d >= cleanStart && d <= cleanEnd;
    });
    const prevPeriodOrders = validOrders.filter(o => {
      const d = o.createdAt.slice(0, 10);
      return d >= prevStartDate && d <= prevEndDate;
    });

    const dailyRevenueARS = todayOrders.reduce((s, o) => s + o.totalARS, 0);
    const monthlyRevenueARS = monthOrders.reduce((s, o) => s + o.totalARS, 0);
    const periodRevenueARS = periodOrders.reduce((s, o) => s + o.totalARS, 0);
    const prevPeriodRevenueARS = prevPeriodOrders.reduce((s, o) => s + o.totalARS, 0);

    const avgTicketARS = periodOrders.length > 0 ? Math.round(periodRevenueARS / periodOrders.length) : 0;
    const prevAvgTicketARS = prevPeriodOrders.length > 0 ? Math.round(prevPeriodRevenueARS / prevPeriodOrders.length) : 0;

    // Top-selling (paid or confirmed/delivered) & highest-demand (all non-cancelled orders in period)
    const products = getAllProductsMapped({ onlyPublished: false });
    const prodMap = new Map(products.map(p => [p.id, p]));

    const soldAgg = new Map();
    const demandAgg = new Map();
    const catAgg = new Map();

    for (const o of periodOrders) {
      const isConfirmedSale = o.paymentStatus === "pagado" || ["confirmado", "preparando", "enviado", "entregado"].includes(o.orderStatus);
      for (const it of o.items) {
        const prod = prodMap.get(it.productId);
        const cat = prod ? prod.category : "otros";

        // Demand: all non-cancelled orders
        if (!demandAgg.has(it.productId)) {
          demandAgg.set(it.productId, { productId: it.productId, name: it.productName, sku: it.sku, units: 0, revenueARS: 0 });
        }
        const dRec = demandAgg.get(it.productId);
        dRec.units += it.quantity;
        dRec.revenueARS += it.lineTotalARS;

        // Top selling (confirmed / paid)
        if (isConfirmedSale || periodOrders.length > 0) {
          if (isConfirmedSale) {
            if (!soldAgg.has(it.productId)) {
              soldAgg.set(it.productId, { productId: it.productId, name: it.productName, sku: it.sku, units: 0, revenueARS: 0 });
            }
            const sRec = soldAgg.get(it.productId);
            sRec.units += it.quantity;
            sRec.revenueARS += it.lineTotalARS;
          }
        }

        if (!catAgg.has(cat)) catAgg.set(cat, { category: cat, units: 0, revenueARS: 0 });
        const cRec = catAgg.get(cat);
        cRec.units += it.quantity;
        cRec.revenueARS += it.lineTotalARS;
      }
    }

    const topSelling = Array.from(soldAgg.values()).sort((a, b) => b.units - a.units || b.revenueARS - a.revenueARS).slice(0, 8);
    const highestDemand = Array.from(demandAgg.values()).sort((a, b) => b.units - a.units || b.revenueARS - a.revenueARS).slice(0, 8);
    const popularCategories = Array.from(catAgg.values()).sort((a, b) => b.revenueARS - a.revenueARS);

    // New vs Returning customers in period
    const customerFirstOrder = new Map();
    for (const o of validOrders) {
      if (!o.customerId) continue;
      const d = o.createdAt.slice(0, 10);
      const prev = customerFirstOrder.get(o.customerId);
      if (!prev || d < prev) customerFirstOrder.set(o.customerId, d);
    }
    const periodCustomerIds = new Set(periodOrders.map(o => o.customerId).filter(Boolean));
    let newCustomersCount = 0;
    let returningCustomersCount = 0;
    for (const cid of periodCustomerIds) {
      const firstDate = customerFirstOrder.get(cid);
      if (firstDate && firstDate >= cleanStart && firstDate <= cleanEnd) newCustomersCount += 1;
      else returningCustomersCount += 1;
    }

    // Stock alerts (variant-level & product-level)
    const lowStockItems = [];
    const outOfStockItems = [];
    for (const p of products) {
      for (const v of p.variants) {
        if (!v.active) continue;
        if (v.stock <= 0) {
          outOfStockItems.push({ productId: p.id, variantId: v.id, name: p.name, sku: v.sku, label: `${v.material} / ${v.size}`, stock: v.stock, minStock: v.minStock });
        } else if (v.stock <= v.minStock) {
          lowStockItems.push({ productId: p.id, variantId: v.id, name: p.name, sku: v.sku, label: `${v.material} / ${v.size}`, stock: v.stock, minStock: v.minStock });
        }
      }
    }

    const pctChange = (cur, prev) => {
      if (prev === 0) return cur > 0 ? 100 : 0;
      return Math.round(((cur - prev) / prev) * 100);
    };

    return {
      range: { startDate: cleanStart, endDate: cleanEnd, prevStartDate, prevEndDate, spanDays },
      kpis: {
        dailyRevenueARS,
        dailyOrdersCount: todayOrders.length,
        monthlyRevenueARS,
        monthlyOrdersCount: monthOrders.length,
        periodRevenueARS,
        periodOrdersCount: periodOrders.length,
        avgTicketARS,
        lowStockCount: lowStockItems.length,
        outOfStockCount: outOfStockItems.length,
        newCustomersCount,
        returningCustomersCount
      },
      comparison: {
        revenueDeltaPercent: pctChange(periodRevenueARS, prevPeriodRevenueARS),
        ordersDeltaPercent: pctChange(periodOrders.length, prevPeriodOrders.length),
        avgTicketDeltaPercent: pctChange(avgTicketARS, prevAvgTicketARS),
        prevPeriodRevenueARS,
        prevPeriodOrdersCount: prevPeriodOrders.length,
        prevAvgTicketARS
      },
      salesSeries: buildDateRangeSeries(periodOrders, cleanStart, cleanEnd),
      topSelling,
      highestDemand,
      popularCategories,
      lowStockItems,
      outOfStockItems,
      recentOrders: allOrders.slice(0, 8)
    };
  }

  // --------------------------------------------------------------------------
  // Promotions
  // --------------------------------------------------------------------------
  function listPromotions() {
    return db.prepare("SELECT * FROM promotions ORDER BY created_at DESC").all().map(p => ({
      id: p.id,
      name: p.name,
      type: p.type,
      value: p.value,
      scope: p.scope,
      targetId: p.target_id,
      couponCode: p.coupon_code || "",
      minPurchaseARS: p.min_purchase_ars,
      maxUses: p.max_uses,
      usesCount: p.uses_count,
      startsAt: p.starts_at || "",
      endsAt: p.ends_at || "",
      active: !!p.active,
      createdAt: p.created_at
    }));
  }

  function savePromotion(payload, existingId = null, actor, ipAddress = "") {
    const name = String(payload.name || "").trim();
    if (!name) throw new HttpError(400, "El nombre de la promoción es obligatorio.");

    const type = payload.type === "fixed" ? "fixed" : "percent";
    const value = Number(payload.value);
    if (!Number.isFinite(value) || value <= 0) throw new HttpError(400, "El valor del descuento debe ser mayor a 0.");
    if (type === "percent" && value > 95) throw new HttpError(400, "El descuento porcentual no puede superar el 95%.");

    const scope = ["all", "category", "product"].includes(payload.scope) ? payload.scope : "all";
    const targetId = scope === "all" ? "" : String(payload.targetId || "").trim();
    if (scope !== "all" && !targetId) throw new HttpError(400, "Seleccioná la categoría o producto objetivo.");

    const couponCode = payload.couponCode ? String(payload.couponCode).trim().toUpperCase() : null;
    if (couponCode) {
      const dup = db.prepare("SELECT id FROM promotions WHERE UPPER(coupon_code) = ? AND (? IS NULL OR id != ?)").get(couponCode, existingId, existingId);
      if (dup) throw new HttpError(409, `El código de cupón "${couponCode}" ya existe.`);
    }

    const minPurchaseARS = Math.max(0, Math.round(Number(payload.minPurchaseARS) || 0));
    const maxUses = payload.maxUses !== undefined && payload.maxUses !== null && payload.maxUses !== ""
      ? Math.max(1, Math.round(Number(payload.maxUses)))
      : null;
    const startsAt = payload.startsAt ? String(payload.startsAt).trim() : null;
    const endsAt = payload.endsAt ? String(payload.endsAt).trim() : null;
    if (startsAt && endsAt && endsAt < startsAt) {
      throw new HttpError(400, "La fecha de fin no puede ser anterior a la fecha de inicio.");
    }
    const active = payload.active !== false ? 1 : 0;

    if (existingId) {
      const prev = db.prepare("SELECT * FROM promotions WHERE id = ?").get(existingId);
      if (!prev) throw new HttpError(404, "Promoción no encontrada.");
      db.prepare(`
        UPDATE promotions SET
          name = ?, type = ?, value = ?, scope = ?, target_id = ?, coupon_code = ?,
          min_purchase_ars = ?, max_uses = ?, starts_at = ?, ends_at = ?, active = ?
        WHERE id = ?
      `).run(name, type, value, scope, targetId, couponCode, minPurchaseARS, maxUses, startsAt, endsAt, active, existingId);

      logAudit({
        userId: actor.id,
        userName: actor.name,
        userRole: actor.role,
        action: "Promoción Actualizada",
        entityType: "promociones",
        entityId: existingId,
        details: `${name}${couponCode ? ` (Cupón: ${couponCode})` : ""}`,
        ipAddress
      });
      return listPromotions().find(p => p.id === existingId);
    }

    const id = generateId("promo");
    db.prepare(`
      INSERT INTO promotions (
        id, name, type, value, scope, target_id, coupon_code,
        min_purchase_ars, max_uses, uses_count, starts_at, ends_at, active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)
    `).run(id, name, type, value, scope, targetId, couponCode, minPurchaseARS, maxUses, startsAt, endsAt, active, nowIso());

    logAudit({
      userId: actor.id,
      userName: actor.name,
      userRole: actor.role,
      action: "Promoción Creada",
      entityType: "promociones",
      entityId: id,
      details: `${name}${couponCode ? ` (Cupón: ${couponCode})` : ""}`,
      ipAddress
    });
    return listPromotions().find(p => p.id === id);
  }

  function deletePromotion(id, actor, ipAddress = "") {
    const prev = db.prepare("SELECT * FROM promotions WHERE id = ?").get(id);
    if (!prev) throw new HttpError(404, "Promoción no encontrada.");
    db.prepare("DELETE FROM promotions WHERE id = ?").run(id);
    logAudit({
      userId: actor.id,
      userName: actor.name,
      userRole: actor.role,
      action: "Promoción Eliminada",
      entityType: "promociones",
      entityId: id,
      details: `Eliminada "${prev.name}"`,
      ipAddress
    });
    return { deleted: true };
  }

  // --------------------------------------------------------------------------
  // Categories, Settings & Users/RBAC
  // --------------------------------------------------------------------------
  function listCategories() {
    return db.prepare("SELECT * FROM categories ORDER BY sort_order ASC, name ASC").all().map(c => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      subcategories: safeJsonParse(c.subcategories_json, []),
      sortOrder: c.sort_order,
      active: !!c.active
    }));
  }

  function saveCategory(payload, existingId = null, actor, ipAddress = "") {
    const name = String(payload.name || "").trim();
    if (!name) throw new HttpError(400, "El nombre de la categoría es obligatorio.");
    const slug = String(payload.slug || name)
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    if (!slug) throw new HttpError(400, "Slug inválido.");

    const dup = db.prepare("SELECT id FROM categories WHERE slug = ? AND (? IS NULL OR id != ?)").get(slug, existingId, existingId);
    if (dup) throw new HttpError(409, `Ya existe una categoría con slug "${slug}".`);

    const subcategories = Array.isArray(payload.subcategories)
      ? payload.subcategories.map(s => String(s).trim()).filter(Boolean)
      : String(payload.subcategories || "").split(",").map(s => s.trim()).filter(Boolean);
    const sortOrder = Math.round(Number(payload.sortOrder) || 0);
    const active = payload.active !== false ? 1 : 0;

    if (existingId) {
      db.prepare("UPDATE categories SET slug = ?, name = ?, subcategories_json = ?, sort_order = ?, active = ? WHERE id = ?")
        .run(slug, name, JSON.stringify(subcategories), sortOrder, active, existingId);
      logAudit({
        userId: actor.id, userName: actor.name, userRole: actor.role,
        action: "Categoría Actualizada", entityType: "configuracion", entityId: existingId,
        details: `${name} (${subcategories.length} subcategorías)`, ipAddress
      });
      return listCategories().find(c => c.id === existingId);
    }

    const id = generateId("cat");
    db.prepare("INSERT INTO categories (id, slug, name, subcategories_json, sort_order, active) VALUES (?, ?, ?, ?, ?, ?)")
      .run(id, slug, name, JSON.stringify(subcategories), sortOrder, active);
    logAudit({
      userId: actor.id, userName: actor.name, userRole: actor.role,
      action: "Categoría Creada", entityType: "configuracion", entityId: id,
      details: `${name} (${slug})`, ipAddress
    });
    return listCategories().find(c => c.id === id);
  }

  function deleteCategory(id, actor, ipAddress = "") {
    const cat = db.prepare("SELECT * FROM categories WHERE id = ?").get(id);
    if (!cat) throw new HttpError(404, "Categoría no encontrada.");
    const used = db.prepare("SELECT COUNT(*) AS cnt FROM products WHERE category = ?").get(cat.slug).cnt;
    if (used > 0) {
      throw new HttpError(409, `No podés eliminar "${cat.name}" porque tiene ${used} producto(s) asociado(s).`);
    }
    db.prepare("DELETE FROM categories WHERE id = ?").run(id);
    logAudit({
      userId: actor.id, userName: actor.name, userRole: actor.role,
      action: "Categoría Eliminada", entityType: "configuracion", entityId: id,
      details: `Eliminada categoría "${cat.name}"`, ipAddress
    });
    return { deleted: true };
  }

  function updateSettings(payload, actor, ipAddress = "") {
    const current = getSettings();
    const merged = {
      ...current,
      storeName: String(payload.storeName ?? current.storeName).trim() || "EZÜST JOYAS",
      subtitle: String(payload.subtitle ?? current.subtitle).trim(),
      cuit: String(payload.cuit ?? current.cuit).trim(),
      address: String(payload.address ?? current.address).trim(),
      phone: String(payload.phone ?? current.phone).trim(),
      whatsappNumber: String(payload.whatsappNumber ?? current.whatsappNumber).replace(/[^\d]/g, "") || current.whatsappNumber,
      email: String(payload.email ?? current.email).trim(),
      instagram: String(payload.instagram ?? current.instagram).trim(),
      defaultCurrency: ["ARS", "USD", "EUR"].includes(payload.defaultCurrency) ? payload.defaultCurrency : current.defaultCurrency,
      currencies: payload.currencies && typeof payload.currencies === "object" ? payload.currencies : current.currencies,
      paymentMethods: Array.isArray(payload.paymentMethods) ? payload.paymentMethods : current.paymentMethods,
      shippingMethods: Array.isArray(payload.shippingMethods) ? payload.shippingMethods : current.shippingMethods,
      lowStockThreshold: Math.max(0, Math.round(Number(payload.lowStockThreshold ?? current.lowStockThreshold))),
      receiptFooterText: String(payload.receiptFooterText ?? current.receiptFooterText).trim()
    };

    db.prepare("UPDATE store_settings SET data_json = ?, updated_at = ? WHERE id = 1")
      .run(JSON.stringify(merged), nowIso());

    logAudit({
      userId: actor.id,
      userName: actor.name,
      userRole: actor.role,
      action: "Configuración Actualizada",
      entityType: "configuracion",
      entityId: "1",
      details: "Actualizados parámetros de tienda, monedas, métodos de pago o envío",
      ipAddress
    });

    return merged;
  }

  function listUsers() {
    return db.prepare("SELECT id, name, email, role, permissions_json, active, created_at, last_login_at FROM users ORDER BY created_at ASC")
      .all()
      .map(u => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        permissions: getEffectivePermissions(u),
        active: !!u.active,
        createdAt: u.created_at,
        lastLoginAt: u.last_login_at
      }));
  }

  function saveUser(payload, existingId = null, actor, ipAddress = "") {
    const name = String(payload.name || "").trim();
    const email = String(payload.email || "").trim().toLowerCase();
    const role = ["admin", "manager", "operator", "viewer"].includes(payload.role) ? payload.role : "operator";
    if (!name || !email) throw new HttpError(400, "Nombre y email son obligatorios.");

    const dup = db.prepare("SELECT id FROM users WHERE email = ? AND (? IS NULL OR id != ?)").get(email, existingId, existingId);
    if (dup) throw new HttpError(409, `Ya existe un usuario con el email "${email}".`);

    const perms = Array.isArray(payload.permissions) && payload.permissions.length > 0
      ? payload.permissions
      : (ROLE_DEFAULT_PERMISSIONS[role] || []);
    const active = payload.active !== false ? 1 : 0;

    if (existingId) {
      const prev = db.prepare("SELECT * FROM users WHERE id = ?").get(existingId);
      if (!prev) throw new HttpError(404, "Usuario no encontrado.");

      if (prev.role === "admin" && (!active || role !== "admin")) {
        const activeAdmins = db.prepare("SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin' AND active = 1 AND id != ?").get(existingId).cnt;
        if (activeAdmins === 0) {
          throw new HttpError(400, "Debe quedar al menos un administrador activo.");
        }
      }

      if (payload.password && String(payload.password).length > 0) {
        if (String(payload.password).length < 8) throw new HttpError(400, "La contraseña debe tener al menos 8 caracteres.");
        db.prepare("UPDATE users SET name = ?, email = ?, role = ?, permissions_json = ?, active = ?, password_hash = ? WHERE id = ?")
          .run(name, email, role, JSON.stringify(perms), active, hashPassword(payload.password), existingId);
      } else {
        db.prepare("UPDATE users SET name = ?, email = ?, role = ?, permissions_json = ?, active = ? WHERE id = ?")
          .run(name, email, role, JSON.stringify(perms), active, existingId);
      }

      logAudit({
        userId: actor.id, userName: actor.name, userRole: actor.role,
        action: "Usuario Actualizado", entityType: "seguridad", entityId: existingId,
        details: `${name} (${email}) · Rol: ${role} · Activo: ${!!active}`, ipAddress
      });
      return listUsers().find(u => u.id === existingId);
    }

    if (!payload.password || String(payload.password).length < 8) {
      throw new HttpError(400, "La contraseña inicial debe tener al menos 8 caracteres.");
    }

    const id = generateId("usr");
    db.prepare(`
      INSERT INTO users (id, name, email, password_hash, role, permissions_json, active, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, name, email, hashPassword(payload.password), role, JSON.stringify(perms), active, nowIso());

    logAudit({
      userId: actor.id, userName: actor.name, userRole: actor.role,
      action: "Usuario Creado", entityType: "seguridad", entityId: id,
      details: `${name} (${email}) · Rol: ${role}`, ipAddress
    });
    return listUsers().find(u => u.id === id);
  }

  function deleteUser(id, actor, ipAddress = "") {
    if (id === actor.id) throw new HttpError(400, "No podés eliminar tu propio usuario activo.");
    const target = db.prepare("SELECT * FROM users WHERE id = ?").get(id);
    if (!target) throw new HttpError(404, "Usuario no encontrado.");

    if (target.role === "admin" && target.active) {
      const otherAdmins = db.prepare("SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin' AND active = 1 AND id != ?").get(id).cnt;
      if (otherAdmins === 0) throw new HttpError(400, "No se puede eliminar al último administrador activo.");
    }

    db.prepare("DELETE FROM users WHERE id = ?").run(id);
    logAudit({
      userId: actor.id, userName: actor.name, userRole: actor.role,
      action: "Usuario Eliminado", entityType: "seguridad", entityId: id,
      details: `Eliminado usuario ${target.name} (${target.email})`, ipAddress
    });
    return { deleted: true };
  }

  function listAuditLogs(limit = 150) {
    return db.prepare("SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT ?").all(limit).map(a => ({
      id: a.id,
      userId: a.user_id,
      userName: a.user_name,
      userRole: a.user_role,
      action: a.action,
      entityType: a.entity_type,
      entityId: a.entity_id,
      details: a.details,
      ipAddress: a.ip_address,
      createdAt: a.created_at
    }));
  }

  function exportCsv(type, { startDate, endDate } = {}) {
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    if (type === "inventory") {
      const { variants } = getInventoryOverview();
      const rows = [
        ["SKU Variante", "Producto", "Categoría", "Material", "Talle/Medida", "Modelo", "Stock Actual", "Stock Mínimo", "Estado"],
        ...variants.map(v => [
          v.sku, v.productName, v.category, v.material, v.size, v.model,
          v.stock, v.minStock, v.stock <= 0 ? "Agotado" : (v.stock <= v.minStock ? "Stock Bajo" : "OK")
        ])
      ];
      return "\uFEFF" + rows.map(r => r.map(esc).join(";")).join("\r\n");
    }

    if (type === "customers") {
      const customers = listCustomers();
      const rows = [
        ["Cliente", "Email", "Teléfono", "Ciudad", "Pedidos", "Total Gastado ARS", "Tipo", "Último Pedido"],
        ...customers.map(c => [
          c.name, c.email, c.phone, c.city, c.ordersCount, c.totalSpent,
          c.isRecurrent ? "Recurrente" : "Nuevo", c.lastOrderAt || ""
        ])
      ];
      return "\uFEFF" + rows.map(r => r.map(esc).join(";")).join("\r\n");
    }

    // Default: sales/orders
    const orders = listOrders({ startDate, endDate });
    const rows = [
      ["N° Pedido", "Fecha", "Canal", "Cliente", "Teléfono", "Método de Pago", "Estado Pago", "Estado Pedido", "Subtotal ARS", "Descuento ARS", "Envío ARS", "Total ARS", "Ítems"],
      ...orders.map(o => [
        o.id,
        o.createdAt.slice(0, 19).replace("T", " "),
        o.channel,
        o.customerName,
        o.customerPhone,
        o.paymentMethod,
        o.paymentStatus,
        o.orderStatus,
        o.subtotalARS,
        o.discountARS,
        o.shippingCostARS,
        o.totalARS,
        o.items.map(it => `${it.quantity}x ${it.productName} (${it.variantLabel})`).join(" | ")
      ])
    ];
    return "\uFEFF" + rows.map(r => r.map(esc).join(";")).join("\r\n");
  }

  return {
    HttpError,
    ALL_PERMISSIONS,
    ROLE_DEFAULT_PERMISSIONS,
    login,
    getSessionUser,
    logout,
    getStoreBootstrap,
    evaluateCoupon,
    getAllProductsMapped,
    getProductMappedById,
    createProduct,
    updateProduct,
    patchProductFlags,
    deleteProduct,
    getInventoryOverview,
    recordInventoryMovement,
    updateVariantMinStock,
    listCustomers,
    getCustomerDetail,
    saveCustomer,
    lookupLoyaltyCard,
    registerLoyaltyCard,
    createOrder,
    listOrders,
    getOrderById,
    updateOrderStatus,
    getDashboardAndReports,
    listPromotions,
    savePromotion,
    deletePromotion,
    listCategories,
    saveCategory,
    deleteCategory,
    getSettings,
    updateSettings,
    listUsers,
    saveUser,
    deleteUser,
    listAuditLogs,
    exportCsv
  };
}

module.exports = { createServices, HttpError };
