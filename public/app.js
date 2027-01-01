import {
  BUSINESS_INFO,
  CATEGORIES,
  CATALOG_ITEMS,
  TESTIMONIALS,
  FAQ_GROUPS,
} from '/data/catalog.js?v=5';

const STORAGE_KEY = 'cfss_cart_v1';

const state = {
  bcvRate: 950.77,
  bcvDateLabel: 'Referencial',
  activeCategory: 'todos',
  searchQuery: '',
  activeFaqGroup: 'soporte',
  cart: loadCart(),
};

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
  } catch {
    // Ignore storage quota issues
  }
}

// Round Bs. cleanly to nearest 5 Bs. like the business's pricing convention
function usdToBs(usd) {
  const raw = usd * state.bcvRate;
  return Math.ceil(raw / 5) * 5;
}

function formatBs(amount) {
  return `${amount.toLocaleString('es-VE')} Bs.`;
}

function formatUsd(amount) {
  return `$${amount.toFixed(2)}`;
}

// Fetch live BCV rate from our server proxy
async function initBcvRate() {
  const rateEl = document.getElementById('bcvRateDisplay');
  const dateEl = document.getElementById('bcvDateDisplay');
  const drawerBcvEl = document.getElementById('cartDrawerBcv');

  try {
    let loaded = false;
    try {
      const res = await fetch('/api/bcv');
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const data = await res.json();
        if (data.rate && Number(data.rate) > 0) {
          state.bcvRate = Number(data.rate);
          if (data.source === 'bcv-live' && data.date) {
            const parsed = new Date(data.date);
            state.bcvDateLabel = Number.isNaN(parsed.getTime())
              ? 'Tasa oficial vigente'
              : `Actualizada ${parsed.toLocaleDateString('es-VE', { day: '2-digit', month: 'short' })}`;
          } else {
            state.bcvDateLabel = 'Tasa referencial BCV';
          }
          loaded = true;
        }
      }
    } catch {
      // Fall through to direct public BCV API
    }

    if (!loaded) {
      const directRes = await fetch('https://ve.dolarapi.com/v1/dolares/oficial');
      if (directRes.ok) {
        const directJson = await directRes.json();
        const directRate = Number(directJson.promedio || directJson.venta || directJson.compra);
        if (Number.isFinite(directRate) && directRate > 0) {
          state.bcvRate = Math.round(directRate * 100) / 100;
          const parsed = new Date(directJson.fechaActualizacion || '');
          state.bcvDateLabel = Number.isNaN(parsed.getTime())
            ? 'Tasa oficial vigente'
            : `Actualizada ${parsed.toLocaleDateString('es-VE', { day: '2-digit', month: 'short' })}`;
        }
      }
    }
  } catch {
    state.bcvDateLabel = 'Tasa referencial BCV';
  }

  const formattedRate = `Bs. ${state.bcvRate.toLocaleString('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  if (rateEl) rateEl.textContent = formattedRate;
  if (dateEl) dateEl.textContent = state.bcvDateLabel;
  if (drawerBcvEl) drawerBcvEl.textContent = `Calculado a tasa BCV (${formattedRate})`;

  renderCatalog();
  updateCartUI();
  computePrintBudget();
}

function getPageCategories() {
  const grid = document.getElementById('catalogGrid');
  const allowedRaw = grid?.dataset?.allowedCategories;
  if (!allowedRaw) return CATEGORIES;
  const allowed = new Set(['todos', ...allowedRaw.split(',').map((s) => s.trim())]);
  return CATEGORIES.filter((c) => allowed.has(c.id));
}

// Render Category Tabs
function renderCategoryTabs() {
  const container = document.getElementById('categoryTabs');
  if (!container) return;

  const pageCategories = getPageCategories();
  container.innerHTML = pageCategories
    .map(
      (cat) => `
      <button
        type="button"
        role="tab"
        aria-selected="${state.activeCategory === cat.id}"
        class="cat-tab ${state.activeCategory === cat.id ? 'active' : ''}"
        data-category="${cat.id}"
      >
        ${cat.label}
      </button>
    `
    )
    .join('');

  container.querySelectorAll('.cat-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeCategory = btn.dataset.category;
      renderCategoryTabs();
      renderCatalog();
    });
  });
}

// Render Filtered Catalog Grid
function renderCatalog() {
  const grid = document.getElementById('catalogGrid');
  if (!grid) return;

  const showImages = grid.dataset.showImages === 'true';
  const featuredOnly = grid.dataset.featuredOnly === 'true';
  const maxItems = Number(grid.dataset.maxItems || 0);
  const allowedRaw = grid.dataset.allowedCategories;
  const allowedSet = allowedRaw
    ? new Set(allowedRaw.split(',').map((s) => s.trim()))
    : null;

  const categoryLabels = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]));

  const q = state.searchQuery.trim().toLowerCase();
  let filtered = CATALOG_ITEMS.filter((item) => {
    if (allowedSet && !allowedSet.has(item.category)) return false;
    const matchesCategory =
      state.activeCategory === 'todos' || item.category === state.activeCategory;
    const matchesSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  if (featuredOnly) {
    const featuredIds = new Set([
      'imp-bn-carta',
      'prem-stickers',
      'prem-carnet',
      'plas-carnet',
      'sop-optimizacion',
      'pap-funda-2x',
    ]);
    filtered = filtered.filter((item) => featuredIds.has(item.id));
  }

  if (maxItems > 0) {
    filtered = filtered.slice(0, maxItems);
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="catalog-empty">
        <p>No encontramos productos o servicios que coincidan con <strong>"${state.searchQuery}"</strong>.</p>
        <p>Escríbenos por WhatsApp si necesitas una cotización personalizada.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered
    .map((item) => {
      const qty = state.cart[item.id] || 0;
      const bsPrice = usdToBs(item.usd);
      const controlsHtml =
        qty > 0
          ? `
            <div class="qty-control" aria-label="Cantidad de ${item.name}">
              <button type="button" class="qty-btn" data-action="dec" data-id="${item.id}" aria-label="Disminuir cantidad">−</button>
              <span class="qty-value">${qty}</span>
              <button type="button" class="qty-btn" data-action="inc" data-id="${item.id}" aria-label="Aumentar cantidad">+</button>
            </div>
          `
          : `
            <button type="button" class="btn btn-outline btn-sm add-item-btn" data-action="inc" data-id="${item.id}">
              + Agregar
            </button>
          `;

      if (showImages && item.image) {
        return `
          <article class="catalog-card catalog-card-visual">
            <div class="catalog-card-media">
              <img src="${item.image}" alt="${item.name}" loading="lazy" width="400" height="300" />
              <span class="catalog-cat-tag">${categoryLabels[item.category] || ''}</span>
            </div>
            <div class="catalog-card-body">
              <div>
                <div class="catalog-card-top">
                  <h3>${item.name}</h3>
                  ${item.popular ? '<span class="popular-badge">Popular</span>' : ''}
                </div>
                <p class="catalog-desc">${item.description}</p>
              </div>
              <div class="catalog-card-bottom">
                <div class="price-block">
                  <span class="price-bs">${formatBs(bsPrice)}</span>
                  <span class="price-usd">REF. ${formatUsd(item.usd)}</span>
                </div>
                ${controlsHtml}
              </div>
            </div>
          </article>
        `;
      }

      return `
        <article class="catalog-card">
          <div>
            <div class="catalog-card-top">
              <h3>${item.name}</h3>
              ${item.popular ? '<span class="popular-badge">Popular</span>' : ''}
            </div>
            <p class="catalog-desc">${item.description}</p>
          </div>
          <div class="catalog-card-bottom">
            <div class="price-block">
              <span class="price-bs">${formatBs(bsPrice)}</span>
              <span class="price-usd">REF. ${formatUsd(item.usd)}</span>
            </div>
            ${controlsHtml}
          </div>
        </article>
      `;
    })
    .join('');

  grid.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const { id, action } = btn.dataset;
      updateItemQty(id, action === 'inc' ? 1 : -1);
    });
  });
}

function updateItemQty(itemId, delta) {
  const current = state.cart[itemId] || 0;
  const next = current + delta;
  if (next <= 0) {
    delete state.cart[itemId];
  } else {
    state.cart[itemId] = next;
  }
  saveCart();
  renderCatalog();
  updateCartUI();
}

function getCartEntries() {
  return Object.entries(state.cart)
    .map(([id, qty]) => {
      const item = CATALOG_ITEMS.find((i) => i.id === id);
      return item ? { item, qty } : null;
    })
    .filter(Boolean);
}

function updateCartUI() {
  const entries = getCartEntries();
  const totalCount = entries.reduce((sum, e) => sum + e.qty, 0);
  const totalUsd = entries.reduce((sum, e) => sum + e.item.usd * e.qty, 0);
  const totalBs = entries.reduce((sum, e) => sum + usdToBs(e.item.usd) * e.qty, 0);

  const headerBadge = document.getElementById('headerCartCount');
  const stickyBar = document.getElementById('stickyCartBar');
  const stickyCount = document.getElementById('stickyCartCount');
  const stickyTotals = document.getElementById('stickyCartTotals');
  const drawerTotalUsd = document.getElementById('cartTotalUsd');
  const drawerTotalBs = document.getElementById('cartTotalBs');
  const itemsContainer = document.getElementById('cartItemsContainer');

  if (headerBadge) headerBadge.textContent = String(totalCount);
  if (stickyCount) {
    stickyCount.textContent = `${totalCount} ${totalCount === 1 ? 'artículo' : 'artículos'}`;
  }
  if (stickyTotals) {
    stickyTotals.textContent = `REF. ${formatUsd(totalUsd)} · ${formatBs(totalBs)}`;
  }
  if (drawerTotalUsd) drawerTotalUsd.textContent = formatUsd(totalUsd);
  if (drawerTotalBs) drawerTotalBs.textContent = formatBs(totalBs);

  if (stickyBar) {
    stickyBar.hidden = totalCount === 0;
    document.body.classList.toggle('has-cart-bar', totalCount > 0);
  }

  if (itemsContainer) {
    if (entries.length === 0) {
      itemsContainer.innerHTML = `
        <div class="cart-empty-state">
          <p>Aún no has agregado productos o servicios a tu pedido.</p>
          <p>Explora la lista de precios y pulsa <strong>+ Agregar</strong> para calcular tu total al instante.</p>
        </div>
      `;
    } else {
      itemsContainer.innerHTML = entries
        .map(({ item, qty }) => {
          const lineBs = usdToBs(item.usd) * qty;
          const lineUsd = item.usd * qty;
          return `
            <div class="cart-item-row">
              <div class="cart-item-info">
                <strong>${item.name}</strong>
                <span>${formatBs(lineBs)} · REF. ${formatUsd(lineUsd)}</span>
              </div>
              <div class="qty-control">
                <button type="button" class="qty-btn" data-cart-action="dec" data-id="${item.id}" aria-label="Quitar uno">−</button>
                <span class="qty-value">${qty}</span>
                <button type="button" class="qty-btn" data-cart-action="inc" data-id="${item.id}" aria-label="Agregar uno">+</button>
              </div>
            </div>
          `;
        })
        .join('');

      itemsContainer.querySelectorAll('[data-cart-action]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const { id, cartAction } = btn.dataset;
          updateItemQty(id, cartAction === 'inc' ? 1 : -1);
        });
      });
    }
  }
}

function sendCartToWhatsApp(payNow) {
  const entries = getCartEntries();
  if (entries.length === 0) {
    window.open(
      `https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(
        'Hola Centro Fotocopiado SS, quisiera solicitar una cotización.'
      )}`,
      '_blank',
      'noopener,noreferrer'
    );
    return;
  }

  const totalUsd = entries.reduce((sum, e) => sum + e.item.usd * e.qty, 0);
  const totalBs = entries.reduce((sum, e) => sum + usdToBs(e.item.usd) * e.qty, 0);

  const lines = [
    `Hola *${BUSINESS_INFO.name}*, quiero realizar el siguiente pedido:`,
    '',
    ...entries.map(
      ({ item, qty }) =>
        `• ${qty}x ${item.name} — ${formatBs(usdToBs(item.usd) * qty)} (REF. ${formatUsd(item.usd * qty)})`
    ),
    '',
    `*Total estimado:* ${formatBs(totalBs)} (REF. ${formatUsd(totalUsd)})`,
    `Tasa BCV usada: Bs. ${state.bcvRate.toFixed(2)}`,
    payNow
      ? 'Modalidad: Deseo coordinar el pago ahora (Pago Móvil / Transferencia / Binance).'
      : 'Modalidad: Enviar pedido y pagar al retirar en sede.',
  ];

  const url = `https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(
    lines.join('\n')
  )}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

