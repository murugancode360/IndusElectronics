(() => {
  const root = document.getElementById('catalogue');
  const $ = window.jQuery;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const imagePath = file => `../Images/${String(file || '').split('/').map(encodeURIComponent).join('/')}`;
  const stripTags = html => String(html ?? '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&ndash;/gi, '–').replace(/&mdash;/gi, '—').replace(/&rsquo;/gi, '’').replace(/&lsquo;/gi, '‘').replace(/&rdquo;/gi, '”').replace(/&ldquo;/gi, '“').replace(/&amp;/gi, '&').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/\s+/g, ' ').trim();
  const titleWithBreaks = html => String(html ?? '').split(/<br\s*\/?>/gi).map(part => esc(stripTags(part))).join('<br>');
  const isMobileMode = () => document.body.classList.contains('mobile-catalogue') || window.innerWidth <= 850;

  /* FlipiBook customized Turn.js 4.1.0 animation presets */
  const CENTER_EASE = 'cubic-bezier(0.45, 0, 0.2, 1)';
  const CENTER_MS = 850;
  const animationPresets = {
    classic: { label: 'FlipiBook Smooth Curl · 850 ms', duration: 850, gradients: true, acceleration: false, note: 'FlipiBook Turn.js 4.1.0 · 850 ms · crisp vector curl & spine shading' },
    gentle: { label: 'Gentle page curl · 900 ms', duration: 900, gradients: true, acceleration: false, note: 'Turn.js curl · 900 ms · animated gradients and shadows on' },
    quick: { label: 'Quick page curl · 350 ms', duration: 350, gradients: true, acceleration: false, note: 'Turn.js curl · 350 ms · animated gradients and shadows on' },
    flat: { label: 'Flat page curl · 600 ms', duration: 600, gradients: false, acceleration: false, note: 'Turn.js curl · 600 ms · animated gradients off' }
  };

  const SVG_CHEVRON_LEFT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
  const SVG_CHEVRON_RIGHT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  const SVG_DOWNLOAD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
  const SVG_BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>';
  const SVG_SIDEBAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>';
  const SVG_TOC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>';
  const SVG_THUMBS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>';
  const SVG_BOOKMARK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>';
  const SVG_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
  const SVG_PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
  const SVG_FIRST = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="11 17 6 12 11 7"/><line x1="18" y1="6" x2="18" y2="18"/></svg>';
  const SVG_LAST = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="13 17 18 12 13 7"/><line x1="6" y1="6" x2="6" y2="18"/></svg>';
  const SVG_ZOOM_IN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>';
  const SVG_ZOOM_OUT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg>';
  const SVG_FULLSCREEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';
  const SVG_SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>';
  const SVG_PRINT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>';
  const SVG_CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
  const SVG_AGENT_AI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 4.7L18.5 9.5l-4.6 1.8L12 16l-1.9-4.7L5.5 9.5l4.6-1.8L12 3z"/><path d="M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16z"/></svg>';
  const SVG_ARROW_UP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>';

  let allProducts = [];
  let activeProducts = [];
  let pages = [];
  let tocEntries = [];
  let productStarts = [];
  let productCounts = [];
  let currentMode = 'shelf'; // 'shelf' | 'book'
  let activeTarget = 'all';  // 'all' | product object
  let shelfFilter = 'cat:Production Monitoring systems';
  let shelfPrevFilter = 'cat:Production Monitoring systems';
  const createThreadId = () => (window.crypto?.randomUUID ? window.crypto.randomUUID() : `thr-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  let agentMessages = [];
  let agentPending = false;
  let agentThreadId = createThreadId();
  let shelfQuery = '';
  let resizeTimer = null;
  let lastPeelObj = null;
  let dragNudge = null;
  let turnInProgress = false;
  let lastAnimatedView = [];
  let activePageAnims = [];
  let currentSettledView = [0, 1];
  let prevPageNum = 1;
  let globalEventsBound = false;
  let relatedOpen = window.innerWidth >= 1150;
  let activePopover = null; // null | 'toc' | 'thumbs' | 'bookmark'
  let zoomScale = 1;
  let panX = 0;
  let panY = 0;
  let panOrigin = null;
  let railAnimFrame = null;
  let railPaused = false;
  let railScrollY = 0;
  const FLIP_SOUND_SRC = '../assets/audios/Soft%20cover%20page.mp3';
  const BG_MUSIC_SRC = '../assets/audios/bg%20music1.mp3';
  let autoPlayTimer = null;
  let isMusicPlaying = false;
  let userPausedMusic = false;
  let bgUnlockBound = false;
  let flipAudioPool = null;
  let flipAudioIdx = 0;
  let lastFlipSoundAt = 0;
  let bgAudioEl = null;
  let toastTimer = null;

  const afterNextFrame = (cb, fallbackMs = 90) => {
    let done = false;
    const run = () => {
      if (done) return;
      done = true;
      cb();
    };
    try {
      requestAnimationFrame(() => requestAnimationFrame(run));
    } catch (_) {}
    setTimeout(run, fallbackMs);
  };

  const checkTurnReady = ($book) => {
    if (!$book || !$book.length) return false;
    try {
      const d = $book.data();
      if (d && (d.totalPages || d.done)) return true;
      return Boolean($book.turn('pages'));
    } catch (_) {
      return false;
    }
  };

  function detailBlocks(markup) {
    const parsed = new DOMParser().parseFromString(`<main>${markup || ''}</main>`, 'text/html');
    const source = parsed.querySelector('main');
    const blocks = [];
    const add = (html, type = 'normal') => {
      const probe = document.createElement('div');
      probe.innerHTML = html;
      const text = (probe.textContent || '').replace(/\s+/g, ' ').trim();
      if (text) blocks.push({ html, type, weight: Math.max(30, text.length) });
    };

    Array.from(source.children).forEach(element => {
      const tag = element.tagName.toLowerCase();
      if (tag === 'ul' || tag === 'ol') {
        Array.from(element.children).forEach(item => add(`<${tag} class="detail-list"><li>${item.innerHTML}</li></${tag}>`));
      } else if (tag === 'table') {
        const head = element.querySelector('thead')?.innerHTML || '';
        const bodyRows = Array.from(element.querySelectorAll('tbody tr'));
        const rows = bodyRows.length ? bodyRows : Array.from(element.querySelectorAll('tr'));
        for (let row = 0; row < rows.length; row += 6) {
          const group = rows.slice(row, row + 6);
          const html = `<table class="product-spec-table">${head ? `<thead>${head}</thead>` : ''}<tbody>${group.map(item => item.outerHTML).join('')}</tbody></table>`;
          const probe = document.createElement('div');
          probe.innerHTML = html;
          blocks.push({ html, type: 'table', weight: Math.max(30, (probe.textContent || '').replace(/\s+/g, ' ').trim().length + group.length * 80) });
        }
        if (!rows.length) add(element.outerHTML);
      } else {
        const boldLabel = tag === 'p' && element.textContent.trim().length < 90 && Array.from(element.childNodes).every(node => node.nodeType === 3 ? !node.textContent.trim() : /^(STRONG|B|EM)$/.test(node.nodeName));
        add(element.outerHTML, /^h[1-6]$/.test(tag) || boldLabel ? 'heading' : 'normal');
      }
    });
    return blocks;
  }

  function paginateDetails(product) {
    const blocks = detailBlocks(product.description);
    const chunks = [];
    const targetWeight = 720;
    let current = [];
    let weight = 0;
    blocks.forEach(block => {
      if (current.length && weight + block.weight > targetWeight) {
        const trailingHeading = current[current.length - 1]?.type === 'heading' ? current.pop() : null;
        weight -= trailingHeading?.weight || 0;
        if (current.length) chunks.push(current.map(item => item.html).join(''));
        current = trailingHeading ? [trailingHeading] : [];
        weight = trailingHeading?.weight || 0;
      }
      current.push(block);
      weight += block.weight;
    });
    if (current.length) chunks.push(current.map(item => item.html).join(''));
    return chunks.length ? chunks : ['<p>Product details were not provided on the source page.</p>'];
  }

  function productPage(product, index, content, part, total) {
    const images = product.localImages || [];
    const category = product.categories?.map(item => item.name).join(' · ') || 'Product';
    const main = images[0];
    const visualRight = (index + part) % 2 === 0 ? ' visual-right' : '';
    return `<article class="page-content product-detail-page" data-product="${index}">
      <header class="product-heading"><div class="eyebrow">${esc(category)}</div><h2>${titleWithBreaks(product.name)}</h2>${part === 1 && product.short_description ? `<div class="product-summary">${product.short_description}</div>` : `<div class="detail-kicker">${part === 1 ? 'Product details' : `Details continued · ${part} of ${total}`}</div>`}</header>
      <div class="product-layout${visualRight}">
        <section class="product-visual"><div class="hero-image">${main ? `<img class="main-image" src="${imagePath(main.file)}" alt="${esc(main.alt || stripTags(product.name))}">` : '<span>Product image unavailable</span>'}</div><div class="thumbs">${images.map((image, imageIndex) => `<button class="thumb ${imageIndex === 0 ? 'active' : ''}" type="button" data-image="${imageIndex}" aria-label="View image ${imageIndex + 1}"><img src="${imagePath(image.file)}" alt="${esc(image.alt || stripTags(product.name))}" loading="lazy"></button>`).join('')}</div><div class="image-count">${images.length} gallery ${images.length === 1 ? 'image' : 'images'}</div></section>
        <section class="product-description"><div class="description-label">${part === 1 ? 'Product details' : `Product details · ${part} of ${total}`}</div><div class="product-detail">${content}</div></section>
      </div>
      <footer class="product-footer"><span>${esc(product.sku ? `SKU ${product.sku}` : `Product ${String(index + 1).padStart(2, '0')}`)}${total > 1 ? ` · ${part} of ${total}` : ''}</span><a href="${esc(product.permalink)}" target="_blank" rel="noopener">Product page ↗</a></footer>
    </article>`;
  }

  const INDUS_OFFICIAL = {
    company: 'Indus Electronics India (P) Ltd.',
    since: '1982',
    address: 'Plot No: 3, Electronics Industrial Estate, Civil Aerodrome Post, Coimbatore – 641 014, Tamilnadu, India',
    emails: ['info@induselect.com', 'sales@induselect.com'],
    phones: ['+91-422-2628351, 2626020', '+91-9488 594053'],
    website: 'https://induselect.com',
    aboutLead: 'Pioneers since 1982 in Production Monitoring, Energy Monitoring & Industrial Automation systems.',
    aboutPoints: [
      { title: 'Since 1982', text: 'Spinning Mills, Engineering & Foundries solutions' },
      { title: '25+ Yrs Leader', text: 'Maximum Demand Monitors & Controllers' },
      { title: 'Coimbatore Plant', text: 'In-house Design, R&D, PCB Assembly & Support' },
      { title: 'Customer Focus', text: 'Higher Production · Energy Savings · Profit' }
    ],
    qualityStatement: 'ISO Certified company committed to total customer satisfaction via world-class quality products & timely delivery.',
    qualityIntro: 'Organization-wide participation across key areas:',
    qualityPoints: [
      'Continual development of the quality and production process',
      'Use of modern technology and regular upgradations',
      'Optimum utilization of resources',
      'Education and training of people at all levels'
    ],
    categoryOrder: ['Energy Monitoring Equipment', 'Production Monitoring systems'],
    categories: {
      'Energy Monitoring Equipment': {
        title: 'Energy Monitoring Equipment',
        eyebrow: 'Division 01 · Electrical & Power Intelligence',
        url: 'https://induselect.com/product-category/energy-monitoring-equipment/',
        groupsSummary: 'Energy Management · Demand Control · Load Analyzers · Electrical Metering · Energy Conversion',
        summary: 'Precision metering, maximum demand regulation, load analysis, and power factor management systems built for industrial energy conservation.',
        solutions: [
          'Energy Management System',
          'Maximum Demand Monitoring & Controlling',
          'Portable Load Manager / Analyzer',
          'Electrical Metering Solutions',
          'Energy Conversion Systems'
        ]
      },
      'Production Monitoring systems': {
        title: 'Production Monitoring Systems',
        eyebrow: 'Division 02 · Industrial & Mill Automation',
        url: 'https://induselect.com/product-category/production-monitoring-systems/',
        groupsSummary: 'Software · Speed Programmers · Counters · AC/DC Drives · Ribbon Breakers',
        summary: 'Real-time spindle, speed, shift, and production tracking systems engineered for spinning mills and continuous industrial lines.',
        solutions: [
          'Spinning Mill Energy & Production Monitoring System',
          'Speed Programmer for Ring Spinning Machines',
          'Digital Production & Length Counters',
          'AC & DC Motor Speed Controllers',
          'Electronic Ribbon Breakers for Cone Winding'
        ]
      }
    }
  };

  function buildAboutPageHtml(subtitle = 'About Us · Since 1982') {
    return `<div class="page-content about-indus-page">
      <header class="product-heading about-head">
        <h2>About Indus Electronics</h2>
      </header>
      <div class="about-hero-band">
        <div class="about-hero-copy">
          <div class="about-kicker">Since ${esc(INDUS_OFFICIAL.since)} · Coimbatore, Tamil Nadu</div>
          <p class="about-lead">${esc(INDUS_OFFICIAL.aboutLead)}</p>
        </div>
        <figure class="about-facility-frame">
          <img src="../assets/about-indus.gif" alt="${esc(INDUS_OFFICIAL.company)} Coimbatore facility">
        </figure>
      </div>
      <div class="about-pillars">
        ${INDUS_OFFICIAL.aboutPoints.map(pt => `<div class="about-pillar">
          <strong>${esc(pt.title)}</strong>
          <p>${esc(pt.text)}</p>
        </div>`).join('')}
      </div>
      <div class="p5-meta-strip qp-strip about-strip">
        <div><small>FOUNDED</small><strong>Since 1982</strong></div>
        <div><small>HERITAGE</small><strong>40+ Years Industrial Automation</strong></div>
        <div><small>PLANT</small><strong>Coimbatore, Tamil Nadu</strong></div>
      </div>
      <footer class="product-footer"><span>${esc(INDUS_OFFICIAL.company)}</span><a href="https://induselect.com/about-us/" target="_blank" rel="noopener">About Us ↗</a></footer>
    </div>`;
  }

  function buildQualityPageHtml(focusLabel = 'Quality Policy') {
    return `<div class="page-content quality-policy-page">
      <header class="product-heading">
        <h2>${esc(focusLabel)}</h2>
      </header>
      <div class="qp-top-band">
        <div class="qp-quote-col">
          <div class="qp-kicker">ISO 9001 Quality Management</div>
          <blockquote class="qp-statement">${esc(INDUS_OFFICIAL.qualityStatement)}</blockquote>
        </div>
        <figure class="qp-cert-frame">
          <img src="../assets/quality-policy.gif" alt="TÜV ISO Quality Management System Certificate — Indus Electronics India (P) Ltd.">
        </figure>
      </div>
      <div class="qp-areas">
        <div class="qp-intro">${esc(INDUS_OFFICIAL.qualityIntro)}</div>
        <ul class="quality-list">
          ${INDUS_OFFICIAL.qualityPoints.map(pt => `<li class="quality-item">${esc(pt)}</li>`).join('')}
        </ul>
      </div>
      <div class="p5-meta-strip qp-strip">
        <div><small>CERTIFICATION</small><strong>ISO Certified Company</strong></div>
        <div><small>COMMITMENT</small><strong>Quality &amp; Timely Delivery</strong></div>
        <div><small>FACILITY</small><strong>Coimbatore, Tamil Nadu</strong></div>
      </div>
      <footer class="product-footer"><span>${esc(INDUS_OFFICIAL.company)}</span><a href="https://induselect.com/quality-policy/" target="_blank" rel="noopener">Quality Policy ↗</a></footer>
    </div>`;
  }

  function buildCategoryIntroPageHtml(catKey, items, divNumber, startsBySlug) {
    const meta = INDUS_OFFICIAL.categories[catKey] || {
      title: catKey,
      eyebrow: `Division 0${divNumber}`,
      url: INDUS_OFFICIAL.website,
      summary: 'Electrical measurement and industrial monitoring instruments.',
      solutions: []
    };

    return `<div class="page-content cat-intro-page">
      <header class="product-heading">
        <h2>${esc(meta.title)}</h2>
      </header>
      <p class="cat-intro-lead">${esc(meta.summary)}</p>
      <div class="cat-intro-body">
        <div class="ci-section">
          <div class="ci-subhead">Core Solutions</div>
          <ul class="ci-sol-list">${meta.solutions.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
        </div>
        <div class="ci-section ci-models-sec">
          <div class="ci-subhead">Product Types &amp; Models (${items.length})</div>
          <div class="ci-prod-chips">${items.map(p => {
            const pg = startsBySlug.get(p.slug || String(p.id));
            const ident = parseCoverIdentity(p);
            const cleanFull = stripTags(p.name);
            const typeTitle = ident.title || cleanFull;
            return `<button type="button" class="ci-chip" ${pg ? `data-jump-page="${pg}"` : ''} title="${esc(cleanFull)}">
              <span class="ci-chip-info">
                <strong>${esc(typeTitle)}</strong>
                <small>${esc(ident.modelLabel)}: ${esc(ident.modelCode)}</small>
              </span>
              ${pg ? `<b>P.${String(pg).padStart(2, '0')}</b>` : ''}
            </button>`;
          }).join('')}</div>
        </div>
      </div>
      <footer class="product-footer"><span>${esc(meta.title)}</span><a href="${esc(meta.url)}" target="_blank" rel="noopener">Category page ↗</a></footer>
    </div>`;
  }

  function buildCategoryOverviewPageHtml(product, allProds) {
    const rawCat = product.categories?.[0]?.name || 'Energy Monitoring Equipment';
    const meta = INDUS_OFFICIAL.categories[rawCat] || Object.values(INDUS_OFFICIAL.categories)[0];
    const currentKey = product.slug || String(product.id);
    const peers = allProds.filter(p => (p.categories?.[0]?.name || '') === rawCat && (p.slug || String(p.id)) !== currentKey).slice(0, 4);
    return `<div class="page-content category-overview-page">
      <header class="product-heading"><div class="eyebrow">${esc(meta.eyebrow)}</div><h2>${esc(meta.title)} Range</h2><div class="detail-kicker">Industrial applications &amp; companion instruments</div></header>
      <p class="cat-intro-lead">${esc(meta.summary)}</p>
      <div class="cov-section">
        <div class="ci-subhead">System Capabilities</div>
        <ul class="ci-sol-list">${meta.solutions.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
      </div>
      <div class="cov-section">
        <div class="ci-subhead">Related Instruments in This Division</div>
        <div class="cov-peers">${peers.map(p => `<div class="cov-peer">${p.localImages?.[0]?.file ? `<img src="${imagePath(p.localImages[0].file)}" alt="${esc(stripTags(p.name))}">` : ''}<span>${esc(stripTags(p.name))}</span></div>`).join('')}</div>
      </div>
      <footer class="product-footer"><span>${esc(meta.title)}</span><a href="${esc(meta.url)}" target="_blank" rel="noopener">View Category ↗</a></footer>
    </div>`;
  }

  function buildQuickRefPageHtml(product) {
    const cleanName = stripTags(product.name);
    const rawCat = product.categories?.[0]?.name || 'Industrial Instrument';
    const imgFile = product.localImages?.[0]?.file || '';
    const summary = stripTags(product.short_description) || 'Engineered for accurate industrial monitoring and long-term plant reliability.';
    return `<div class="page-content quick-ref-page">
      <div class="qr-badge">Product Summary &amp; Online Datasheet</div>
      <h2>${esc(cleanName)}</h2>
      <p class="qr-cat">${esc(rawCat)}</p>
      ${imgFile ? `<div class="qr-frame"><img src="${imagePath(imgFile)}" alt="${esc(cleanName)}"></div>` : ''}
      <p class="qr-desc">${esc(summary)}</p>
      <a class="qr-link" href="${esc(product.permalink || INDUS_OFFICIAL.website)}" target="_blank" rel="noopener">View Full Online Datasheet ↗</a>
      <footer class="product-footer"><span>${esc(INDUS_OFFICIAL.company)}</span><span>${esc(product.sku ? `SKU ${product.sku}` : 'induselect.com')}</span></footer>
    </div>`;
  }

  const THEME_GEARS_SVG = '<svg viewBox="0 0 120 90" fill="none" stroke="rgba(16,66,120,0.13)" stroke-width="2"><circle cx="42" cy="52" r="18"/><circle cx="42" cy="52" r="8"/><path d="M42 28v6M42 70v6M18 52h6M60 52h6M25 35l4 4M55 65l4 4M59 35l-4 4M29 65l-4 4"/><circle cx="82" cy="36" r="13"/><circle cx="82" cy="36" r="5"/><path d="M82 18v5M82 49v5M64 36h5M95 36h5"/></svg>';
  const THEME_ENERGY_WAVE_SVG = '<svg viewBox="0 0 150 92" fill="none" stroke="rgba(21,95,184,0.16)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 54 H136" stroke-dasharray="3 4" stroke="rgba(21,95,184,0.14)"/><path d="M10 54 C24 18, 40 18, 54 54 C68 88, 84 88, 98 54 C109 28, 121 28, 132 54"/><path d="M16 54 C28 32, 42 32, 54 54 C66 74, 80 74, 92 54" stroke="rgba(29,112,209,0.11)"/><path d="M14 22 H44 L56 12 H96"/><path d="M98 76 H124 L138 62"/><circle cx="14" cy="22" r="2.8"/><circle cx="98" cy="12" r="2.8"/><circle cx="96" cy="76" r="2.8"/></svg>';
  const THEME_ENERGY_CIRCUIT_SVG = '<svg viewBox="0 0 130 78" fill="none" stroke="rgba(21,95,184,0.15)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 20 H42 L56 34 H92 L106 20 H122"/><path d="M18 46 H50 L62 58 H114"/><path d="M72 34 V14 H102"/><circle cx="6" cy="20" r="2.6"/><circle cx="122" cy="20" r="2.6"/><circle cx="18" cy="46" r="2.6"/><circle cx="114" cy="58" r="2.6"/><circle cx="102" cy="14" r="2.6"/></svg>';

  const themeForCategory = catName => (/production/i.test(String(catName || '')) ? 'production' : 'energy');

  function applyPageTheme(html, themeKey, slotNum) {
    const slot = Math.max(1, Math.min(8, Number(slotNum) || 1));
    const gears = themeKey === 'production' && (slot === 4 || slot === 7)
      ? `<span class="pg-gears">${THEME_GEARS_SVG}</span>`
      : '';
    const energyDoodle = themeKey === 'energy' && slot >= 2
      ? `<span class="e-doodle">${(slot === 4 || slot === 7) ? THEME_ENERGY_WAVE_SVG : THEME_ENERGY_CIRCUIT_SVG}</span>`
      : '';
    const bgMarkup = themeKey === 'production'
      ? `<div class="pg-bg" aria-hidden="true"><span class="p-si"></span><span class="p-sn"></span><span class="p-so"></span><span class="p-sd"></span>${gears}</div>`
      : `<div class="pg-bg" aria-hidden="true"><span class="e-sa"></span><span class="e-sb"></span><span class="e-wa"></span><span class="e-wb"></span>${energyDoodle}</div>`;
    return String(html || '').replace(/^<(div|article)\s+class="([^"]*)"([^>]*)>/i, (_, tag, cls, rest) =>
      `<${tag} class="${cls} theme-${themeKey} bg-slot-${slot}"${rest}>${bgMarkup}`
    );
  }

  const INDUS_MAPS_URL = 'https://www.google.com/maps/place/Indus+Electronics+India+(P)+Ltd/@11.0163529,76.9888902,7410m/data=!3m1!1e3!4m6!3m5!1s0x3ba857c0bcdf6d11:0xcb256ee067718c12!8m2!3d11.0399077!4d77.0379475!16s%2Fg%2F1tlmls2j?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D';
  const INDUS_MAPS_EMBED = 'https://maps.google.com/maps?q=11.0399077,77.0379475&hl=en&z=16&output=embed';

  function buildContactBackPageHtml(note = 'Reach out for product specifications, bulk orders & industrial automation enquiries.') {
    return `<div class="page-content contact-back-page">
      <div class="cb-head">
        <div class="eyebrow">Get In Touch</div>
        <h2>Contact Us</h2>
        <p class="cb-note">${esc(note)}</p>
      </div>
      <div class="cb-grid">
        <div class="cb-row cb-row-full">
          <span class="cb-kicker">Factory &amp; Office</span>
          <strong>${esc(INDUS_OFFICIAL.company)}</strong>
          <span>${esc(INDUS_OFFICIAL.address)}</span>
        </div>
        <div class="cb-row">
          <span class="cb-kicker">Email Enquiries</span>
          <span class="cb-stack"><a href="mailto:info@induselect.com">info@induselect.com</a><a href="mailto:sales@induselect.com">sales@induselect.com</a></span>
        </div>
        <div class="cb-row">
          <span class="cb-kicker">Telephone</span>
          <span class="cb-stack"><span>+91-422-2628351, 2626020</span><span>+91-9488 594053</span></span>
        </div>
        <div class="cb-row cb-row-full cb-web-row">
          <span class="cb-kicker">Web Portal</span>
          <a href="${esc(INDUS_OFFICIAL.website)}" target="_blank" rel="noopener">induselect.com ↗</a>
        </div>
      </div>
      <div class="cb-map-wrap" onmousedown="event.stopPropagation()" ontouchstart="event.stopPropagation()">
        <div class="cb-map-bar">
          <span>COIMBATORE PLANT · 11.0399° N, 77.0379° E</span>
          <a href="${esc(INDUS_MAPS_URL)}" target="_blank" rel="noopener">Open in Google Maps ↗</a>
        </div>
        <div class="cb-map-stage">
          <iframe class="cb-map-frame" title="Indus Electronics India (P) Ltd. — Google Map Location" src="${esc(INDUS_MAPS_EMBED)}" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
        </div>
      </div>
      <footer class="cb-foot"><span>${esc(INDUS_OFFICIAL.company)}</span><span>Coimbatore · India</span></footer>
    </div>`;
  }

  function extractProductHighlights(product, limit = 3) {
    const parsed = new DOMParser().parseFromString(`<main>${product.description || ''}</main>`, 'text/html');
    const items = Array.from(parsed.querySelectorAll('li'))
      .map(li => stripTags(li.textContent))
      .filter(Boolean)
      .map(txt => {
        if (txt.length <= 76) return txt;
        const cut = txt.slice(0, 76);
        const space = cut.lastIndexOf(' ');
        return `${space > 36 ? cut.slice(0, space) : cut}…`;
      });
    if (items.length) return items.slice(0, limit);
    const catMeta = INDUS_OFFICIAL.categories[product.categories?.[0]?.name || ''];
    return (catMeta?.solutions || ['Industrial electrical measurement & monitoring solution.']).slice(0, limit);
  }

  const COVER_HERO_FIT = {
    'production-monitoring-software-millsoft/Animation-.png': [1.36, 0, 0.1],
    'energy-production-monitor/1.EPM1_1.webp': [1.55, -1.0, 1.3],
    'spinpro-e9n-speed-controller/5_induselect.png': [1.48, -1.0, 0.8],
    'ring-disc-variator-drive-for-spinning-machine/1.DCMC_-scaled.jpg': [0.88, 0, 0],
    'texpro-5a-production-counters/TEXPRO-6A_1.webp': [1.27, -0.1, -1.6],
    'electronic-ribbon-breaker-for-cone-winding-machine/gal-2.jpg': [1.08, -1.8, -0.1],
    'ivj-1-production-counter/IVJ-2L-1.webp': [1.17, -0.5, 0],
    'a100-v1-universal-counter/3_induselect.png': [1.63, 0.3, -1.1],
    'multi-function-power-meterpem-02/PEM-02-MODEL-POWER-METER.jpg': [0.91, 0, -0.6],
    'multi-function-power-meterpem-01b/2_induselect.png': [1.26, 0.2, 2.2],
    'enervista-online-power-monitoring/en.webp': [0.98, 0, -2.0],
    'ammeter/ammeter1.jpg': [1.02, -1.2, -0.7],
    'volt-meter/voltmeter.jpg': [1.14, 1.5, -1.2],
    'power-analyzer/power.webp': [1.05, -0.5, -1.0],
    'maximum-demand-controller-h6a/6_induselect.png': [1.26, 0, 1.0],
    'intelligent-power-factor-controller/gal-12.jpg': [1.12, -0.6, -2.4]
  };

  function parseCoverIdentity(product) {
    const raw = stripTags(product.name).replace(/\s+/g, ' ').trim();
    const desc = stripTags(product.description || '').replace(/\s+/g, ' ').trim();

    let title = raw;
    let modelLabel = 'MODEL';
    let modelCode = product.sku ? String(product.sku).trim() : '';

    const parenMatch = raw.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
    const prefixDashMatch = raw.match(/^([A-Za-z0-9]+-[A-Za-z0-9]+)\s+(Speed Controller|production counter)$/i);
    const a100Match = raw.match(/^(A100\s+V1A)\s*-\s*(.+)$/i);
    const mdcMatch = raw.match(/^Maximum Demand Controller-\s*([A-Za-z0-9]+)$/i);

    if (a100Match) {
      modelCode = 'A100-V1A';
      title = a100Match[2].trim();
    } else if (mdcMatch) {
      modelCode = `MDC-${mdcMatch[1].toUpperCase()}`;
      title = 'Maximum Demand Controller';
    } else if (prefixDashMatch) {
      modelCode = prefixDashMatch[1];
      title = prefixDashMatch[2].replace(/\b\w/g, c => c.toUpperCase());
    } else if (parenMatch) {
      const inner = parenMatch[2].trim();
      title = parenMatch[1].trim();
      if (/millsoft/i.test(inner)) {
        modelLabel = 'EDITION';
        modelCode = inner;
      } else {
        modelCode = inner;
      }
    } else if (/energy production monitor/i.test(raw)) {
      const m = desc.match(/Model\s*:\s*([A-Za-z0-9-]+)/i);
      modelCode = m ? m[1] : 'EPM-01';
    } else if (/enervista/i.test(raw)) {
      const m = desc.match(/Version\s*:\s*(Enervista\s+[0-9.]+)/i);
      modelLabel = 'VERSION';
      modelCode = m ? m[1] : 'Enervista';
    } else if (/ammeter/i.test(raw)) {
      modelLabel = 'MODELS';
      modelCode = 'Ammeter-31 / 33';
    } else if (/voltmeter/i.test(raw)) {
      modelLabel = 'MODELS';
      modelCode = 'Voltmeter-31 / VM33';
    } else if (/power analyzer/i.test(raw)) {
      modelCode = 'EA 11';
    } else if (/electronic ribbon breaker/i.test(raw)) {
      title = 'Electronic Ribbon Breaker';
      modelLabel = 'MODELS';
      modelCode = 'RB-1 · RB-2 · RB-5';
    } else if (/dc motor controller/i.test(raw)) {
      modelLabel = 'CAPACITY';
      modelCode = '0.5 – 10 HP';
    } else if (/intelligent power factor controller/i.test(raw)) {
      modelLabel = 'OUTPUTS';
      modelCode = '16 Relay Contacts';
    }

    return {
      title,
      modelLabel,
      modelCode: modelCode || 'INDUS SERIES'
    };
  }

  function formatInteriorFooter(html, pageNum, totalPages, fallbackUrl = INDUS_OFFICIAL.website) {
    if (pageNum <= 1 || pageNum >= totalPages) return html;
    return String(html || '').replace(/<footer\s+class="product-footer[^"]*"[^>]*>([\s\S]*?)<\/footer>/i, (_, inner) => {
      const linkMatch = inner.match(/<a\b[^>]*>[\s\S]*?<\/a>|<button\b[^>]*class="mtoc-jump-foot"[^>]*>[\s\S]*?<\/button>/i);
      const pill = `<span class="pg-num-pill" aria-label="Page ${pageNum}">${pageNum}</span>`;
      if (pageNum % 2 === 0) {
        return `<footer class="product-footer p23-footer"><span>${esc(INDUS_OFFICIAL.company)}</span>${pill}</footer>`;
      }
      const leftSlot = linkMatch ? linkMatch[0] : `<a href="${esc(fallbackUrl)}" target="_blank" rel="noopener">Product page ↗</a>`;
      return `<footer class="product-footer p23-footer">${leftSlot}${pill}</footer>`;
    });
  }

  const MASTER_COVER_DOODLE_SVG = `<svg viewBox="0 0 496 420" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <g stroke="rgba(21,95,184,0.16)" stroke-width="1.45">
      <path d="M268 34 H368 L392 54 H468"/>
      <path d="M322 34 V14 H432"/>
      <circle cx="268" cy="34" r="3"/>
      <circle cx="468" cy="54" r="3"/>
      <circle cx="432" cy="14" r="3"/>
      <path d="M24 58 H66 L80 38 L94 74 L108 44 L120 58 H162"/>
      <path d="M24 78 H110" stroke-dasharray="3 4" stroke="rgba(21,95,184,0.12)"/>
      <circle cx="24" cy="58" r="2.6"/>
      <circle cx="162" cy="58" r="2.6"/>
    </g>
    <g stroke="rgba(232,108,14,0.17)" stroke-width="1.4">
      <circle cx="432" cy="344" r="24"/>
      <circle cx="432" cy="344" r="10"/>
      <path d="M432 313v7M432 368v7M401 344h7M456 344h7M410 322l5 5M449 361l5 5M454 322l-5 5M415 361l-5 5"/>
      <circle cx="386" cy="370" r="14" stroke="rgba(12,47,85,0.14)"/>
      <circle cx="386" cy="370" r="5" stroke="rgba(12,47,85,0.14)"/>
      <path d="M386 351v5M386 384v5M367 370h5M400 370h5" stroke="rgba(12,47,85,0.14)"/>
    </g>
    <g stroke="rgba(12,47,85,0.14)" stroke-width="1.35">
      <path d="M26 368 H114 L130 352 H188"/>
      <circle cx="26" cy="368" r="2.6"/>
      <circle cx="188" cy="352" r="2.6"/>
      <path d="M248 76 V374" stroke-dasharray="2 6" stroke="rgba(12,47,85,0.1)"/>
    </g>
  </svg>`;

  function buildMasterCoverHtml(orderedGroups, groupedProducts, { startsBySlug = null, divStarts = null, interactive = true } = {}) {
    const colsHtml = orderedGroups.slice(0, 2).map((group, gIdx) => {
      const th = themeForCategory(group.catKey);
      const isProd = th === 'production';
      const meta = INDUS_OFFICIAL.categories[group.catKey] || { title: group.title };
      const introPage = divStarts?.get(group.catKey) || '';
      const heroProd = (isProd
        ? group.items.find(p => /energy-production-monitor/i.test(p.slug || ''))
        : group.items.find(p => /pem-02/i.test(p.slug || ''))) || group.items[0];
      const imgFile = heroProd?.localImages?.[0]?.file || '';
      const inner = `
        <div class="mc10-imgstage">${imgFile ? `<img class="mc10-hw ${isProd ? 'is-production' : 'is-energy'}" src="${imagePath(imgFile)}" alt="${esc(meta.title || group.title)}">` : ''}</div>
        <div class="mc10-footrule"><h2>${esc(meta.title || group.title)}</h2></div>`;
      const cls = `mc10-col ${isProd ? 'is-production' : 'is-energy'}`;
      if (interactive && introPage) {
        return `<button type="button" class="${cls}" data-jump-page="${introPage}">${inner}</button>`;
      }
      return `<div class="${cls}">${inner}</div>`;
    }).join('');

    return `<div class="page-content cover-page product-cover-page master-cover-page">
      <header class="mc10-wedge">
        <img class="pc-logo mc10-logo" src="../assets/induselect-logo-white.png" alt="${esc(INDUS_OFFICIAL.company)}">
        <h1 class="mc10-title">Complete Product <br>Catalogue</h1>
      </header>
      <div class="mc10-body">
        <div class="mc10-bg-doodle" aria-hidden="true">${MASTER_COVER_DOODLE_SVG}</div>
        <div class="mc10-cols">${colsHtml}</div>
        <footer class="cover-bottom"><span>${esc(INDUS_OFFICIAL.company)}</span><span>induselect.com</span></footer>
      </div>
    </div>`;
  }

  const SVG_ZOOM_BADGE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>';

  function buildProductCoreEntries(product, productIndex, divisionTitle, catUrl, fallbackSummary, { includeGallery = true, interactiveCoverZoom = false } = {}) {
    const cleanName = stripTags(product.name);
    const detailPages = buildProductFeaturesAndSpecs(product, divisionTitle);
    const entries = [
      { html: buildProductCoverHtml(product, productIndex, { interactiveZoom: interactiveCoverZoom }), slot: 1, tocTitle: cleanName }
    ];
    if (includeGallery) {
      entries.push({ html: buildProductOverviewLeftHtml(product, divisionTitle), slot: 2, tocTitle: 'Product Gallery' });
    }
    entries.push({
      html: buildProductOverviewRightHtml(product, catUrl, fallbackSummary, divisionTitle, { interactiveZoom: interactiveCoverZoom }),
      slot: 3,
      tocTitle: includeGallery ? 'Gallery & Product Overview' : 'Product Overview'
    });
    detailPages.forEach((item, dIdx) => {
      entries.push({ html: item.html, slot: Math.min(7, 4 + dIdx), tocTitle: item.tocTitle });
    });
    return { entries, cleanName };
  }

  function buildMasterCatalogueData(data) {
    const orderedGroups = INDUS_OFFICIAL.categoryOrder.map(catKey => ({
      catKey,
      title: INDUS_OFFICIAL.categories[catKey]?.title || catKey,
      items: data.filter(p => (p.categories?.[0]?.name || '') === catKey)
    })).filter(g => g.items.length);

    const groupedProducts = orderedGroups.flatMap(g => g.items);

    const builtPages = [
      '<!--MASTER_COVER_SLOT-->',
      applyPageTheme(buildAboutPageHtml('About Indus Electronics'), 'energy', 7),
      applyPageTheme(buildQualityPageHtml('Quality Policy'), 'energy', 7),
      '<!--TOC_SLOT-->'
    ];
    const tocEntries = [
      { title: 'Complete Catalogue Cover', page: 1 },
      { title: 'About Indus Electronics', page: 2 },
      { title: 'Quality Policy', page: 3 },
      { title: 'Table of Contents', page: 4 }
    ];

    const starts = [];
    const countsArr = [];
    const startsBySlug = new Map();
    const divStarts = new Map();
    const divMetaList = [];
    const pageThemeSlots = [];
    let runningProdIndex = 0;

    orderedGroups.forEach((group, gIdx) => {
      const th = themeForCategory(group.catKey);
      const introIndex = builtPages.length;
      const introPageNum = introIndex + 1;
      divStarts.set(group.catKey, introPageNum);
      builtPages.push('<!--CAT_INTRO_SLOT-->');
      tocEntries.push({ title: `${group.title} (Introduction)`, page: introPageNum, isGroup: true });

      const catMeta = INDUS_OFFICIAL.categories[group.catKey] || Object.values(INDUS_OFFICIAL.categories)[0];
      const catUrl = catMeta?.url || INDUS_OFFICIAL.website;
      const fallbackSummary = th === 'production'
        ? 'Industrial production monitoring solution from Indus Electronics India (P) Ltd.'
        : 'Industrial energy monitoring and electrical measurement solution from Indus Electronics India (P) Ltd.';

      const groupProductRows = [];
      group.items.forEach(product => {
        const idx = runningProdIndex++;
        const pStart = builtPages.length + 1;
        starts[idx] = pStart;
        startsBySlug.set(product.slug || String(product.id), pStart);

        const { entries, cleanName } = buildProductCoreEntries(product, idx, group.title, catUrl, fallbackSummary, {
          includeGallery: false,
          interactiveCoverZoom: true
        });
        const ident = parseCoverIdentity(product);
        groupProductRows.push({
          name: ident.title || cleanName,
          model: ident.modelCode || '',
          page: pStart
        });
        tocEntries.push({ title: `${String(idx + 1).padStart(2, '0')}. ${cleanName}`, page: pStart });

        countsArr[idx] = entries.length;
        const pageUrl = product.permalink || catUrl;
        entries.forEach(entry => {
          pageThemeSlots[builtPages.length] = { th, slot: entry.slot, url: pageUrl };
          builtPages.push(entry.html);
        });
      });

      const endPageNum = builtPages.length;
      divMetaList.push({ introIndex, introPageNum, endPageNum, divNum: gIdx + 1, group, groupProductRows });
    });

    divMetaList.forEach(m => {
      const th = themeForCategory(m.group.catKey);
      builtPages[m.introIndex] = applyPageTheme(
        buildCategoryIntroPageHtml(m.group.catKey, m.group.items, m.divNum, startsBySlug),
        th,
        4
      );
      pageThemeSlots[m.introIndex] = { th, slot: 4, url: INDUS_OFFICIAL.categories[m.group.catKey]?.url || INDUS_OFFICIAL.website };
    });

    if (builtPages.length % 2 === 0) {
      const tailGroup = orderedGroups[orderedGroups.length - 1];
      const ovProd = tailGroup?.items?.[0] || groupedProducts[0];
      if (ovProd) {
        const rangePageNum = builtPages.length + 1;
        const ovTheme = themeForCategory(tailGroup?.catKey || ovProd.categories?.[0]?.name || '');
        const ovIdx = builtPages.length;
        builtPages.push(applyPageTheme(buildCategoryOverviewPageHtml(ovProd, groupedProducts), ovTheme, 7));
        pageThemeSlots[ovIdx] = { th: ovTheme, slot: 7, url: INDUS_OFFICIAL.categories[tailGroup?.catKey]?.url || INDUS_OFFICIAL.website };
        tocEntries.push({ title: 'Solutions & Product Range', page: rangePageNum });
      }
    }

    const contactPageNum = builtPages.length + 1;
    builtPages.push(applyPageTheme(buildContactBackPageHtml('Connect with our engineering and sales team for complete plant instrumentation packages.'), 'production', 8));
    tocEntries.push({ title: 'Contact Us', page: contactPageNum });

    builtPages[0] = applyPageTheme(
      buildMasterCoverHtml(orderedGroups, groupedProducts, { startsBySlug, divStarts, interactive: true }),
      'energy',
      1
    );
    builtPages[3] = applyPageTheme(`<div class="page-content master-toc-page">
      <header class="product-heading"><h2>Table of Contents</h2><div class="detail-kicker">Click any section or instrument to jump directly to its page</div></header>
      <div class="mtoc-cols">
        ${divMetaList.map(m => {
          const isProd = themeForCategory(m.group.catKey) === 'production';
          const rangeLabel = `Pages ${String(m.introPageNum).padStart(2, '0')}–${String(m.endPageNum).padStart(2, '0')}`;
          return `<section class="mtoc-div ${isProd ? 'is-production' : 'is-energy'}">
          <button type="button" class="mtoc-div-head" data-jump-page="${m.introPageNum}">
            <span><strong>0${m.divNum} · ${esc(m.group.title)}</strong><small>Division Intro · ${esc(rangeLabel)}</small></span>
            <b>P.${String(m.introPageNum).padStart(2, '0')}</b>
          </button>
          <div class="mtoc-list">
            ${m.groupProductRows.map(r => `<button type="button" class="mtoc-row" data-jump-page="${r.page}"><span class="mtoc-row-meta"><strong>${esc(r.name)}</strong>${r.model ? `<small>${esc(r.model)}</small>` : ''}</span><b>P.${String(r.page).padStart(2, '0')}</b></button>`).join('')}
          </div>
        </section>`;
        }).join('')}
      </div>
      <div class="mtoc-quick-bar">
        <button type="button" class="mtoc-qpill" data-jump-page="2">About Us · P.02</button>
        <button type="button" class="mtoc-qpill" data-jump-page="3">Quality Policy · P.03</button>
        <button type="button" class="mtoc-qpill is-end" data-jump-page="${contactPageNum}">Contact Us · P.${String(contactPageNum).padStart(2, '0')} →</button>
      </div>
      <footer class="product-footer"><span>${esc(INDUS_OFFICIAL.company)}</span><span>${groupedProducts.length} Products · ${builtPages.length} Pages</span></footer>
    </div>`, 'energy', 3);

    pageThemeSlots.forEach((cfg, pageIdx) => {
      if (cfg && builtPages[pageIdx] && pageIdx >= 4 && pageIdx < builtPages.length - 1) {
        builtPages[pageIdx] = applyPageTheme(builtPages[pageIdx], cfg.th, cfg.slot);
      }
    });

    const formattedMasterPages = builtPages.map((pgHtml, idx) =>
      formatInteriorFooter(pgHtml, idx + 1, builtPages.length, pageThemeSlots[idx]?.url || INDUS_OFFICIAL.website)
    );

    return { pages: formattedMasterPages, productStarts: starts, productCounts: countsArr, scopedProducts: groupedProducts, tocEntries, title: 'Complete Product Catalogue' };
  }

  const PROD_LIVE_OVERVIEW = {
    'production-monitoring-software-millsoft': {
      summary: 'Millsoft is a real time Production Monitoring system. It Collects all data from remote unit Spinpro E9-N makes the data analysis simple and easy to read. Here Production is Prioritized but incase of energy monitoring you can see the energy details also. Graphical display provided.',
      modelNotes: 'Edition: Millsoft · Collects remote Spinpro E9-N data with shift, stoppage & count-wise reports'
    },
    'energy-production-monitor': {
      summary: 'Energy Production Monitor is used to monitor the energy and production of the machine. Energy Measurement helps to optimize the production with energy consumption.',
      modelNotes: 'Model: EPM-01 · Aux Supply: 85V – 300V · Input Voltage: 520V (max) Line to Line'
    },
    'spinpro-e9n-speed-controller': {
      summary: 'The Spinpro-E9N is a Speed Programmer and Controller with energy monitor for spinning machines. The Speed Change over is done based on the length of the yarn produced, helping improve production and reduce end breakages.',
      modelNotes: 'Model: Spinpro-E9N · Up to 10 Speed Patterns (25 steps) · RS485 Centralized Control'
    },
    'ring-disc-variator-drive-for-spinning-machine': {
      summary: 'D.C Motor Controllers are used to control the speed of various DC motors according to the needs with armature and field output voltage control and potentiometer speed adjustment.',
      modelNotes: 'Drive Capacity: 0.5 – 10 HP · Input: 230V AC · Output: 0–180V DC (Semi-Automatic)'
    },
    'texpro-5a-production-counters': {
      summary: 'The Texpro – 6A counter is designed and developed for all type of Textile machines. The counter displays Production length, spindle speed, production rate, hanks, TPI, TPM and Doff.',
      modelNotes: 'Model: Texpro-6A · Preset & Final Set Facility · All Textile Machine Types'
    },
    'electronic-ribbon-breaker-for-cone-winding-machine': {
      summary: 'Ribbon breakers are used in cone winding machines to switch ON / OFF the motor to avoid ribbon formation in cones.',
      modelNotes: 'Models: RB-1 (Single Phasing Preventer) · RB-2 (2×5 HP Dual Motor) · RB-5 (3 HP Blower)'
    },
    'ivj-1-production-counter': {
      summary: 'IVJ-2 Counter which can be used with single deck (two sensor input type) and double deck (four sensors input type).',
      modelNotes: 'Model: IVJ-2 · Single Deck (2 Sensor Inputs) & Double Deck (4 Sensor Inputs)'
    },
    'a100-v1-universal-counter': {
      summary: 'A100-V1A Universal Counter is Five digit up / down counter suitable for all type of textile machines.',
      modelNotes: 'Model: A100-V1A · Five Digit Up / Down Counter with Preset & Programmable Parameters'
    }
  };

  function buildProductOverviewLeftHtml(product, divisionTitle) {
    const cleanName = stripTags(product.name);
    const images = product.localImages || [];
    const main = images[0];
    const hdPath = `../assets/zoom-hd/${esc(product.slug)}.webp`;

    return `<div class="page-content p2-image-only-page">
      <header class="product-heading">
        <div class="eyebrow">${esc(divisionTitle)}</div>
        <h2>Product Gallery</h2>
      </header>
      <div class="p2-zoom-card" tabindex="0" aria-label="${esc(cleanName)} interactive zoom gallery">
        <div class="p2-zoom-stage">
          ${main ? `<img class="p2-main-img" src="${hdPath}" onerror="this.onerror=null;this.src='${imagePath(main.file)}'" alt="${esc(main.alt || cleanName)}">` : '<span>Product image unavailable</span>'}
        </div>
        <div class="p2-zoom-badge" aria-live="polite">
          <span class="p2-zb-icon" aria-hidden="true">${SVG_ZOOM_BADGE}</span>
          <span class="p2-zb-label">Hover to zoom · Scroll to adjust</span>
        </div>
      </div>
      <footer class="product-footer p23-footer"><span>${esc(INDUS_OFFICIAL.company)}</span><span class="pg-num-pill" aria-label="Page 2">2</span></footer>
    </div>`;
  }

  function buildProductOverviewRightHtml(product, catUrl, fallbackSummary, divisionTitle = '', { interactiveZoom = false } = {}) {
    const cleanName = stripTags(product.name);
    const ident = parseCoverIdentity(product);
    const divLabel = divisionTitle || (product.categories?.[0]?.name || 'Industrial Instrument').replace(/\bsystems\b/ig, 'Systems');
    const images = product.localImages || [];
    const sideImgs = images.length >= 3 ? images.slice(1, 3) : images.length >= 2 ? [images[1]] : images.slice(0, 1);
    const live = PROD_LIVE_OVERVIEW[product.slug] || {};
    const summaryText = live.summary || stripTags(product.short_description) || fallbackSummary;

    return `<div class="page-content p3-overview-page">
      <div class="p3-side-grid ${sideImgs.length === 1 ? 'is-single' : ''}">
        ${sideImgs.map((img, idx) => {
          const imgTag = `<img src="${imagePath(img.file)}" alt="${esc(img.alt || `${cleanName} view ${idx + 2}`)}">`;
          return interactiveZoom
            ? `<div class="p3-side-card p2-zoom-card p3-zoom-card" tabindex="0" aria-label="${esc(cleanName)} gallery view ${idx + 2} interactive zoom"><div class="p2-zoom-stage">${imgTag}</div></div>`
            : `<div class="p3-side-card">${imgTag}</div>`;
        }).join('')}
      </div>
      <div class="p3-desc-block">
        <h3 class="p3-prod-title">${esc(cleanName)}</h3>
        <p class="p3-prod-desc">${esc(summaryText)}</p>
        <div class="p5-meta-strip p3-meta-strip">
          <div><small>${esc(ident.modelLabel)}</small><strong>${esc(ident.modelCode)}</strong></div>
          <div><small>DIVISION</small><strong>${esc(divLabel)}</strong></div>
        </div>
      </div>
      <footer class="product-footer p23-footer"><a href="${esc(product.permalink || catUrl)}" target="_blank" rel="noopener">Product page ↗</a><span class="pg-num-pill" aria-label="Page 3">3</span></footer>
    </div>`;
  }

  function buildProductFeaturesAndSpecs(product, divisionTitle) {
    const parsed = new DOMParser().parseFromString(`<main>${product.description || ''}</main>`, 'text/html');
    const children = Array.from(parsed.querySelector('main')?.children || []);
    const ident = parseCoverIdentity(product);
    const featureEls = [];
    const specNodes = [];
    let inSpecs = false;

    for (const el of children) {
      const txt = stripTags(el.textContent).replace(/\u00a0/g, ' ').trim();
      if (!txt && !el.querySelector('table')) continue;
      el.innerHTML = el.innerHTML.replace(/^(?:&nbsp;|\u00a0|\s)+/i, '');
      el.querySelectorAll('strong, b').forEach(b => { b.innerHTML = b.innerHTML.replace(/^(?:&nbsp;|\u00a0|\s)+/i, ''); });
      if (!inSpecs && (/^Technical\s+Specifications?/i.test(txt) || el.tagName === 'TABLE' || el.querySelector('table'))) {
        inSpecs = true;
      }
      if (inSpecs) {
        if (!/^Technical\s+Specifications?:?$/i.test(txt)) specNodes.push(el.outerHTML);
      } else {
        featureEls.push(el);
      }
    }

    let featuresHtml = featureEls.map(el => el.outerHTML).join('');
    let specsHtml = specNodes.join('');

    if (product.slug === 'ring-disc-variator-drive-for-spinning-machine') {
      featuresHtml = `<p>D.C Motor Controllers are used to control the speed of various DC motors according to the needs.</p>
        <p><strong>Features:</strong></p>
        <ul>
          <li>Controls Speed and Torque</li>
          <li>Armature and Field output voltage control</li>
          <li>Speed control through Potentiometer Adjustment</li>
          <li>Acceleration &amp; Deceleration Time: 1–15 seconds</li>
          <li>Drive Capacity: 0.5 – 10 HP</li>
        </ul>`;
      specsHtml = `<table>
        <thead><tr><th>Parameter</th><th>DC Motor Controller</th></tr></thead>
        <tbody>
          <tr><td>Drive Capacity</td><td>0.5 – 10 HP</td></tr>
          <tr><td>Input Supply</td><td>230 V AC</td></tr>
          <tr><td>Output Voltage</td><td>0 to 180 V DC</td></tr>
          <tr><td>Control Type</td><td>Semi-Automatic (Potentiometer)</td></tr>
          <tr><td>Voltage Control</td><td>Armature and Field output voltage control</td></tr>
          <tr><td>Ramp Time</td><td>Acceleration &amp; Deceleration (1–15 seconds)</td></tr>
        </tbody>
      </table>`;
    }

    if (!featuresHtml) featuresHtml = '<p>Salient features are available on the official product page.</p>';
    if (!specsHtml) specsHtml = '<p>Technical specifications are available on the official product page.</p>';

    const featProbe = document.createElement('div');
    featProbe.innerHTML = featuresHtml;
    const probeChildren = Array.from(featProbe.children);
    const liCount = featProbe.querySelectorAll('li').length;
    const featChars = stripTags(featProbe.textContent || '').replace(/\s+/g, ' ').trim().length;
    const shouldSplitFeatures = featChars > 820 || liCount >= 14;

    const specProbe = document.createElement('div');
    specProbe.innerHTML = specsHtml;
    const tableRows = specProbe.querySelectorAll('tr').length;

    const featureChunks = [];
    if (shouldSplitFeatures && probeChildren.length) {
      /* Estimate visual line weight and global bullet count for balanced 50/50 vertical split */
      const lineWeightOf = node => {
        const t = stripTags(node.textContent || '').replace(/\s+/g, ' ').trim();
        if (!t) return 0;
        if (node.tagName === 'UL' || node.tagName === 'OL') {
          return Array.from(node.children).reduce((s, li) => {
            const lt = stripTags(li.textContent || '').replace(/\s+/g, ' ').trim().length;
            return s + Math.ceil(lt / 48) + 0.65;
          }, 0.8);
        }
        return Math.ceil(t.length / 52) + 0.85;
      };
      const totalWeight = probeChildren.reduce((s, n) => s + lineWeightOf(n), 0);
      const totalLis = featProbe.querySelectorAll('li').length;
      const minGlobalLis = Math.min(6, Math.max(3, Math.ceil(totalLis * 0.45)));
      const targetWeight = totalWeight * 0.52;
      const p1Parts = [];
      const p2Parts = [];
      let runningWeight = 0;
      let runningLis = 0;
      let switched = false;

      for (let i = 0; i < probeChildren.length; i++) {
        const node = probeChildren[i];
        const nodeTxt = stripTags(node.textContent || '').replace(/\s+/g, ' ').trim();
        const nodeW = lineWeightOf(node);
        if (switched) {
          p2Parts.push(node.outerHTML);
          continue;
        }
        if ((node.tagName === 'UL' || node.tagName === 'OL') && runningWeight + nodeW > targetWeight + 1.5) {
          const items = Array.from(node.children);
          const listTag = node.tagName.toLowerCase();
          const leftItems = [];
          const rightItems = [];
          for (const li of items) {
            const lt = stripTags(li.textContent || '').replace(/\s+/g, ' ').trim().length;
            const liW = Math.ceil(lt / 48) + 0.65;
            if (!rightItems.length && (runningLis < minGlobalLis || runningWeight + liW * 0.5 <= targetWeight)) {
              leftItems.push(li.outerHTML);
              runningWeight += liW;
              runningLis += 1;
            } else {
              rightItems.push(li.outerHTML);
            }
          }
          if (leftItems.length) p1Parts.push(`<${listTag}>${leftItems.join('')}</${listTag}>`);
          if (rightItems.length) {
            p2Parts.push(`<${listTag} class="p4-cont-list">${rightItems.join('')}</${listTag}>`);
            switched = true;
          }
          continue;
        }
        const isShortLabel = node.tagName !== 'UL' && node.tagName !== 'OL' && nodeTxt.length <= 45
          && (/:\s*$/.test(nodeTxt) || /^(Salient\s+Features|Features|Reports|Specifications)$/i.test(nodeTxt));
        const nextNodeW = i + 1 < probeChildren.length ? lineWeightOf(probeChildren[i + 1]) : 0;
        if (isShortLabel && p1Parts.length > 0 && runningWeight >= targetWeight * 0.85 && (runningWeight + nextNodeW * 0.55 > targetWeight)) {
          p2Parts.push(node.outerHTML);
          switched = true;
          continue;
        }
        if (!isShortLabel && p1Parts.length > 0 && runningWeight >= targetWeight * 0.85) {
          p2Parts.push(node.outerHTML);
          switched = true;
        } else {
          p1Parts.push(node.outerHTML);
          runningWeight += nodeW;
          if (node.tagName === 'UL' || node.tagName === 'OL') runningLis += node.children.length;
        }
      }

      if (p1Parts.length && p2Parts.length) {
        featureChunks.push({ title: 'Salient Features &amp; Overview', tocTitle: 'Salient Features', html: p1Parts.join('') });
        featureChunks.push({ title: 'Salient Features &amp; Overview <span class="h2-cont">(Cont.)</span>', tocTitle: 'Salient Features (Cont.)', html: p2Parts.join('') });
      }
    }
    if (!featureChunks.length) {
      featureChunks.push({ title: 'Salient Features &amp; Overview', tocTitle: 'Salient Features', html: featuresHtml });
    }

    const resultPages = featureChunks.map((chunk, cIdx) => {
      const cProbe = document.createElement('div');
      cProbe.innerHTML = chunk.html;
      const cLiCount = cProbe.querySelectorAll('li').length;
      const isCarded = chunk.html && cIdx === 0 && featureChunks.length === 1 && cLiCount > 0 && cLiCount <= 7 && !/Basic\s+Ribbon\s+Breaker/i.test(chunk.html);
      return {
        tocTitle: chunk.tocTitle,
        html: `<div class="page-content p4-features-page${cIdx > 0 ? ' is-cont' : ''}${isCarded ? ' is-carded' : ''}">
          <header class="product-heading">
            <h2>${chunk.title}</h2>
          </header>
          <div class="p45-body p4-body">${chunk.html}</div>
          <footer class="product-footer"><span>${esc(INDUS_OFFICIAL.company)}</span></footer>
        </div>`
      };
    });

    const p5Note = tableRows > 0 && tableRows <= 12
      ? `<div class="p5-meta-strip">
          <div><small>${esc(ident.modelLabel)}</small><strong>${esc(ident.modelCode)}</strong></div>
          <div><small>DIVISION</small><strong>${esc(divisionTitle)}</strong></div>
        </div>`
      : '';

    resultPages.push({
      tocTitle: 'Technical Specifications',
      html: `<div class="page-content p5-specs-page">
        <header class="product-heading">
          <h2>Technical Specifications</h2>
        </header>
        <div class="p45-body p5-body">${specsHtml}${p5Note}</div>
        <footer class="product-footer"><a href="${esc(product.permalink || INDUS_OFFICIAL.website)}" target="_blank" rel="noopener">Product page ↗</a></footer>
      </div>`
    });

    return resultPages;
  }

  function buildProductCoverHtml(product, productIndex, { interactiveZoom = false } = {}) {
    const cleanName = stripTags(product.name);
    const category = product.categories?.map(item => item.name).join(' · ') || 'Product Catalogue';
    const displayCategory = category.replace(/\bsystems\b/ig, 'Systems');
    const images = product.localImages || [];
    const heroImg = images[0];
    const pageTheme = themeForCategory(category);
    const ident = parseCoverIdentity(product);
    const fit = heroImg ? (COVER_HERO_FIT[heroImg.file] || [1, 0, 0]) : [1, 0, 0];
    const heroStyle = `style="--hero-s:${fit[0]};--hero-tx:${fit[1]}%;--hero-ty:${fit[2]}%"`;
    const isProd = pageTheme === 'production';
    const hdPath = `../assets/zoom-hd/${esc(product.slug)}.webp`;
    const heroImgHtml = heroImg
      ? `<img class="pc-hero-img${interactiveZoom ? ' p2-main-img main-image' : ''}" ${heroStyle} src="${interactiveZoom ? hdPath : imagePath(heroImg.file)}" ${interactiveZoom ? `onerror="this.onerror=null;this.src='${imagePath(heroImg.file)}'"` : ''} alt="${esc(cleanName)}">`
      : '';

    return `<div class="page-content cover-page product-cover-page">
      ${isProd ? '<div class="cad-grid" aria-hidden="true"></div>' : ''}
      <header class="pc-head">
        <img class="pc-logo" src="${isProd ? '../assets/induselect-logo-white.png' : '../assets/induselect-logo.png'}" alt="${esc(INDUS_OFFICIAL.company)}">
      </header>
      <div class="pc-top-title">
        <h1>${titleWithBreaks(ident.title)}</h1>
        <div class="pc-model-plate">
          <span class="pc-model-bar" aria-hidden="true"></span>
          <span class="pc-model-meta">
            <small>${esc(ident.modelLabel)}</small>
            <strong>${esc(ident.modelCode)}</strong>
          </span>
        </div>
      </div>
      <div class="pc-stage${interactiveZoom ? ' p2-zoom-card pc-cover-zoom' : ''}"${interactiveZoom ? ` tabindex="0" aria-label="${esc(cleanName)} interactive zoom gallery"` : ''}>
        ${interactiveZoom
          ? `<div class="p2-zoom-stage">${heroImgHtml}</div>
             <div class="p2-zoom-badge" aria-live="polite">
               <span class="p2-zb-icon" aria-hidden="true">${SVG_ZOOM_BADGE}</span>
               <span class="p2-zb-label">Hover to zoom · Scroll to adjust</span>
             </div>`
          : heroImgHtml}
      </div>
      <footer class="cover-bottom"><span>${esc(displayCategory)}</span><span>induselect.com</span></footer>
    </div>`;
  }

  function buildSingleProductCatalogueData(product, productIndex) {
    const cleanName = stripTags(product.name);
    const rawCat = product.categories?.[0]?.name || 'Product Catalogue';
    const category = product.categories?.map(item => item.name).join(' · ') || 'Product Catalogue';
    const displayCategory = category.replace(/\bsystems\b/ig, 'Systems');
    const chunks = paginateDetails(product);
    const pageTheme = themeForCategory(category);
    const cover = buildProductCoverHtml(product, productIndex);
    const catMeta = INDUS_OFFICIAL.categories[rawCat] || Object.values(INDUS_OFFICIAL.categories)[0];
    const catUrl = catMeta?.url || INDUS_OFFICIAL.website;
    const fallbackSummary = pageTheme === 'production'
      ? 'Industrial production monitoring solution from Indus Electronics India (P) Ltd.'
      : 'Industrial energy monitoring and electrical measurement solution from Indus Electronics India (P) Ltd.';

    const { entries } = buildProductCoreEntries(product, productIndex, displayCategory, catUrl, fallbackSummary);
    const builtPages = entries.map(e => e.html);
    const tocEntries = [
      { title: 'Cover Page', page: 1 },
      { title: 'Product Visual', page: 2 },
      { title: 'Gallery & Product Overview', page: 3 }
    ];
    entries.slice(3).forEach((item, i) => {
      tocEntries.push({ title: item.tocTitle, page: 4 + i });
    });

    const extras = [
      { title: 'About Us', build: () => buildAboutPageHtml('About Us') },
      { title: 'Quality Policy', build: () => buildQualityPageHtml('Quality Policy') },
      { title: `${displayCategory} Range`, build: () => buildCategoryOverviewPageHtml(product, allProducts) },
      { title: 'Product Quick Reference', build: () => buildQuickRefPageHtml(product) }
    ];

    /* Reach at least 7 pages before Contact Us, and keep total page count even (so 8th/final page is Contact Us) */
    for (const extra of extras) {
      if (builtPages.length >= 7 && builtPages.length % 2 === 1) break;
      const pNum = builtPages.length + 1;
      builtPages.push(extra.build());
      tocEntries.push({ title: extra.title, page: pNum });
    }
    if (builtPages.length % 2 === 0) {
      const pNum = builtPages.length + 1;
      builtPages.push(buildQuickRefPageHtml(product));
      tocEntries.push({ title: 'Product Quick Reference', page: pNum });
    }

    const contactPageNum = builtPages.length + 1;
    builtPages.push(buildContactBackPageHtml(`Contact Indus Electronics India (P) Ltd. for ${cleanName} pricing, technical support & bulk enquiries.`));
    tocEntries.push({ title: 'Contact Us', page: contactPageNum });

    const themedPages = builtPages.map((pgHtml, idx) => {
      const slot = idx === builtPages.length - 1 ? 8 : Math.min(7, idx + 1);
      const themed = applyPageTheme(pgHtml, pageTheme, slot);
      return formatInteriorFooter(themed, idx + 1, builtPages.length, product.permalink || INDUS_OFFICIAL.website);
    });

    return { pages: themedPages, productStarts: [4], productCounts: [chunks.length], scopedProducts: [product], tocEntries, title: cleanName };
  }

  function syncUrlState({ productParam = null, pageParam = null, replace = false } = {}) {
    const applyToWindow = targetWin => {
      try {
        const url = new URL(targetWin.location.href);
        if (productParam === 'clear') url.searchParams.delete('product');
        else if (typeof productParam === 'string') url.searchParams.set('product', productParam);

        if (pageParam === 'clear') url.searchParams.delete('page');
        else if (pageParam !== null && pageParam !== undefined) url.searchParams.set('page', String(pageParam));

        if (replace) targetWin.history.replaceState(null, '', url);
        else targetWin.history.pushState(null, '', url);
      } catch (_) {}
    };
    applyToWindow(window);
    if (window.parent && window.parent !== window) applyToWindow(window.parent);
  }

  function stopAutoPlay() {
    if (autoPlayTimer) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
    const btn = document.getElementById('ctrl-autoplay');
    if (btn) {
      btn.classList.remove('is-active');
      btn.innerHTML = `${SVG_PLAY}<span>Auto</span>`;
    }
  }

  function ensureFlipAudioPool() {
    if (flipAudioPool || typeof Audio !== 'function') return flipAudioPool;
    try {
      flipAudioPool = [0, 1].map(() => {
        const audio = new Audio(FLIP_SOUND_SRC);
        audio.preload = 'auto';
        audio.volume = 0.65;
        return audio;
      });
    } catch (_) {
      flipAudioPool = [];
    }
    return flipAudioPool;
  }

  function ensureBgAudio() {
    if (bgAudioEl || typeof Audio !== 'function') return bgAudioEl;
    try {
      bgAudioEl = new Audio(BG_MUSIC_SRC);
      bgAudioEl.preload = 'auto';
      bgAudioEl.loop = true;
      bgAudioEl.volume = 0.35;
    } catch (_) {
      bgAudioEl = null;
    }
    return bgAudioEl;
  }

  function stopAmbientMusic() {
    isMusicPlaying = false;
    try {
      if (bgAudioEl) {
        bgAudioEl.pause();
        bgAudioEl.currentTime = 0;
      }
    } catch (_) {}
    const btn = document.getElementById('ctrl-music');
    if (btn) btn.classList.remove('is-active');
  }

  function stopRelatedAutoScroll() {
    if (railAnimFrame) {
      cancelAnimationFrame(railAnimFrame);
      railAnimFrame = null;
    }
    railPaused = false;
    railScrollY = 0;
  }

  function startRelatedAutoScroll() {
    stopRelatedAutoScroll();
    const list = document.getElementById('related-list');
    if (!list) return;
    let lastTs = 0;
    const step = ts => {
      if (currentMode !== 'book') return;
      if (!lastTs) lastTs = ts;
      const dt = Math.min(80, ts - lastTs);
      lastTs = ts;
      if (!railPaused && relatedOpen && list.children.length >= 2) {
        const span = list.children[1].offsetTop - list.children[0].offsetTop;
        if (span > 0) {
          railScrollY += (dt / 1000) * 28;
          if (railScrollY >= span) railScrollY -= span;
          list.scrollTop = railScrollY;
        }
      }
      railAnimFrame = requestAnimationFrame(step);
    };
    railAnimFrame = requestAnimationFrame(step);
  }

  function teardownBook() {
    stopRelatedAutoScroll();
    stopAutoPlay();
    stopAmbientMusic();
    activePopover = null;
    zoomScale = 1;
    panX = 0;
    panY = 0;
    lastPeelObj = null;
    dragNudge = null;
    turnInProgress = false;
    lastAnimatedView = [];
    activePageAnims.forEach(a => { try { a.cancel(); } catch (_) {} });
    activePageAnims = [];
    currentSettledView = [0, 1];
    try {
      const $book = $('#flipbook');
      if (checkTurnReady($book)) $book.turn('destroy');
    } catch (_) {}
  }

  function showToast(message) {
    const toast = document.getElementById('reader-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2000);
  }

  function bindBgUnlockOnce() {
    if (bgUnlockBound) return;
    bgUnlockBound = true;
    const unlock = event => {
      ['pointerdown', 'keydown', 'touchstart'].forEach(ev => document.removeEventListener(ev, unlock, true));
      bgUnlockBound = false;
      if (event?.target?.closest?.('#ctrl-music')) return;
      if (currentMode === 'book' && !userPausedMusic && !isMusicPlaying) {
        startAmbientMusic();
      }
    };
    ['pointerdown', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, unlock, { capture: true, passive: true }));
  }

  function startAmbientMusic({ showNotice = false } = {}) {
    if (currentMode !== 'book') return;
    const btn = document.getElementById('ctrl-music');
    const bg = ensureBgAudio();
    const markPlaying = () => {
      isMusicPlaying = true;
      if (btn) btn.classList.add('is-active');
      if (showNotice) showToast('Background music playing');
    };
    if (!bg) {
      markPlaying();
      return;
    }
    try {
      if (!bg.src) bg.src = BG_MUSIC_SRC;
      bg.loop = true;
      bg.volume = 0.35;
      const playPromise = bg.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(() => {
          if (currentMode !== 'book' || userPausedMusic) {
            try { bg.pause(); } catch (_) {}
            return;
          }
          markPlaying();
        }).catch(() => {
          isMusicPlaying = false;
          if (btn) btn.classList.remove('is-active');
          bindBgUnlockOnce();
        });
      } else {
        markPlaying();
      }
    } catch (_) {
      isMusicPlaying = false;
      if (btn) btn.classList.remove('is-active');
      bindBgUnlockOnce();
    }
  }

  function toggleAmbientMusic() {
    if (isMusicPlaying) {
      userPausedMusic = true;
      stopAmbientMusic();
      showToast('Music paused');
      return;
    }
    userPausedMusic = false;
    startAmbientMusic({ showNotice: true });
  }

  function playFlipTick() {
    const now = Date.now();
    if (now - lastFlipSoundAt < 55) return;
    lastFlipSoundAt = now;
    const pool = ensureFlipAudioPool();
    if (!pool || !pool.length) return;
    const clip = pool[flipAudioIdx % pool.length];
    flipAudioIdx += 1;
    try {
      clip.currentTime = 0;
      const playPromise = clip.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    } catch (_) {}
  }

  function buildTocEntries(target, bundle) {
    if (bundle?.tocEntries?.length) return bundle.tocEntries;
    return [{ title: 'Cover Page', page: 1 }, { title: 'Contact Us', page: bundle?.pages?.length || 1 }];
  }

  function buildRelatedRailHtml(target) {
    const activeCat = target === 'all' ? 'All Categories' : (target.categories?.[0]?.name || 'Other Products');
    const isCurrentAll = target === 'all';
    const currentSlug = !isCurrentAll ? (target.slug || String(target.id)) : '';

    const itemCard = (p, isCurrent, idx) => {
      const cleanName = stripTags(p.name);
      const th = themeForCategory(p.categories?.[0]?.name || '');
      const coverHtml = applyPageTheme(buildProductCoverHtml(p, idx), th, 1).replace(/\sid="[^"]*"/gi, '');
      return `<button type="button" class="related-item ${isCurrent ? 'is-current' : ''}" data-rel-key="${esc(p.slug || String(p.id))}" data-tip="${esc(cleanName)}" title="${esc(cleanName)}" aria-label="${esc(cleanName)}">
        <div class="related-thumb" aria-hidden="true"><div class="pt-mini-sheet rel-mini-sheet fbe-page--first">${coverHtml}</div></div>
      </button>`;
    };

    let primaryItemsHtml = '';
    if (isCurrentAll) {
      primaryItemsHtml = allProducts.map((p, i) => itemCard(p, false, i)).join('');
    } else {
      const sameCategory = [];
      const otherCategory = [];
      allProducts.forEach((p, i) => {
        const cat = p.categories?.[0]?.name || '';
        const isMatch = p.slug === currentSlug || String(p.id) === currentSlug;
        if (cat === activeCat) sameCategory.push(itemCard(p, isMatch, i));
        else otherCategory.push(itemCard(p, false, i));
      });
      primaryItemsHtml = `
        ${sameCategory.join('')}
        <div class="related-sep" aria-hidden="true"></div>
        ${otherCategory.join('')}
      `;
    }

    return `<div class="related-dock-card">
      <div class="related-list" id="related-list">
        <div class="related-set">${primaryItemsHtml}</div>
        <div class="related-set" aria-hidden="true">${primaryItemsHtml}</div>
      </div>
    </div>`;
  }

  function syncRelatedThumbScale() {
    const rail = document.getElementById('related-rail');
    if (!rail) return;
    const thumbs = rail.querySelectorAll('.related-thumb');
    const refW = thumbs[0]?.clientWidth || 152;
    const scale = Math.max(0.14, refW / 540);
    rail.style.setProperty('--pt-scale', scale.toFixed(4));
  }

  function ensurePrintCanonicalStyle() {
    if (document.getElementById('indus-print-px-style')) return;
    const canonRules = [];
    for (const sheet of Array.from(document.styleSheets || [])) {
      let rules;
      try { rules = sheet.cssRules; } catch (_) { continue; }
      if (!rules) continue;
      for (const rule of Array.from(rules)) {
        if (rule.type !== CSSRule.STYLE_RULE) continue;
        const sel = rule.selectorText || '';
        if (!sel || /^(html|body|\*|:root|\.catalogue\b|\.shelf-)/i.test(sel.trim())) continue;
        if (sel.includes('.print-')) continue;
        const scopedSel = sel.split(',').map(part => {
          const p = part.trim();
          if (!p) return '';
          return p.includes('#print-book-mount') ? p : `#print-book-mount ${p}`;
        }).filter(Boolean).join(', ');
        if (!scopedSel) continue;
        const pxBody = rule.style.cssText
          .replace(/(-?[\d.]+)vw\b/gi, (_, n) => `${(Number(n) * 15.2).toFixed(2)}px`)
          .replace(/(-?[\d.]+)vh\b/gi, (_, n) => `${(Number(n) * 9.8).toFixed(2)}px`);
        canonRules.push(`${scopedSel} { ${pxBody} }`);
      }
    }
    const styleEl = document.createElement('style');
    styleEl.id = 'indus-print-px-style';
    styleEl.textContent = `@media print {\n${canonRules.join('\n')}\n}`;
    document.head.appendChild(styleEl);
  }

  function showShelf(pushHistory = false) {
    userPausedMusic = false;
    document.getElementById('print-book-mount')?.replaceChildren();
    root.classList.remove('has-print-book');
    teardownBook();
    currentMode = 'shelf';
    activeTarget = 'all';
    document.body.classList.add('is-shelf-body');
    root.className = 'catalogue is-shelf';

    if (pushHistory) syncUrlState({ productParam: 'clear', pageParam: 'clear', replace: false });

    const masterPageCount = buildMasterCatalogueData(allProducts).pages.length;

    const productCards = allProducts.map((product, index) => {
      const cleanName = stripTags(product.name);
      const cat = product.categories?.map(c => c.name).join(' · ') || 'Product';
      const pageTotal = buildSingleProductCatalogueData(product, index).pages.length;
      return {
        isMaster: false,
        key: product.slug || String(product.id),
        badge: `#${String(index + 1).padStart(2, '0')}`,
        pagesCount: pageTotal,
        category: cat,
        name: cleanName,
        thumbFile: product.localImages?.[0]?.file || '',
        product
      };
    });

    const allCards = productCards;
    let shelfPage = 0;

    const formatShelfTabLabel = name => {
      if (/production/i.test(name)) return 'Production Monitoring';
      if (/energy/i.test(name)) return 'Energy Monitoring';
      return name;
    };
    const shelfCategories = [];
    const seenCats = new Set();
    allProducts.forEach(p => {
      const raw = p.categories?.[0]?.name || '';
      if (raw && !seenCats.has(raw)) {
        seenCats.add(raw);
        shelfCategories.push({ raw, label: formatShelfTabLabel(raw) });
      }
    });
    const validFilters = new Set([...shelfCategories.map(c => `cat:${c.raw}`), 'master', 'agent']);
    if (!validFilters.has(shelfFilter)) {
      shelfFilter = shelfCategories[0] ? `cat:${shelfCategories[0].raw}` : 'master';
    }
    if (shelfFilter !== 'agent') shelfPrevFilter = shelfFilter;

    const AGENT_SAMPLE_QUERIES = [
      {
        title: 'Compare Power Meters',
        desc: 'PEM-02 vs PEM-01B features & displays',
        prompt: 'Compare Multi Function Power Meter PEM-02 and PEM-01B'
      },
      {
        title: 'RS485 Modbus Support',
        desc: 'Instruments with PLC / PC connectivity',
        prompt: 'Which Indus products support RS485 Modbus communication?'
      },
      {
        title: 'Spinning Mill Solutions',
        desc: 'Spinpro-E9N & Millsoft integration',
        prompt: 'How do Spinpro-E9N Speed Controller and Millsoft work together?'
      },
      {
        title: 'Counters & Demand Control',
        desc: 'Texpro-6A, IVJ-2, A100-V1A & MDC-H6A',
        prompt: 'Tell me about your production counters and MDC-H6A demand controller'
      }
    ];

    const formatInlineMd = text => esc(text)
      .replace(/&lt;br\s*\/?&gt;/gi, '<br>')
      .replace(/\*\*([\s\S]+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>');

    const formatAgentMarkdown = raw => {
      const lines = String(raw || '').replace(/\r\n/g, '\n').split('\n');
      const blocks = [];
      let i = 0;
      while (i < lines.length) {
        const line = lines[i].trim();
        if (!line) { i += 1; continue; }

        // Markdown table
        if (line.startsWith('|') && i + 1 < lines.length && /^\|[\s:|-]+\|/.test(lines[i + 1].trim())) {
          const splitRow = r => r.replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
          const headers = splitRow(line);
          i += 2;
          const rows = [];
          while (i < lines.length && lines[i].trim().startsWith('|')) {
            rows.push(splitRow(lines[i].trim()));
            i += 1;
          }
          blocks.push(`<div class="agent-table-wrap"><table class="agent-table"><thead><tr>${headers.map(h => `<th>${formatInlineMd(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(rw => `<tr>${rw.map(c => `<td>${formatInlineMd(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
          continue;
        }

        // Unordered list
        if (/^[-*•]\s+/.test(line)) {
          const items = [];
          while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
            items.push(`<li>${formatInlineMd(lines[i].trim().replace(/^[-*•]\s+/, ''))}</li>`);
            i += 1;
          }
          blocks.push(`<ul class="agent-md-list">${items.join('')}</ul>`);
          continue;
        }

        // Ordered list
        if (/^\d+\.\s+/.test(line)) {
          const items = [];
          while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
            items.push(`<li>${formatInlineMd(lines[i].trim().replace(/^\d+\.\s+/, ''))}</li>`);
            i += 1;
          }
          blocks.push(`<ol class="agent-md-list">${items.join('')}</ol>`);
          continue;
        }

        // Horizontal rule
        if (/^[-*_]{3,}$/.test(line)) {
          blocks.push('<hr class="agent-md-hr">');
          i += 1;
          continue;
        }

        // Headings
        const hMatch = line.match(/^#{1,4}\s+(.+)/);
        if (hMatch) {
          blocks.push(`<p class="agent-md-h">${formatInlineMd(hMatch[1])}</p>`);
          i += 1;
          continue;
        }

        const para = [];
        while (i < lines.length) {
          const cur = lines[i].trim();
          if (!cur || /^[-*•]\s+/.test(cur) || /^\d+\.\s+/.test(cur) || cur.startsWith('|') || /^#{1,4}\s+/.test(cur) || /^[-*_]{3,}$/.test(cur)) break;
          para.push(formatInlineMd(cur));
          i += 1;
        }
        if (para.length) blocks.push(`<p>${para.join('<br>')}</p>`);
      }
      return blocks.join('');
    };

    const SVG_ACC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/></svg>';
    const SVG_REL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>';
    const SVG_OP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 14s1.5-2 4-2 4 2 4 2"/><circle cx="12" cy="9" r="1.5"/></svg>';
    const SVG_DUR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="13 7 8 13 12 13 11 17 16 11 12 11 13 7"/></svg>';

    root.innerHTML = `<section class="shelf-shell" aria-label="Product catalogues directory">
      <aside class="shelf-hero">
        <div class="hero-geo" aria-hidden="true"></div>
        <div class="hero-dots" aria-hidden="true"></div>
        <div class="hero-brand"><img src="../assets/induselect-logo-white.png" alt="Indus Electronics India (P) Ltd."></div>
        <div class="hero-heading">
          <h1>Product <br>Catalogue</h1>
          <p>Innovative Monitoring Solutions</p>
          <div class="hero-rule" aria-hidden="true"></div>
        </div>
        <ul class="hero-features">
          <li><span class="hf-icon">${SVG_ACC}</span><span>High Accuracy</span></li>
          <li><span class="hf-icon">${SVG_REL}</span><span>Reliable Performance</span></li>
          <li><span class="hf-icon">${SVG_OP}</span><span>Easy Operation</span></li>
          <li><span class="hf-icon">${SVG_DUR}</span><span>Durable Design</span></li>
        </ul>
        <a class="hero-foot" href="https://induselect.com" target="_blank" rel="noopener" aria-label="Visit induselect.com website"><span>induselect.com</span><span class="hf-arrow" aria-hidden="true">↗</span></a>
      </aside>
      <div class="shelf-main">
        <header class="shelf-header">
          <div class="shelf-header-left">
            <div class="shelf-tabs" role="tablist" aria-label="Catalogue category filter">
              ${shelfCategories.map(c => {
                const key = `cat:${c.raw}`;
                const active = shelfFilter === key;
                return `<button type="button" role="tab" aria-selected="${active}" class="shelf-tab ${active ? 'is-active' : ''}" data-filter="${esc(key)}">${esc(c.label)}</button>`;
              }).join('')}
              <button type="button" role="tab" aria-selected="${shelfFilter === 'master'}" class="shelf-tab ${shelfFilter === 'master' ? 'is-active' : ''}" data-filter="master">Full Book</button>
            </div>
          </div>
          <div class="shelf-header-right">
            <button type="button" class="shelf-agent-btn ${shelfFilter === 'agent' ? 'is-active' : ''}" id="shelf-agent-btn" aria-pressed="${shelfFilter === 'agent'}">
              <span class="sa-icon" aria-hidden="true">${SVG_AGENT_AI}</span>
              <span>Agent Assist</span>
            </button>
          </div>
        </header>
        <div class="shelf-grid" id="shelf-grid"></div>
        <footer class="shelf-footer">
          <strong class="shelf-foot-brand">Indus Electronics</strong>
          <div class="shelf-pagination" id="shelf-pagination"></div>
        </footer>
      </div>
    </section>`;

    const grid = document.getElementById('shelf-grid');
    const pagerEl = document.getElementById('shelf-pagination');

    const getPerPage = () => (window.innerWidth < 640 ? 4 : window.innerWidth < 960 ? 6 : 8);

    const comboBundle = buildMasterCatalogueData(allProducts);
    const prodGroupCount = allProducts.filter(p => (p.categories?.[0]?.name || '').toLowerCase().includes('production')).length;
    const energyGroupCount = allProducts.length - prodGroupCount;
    const comboSlotIndices = [0, 2, 8, 1, 3, 10, 11, 4, 9].filter(i => allProducts[i]);

    const renderFullBookCombo = () => {
      const slotsMarkup = comboSlotIndices.map((prodIdx, slotNum) => {
        const prod = allProducts[prodIdx];
        const cleanName = stripTags(prod.name);
        const thumb = prod.localImages?.[0]?.file ? imagePath(prod.localImages[0].file) : '';
        const scopedIdx = comboBundle.scopedProducts.indexOf(prod);
        const startPage = comboBundle.productStarts[scopedIdx >= 0 ? scopedIdx : prodIdx] || 1;
        return `<button type="button" class="fb-slot fb-s${slotNum + 1}" data-combo-page="${startPage}" title="${esc(cleanName)}" aria-label="Open ${esc(cleanName)} inside Complete Catalogue">
          ${thumb ? `<img src="${thumb}" alt="${esc(cleanName)}">` : ''}
          <span class="fb-slot-tip">${esc(cleanName)}</span>
        </button>`;
      }).join('');

      grid.className = 'shelf-grid is-single-master';
      grid.innerHTML = `<div class="fb-combo">
        <div class="fb-geo-wedge" aria-hidden="true"></div>
        <div class="fb-geo-glow" aria-hidden="true"></div>
        <div class="fb-geo-orange" aria-hidden="true"></div>
        <div class="fb-copy">
          <span class="fb-eyebrow">COMPLETE COLLECTION · ${allProducts.length} PRODUCTS</span>
          <h2 class="fb-combo-title">Every Instrument. <br>One Master Edition.</h2>
          <p class="fb-combo-sub">Unified ${masterPageCount}-page interactive catalogue bringing all Indus monitoring &amp; power solutions together.</p>
          <div class="fb-groups">
            <span class="fb-group-chip">Production Monitoring (${prodGroupCount})</span>
            <span class="fb-group-chip is-accent">Energy Equipment (${energyGroupCount})</span>
          </div>
          <div class="fb-actions">
            <button type="button" class="fb-btn-open" id="fb-open-master">Open Full Book</button>
            <button type="button" class="fb-btn-dl" id="fb-dl-master">${SVG_DOWNLOAD}<span>Download PDF</span></button>
          </div>
        </div>
        <div class="fb-montage" aria-label="Featured products in the complete catalogue">${slotsMarkup}</div>
      </div>`;

      if (pagerEl) {
        pagerEl.innerHTML = `<span class="sp-label">${allProducts.length} Products · ${masterPageCount} Pages</span>`;
      }
    };

    const renderAgentMessages = () => {
      const scrollWrap = document.getElementById('agent-scroll');
      const scrollBody = document.getElementById('agent-scroll-body');
      const newChatBtn = document.getElementById('agent-new-chat');
      const sendBtn = document.getElementById('agent-send');
      const inputEl = document.getElementById('agent-input');
      if (!scrollWrap || !scrollBody) return;

      if (newChatBtn) newChatBtn.hidden = agentMessages.length === 0;
      if (sendBtn) sendBtn.disabled = agentPending || !(inputEl?.value || '').trim();

      if (agentMessages.length === 0) {
        scrollBody.innerHTML = `<div class="agent-welcome">
          <div class="agent-welcome-badge"><span class="sa-icon">${SVG_AGENT_AI}</span><span>Indus AI Product Specialist</span></div>
          <h2>Hello! How can I help you today?</h2>
          <p>Welcome to Indus Electronics India (P) Ltd. Ask me anything about our 16 Energy Monitoring and Production Monitoring instruments—features, specifications, protocols, or product comparisons.</p>
          <div class="agent-samples" aria-label="Sample questions">
            ${AGENT_SAMPLE_QUERIES.map(q => `<button type="button" class="agent-sample-card" data-agent-prompt="${esc(q.prompt)}">
              <strong>${esc(q.title)}</strong>
              <small>${esc(q.desc)}</small>
            </button>`).join('')}
          </div>
        </div>`;
      } else {
        const msgsHtml = agentMessages.map(msg => {
          if (msg.role === 'user') {
            return `<div class="agent-msg is-user"><div class="agent-bubble-user">${esc(msg.content)}</div></div>`;
          }
          const matchedHtml = Array.isArray(msg.matchedProducts) && msg.matchedProducts.length
            ? `<div class="agent-prod-pills">${msg.matchedProducts.map(mp => `<button type="button" class="agent-prod-pill" data-agent-open-slug="${esc(mp.slug)}"><span>${esc(mp.name)}</span><b>Open Book ↗</b></button>`).join('')}</div>`
            : '';
          return `<div class="agent-msg is-bot">
            <div class="agent-avatar" aria-hidden="true">${SVG_AGENT_AI}</div>
            <div class="agent-bubble-bot">
              <div class="agent-md">${formatAgentMarkdown(msg.content)}</div>
              ${matchedHtml}
            </div>
          </div>`;
        }).join('');

        const typingHtml = agentPending
          ? `<div class="agent-msg is-bot">
              <div class="agent-avatar" aria-hidden="true">${SVG_AGENT_AI}</div>
              <div class="agent-typing" aria-label="Assistant is typing"><span></span><span></span><span></span></div>
            </div>`
          : '';

        scrollBody.innerHTML = `<div class="agent-thread">${msgsHtml}${typingHtml}</div>`;
      }

      requestAnimationFrame(() => {
        scrollWrap.scrollTop = scrollWrap.scrollHeight;
      });
    };

    const RENDER_CHAT_URL = 'https://induselectronics.onrender.com/indus/chat';
    const resolveChatEndpoints = () => {
      const host = String(window.location.hostname || '').toLowerCase();
      const port = String(window.location.port || '');
      const isLocal = host === 'localhost' || host === '127.0.0.1';
      if (!isLocal) return ['/api/chat', RENDER_CHAT_URL];
      return port === '8000'
        ? ['/indus/chat', RENDER_CHAT_URL]
        : ['http://127.0.0.1:8000/indus/chat', '/api/chat', RENDER_CHAT_URL];
    };

    const sendAgentMessage = async rawPrompt => {
      const text = String(rawPrompt || '').trim();
      if (!text || agentPending) return;
      const inputEl = document.getElementById('agent-input');
      if (inputEl && rawPrompt === inputEl.value) inputEl.value = '';

      agentMessages.push({ role: 'user', content: text });
      agentPending = true;
      renderAgentMessages();

      const payload = JSON.stringify({
        message: text,
        thread_id: agentThreadId,
        session_id: 'web_catalogue',
        messages: agentMessages.map(m => ({ role: m.role, content: m.content }))
      });

      try {
        const endpoints = resolveChatEndpoints();
        let data = null;
        let lastErr = null;

        for (const url of endpoints) {
          try {
            const resp = await fetch(url, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: payload
            });
            const parsed = await resp.json().catch(() => ({}));
            if (resp.ok && parsed.reply) {
              data = parsed;
              break;
            }
            lastErr = new Error(parsed.detail || parsed.error || `HTTP ${resp.status}`);
          } catch (netErr) {
            lastErr = netErr;
          }
        }

        if (!data || !data.reply) {
          throw lastErr || new Error('Chat backend unavailable');
        }
        if (data.thread_id) agentThreadId = data.thread_id;

        agentMessages.push({
          role: 'assistant',
          content: data.reply,
          matchedProducts: Array.isArray(data.matchedProducts) ? data.matchedProducts : []
        });
      } catch (err) {
        const isLocal = ['localhost', '127.0.0.1'].includes(String(window.location.hostname || '').toLowerCase());
        agentMessages.push({
          role: 'assistant',
          content: isLocal
            ? 'Could not reach the Indus AI Backend service. Please start the Python FastAPI server (`python backend/main.py` on port `8000`) or use `npm run dev`, then try again.'
            : 'The Indus AI Assistant is temporarily unavailable. Please try again in a moment, or reach Indus Sales at `sales@induselect.com` / `+91-422-2628351`.',
          matchedProducts: []
        });
      } finally {
        agentPending = false;
        renderAgentMessages();
        document.getElementById('agent-input')?.focus();
      }
    };

    const renderAgentPanel = () => {
      grid.className = 'shelf-grid is-agent';
      grid.innerHTML = `<div class="agent-panel">
        <div class="agent-bar">
          <div class="agent-bar-left">
            <span class="agent-status-dot" aria-hidden="true"></span>
            <strong>Indus Agent Assist</strong>
            <span class="agent-bar-meta">${allProducts.length} Products Grounded</span>
          </div>
          <div class="agent-bar-actions">
            <button type="button" class="agent-new-btn" id="agent-new-chat" hidden>New Chat</button>
            <button type="button" class="agent-close-btn" id="agent-close-btn" title="Back to Catalogues" aria-label="Back to Catalogues">Browse Catalogues</button>
          </div>
        </div>
        <div class="agent-scroll" id="agent-scroll">
          <div class="agent-scroll-body" id="agent-scroll-body"></div>
        </div>
        <div class="agent-composer">
          <form class="agent-form" id="agent-form">
            <input type="text" class="agent-input" id="agent-input" placeholder="Ask about any product, model, RS485 Modbus, voltage range, or application…" autocomplete="off" ${agentPending ? 'disabled' : ''}>
            <button type="submit" class="agent-send" id="agent-send" aria-label="Send message" disabled>${SVG_ARROW_UP}</button>
          </form>
        </div>
      </div>`;

      if (pagerEl) {
        pagerEl.innerHTML = `<span class="sp-label">${allProducts.length} Products Indexed · Instant Q&amp;A</span>`;
      }

      renderAgentMessages();

      const inputEl = document.getElementById('agent-input');
      const sendBtn = document.getElementById('agent-send');
      inputEl?.addEventListener('input', () => {
        if (sendBtn) sendBtn.disabled = agentPending || !inputEl.value.trim();
      });
      document.getElementById('agent-form')?.addEventListener('submit', e => {
        e.preventDefault();
        sendAgentMessage(inputEl?.value || '');
      });
      document.getElementById('agent-new-chat')?.addEventListener('click', () => {
        if (agentPending) return;
        agentMessages = [];
        agentThreadId = createThreadId();
        renderAgentMessages();
        document.getElementById('agent-input')?.focus();
      });
      document.getElementById('agent-close-btn')?.addEventListener('click', () => {
        shelfFilter = shelfPrevFilter && shelfPrevFilter !== 'agent' ? shelfPrevFilter : (shelfCategories[0] ? `cat:${shelfCategories[0].raw}` : 'master');
        syncFilterUi();
        renderCards();
      });
      document.getElementById('agent-scroll')?.addEventListener('click', e => {
        const sampleBtn = e.target.closest('[data-agent-prompt]');
        if (sampleBtn) {
          sendAgentMessage(sampleBtn.dataset.agentPrompt);
          return;
        }
        const openBtn = e.target.closest('[data-agent-open-slug]');
        if (openBtn) {
          const matched = allProducts.find(p => p.slug === openBtn.dataset.agentOpenSlug);
          if (matched) {
            window.removeEventListener('resize', onShelfResize);
            openCatalogue(matched, { pushHistory: true });
          }
        }
      });
      requestAnimationFrame(() => inputEl?.focus());
    };

    const renderCards = () => {
      if (shelfFilter === 'agent') {
        renderAgentPanel();
        return;
      }
      if (shelfFilter === 'master') {
        renderFullBookCombo();
        return;
      }
      const catTarget = shelfFilter.startsWith('cat:') ? shelfFilter.slice(4) : '';
      const pool = catTarget
        ? allCards.filter(c => (c.product.categories?.[0]?.name || '') === catTarget)
        : allCards;
      const perPage = getPerPage();
      const totalPages = Math.max(1, Math.ceil(pool.length / perPage));
      shelfPage = Math.max(0, Math.min(totalPages - 1, shelfPage));
      const slice = pool.slice(shelfPage * perPage, (shelfPage + 1) * perPage);

      grid.className = 'shelf-grid';
      grid.innerHTML = slice.map(card => `
        <article class="cat-card ${card.isMaster ? 'cat-card--master' : ''}" tabindex="0" role="button" data-open-key="${esc(card.key)}" aria-label="Open ${esc(card.name)} catalogue">
          <div class="cat-well">${card.thumbFile ? `<img src="${imagePath(card.thumbFile)}" alt="${esc(card.name)}">` : ''}</div>
          <div class="cat-meta">
            <h2 class="cat-title">${esc(card.name)}</h2>
            <div class="cat-btns">
              <span class="cat-open-btn">Open Book</span>
              <button type="button" class="cat-dl-btn" data-dl-key="${esc(card.key)}" title="Download ${esc(card.name)} PDF" aria-label="Download ${esc(card.name)} PDF">${SVG_DOWNLOAD}</button>
            </div>
          </div>
        </article>
      `).join('');

      if (pagerEl) {
        const dots = Array.from({ length: totalPages }, (_, i) =>
          `<button type="button" class="sp-dot ${i === shelfPage ? 'is-active' : ''}" data-sp-page="${i}" aria-label="Show catalogue page ${i + 1}"></button>`
        ).join('');
        pagerEl.innerHTML = `
          <span class="sp-label">Page ${shelfPage + 1} of ${totalPages}</span>
          <div class="sp-controls">
            ${shelfPage > 0 ? `<button type="button" class="sp-arrow" data-sp-step="-1" aria-label="Previous catalogues page">←</button>` : ''}
            <div class="sp-dots">${dots}</div>
            <button type="button" class="sp-arrow" data-sp-step="1" ${shelfPage >= totalPages - 1 ? 'disabled' : ''} aria-label="Next catalogues page">→</button>
          </div>
        `;
      }
    };

    const syncFilterUi = () => {
      root.querySelectorAll('.shelf-tab').forEach(btn => {
        const active = btn.dataset.filter === shelfFilter;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      const agentBtn = document.getElementById('shelf-agent-btn');
      if (agentBtn) {
        const isAg = shelfFilter === 'agent';
        agentBtn.classList.toggle('is-active', isAg);
        agentBtn.setAttribute('aria-pressed', String(isAg));
      }
    };

    renderCards();

    root.querySelector('.shelf-tabs')?.addEventListener('click', e => {
      const tab = e.target.closest('.shelf-tab');
      if (!tab || !tab.dataset.filter || tab.dataset.filter === shelfFilter) return;
      shelfFilter = tab.dataset.filter;
      shelfPrevFilter = shelfFilter;
      shelfPage = 0;
      syncFilterUi();
      renderCards();
    });

    document.getElementById('shelf-agent-btn')?.addEventListener('click', () => {
      if (shelfFilter === 'agent') {
        shelfFilter = shelfPrevFilter && shelfPrevFilter !== 'agent' ? shelfPrevFilter : (shelfCategories[0] ? `cat:${shelfCategories[0].raw}` : 'master');
      } else {
        shelfPrevFilter = shelfFilter;
        shelfFilter = 'agent';
      }
      syncFilterUi();
      renderCards();
    });

    pagerEl?.addEventListener('click', e => {
      const dot = e.target.closest('.sp-dot');
      if (dot) {
        shelfPage = Number(dot.dataset.spPage);
        renderCards();
        return;
      }
      const arrow = e.target.closest('.sp-arrow');
      if (arrow && !arrow.disabled) {
        shelfPage += Number(arrow.dataset.spStep);
        renderCards();
      }
    });

    const onShelfResize = () => {
      if (currentMode === 'shelf' && shelfFilter !== 'agent') renderCards();
    };
    window.addEventListener('resize', onShelfResize, { once: false });

    const activateCard = cardEl => {
      if (!cardEl) return;
      const key = cardEl.dataset.openKey;
      const found = allCards.find(c => c.key === key);
      if (!found) return;
      window.removeEventListener('resize', onShelfResize);
      openCatalogue(found.isMaster ? 'all' : found.product, { pushHistory: true });
    };

    grid?.addEventListener('click', e => {
      if (e.target.closest('#fb-open-master')) {
        window.removeEventListener('resize', onShelfResize);
        openCatalogue('all', { pushHistory: true });
        return;
      }
      const fbDlBtn = e.target.closest('#fb-dl-master');
      if (fbDlBtn) {
        downloadCataloguePdf('all', fbDlBtn);
        return;
      }
      const comboSlot = e.target.closest('.fb-slot[data-combo-page]');
      if (comboSlot) {
        window.removeEventListener('resize', onShelfResize);
        openCatalogue('all', { requestedPage: Number(comboSlot.dataset.comboPage), pushHistory: true });
        return;
      }
      const dlBtn = e.target.closest('.cat-dl-btn');
      if (dlBtn) {
        e.stopPropagation();
        const key = dlBtn.dataset.dlKey;
        const found = allCards.find(c => c.key === key);
        if (found) downloadCataloguePdf(found.isMaster ? 'all' : found.product, dlBtn);
        return;
      }
      const cardEl = e.target.closest('.cat-card');
      if (cardEl) activateCard(cardEl);
    });

    grid?.addEventListener('keydown', e => {
      if (e.target.closest('.cat-dl-btn')) return;
      if (e.key === 'Enter' || e.key === ' ') {
        const cardEl = e.target.closest('.cat-card');
        if (cardEl) {
          e.preventDefault();
          activateCard(cardEl);
        }
      }
    });
  }

  function openCatalogue(target, { requestedPage = null, pushHistory = false, autoprint = false } = {}) {
    teardownBook();
    currentMode = 'book';
    activeTarget = target;
    relatedOpen = window.innerWidth >= 1150;
    document.body.classList.remove('is-shelf-body');
    root.className = 'catalogue';

    const bundle = target === 'all'
      ? buildMasterCatalogueData(allProducts)
      : buildSingleProductCatalogueData(target, Math.max(0, allProducts.indexOf(target)));

    pages = bundle.pages;
    productStarts = bundle.productStarts;
    productCounts = bundle.productCounts;
    activeProducts = bundle.scopedProducts;
    tocEntries = buildTocEntries(target, bundle);

    const productParamVal = target === 'all' ? 'all' : (target.slug || String(target.id));
    if (pushHistory) syncUrlState({ productParam: productParamVal, pageParam: requestedPage || 1, replace: false });

    const mobileNow = isMobileMode();
    const initialTargetPage = Number(requestedPage ?? 1);
    const startAtCover = !Number.isInteger(initialTargetPage) || initialTargetPage <= 1;
    const productOptions = activeProducts.map((product, index) => `<option value="${productPageNumber(index)}">${esc(stripTags(product.name))}</option>`).join('');
    const shadowMarkup = mobileNow
      ? '<div aria-hidden="true" data-shadow-side="single" class="fbe-book-shadow" style="opacity:1"></div>'
      : `<div aria-hidden="true" data-shadow-side="left" class="fbe-book-shadow" style="opacity:0"></div><div aria-hidden="true" data-shadow-side="right" class="fbe-book-shadow" style="opacity:${startAtCover ? '1' : '0'}"></div>`;

    const leavesMarkup = pages.map((page, index) => {
      const pageNum = index + 1;
      const isPad = page.includes('data-pad="true"');
      const isFirst = index === 0;
      const isLast = index === pages.length - 1 && index % 2 === 1 && !isPad;
      const side = index % 2 === 0 ? 'right' : 'left';
      return `<div class="flip-leaf fbe-page fbe-page--${side}${isFirst ? ' fbe-page--first' : ''}${isLast ? ' fbe-page--last' : ''}${isPad ? ' is-pad' : ''} p${pageNum}" data-page-num="${pageNum}"><div class="fbe-inner">${page}</div></div>`;
    }).join('');

    const relatedHtml = buildRelatedRailHtml(target);

    root.innerHTML = `<header class="topbar"><div class="brand"><img src="../assets/induselect-logo.png" alt="Indus Electronics India (P) Ltd."><span class="brand-divider"></span><div class="brand-copy"><strong>Product Catalogue</strong><span>Electrical measurement &amp; monitoring</span></div></div><div class="tools"><label class="control"><span>Page turn</span><select id="animation-choice" aria-label="Choose page turn animation">${Object.entries(animationPresets).map(([key, preset]) => `<option value="${key}" ${key === 'classic' ? 'selected' : ''}>${preset.label}</option>`).join('')}</select></label><label class="control jump-control"><span>Go to product</span><select id="jump" aria-label="Jump to product"><option value="1">Cover</option>${productOptions}</select></label><button type="button" id="print">Print</button></div></header>
      <div class="book-workspace">
        <div class="left-backdrop" id="left-backdrop"></div>
        <aside class="left-panel reader-popover" id="reader-popover" role="dialog" aria-modal="false" aria-label="Contents and pages panel">
          <div class="left-panel-card">
            <div class="popover-head">
              <div class="popover-tabs" role="tablist" aria-label="Panel view">
                <button type="button" class="popover-tab is-active" id="pop-tab-toc" data-pop-kind="toc">TOC</button>
                <button type="button" class="popover-tab" id="pop-tab-thumbs" data-pop-kind="thumbs">Pages</button>
              </div>
              <button type="button" class="related-close-btn" id="popover-close" aria-label="Close panel">${SVG_CLOSE}</button>
            </div>
            <div class="popover-subhead" id="popover-title">Table of Contents</div>
            <div class="popover-body" id="popover-body"></div>
          </div>
        </aside>
        <div class="book-main">
          <div class="book-top-bar">
            <div class="book-bar-group">
              <button type="button" class="book-pill-btn" id="back-to-shelf" aria-label="Back to all catalogues">${SVG_BACK}<span>All Catalogues</span></button>
            </div>
          </div>

          <button type="button" class="related-edge-tab ${relatedOpen ? 'is-hidden' : ''}" id="toggle-related" aria-label="Show related catalogues">${SVG_SIDEBAR}<span>Related</span></button>

          <section class="book-shell" id="book-shell" aria-label="Digital product catalogue">
            <div class="fbe-zoom-layer" id="fbe-zoom-layer">
              <div class="book-stage"><div id="fbe-wrapper" class="fbe-wrapper" data-single-page="${mobileNow}" data-mobile-shadow="left"><div id="fbe-shift" class="fbe-shift">${shadowMarkup}<div id="flipbook" class="fbe-book" aria-label="FlipiBook Turn.js product catalogue">${leavesMarkup}</div></div></div></div>
            </div>
            <button class="edge-nav edge-nav-left js-prev-page${startAtCover ? ' is-hidden' : ''}" id="previous" type="button" ${startAtCover ? 'disabled aria-hidden="true" style="transition:none"' : ''} aria-label="Previous page">${SVG_CHEVRON_LEFT}</button>
            <button class="edge-nav edge-nav-right js-next-page" id="next" type="button" aria-label="Next page">${SVG_CHEVRON_RIGHT}</button>
          </section>

          <div class="book-toolbar" aria-label="Reader controls">
            <div class="book-toolbar-inner">
              <div class="tb-group">
                <button type="button" class="tb-btn" id="ctrl-toc" title="Table of Contents (T)" aria-label="Table of Contents">${SVG_TOC}<span>TOC</span></button>
                <button type="button" class="tb-btn" id="ctrl-thumbs" title="Page Thumbnails" aria-label="Page Thumbnails">${SVG_THUMBS}<span>Pages</span></button>
              </div>
              <div class="tb-divider"></div>
              <div class="tb-group tb-progress-wrap">
                <button type="button" class="tb-btn" id="ctrl-first" title="First Page" aria-label="First Page">${SVG_FIRST}</button>
                <button type="button" class="tb-btn" id="ctrl-autoplay" title="Auto Flip Pages" aria-label="Auto Flip Pages">${SVG_PLAY}<span>Auto</span></button>
                <div class="tb-track" id="ctrl-progress" role="slider" aria-label="Page progress" aria-valuemin="1" aria-valuemax="${pages.length}" aria-valuenow="1"><div class="tb-track-fill" id="ctrl-progress-fill" style="width:0%"></div></div>
                <button type="button" class="tb-btn tb-mobile-nav js-prev-page" id="ctrl-prev" title="Previous Page" aria-label="Previous Page">${SVG_CHEVRON_LEFT}</button>
                <span class="tb-page-readout" id="tb-page-readout">01 / ${String(pages.length).padStart(2, '0')}</span>
                <button type="button" class="tb-btn tb-mobile-nav js-next-page" id="ctrl-next" title="Next Page" aria-label="Next Page">${SVG_CHEVRON_RIGHT}</button>
                <button type="button" class="tb-btn" id="ctrl-last" title="Last Page" aria-label="Last Page">${SVG_LAST}</button>
              </div>
              <div class="tb-divider"></div>
              <div class="tb-group">
                <button type="button" class="tb-btn" id="ctrl-music" title="Play Background Music (M)" aria-label="Toggle Background Music"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg><span class="music-eq"><i></i><i></i><i></i></span></button>
                <button type="button" class="tb-btn" id="ctrl-zoom-out" title="Zoom Out (-)" aria-label="Zoom Out">${SVG_ZOOM_OUT}</button>
                <button type="button" class="tb-btn tb-zoom-val" id="ctrl-zoom-reset" title="Reset Zoom (0)" aria-label="Reset Zoom">100%</button>
                <button type="button" class="tb-btn" id="ctrl-zoom-in" title="Zoom In (+)" aria-label="Zoom In">${SVG_ZOOM_IN}</button>
                <button type="button" class="tb-btn" id="ctrl-share" title="Copy Catalogue Link" aria-label="Share Link">${SVG_SHARE}</button>
                <button type="button" class="tb-btn" id="ctrl-print" title="Print Catalogue" aria-label="Print Catalogue">${SVG_PRINT}</button>
                <button type="button" class="tb-btn" id="ctrl-download" title="Download PDF" aria-label="Download PDF">${SVG_DOWNLOAD}<span>PDF</span></button>
                <button type="button" class="tb-btn" id="ctrl-fullscreen" title="Fullscreen (F)" aria-label="Toggle Fullscreen">${SVG_FULLSCREEN}</button>
              </div>
            </div>
          </div>
        </div>
        <div class="related-backdrop" id="related-backdrop"></div>
        <aside class="related-rail ${relatedOpen ? '' : 'is-collapsed'}" id="related-rail" aria-label="Related product catalogues">${relatedHtml}</aside>
        <div class="related-tooltip" id="related-tooltip" role="tooltip"></div>
      </div>
      <div class="reader-toast" id="reader-toast" role="status" aria-live="polite"></div>
      <div class="print-book-mount" id="print-book-mount" hidden style="display:none" aria-hidden="true"></div>
      <nav class="pager" aria-label="Catalogue navigation"><button type="button" class="js-prev-page" aria-label="Previous page">‹ <span>Previous</span></button><span class="animation-note" id="animation-note">${animationPresets.classic.note}</span><span class="page-count" id="page-count"></span><button type="button" class="js-next-page" aria-label="Next page"><span>Next</span> ›</button></nav>`;

    root.classList.add('has-print-book');
    bindBookControls();
    preparePageAnimTargets();
    initializeTurn(requestedPage);
    if (autoprint) {
      populatePrintMount();
      setTimeout(() => printCatalogueBook(), 550);
    } else {
      setTimeout(() => { if (currentMode === 'book') populatePrintMount(); }, 80);
    }
  }

  function productPageNumber(productIndex) {
    return productStarts[productIndex] || 2;
  }

  function dimensions() {
    const stage = document.querySelector('.book-stage');
    const rawW = Math.max(240, Math.floor(stage?.clientWidth || 800));
    const rawH = Math.max(240, Math.floor(stage?.clientHeight || 560));
    return {
      width: rawW - (rawW % 4),
      height: rawH - (rawH % 2)
    };
  }

  function centerShiftForView(view) {
    if (isMobileMode() || !Array.isArray(view)) return 0;
    if (view[0] === 0) return -25;
    if (view[1] === 0) return 25;
    return 0;
  }

  function applyCenter(view, animate = true, durationMs = CENTER_MS) {
    const shiftEl = document.getElementById('fbe-shift');
    if (!shiftEl || !Array.isArray(view)) return;
    const shift = centerShiftForView(view);
    dragNudge = null;
    shiftEl.style.transition = animate ? `transform ${durationMs}ms ${CENTER_EASE}` : 'none';
    shiftEl.style.transform = shift === 0 ? 'none' : `translate3d(${shift}%, 0, 0)`;
    positionEdgeButtons(shift, animate, durationMs);
  }

  function markSpread(view, onlyAdd = false) {
    const book = document.getElementById('flipbook');
    if (!book || !Array.isArray(view)) return;
    const full = !isMobileMode() && view[0] > 0 && view[1] > 0;
    if (full) book.setAttribute('data-spread', '');
    else if (!onlyAdd) book.removeAttribute('data-spread');
  }

  function syncBookShadows(view, animate = true) {
    const wrapper = document.getElementById('fbe-wrapper');
    const stage = document.querySelector('.book-stage');
    if (!wrapper || !stage) return;
    const mobileNow = isMobileMode();
    const { width, height } = dimensions();
    const halfW = mobileNow ? width : Math.floor(width / 2);

    if (mobileNow) {
      const sh = wrapper.querySelector('.fbe-book-shadow[data-shadow-side="single"]') || wrapper.querySelector('.fbe-book-shadow');
      if (sh) {
        if (!animate) sh.style.transition = 'none';
        sh.style.left = '0px';
        sh.style.width = `${halfW}px`;
        sh.style.height = `${height}px`;
        sh.style.opacity = '1';
        if (!animate) { void sh.offsetWidth; sh.style.transition = ''; }
      }
      return;
    }

    const leftEl = wrapper.querySelector('.fbe-book-shadow[data-shadow-side="left"]');
    const rightEl = wrapper.querySelector('.fbe-book-shadow[data-shadow-side="right"]');
    const v = Array.isArray(view) ? view : [0, 1];
    [
      [leftEl, '0px', v[0] > 0 ? '1' : '0'],
      [rightEl, `${halfW}px`, v[1] > 0 ? '1' : '0']
    ].forEach(([el, leftPos, op]) => {
      if (!el) return;
      if (!animate) el.style.transition = 'none';
      el.style.left = leftPos;
      el.style.width = `${halfW}px`;
      el.style.height = `${height}px`;
      el.style.opacity = op;
      if (!animate) { void el.offsetWidth; el.style.transition = ''; }
    });
  }

  function syncEmptyPeelShadow() {
    const wrapper = document.getElementById('fbe-wrapper');
    if (!wrapper) return;
    wrapper.removeAttribute('data-hide-shadow-left');
    wrapper.removeAttribute('data-hide-shadow-right');
  }

  function setMovingState(flags) {
    const wrapper = document.getElementById('fbe-wrapper');
    const book = document.getElementById('flipbook');
    ['fbe-is-dragging', 'fbe-is-turning', 'fbe-is-flipping'].forEach(cls => {
      const on = Boolean(flags[cls]);
      if (wrapper) wrapper.classList.toggle(cls, on);
      if (book) book.classList.toggle(cls, on);
    });
  }

  function populateSingleBackside(targetPageNum) {
    if (!isMobileMode()) return;
    try {
      const $book = $('#flipbook');
      const turnData = $book.data();
      const tempPage = turnData?.pageObjs?.[0];
      if (!tempPage || !tempPage.length) return;
      const clamped = Math.max(1, Math.min(pages.length, targetPageNum));
      const sourceEl = document.querySelector(`.fbe-page.p${clamped} .main-image, .fbe-page.p${clamped} .p2-main-img, .fbe-page.p${clamped} .p3-side-card img`);
      const backImgSrc = sourceEl ? sourceEl.getAttribute('src') : '';
      tempPage.empty();
      if (backImgSrc) {
        tempPage.html(
          '<div style="position:relative;width:100%;height:100%;overflow:hidden;background:#ffffff;">' +
            `<img src="${esc(backImgSrc)}" style="width:100%;height:100%;object-fit:contain;display:block;transform:scaleX(-1);opacity:0.18;pointer-events:none;" alt="" />` +
            '<div style="position:absolute;inset:0;background:linear-gradient(to right, rgba(255,255,255,0.72), rgba(255,255,255,0.48));pointer-events:none;"></div>' +
          '</div>'
        );
      } else {
        tempPage.html('<div style="width:100%;height:100%;background:linear-gradient(90deg,#f5f7f9,#ffffff);"></div>');
      }
    } catch (_) {}
  }

  function positionEdgeButtons(shiftOverride, animate = true, durationMs = CENTER_MS) {
    const shell = document.querySelector('.book-shell');
    const stage = document.querySelector('.book-stage');
    const left = document.getElementById('previous');
    const right = document.getElementById('next');
    if (!shell || !stage || !left || !right) return;
    const mobileNow = isMobileMode();
    let shiftPct = typeof shiftOverride === 'number' ? shiftOverride : 0;
    if (typeof shiftOverride !== 'number' && !mobileNow) {
      const $book = $('#flipbook');
      if (checkTurnReady($book)) shiftPct = centerShiftForView($book.turn('view'));
    }
    const { width: bookW } = dimensions();
    const stageW = stage.clientWidth;
    const bookOffsetLeft = stage.offsetLeft + Math.max(0, (stageW - bookW) / 2);
    const gap = mobileNow ? 6 : 12;
    const minPad = mobileNow ? 4 : 10;
    const baseLeftPos = Math.max(minPad, bookOffsetLeft - left.offsetWidth - gap);
    const baseRightPos = Math.min(shell.clientWidth - right.offsetWidth - minPad, bookOffsetLeft + bookW + gap);
    const rawShiftPx = mobileNow ? 0 : (shiftPct / 100) * bookW;
    const leftNavX = Math.max(minPad - baseLeftPos, Math.min((shell.clientWidth - left.offsetWidth - minPad) - baseLeftPos, Math.round(rawShiftPx)));
    const rightNavX = Math.max(minPad - baseRightPos, Math.min((shell.clientWidth - right.offsetWidth - minPad) - baseRightPos, Math.round(rawShiftPx)));

    const baseTrans = 'opacity .22s ease, visibility .22s ease, background .18s ease, border-color .18s ease, box-shadow .18s ease';
    const fullTrans = `transform ${durationMs}ms ${CENTER_EASE}, ${baseTrans}`;
    left.style.left = `${baseLeftPos}px`;
    right.style.left = `${baseRightPos}px`;
    left.style.transition = animate && !left.classList.contains('is-hidden') ? fullTrans : baseTrans;
    right.style.transition = animate && !right.classList.contains('is-hidden') ? fullTrans : baseTrans;
    left.style.setProperty('--nav-x', `${leftNavX}px`);
    right.style.setProperty('--nav-x', `${rightNavX}px`);
  }

  function syncNavButtonsVisibility(currentPage, { hideOnly = false } = {}) {
    const atFirst = currentPage <= 1;
    const atLast = currentPage >= pages.length;
    document.querySelectorAll('.js-prev-page').forEach(btn => {
      if (hideOnly && !atFirst) return;
      btn.disabled = atFirst;
      if (!btn.classList.contains('tb-mobile-nav')) {
        btn.classList.toggle('is-hidden', atFirst);
        btn.setAttribute('aria-hidden', String(atFirst));
      }
    });
    document.querySelectorAll('.js-next-page').forEach(btn => {
      if (hideOnly && !atLast) return;
      btn.disabled = atLast;
      if (!btn.classList.contains('tb-mobile-nav')) {
        btn.classList.toggle('is-hidden', atLast);
        btn.setAttribute('aria-hidden', String(atLast));
      }
    });
  }

  const ANIM_ITEM_SELECTOR = [
    '.pc-head',
    '.pc-top-title > h1',
    '.pc-model-plate',
    '.pc-copy > .eyebrow',
    '.pc-copy > h1',
    '.pc-copy > .pc-intro',
    '.pc-copy > .cover-rule',
    '.pc-highlights > li',
    '.pc-stage',
    '.mc10-wedge > *',
    '.mc10-col',
    '.product-heading > *',
    '.p2-zoom-card',
    '.p3-side-card',
    '.p3-desc-block > .p3-prod-title',
    '.p3-desc-block > .p3-prod-desc',
    '.p3-desc-block > .p3-meta-strip',
    '.p4-body > p',
    '.p4-body > h3',
    '.p4-body > h4',
    '.p4-body li',
    '.p5-body > p',
    '.p5-body > h3',
    '.p5-body > h4',
    '.p5-body table',
    '.p5-body table thead',
    '.p5-body table tbody tr',
    '.p5-specs-page .p5-meta-strip',
    '.mtoc-div-head',
    '.mtoc-row',
    '.mtoc-qpill',
    '.cat-intro-lead',
    '.ci-section .ci-subhead',
    '.ci-sol-list li',
    '.ci-chip',
    '.cov-section .ci-subhead',
    '.cov-peer',
    '.about-hero-band',
    '.about-pillar',
    '.about-strip',
    '.qp-top-band',
    '.qp-intro',
    '.quality-item',
    '.qp-strip',
    '.qr-badge',
    '.quick-ref-page > h2',
    '.qr-cat',
    '.qr-frame',
    '.qr-desc',
    '.qr-link',
    '.cb-head > *',
    '.cb-grid > .cb-row',
    '.cb-map-wrap',
    '.cb-foot',
    '.product-footer',
    '.cover-bottom'
  ].join(', ');

  function preparePageAnimTargets() {
    document.querySelectorAll('#flipbook .fbe-page').forEach(leaf => {
      const content = leaf.querySelector('.page-content');
      if (!content) return;
      const items = content.querySelectorAll(ANIM_ITEM_SELECTOR);
      items.forEach((el, idx) => {
        const capped = Math.min(idx, 9);
        el.style.setProperty('--anim-i', String(capped));
        if (el.tagName === 'TR' || el.tagName === 'THEAD') el.setAttribute('data-anim-fade', '1');
        else el.setAttribute('data-anim-item', '1');
      });
    });
  }

  function triggerSpreadEntrance(targetView, { baseDelayMs = 110, durationMs = 360, forceAll = false } = {}) {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    if (typeof Element === 'undefined' || !Element.prototype.animate) return;
    const $b = $('#flipbook');
    const pagesObj = checkTurnReady($b) ? $b.data()?.pageObjs : null;
    const nextList = (Array.isArray(targetView) ? targetView : []).filter(n => n > 0);
    const nextSet = new Set(nextList);
    const prevSet = new Set(lastAnimatedView);

    activePageAnims.forEach(a => { try { a.cancel(); } catch (_) {} });
    activePageAnims = [];

    const resolveLeaf = pNum => {
      if (pagesObj && pagesObj[pNum] && pagesObj[pNum][0]) return pagesObj[pNum][0];
      return document.querySelector(`#flipbook .fbe-page.p${pNum}`);
    };

    const ease = 'cubic-bezier(0.22, 1, 0.36, 1)';
    const itemDur = Math.max(180, durationMs);
    const rowDur = Math.max(160, Math.round(itemDur * 0.84));
    const stepMs = Math.round(30 * (itemDur / 360));

    nextList.forEach(pNum => {
      if (!forceAll && prevSet.has(pNum)) return;
      const leaf = resolveLeaf(pNum);
      if (!leaf) return;
      leaf.querySelectorAll('[data-anim-item], [data-anim-fade]').forEach(el => {
        const iVal = Number(el.style.getPropertyValue('--anim-i')) || 0;
        const delay = baseDelayMs + iVal * stepMs;
        const isFadeOnly = el.hasAttribute('data-anim-fade');
        const keyframes = isFadeOnly
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [{ opacity: 0, transform: 'translate3d(0, 10px, 0)' }, { opacity: 1, transform: 'translate3d(0, 0, 0)' }];
        const anim = el.animate(keyframes, {
          duration: isFadeOnly ? rowDur : itemDur,
          delay,
          easing: ease,
          fill: 'backwards'
        });
        activePageAnims.push(anim);
      });
    });

    lastAnimatedView = nextList;
  }

  function initializeTurn(requestedPageOverride) {
    const { width, height } = dimensions();
    const $book = $('#flipbook');
    const mobileNow = isMobileMode();
    const requestedPage = Number(requestedPageOverride ?? new URLSearchParams(window.location.search).get('page'));
    const startPage = Number.isInteger(requestedPage) && requestedPage >= 1 && requestedPage <= pages.length ? requestedPage : 1;
    prevPageNum = startPage;

    const initialViewEstimate = mobileNow
      ? [startPage]
      : (startPage === 1 ? [0, 1] : (startPage >= pages.length && pages.length % 2 === 0 ? [pages.length, 0] : [startPage - (startPage % 2), startPage + 1 - (startPage % 2)]));
    markSpread(initialViewEstimate);
    syncBookShadows(initialViewEstimate, false);
    applyCenter(initialViewEstimate, false);

    $book.turn({
      width,
      height,
      display: mobileNow ? 'single' : 'double',
      page: startPage,
      pages: pages.length,
      autoCenter: false,
      elevation: 50,
      cornerSize: 100,
      duration: animationPresets.classic.duration,
      gradients: animationPresets.classic.gradients,
      acceleration: animationPresets.classic.acceleration,
      when: {
        start: (e, pageObject, corner) => {
          const curMob = isMobileMode();
          if (curMob && corner) {
            const curP = pageObject?.page || prevPageNum;
            const isLeftCorner = corner.charAt(1) === 'l' || corner === 'tl' || corner === 'bl';
            const isRightCorner = corner.charAt(1) === 'r' || corner === 'tr' || corner === 'br';
            if ((curP <= 1 && isLeftCorner) || (curP >= pages.length && isRightCorner)) {
              e.preventDefault();
              return false;
            }
            const targetP = isLeftCorner ? Math.max(1, curP - 1) : curP;
            populateSingleBackside(targetP);
          }
          if (corner) {
            lastPeelObj = pageObject || null;
            setMovingState({ 'fbe-is-dragging': true, 'fbe-is-turning': true, 'fbe-is-flipping': true });
          }
        },
        end: (e, pageObject, turned) => {
          if (!turned && turnInProgress) return;
          lastPeelObj = null;
          if (!turned) {
            dragNudge = null;
            const $b = $('#flipbook');
            if (checkTurnReady($b)) applyCenter($b.turn('view'), true);
            setMovingState({});
          }
        },
        turning: (e, page, view) => {
          turnInProgress = true;
          playFlipTick();
          if (isMobileMode()) {
            const targetP = page > prevPageNum ? prevPageNum : Math.max(1, page);
            populateSingleBackside(targetP);
          }
          const activeView = view || $book.turn('view', page);
          const dur = $book.turn('options')?.duration ?? CENTER_MS;
          const turnShadowView = isMobileMode()
            ? activeView
            : [
                (activeView[0] > 0 && currentSettledView[0] > 0) ? activeView[0] : 0,
                (activeView[1] > 0 && currentSettledView[1] > 0) ? activeView[1] : 0
              ];
          setMovingState({ 'fbe-is-turning': true, 'fbe-is-flipping': true });
          markSpread(activeView);
          syncBookShadows(turnShadowView, true);
          syncNavButtonsVisibility(page, { hideOnly: true });
          applyCenter(activeView, true, dur);
          autoAlignProductionPages(false);
          const baseDelay = Math.min(110, Math.round(dur * 0.13));
          const itemDur = Math.min(360, Math.max(210, Math.round(dur * 0.43)));
          triggerSpreadEntrance(activeView, { baseDelayMs: baseDelay, durationMs: itemDur });
        },
        turned: (e, page, view) => {
          lastPeelObj = null;
          turnInProgress = false;
          const activeView = view || $book.turn('view');
          currentSettledView = Array.isArray(activeView) ? activeView.slice() : [0, page];
          setMovingState({});
          markSpread(activeView);
          syncBookShadows(activeView, true);
          applyCenter(activeView, true, $book.turn('options')?.duration ?? CENTER_MS);
          updatePageControls(page, activeView);
        }
      }
    });

    if (mobileNow) {
      try {
        $book.find('.turn-page').each(function () {
          if ($(this).data('f')) $(this).flip('hover', false);
        });
      } catch (_) {}
    }

    const requestedPreset = new URLSearchParams(window.location.search).get('animation');
    if (requestedPreset && animationPresets[requestedPreset]) {
      const sel = document.getElementById('animation-choice');
      if (sel) sel.value = requestedPreset;
      changePreset(requestedPreset);
    }

    try {
      const initialView = $book.turn('view');
      currentSettledView = Array.isArray(initialView) ? initialView.slice() : [0, startPage];
      markSpread(initialView);
      syncBookShadows(initialView, false);
      applyCenter(initialView, false);
      autoAlignProductionPages(true);
      triggerSpreadEntrance(initialView, { baseDelayMs: 0, forceAll: true });
    } catch (_) {}
    updatePageControls();
  }

  function alignDetailPagesInRoot(scopeEl, { mobileLayout = false, forceRealign = false } = {}) {
    if (!scopeEl) return;
    const pagesList = Array.from(scopeEl.querySelectorAll('.p4-features-page, .p5-specs-page'));
    if (!pagesList.length) return;
    const minScale = 0.80;
    const fitGroup = group => {
      const unaligned = forceRealign || group.some(pg => {
        const b = pg.querySelector('.p45-body');
        return b && b.clientHeight > 40 && pg.dataset.alignedKey !== `${b.clientWidth}x${b.clientHeight}`;
      });
      if (!unaligned) return;
      group.forEach(pg => {
        pg.style.removeProperty('--p45-k');
        pg.style.removeProperty('--p45-gap');
      });
      let scale = 1;
      while (scale > minScale) {
        const anyOverflow = group.some(pg => {
          const body = pg.querySelector('.p45-body');
          return body && body.clientHeight > 40 && body.scrollHeight > body.clientHeight + 1;
        });
        if (!anyOverflow) break;
        scale = +(scale - 0.03).toFixed(2);
        group.forEach(pg => pg.style.setProperty('--p45-k', String(scale)));
      }
      group.forEach(pg => {
        const b = pg.querySelector('.p45-body');
        if (b && b.clientHeight > 40) pg.dataset.alignedKey = `${b.clientWidth}x${b.clientHeight}`;
      });
    };
    /* Group feature spreads per contiguous features pair so a dense specs table doesn't shrink prose across pages */
    let curFeatGroup = [];
    pagesList.forEach(pg => {
      if (pg.classList.contains('p5-specs-page')) {
        if (curFeatGroup.length) { fitGroup(curFeatGroup); curFeatGroup = []; }
        fitGroup([pg]);
      } else {
        if (!pg.classList.contains('is-cont') && curFeatGroup.length) {
          fitGroup(curFeatGroup);
          curFeatGroup = [];
        }
        curFeatGroup.push(pg);
      }
    });
    if (curFeatGroup.length) fitGroup(curFeatGroup);
    /* Expand row gap cleanly on sparse feature pages so content distributes vertically without overflow */
    const getUsedHeight = body => {
      const last = body.lastElementChild;
      if (!last) return 0;
      return Math.max(0, last.getBoundingClientRect().bottom - body.getBoundingClientRect().top);
    };
    pagesList.forEach(pg => {
      if (!pg.classList.contains('p4-features-page')) return;
      const body = pg.querySelector('.p45-body');
      if (!body || body.clientHeight <= 40 || body.scrollHeight > body.clientHeight + 1) return;
      if (!forceRealign && pg.dataset.gapKey === `${body.clientWidth}x${body.clientHeight}`) return;
      pg.dataset.gapKey = `${body.clientWidth}x${body.clientHeight}`;
      if (getUsedHeight(body) / body.clientHeight < 0.86) {
        let gapMult = 1;
        while (gapMult < 3.4) {
          const next = +(gapMult + 0.15).toFixed(2);
          pg.style.setProperty('--p45-gap', String(next));
          if (body.scrollHeight > body.clientHeight + 1 || getUsedHeight(body) > body.clientHeight - 4) {
            pg.style.setProperty('--p45-gap', String(gapMult));
            break;
          }
          gapMult = next;
          if (getUsedHeight(body) / body.clientHeight >= 0.88) break;
        }
      }
    });
  }

  function autoAlignProductionPages(forceRealign = false) {
    alignDetailPagesInRoot(document.getElementById('flipbook') || document, { mobileLayout: isMobileMode(), forceRealign });
  }

  function updatePageControls(pageOverride, viewOverride) {
    const $book = $('#flipbook');
    if (!checkTurnReady($book)) return;
    const current = typeof pageOverride === 'number' ? pageOverride : $book.turn('page');
    const visible = (Array.isArray(viewOverride) ? viewOverride : $book.turn('view')).filter(page => page > 0);
    const first = visible[0] || current;
    const last = visible[visible.length - 1] || current;

    const mobileNow = isMobileMode();
    if (mobileNow) {
      const wrapper = document.getElementById('fbe-wrapper');
      if (wrapper) {
        let side = 'left';
        if (current >= pages.length) side = 'right';
        else if (current <= 1) side = 'left';
        else if (current < prevPageNum) side = 'right';
        wrapper.setAttribute('data-mobile-shadow', side);
      }
    }
    prevPageNum = current;

    autoAlignProductionPages();
    syncNavButtonsVisibility(current);

    const readout = document.getElementById('tb-page-readout');
    if (readout) {
      readout.textContent = mobileNow || first === last
        ? `${String(current).padStart(2, '0')} / ${String(pages.length).padStart(2, '0')}`
        : `${String(first).padStart(2, '0')}–${String(last).padStart(2, '0')} / ${String(pages.length).padStart(2, '0')}`;
    }

    const fill = document.getElementById('ctrl-progress-fill');
    const slider = document.getElementById('ctrl-progress');
    const pct = pages.length > 1 ? Math.round(((current - 1) / (pages.length - 1)) * 100) : 100;
    if (fill) fill.style.width = `${pct}%`;
    if (slider) slider.setAttribute('aria-valuenow', String(current));

    const firstBtn = document.getElementById('ctrl-first');
    const lastBtn = document.getElementById('ctrl-last');
    if (firstBtn) firstBtn.disabled = current <= 1;
    if (lastBtn) lastBtn.disabled = current >= pages.length;

    const bmKey = `indus_bm_${activeTarget === 'all' ? 'all' : (activeTarget.slug || activeTarget.id)}`;
    try {
      const saved = JSON.parse(localStorage.getItem(bmKey) || '[]');
      const bmBtn = document.getElementById('ctrl-bookmark');
      if (bmBtn) bmBtn.classList.toggle('is-active', saved.includes(current));
    } catch (_) {}

    if (activePopover) renderReaderPopover(activePopover, true);

    const pageCount = document.getElementById('page-count');
    if (pageCount) {
      pageCount.textContent = mobileNow
        ? `Page ${String(current).padStart(2, '0')} of ${String(pages.length).padStart(2, '0')}`
        : first === last
          ? `Page ${String(first).padStart(2, '0')} of ${String(pages.length).padStart(2, '0')}`
          : `Pages ${String(first).padStart(2, '0')}–${String(last).padStart(2, '0')} of ${String(pages.length).padStart(2, '0')}`;
    }

    const jump = document.getElementById('jump');
    const selectedProduct = activeProducts.findIndex((_, index) => {
      const start = productPageNumber(index);
      const productPageCount = productCounts[index] || 1;
      return current >= start && current < start + productPageCount;
    });
    if (jump) jump.value = selectedProduct >= 0 ? String(productPageNumber(selectedProduct)) : '1';

    syncUrlState({
      productParam: activeTarget === 'all' ? 'all' : (activeTarget.slug || String(activeTarget.id)),
      pageParam: current,
      replace: true
    });
  }

  function changePreset(key) {
    const preset = animationPresets[key] || animationPresets.classic;
    const $book = $('#flipbook');
    if (checkTurnReady($book)) {
      $book.turn('options', {
        duration: preset.duration,
        gradients: preset.gradients,
        acceleration: preset.acceleration
      });
    }
    const note = document.getElementById('animation-note');
    if (note) note.textContent = preset.note;
  }

  function applyZoom() {
    const layer = document.getElementById('fbe-zoom-layer');
    const shell = document.getElementById('book-shell');
    const resetBtn = document.getElementById('ctrl-zoom-reset');
    if (zoomScale <= 1) {
      panX = 0;
      panY = 0;
    }
    if (layer) layer.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(${zoomScale})`;
    if (shell) shell.classList.toggle('is-zoomed', zoomScale > 1);
    if (resetBtn) resetBtn.textContent = `${Math.round(zoomScale * 100)}%`;
  }

  function syncBookStageDimensions() {
    const $b = $('#flipbook');
    if (!checkTurnReady($b)) return;
    const mobileNow = isMobileMode();
    const wrapper = document.getElementById('fbe-wrapper');
    if (wrapper) wrapper.setAttribute('data-single-page', String(mobileNow));
    try {
      const targetDisplay = mobileNow ? 'single' : 'double';
      if ($b.turn('display') !== targetDisplay) $b.turn('display', targetDisplay);
    } catch (_) {}
    const size = dimensions();
    $b.turn('size', size.width, size.height);
    const view = $b.turn('view');
    markSpread(view);
    syncBookShadows(view);
    applyCenter(view, false);
    updatePageControls();
  }

  function toggleRelatedRail(forceState) {
    const rail = document.getElementById('related-rail');
    const backdrop = document.getElementById('related-backdrop');
    const toggleBtn = document.getElementById('toggle-related');
    if (!rail) return;
    relatedOpen = typeof forceState === 'boolean' ? forceState : !relatedOpen;
    rail.classList.toggle('is-collapsed', !relatedOpen);
    if (backdrop) backdrop.classList.toggle('is-open', relatedOpen && window.innerWidth < 1150);
    if (toggleBtn) toggleBtn.classList.toggle('is-hidden', relatedOpen);
    if (relatedOpen) requestAnimationFrame(syncRelatedThumbScale);
    setTimeout(syncBookStageDimensions, 280);
  }

  function renderReaderPopover(kind, refreshOnly = false) {
    const pop = document.getElementById('reader-popover');
    const backdrop = document.getElementById('left-backdrop');
    const titleEl = document.getElementById('popover-title');
    const bodyEl = document.getElementById('popover-body');
    if (!pop || !titleEl || !bodyEl) return;

    if (!refreshOnly && activePopover === kind) {
      closeReaderPopover();
      return;
    }

    const wasClosed = !pop.classList.contains('is-open');
    activePopover = kind;
    const $b = $('#flipbook');
    const cur = checkTurnReady($b) ? $b.turn('page') : 1;
    const vis = checkTurnReady($b) ? $b.turn('view') : [cur];

    document.getElementById('ctrl-toc')?.classList.toggle('is-active', kind === 'toc');
    document.getElementById('ctrl-thumbs')?.classList.toggle('is-active', kind === 'thumbs');
    document.getElementById('pop-tab-toc')?.classList.toggle('is-active', kind === 'toc');
    document.getElementById('pop-tab-thumbs')?.classList.toggle('is-active', kind === 'thumbs');

    if (kind === 'toc') {
      titleEl.textContent = `Table of Contents · ${pages.length} Pages`;
      bodyEl.innerHTML = tocEntries.map((entry, idx) => {
        const nextPage = tocEntries[idx + 1]?.page ?? (pages.length + 1);
        const active = cur >= entry.page && cur < nextPage;
        return `<button type="button" class="toc-row ${active ? 'is-active' : ''}" data-jump-page="${entry.page}"><span>${esc(entry.title)}</span><span>Page ${entry.page}</span></button>`;
      }).join('');
    } else if (kind === 'thumbs') {
      titleEl.textContent = `Pages Overview · ${pages.length} Pages`;
      const miniMapThumbHtml = '<div class="cb-map-thumb-gfx" aria-hidden="true"><span>Coimbatore Plant Pin</span></div>';
      const toThumbPageHtml = rawHtml => String(rawHtml || '')
        .replace(/\sid="[^"]*"/gi, '')
        .replace(/<iframe[^>]*class="[^"]*cb-map-frame[^"]*"[^>]*>[\s\S]*?<\/iframe>/gi, miniMapThumbHtml);

      bodyEl.innerHTML = `<div class="page-thumbs-grid">${pages.map((html, idx) => {
        const pageNum = idx + 1;
        const isAct = vis.includes(pageNum);
        const sideCls = idx === 0 ? 'fbe-page--first' : (idx === pages.length - 1 && idx % 2 === 1 ? 'fbe-page--last' : '');
        const cleanHtml = toThumbPageHtml(html);
        return `<button type="button" class="page-thumb-item ${isAct ? 'is-active' : ''}" data-jump-page="${pageNum}">
          <div class="page-thumb-preview" aria-hidden="true">
            <div class="pt-mini-sheet ${sideCls}">${cleanHtml}</div>
          </div>
          <span class="page-thumb-label">Page ${pageNum}</span>
        </button>`;
      }).join('')}</div>`;

      requestAnimationFrame(() => {
        const boxes = bodyEl.querySelectorAll('.page-thumb-preview');
        const refW = boxes[0]?.clientWidth || 100;
        const scale = Math.max(0.12, refW / 540);
        boxes.forEach(box => box.style.setProperty('--pt-scale', scale.toFixed(4)));
      });
    }
    pop.classList.add('is-open');
    if (backdrop) backdrop.classList.toggle('is-open', window.innerWidth < 1150);
    if (wasClosed) setTimeout(syncBookStageDimensions, 280);
  }

  function closeReaderPopover() {
    const pop = document.getElementById('reader-popover');
    const wasOpen = Boolean(pop && pop.classList.contains('is-open'));
    activePopover = null;
    pop?.classList.remove('is-open');
    document.getElementById('left-backdrop')?.classList.remove('is-open');
    ['ctrl-toc', 'ctrl-thumbs', 'pop-tab-toc', 'pop-tab-thumbs'].forEach(id => document.getElementById(id)?.classList.remove('is-active'));
    if (wasOpen) setTimeout(syncBookStageDimensions, 280);
  }

  async function toggleFullscreen() {
    const docTarget = window.top?.document || document;
    const elem = docTarget.documentElement;
    try {
      if (docTarget.fullscreenElement) await docTarget.exitFullscreen();
      else await elem.requestFullscreen();
    } catch (_) {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch (__) {
        showToast('Fullscreen unavailable in this frame');
      }
    }
  }

  function bindBookControls() {
    const previous = () => {
      stopAutoPlay();
      const $b = $('#flipbook');
      if (checkTurnReady($b)) $b.turn('previous');
    };
    const next = () => {
      stopAutoPlay();
      const $b = $('#flipbook');
      if (checkTurnReady($b)) $b.turn('next');
    };
    const goToPage = p => {
      stopAutoPlay();
      const $b = $('#flipbook');
      if (checkTurnReady($b)) $b.turn('page', Math.max(1, Math.min(pages.length, p)));
    };

    document.querySelectorAll('.js-prev-page').forEach(btn => btn.addEventListener('click', previous));
    document.querySelectorAll('.js-next-page').forEach(btn => btn.addEventListener('click', next));
    document.getElementById('jump')?.addEventListener('change', event => goToPage(Number(event.target.value)));
    document.getElementById('animation-choice')?.addEventListener('change', event => changePreset(event.target.value));
    document.getElementById('print')?.addEventListener('click', printCatalogueBook);
    document.getElementById('back-to-shelf')?.addEventListener('click', () => showShelf(true));
    document.getElementById('book-download-pdf')?.addEventListener('click', event => downloadCataloguePdf(activeTarget, event.currentTarget));
    document.getElementById('ctrl-download')?.addEventListener('click', event => downloadCataloguePdf(activeTarget, event.currentTarget));
    document.getElementById('ctrl-print')?.addEventListener('click', printCatalogueBook);

    /* Related Catalogues Side Panel */
    document.getElementById('toggle-related')?.addEventListener('click', () => toggleRelatedRail());
    document.getElementById('ctrl-related-close')?.addEventListener('click', () => toggleRelatedRail(false));
    document.getElementById('related-backdrop')?.addEventListener('click', () => toggleRelatedRail(false));
    const railEl = document.getElementById('related-rail');
    const railList = document.getElementById('related-list');
    const tipEl = document.getElementById('related-tooltip');
    requestAnimationFrame(syncRelatedThumbScale);
    startRelatedAutoScroll();
    railEl?.addEventListener('mouseenter', () => {
      railPaused = true;
      railEl.classList.add('is-hovered');
    });
    railEl?.addEventListener('click', event => {
      const btn = event.target.closest('.related-item');
      if (!btn) return;
      if (tipEl) tipEl.classList.remove('is-visible');
      const key = btn.dataset.relKey;
      if (key === 'all') {
        openCatalogue('all', { pushHistory: true });
        return;
      }
      const matched = allProducts.find(p => (p.slug || String(p.id)) === key);
      if (matched) openCatalogue(matched, { pushHistory: true });
    });
    railEl?.addEventListener('mouseover', event => {
      const btn = event.target.closest('.related-item');
      if (!btn || !tipEl) return;
      const label = btn.dataset.tip;
      if (!label) return;
      const r = btn.getBoundingClientRect();
      tipEl.textContent = label;
      tipEl.style.top = `${Math.round(r.top + r.height / 2)}px`;
      tipEl.style.right = `${Math.round(window.innerWidth - r.left + 10)}px`;
      tipEl.classList.add('is-visible');
    });
    railEl?.addEventListener('mouseleave', () => {
      if (tipEl) tipEl.classList.remove('is-visible');
      railEl.classList.remove('is-hovered');
      if (railList && railList.children.length >= 2) {
        const span = railList.children[1].offsetTop - railList.children[0].offsetTop;
        railScrollY = span > 0 ? railList.scrollTop % span : railList.scrollTop;
      }
      railPaused = false;
    });

    /* Left TOC & Pages Panel */
    document.getElementById('ctrl-toc')?.addEventListener('click', e => { e.stopPropagation(); renderReaderPopover('toc'); });
    document.getElementById('ctrl-thumbs')?.addEventListener('click', e => { e.stopPropagation(); renderReaderPopover('thumbs'); });
    document.getElementById('pop-tab-toc')?.addEventListener('click', () => renderReaderPopover('toc', true));
    document.getElementById('pop-tab-thumbs')?.addEventListener('click', () => renderReaderPopover('thumbs', true));
    document.getElementById('popover-close')?.addEventListener('click', closeReaderPopover);
    document.getElementById('left-backdrop')?.addEventListener('click', closeReaderPopover);
    document.getElementById('popover-body')?.addEventListener('click', e => {
      const targetBtn = e.target.closest('[data-jump-page]');
      if (!targetBtn) return;
      goToPage(Number(targetBtn.dataset.jumpPage));
      if (window.innerWidth < 1150) closeReaderPopover();
    });

    /* Bookmarks, First/Last, Scrubber, Autoplay, Music, Zoom (F+/F-), Share, Fullscreen */
    document.getElementById('ctrl-first')?.addEventListener('click', () => goToPage(1));
    document.getElementById('ctrl-last')?.addEventListener('click', () => goToPage(pages.length));
    document.getElementById('ctrl-progress')?.addEventListener('click', e => {
      const rect = e.currentTarget.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
      goToPage(1 + Math.round(ratio * Math.max(0, pages.length - 1)));
    });

    document.getElementById('ctrl-bookmark')?.addEventListener('click', () => {
      const $b = $('#flipbook');
      if (!checkTurnReady($b)) return;
      const cur = $b.turn('page');
      const bmKey = `indus_bm_${activeTarget === 'all' ? 'all' : (activeTarget.slug || activeTarget.id)}`;
      try {
        const list = JSON.parse(localStorage.getItem(bmKey) || '[]');
        const idx = list.indexOf(cur);
        if (idx >= 0) {
          list.splice(idx, 1);
          showToast(`Bookmark removed from page ${cur}`);
        } else {
          list.push(cur);
          showToast(`Bookmarked page ${cur}`);
        }
        localStorage.setItem(bmKey, JSON.stringify(list));
        document.getElementById('ctrl-bookmark')?.classList.toggle('is-active', idx < 0);
      } catch (_) {}
    });

    document.getElementById('ctrl-autoplay')?.addEventListener('click', () => {
      const btn = document.getElementById('ctrl-autoplay');
      if (autoPlayTimer) {
        stopAutoPlay();
        return;
      }
      if (btn) {
        btn.classList.add('is-active');
        btn.innerHTML = `${SVG_PAUSE}<span>Pause</span>`;
      }
      autoPlayTimer = setInterval(() => {
        const $b = $('#flipbook');
        if (!checkTurnReady($b)) return stopAutoPlay();
        if ($b.turn('page') >= pages.length) {
          stopAutoPlay();
          return;
        }
        $b.turn('next');
      }, 3200);
    });

    ensureFlipAudioPool();
    ensureBgAudio();
    document.getElementById('ctrl-music')?.addEventListener('click', toggleAmbientMusic);
    if (!userPausedMusic) startAmbientMusic();
    document.getElementById('ctrl-zoom-in')?.addEventListener('click', () => {
      zoomScale = Math.min(2, Number((zoomScale + 0.2).toFixed(2)));
      applyZoom();
    });
    document.getElementById('ctrl-zoom-out')?.addEventListener('click', () => {
      zoomScale = Math.max(0.8, Number((zoomScale - 0.2).toFixed(2)));
      applyZoom();
    });
    document.getElementById('ctrl-zoom-reset')?.addEventListener('click', () => {
      zoomScale = 1;
      applyZoom();
    });

    document.getElementById('ctrl-share')?.addEventListener('click', async () => {
      const shareUrl = window.top ? window.top.location.href : window.location.href;
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(shareUrl);
        showToast('Catalogue link copied');
      } catch (_) {
        showToast('Link ready in address bar');
      }
    });

    document.getElementById('ctrl-fullscreen')?.addEventListener('click', toggleFullscreen);

    /* Zoom pan interaction */
    const shellEl = document.getElementById('book-shell');
    if (shellEl) {
      shellEl.addEventListener('dblclick', e => {
        if (e.target.closest('button, a, .thumb, .p2-zoom-card')) return;
        zoomScale = zoomScale > 1 ? 1 : 1.4;
        applyZoom();
      });
      shellEl.addEventListener('mousedown', e => {
        if (zoomScale <= 1 || e.target.closest('button, a, .thumb, .p2-zoom-card')) return;
        panOrigin = { x: e.clientX - panX, y: e.clientY - panY };
        shellEl.classList.add('is-panning');
      });
    }

    /* Live corner-drag centering nudge (matches FlipiBook FlipBookEngine & TurnBook) */
    const book = document.getElementById('flipbook');
    const shiftEl = document.getElementById('fbe-shift');
    const wrapper = document.getElementById('fbe-wrapper');

    const pointX = ev => (ev.touches && ev.touches[0] ? ev.touches[0].clientX : ev.clientX);
    if (book && shiftEl) {
      const onDragMove = ev => {
        if (!dragNudge) return;
        const progress = Math.min(1, Math.max(0, Math.abs(pointX(ev) - dragNudge.pressX) / dragNudge.span));
        shiftEl.style.transition = 'none';
        shiftEl.style.transform = `translate3d(${dragNudge.from + (dragNudge.to - dragNudge.from) * progress}%, 0, 0)`;
      };
      const onDragEnd = () => {
        window.removeEventListener('mousemove', onDragMove, true);
        window.removeEventListener('touchmove', onDragMove, true);
        window.removeEventListener('mouseup', onDragEnd, true);
        window.removeEventListener('touchend', onDragEnd, true);
      };
      const onDragStart = ev => {
        if (isMobileMode()) return;
        const po = lastPeelObj;
        const $b = $('#flipbook');
        if (!po || !po.next || !checkTurnReady($b)) return;
        const curView = $b.turn('view');
        const nextView = $b.turn('view', po.next);
        const from = centerShiftForView(curView);
        const to = centerShiftForView(nextView);
        if (from === to) return;
        const rect = book.getBoundingClientRect();
        dragNudge = { pressX: pointX(ev), from, to, span: Math.max(1, rect.width * 0.85) };
        window.addEventListener('mousemove', onDragMove, true);
        window.addEventListener('touchmove', onDragMove, { capture: true, passive: true });
        window.addEventListener('mouseup', onDragEnd, true);
        window.addEventListener('touchend', onDragEnd, true);
      };
      book.addEventListener('mousedown', onDragStart, true);
      book.addEventListener('touchstart', onDragStart, { capture: true, passive: true });
    }

    if (wrapper) {
      wrapper.addEventListener('mouseleave', () => {
        if (turnInProgress) return;
        const $b = $('#flipbook');
        if (!checkTurnReady($b) || $b.turn('animating')) return;
        $b.find('.turn-page').each(function () {
          const pd = $(this).data('f');
          if (pd && !$(this).flip('isTurning')) {
            try { $(this).flip('hideFoldedPage', true); } catch (_) {}
          }
        });
      });
    }
  }

  function bindGlobalEvents() {
    if (globalEventsBound) return;
    globalEventsBound = true;

    /* Prevent interactive thumbnails/links/zoom cards inside pages from triggering Turn.js corner peels */
    ['mousedown', 'touchstart', 'pointerdown'].forEach(evName => {
      root.addEventListener(evName, event => {
        if (currentMode !== 'book') return;
        if (event.target.closest('.thumb, a, button, select, input, .p2-zoom-card')) {
          if (!event.target.closest('.edge-nav')) event.stopPropagation();
        }
      }, true);
    });

    /* Interactive cursor-tracking product hover zoom + scroll level adjust on Page 2 */
    let activeZoomCard = null;
    const setCardZoom = (card, clientX, clientY, active) => {
      if (!card) return;
      const stage = card.querySelector('.p2-zoom-stage');
      const label = card.querySelector('.p2-zb-label');
      if (!stage) return;
      if (!active) {
        card.classList.remove('is-zooming');
        stage.style.transform = 'scale(1)';
        if (label) label.textContent = 'Hover to zoom · Scroll to adjust';
        if (activeZoomCard === card) activeZoomCard = null;
        return;
      }
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const xPct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
      const yPct = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
      const z = card._zoomScale || 2.2;
      card.classList.add('is-zooming');
      stage.style.transformOrigin = `${xPct.toFixed(2)}% ${yPct.toFixed(2)}%`;
      stage.style.transform = `scale(${z})`;
      if (label) label.textContent = `${z.toFixed(1)}x (Scroll to adjust)`;
      activeZoomCard = card;
    };

    root.addEventListener('pointermove', event => {
      if (currentMode !== 'book') return;
      const card = event.target.closest('.p2-zoom-card');
      if (activeZoomCard && activeZoomCard !== card) setCardZoom(activeZoomCard, 0, 0, false);
      if (!card) return;
      if (event.pointerType === 'touch' && !card.classList.contains('is-zooming')) return;
      card._lastX = event.clientX;
      card._lastY = event.clientY;
      setCardZoom(card, event.clientX, event.clientY, true);
    });

    root.addEventListener('mouseleave', () => {
      if (activeZoomCard) setCardZoom(activeZoomCard, 0, 0, false);
    });

    root.addEventListener('wheel', event => {
      if (currentMode !== 'book') return;
      const card = event.target.closest('.p2-zoom-card');
      if (!card) return;
      event.preventDefault();
      event.stopPropagation();
      const step = event.deltaY < 0 ? 0.2 : -0.2;
      const cur = card._zoomScale || 2.2;
      card._zoomScale = Math.max(1.5, Math.min(4.0, Number((cur + step).toFixed(2))));
      const cx = event.clientX || card._lastX || (card.getBoundingClientRect().left + card.offsetWidth / 2);
      const cy = event.clientY || card._lastY || (card.getBoundingClientRect().top + card.offsetHeight / 2);
      setCardZoom(card, cx, cy, true);
    }, { passive: false, capture: true });

    root.addEventListener('click', event => {
      if (currentMode !== 'book') return;
      const zoomCard = event.target.closest('.p2-zoom-card');
      if (zoomCard) {
        event.stopPropagation();
        if (window.matchMedia?.('(pointer: coarse)').matches) {
          const on = !zoomCard.classList.contains('is-zooming');
          setCardZoom(zoomCard, event.clientX, event.clientY, on);
        }
        return;
      }
      const jumpBtn = event.target.closest('[data-jump-page]');
      if (jumpBtn) {
        event.stopPropagation();
        const pageNum = Number(jumpBtn.dataset.jumpPage);
        const $b = $('#flipbook');
        if (pageNum && checkTurnReady($b)) $b.turn('page', pageNum);
        return;
      }
      const button = event.target.closest('.thumb');
      if (!button) return;
      event.stopPropagation();
      const article = button.closest('[data-product]');
      const product = activeProducts[Number(article.dataset.product)];
      const image = product.localImages[Number(button.dataset.image)];
      article.querySelector('.main-image').src = imagePath(image.file);
      article.querySelector('.main-image').alt = image.alt || stripTags(product.name);
      article.querySelectorAll('.thumb').forEach(item => item.classList.toggle('active', item === button));
    });

    document.addEventListener('click', event => {
      if (currentMode !== 'book' || !activePopover || window.innerWidth >= 1150) return;
      if (!event.target.closest('#reader-popover, #ctrl-toc, #ctrl-thumbs')) closeReaderPopover();
    });

    const syncFsButton = () => {
      const fsDoc = window.top?.document || document;
      document.getElementById('ctrl-fullscreen')?.classList.toggle('is-active', Boolean(fsDoc.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', syncFsButton);
    try {
      if (window.top && window.top !== window) window.top.document.addEventListener('fullscreenchange', syncFsButton);
    } catch (_) {}

    document.addEventListener('keydown', event => {
      if (currentMode !== 'book') return;
      if (event.target.closest('input, select, textarea')) return;
      if (event.key === 'ArrowLeft') {
        stopAutoPlay();
        const $b = $('#flipbook');
        if (checkTurnReady($b)) $b.turn('previous');
      } else if (event.key === 'ArrowRight') {
        stopAutoPlay();
        const $b = $('#flipbook');
        if (checkTurnReady($b)) $b.turn('next');
      } else if (event.key === '+' || event.key === '=') {
        zoomScale = Math.min(2, Number((zoomScale + 0.2).toFixed(2)));
        applyZoom();
      } else if (event.key === '-') {
        zoomScale = Math.max(0.8, Number((zoomScale - 0.2).toFixed(2)));
        applyZoom();
      } else if (event.key === '0') {
        zoomScale = 1;
        applyZoom();
      } else if (event.key === 'f' || event.key === 'F') {
        toggleFullscreen();
      } else if (event.key === 't' || event.key === 'T') {
        renderReaderPopover('toc');
      } else if (event.key === 'm' || event.key === 'M') {
        toggleAmbientMusic();
      } else if (event.key === 'Escape') {
        closeReaderPopover();
      }
    });

    window.addEventListener('resize', () => {
      if (currentMode !== 'book') return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (currentMode !== 'book') return;
        syncBookStageDimensions();
        syncRelatedThumbScale();
        autoAlignProductionPages(true);
      }, 120);
    });

    window.addEventListener('mousemove', e => {
      if (!panOrigin || currentMode !== 'book') return;
      panX = e.clientX - panOrigin.x;
      panY = e.clientY - panOrigin.y;
      applyZoom();
    });
    window.addEventListener('mouseup', () => {
      if (!panOrigin) return;
      panOrigin = null;
      document.getElementById('book-shell')?.classList.remove('is-panning');
    });

    window.addEventListener('popstate', () => routeFromLocation(false));
    window.addEventListener('beforeprint', () => {
      if (currentMode === 'book') populatePrintMount();
    });
  }

  /* === Canonical Exact-Book Print & Multi-Page A4 PDF Exporter === */
  let cachedExportCss = null;
  let cachedFontsCssPromise = null;
  const assetDataUriCache = new Map();

  function getCanonicalExportCss() {
    if (cachedExportCss !== null) return cachedExportCss;
    const chunks = [];
    for (const sheet of Array.from(document.styleSheets || [])) {
      let rules;
      try { rules = sheet.cssRules; } catch (_) { continue; }
      if (!rules) continue;
      for (const rule of Array.from(rules)) {
        if (rule.type === CSSRule.IMPORT_RULE || rule.type === CSSRule.MEDIA_RULE) continue;
        if (rule.cssText) chunks.push(rule.cssText);
      }
    }
    const basePx = chunks.join('\n')
      .replace(/(-?[\d.]+)vw\b/gi, (_, n) => `${(Number(n) * 15.2).toFixed(2)}px`)
      .replace(/(-?[\d.]+)vh\b/gi, (_, n) => `${(Number(n) * 9.8).toFixed(2)}px`);

    const staticOverrides = `
html, body { margin: 0 !important; padding: 0 !important; width: 496px !important; height: 701px !important; background: #ffffff !important; overflow: hidden !important; }
.print-page-frame { position: relative !important; width: 496px !important; height: 701px !important; overflow: hidden !important; background: #ffffff !important; }
.print-page-frame .fbe-inner { position: relative !important; width: 496px !important; height: 701px !important; overflow: hidden !important; }
.print-page-frame .page-content { width: 100% !important; height: 100% !important; position: relative !important; overflow: hidden !important; box-shadow: none !important; }
.print-page-frame .p2-zoom-badge { display: none !important; }
.print-page-frame .cb-map-static { width: 100% !important; height: 100% !important; object-fit: cover !important; object-position: center !important; display: block !important; }
`;
    cachedExportCss = `${basePx}\n${staticOverrides}`;
    return cachedExportCss;
  }

  function blobToDataUri(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('FileReader failed'));
      reader.readAsDataURL(blob);
    });
  }

  async function assetToDataUri(src) {
    if (!src) return '';
    if (src.startsWith('data:')) return src;
    if (assetDataUriCache.has(src)) return assetDataUriCache.get(src);
    const task = (async () => {
      try {
        const res = await fetch(src);
        if (!res.ok) return '';
        const blob = await res.blob();
        return await blobToDataUri(blob);
      } catch (_) {
        return '';
      }
    })();
    assetDataUriCache.set(src, task);
    return task;
  }

  function getEmbeddedGoogleFontsCss() {
    if (cachedFontsCssPromise) return cachedFontsCssPromise;
    cachedFontsCssPromise = (async () => {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 2500);
        const cssUrl = 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Libre+Baskerville:wght@400;700&display=swap';
        const resp = await fetch(cssUrl, { signal: ctrl.signal });
        clearTimeout(timer);
        if (!resp.ok) return '';
        let css = await resp.text();
        const matches = [...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)];
        const urls = [...new Set(matches.map(m => m[1]))];
        const map = new Map();
        await Promise.all(urls.map(async u => {
          try {
            const c2 = new AbortController();
            const t2 = setTimeout(() => c2.abort(), 2000);
            const r2 = await fetch(u, { signal: c2.signal });
            clearTimeout(t2);
            if (!r2.ok) return;
            const b = await r2.blob();
            map.set(u, await blobToDataUri(b));
          } catch (_) {}
        }));
        map.forEach((dataUri, u) => {
          if (dataUri) css = css.split(u).join(dataUri);
        });
        return css.replace(/url\(https?:\/\/[^)]+\)/g, 'url(data:)');
      } catch (_) {
        return '';
      }
    })();
    return cachedFontsCssPromise;
  }

  function cleanPageForStaticExport(rawHtml) {
    const staticMapImg = '<img class="cb-map-static" src="../assets/indus-plant-map.png" alt="Indus Electronics India (P) Ltd. Coimbatore Plant Location">';
    return String(rawHtml || '')
      .replace(/\sid="[^"]*"/gi, '')
      .replace(/\sloading="lazy"/gi, '')
      .replace(/<iframe[^>]*class="[^"]*cb-map-frame[^"]*"[^>]*>[\s\S]*?<\/iframe>/gi, staticMapImg);
  }

  function prepareCanonicalBookPages(rawPages) {
    const exportCss = getCanonicalExportCss();
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-99999px;top:0;width:496px;visibility:hidden;pointer-events:none;z-index:-1;';
    const styleNode = document.createElement('style');
    styleNode.textContent = exportCss;
    host.appendChild(styleNode);

    const frames = rawPages.map(rawHtml => {
      const frame = document.createElement('div');
      frame.className = 'print-page-frame';
      frame.innerHTML = `<div class="fbe-inner">${cleanPageForStaticExport(rawHtml)}</div>`;
      host.appendChild(frame);
      return frame;
    });

    document.body.appendChild(host);
    alignDetailPagesInRoot(host, { mobileLayout: false });
    const preparedHtmlList = frames.map(frame => frame.innerHTML);
    host.remove();
    return preparedHtmlList;
  }

  function populatePrintMount() {
    if (currentMode !== 'book' || !pages.length) return;
    ensurePrintCanonicalStyle();
    const mount = document.getElementById('print-book-mount');
    if (!mount) return;
    root.classList.add('has-print-book');
    const alignedInnerPages = prepareCanonicalBookPages(pages);
    mount.innerHTML = alignedInnerPages
      .map(inner => `<section class="print-sheet"><div class="print-page-frame">${inner}</div></section>`)
      .join('');
  }

  async function printCatalogueBook() {
    if (currentMode !== 'book') {
      window.print();
      return;
    }
    populatePrintMount();
    const mount = document.getElementById('print-book-mount');
    if (mount) {
      const imgs = Array.from(mount.querySelectorAll('img'));
      await Promise.race([
        Promise.all(imgs.map(im => (im.complete ? Promise.resolve() : new Promise(res => {
          im.addEventListener('load', res, { once: true });
          im.addEventListener('error', res, { once: true });
        })))),
        new Promise(res => setTimeout(res, 1800))
      ]);
    }
    window.print();
  }

  function buildPdfFromJpegs(jpegPages, widthPx, heightPx) {
    const W_PT = 595.28;
    const H_PT = 841.89;
    const enc = new TextEncoder();
    const parts = [];
    const offsets = [0];
    let byteLen = 0;

    const pushBytes = bytes => {
      parts.push(bytes);
      byteLen += bytes.length;
    };
    const pushStr = str => pushBytes(enc.encode(str));
    const startObj = id => {
      offsets[id] = byteLen;
      pushStr(`${id} 0 obj\n`);
    };

    pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    const pageIds = jpegPages.map((_, i) => 3 + i * 3);

    startObj(1);
    pushStr('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

    startObj(2);
    pushStr(`<< /Type /Pages /Count ${pageIds.length} /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] >>\nendobj\n`);

    jpegPages.forEach((jpg, i) => {
      const pageId = 3 + i * 3;
      const imgId = 4 + i * 3;
      const streamId = 5 + i * 3;
      const drawCmd = `q ${W_PT} 0 0 ${H_PT} 0 0 cm /Im${i} Do Q`;

      startObj(pageId);
      pushStr(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W_PT} ${H_PT}] /Resources << /XObject << /Im${i} ${imgId} 0 R >> >> /Contents ${streamId} 0 R >>\nendobj\n`);

      startObj(imgId);
      pushStr(`<< /Type /XObject /Subtype /Image /Width ${widthPx} /Height ${heightPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`);
      pushBytes(jpg);
      pushStr('\nendstream\nendobj\n');

      startObj(streamId);
      pushStr(`<< /Length ${drawCmd.length} >>\nstream\n${drawCmd}\nendstream\nendobj\n`);
    });

    const xrefOffset = byteLen;
    const totalObjs = 3 + jpegPages.length * 3;
    pushStr(`xref\n0 ${totalObjs}\n0000000000 65535 f \n`);
    for (let id = 1; id < totalObjs; id++) {
      pushStr(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
    }
    pushStr(`trailer\n<< /Size ${totalObjs} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
  }

  function canvasToJpegBytes(canvas) {
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    const bin = atob(dataUrl.split(',')[1]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  async function serializePageWithEmbeddedImages(innerHtml) {
    const wrap = document.createElementNS('http://www.w3.org/1999/xhtml', 'div');
    wrap.setAttribute('class', 'print-page-frame');
    wrap.innerHTML = innerHtml;

    const imgs = Array.from(wrap.querySelectorAll('img'));
    await Promise.all(imgs.map(async img => {
      const primary = img.getAttribute('src') || '';
      const onerr = img.getAttribute('onerror') || '';
      img.removeAttribute('onerror');
      img.removeAttribute('loading');
      let dataUri = await assetToDataUri(primary);
      if (!dataUri && onerr) {
        const m = onerr.match(/this\.src\s*=\s*['"]([^'"]+)['"]/i);
        if (m && m[1]) dataUri = await assetToDataUri(m[1]);
      }
      if (dataUri) img.setAttribute('src', dataUri);
      else img.style.visibility = 'hidden';
    }));

    return new XMLSerializer().serializeToString(wrap);
  }

  async function renderCanonicalPageToJpeg(canvas, ctx, innerHtml, styleText) {
    const W = 1240;
    const H = 1754;
    const xhtmlStr = await serializePageWithEmbeddedImages(innerHtml);
    const safeCss = styleText.replace(/\]\]>/g, ']]]]><![CDATA[>');
    const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 496 701"><defs><style type="text/css"><![CDATA[${safeCss}]]></style></defs><foreignObject x="0" y="0" width="496" height="701">${xhtmlStr}</foreignObject></svg>`;
    const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;

    await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = async () => {
        try {
          if (typeof img.decode === 'function') await img.decode().catch(() => {});
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, W, H);
          ctx.drawImage(img, 0, 0, W, H);
          resolve();
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = () => reject(new Error('SVG foreignObject rasterization failed'));
      img.src = svgDataUrl;
    });

    return canvasToJpegBytes(canvas);
  }

  async function downloadCataloguePdf(target, triggerBtn) {
    const slug = target === 'all' ? 'indus-complete' : (target.slug || `product-${target.id}`);
    const origHtml = triggerBtn ? triggerBtn.innerHTML : '';
    if (triggerBtn) {
      triggerBtn.disabled = true;
      triggerBtn.innerHTML = '<span>Preparing…</span>';
    }

    try {
      const bundle = target === 'all'
        ? buildMasterCatalogueData(allProducts)
        : buildSingleProductCatalogueData(target, Math.max(0, allProducts.indexOf(target)));

      const preparedInnerPages = prepareCanonicalBookPages(bundle.pages);
      const fontsCss = await getEmbeddedGoogleFontsCss();
      const exportCss = `${fontsCss}\n${getCanonicalExportCss()}`;

      const canvas = document.createElement('canvas');
      canvas.width = 1240;
      canvas.height = 1754;
      const ctx = canvas.getContext('2d');

      const allJpegs = [];
      for (let i = 0; i < preparedInnerPages.length; i++) {
        if (triggerBtn) {
          triggerBtn.innerHTML = `<span>PDF ${i + 1}/${preparedInnerPages.length}</span>`;
        }
        allJpegs.push(await renderCanonicalPageToJpeg(canvas, ctx, preparedInnerPages[i], exportCss));
        if (i % 3 === 2) await new Promise(r => setTimeout(r, 0));
      }

      const blob = buildPdfFromJpegs(allJpegs, 1240, 1754);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${slug}-catalogue.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (_) {
      const targetParam = target === 'all' ? 'all' : (target.slug || String(target.id));
      openCatalogue(target, { pushHistory: true, autoprint: true });
      syncUrlState({ productParam: targetParam, replace: true });
    } finally {
      if (triggerBtn) {
        triggerBtn.disabled = false;
        triggerBtn.innerHTML = origHtml;
      }
    }
  }

  function routeFromLocation(push = false) {
    const params = new URLSearchParams(window.location.search);
    const productParam = params.get('product');
    const pageParam = params.has('page') ? Number(params.get('page')) : null;
    const autoprint = params.get('autoprint') === '1';

    if (productParam === 'all' || (!productParam && Number.isInteger(pageParam) && pageParam > 0)) {
      openCatalogue('all', { requestedPage: pageParam, pushHistory: push, autoprint });
      return;
    }

    if (productParam) {
      const matched = allProducts.find(p => p.slug === productParam || String(p.id) === productParam);
      if (matched) {
        openCatalogue(matched, { requestedPage: pageParam, pushHistory: push, autoprint });
        return;
      }
    }

    showShelf(push);
  }

  try {
    if (!window.jQuery || !window.jQuery.fn.turn) throw new Error('FlipiBook Turn.js engine did not load.');
    if (window.INDUS_CATALOGUE?.products) {
      const catRank = p => {
        const cat = (p.categories?.[0]?.name || '').toLowerCase();
        if (cat.includes('production')) return 0;
        if (cat.includes('energy')) return 1;
        return 2;
      };
      allProducts = [...window.INDUS_CATALOGUE.products].sort((a, b) => catRank(a) - catRank(b));
      bindGlobalEvents();
      routeFromLocation(false);
    } else {
      throw new Error('Catalogue data file was not loaded.');
    }
  } catch (error) {
    root.innerHTML = `<div class="error"><strong>Catalogue could not be opened.</strong><br>${esc(error && (error.stack || error.message) || String(error))}</div>`;
  }
})();
