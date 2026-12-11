"use strict";

const path = require("node:path");
const fs = require("node:fs");
const crypto = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");

const DATA_DIR = path.join(__dirname, "..", "data");
const DB_PATH = path.join(DATA_DIR, "ezust.db");

const ROLE_DEFAULT_PERMISSIONS = {
  admin: ["*"],
  manager: [
    "dashboard.view",
    "products.view",
    "products.write",
    "inventory.view",
    "inventory.write",
    "orders.view",
    "orders.write",
    "customers.view",
    "customers.write",
    "reports.view",
    "promotions.view",
    "promotions.write",
    "settings.view"
  ],
  operator: [
    "dashboard.view",
    "products.view",
    "inventory.view",
    "inventory.write",
    "orders.view",
    "orders.write",
    "customers.view",
    "customers.write"
  ],
  viewer: [
    "dashboard.view",
    "products.view",
    "inventory.view",
    "orders.view",
    "customers.view",
    "reports.view"
  ]
};

const ALL_PERMISSIONS = [
  { key: "dashboard.view", label: "Ver Dashboard" },
  { key: "products.view", label: "Ver Productos y Catálogo" },
  { key: "products.write", label: "Crear, editar y eliminar Productos" },
  { key: "inventory.view", label: "Ver Inventario y Kardex" },
  { key: "inventory.write", label: "Registrar movimientos y stock mínimo" },
  { key: "orders.view", label: "Ver Ventas y Pedidos" },
  { key: "orders.write", label: "Gestionar pedidos y ventas manuales" },
  { key: "customers.view", label: "Ver Clientes" },
  { key: "customers.write", label: "Crear y editar Clientes" },
  { key: "reports.view", label: "Ver Estadísticas y exportar reportes" },
  { key: "promotions.view", label: "Ver Promociones y Cupones" },
  { key: "promotions.write", label: "Gestionar Promociones y Cupones" },
  { key: "settings.view", label: "Ver Configuración" },
  { key: "settings.write", label: "Modificar Configuración y Usuarios" }
];

function nowIso() {
  return new Date().toISOString();
}

