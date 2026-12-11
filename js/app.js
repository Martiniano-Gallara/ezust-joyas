
// --- Products Database ---
const PRODUCTS_DATA = [
  {
    id: "ez-real-01",
    name: "Anillo Solitario Óvalo Biselado & Pavé",
    category: "anillos",
    priceARS: 48500,
    installments: "6 cuotas sin interés de $8.083",
    badge: "Bestseller Atelier",
    image: "assets/products_hq/ez-real-01_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-01_detail.jpg",
    metals: ["Plata 925", "Circonia Oval", "Micro Pavé"],
    description: "Exclusivo anillo solitario en Plata 925 con circonia oval engarzada en bisel protector contemporáneo y brazos laterales con micro pavé brillante de alta refracción.",
    rating: 5,
    sizes: ["12", "14", "16", "18", "20"],
    inStock: true
  },
  {
    id: "ez-real-02",
    name: "Anillo Solitario Flor Marquise",
    category: "anillos",
    priceARS: 46200,
    installments: "6 cuotas sin interés de $7.700",
    badge: "Brillo Sutil",
    image: "assets/products_hq/ez-real-02_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-02_detail.jpg",
    metals: ["Plata 925", "Circonias Navette"],
    description: "Anillo solitario de diseño botánico con circonias de corte marquise facetadas que componen un motivo floral y destello estelar en Plata Esterlina 925.",
    rating: 5,
    sizes: ["12", "14", "16", "18", "20"],
    inStock: true
  },
  {
    id: "ez-real-03",
    name: "Anillo Solitario Oval Doble Pavé",
    category: "anillos",
    priceARS: 52000,
    installments: "6 cuotas sin interés de $8.666",
    badge: "Pieza Destacada",
    image: "assets/products_hq/ez-real-03_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-03_detail.jpg",
    metals: ["Plata 925", "Circonia Oval", "Micro Pavé"],
    description: "Anillo de compromiso y alta gala con circonia oval central de corte brillante y cuerpo fino revestido con engarce continuo de micro pavé en Plata 925 maciza.",
    rating: 5,
    sizes: ["12", "14", "16", "18", "20"],
    inStock: true
  },
  {
    id: "ez-real-04",
    name: "Aros Colgantes Gota & Baguette Esmeralda",
    category: "aros",
    priceARS: 56800,
    installments: "6 cuotas sin interés de $9.466",
    badge: "Colección Noche",
    image: "assets/products_hq/ez-real-04_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-04_detail.jpg",
    metals: ["Plata 925", "Circonias Corte Gota & Baguette"],
    description: "Aros articulados de alta distinción con circonia corte gota superior y colgante rectangular corte esmeralda / baguette de máxima pureza óptica en Plata 925.",
    rating: 5,
    sizes: ["Largo: 2.2 cm"],
    inStock: true
  },
  {
    id: "ez-real-05",
    name: "Aros Pasantes Trío Marquise & Perla Dorada",
    category: "aros",
    priceARS: 44500,
    installments: "6 cuotas sin interés de $7.416",
    badge: "Elegancia Clásica",
    image: "assets/products_hq/ez-real-05_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-05_detail.jpg",
    metals: ["Baño de Oro 18K", "Perla Natural", "Circonias Navette"],
    description: "Delicados aros pasantes asimétricos con micro perla natural de río y circonias navette facetadas engarzadas sobre estructura en acabado oro champán.",
    rating: 5,
    sizes: ["Pasantes Mini: 1.1 cm"],
    inStock: true
  },
  {
    id: "ez-real-06",
    name: "Aros Colgantes Barra & Botón Nácar",
    category: "aros",
    priceARS: 42900,
    installments: "6 cuotas sin interés de $7.150",
    badge: "Alta Joyería",
    image: "assets/products_hq/ez-real-06_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-06_detail.jpg",
    metals: ["Plata 925", "Nácar Natural"],
    description: "Aros pasantes modernos con barra vertical minimalista en Plata 925 y dije botón circular colgante con centro en nácar natural de acabado iridiscente.",
    rating: 5,
    sizes: ["Largo: 2.5 cm"],
    inStock: true
  },
  {
    id: "ez-real-07",
    name: "Anillo Solitario Princesa Halo Dorado",
    category: "anillos",
    priceARS: 49500,
    installments: "6 cuotas sin interés de $8.250",
    badge: "Línea Premium",
    image: "assets/products_hq/ez-real-07_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-07_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonia Princesa", "Halo Pavé"],
    description: "Anillo solitario de la línea premium en plata enchapada en oro 18K con circonia central cuadrada corte princesa y halo perimetral con acabado milgrain.",
    rating: 5,
    sizes: ["12", "14", "16", "18", "20"],
    inStock: true
  },
  {
    id: "ez-real-08",
    name: "Anillo Majestic Solitario Cushion & Pavé Triple",
    category: "anillos",
    priceARS: 58900,
    installments: "6 cuotas sin interés de $9.816",
    badge: "Alta Gala",
    image: "assets/products_hq/ez-real-08_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-08_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonia Cushion", "Baguettes Pavé"],
    description: "Suntuoso anillo de compromiso y gala con gema cushion en cuatro grifas doradas, flanqueada por canal de baguettes y doble borde en micro pavé suizo.",
    rating: 5,
    sizes: ["12", "14", "16", "18", "20"],
    inStock: true
  },
  {
    id: "ez-real-09",
    name: "Anillo Esculpido Nudo Infinito Oro 18K",
    category: "anillos",
    priceARS: 44800,
    installments: "6 cuotas sin interés de $7.466",
    badge: "Diseño Exclusivo",
    image: "assets/products_hq/ez-real-09_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-09_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Pulido Espejo"],
    description: "Diseño escultórico contemporáneo en plata enchapada en oro 18K con motivo de lazo infinito fluido y acabado espejo de máxima refracción.",
    rating: 5,
    sizes: ["12", "14", "16", "18", "20"],
    inStock: true
  },
  {
    id: "ez-real-10",
    name: "Anillo Cuádruple Banda Cruzada Baguette & Pavé",
    category: "anillos",
    priceARS: 56500,
    installments: "6 cuotas sin interés de $9.416",
    badge: "Bestseller Dorado",
    image: "assets/products_hq/ez-real-10_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-10_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonias Baguette", "Micro Pavé"],
    description: "Impactante diseño de cuatro bandas cruzadas entrelazadas que alternan oro pulido y senderos de micro pavé, coronadas por dos gemas corte baguette biseladas.",
    rating: 5,
    sizes: ["12", "14", "16", "18", "20"],
    inStock: true
  },
  {
    id: "ez-real-11",
    name: "Anillo Clavo Envolvente Pavé Oro 18K",
    category: "anillos",
    priceARS: 47900,
    installments: "6 cuotas sin interés de $7.983",
    badge: "Tendencia Icon",
    image: "assets/products_hq/ez-real-11_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-11_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Micro Pavé Suizo"],
    description: "Silueta moderna envolvente inspirada en el icónico diseño clavo, con cabeza facetada y extremo afilado completamente revestidos en micro circonias engarzadas a mano.",
    rating: 5,
    sizes: ["12", "14", "16", "18", "20"],
    inStock: true
  },
  {
    id: "ez-real-12",
    name: "Anillo Espiral Torzado Dúo Bisel Oro 18K",
    category: "anillos",
    priceARS: 43500,
    installments: "6 cuotas sin interés de $7.250",
    badge: "Línea Premium",
    image: "assets/products_hq/ez-real-12_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-12_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonias Biseladas"],
    description: "Anillo de silueta tubular con motivo central de espirales torzadas y dos gemas de circonia engarzadas en bisel cerrado de inspiración atelier.",
    rating: 5,
    sizes: ["12", "14", "16", "18", "20"],
    inStock: true
  },
  {
    id: "ez-real-13",
    name: "Anillo Solitario Pavé Bombé Oro 18K",
    category: "anillos",
    priceARS: 53200,
    installments: "6 cuotas sin interés de $8.866",
    badge: "Pieza Destacada",
    image: "assets/products_hq/ez-real-13_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-13_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonia Corte Brillante", "Pavé Cuádruple"],
    description: "Anillo abovedado estilo bombé enchapado en oro 18K, revestido con cuatro hileras continuas de micro pavé y solitario central elevado en cuatro grifas.",
    rating: 5,
    sizes: ["12", "14", "16", "18", "20"],
    inStock: true
  },
  {
    id: "ez-real-14",
    name: "Media Alianza Rivière Oro 18K",
    category: "anillos",
    priceARS: 42000,
    installments: "6 cuotas sin interés de $7.000",
    badge: "Clásico Eterno",
    image: "assets/products_hq/ez-real-14_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-14_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonias Rivière Canal"],
    description: "Atemporal media alianza estilo rivière con hilera continua de circonias corte brillante engarzadas al ras en canal protegido de oro 18K.",
    rating: 5,
    sizes: ["12", "14", "16", "18", "20"],
    inStock: true
  },
  {
    id: "ez-real-15",
    name: "Anillo Sin Fin Corona Marquise & Milgrain",
    category: "anillos",
    priceARS: 41500,
    installments: "6 cuotas sin interés de $6.916",
    badge: "Delicadeza",
    image: "assets/products_hq/ez-real-15_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-15_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonias Navette", "Borde Milgrain"],
    description: "Anillo sin fin ultra delicado con silueta festoneada de marquesitas y círculos alternados con borde milgrain artesanal y destellos de micro circonias.",
    rating: 5,
    sizes: ["12", "14", "16", "18", "20"],
    inStock: true
  },
  {
    id: "ez-real-16",
    name: "Anillo Círculo Karma & Brazos Pavé Oro 18K",
    category: "anillos",
    priceARS: 45000,
    installments: "6 cuotas sin interés de $7.500",
    badge: "Significado & Brillo",
    image: "assets/products_hq/ez-real-16_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-16_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonias Corte Brillante"],
    description: "Anillo con motivo circular calado que evoca el círculo del karma y la armonía, rodeado por pavé continuo y brazos laterales engarzados con micro gemas.",
    rating: 5,
    sizes: ["12", "14", "16", "18", "20"],
    inStock: true
  },
  {
    id: "ez-real-17",
    name: "Anillo Cúpula Pavé Rainbow Oro 18K",
    category: "anillos",
    priceARS: 48900,
    installments: "6 cuotas sin interés de $8.150",
    badge: "Edición Color",
    image: "assets/products_hq/ez-real-17_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-17_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Gemas Multicolor", "Micro Pavé Suizo"],
    description: "Diseño audaz y sofisticado con cúpula abovedada engarzada con pavé multicolor en tonalidades zafiro, rubí y esmeralda sobre oro pulido 18K.",
    rating: 5,
    sizes: ["12", "14", "16", "18", "20"],
    inStock: true
  },
  {
    id: "ez-real-18",
    name: "Anillo Cúpula Satinada Oro Cepillado & Pavé",
    category: "anillos",
    priceARS: 51500,
    installments: "6 cuotas sin interés de $8.583",
    badge: "Textura Atelier",
    image: "assets/products_hq/ez-real-18_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-18_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Acabado Satinado Florentino", "Micro Pavé"],
    description: "Pieza de autor con centro oval abovedado en acabado mate cepillado estilo florentino en oro 18K, contrastado con brazos laterales en canal brillante de micro pavé.",
    rating: 5,
    sizes: ["12", "14", "16", "18", "20"],
    inStock: true
  },
  {
    id: "ez-real-19",
    name: "Gargantilla Doble Hijos & Corazones Cristal Oro 18K",
    category: "collares",
    priceARS: 62500,
    installments: "6 cuotas sin interés de $10.416",
    badge: "Especial Mamá",
    image: "assets/products_hq/ez-real-19_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-19_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonia Corazón Rosa & Celeste", "Siluetas Hijos"],
    description: "Exclusivo set doble de gargantillas en plata enchapada en oro 18K con medallas caladas de hijos con micro circonia engarzada y gemas facetadas en corte corazón en tonos rosa y aguamarina.",
    rating: 5,
    sizes: ["40 cm + 5 cm ext", "45 cm + 5 cm ext"],
    inStock: true
  },
  {
    id: "ez-real-20",
    name: "Aros Pasantes Mariposa Baguette & Pavé Oro 18K",
    category: "aros",
    priceARS: 46800,
    installments: "6 cuotas sin interés de $7.800",
    badge: "Diseño Exclusivo",
    image: "assets/products_hq/ez-real-20_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-20_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonias Baguette", "Micro Pavé Suizo"],
    description: "Delicados aros pasantes con silueta de mariposa en oro 18K, con alas superiores en canal de circonias corte baguette y alas inferiores en micro pavé resplandeciente.",
    rating: 5,
    sizes: ["Pasantes: 1.6 cm"],
    inStock: true
  },
  {
    id: "ez-real-21",
    name: "Dúo Gargantillas Hijos Amor Eterno Oro 18K",
    category: "collares",
    priceARS: 59900,
    installments: "6 cuotas sin interés de $9.983",
    badge: "Colección Afectos",
    image: "assets/products_hq/ez-real-21_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-21_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonia Corazón Celeste & Rosa", "Siluetas Hijos"],
    description: "Gargantilla articulada con siluetas de nenes o nenas en oro pulido 18K enlazadas a un corazón central de cristal facetado de máxima pureza óptica.",
    rating: 5,
    sizes: ["42 cm + ext", "45 cm + ext"],
    inStock: true
  },
  {
    id: "ez-real-22",
    name: "Gargantilla Medalla Corazón & Gema Niño Oro 18K",
    category: "collares",
    priceARS: 64200,
    installments: "6 cuotas sin interés de $10.700",
    badge: "Edición Limitada",
    image: "assets/products_hq/ez-real-22_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-22_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonia Celeste Corte Gota", "Corazón Pavé"],
    description: "Collar en capas de dos vueltas en oro 18K con colgante de gema silueta infantil y dije corazón calado con borde en micro pavé brillante.",
    rating: 5,
    sizes: ["45 cm + 5 cm ext"],
    inStock: true
  },
  {
    id: "ez-real-23",
    name: "Conjunto Gargantilla & Aros Flor de Circonias Oro 18K",
    category: "collares",
    priceARS: 68500,
    installments: "6 cuotas sin interés de $11.416",
    badge: "Set Completo",
    image: "assets/products_hq/ez-real-23_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-23_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Circonias Corte Brillante"],
    description: "Conjunto armónico de gargantilla y aros pasantes con motivo botánico de flor estilizada de cinco pétalos, cada uno engarzado con circonia central de destello radiante.",
    rating: 5,
    sizes: ["Cadena 45 cm", "Aros 1.4 cm"],
    inStock: true
  },
  {
    id: "ez-real-24",
    name: "Aros Argollitas Trilogía Gemas Multicolor Oro 18K",
    category: "aros",
    priceARS: 47500,
    installments: "6 cuotas sin interés de $7.916",
    badge: "Arcoíris Imperial",
    image: "assets/products_hq/ez-real-24_main.jpg",
    hoverImage: "assets/products_hq/details/ez-real-24_detail.jpg",
    metals: ["Plata Enchapada en Oro 18K", "Gemas Zafiro, Rubí, Esmeralda & Circonia"],
    description: "Aros argollitas de oro 18K con engarce en grifas individuales de tres gemas facetadas multicolor (corte cuadrado y oval) combinando tonos esmeralda, rubí, zafiro y circonia pura.",
    rating: 5,
    sizes: ["Diámetro: 1.5 cm"],
    inStock: true
  }
];