// Render Testimonials
function renderTestimonials() {
  const grid = document.getElementById('testimonialsGrid');
  if (!grid) return;

  grid.innerHTML = TESTIMONIALS.map(
    (t) => `
      <article class="testimonial-card">
        <div>
          <div class="stars" aria-label="Calificación de 5 de 5 estrellas">★★★★★</div>
          <blockquote>“${t.quote}”</blockquote>
        </div>
        <div class="testimonial-author">
          <strong>${t.name}</strong>
          <span>${t.role}</span>
        </div>
      </article>
    `
  ).join('');
}

// Render FAQs
function renderFaqTabs() {
  const container = document.getElementById('faqTabs');
  if (!container) return;

  container.innerHTML = Object.entries(FAQ_GROUPS)
    .map(
      ([key, group]) => `
        <button
          type="button"
          role="tab"
          aria-selected="${state.activeFaqGroup === key}"
          class="cat-tab ${state.activeFaqGroup === key ? 'active' : ''}"
          data-faq-group="${key}"
        >
          ${group.label}
        </button>
      `
    )
    .join('');

  container.querySelectorAll('[data-faq-group]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeFaqGroup = btn.dataset.faqGroup;
      renderFaqTabs();
      renderFaqItems();
    });
  });
}

function renderFaqItems() {
  const container = document.getElementById('faqList');
  if (!container) return;

  const group = FAQ_GROUPS[state.activeFaqGroup];
  if (!group) return;

  container.innerHTML = group.items
    .map(
      (item) => `
        <div class="faq-item">
          <button
            type="button"
            class="faq-question"
            aria-expanded="false"
          >
            <span>${item.q}</span>
            <svg class="faq-chevron" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
          <div class="faq-answer" hidden>
            ${item.a}
          </div>
        </div>
      `
    )
    .join('');

  container.querySelectorAll('.faq-question').forEach((btn) => {
    btn.addEventListener('click', () => {
      const parent = btn.closest('.faq-item');
      const answer = parent.querySelector('.faq-answer');
      const isOpen = parent.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
      answer.hidden = !isOpen;
    });
  });
}