function generateId(prefix = "id") {
  return `${prefix}-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, hashHex] = storedHash.split(":");
  if (!salt || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = crypto.scryptSync(String(password), salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function hashToken(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

function safeJsonParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

// Catalog products from storefront (single initial catalog seed; zero fictional sales/customers)
const INITIAL_CATALOG = [
  {
    id: "ez-real-01",
    sku: "EZ-ANI-001",
    name: "Anillo Solitario Óvalo Biselado & Pavé",
    category: "anillos",
    subcategory: "Solitarios",
    priceARS: 48500,
    costARS: 20400,
    badge: "Bestseller Atelier",
    featured: 1,
    isNew: 0,
    image: "assets/products_hq/ez-real-01_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-01_detail.jpg",
    metals: ["Plata 925", "Circonia Oval", "Micro Pavé"],
    sizes: ["12", "14", "16", "18", "20"],
    description: "Exclusivo anillo solitario en Plata 925 con circonia oval engarzada en bisel protector contemporáneo y brazos laterales con micro pavé brillante de alta refracción."
  },
  {
    id: "ez-real-02",
    sku: "EZ-ANI-002",
    name: "Anillo Solitario Flor Marquise",
    category: "anillos",
    subcategory: "Solitarios",
    priceARS: 46200,
    costARS: 19400,
    badge: "Brillo Sutil",
    featured: 1,
    isNew: 0,
    image: "assets/products_hq/ez-real-02_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-02_detail.jpg",
    metals: ["Plata 925", "Circonias Navette"],
    sizes: ["12", "14", "16", "18", "20"],
    description: "Anillo solitario de diseño botánico con circonias de corte marquise facetadas que componen un motivo floral y destello estelar en Plata Esterlina 925."
  },
  {
    id: "ez-real-03",
    sku: "EZ-ANI-003",
    name: "Anillo Solitario Oval Doble Pavé",
    category: "anillos",
    subcategory: "Solitarios",
    priceARS: 52000,
    costARS: 21800,
    badge: "Pieza Destacada",
    featured: 1,
    isNew: 0,
    image: "assets/products_hq/ez-real-03_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-03_detail.jpg",
    metals: ["Plata 925", "Circonia Oval", "Micro Pavé"],
    sizes: ["12", "14", "16", "18", "20"],
    description: "Anillo de compromiso y alta gala con circonia oval central de corte brillante y cuerpo fino revestido con engarce continuo de micro pavé en Plata 925 maciza."
  },
  {
    id: "ez-real-04",
    sku: "EZ-ARO-004",
    name: "Aros Colgantes Gota & Baguette Esmeralda",
    category: "aros",
    subcategory: "Colgantes",
    priceARS: 56800,
    costARS: 23900,
    badge: "Colección Noche",
    featured: 1,
    isNew: 0,
    image: "assets/products_hq/ez-real-04_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-04_detail.jpg",
    metals: ["Plata 925", "Circonias Corte Gota & Baguette"],
    sizes: ["Largo: 2.2 cm"],
    description: "Aros articulados de alta distinción con circonia corte gota superior y colgante rectangular corte esmeralda / baguette de máxima pureza óptica en Plata 925."
  },
  {
    id: "ez-real-05",
    sku: "EZ-ARO-005",
    name: "Aros Pasantes Trío Marquise & Perla Dorada",
    category: "aros",
    subcategory: "Pasantes",
    priceARS: 44500,
    costARS: 18700,
    badge: "Elegancia Clásica",
    featured: 0,
    isNew: 0,
    image: "assets/products_hq/ez-real-05_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-05_detail.jpg",
    metals: ["Baño de Oro 18K", "Perla Natural", "Circonias Navette"],
    sizes: ["Pasantes Mini: 1.1 cm"],
    description: "Delicados aros pasantes asimétricos con micro perla natural de río y circonias navette facetadas engarzadas sobre estructura en acabado oro champán."
  },
  {
    id: "ez-real-06",
    sku: "EZ-ARO-006",
    name: "Aros Colgantes Barra & Botón Nácar",
    category: "aros",
    subcategory: "Colgantes",
    priceARS: 42900,
    costARS: 18000,
    badge: "Alta Joyería",
    featured: 0,
    isNew: 0,
    image: "assets/products_hq/ez-real-06_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-06_detail.jpg",
    metals: ["Plata 925", "Nácar Natural"],
    sizes: ["Largo: 2.5 cm"],
    description: "Aros pasantes modernos con barra vertical minimalista en Plata 925 y dije botón circular colgante con centro en nácar natural de acabado iridiscente."
  },
  {
    id: "ez-real-07",
    sku: "EZ-ANI-007",
    name: "Anillo Solitario Princesa Halo Dorado",
    category: "anillos",
    subcategory: "Solitarios",
    priceARS: 49500,
    costARS: 20800,
    badge: "Línea Premium",
    featured: 0,
    isNew: 0,
    image: "assets/products_hq/ez-real-07_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-07_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonia Princesa", "Halo Pavé"],
    sizes: ["12", "14", "16", "18", "20"],
    description: "Anillo solitario de la línea premium en plata enchapada en oro 18K con circonia central cuadrada corte princesa y halo perimetral con acabado milgrain."
  },
  {
    id: "ez-real-08",
    sku: "EZ-ANI-008",
    name: "Anillo Majestic Solitario Cushion & Pavé Triple",
    category: "anillos",
    subcategory: "Solitarios",
    priceARS: 58900,
    costARS: 24700,
    badge: "Alta Gala",
    featured: 0,
    isNew: 0,
    image: "assets/products_hq/ez-real-08_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-08_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonia Cushion", "Baguettes Pavé"],
    sizes: ["12", "14", "16", "18", "20"],
    description: "Suntuoso anillo de compromiso y gala con gema cushion en cuatro grifas doradas, flanqueada por canal de baguettes y doble borde en micro pavé suizo."
  },
  {
    id: "ez-real-09",
    sku: "EZ-ANI-009",
    name: "Anillo Esculpido Nudo Infinito Oro 18K",
    category: "anillos",
    subcategory: "Esculpidos",
    priceARS: 44800,
    costARS: 18800,
    badge: "Diseño Exclusivo",
    featured: 0,
    isNew: 0,
    image: "assets/products_hq/ez-real-09_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-09_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Pulido Espejo"],
    sizes: ["12", "14", "16", "18", "20"],
    description: "Diseño escultórico contemporáneo en plata enchapada en oro 18K con motivo de lazo infinito fluido y acabado espejo de máxima refracción."
  },
  {
    id: "ez-real-10",
    sku: "EZ-ANI-010",
    name: "Anillo Cuádruple Banda Cruzada Baguette & Pavé",
    category: "anillos",
    subcategory: "Cúpula & Pavé",
    priceARS: 56500,
    costARS: 23700,
    badge: "Bestseller Dorado",
    featured: 0,
    isNew: 0,
    image: "assets/products_hq/ez-real-10_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-10_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonias Baguette", "Micro Pavé"],
    sizes: ["12", "14", "16", "18", "20"],
    description: "Impactante diseño de cuatro bandas cruzadas entrelazadas que alternan oro pulido y senderos de micro pavé, coronadas por dos gemas corte baguette biseladas."
  },
  {
    id: "ez-real-11",
    sku: "EZ-ANI-011",
    name: "Anillo Clavo Envolvente Pavé Oro 18K",
    category: "anillos",
    subcategory: "Esculpidos",
    priceARS: 47900,
    costARS: 20100,
    badge: "Tendencia Icon",
    featured: 0,
    isNew: 0,
    image: "assets/products_hq/ez-real-11_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-11_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Micro Pavé Suizo"],
    sizes: ["12", "14", "16", "18", "20"],
    description: "Silueta moderna envolvente inspirada en el icónico diseño clavo, con cabeza facetada y extremo afilado completamente revestidos en micro circonias engarzadas a mano."
  },
  {
    id: "ez-real-12",
    sku: "EZ-ANI-012",
    name: "Anillo Espiral Torzado Dúo Bisel Oro 18K",
    category: "anillos",
    subcategory: "Esculpidos",
    priceARS: 43500,
    costARS: 18300,
    badge: "Línea Premium",
    featured: 0,
    isNew: 0,
    image: "assets/products_hq/ez-real-12_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-12_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonias Biseladas"],
    sizes: ["12", "14", "16", "18", "20"],
    description: "Anillo de silueta tubular con motivo central de espirales torzadas y dos gemas de circonia engarzadas en bisel cerrado de inspiración atelier."
  },
  {
    id: "ez-real-13",
    sku: "EZ-ANI-013",
    name: "Anillo Solitario Pavé Bombé Oro 18K",
    category: "anillos",
    subcategory: "Cúpula & Pavé",
    priceARS: 53200,
    costARS: 22300,
    badge: "Pieza Destacada",
    featured: 0,
    isNew: 0,
    image: "assets/products_hq/ez-real-13_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-13_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonia Corte Brillante", "Pavé Cuádruple"],
    sizes: ["12", "14", "16", "18", "20"],
    description: "Anillo abovedado estilo bombé enchapado en oro 18K, revestido con cuatro hileras continuas de micro pavé y solitario central elevado en cuatro grifas."
  },
  {
    id: "ez-real-14",
    sku: "EZ-ANI-014",
    name: "Media Alianza Rivière Oro 18K",
    category: "anillos",
    subcategory: "Medias Alianzas",
    priceARS: 42000,
    costARS: 17600,
    badge: "Clásico Eterno",
    featured: 0,
    isNew: 0,
    image: "assets/products_hq/ez-real-14_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-14_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonias Rivière Canal"],
    sizes: ["12", "14", "16", "18", "20"],
    description: "Atemporal media alianza estilo rivière con hilera continua de circonias corte brillante engarzadas al ras en canal protegido de oro 18K."
  },
  {
    id: "ez-real-15",
    sku: "EZ-ANI-015",
    name: "Anillo Sin Fin Corona Marquise & Milgrain",
    category: "anillos",
    subcategory: "Sin Fin",
    priceARS: 41500,
    costARS: 17400,
    badge: "Delicadeza",
    featured: 0,
    isNew: 0,
    image: "assets/products_hq/ez-real-15_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-15_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonias Navette", "Borde Milgrain"],
    sizes: ["12", "14", "16", "18", "20"],
    description: "Anillo sin fin ultra delicado con silueta festoneada de marquesitas y círculos alternados con borde milgrain artesanal y destellos de micro circonias."
  },
  {
    id: "ez-real-16",
    sku: "EZ-ANI-016",
    name: "Anillo Círculo Karma & Brazos Pavé Oro 18K",
    category: "anillos",
    subcategory: "Sin Fin",
    priceARS: 45000,
    costARS: 18900,
    badge: "Significado & Brillo",
    featured: 0,
    isNew: 0,
    image: "assets/products_hq/ez-real-16_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-16_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonias Corte Brillante"],
    sizes: ["12", "14", "16", "18", "20"],
    description: "Anillo con motivo circular calado que evoca el círculo del karma y la armonía, rodeado por pavé continuo y brazos laterales engarzados con micro gemas."
  },
  {
    id: "ez-real-17",
    sku: "EZ-ANI-017",
    name: "Anillo Cúpula Pavé Rainbow Oro 18K",
    category: "anillos",
    subcategory: "Cúpula & Pavé",
    priceARS: 48900,
    costARS: 20500,
    badge: "Edición Color",
    featured: 0,
    isNew: 0,
    image: "assets/products_hq/ez-real-17_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-17_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Gemas Multicolor", "Micro Pavé Suizo"],
    sizes: ["12", "14", "16", "18", "20"],
    description: "Diseño audaz y sofisticado con cúpula abovedada engarzada con pavé multicolor en tonalidades zafiro, rubí y esmeralda sobre oro pulido 18K."
  },
  {
    id: "ez-real-18",
    sku: "EZ-ANI-018",
    name: "Anillo Cúpula Satinada Oro Cepillado & Pavé",
    category: "anillos",
    subcategory: "Cúpula & Pavé",
    priceARS: 51500,
    costARS: 21600,
    badge: "Textura Atelier",
    featured: 0,
    isNew: 0,
    image: "assets/products_hq/ez-real-18_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-18_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Acabado Satinado Florentino", "Micro Pavé"],
    sizes: ["12", "14", "16", "18", "20"],
    description: "Pieza de autor con centro oval abovedado en acabado mate cepillado estilo florentino en oro 18K, contrastado con brazos laterales en canal brillante de micro pavé."
  },
  {
    id: "ez-real-19",
    sku: "EZ-COL-019",
    name: "Gargantilla Doble Hijos & Corazones Cristal Oro 18K",
    category: "collares",
    subcategory: "Gargantillas",
    priceARS: 62500,
    costARS: 26300,
    badge: "Especial Mamá",
    featured: 0,
    isNew: 0,
    image: "assets/products_hq/ez-real-19_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-19_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonia Corazón Rosa & Celeste", "Siluetas Hijos"],
    sizes: ["40 cm + 5 cm ext", "45 cm + 5 cm ext"],
    description: "Exclusivo set doble de gargantillas en plata enchapada en oro 18K con medallas caladas de hijos con micro circonia engarzada y gemas facetadas en corte corazón en tonos rosa y aguamarina."
  },
  {
    id: "ez-real-20",
    sku: "EZ-ARO-020",
    name: "Aros Pasantes Mariposa Baguette & Pavé Oro 18K",
    category: "aros",
    subcategory: "Pasantes",
    priceARS: 46800,
    costARS: 19700,
    badge: "Diseño Exclusivo",
    featured: 0,
    isNew: 0,
    image: "assets/products_hq/ez-real-20_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-20_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonias Baguette", "Micro Pavé Suizo"],
    sizes: ["Pasantes: 1.6 cm"],
    description: "Delicados aros pasantes con silueta de mariposa en oro 18K, con alas superiores en canal de circonias corte baguette y alas inferiores en micro pavé resplandeciente."
  },
  {
    id: "ez-real-21",
    sku: "EZ-COL-021",
    name: "Dúo Gargantillas Hijos Amor Eterno Oro 18K",
    category: "collares",
    subcategory: "Gargantillas",
    priceARS: 59900,
    costARS: 25200,
    badge: "Colección Afectos",
    featured: 0,
    isNew: 0,
    image: "assets/products_hq/ez-real-21_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-21_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonia Corazón Celeste & Rosa", "Siluetas Hijos"],
    sizes: ["42 cm + ext", "45 cm + ext"],
    description: "Gargantilla articulada con siluetas de nenes o nenas en oro pulido 18K enlazadas a un corazón central de cristal facetado de máxima pureza óptica."
  },
  {
    id: "ez-real-22",
    sku: "EZ-COL-022",
    name: "Gargantilla Medalla Corazón & Gema Niño Oro 18K",
    category: "collares",
    subcategory: "Medallas",
    priceARS: 64200,
    costARS: 27000,
    badge: "Edición Limitada",
    featured: 0,
    isNew: 0,
    image: "assets/products_hq/ez-real-22_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-22_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonia Celeste Corte Gota", "Corazón Pavé"],
    sizes: ["45 cm + 5 cm ext"],
    description: "Collar en capas de dos vueltas en oro 18K con colgante de gema silueta infantil y dije corazón calado con borde en micro pavé brillante."
  },
  {
    id: "ez-real-23",
    sku: "EZ-COL-023",
    name: "Conjunto Gargantilla & Aros Flor de Circonias Oro 18K",
    category: "collares",
    subcategory: "Conjuntos",
    priceARS: 68500,
    costARS: 28800,
    badge: "Set Completo",
    featured: 0,
    isNew: 0,
    image: "assets/products_hq/ez-real-23_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-23_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonias Corte Brillante"],
    sizes: ["Cadena 45 cm", "Aros 1.4 cm"],
    description: "Conjunto armónico de gargantilla y aros pasantes con motivo botánico de flor estilizada de cinco pétalos, cada uno engarzado con circonia central de destello radiante."
  },
  {
    id: "ez-real-24",
    sku: "EZ-ARO-024",
    name: "Aros Argollitas Trilogía Gemas Multicolor Oro 18K",
    category: "aros",
    subcategory: "Argollitas",
    priceARS: 47500,
    costARS: 20000,
    badge: "Arcoíris Imperial",
    featured: 0,
    isNew: 0,
    image: "assets/products_hq/ez-real-24_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-24_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Gemas Zafiro, Rubí, Esmeralda & Circonia"],
    sizes: ["Diámetro: 1.5 cm"],
    description: "Aros argollitas de oro 18K con engarce en grifas individuales de tres gemas facetadas multicolor (corte cuadrado y oval) combinando tonos esmeralda, rubí, zafiro y circonia pura."
  }
];

const DEFAULT_CATEGORIES = [
  {
    id: "cat-anillos",
    slug: "anillos",
    name: "Anillos",
    subcategories: ["Solitarios", "Medias Alianzas", "Sin Fin", "Esculpidos", "Cúpula & Pavé"],
    sortOrder: 1,
    active: 1
  },
  {
    id: "cat-collares",
    slug: "collares",
    name: "Collares",
    subcategories: ["Gargantillas", "Conjuntos", "Medallas"],
    sortOrder: 2,
    active: 1
  },
  {
    id: "cat-pulseras",
    slug: "pulseras",
    name: "Pulseras",
    subcategories: ["Esclavas", "Cadenas", "Rivière"],
    sortOrder: 3,
    active: 1
  },
  {
    id: "cat-aros",
    slug: "aros",
    name: "Aros",
    subcategories: ["Colgantes", "Pasantes", "Argollitas"],
    sortOrder: 4,
    active: 1
  },
  {
    id: "cat-nupcial",
    slug: "nupcial",
    name: "Nupcial",
    subcategories: ["Compromiso", "Alianzas", "Madrinas & Gala"],
    sortOrder: 5,
    active: 1
  }
];

const DEFAULT_SETTINGS = {
  storeName: "EZÜST JOYAS",
  subtitle: "Haute Joaillerie · Plata 925 & Oro 18K",
  cuit: "",
  address: "Belgrano 1047, Arroyito, Córdoba, Argentina",
  phone: "+54 9 3576 41-5867",
  whatsappNumber: "5493576415867",
  email: "contacto@ezustjoyas.com.ar",
  instagram: "@ezustjoyas",
  defaultCurrency: "ARS",
  currencies: {
    ARS: { symbol: "$", rate: 1, active: true },
    USD: { symbol: "USD $", rate: 0.00095, active: true },
    EUR: { symbol: "€", rate: 0.00088, active: false }
  },
  paymentMethods: [
    {
      id: "pm-transfer",
      name: "Transferencia Bancaria",
      discountPercent: 15,
      active: true,
      instructions: "15% OFF abonando por transferencia"
    },
    {
      id: "pm-card",
      name: "Tarjeta de Crédito (6 cuotas sin interés)",
      discountPercent: 0,
      active: true,
      instructions: "Visa, Mastercard, Cabal, Amex"
    },
    {
      id: "pm-mp",
      name: "Mercado Pago",
      discountPercent: 0,
      active: true,
      instructions: "Link de pago o QR"
    },
    {
      id: "pm-cash",
      name: "Efectivo en Atelier",
      discountPercent: 15,
      active: true,
      instructions: "Showroom Belgrano 1047, Arroyito"
    }
  ],
  shippingMethods: [
    {
      id: "ship-pickup",
      name: "Retiro en Atelier (Belgrano 1047)",
      costARS: 0,
      freeOverARS: 0,
      estimatedDays: "Inmediato",
      active: true
    },
    {
      id: "ship-andreani",
      name: "Andreani Envío Asegurado",
      costARS: 8500,
      freeOverARS: 120000,
      estimatedDays: "2 a 5 días hábiles",
      active: true
    },
    {
      id: "ship-correo",
      name: "Correo Argentino Clásico",
      costARS: 6500,
      freeOverARS: 120000,
      estimatedDays: "3 a 7 días hábiles",
      active: true
    }
  ],
  lowStockThreshold: 3,
  receiptFooterText: "¡Gracias por elegir Ezüst Joyas! Garantía oficial de autenticidad en Plata 925 y Oro 18K."
};

function createDatabase(dbPath = DB_PATH) {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'operator',
      permissions_json TEXT NOT NULL DEFAULT '[]',
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      last_login_at TEXT
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      user_agent TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      subcategories_json TEXT NOT NULL DEFAULT '[]',
      sort_order INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      sku TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      subcategory TEXT NOT NULL DEFAULT '',
      price_ars INTEGER NOT NULL,
      discount_percent REAL NOT NULL DEFAULT 0,
      cost_ars INTEGER NOT NULL DEFAULT 0,
      image TEXT NOT NULL DEFAULT '',
      hover_image TEXT NOT NULL DEFAULT '',
      gallery_json TEXT NOT NULL DEFAULT '[]',
      metals_json TEXT NOT NULL DEFAULT '[]',
      sizes_json TEXT NOT NULL DEFAULT '[]',
      badge TEXT NOT NULL DEFAULT '',
      featured INTEGER NOT NULL DEFAULT 0,
      is_new INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1,
      min_stock INTEGER NOT NULL DEFAULT 3,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS product_variants (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      sku TEXT NOT NULL UNIQUE,
      material TEXT NOT NULL DEFAULT 'Plata 925',
      size TEXT NOT NULL DEFAULT 'Única',
      model TEXT NOT NULL DEFAULT 'Estándar',
      price_delta_ars INTEGER NOT NULL DEFAULT 0,
      stock INTEGER NOT NULL DEFAULT 0,
      min_stock INTEGER NOT NULL DEFAULT 3,
      active INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS inventory_movements (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      variant_id TEXT,
      product_name TEXT NOT NULL,
      variant_label TEXT NOT NULL DEFAULT '',
      sku TEXT NOT NULL,
      type TEXT NOT NULL,
      quantity_delta INTEGER NOT NULL,
      previous_stock INTEGER NOT NULL,
      new_stock INTEGER NOT NULL,
      reason TEXT NOT NULL DEFAULT '',
      reference_id TEXT,
      user_id TEXT,
      user_name TEXT NOT NULL DEFAULT 'Sistema',
      created_at TEXT NOT NULL,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      dni TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT '',
      address TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS loyalty_cards (
      id TEXT PRIMARY KEY,
      customer_id TEXT UNIQUE NOT NULL,
      card_number TEXT UNIQUE NOT NULL,
      holder_name TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '',
      stamps_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS promotions (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      value REAL NOT NULL,
      scope TEXT NOT NULL DEFAULT 'all',
      target_id TEXT NOT NULL DEFAULT '',
      coupon_code TEXT UNIQUE,
      min_purchase_ars INTEGER NOT NULL DEFAULT 0,
      max_uses INTEGER,
      uses_count INTEGER NOT NULL DEFAULT 0,
      starts_at TEXT,
      ends_at TEXT,
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      channel TEXT NOT NULL DEFAULT 'tienda_online',
      customer_id TEXT,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL DEFAULT '',
      customer_email TEXT NOT NULL DEFAULT '',
      shipping_address TEXT NOT NULL DEFAULT '',
      shipping_method TEXT NOT NULL DEFAULT '',
      shipping_cost_ars INTEGER NOT NULL DEFAULT 0,
      payment_method TEXT NOT NULL DEFAULT '',
      payment_status TEXT NOT NULL DEFAULT 'pendiente',
      order_status TEXT NOT NULL DEFAULT 'pendiente',
      subtotal_ars INTEGER NOT NULL DEFAULT 0,
      discount_ars INTEGER NOT NULL DEFAULT 0,
      promo_code TEXT,
      total_ars INTEGER NOT NULL DEFAULT 0,
      notes TEXT NOT NULL DEFAULT '',
      created_by_user_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      variant_id TEXT,
      sku TEXT NOT NULL,
      product_name TEXT NOT NULL,
      variant_label TEXT NOT NULL DEFAULT '',
      unit_price_ars INTEGER NOT NULL,
      discount_ars INTEGER NOT NULL DEFAULT 0,
      quantity INTEGER NOT NULL,
      line_total_ars INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS store_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      data_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      user_name TEXT NOT NULL,
      user_role TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL DEFAULT 'sistema',
      entity_id TEXT,
      details TEXT NOT NULL DEFAULT '',
      ip_address TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
  `);

  // Safe additive migrations for existing databases
  const custCols = db.prepare("PRAGMA table_info(customers)").all().map(c => c.name);
  if (!custCols.includes("birthday")) {
    db.exec("ALTER TABLE customers ADD COLUMN birthday TEXT NOT NULL DEFAULT ''");
  }
  if (!custCols.includes("special_dates_json")) {
    db.exec("ALTER TABLE customers ADD COLUMN special_dates_json TEXT NOT NULL DEFAULT '[]'");
  }
  const loyCols = db.prepare("PRAGMA table_info(loyalty_cards)").all().map(c => c.name);
  if (!loyCols.includes("points")) {
    db.exec("ALTER TABLE loyalty_cards ADD COLUMN points INTEGER NOT NULL DEFAULT 0");
  }

  function withTransaction(fn) {
    db.exec("BEGIN IMMEDIATE;");
    try {
      const result = fn();
      db.exec("COMMIT;");
      return result;
    } catch (err) {
      try {
        db.exec("ROLLBACK;");
      } catch {
        // Ignore rollback failure if already rolled back
      }
      throw err;
    }
  }

  function seedInitialData() {
    // 1. Seed initial admin user ONLY if users table is empty
    const userCount = db.prepare("SELECT COUNT(*) AS cnt FROM users").get().cnt;
    let adminBootstrapped = false;
    const initialEmail = process.env.EZUST_ADMIN_EMAIL || "admin@ezustjoyas.com";
    const initialPassword = process.env.EZUST_ADMIN_PASSWORD || "EzustAdmin2026!";
    if (userCount === 0) {
      db.prepare(`
        INSERT INTO users (id, name, email, password_hash, role, permissions_json, active, created_at)
        VALUES (?, ?, ?, ?, ?, ?, 1, ?)
      `).run(
        "usr-admin-01",
        "Administrador Atelier",
        initialEmail.toLowerCase(),
        hashPassword(initialPassword),
        "admin",
        JSON.stringify(ROLE_DEFAULT_PERMISSIONS.admin),
        nowIso()
      );
      adminBootstrapped = true;
    }

    // 2. Seed store settings if empty
    const settingsRow = db.prepare("SELECT id FROM store_settings WHERE id = 1").get();
    if (!settingsRow) {
      db.prepare("INSERT INTO store_settings (id, data_json, updated_at) VALUES (1, ?, ?)").run(
        JSON.stringify(DEFAULT_SETTINGS),
        nowIso()
      );
    }

    // 3. Seed categories if empty
    const catCount = db.prepare("SELECT COUNT(*) AS cnt FROM categories").get().cnt;
    if (catCount === 0) {
      const insertCat = db.prepare(`
        INSERT INTO categories (id, slug, name, subcategories_json, sort_order, active)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      for (const cat of DEFAULT_CATEGORIES) {
        insertCat.run(cat.id, cat.slug, cat.name, JSON.stringify(cat.subcategories), cat.sortOrder, cat.active);
      }
    }

    // 4. Seed real catalog products & variants ONLY if products table is empty
    const prodCount = db.prepare("SELECT COUNT(*) AS cnt FROM products").get().cnt;
    if (prodCount === 0) {
      const insertProd = db.prepare(`
        INSERT INTO products (
          id, sku, name, description, category, subcategory,
          price_ars, discount_percent, cost_ars, image, hover_image,
          gallery_json, metals_json, sizes_json, badge, featured, is_new,
          active, min_stock, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 3, ?, ?)
      `);

      const insertVar = db.prepare(`
        INSERT INTO product_variants (
          id, product_id, sku, material, size, model, price_delta_ars, stock, min_stock, active
        ) VALUES (?, ?, ?, ?, ?, ?, 0, ?, 3, 1)
      `);

      const now = nowIso();
      withTransaction(() => {
        for (const p of INITIAL_CATALOG) {
          const gallery = [p.image, p.hoverImage].filter(Boolean);
          insertProd.run(
            p.id,
            p.sku,
            p.name,
            p.description,
            p.category,
            p.subcategory,
            p.priceARS,
            0,
            p.image,
            p.hoverImage,
            JSON.stringify(gallery),
            JSON.stringify(p.metals),
            JSON.stringify(p.sizes),
            p.badge,
            p.featured ? 1 : 0,
            p.isNew ? 1 : 0,
            now,
            now
          );

          const primaryMetal = p.metals[0] || "Plata 925";
          const sizes = p.sizes && p.sizes.length ? p.sizes : ["Única"];
          sizes.forEach((sz, idx) => {
            const cleanSize = sz.replace(/[^a-zA-Z0-9]/g, "").toUpperCase() || `V${idx + 1}`;
            insertVar.run(
              `${p.id}-var-${idx + 1}`,
              p.id,
              `${p.sku}-${cleanSize}`,
              primaryMetal,
              sz,
              "Original Atelier",
              0
            );
          });
        }
      });
    }

    return { adminBootstrapped, initialEmail, initialPassword };
  }

  const seedInfo = seedInitialData();

  function getEffectivePermissions(userRow) {
    if (!userRow) return [];
    const custom = safeJsonParse(userRow.permissions_json, null);
    if (Array.isArray(custom) && custom.length > 0) return custom;
    return ROLE_DEFAULT_PERMISSIONS[userRow.role] || [];
  }

  function hasPermission(user, perm) {
    if (!user || !user.active) return false;
    const perms = user.permissions || getEffectivePermissions(user);
    return perms.includes("*") || perms.includes(perm);
  }

  function logAudit({ userId = null, userName = "Sistema", userRole = "system", action, entityType = "sistema", entityId = null, details = "", ipAddress = "" }) {
    db.prepare(`
      INSERT INTO audit_logs (id, user_id, user_name, user_role, action, entity_type, entity_id, details, ip_address, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      generateId("aud"),
      userId,
      userName,
      userRole,
      action,
      entityType,
      entityId,
      details,
      ipAddress,
      nowIso()
    );
  }

  function getSettings() {
    const row = db.prepare("SELECT data_json FROM store_settings WHERE id = 1").get();
    return row ? { ...DEFAULT_SETTINGS, ...safeJsonParse(row.data_json, {}) } : { ...DEFAULT_SETTINGS };
  }

  return {
    db,
    dbPath,
    seedInfo,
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
    hasPermission,
    logAudit,
    getSettings
  };
}

module.exports = { createDatabase, DEFAULT_SETTINGS, DEFAULT_CATEGORIES };