// --- Currency Config (hydrated from /api/store/bootstrap) ---
const CURRENCY_RATES = {
  ARS: { symbol: "$", rate: 1, format: (val) => `$ ${Math.round(val).toLocaleString("es-AR")}` },
  USD: { symbol: "USD $", rate: 0.00095, format: (val) => `USD $ ${(val * 0.00095).toFixed(0)}` },
  EUR: { symbol: "€", rate: 0.00088, format: (val) => `€ ${(val * 0.00088).toFixed(0)}` }
};

let currentCurrency = "ARS";
let liveStoreBootstrap = null;
let appliedCartCoupon = null;

// --- State Management ---
let state = {
  cart: JSON.parse(localStorage.getItem("ezust_cart") || localStorage.getItem("eziust_cart") || "[]"),
  wishlist: JSON.parse(localStorage.getItem("ezust_wishlist") || localStorage.getItem("eziust_wishlist") || "[]"),
  currentCategory: "all",
  currentSort: "featured"
};

function getEffectivePriceARS(product) {
  if (!product) return 0;
  if (typeof product.finalPriceARS === "number") return product.finalPriceARS;
  const pct = Number(product.effectiveDiscountPercent || product.discountPercent || 0);
  if (pct > 0) return Math.round(product.priceARS * (1 - pct / 100));
  return product.priceARS;
}