// Legal Content Modals
const LEGAL_CONTENT = {
  terminos: {
    title: 'Términos y Condiciones de Servicio',
    html: `
      <p><strong>Última actualización:</strong> 17/02/2026 · Regulado bajo el <em>Decreto con Fuerza de Ley sobre Mensajes de Datos y Firmas Electrónicas</em> de la República Bolivariana de Venezuela.</p>
      <h4>1. Identificación</h4>
      <p><strong>Centro Fotocopiado SS — Inversiones &amp; Servicios</strong>, ubicado en Calle Planta de Hielo, Sector Santa Ana, El Tigrito, Estado Anzoátegui, Venezuela. WhatsApp oficial: +58 412-196-9318.</p>
      <h4>2. Líneas de Servicio</h4>
      <p>Prestamos servicios de Impresión y Copistería, Papelería, Trámites en Línea, Soporte Técnico Remoto de Software y Servicios Académicos.</p>
      <h4>3. Impresión y Copistería</h4>
      <p>El cliente es responsable del contenido, ortografía y derechos de autor de los archivos enviados. Los pedidos pueden retirarse en nuestra sede en El Tigrito o solicitarse por delivery con costo adicional.</p>
      <h4>4. Soporte Técnico Remoto</h4>
      <p>Servicio exclusivo de software realizado vía AnyDesk bajo la supervisión visual del cliente, quien debe contar con conexión a internet estable y respaldo (backup) previo. Incluye garantía de re-revisión sin costo dentro de las <strong>48 horas</strong> siguientes por la misma falla.</p>
      <h4>5. Servicios Académicos</h4>
      <p>Constituyen una herramienta de consultoría, corrección y apoyo académico (normas APA, UPEL, Vancouver, Chicago, etc.) con contenido original libre de plagio. Incluye correcciones gratuitas dentro de los <strong>15 días continuos</strong> basadas en las instrucciones iniciales o del tutor (cambios de tema o enfoque tienen costo adicional).</p>
      <h4>6. Precios, Pagos y Presupuestos</h4>
      <p>Los precios en bolívares se calculan a la <strong>Tasa Oficial del BCV</strong> vigente. Las cotizaciones por WhatsApp tienen una validez de <strong>24 horas</strong>. Aceptamos Pago Móvil, Transferencias Bancarias, Binance (USDT), PayPal y Efectivo en sede. Para servicios remotos o impresiones de gran volumen se requiere pago total o anticipo del 50%.</p>
      <h4>7. Garantías y Devoluciones</h4>
      <p>Conforme a la Ley de Protección al Consumidor y al Usuario, se realiza reimpresión o reembolso en caso de defectos atribuibles a nuestros equipos.</p>
      <h4>8. Privacidad y Eliminación de Archivos</h4>
      <p>Los archivos enviados para impresión o asesoría se resguardan bajo estricta confidencialidad y se eliminan a los <strong>15 días</strong> tras la entrega del trabajo.</p>
      <h4>9. Jurisdicción</h4>
      <p>Estos términos se rigen por las leyes de Venezuela, sometiéndose a los tribunales del Estado Anzoátegui o la SUNDDE.</p>
    `,
  },
  privacidad: {
    title: 'Políticas de Seguridad y Privacidad',
    html: `
      <p><strong>Responsable:</strong> Centro Fotocopiado SS — Inversiones &amp; Servicios · Calle Planta de Hielo, Sector Santa Ana, El Tigrito, Estado Anzoátegui, Venezuela · Teléfono: +58 412-196-9318 · Correo: centrofotocopiadoss@gmail.com.</p>
      <h4>1. Marco Legal</h4>
      <p>Nuestras operaciones digitales se acogen al <em>Decreto con Fuerza de Ley sobre Mensajes de Datos y Firmas Electrónicas</em> (Gaceta Oficial Nº 37.148) y a la <em>Ley de Protección al Consumidor y al Usuario</em> (Gaceta Oficial Nº 4.898).</p>
      <h4>2. Captación y Manejo de Datos</h4>
      <p>Los archivos enviados mediante nuestros formularios de Google Forms se almacenan temporalmente en Google Drive únicamente para procesar tu solicitud y se eliminan periódicamente tras la entrega.</p>
      <h4>3. Seguridad en Soporte Remoto</h4>
      <p>Las sesiones de soporte mediante AnyDesk requieren autorización manual y código temporal del usuario, quien mantiene el control visual en todo momento. No nos hacemos responsables por fallas físicas (hardware) preexistentes o ausencia de copias de seguridad.</p>
      <h4>4. Propiedad Intelectual y Responsabilidad</h4>
      <p>El cliente garantiza contar con los derechos sobre los materiales que envía a imprimir. Centro Fotocopiado SS no es responsable por interrupciones externas de electricidad o internet que retrasen entregas digitales.</p>
      <h4>5. Jurisdicción</h4>
      <p>Cualquier controversia derivada del uso del sitio se someterá a las leyes vigentes y tribunales competentes del Estado Anzoátegui, Venezuela.</p>
    `,
  },
};