async function loadStoreBootstrap() {
  try {
    const res = await fetch("/api/store/bootstrap", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    liveStoreBootstrap = data;

    if (data.store && data.store.currencies) {
      for (const [code, cfg] of Object.entries(data.store.currencies)) {
        if (!cfg) continue;
        const rate = Number(cfg.rate) || 1;
        const symbol = cfg.symbol || code;
        CURRENCY_RATES[code] = {
          symbol,
          rate,
          active: cfg.active !== false,
          format: (val) => code === "ARS"
            ? `$ ${Math.round(val).toLocaleString("es-AR")}`
            : `${symbol} ${(val * rate).toFixed(0)}`
        };
      }
      if (data.store.defaultCurrency && CURRENCY_RATES[data.store.defaultCurrency]?.active !== false) {
        currentCurrency = data.store.defaultCurrency;
      }
      syncCurrencyDropdownOptions();
    }

    syncCatalogCategoryButtons();
    renderProducts();
    renderCart();
    renderWishlist();
  } catch (err) {
    console.warn("[Ezüst] Storefront bootstrap fallback:", err.message);
  }
}

function syncCurrencyDropdownOptions() {
  const menu = document.getElementById("currencyMenu");
  const label = document.getElementById("currentCurrencyLabel");
  if (label) label.innerText = currentCurrency;
  if (!menu || !liveStoreBootstrap?.store?.currencies) return;

  const names = { ARS: "Pesos ($)", USD: "Dólares ($)", EUR: "Euros (€)" };
  const entries = Object.entries(liveStoreBootstrap.store.currencies).filter(([, c]) => c && c.active !== false);
  if (entries.length === 0) return;

  menu.innerHTML = entries.map(([code]) => `
    <button type="button" class="currency-menu-item ${code === currentCurrency ? "active" : ""}" data-currency="${code}">
      <span class="currency-item-code">${code}</span>
      <span class="currency-item-name">${names[code] || code}</span>
      <span class="currency-item-dot">✦</span>
    </button>
  `).join("");
  initCurrencySelector();
}

function syncCatalogCategoryButtons() {
  const bar = document.querySelector(".filter-categories");
  if (bar && liveStoreBootstrap?.categories?.length) {
    bar.innerHTML = `
      ${liveStoreBootstrap.categories.map(c => `
        <button class="filter-btn ${state.currentCategory === c.slug ? "active" : ""}" data-category="${c.slug}">${c.name}</button>
      `).join("")}
      <button class="filter-btn ${state.currentCategory === "all" ? "active" : ""}" data-category="all">Todas las Joyas</button>
    `;
  }
  decorateCatalogCategoryButtons();
}

const CATEGORY_FALLBACK_IMAGES = {
  all: "assets/img/silver_rings_necklace_real.jpg",
  anillos: "assets/products_hq/ez-real-01_main.jpg",
  collares: "assets/products_hq/ez-real-19_main.jpg",
  pulseras: "assets/img/product_bracelet_layering.jpg",
  aros: "assets/products_hq/ez-real-04_main.jpg",
  nupcial: "assets/products_hq/ez-real-08_main.jpg"
};

function decorateCatalogCategoryButtons() {
  const products = getCatalogProducts();
  document.querySelectorAll(".filter-btn").forEach(button => {
    const category = button.dataset.category;
    const existingLabel = button.querySelector(".filter-category-label");
    const label = existingLabel ? existingLabel.textContent.trim() : button.textContent.trim();
    const product = category === "all" ? null : products.find(item => item.category === category);
    const imgSrc = (product && product.image) || CATEGORY_FALLBACK_IMAGES[category] || "assets/img/ezust_emblem_square.jpg";
    button.hidden = false;
    button.innerHTML = `<span class="filter-category-image"><img src="${imgSrc}" alt="${label}" loading="lazy"></span><span class="filter-category-label">${label}</span>`;
  });
}

// --- DOM Elements ---
document.addEventListener("DOMContentLoaded", () => {
  // Parse category query parameter (e.g. ?category=anillos)
  const urlParams = new URLSearchParams(window.location.search);
  const cat = urlParams.get("category");
  if (cat) {
    state.currentCategory = cat;
  }

  preventPageZoom();
  initHeader();
  initHeroCinematics();
  decorateCatalogCategoryButtons();
  renderProducts();
  initFilterCategoriesScroll();
  initTestimonialsCarousel();
  initDrawers();
  initModals();
  initRingSizer();
  initCurrencySelector();
  initSearch();
  initNewsletter();
  updateCartBadge();
  updateWishlistBadge();
  loadStoreBootstrap();
});

// --- 4K Cinematic Hero & Micro-Interactions (Delicate Diamond Sparkles) ---
function initHeroCinematics() {
  const canvas = document.getElementById("heroSparklesCanvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  let width = (canvas.width = canvas.offsetWidth || window.innerWidth);
  let height = (canvas.height = canvas.offsetHeight || window.innerHeight);

  window.addEventListener("resize", () => {
    width = canvas.width = canvas.offsetWidth || window.innerWidth;
    height = canvas.height = canvas.offsetHeight || window.innerHeight;
  });

  const particles = [];
  const PARTICLE_COUNT = 36;

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 0.8 + 0.6, // Pequeños brillitos (0.6px a 1.4px)
      phase: Math.random() * Math.PI * 2,
      phaseSpeed: Math.random() * 0.03 + 0.015,
      speedX: (Math.random() - 0.5) * 0.25,
      speedY: -Math.random() * 0.35 - 0.1,
      color: Math.random() > 0.4 ? "245, 225, 185" : "255, 245, 225"
    });
  }

  function renderSparkles() {
    ctx.clearRect(0, 0, width, height);

    particles.forEach((p) => {
      p.x += p.speedX;
      p.y += p.speedY;
      p.phase += p.phaseSpeed;

      if (p.y < -10) {
        p.y = height + 10;
        p.x = Math.random() * width;
      }
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;

      // Twinkle pulsation
      const alpha = Math.max(0, Math.sin(p.phase));
      if (alpha <= 0.02) return;

      const glintLen = p.size * (2.8 + alpha * 1.8); // 2px - 5px micro-destello

      // 1. Centro fino nítido (núcleo blanco brillante)
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.7, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha * 0.95)})`;
      ctx.fill();

      // 2. Micro rayos en cruz (destello fino de joya de 4 puntas)
      ctx.strokeStyle = `rgba(${p.color}, ${alpha * 0.75})`;
      ctx.lineWidth = 0.65;

      // Rayo horizontal
      ctx.beginPath();
      ctx.moveTo(p.x - glintLen, p.y);
      ctx.lineTo(p.x + glintLen, p.y);
      ctx.stroke();

      // Rayo vertical
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - glintLen);
      ctx.lineTo(p.x, p.y + glintLen);
      ctx.stroke();
    });

    requestAnimationFrame(renderSparkles);
  }

  renderSparkles();
}

// --- Prevent Accidental Mobile Zoom & Gestures ---
function preventPageZoom() {
  // Prevent iOS pinch zoom gestures
  document.addEventListener("gesturestart", (e) => e.preventDefault(), { passive: false });
  document.addEventListener("gesturechange", (e) => e.preventDefault(), { passive: false });
  document.addEventListener("gestureend", (e) => e.preventDefault(), { passive: false });

  // Prevent multi-touch pinch to zoom
  document.addEventListener("touchstart", (e) => {
    if (e.touches && e.touches.length > 1) {
      e.preventDefault();
    }
  }, { passive: false });

  // Prevent double tap to zoom on non-interactive elements
  let lastTouch = 0;
  document.addEventListener("touchend", (e) => {
    const now = Date.now();
    if (now - lastTouch <= 300) {
      if (!e.target.closest("button, a, input, select, textarea, label, [role='button']")) {
        e.preventDefault();
      }
    }
    lastTouch = now;
  }, { passive: false });
}

// --- Header Scroll & Mobile Nav ---
function initHeader() {
  const header = document.querySelector(".site-header");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 40) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  });

  const mobileBtn = document.getElementById("mobileMenuBtn");
  const mobileDrawer = document.getElementById("mobileNavDrawer");
  const mobileClose = document.getElementById("mobileNavClose");
  const overlay = document.getElementById("drawerOverlay");

  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener("click", () => {
      mobileDrawer.classList.add("active");
      if (overlay) overlay.classList.add("active");
    });

    if (mobileClose) {
      mobileClose.addEventListener("click", () => {
        mobileDrawer.classList.remove("active");
        if (overlay) overlay.classList.remove("active");
      });
    }

    const mobileWishlistLink = document.getElementById("mobileWishlistLink");
    if (mobileWishlistLink) {
      mobileWishlistLink.addEventListener("click", (e) => {
        e.preventDefault();
        mobileDrawer.classList.remove("active");
        const wishlistDrawer = document.getElementById("wishlistDrawer");
        if (wishlistDrawer && typeof openDrawer === "function") {
          openDrawer(wishlistDrawer);
        }
      });
    }

    document.querySelectorAll(".mobile-nav-link").forEach(link => {
      if (link.id === "mobileWishlistLink") return;
      link.addEventListener("click", () => {
        mobileDrawer.classList.remove("active");
        if (overlay) overlay.classList.remove("active");
      });
    });
  }
}

// --- Render Products Catalog ---
// Helper to dynamically read catalog products from unified backend database (fallback to PRODUCTS_DATA offline)
function getCatalogProducts() {
  if (liveStoreBootstrap && Array.isArray(liveStoreBootstrap.products)) {
    return liveStoreBootstrap.products;
  }
  return PRODUCTS_DATA;
}

function renderProducts() {
  const grid = document.getElementById("productsGrid");
  if (!grid) return;

  decorateCatalogCategoryButtons();

  let filtered = [...getCatalogProducts()];

  // Category filter
  if (state.currentCategory !== "all") {
    filtered = filtered.filter(p => p.category === state.currentCategory);
  }

  // Sort filter
  if (state.currentSort === "low-price") {
    filtered.sort((a, b) => getEffectivePriceARS(a) - getEffectivePriceARS(b));
  } else if (state.currentSort === "high-price") {
    filtered.sort((a, b) => getEffectivePriceARS(b) - getEffectivePriceARS(a));
  } else {
    filtered.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  }

  const limitAttr = grid.getAttribute("data-limit");
  if (limitAttr) {
    const limitNum = parseInt(limitAttr, 10);
    if (!isNaN(limitNum) && limitNum > 0) {
      filtered = filtered.slice(0, limitNum);
    }
  }

  grid.innerHTML = "";

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem;">
        <p style="font-family: var(--font-serif); font-size: 1.4rem; color: var(--text-muted);">
          No se encontraron joyas en esta categoría seleccionada.
        </p>
      </div>
    `;
    return;
  }

  filtered.forEach(product => {
    const isWished = state.wishlist.some(item => item.id === product.id);
    const effectivePrice = getEffectivePriceARS(product);
    const discountPct = Number(product.effectiveDiscountPercent || product.discountPercent || 0);
    const isOutOfStock = Boolean(product.isOutOfStock || (typeof product.totalStock === "number" && product.totalStock <= 0));
    const installmentVal = Math.round(effectivePrice / 6);
    const formattedPrice = CURRENCY_RATES[currentCurrency].format(effectivePrice);
    const formattedOriginal = CURRENCY_RATES[currentCurrency].format(product.priceARS);

    let badgeText = product.badge || "";
    if (isOutOfStock) badgeText = "Agotado";
    else if (discountPct > 0) badgeText = `${discountPct}% OFF`;
    else if (product.isNew && !badgeText) badgeText = "Novedad";

    const card = document.createElement("article");
    card.className = `product-card ${isOutOfStock ? "is-out-of-stock" : ""}`;
    card.innerHTML = `
      ${badgeText ? `<span class="product-badge-tag ${isOutOfStock ? "badge-agotado" : (discountPct > 0 ? "badge-promo" : "")}">${badgeText}</span>` : ""}
      
      <div class="product-media-container" onclick="openQuickView('${product.id}')" style="cursor: pointer;">
        <img src="${product.image}" alt="${product.name}" class="product-img-main" loading="lazy">
        <img src="${product.hoverImage || product.image}" alt="${product.name} detalle" class="product-img-hover" loading="lazy">
      </div>

      <div class="product-card-actions">
        <button class="btn-card-quick" onclick="openQuickView('${product.id}')">
          <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
            <circle cx="12" cy="12" r="3"></circle>
          </svg>
          Vista Rápida
        </button>
        <button class="btn-card-wish ${isWished ? 'active' : ''}" onclick="toggleWishlist('${product.id}')" title="Guardar en Favoritos">
          <svg width="16" height="16" fill="${isWished ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"></path>
          </svg>
        </button>
      </div>

      <div class="product-info">
        <span class="product-category-sub">${product.subcategory ? `${product.category} · ${product.subcategory}` : product.category}</span>
        <h3 class="product-title" onclick="openQuickView('${product.id}')" style="cursor: pointer;">${product.name}</h3>
        
        <div class="product-metals-list">
          <span class="metal-dot metal-gold" title="Oro 18K"></span>
          <span class="metal-dot metal-silver" title="Plata 925"></span>
          <span class="metal-label-text">${(product.metals || []).join(" · ")}</span>
        </div>

        <div class="product-pricing">
          <div style="display:flex; align-items:baseline; gap:0.5rem; flex-wrap:wrap;">
            <span class="product-price">${formattedPrice}</span>
            ${discountPct > 0 ? `<span class="product-price-old">${formattedOriginal}</span>` : ""}
          </div>
          <span class="product-installments">6x $ ${Number(installmentVal).toLocaleString("es-AR")} sin interés</span>
        </div>

        <button class="btn-add-bag-card" ${isOutOfStock ? "disabled" : ""} onclick="addToCart('${product.id}')">
          <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"></path>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <path d="M16 10a4 4 0 01-8 0"></path>
          </svg>
          ${isOutOfStock ? "Sin Stock" : "Añadir a la Bolsa"}
        </button>
      </div>
    `;

    grid.appendChild(card);
  });

  // Synchronize and attach filter buttons click
  document.querySelectorAll(".filter-btn").forEach(btn => {
    if (btn.getAttribute("data-category") === state.currentCategory) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }

    btn.onclick = () => {
      const slider = btn.closest(".filter-categories");
      if (slider && slider.dataset.dragged === "true") {
        return;
      }
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.currentCategory = btn.getAttribute("data-category");
      renderProducts();
      btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    };
  });

  const sortSelect = document.getElementById("catalogSort");
  if (sortSelect) {
    sortSelect.onchange = (e) => {
      state.currentSort = e.target.value;
      renderProducts();
    };
  }
}