function openLegalModal(type) {
  const data = LEGAL_CONTENT[type];
  if (!data) return;
  const backdrop = document.getElementById('legalBackdrop');
  const title = document.getElementById('legalModalTitle');
  const body = document.getElementById('legalModalBody');
  title.textContent = data.title;
  body.innerHTML = data.html;
  backdrop.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeLegalModal() {
  const backdrop = document.getElementById('legalBackdrop');
  backdrop.hidden = true;
  document.body.style.overflow = '';
}

const PRINT_PRICES = {
  'bn:bond-carta': { usd: 0.15, label: 'Blanco y Negro (Papel Bond Carta)' },
  'bn:bond-oficio': { usd: 0.20, label: 'Blanco y Negro (Papel Bond Oficio)' },
  'bn:opalina-carta': { usd: 0.50, label: 'Blanco y Negro (Cartulina Opalina Carta)' },
  'color:bond-carta': { usd: 0.25, label: 'Color Normal Epson (Papel Bond Carta)' },
  'color:bond-oficio': { usd: 0.30, label: 'Color Normal Epson (Papel Bond Oficio)' },
  'color:opalina-carta': { usd: 0.80, label: 'Color Normal Epson (Cartulina Opalina Carta)' },
  'full:bond-carta': { usd: 0.50, label: 'Full Color (Papel Bond Carta)' },
  'full:bond-oficio': { usd: 0.60, label: 'Full Color (Papel Bond Oficio)' },
  'full:opalina-carta': { usd: 1.00, label: 'Full Color (Cartulina Opalina Carta)' },
};

const SPECIAL_PRINT_PRICES = {
  stickers: { usd: 2.50, label: 'Stickers (Autoadhesivo Brillante A4)', unit: 'hoja' },
  'fondo-negro': { usd: 2.00, label: 'Fondo Negro (Papel Fotográfico)', unit: 'unidad' },
  foto: { usd: 2.00, label: 'Foto Tamaño Carta / A4 (Papel Foto)', unit: 'hoja' },
  carnet: { usd: 3.00, label: '8 Fotos Tipo Carnet', unit: 'paquete' },
};

function computePrintBudget() {
  const form = document.getElementById('printRequestForm');
  if (!form) return null;

  const colorKey = form.color.value;
  const paperKey = form.paper.value;
  const pages = Math.max(1, parseInt(form.pages.value, 10) || 1);
  const copies = Math.max(1, parseInt(form.copies.value, 10) || 1);
  const isDelivery = form.delivery.value.toLowerCase().includes('delivery');

  const paperField = document.getElementById('pfPaperField');
  const isSpecial = Boolean(SPECIAL_PRINT_PRICES[colorKey]);
  if (paperField) {
    paperField.style.opacity = isSpecial ? '0.45' : '1';
    form.paper.disabled = isSpecial;
  }

  let baseLabel = '';
  let unitUsd = 0;
  let printUnits = 0;
  let printBreakdown = '';

  if (isSpecial) {
    const spec = SPECIAL_PRINT_PRICES[colorKey];
    baseLabel = spec.label;
    unitUsd = spec.usd;
    printUnits = colorKey === 'carnet' ? copies : pages * copies;
    printBreakdown = `${printUnits} ${spec.unit}${printUnits === 1 ? '' : 's'} × ${formatUsd(unitUsd)}`;
  } else {
    const entry = PRINT_PRICES[`${colorKey}:${paperKey}`] || PRINT_PRICES['bn:bond-carta'];
    baseLabel = entry.label;
    unitUsd = entry.usd;
    printUnits = pages * copies;
    printBreakdown = `${pages} ${pages === 1 ? 'pág' : 'págs'} × ${copies} ${copies === 1 ? 'copia' : 'copias'} (${printUnits} total) × ${formatUsd(unitUsd)}`;
  }

  const printUsd = unitUsd * printUnits;

  const checkedExtras = Array.from(form.querySelectorAll('input[name="extras"]:checked'));
  let extrasUsd = 0;
  const extraNames = checkedExtras.map((cb) => {
    const price = Number(cb.dataset.usd || 0);
    const mult = cb.dataset.perCopy === 'true' ? copies : 1;
    extrasUsd += price * mult;
    return `${cb.value} (${formatUsd(price * mult)})`;
  });

  const totalUsd = printUsd + extrasUsd;
  const totalBs = usdToBs(totalUsd);

  const bsEl = document.getElementById('pfBudgetBs');
  const usdEl = document.getElementById('pfBudgetUsd');
  const breakdownEl = document.getElementById('pfBudgetBreakdown');
  const noteEl = document.getElementById('pfBudgetNote');

  if (bsEl) bsEl.textContent = formatBs(totalBs);
  if (usdEl) usdEl.textContent = `REF. ${formatUsd(totalUsd)}`;
  if (breakdownEl) {
    breakdownEl.textContent =
      extraNames.length > 0
        ? `${printBreakdown} + acabados (${formatUsd(extrasUsd)})`
        : printBreakdown;
  }
  if (noteEl) {
    const rateTxt = `Bs. ${state.bcvRate.toLocaleString('es-VE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
    noteEl.textContent = isDelivery
      ? `Tasa BCV: ${rateTxt}. No incluye costo de delivery (se confirma por WhatsApp según zona).`
      : `Calculado a tasa oficial BCV vigente (${rateTxt}). Monto estimado sujeto a verificación del archivo.`;
  }

  return {
    baseLabel,
    pages,
    copies,
    printUnits,
    extraNames,
    totalUsd,
    totalBs,
    isDelivery,
  };
}

function openPrintFormModal() {
  const backdrop = document.getElementById('printFormBackdrop');
  if (!backdrop) return;
  backdrop.hidden = false;
  document.body.style.overflow = 'hidden';
  computePrintBudget();
  document.getElementById('pfName')?.focus();
}

function closePrintFormModal() {
  const backdrop = document.getElementById('printFormBackdrop');
  if (!backdrop) return;
  backdrop.hidden = true;
  document.body.style.overflow = '';
}

function handlePrintFormSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const budget = computePrintBudget();
  const name = form.name.value.trim();
  const sides = form.sides.value;
  const delivery = form.delivery.value;
  const notes = form.notes.value.trim();

  const lines = [
    `Hola *${BUSINESS_INFO.name}*, quiero solicitar una *Impresión de Documentos*:`,
    '',
    `• *Cliente:* ${name}`,
    `• *Servicio:* ${budget.baseLabel}`,
    `• *Páginas del archivo:* ${budget.pages}`,
    `• *Copias / juegos:* ${budget.copies}`,
    `• *Caras:* ${sides}`,
    ...(budget.extraNames.length
      ? [`• *Acabados / papelería:* ${budget.extraNames.join(', ')}`]
      : []),
    `• *Entrega:* ${delivery}`,
    ...(notes ? [`• *Indicaciones:* ${notes}`] : []),
    '',
    `*Presupuesto estimado:* ${formatBs(budget.totalBs)} (REF. ${formatUsd(budget.totalUsd)})`,
    `Tasa BCV aplicada: Bs. ${state.bcvRate.toFixed(2)}${budget.isDelivery ? ' (+ delivery por confirmar)' : ''}`,
    '',
    'A continuación adjunto mi(s) archivo(s) en este chat para confirmar y coordinar el pago.',
  ];

  const url = `https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(
    lines.join('\n')
  )}`;
  window.open(url, '_blank', 'noopener,noreferrer');
  closePrintFormModal();
}

function computeSupportBudget() {
  const form = document.getElementById('supportRequestForm');
  if (!form) return null;

  const serviceSelect = form.service;
  const selectedOpt = serviceSelect.options[serviceSelect.selectedIndex];
  const serviceLabel = selectedOpt ? selectedOpt.textContent.replace(/\s*\(\$\d+(?:\.\d+)?\)\s*$/, '') : 'Soporte Técnico';
  const totalUsd = Number(selectedOpt?.dataset?.usd || 5);
  const totalBs = usdToBs(totalUsd);
  const payPct = Number(form.paymentMode.value || 50);
  const payNowUsd = payPct === 100 ? totalUsd : totalUsd * 0.5;
  const payNowBs = usdToBs(payNowUsd);

  const bsEl = document.getElementById('sfBudgetBs');
  const usdEl = document.getElementById('sfBudgetUsd');
  const advEl = document.getElementById('sfBudgetAdvance');
  const noteEl = document.getElementById('sfBudgetNote');

  if (bsEl) bsEl.textContent = formatBs(totalBs);
  if (usdEl) usdEl.textContent = `REF. ${formatUsd(totalUsd)}`;
  if (advEl) {
    advEl.textContent =
      payPct === 100
        ? `Pago completo para iniciar (100%): ${formatBs(payNowBs)} (REF. ${formatUsd(payNowUsd)})`
        : `Anticipo mínimo para iniciar (50%): ${formatBs(payNowBs)} (REF. ${formatUsd(payNowUsd)})`;
  }
  if (noteEl) {
    const rateTxt = `Bs. ${state.bcvRate.toLocaleString('es-VE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
    noteEl.textContent = `Calculado a tasa oficial BCV vigente (${rateTxt}).`;
  }

  return {
    serviceLabel,
    totalUsd,
    totalBs,
    payPct,
    payNowUsd,
    payNowBs,
  };
}

function openSupportFormModal() {
  const backdrop = document.getElementById('supportFormBackdrop');
  if (!backdrop) return;
  backdrop.hidden = false;
  document.body.style.overflow = 'hidden';
  computeSupportBudget();
  document.getElementById('sfName')?.focus();
}

function closeSupportFormModal() {
  const backdrop = document.getElementById('supportFormBackdrop');
  if (!backdrop) return;
  backdrop.hidden = true;
  document.body.style.overflow = '';
}

function handleSupportFormSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const budget = computeSupportBudget();
  const name = form.name.value.trim();
  const device = form.device.value;
  const os = form.os.value;
  const anydesk = form.anydesk.value;
  const details = form.details.value.trim();

  const paymentLine =
    budget.payPct === 100
      ? `*Pago elegido (100% adelantado):* ${formatBs(budget.payNowBs)} (REF. ${formatUsd(budget.payNowUsd)})`
      : `*Anticipo para iniciar (50%):* ${formatBs(budget.payNowBs)} (REF. ${formatUsd(budget.payNowUsd)})`;

  const lines = [
    `Hola *${BUSINESS_INFO.name}*, quiero solicitar *Soporte Técnico Remoto*:`,
    '',
    `• *Cliente:* ${name}`,
    `• *Servicio:* ${budget.serviceLabel}`,
    `• *Equipo:* ${device} (${os})`,
    `• *AnyDesk:* ${anydesk}`,
    `• *Descripción del problema:* ${details}`,
    '',
    `*Total del servicio:* ${formatBs(budget.totalBs)} (REF. ${formatUsd(budget.totalUsd)})`,
    paymentLine,
    `Tasa BCV aplicada: Bs. ${state.bcvRate.toFixed(2)}`,
    '',
    'Estoy atento para realizar el pago correspondiente (50% o completo) y comenzar la sesión por AnyDesk.',
  ];

  const url = `https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(
    lines.join('\n')
  )}`;
  window.open(url, '_blank', 'noopener,noreferrer');
  closeSupportFormModal();
}

function openAcademicFormModal() {
  const backdrop = document.getElementById('academicFormBackdrop');
  if (!backdrop) return;
  backdrop.hidden = false;
  document.body.style.overflow = 'hidden';
  document.getElementById('afName')?.focus();
}

function closeAcademicFormModal() {
  const backdrop = document.getElementById('academicFormBackdrop');
  if (!backdrop) return;
  backdrop.hidden = true;
  document.body.style.overflow = '';
}

function handleAcademicFormSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const name = form.name.value.trim();
  const type = form.type.value;
  const norm = form.norm.value;
  const level = form.level.value;
  const deadline = form.deadline.value.trim();
  const details = form.details.value.trim();

  const lines = [
    `Hola *${BUSINESS_INFO.name}*, quisiera solicitar una cotización de *Asesoría Académica*:`,
    '',
    `• *Cliente:* ${name}`,
    `• *Servicio / trabajo:* ${type}`,
    `• *Norma o formato:* ${norm}`,
    `• *Nivel académico:* ${level}`,
    ...(deadline ? [`• *Fecha estimada de entrega:* ${deadline}`] : []),
    `• *Detalles e indicaciones:* ${details}`,
    '',
    'Quedo atento a su cotización y tiempos de entrega.',
  ];

  const url = `https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(
    lines.join('\n')
  )}`;
  window.open(url, '_blank', 'noopener,noreferrer');
  closeAcademicFormModal();
}