// --- Horizontal Scroll & Drag for Category Filters ---
function initFilterCategoriesScroll() {
  document.querySelectorAll(".filter-categories").forEach(slider => {
    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;
    let hasDragged = false;
    const dragThreshold = 10;

    const parent = slider.closest(".filter-categories-wrap") || slider.parentElement;
    const btnLeft = parent ? parent.querySelector(".filter-scroll-left") : null;
    const btnRight = parent ? parent.querySelector(".filter-scroll-right") : null;

    const updateArrows = () => {
      if (!btnLeft && !btnRight) return;
      const maxScroll = slider.scrollWidth - slider.clientWidth;
      if (maxScroll <= 4) {
        if (btnLeft) btnLeft.classList.add("hidden");
        if (btnRight) btnRight.classList.add("hidden");
        return;
      }
      if (btnLeft) {
        if (slider.scrollLeft <= 4) {
          btnLeft.classList.add("hidden");
        } else {
          btnLeft.classList.remove("hidden");
        }
      }
      if (btnRight) {
        if (slider.scrollLeft >= maxScroll - 4) {
          btnRight.classList.add("hidden");
        } else {
          btnRight.classList.remove("hidden");
        }
      }
    };

    // Mouse Drag To Scroll
    slider.addEventListener("mousedown", (e) => {
      isDown = true;
      hasDragged = false;
      slider.dataset.dragged = "false";
      slider.classList.add("is-dragging");
      startX = e.pageX - slider.offsetLeft;
      scrollLeft = slider.scrollLeft;
    });

    window.addEventListener("mouseup", () => {
      if (!isDown) return;
      isDown = false;
      slider.classList.remove("is-dragging");
      setTimeout(() => {
        slider.dataset.dragged = "false";
      }, 60);
    });

    window.addEventListener("mousemove", (e) => {
      if (!isDown) return;
      const x = e.pageX - slider.offsetLeft;
      const walk = (x - startX) * 1.5;
      if (Math.abs(walk) > dragThreshold) {
        hasDragged = true;
        slider.dataset.dragged = "true";
      }
      slider.scrollLeft = scrollLeft - walk;
      updateArrows();
    });

    // Horizontal mouse wheel scrolling
    slider.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && slider.scrollWidth > slider.clientWidth) {
        e.preventDefault();
        slider.scrollLeft += e.deltaY;
        updateArrows();
      }
    }, { passive: false });

    slider.addEventListener("scroll", updateArrows, { passive: true });

    // Arrow controls
    if (btnLeft) {
      btnLeft.addEventListener("click", (e) => {
        e.preventDefault();
        slider.scrollBy({ left: -220, behavior: "smooth" });
      });
    }
    if (btnRight) {
      btnRight.addEventListener("click", (e) => {
        e.preventDefault();
        slider.scrollBy({ left: 220, behavior: "smooth" });
      });
    }

    // Auto-scroll active item into view on load
    const activeBtn = slider.querySelector(".filter-btn.active");
    if (activeBtn) {
      setTimeout(() => {
        activeBtn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        updateArrows();
      }, 100);
    } else {
      setTimeout(updateArrows, 100);
    }

    window.addEventListener("resize", updateArrows);
  });
}

// --- Testimonials Horizontal Carousel ---
function initTestimonialsCarousel() {
  const track = document.getElementById("testimonialsTrack");
  const prevBtn = document.getElementById("testiPrevBtn");
  const nextBtn = document.getElementById("testiNextBtn");
  const dotsContainer = document.getElementById("testimonialsDots");

  if (!track) return;

  const cards = track.querySelectorAll(".testimonial-card");
  const dots = dotsContainer ? dotsContainer.querySelectorAll(".testi-dot") : [];

  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;
  let hasDragged = false;

  const updateControls = () => {
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (prevBtn) {
      if (track.scrollLeft <= 8) {
        prevBtn.classList.add("hidden");
      } else {
        prevBtn.classList.remove("hidden");
      }
    }
    if (nextBtn) {
      if (track.scrollLeft >= maxScroll - 8) {
        nextBtn.classList.add("hidden");
      } else {
        nextBtn.classList.remove("hidden");
      }
    }

    // Update active dot
    if (dots.length > 0 && cards.length > 0) {
      const cardWidth = cards[0].offsetWidth + 20;
      const activeIndex = Math.min(
        dots.length - 1,
        Math.max(0, Math.round(track.scrollLeft / cardWidth))
      );
      dots.forEach((dot, idx) => {
        if (idx === activeIndex) {
          dot.classList.add("active");
        } else {
          dot.classList.remove("active");
        }
      });
    }
  };

  // Drag to scroll
  track.addEventListener("mousedown", (e) => {
    isDown = true;
    hasDragged = false;
    track.classList.add("is-dragging");
    startX = e.pageX - track.offsetLeft;
    scrollLeft = track.scrollLeft;
  });

  window.addEventListener("mouseup", () => {
    if (!isDown) return;
    isDown = false;
    track.classList.remove("is-dragging");
  });

  track.addEventListener("mousemove", (e) => {
    if (!isDown) return;
    const x = e.pageX - track.offsetLeft;
    const walk = (x - startX) * 1.4;
    if (Math.abs(walk) > 4) hasDragged = true;
    track.scrollLeft = scrollLeft - walk;
    updateControls();
  });

  track.addEventListener("scroll", updateControls, { passive: true });

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      const cardWidth = cards[0] ? cards[0].offsetWidth + 20 : 280;
      track.scrollBy({ left: -cardWidth, behavior: "smooth" });
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      const cardWidth = cards[0] ? cards[0].offsetWidth + 20 : 280;
      track.scrollBy({ left: cardWidth, behavior: "smooth" });
    });
  }

  // Dots click navigation
  dots.forEach((dot, idx) => {
    dot.addEventListener("click", () => {
      if (cards[idx]) {
        cards[idx].scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
      }
    });
  });

  setTimeout(updateControls, 100);
  window.addEventListener("resize", updateControls);
}

// --- Cart & Wishlist Drawers ---
function initDrawers() {
  const overlay = document.getElementById("drawerOverlay");
  const cartDrawer = document.getElementById("cartDrawer");
  const wishlistDrawer = document.getElementById("wishlistDrawer");

  const openCartBtn = document.getElementById("cartBtn");
  const closeCartBtn = document.getElementById("cartCloseBtn");
  const openWishBtn = document.getElementById("wishlistBtn");
  const closeWishBtn = document.getElementById("wishlistCloseBtn");

  if (openCartBtn && cartDrawer) {
    openCartBtn.onclick = () => openDrawer(cartDrawer);
    closeCartBtn.onclick = () => closeDrawer(cartDrawer);
  }

  if (openWishBtn && wishlistDrawer) {
    openWishBtn.onclick = () => openDrawer(wishlistDrawer);
    closeWishBtn.onclick = () => closeDrawer(wishlistDrawer);
  }

  if (overlay) {
    overlay.onclick = () => {
      document.querySelectorAll(".side-drawer, .modal-overlay, .search-modal, .mobile-nav-drawer").forEach(el => {
        el.classList.remove("active");
      });
      overlay.classList.remove("active");
    };
  }

  renderCart();
  renderWishlist();
}

function openDrawer(drawer) {
  const overlay = document.getElementById("drawerOverlay");
  drawer.classList.add("active");
  overlay.classList.add("active");
}

function closeDrawer(drawer) {
  const overlay = document.getElementById("drawerOverlay");
  drawer.classList.remove("active");
  overlay.classList.remove("active");
}

// --- Cart Functions ---
function addToCart(productId, metal = null, size = null, variantId = null) {
  const product = getCatalogProducts().find(p => p.id === productId);
  if (!product) return;

  const variants = Array.isArray(product.variants) ? product.variants.filter(v => v.active !== false) : [];
  let chosenVariant = null;
  if (variants.length > 0) {
    chosenVariant = (variantId && variants.find(v => v.id === variantId))
      || variants.find(v => (!size || v.size === size) && (!metal || v.material === metal) && v.stock > 0)
      || variants.find(v => v.stock > 0)
      || variants[0];
  }

  if (chosenVariant && chosenVariant.stock <= 0) {
    showToast("Sin stock disponible", `${product.name} (${chosenVariant.size}) está agotado temporalmente.`);
    return;
  }

  const chosenMetal = metal || (chosenVariant ? chosenVariant.material : (product.metals && product.metals[0]) || "Plata 925");
  const chosenSize = size || (chosenVariant ? chosenVariant.size : (product.sizes ? product.sizes[0] : "Única"));
  const effectivePrice = getEffectivePriceARS(product) + (chosenVariant ? (chosenVariant.priceDeltaARS || 0) : 0);

  const existing = state.cart.find(
    item => item.id === productId && item.metal === chosenMetal && item.size === chosenSize
  );

  if (existing) {
    if (chosenVariant && existing.quantity + 1 > chosenVariant.stock) {
      showToast("Stock máximo alcanzado", `Solo hay ${chosenVariant.stock} unidad(es) disponibles de ${product.name} (${chosenSize}).`);
      return;
    }
    existing.quantity += 1;
    existing.priceARS = effectivePrice;
    existing.variantId = chosenVariant ? chosenVariant.id : existing.variantId;
  } else {
    state.cart.push({
      id: product.id,
      variantId: chosenVariant ? chosenVariant.id : null,
      category: product.category,
      name: product.name,
      priceARS: effectivePrice,
      image: product.image,
      metal: chosenMetal,
      size: chosenSize,
      quantity: 1
    });
  }

  saveCart();
  renderCart();
  updateCartBadge();
  showToast("Joya agregada", `${product.name} se sumó a tu bolsa de compra.`);

  // Auto open cart drawer
  const cartDrawer = document.getElementById("cartDrawer");
  if (cartDrawer) openDrawer(cartDrawer);
}

function updateCartQty(index, delta) {
  if (state.cart[index]) {
    state.cart[index].quantity += delta;
    if (state.cart[index].quantity <= 0) {
      state.cart.splice(index, 1);
    }
    saveCart();
    renderCart();
    updateCartBadge();
  }
}

function removeCartItem(index) {
  state.cart.splice(index, 1);
  saveCart();
  renderCart();
  updateCartBadge();
}

function saveCart() {
  localStorage.setItem("ezust_cart", JSON.stringify(state.cart));
}

function updateCartBadge() {
  const count = state.cart.reduce((acc, item) => acc + item.quantity, 0);
  const badge = document.getElementById("cartCount");
  if (badge) badge.innerText = count;
}

function ensureCartVipBar(container, onUpdate) {
  if (!container) return;
  let bar = document.getElementById("cartVipBar");
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "cartVipBar";
    bar.className = "cart-vip-bar";
    container.appendChild(bar);
  }

  const card = getSavedLoyaltyCard();
  if (card) {
    const discText = card.unlockedDiscountPercent > 0
      ? ` · <strong>${card.unlockedDiscountPercent}% OFF</strong>`
      : ` · ${card.stampCount}/10 sellos`;
    bar.innerHTML = `
      <div class="cart-vip-recognized">
        <span>🪪 <strong>${escapeHtmlSafe(card.holderName || "Clienta VIP")}</strong>${discText}</span>
        <button type="button" class="cart-vip-switch-btn" id="cartVipSwitchBtn">Cambiar</button>
      </div>
    `;
    document.getElementById("cartVipSwitchBtn").onclick = () => {
      try { localStorage.removeItem(LOYALTY_STORAGE_KEY); } catch { }
      ensureCartVipBar(container, onUpdate);
      if (typeof onUpdate === "function") onUpdate();
    };
  } else {
    bar.innerHTML = `
      <div class="cart-vip-lookup">
        <input type="text" id="cartVipLookupInput" class="cart-vip-input" placeholder="¿Tenés Tarjeta VIP? Tu WhatsApp o N°..." autocomplete="off">
        <button type="button" id="cartVipLookupBtn" class="cart-vip-apply-btn">Usar</button>
      </div>
    `;
    const runLookup = async () => {
      const inp = document.getElementById("cartVipLookupInput");
      const q = inp ? inp.value.trim() : "";
      if (!q) return;
      const found = await lookupLoyaltyCardByQuery(q);
      if (!found) {
        showToast("Tarjeta no encontrada", "Activá tu Tarjeta VIP gratis en la sección Fidelidad.");
        return;
      }
      saveLoyaltyCard(found);
      renderLoyaltyCardUI(found);
      ensureCartVipBar(container, onUpdate);
      if (typeof onUpdate === "function") onUpdate();
      showToast("¡Clienta VIP reconocida!", `${found.holderName || "Bienvenida"} · ${found.stampCount}/10 sellos${found.unlockedDiscountPercent ? ` (${found.unlockedDiscountPercent}% OFF activo)` : ""}`);
    };
    document.getElementById("cartVipLookupBtn").onclick = runLookup;
    document.getElementById("cartVipLookupInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        runLookup();
      }
    });
  }
}

function escapeHtmlSafe(str) {
  return String(str || "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));
}

function openCheckoutModal(forceTransfer = false) {
  if (state.cart.length === 0) return;
  const existing = document.getElementById("checkoutModalOverlay");
  if (existing) existing.remove();

  const store = liveStoreBootstrap?.store;
  const paymentMethods = store?.paymentMethods || [
    { id: "pm-transfer", name: "Transferencia Bancaria", discountPercent: 15 },
    { id: "pm-card", name: "Tarjeta de Crédito (6 cuotas sin interés)", discountPercent: 0 }
  ];
  const shippingMethods = store?.shippingMethods || [
    { id: "ship-pickup", name: "Retiro en Atelier (Belgrano 1047)", costARS: 0, freeOverARS: 0 },
    { id: "ship-andreani", name: "Andreani Envío Asegurado", costARS: 8500, freeOverARS: 120000 }
  ];

  const savedCard = getSavedLoyaltyCard();
  const defaultName = savedCard?.holderName && savedCard.holderName !== "Clienta VIP" ? savedCard.holderName : "";
  const defaultPhone = savedCard?.phone || "";
  const transferMethod = paymentMethods.find(p => Number(p.discountPercent) > 0);
  const defaultPayId = forceTransfer && transferMethod ? transferMethod.id : (paymentMethods[0]?.id || "pm-transfer");

  const modal = document.createElement("div");
  modal.id = "checkoutModalOverlay";
  modal.className = "loyalty-order-modal-overlay";
  modal.innerHTML = `
    <div class="loyalty-order-modal checkout-clean-modal">
      <button type="button" class="loyalty-modal-close" aria-label="Cerrar">✕</button>
      <div class="loyalty-modal-tag">✦ Finalizar Pedido</div>
      <h3 class="loyalty-modal-title">Datos de Entrega y Pago</h3>
      <form id="checkoutModalForm" class="checkout-modal-form">
        <div id="checkoutModalVipSlot"></div>

        <div class="cart-coupon-row">
          <input type="text" id="cartCouponInput" class="cart-mini-input" placeholder="Código de cupón (opcional)" value="${escapeHtmlSafe(appliedCartCoupon?.promotion?.code || "")}" autocomplete="off">
          <button type="button" id="cartApplyCouponBtn" class="cart-coupon-btn">Aplicar</button>
        </div>
        <div id="cartCouponStatus" class="cart-coupon-status"></div>

        <select id="cartShippingSelect" class="cart-mini-input" aria-label="Método de envío">
          ${shippingMethods.map(s => `<option value="${s.id}" data-cost="${s.costARS}" data-free="${s.freeOverARS}">${s.name}${s.costARS > 0 ? ` (+$${Number(s.costARS).toLocaleString("es-AR")})` : " (Gratis)"}</option>`).join("")}
        </select>

        <select id="cartPaymentSelect" class="cart-mini-input" aria-label="Método de pago">
          ${paymentMethods.map(p => `<option value="${p.id}" data-disc="${p.discountPercent}" ${p.id === defaultPayId ? "selected" : ""}>${p.name}${p.discountPercent > 0 ? ` (${p.discountPercent}% OFF)` : ""}</option>`).join("")}
        </select>

        <input type="text" id="checkoutCustName" class="cart-mini-input" placeholder="Tu nombre y apellido *" value="${escapeHtmlSafe(defaultName)}" required>
        <input type="tel" id="checkoutCustPhone" class="cart-mini-input" placeholder="Tu WhatsApp (ej: 3576 41-5867) *" value="${escapeHtmlSafe(defaultPhone)}" required>
        <input type="text" id="checkoutCustAddress" class="cart-mini-input" placeholder="Dirección / Localidad (para envíos)">

        <div class="checkout-modal-total-row">
          <span>Total a confirmar:</span>
          <strong id="checkoutModalTotal">$ 0</strong>
        </div>

        <button type="submit" class="btn-luxury btn-checkout-whatsapp" style="width:100%; justify-content:center;">
          <span>Confirmar y Sellar Tarjeta VIP</span>
        </button>
      </form>
    </div>
  `;

  document.body.appendChild(modal);
  const close = () => modal.remove();
  modal.querySelector(".loyalty-modal-close").onclick = close;
  modal.addEventListener("click", (ev) => { if (ev.target === modal) close(); });

  const recalcModalTotal = () => {
    const subtotal = state.cart.reduce((s, it) => s + it.priceARS * it.quantity, 0);
    const shipOpt = document.getElementById("cartShippingSelect")?.selectedOptions?.[0];
    const shipBase = Number(shipOpt?.dataset?.cost || 0);
    const shipFree = Number(shipOpt?.dataset?.free || 0);
    const shipCost = (shipFree > 0 && subtotal >= shipFree) ? 0 : shipBase;
    const couponDisc = appliedCartCoupon ? Number(appliedCartCoupon.discountARS || 0) : 0;
    const afterCoupon = Math.max(0, subtotal - couponDisc);
    const payPct = Number(document.getElementById("cartPaymentSelect")?.selectedOptions?.[0]?.dataset?.disc || 0);
    const afterPay = Math.max(0, afterCoupon - (payPct > 0 ? Math.round(afterCoupon * (payPct / 100)) : 0));
    const loyPct = getSavedLoyaltyCard()?.unlockedDiscountPercent || 0;
    const total = Math.max(0, afterPay - (loyPct > 0 ? Math.round(afterPay * (loyPct / 100)) : 0) + shipCost);
    const totalEl = document.getElementById("checkoutModalTotal");
    if (totalEl) totalEl.textContent = CURRENCY_RATES[currentCurrency].format(total);
  };

  recalcModalTotal();
  const vipSlot = document.getElementById("checkoutModalVipSlot");
  if (vipSlot) {
    ensureCartVipBar(vipSlot, () => {
      recalcModalTotal();
      const freshCard = getSavedLoyaltyCard();
      if (freshCard) {
        const nInp = document.getElementById("checkoutCustName");
        const pInp = document.getElementById("checkoutCustPhone");
        if (nInp && !nInp.value && freshCard.holderName && freshCard.holderName !== "Clienta VIP") nInp.value = freshCard.holderName;
        if (pInp && !pInp.value && freshCard.phone) pInp.value = freshCard.phone;
      }
    });
  }
  document.getElementById("cartApplyCouponBtn").onclick = async () => {
    await applyCartCoupon();
    recalcModalTotal();
  };
  document.getElementById("cartShippingSelect").onchange = recalcModalTotal;
  document.getElementById("cartPaymentSelect").onchange = recalcModalTotal;
  document.getElementById("checkoutModalForm").onsubmit = async (e) => {
    await submitStoreCheckout(e, forceTransfer);
    close();
  };
}

const LOYALTY_STORAGE_KEY = "ezust_loyalty_card";

function getSavedLoyaltyCard() {
  try {
    const raw = localStorage.getItem(LOYALTY_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveLoyaltyCard(card) {
  try {
    if (card) localStorage.setItem(LOYALTY_STORAGE_KEY, JSON.stringify(card));
  } catch {
    // ignore storage errors
  }
}

async function lookupLoyaltyCardByQuery(query) {
  try {
    const res = await fetch("/api/store/loyalty/lookup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query })
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.card || null;
  } catch {
    return null;
  }
}

function buildLoyaltyStampsHTML(stamps = []) {
  const milestones = { 2: "10%", 5: "15%", 9: "25%" };
  let html = "";
  for (let i = 0; i < 10; i += 1) {
    const stamp = stamps[i] || null;
    const milestone = milestones[i] || "";
    const isMilestone = Boolean(milestone);
    const isStamped = Boolean(stamp && stamp.date);
    const classes = [
      "loyalty-stamp",
      isMilestone ? "loyalty-stamp--milestone" : "",
      isStamped ? "is-stamped" : ""
    ].filter(Boolean).join(" ");

    if (isMilestone && isStamped) {
      html += `<span class="${classes}" title="Sello ${i + 1} · ${stamp.date}"><strong>${milestone}</strong><small>${stamp.date}</small></span>`;
    } else if (isMilestone) {
      html += `<span class="${classes}">${milestone}</span>`;
    } else if (isStamped) {
      html += `<span class="${classes}" title="Compra ${i + 1} · ${stamp.date}"><span class="stamp-date">${stamp.date}</span></span>`;
    } else {
      html += `<span class="${classes}"></span>`;
    }
  }
  return html;
}

function renderLoyaltyCardUI(card) {
  if (!card) return;
  const numEl = document.getElementById("loyaltyCardNumberDisplay");
  const holderEl = document.getElementById("loyaltyCardHolderDisplay");
  const gridEl = document.getElementById("loyaltyStampsGrid");
  const bannerEl = document.getElementById("loyaltyCardStatusBanner");

  if (numEl && card.cardNumber) {
    numEl.textContent = card.cardNumber.replace(/\s+/g, "  ");
  }
  if (holderEl) {
    if (card.holderName && card.holderName !== "Clienta VIP") {
      holderEl.textContent = card.holderName.toUpperCase();
      holderEl.style.display = "block";
    } else {
      holderEl.style.display = "none";
    }
  }
  if (gridEl) {
    gridEl.innerHTML = buildLoyaltyStampsHTML(card.stamps || []);
  }
  if (bannerEl) {
    const discBadge = card.unlockedDiscountPercent > 0
      ? `<span class="loyalty-unlocked-pill">✦ ${card.unlockedDiscountPercent}% OFF ACTIVO EN TU PRÓXIMA COMPRA</span>`
      : "";
    const reminderBanner = card.upcomingReminder
      ? `<div class="loyalty-reminder-pill">🎁 ${escapeHtmlSafe(card.upcomingReminder.label)}</div>`
      : "";
    bannerEl.innerHTML = `
      <div class="loyalty-status-row">
        <strong>Tarjeta VIP N° ${card.cardNumber}</strong>
        <span>${card.stampCount}/10 sellos · ${card.points || 0} pts</span>
      </div>
      <div class="loyalty-status-sub">${card.nextMilestoneText || ""}</div>
      ${discBadge}
      ${reminderBanner}
    `;
    bannerEl.style.display = "block";
  }
}

function showLoyaltyStampModal(order, card, waUrl) {
  const existing = document.getElementById("loyaltyOrderModal");
  if (existing) existing.remove();

  const lastStamp = card?.stamps?.[card.stamps.length - 1];
  const modal = document.createElement("div");
  modal.id = "loyaltyOrderModal";
  modal.className = "loyalty-order-modal-overlay";
  modal.innerHTML = `
    <div class="loyalty-order-modal">
      <button type="button" class="loyalty-modal-close" aria-label="Cerrar">✕</button>
      <div class="loyalty-modal-tag">✦ Compra #${order.id} Confirmada</div>
      <h3 class="loyalty-modal-title">¡Tu Tarjeta VIP fue sellada!</h3>
      <p class="loyalty-modal-desc">
        ${lastStamp ? `Registramos tu compra del <strong>${lastStamp.date}</strong> en el sello <strong>${card.stampCount}/10</strong>.` : "Tu tarjeta VIP está lista."}
        Mostrá tu tarjeta virtual o ingresá tu WhatsApp en tu próxima compra para aplicar tus descuentos automáticamente.
      </p>

      <div class="loyalty-modal-card-preview">
        <div class="loyalty-card-face loyalty-card-face--back loyalty-modal-card-back">
          <div class="loyalty-back-stripe">
            <p class="loyalty-back-quote">“Un detalle para que sigas disfrutando.”</p>
            <p class="loyalty-back-thanks">GRACIAS POR ELEGIRNOS</p>
          </div>
          <div class="loyalty-back-title">TARJETA N° ${card.cardNumber}</div>
          <div class="loyalty-stamps-grid">
            ${buildLoyaltyStampsHTML(card.stamps || [])}
          </div>
        </div>
      </div>

      <div class="loyalty-modal-milestone">${card.nextMilestoneText || ""}</div>

      <div class="loyalty-modal-actions">
        <a href="${waUrl}" target="_blank" rel="noopener" class="btn-luxury btn-checkout-whatsapp" style="width:100%; justify-content:center; text-decoration:none;">
          <span>Enviar Pedido y Recibir Tarjeta por WhatsApp</span>
        </a>
        <button type="button" class="btn-luxury btn-checkout-transfer loyalty-modal-done" style="width:100%; justify-content:center;">
          <span>Seguir Navegando</span>
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  const close = () => modal.remove();
  modal.querySelector(".loyalty-modal-close").onclick = close;
  modal.querySelector(".loyalty-modal-done").onclick = close;
  modal.addEventListener("click", (ev) => {
    if (ev.target === modal) close();
  });
}

async function applyCartCoupon() {
  const input = document.getElementById("cartCouponInput");
  const statusEl = document.getElementById("cartCouponStatus");
  const code = input ? input.value.trim() : "";
  if (!code) {
    appliedCartCoupon = null;
    if (statusEl) statusEl.textContent = "";
    renderCart();
    return;
  }

  try {
    const res = await fetch("/api/store/promotions/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        items: state.cart.map(it => ({
          productId: it.id,
          category: it.category || "",
          lineSubtotalARS: it.priceARS * it.quantity
        }))
      })
    });
    const data = await res.json();
    if (!res.ok) {
      appliedCartCoupon = null;
      if (statusEl) {
        statusEl.textContent = data.error || "Cupón no válido.";
        statusEl.style.color = "#C94A4A";
      }
    } else {
      appliedCartCoupon = data;
      if (statusEl) {
        statusEl.textContent = `✦ Cupón ${data.promotion.code} aplicado (-$${data.discountARS.toLocaleString("es-AR")})`;
        statusEl.style.color = "#2A7B52";
      }
    }
    renderCart();
  } catch {
    if (statusEl) {
      statusEl.textContent = "No se pudo validar el cupón.";
      statusEl.style.color = "#C94A4A";
    }
  }
}

async function submitStoreCheckout(e, forceTransfer = false) {
  if (e) e.preventDefault();
  if (state.cart.length === 0) return;

  const nameInput = document.getElementById("checkoutCustName");
  const phoneInput = document.getElementById("checkoutCustPhone");
  const addressInput = document.getElementById("checkoutCustAddress");
  const shipSelect = document.getElementById("cartShippingSelect");
  const paySelect = document.getElementById("cartPaymentSelect");

  const customerName = nameInput ? nameInput.value.trim() : "";
  const customerPhone = phoneInput ? phoneInput.value.trim() : "";
  if (!customerName || !customerPhone) {
    showToast("Completá tus datos", "Ingresá tu nombre y WhatsApp en la bolsa para registrar tu pedido.");
    if (!customerName && nameInput) nameInput.focus();
    else if (phoneInput) phoneInput.focus();
    return;
  }

  let paymentMethodId = paySelect ? paySelect.value : "pm-transfer";
  if (forceTransfer) {
    const transferOpt = Array.from(paySelect?.options || []).find(o => Number(o.dataset.disc) > 0);
    if (transferOpt) paymentMethodId = transferOpt.value;
  }

  const savedCardForOrder = getSavedLoyaltyCard();

  try {
    const res = await fetch("/api/store/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName,
        customerPhone,
        shippingAddress: addressInput ? addressInput.value.trim() : "",
        shippingMethodId: shipSelect ? shipSelect.value : "",
        paymentMethodId,
        promoCode: appliedCartCoupon?.promotion?.code || "",
        loyaltyCardNumber: savedCardForOrder?.cardNumber || "",
        items: state.cart.map(it => ({
          productId: it.id,
          variantId: it.variantId || undefined,
          metal: it.metal,
          size: it.size,
          quantity: it.quantity
        }))
      })
    });
    const data = await res.json();
    if (!res.ok) {
      showToast("No se pudo confirmar", data.error || "Revisá el stock disponible.");
      return;
    }

    const order = data.order;
    const loyaltyCard = data.loyaltyCard || order.loyaltyCard || null;
    if (loyaltyCard) {
      saveLoyaltyCard(loyaltyCard);
      renderLoyaltyCardUI(loyaltyCard);
    }

    const waPhone = liveStoreBootstrap?.store?.whatsappNumber || "5493576415867";
    let msg = `Hola Ezüst Joyas! ✨ Confirmé mi pedido *#${order.id}* desde la tienda online:\n\n`;
    order.items.forEach(it => {
      msg += `• ${it.productName} (${it.variantLabel}) x${it.quantity} - $${it.lineTotalARS.toLocaleString("es-AR")}\n`;
    });
    if (order.discountARS > 0) msg += `\nDescuento aplicado: -$${order.discountARS.toLocaleString("es-AR")} ARS`;
    if (order.shippingCostARS > 0) msg += `\nEnvío (${order.shippingMethod}): $${order.shippingCostARS.toLocaleString("es-AR")} ARS`;
    msg += `\n*Total: $${order.totalARS.toLocaleString("es-AR")} ARS*\nMétodo de pago: ${order.paymentMethod}\nNombre: ${order.customerName}`;
    if (loyaltyCard) {
      const lastStamp = loyaltyCard.stamps?.[loyaltyCard.stamps.length - 1];
      msg += `\n\n🪪 *Tarjeta VIP:* ${loyaltyCard.cardNumber} (${loyaltyCard.stampCount}/10 sellos${lastStamp ? ` · Último sello: ${lastStamp.date}` : ""})`;
    }

    const waUrl = `https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`;

    state.cart = [];
    appliedCartCoupon = null;
    saveCart();
    updateCartBadge();
    renderCart();
    await loadStoreBootstrap();
    closeDrawer(document.getElementById("cartDrawer"));

    if (loyaltyCard) {
      showLoyaltyStampModal(order, loyaltyCard, waUrl);
    } else {
      showToast(`Pedido #${order.id} registrado`, "Te redirigimos a WhatsApp para coordinar el pago y envío.");
      window.open(waUrl, "_blank", "noopener");
    }
  } catch {
    showToast("Error de conexión", "No pudimos conectar con el servidor para registrar el pedido.");
  }
}

function renderCart() {
  const container = document.getElementById("cartItemsContainer");
  const footer = document.getElementById("cartDrawerFooter");
  const subtotalElem = document.getElementById("cartSubtotal");
  const transferPriceElem = document.getElementById("cartTransferPrice");
  const checkoutBtn = document.getElementById("checkoutWhatsappBtn");
  const checkoutTransferBtn = document.getElementById("checkoutTransferBtn");
  const checkoutBtnText = document.getElementById("checkoutWhatsappBtnText");

  if (!container) return;

  if (state.cart.length === 0) {
    container.innerHTML = `
      <div class="empty-drawer-state">
        <svg width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.2" viewBox="0 0 24 24">
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"></path>
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <path d="M16 10a4 4 0 01-8 0"></path>
        </svg>
        <h4>Tu bolsa de compras está vacía</h4>
        <p>Descubrí piezas únicas creadas para acompañar tus mejores momentos.</p>
        <a href="catalogo.html" class="btn-luxury btn-primary" onclick="closeDrawer(document.getElementById('cartDrawer'))" style="margin: 0 auto; display: inline-flex; text-decoration: none;">
          <span>Explorar Catálogo</span>
        </a>
      </div>
    `;
    if (footer) footer.style.display = "none";
    return;
  }

  if (footer) {
    footer.style.display = "block";
    const oldBar = footer.querySelector("#cartVipBar");
    if (oldBar) oldBar.remove();
  }

  let totalARS = 0;
  let totalItems = 0;
  container.innerHTML = `<div class="cart-items-list" id="cartItemsList"></div>`;
  const itemsListEl = document.getElementById("cartItemsList");

  state.cart.forEach((item, index) => {
    const itemTotal = item.priceARS * item.quantity;
    totalARS += itemTotal;
    totalItems += item.quantity;

    const itemEl = document.createElement("div");
    itemEl.className = "cart-item-card";
    itemEl.innerHTML = `
      <div class="cart-item-img">
        <img src="${item.image}" alt="${item.name}">
      </div>
      <div class="cart-item-info">
        <h4 class="cart-item-title">${item.name}</h4>
        <div class="cart-item-meta">${item.metal} · Talla: ${item.size}</div>
        <div class="cart-item-bottom-row">
          <div class="cart-item-price">${CURRENCY_RATES[currentCurrency].format(item.priceARS)}</div>
          <div class="cart-qty-ctrl">
            <button type="button" class="qty-btn" onclick="updateCartQty(${index}, -1)" aria-label="Restar una unidad">−</button>
            <span class="qty-value">${item.quantity}</span>
            <button type="button" class="qty-btn" onclick="updateCartQty(${index}, 1)" aria-label="Sumar una unidad">+</button>
          </div>
        </div>
      </div>
      <button type="button" class="cart-item-remove" onclick="removeCartItem(${index})" title="Eliminar" aria-label="Eliminar producto">
        <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
          <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
        </svg>
      </button>
    `;
    itemsListEl.appendChild(itemEl);
  });

  if (subtotalElem) {
    subtotalElem.innerText = CURRENCY_RATES[currentCurrency].format(totalARS);
  }
  const transferRow = document.getElementById("cartTransferDiscountRow");
  if (transferRow) {
    transferRow.style.display = "none";
  }

  if (checkoutBtn) {
    checkoutBtn.href = "#confirmar-pedido";
    checkoutBtn.removeAttribute("target");
    checkoutBtn.className = "btn-luxury btn-primary";
    checkoutBtn.style.width = "100%";
    checkoutBtn.style.justifyContent = "center";
    checkoutBtn.onclick = (e) => {
      e.preventDefault();
      openCheckoutModal(false);
    };
    if (checkoutBtnText) {
      checkoutBtnText.innerText = `Continuar al Pago (${totalItems} ${totalItems === 1 ? "joya" : "joyas"})`;
    }
  }

  if (checkoutTransferBtn) {
    checkoutTransferBtn.style.display = "none";
  }
}

// --- Wishlist Functions ---
function toggleWishlist(productId) {
  const index = state.wishlist.findIndex(item => item.id === productId);
  const product = getCatalogProducts().find(p => p.id === productId);

  if (index > -1) {
    state.wishlist.splice(index, 1);
    showToast("Removido", `${product.name} fue quitado de tus favoritos.`);
  } else {
    state.wishlist.push(product);
    showToast("Guardado", `${product.name} fue agregado a tu lista de deseos.`);
  }

  localStorage.setItem("ezust_wishlist", JSON.stringify(state.wishlist));
  updateWishlistBadge();
  renderWishlist();
  renderProducts();
}

function updateWishlistBadge() {
  const count = state.wishlist.length;
  const badge = document.getElementById("wishlistCount");
  if (badge) badge.innerText = count;
}

function renderWishlist() {
  const container = document.getElementById("wishlistItemsContainer");
  if (!container) return;

  if (state.wishlist.length === 0) {
    container.innerHTML = `
      <div class="empty-drawer-state">
        <svg width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.2" viewBox="0 0 24 24">
          <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"></path>
        </svg>
        <h4>Tu lista de deseos está vacía</h4>
        <p>Guardá tus joyas preferidas para revisitarlas en cualquier momento.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = "";
  state.wishlist.forEach(item => {
    const itemEl = document.createElement("div");
    itemEl.className = "cart-item-card";
    itemEl.innerHTML = `
      <div class="cart-item-img">
        <img src="${item.image}" alt="${item.name}">
      </div>
      <div>
        <h4 class="cart-item-title">${item.name}</h4>
        <div class="cart-item-price">${CURRENCY_RATES[currentCurrency].format(item.priceARS)}</div>
        <button class="btn-luxury btn-primary" onclick="addToCart('${item.id}'); toggleWishlist('${item.id}');" style="padding: 0.4rem 0.8rem; font-size: 0.65rem; margin-top: 0.5rem;">
          Mover a la Bolsa
        </button>
      </div>
      <button class="cart-item-remove" onclick="toggleWishlist('${item.id}')" title="Quitar">
        <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
          <path d="M6 18L18 6M6 6l12 12"></path>
        </svg>
      </button>
    `;
    container.appendChild(itemEl);
  });
}

// --- Fullscreen Luxury Sliding Product Canvas (SPA) ---
let currentSheetMetal = "";
let currentSheetSize = "";

function initModals() {
  const quickOverlay = document.getElementById("quickViewOverlay");
  const quickClose = document.getElementById("quickViewClose");

  if (quickClose && quickOverlay) {
    quickClose.onclick = () => quickOverlay.classList.remove("active");
  }

  // Fullscreen Product Sheet Close
  const sheetCanvas = document.getElementById("productFullscreenCanvas");
  const sheetClose = document.getElementById("productSheetCloseBtn");
  const sheetBack = document.getElementById("productSheetBackBtn");

  if (sheetClose && sheetCanvas) {
    sheetClose.onclick = () => closeProductSheet();
  }
  if (sheetBack && sheetCanvas) {
    sheetBack.onclick = () => closeProductSheet();
  }

  // Close modals on Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeProductSheet();
      document.querySelectorAll(".modal-overlay, .side-drawer, .search-modal, .mobile-nav-drawer").forEach(el => {
        el.classList.remove("active");
      });
      const drawerOverlay = document.getElementById("drawerOverlay");
      if (drawerOverlay) drawerOverlay.classList.remove("active");
    }
  });
}

function openProductSheet(productId) {
  const product = getCatalogProducts().find(p => p.id === productId);
  if (!product) return;

  const canvas = document.getElementById("productFullscreenCanvas");
  const container = document.getElementById("productSheetBody");

  if (!canvas || !container) return;

  const variants = Array.isArray(product.variants) ? product.variants.filter(v => v.active !== false) : [];
  const firstAvailable = variants.find(v => v.stock > 0) || variants[0] || null;
  currentSheetMetal = (firstAvailable && firstAvailable.material) || (product.metals && product.metals[0]) || "Plata 925";
  currentSheetSize = (firstAvailable && firstAvailable.size) || (product.sizes ? product.sizes[0] : "Única");

  const effectivePrice = getEffectivePriceARS(product);
  const discountPct = Number(product.effectiveDiscountPercent || product.discountPercent || 0);
  const isOutOfStock = Boolean(product.isOutOfStock || (typeof product.totalStock === "number" && product.totalStock <= 0));
  const formattedPrice = CURRENCY_RATES[currentCurrency].format(effectivePrice);
  const formattedOriginal = CURRENCY_RATES[currentCurrency].format(product.priceARS);
  const installmentVal = Math.round(effectivePrice / 6);
  const cashPriceARS = Math.round(effectivePrice * 0.85);
  const formattedCashPrice = CURRENCY_RATES[currentCurrency]
    ? (currentCurrency === "ARS" ? `$ ${cashPriceARS.toLocaleString("es-AR")}` : CURRENCY_RATES[currentCurrency].format(cashPriceARS))
    : `$ ${cashPriceARS.toLocaleString("es-AR")}`;

  const gallery = Array.isArray(product.gallery) && product.gallery.length
    ? product.gallery
    : Array.from(new Set([product.image, product.hoverImage].filter(Boolean)));
  container.innerHTML = `
    <div class="sheet-product-layout container">
      <!-- Left Column: Gallery & Zoom -->
      <div class="sheet-gallery-col">
        <div class="sheet-main-image-frame" id="sheetMainImgFrame" onclick="openSheetPhotoLightbox()" role="button" tabindex="0" aria-label="Ampliar foto de la joya" title="Tocá para ampliar la foto">
          <img id="sheetMainImg" src="${gallery[0] || product.image}" alt="${product.name}" class="sheet-main-img">
          <span class="sheet-zoom-hint" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
          </span>
        </div>
        ${gallery.length > 1 ? `
          <div class="sheet-thumbs-row">
            ${gallery.map((src, idx) => `
              <button type="button" class="sheet-thumb-btn ${idx === 0 ? "active" : ""}" onclick="switchSheetImage('${src}', this)">
                <img src="${src}" alt="${product.name} vista ${idx + 1}">
              </button>
            `).join("")}
          </div>
        ` : ""}
      </div>

      <!-- Right Column: Editorial Data & Calibrator -->
      <div class="sheet-info-col">
        <h1 class="sheet-product-title">${product.name}</h1>

        <div class="sheet-pricing-block">
          <div style="display:flex; align-items:baseline; gap:0.75rem; flex-wrap:wrap;">
            <div class="sheet-price-main">${formattedPrice}</div>
            ${discountPct > 0 ? `<span class="product-price-old">${formattedOriginal}</span><span class="sheet-discount-tag">${discountPct}% OFF</span>` : ""}
          </div>
          <div id="sheetVariantStockLabel" class="sheet-stock-status ${isOutOfStock ? "out" : "in"}">
            ${isOutOfStock ? "Sin stock disponible" : (firstAvailable ? `Stock disponible (${currentSheetSize}): ${firstAvailable.stock} u.` : "En stock")}
          </div>
          <div class="sheet-installments-pill">
            <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>
            <div>
              <span class="sheet-inst-title">Hasta <strong>6 cuotas sin interés</strong> de <strong>$ ${Number(installmentVal).toLocaleString("es-AR")}</strong></span>
              <span class="sheet-inst-cards">Con todas las tarjetas bancarias (Visa, Mastercard, Cabal, Amex)</span>
            </div>
          </div>
          <div class="sheet-cash-discount">
            <svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            <div>
              <span><strong>${formattedCashPrice}</strong> con <strong>15% OFF EXTRA</strong></span>
              <span class="sheet-cash-sub">Abonando con Transferencia Bancaria</span>
            </div>
          </div>
        </div>

        <p class="sheet-product-desc">${product.description}</p>

        <!-- Action CTAs -->
        <div class="sheet-actions-group">
          <button type="button" class="btn-luxury btn-primary sheet-btn-add" onclick="addCurrentSheetToCart('${product.id}')">
            <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 01-8 0"></path></svg>
            <span>Añadir a la Bolsa de Compras</span>
          </button>
          
          <a href="#" id="sheetWhatsappInquiryBtn" target="_blank" rel="noopener" class="btn-luxury btn-whatsapp-sheet" aria-label="Consultar por WhatsApp por esta pieza" title="Consultar por WhatsApp por esta pieza">
            <svg width="26" height="26" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.196 8.196 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24zm-3.53 3.99c-.19 0-.42.07-.64.31-.22.24-.85.83-.85 2.03 0 1.2.88 2.36 1 2.53.13.16 1.72 2.63 4.17 3.69.58.25 1.04.4 1.4.51.59.19 1.12.16 1.54.1.47-.07 1.45-.59 1.65-1.17.21-.57.21-1.06.15-1.17-.06-.1-.23-.17-.48-.29-.25-.13-1.45-.72-1.68-.8-.22-.08-.39-.13-.55.12-.16.25-.63.8-.78.96-.14.16-.29.18-.54.06-.25-.13-1.04-.38-1.98-1.22-.73-.65-1.23-1.46-1.37-1.7-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.13-.55-1.33-.76-1.82-.2-.48-.41-.42-.56-.43l-.48-.01z"/></svg>
          </a>
        </div>

      </div>
    </div>

    ${(() => {
      const others = getCatalogProducts().filter(p => p.id !== product.id);
      const sameCat = others.filter(p => p.category === product.category);
      const rest = others.filter(p => p.category !== product.category);
      const similar = [...sameCat, ...rest].slice(0, 6);
      if (similar.length === 0) return "";
      return `
        <div class="sheet-similar-section container">
          <h3 class="sheet-similar-title">Joyas Similares</h3>
          <div class="sheet-similar-grid">
            ${similar.map(sim => `
              <article class="sheet-similar-card" onclick="openProductSheet('${sim.id}')">
                <div class="sheet-similar-media">
                  <img src="${sim.image}" alt="${sim.name}" loading="lazy">
                </div>
                <div class="sheet-similar-info">
                  <h4 class="sheet-similar-name">${sim.name}</h4>
                  <span class="sheet-similar-price">${CURRENCY_RATES[currentCurrency].format(getEffectivePriceARS(sim))}</span>
                </div>
              </article>
            `).join("")}
          </div>
        </div>
      `;
    })()}

    <!-- Assurance Badges -->
    <div class="container" style="margin-top: 1.75rem; margin-bottom: 1.5rem;">
      <div class="sheet-assurance-grid">
        <div class="assurance-item">
          <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>
          <span>Envíos asegurados a todo el país</span>
        </div>
        <div class="assurance-item">
          <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
          <span>Atelier Belgrano 1047, Arroyito</span>
        </div>
      </div>
    </div>
  `;

  updateSheetWhatsappLink(product);
  canvas.classList.add("active");
  const scrollBody = document.getElementById("productSheetBody");
  if (scrollBody) scrollBody.scrollTop = 0;
  document.body.style.overflow = "hidden";
}

// Alias for backwards compatibility
function openQuickView(productId) {
  openProductSheet(productId);
}

function closeProductSheet() {
  const canvas = document.getElementById("productFullscreenCanvas");
  if (canvas) {
    canvas.classList.remove("active");
  }
  const lb = document.getElementById("sheetPhotoLightbox");
  if (lb) lb.remove();
  document.body.style.overflow = "";
}

function openSheetPhotoLightbox() {
  const mainImg = document.getElementById("sheetMainImg");
  if (!mainImg || !mainImg.src) return;
  const existing = document.getElementById("sheetPhotoLightbox");
  if (existing) existing.remove();

  const thumbImgs = Array.from(document.querySelectorAll(".sheet-thumb-btn img")).map(img => img.src);
  const images = thumbImgs.length > 0 ? thumbImgs : [mainImg.src];
  let idx = Math.max(0, images.indexOf(mainImg.src));

  const lb = document.createElement("div");
  lb.id = "sheetPhotoLightbox";
  lb.className = "sheet-photo-lightbox";
  lb.innerHTML = `
    <button type="button" class="sheet-lightbox-close" aria-label="Cerrar foto">✕</button>
    ${images.length > 1 ? `<button type="button" class="sheet-lightbox-nav sheet-lightbox-prev" aria-label="Foto anterior">‹</button>` : ""}
    <img src="${images[idx]}" alt="${escapeHtmlSafe(mainImg.alt || "Joya Ezüst")}" class="sheet-lightbox-img">
    ${images.length > 1 ? `<button type="button" class="sheet-lightbox-nav sheet-lightbox-next" aria-label="Foto siguiente">›</button>` : ""}
  `;

  document.body.appendChild(lb);
  const imgEl = lb.querySelector(".sheet-lightbox-img");
  const close = () => {
    document.removeEventListener("keydown", onKey);
    lb.remove();
  };
  const step = (delta) => {
    idx = (idx + delta + images.length) % images.length;
    imgEl.src = images[idx];
  };
  const onKey = (e) => {
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft" && images.length > 1) step(-1);
    else if (e.key === "ArrowRight" && images.length > 1) step(1);
  };

  document.addEventListener("keydown", onKey);
  lb.querySelector(".sheet-lightbox-close").onclick = close;
  if (images.length > 1) {
    lb.querySelector(".sheet-lightbox-prev").onclick = (e) => { e.stopPropagation(); step(-1); };
    lb.querySelector(".sheet-lightbox-next").onclick = (e) => { e.stopPropagation(); step(1); };
  }
  lb.addEventListener("click", (e) => {
    if (e.target === lb) close();
  });
}

function switchSheetImage(src, btn) {
  const mainImg = document.getElementById("sheetMainImg");
  if (mainImg) mainImg.src = src;
  document.querySelectorAll(".sheet-thumb-btn").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
}

function updateSheetWhatsappLink(product) {
  const btn = document.getElementById("sheetWhatsappInquiryBtn");
  if (!btn) return;

  const msg = `Hola Ezust Joyas! ✨ Me enamoré de la pieza: *${product.name}* ($${product.priceARS.toLocaleString("es-AR")} ARS). Quisiera consultar disponibilidad y coordinar la compra.`;
  btn.href = `https://wa.me/5493576415867?text=${encodeURIComponent(msg)}`;
}

function addCurrentSheetToCart(productId) {
  addToCart(productId, currentSheetMetal, currentSheetSize);
  closeProductSheet();
  const cartDrawer = document.getElementById("cartDrawer");
  if (cartDrawer) openDrawer(cartDrawer);
}

function initRingSizer() {
  // Maintained for global sizers if any
}

// --- Custom Luxury Currency Selector ---
function initCurrencySelector() {
  const dropdown = document.getElementById("currencyDropdown");
  const trigger = document.getElementById("currencyTrigger");
  const label = document.getElementById("currentCurrencyLabel");
  const items = document.querySelectorAll(".currency-menu-item");

  if (!dropdown || !trigger) return;

  trigger.onclick = (e) => {
    e.stopPropagation();
    dropdown.classList.toggle("active");
  };

  items.forEach(item => {
    item.onclick = (e) => {
      e.stopPropagation();
      const code = item.getAttribute("data-currency");
      if (!code || !CURRENCY_RATES[code]) return;

      currentCurrency = code;
      if (label) label.innerText = code;

      items.forEach(i => i.classList.remove("active"));
      item.classList.add("active");
      dropdown.classList.remove("active");

      // Re-render prices across the catalog, cart, and wishlist
      renderProducts();
      renderCart();
      renderWishlist();

      showToast("Moneda Actualizada", `Precios expresados en ${code} (${CURRENCY_RATES[code].symbol})`);
    };
  });

  document.addEventListener("click", (e) => {
    if (!dropdown.contains(e.target)) {
      dropdown.classList.remove("active");
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      dropdown.classList.remove("active");
    }
  });
}

// --- Header Inline Live Search ---
function initSearch() {
  const searchWrap = document.getElementById("headerSearchWrap");
  const searchBtn = document.getElementById("searchBtn");
  const searchInput = document.getElementById("headerSearchInput");
  const closeBtn = document.getElementById("headerSearchCloseBtn");
  const resultsDropdown = document.getElementById("headerSearchResults");

  if (!searchWrap || !searchBtn) return;

  function openSearch() {
    searchWrap.classList.add("active");
    if (searchInput) {
      setTimeout(() => searchInput.focus(), 100);
    }
  }

  function closeSearch() {
    searchWrap.classList.remove("active");
    if (resultsDropdown) resultsDropdown.classList.remove("active");
    if (searchInput) searchInput.value = "";
  }

  searchBtn.onclick = (e) => {
    e.stopPropagation();
    openSearch();
  };

  if (closeBtn) {
    closeBtn.onclick = (e) => {
      e.stopPropagation();
      closeSearch();
    };
  }

  if (searchInput && resultsDropdown) {
    searchInput.onclick = (e) => e.stopPropagation();

    searchInput.oninput = (e) => {
      const q = e.target.value.toLowerCase().trim();
      if (q.length < 2) {
        resultsDropdown.innerHTML = "";
        resultsDropdown.classList.remove("active");
        return;
      }

      const matches = getCatalogProducts().filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.metals.some(m => m.toLowerCase().includes(q))
      );

      resultsDropdown.classList.add("active");

      if (matches.length === 0) {
        resultsDropdown.innerHTML = `
          <div class="search-no-results">
            No encontramos joyas para "${q}".
          </div>
        `;
        return;
      }

      resultsDropdown.innerHTML = matches.map(p => `
        <div class="search-result-item" onclick="closeHeaderSearch(); openProductSheet('${p.id}');">
          <img src="${p.image}" alt="${p.name}" class="search-result-thumb">
          <div class="search-result-info">
            <span class="search-result-title">${p.name}</span>
            <span class="search-result-price">${CURRENCY_RATES[currentCurrency].format(p.priceARS)} · ${p.category}</span>
          </div>
        </div>
      `).join('');
    };
  }

  document.addEventListener("click", (e) => {
    if (searchWrap && !searchWrap.contains(e.target)) {
      closeSearch();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeSearch();
    }
  });
}

function closeHeaderSearch() {
  const searchWrap = document.getElementById("headerSearchWrap");
  const resultsDropdown = document.getElementById("headerSearchResults");
  const searchInput = document.getElementById("headerSearchInput");
  if (searchWrap) searchWrap.classList.remove("active");
  if (resultsDropdown) resultsDropdown.classList.remove("active");
  if (searchInput) searchInput.value = "";
}

// --- VIP Loyalty Card & Newsletter ---
function initNewsletter() {
  const cardStage = document.getElementById("loyaltyCardFlip");
  const flipBtn = document.getElementById("loyaltyFlipHintBtn");

  if (cardStage) {
    const toggleFlip = () => {
      const isFlipped = cardStage.classList.toggle("is-flipped");
      cardStage.setAttribute("aria-pressed", String(isFlipped));
    };

    cardStage.addEventListener("click", toggleFlip);
    cardStage.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleFlip();
      }
    });

    if (flipBtn) {
      flipBtn.addEventListener("click", toggleFlip);
    }
  }

  const savedCard = getSavedLoyaltyCard();
  if (savedCard) {
    renderLoyaltyCardUI(savedCard);
    lookupLoyaltyCardByQuery(savedCard.cardNumber || savedCard.phone || savedCard.email).then((fresh) => {
      if (fresh) {
        saveLoyaltyCard(fresh);
        renderLoyaltyCardUI(fresh);
        if (fresh.upcomingReminder) {
          showToast("Beneficio VIP", fresh.upcomingReminder.label);
        }
      }
    });
  }

  const form = document.getElementById("newsletterForm");
  if (!form) return;

  form.onsubmit = async (e) => {
    e.preventDefault();
    const input = document.getElementById("newsletterEmail");
    const nameEl = document.getElementById("vipAccountName");
    const bdayEl = document.getElementById("vipBirthdayInput");
    const contact = input ? input.value.trim() : "";
    if (!contact) return;

    const specialDates = Array.from(document.querySelectorAll('input[name="vipSpecialDate"]:checked')).map(el => el.value);

    try {
      const res = await fetch("/api/store/loyalty/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contact,
          name: nameEl ? nameEl.value.trim() : "",
          birthday: bdayEl ? bdayEl.value : "",
          specialDates
        })
      });
      const data = await res.json();
      if (!res.ok || !data.card) {
        showToast("Error", data.error || "No pudimos activar tu tarjeta.");
        return;
      }
      saveLoyaltyCard(data.card);
      renderLoyaltyCardUI(data.card);
      renderCart();
      if (cardStage && !cardStage.classList.contains("is-flipped")) {
        cardStage.classList.add("is-flipped");
        cardStage.setAttribute("aria-pressed", "true");
      }
      showToast("¡Cuenta VIP Activa!", `Tarjeta N° ${data.card.cardNumber} · ${data.card.points || 0} pts (${data.card.stampCount}/10 sellos).`);
      input.value = "";
    } catch {
      showToast("Error de conexión", "No pudimos conectar con el servidor.");
    }
  };
}

// --- Toast Notifications System ---
function showToast(title, description) {
  let container = document.getElementById("toastContainer");
  if (!container) {
    container = document.createElement("div");
    container.id = "toastContainer";
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = "luxury-toast";
  toast.innerHTML = `
    <div class="toast-icon">✦</div>
    <div>
      <div class="toast-title">${title}</div>
      <div class="toast-desc">${description}</div>
    </div>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(-30px)";
    toast.style.transition = "all 0.4s ease";
    setTimeout(() => toast.remove(), 400);
  }, 4000);
}