function openCartDrawer() {
  document.getElementById('cartBackdrop').hidden = false;
  document.getElementById('cartDrawer').hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeCartDrawer() {
  document.getElementById('cartBackdrop').hidden = true;
  document.getElementById('cartDrawer').hidden = true;
  document.body.style.overflow = '';
}

function initThemeToggle() {
  const btn = document.getElementById('themeToggleBtn');
  if (!btn) return;

  const updateAria = (theme) => {
    const isDark = theme === 'dark';
    btn.setAttribute('aria-pressed', String(isDark));
    btn.setAttribute('title', isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
    btn.setAttribute('aria-label', isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
  };

  const current = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  updateAria(current);

  btn.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    if (next === 'dark') {
      document.documentElement.dataset.theme = 'dark';
    } else {
      delete document.documentElement.dataset.theme;
    }
    try {
      localStorage.setItem('cfss_theme', next);
    } catch {
      // Ignore storage errors
    }
    updateAria(next);
  });
}

// Wire up interactions on load
function init() {
  initThemeToggle();
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const params = new URLSearchParams(window.location.search);
  const catParam = params.get('cat');
  const currentPath = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  if (catParam && CATEGORIES.some((c) => c.id === catParam)) {
    state.activeCategory = catParam;
  } else if (currentPath === '/papeleria') {
    state.activeCategory = 'papeleria';
  }

  renderCategoryTabs();
  renderCatalog();
  renderTestimonials();
  renderFaqTabs();
  renderFaqItems();
  updateCartUI();
  computePrintBudget();
  initBcvRate();

  // Search input
  const searchInput = document.getElementById('catalogSearch');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderCatalog();
    });
  }

  // Quick category jump links from service cards
  document.querySelectorAll('[data-filter-jump]').forEach((link) => {
    link.addEventListener('click', () => {
      state.activeCategory = link.dataset.filterJump;
      renderCategoryTabs();
      renderCatalog();
    });
  });

  // Print price list
  const printBtn = document.getElementById('printListBtn');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  // Mobile menu toggle
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', () => {
      const isHidden = mobileDrawer.hidden;
      mobileDrawer.hidden = !isHidden;
      mobileBtn.setAttribute('aria-expanded', String(isHidden));
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.hidden = true;
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Cart drawer controls
  document.getElementById('openCartBtn')?.addEventListener('click', openCartDrawer);
  document.getElementById('stickyOpenCartBtn')?.addEventListener('click', openCartDrawer);
  document.getElementById('closeCartBtn')?.addEventListener('click', closeCartDrawer);
  document.getElementById('cartBackdrop')?.addEventListener('click', closeCartDrawer);

  document.getElementById('sendOrderPayBtn')?.addEventListener('click', () => sendCartToWhatsApp(true));
  document.getElementById('sendOrderLaterBtn')?.addEventListener('click', () => sendCartToWhatsApp(false));
  document.getElementById('clearCartBtn')?.addEventListener('click', () => {
    state.cart = {};
    saveCart();
    renderCatalog();
    updateCartUI();
  });

  // Print request modal controls (Direct to WhatsApp + Live Budget)
  document.getElementById('openPrintFormBtn')?.addEventListener('click', openPrintFormModal);
  document.getElementById('closePrintFormBtn')?.addEventListener('click', closePrintFormModal);
  document.getElementById('printFormBackdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'printFormBackdrop') closePrintFormModal();
  });
  const printForm = document.getElementById('printRequestForm');
  if (printForm) {
    printForm.addEventListener('submit', handlePrintFormSubmit);
    printForm.addEventListener('input', computePrintBudget);
    printForm.addEventListener('change', computePrintBudget);
  }

  // Remote tech support modal controls (Direct to WhatsApp + Live Budget)
  document.getElementById('openSupportFormBtn')?.addEventListener('click', openSupportFormModal);
  document.getElementById('closeSupportFormBtn')?.addEventListener('click', closeSupportFormModal);
  document.getElementById('supportFormBackdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'supportFormBackdrop') closeSupportFormModal();
  });
  const supportForm = document.getElementById('supportRequestForm');
  if (supportForm) {
    supportForm.addEventListener('submit', handleSupportFormSubmit);
    supportForm.addEventListener('input', computeSupportBudget);
    supportForm.addEventListener('change', computeSupportBudget);
  }

  // Academic advising modal controls (Direct to WhatsApp)
  document.getElementById('openAcademicFormBtn')?.addEventListener('click', openAcademicFormModal);
  document.getElementById('closeAcademicFormBtn')?.addEventListener('click', closeAcademicFormModal);
  document.getElementById('academicFormBackdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'academicFormBackdrop') closeAcademicFormModal();
  });
  document.getElementById('academicRequestForm')?.addEventListener('submit', handleAcademicFormSubmit);

  // Smooth scroll to top for footer logo / #top links
  document.querySelectorAll('a[href="#top"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  // Legal modal triggers
  document.querySelectorAll('[data-open-legal]').forEach((btn) => {
    btn.addEventListener('click', () => openLegalModal(btn.dataset.openLegal));
  });
  document.getElementById('closeLegalBtn')?.addEventListener('click', closeLegalModal);
  document.getElementById('legalBackdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'legalBackdrop') closeLegalModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCartDrawer();
      closePrintFormModal();
      closeSupportFormModal();
      closeAcademicFormModal();
      closeLegalModal();
    }
  });

  // Clean URL deep-linking support (/precios, /servicios, /contacto, /terminos, /privacidad)
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  if (path === '/terminos') openLegalModal('terminos');
  else if (path === '/privacidad') openLegalModal('privacidad');
  else if (path === '/precios') document.getElementById('precios')?.scrollIntoView();
  else if (path === '/servicios') document.getElementById('servicios')?.scrollIntoView();
  else if (path === '/contacto') document.getElementById('contacto')?.scrollIntoView();
}

init();
