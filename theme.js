/* Home Delights redesign: carousels + scroll motion. Runs after app.js and uses its data and cart. */
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const EXTRA = {
    en: { ann_1: "🚚 Delivery: ₹90 in Andhra Pradesh, ₹120 to other states", ann_2: "🌿 Freshly handmade only after you order", ann_3: "🏺 No chemical preservatives, no palm oil", search_for: "Search for", ring_tag: "SHOP THE FAVOURITES", ring_title: "Pick a flavour. Give it a spin.", ring_all: "View all categories →", ring_hint: "Drag or use the arrows · tap a card to bring it forward",
      from: "From", view: "View", add: "Add +", box_tag: "MIX & MATCH", box_title: "Fill your own Ammamma box <i>with the taste of home</i>", box_1: "Pick your favourites", box_2: "Add them to your box", box_3: "Order on WhatsApp", box_cta: "Start my box →", why_tag: "OUR KITCHEN", why_title: "Why it tastes like home", bulk_title: "Ordering for a wedding or a function?", bulk_desc: "Tell us what you need on WhatsApp and we'll help you plan it.", bulk_cta: "Chat with us →", rev_tab: "Customer Reviews" },
    te: { ann_1: "🚚 డెలివరీ: ఆంధ్రప్రదేశ్ ₹90, ఇతర రాష్ట్రాలు ₹120", ann_2: "🌿 మీరు ఆర్డర్ చేశాకే తాజాగా తయారీ", ann_3: "🏺 రసాయనాలు లేవు, పామాయిల్ లేదు", search_for: "వెతకండి:", ring_tag: "అందరికీ ఇష్టమైనవి", ring_title: "మీకు నచ్చిన రుచిని ఎంచుకోండి", ring_all: "అన్ని విభాగాలు →", ring_hint: "జరపండి లేదా బాణాలు వాడండి",
      from: "ధర", view: "చూడండి", add: "చేర్చు +", box_tag: "మీ ఎంపిక", box_title: "మీ అమ్మమ్మ బాక్స్ నింపండి, <i>ఇంటి రుచులతో</i>", box_1: "నచ్చినవి ఎంచుకోండి", box_2: "బాక్స్‌లో చేర్చండి", box_3: "వాట్సాప్‌లో ఆర్డర్ చేయండి", box_cta: "మొదలుపెట్టండి →", why_tag: "మా వంటిల్లు", why_title: "ఇంటి రుచి ఎందుకంటే", bulk_title: "పెళ్ళి లేదా ఫంక్షన్ కోసం ఆర్డర్ చేస్తున్నారా?", bulk_desc: "మీకు కావలసినవి వాట్సాప్‌లో చెప్పండి, మేము సహాయం చేస్తాము.", bulk_cta: "చాట్ చేయండి →", rev_tab: "రివ్యూలు" },
    hi: { ann_1: "🚚 डिलीवरी: आंध्र प्रदेश ₹90, अन्य राज्य ₹120", ann_2: "🌿 ऑर्डर के बाद ही ताज़ा बनाया जाता है", ann_3: "🏺 कोई केमिकल नहीं, पाम ऑयल नहीं", search_for: "खोजें:", ring_tag: "सबकी पसंद", ring_title: "अपना पसंदीदा स्वाद चुनें", ring_all: "सभी श्रेणियाँ →", ring_hint: "खींचें या तीर का उपयोग करें",
      from: "मात्र", view: "देखें", add: "जोड़ें +", box_tag: "अपनी पसंद", box_title: "अपना बॉक्स भरें <i>घर के स्वाद से</i>", box_1: "पसंदीदा चुनें", box_2: "बॉक्स में जोड़ें", box_3: "व्हाट्सएप पर ऑर्डर करें", box_cta: "शुरू करें →", why_tag: "हमारी रसोई", why_title: "घर जैसा स्वाद क्यों", bulk_title: "शादी या समारोह के लिए ऑर्डर?", bulk_desc: "व्हाट्सएप पर अपनी ज़रूरत बताएं, हम मदद करेंगे।", bulk_cta: "चैट करें →", rev_tab: "ग्राहक समीक्षाएं" }
  };
  for (const l in EXTRA) Object.assign(TRANSLATIONS[l], EXTRA[l]);
  const lang = () => AppState.currentLang || "en";
  const t = (k) => TRANSLATIONS[lang()][k] || TRANSLATIONS.en[k];
  const find = (id) => PICKLE_PRODUCTS.find((p) => p.id === id);
  const nameOf = (p) => PRODUCT_TRANSLATIONS[p.id]?.[lang()]?.title || p.title;
  const thumb = (p) => `./thumbs/${p.id}.jpg`;
  const add = (p) => addToCart(p.id, p.weights[0].size, p.weights[0].price);
  const replay = (el) => { el.classList.remove("swap"); void el.offsetWidth; el.classList.add("swap"); };

  /* One engine for both carousels: eased position, drag, dots, pauses off-screen. */
  function carousel(stage, count, place, onChange, auto, ease = .085) {
    let pos = 0, goal = 0, raf = 0, seen = false, drag = null, last = -1, hover = false, moved = false;
    const wrap = (d) => ((d % count) + count * 1.5) % count - count / 2;
    const paint = () => {
      for (let i = 0; i < count; i++) place(i, wrap(i - pos));
      const c = ((Math.round(goal) % count) + count) % count;
      if (c !== last) { last = c; onChange(c); }
    };
    const tick = () => {
      const d = goal - pos;
      pos = calm || Math.abs(d) < .001 ? goal : pos + d * (drag ? .35 : ease);
      paint();
      raf = pos !== goal && seen ? requestAnimationFrame(tick) : 0;
    };
    const go = (g) => { goal = g; if (!seen) { pos = g; paint(); } else if (!raf) raf = requestAnimationFrame(tick); };
    stage.addEventListener("pointerdown", (e) => { if (e.button) return; moved = false; drag = { x: e.clientX, g: goal, id: e.pointerId }; });
    window.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 8) moved = true;
      if (moved) go(drag.g - dx / 190);
    });
    const end = (e) => { if (drag && e.pointerId === drag.id) { drag = null; go(Math.round(goal)); } };
    window.addEventListener("pointerup", end); window.addEventListener("pointercancel", end);
    stage.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    stage.addEventListener("mouseenter", () => hover = true); stage.addEventListener("mouseleave", () => hover = false);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && pos !== goal && !raf) raf = requestAnimationFrame(tick); }).observe(stage);
    if (auto && !calm) setInterval(() => { if (seen && !hover && !drag && !document.hidden && !stage.contains(document.activeElement)) go(goal + 1); }, auto);
    paint();
    return { step: (n) => go(Math.round(goal) + n), to: (i) => go(Math.round(goal) + Math.round(wrap(i - Math.round(goal)))), refresh: () => { last = -1; paint(); } };
  }
  const dots = (box, items, api) => {
    box.innerHTML = items.map((p) => `<button type="button" aria-label="${safeEscape(p.title)}"></button>`).join("");
    $$("button", box).forEach((b, i) => b.addEventListener("click", () => api().to(i)));
    return (i) => $$("button", box).forEach((b, k) => b.classList.toggle("on", k === i));
  };

  /* Hero: jars orbiting on an ellipse */
  const jarItems = ["mango-pickle", "chicken-boneless", "gongura-pickle", "prawns-pickle", "pandumirchi-pickle", "natu-kodi-pickle"].map(find).filter(Boolean);
  const stage = $("#jarStage"); let jarApi, current = jarItems[0];
  const jarBox = $("#jars");
  jarBox.innerHTML = jarItems.map((p) => `<div class="jar"><span class="jar-lid"></span><span class="jar-glass" style="background-image:url('${thumb(p)}')"></span><span class="jar-label"><img src="./logo.jpg" alt=""><b></b><small>HOME DELIGHTS</small></span></div>`).join("");
  const jars = $$(".jar", jarBox), jarDots = dots($("#jarDots"), jarItems, () => jarApi);
  jarApi = carousel(stage, jars.length, (i, d) => {
    const a = d / jars.length * Math.PI * 2, z = (Math.cos(a) + 1) / 2, r = Math.min(stage.clientWidth * .37, 270);
    jars[i].style.transform = `translate(${Math.sin(a) * r}px, ${(z - 1) * 46}px) scale(${.42 + z * .58}) rotate(${Math.sin(a) * 5}deg)`;
    jars[i].style.zIndex = Math.round(z * 100); jars[i].style.opacity = Math.min(1, .35 + z * .9);
  }, (i) => {
    current = jarItems[i]; jarDots(i);
    const n = $("#jarName"); n.textContent = nameOf(current); replay(n);
    $("#jarPrice").textContent = `${t("from")} ₹${current.weights[0].price}`;
  }, 1500, .15); // jar speed: ms between moves, then glide speed (higher = faster)
  jars.forEach((j, i) => j.addEventListener("click", () => jarApi.to(i)));
  $("#jarView").addEventListener("click", () => openQuickView(current.id));
  $("#jarAdd").addEventListener("click", () => add(current));

  /* Shop ring: cards on a 3D arc */
  const ringItems = ["prawns-pickle", "special-dry-fruits-laddu", "gongura-chicken", "dry-fruits-putharekulu", "pachimirchi-chintakaya-pickle", "mutton-pickle", "masala-cashew", "kobbari-ariselu", "garlic-cashew-pickle", "kandi-podi", "natu-kodi-boneless"].map(find).filter(Boolean);
  const CAT = { "veg-pickles": "cat_veg", "nonveg-pickles": "cat_nonveg", "pindi-vantalu": "cat_sweets", "hot-snacks": "cat_snacks", podis: "cat_podis" };
  const ring = $("#ringStage"); let ringApi, front = 0;
  ring.innerHTML = ringItems.map((p) => `<article class="ring-card"><span class="ring-badge">${safeEscape(p.badge)}</span><img src="${thumb(p)}" alt="${safeEscape(p.title)}" draggable="false"><div class="ring-body"><small></small><h3></h3><div class="ring-foot"><strong></strong><button type="button" class="pill solid"></button></div></div></article>`).join("");
  const cards = $$(".ring-card", ring), ringDots = dots($("#ringDots"), ringItems, () => ringApi);
  ringApi = carousel(ring, cards.length, (i, d) => {
    const s = Math.sign(d), m = Math.abs(d), gap = innerWidth < 769 ? 150 : 205, c = cards[i].style;
    c.transform = `translateX(${s * (Math.min(m, 1) * (gap + 26) + Math.max(0, m - 1) * gap * .82)}px) translateZ(${-m * 125}px) rotateY(${-s * Math.min(m * 24, 58)}deg)`;
    c.zIndex = 50 - Math.round(m * 10); c.opacity = Math.max(0, Math.min(1, 4.6 - m)); c.visibility = m > 4.6 ? "hidden" : "";
  }, (i) => { front = i; ringDots(i); cards.forEach((c, k) => { $("button", c).tabIndex = k === i ? 0 : -1; }); }, 4200);
  cards.forEach((c, i) => c.addEventListener("click", (e) => {
    if (i !== front) ringApi.to(i);
    else if (e.target.closest("button")) add(ringItems[i]);
    else openQuickView(ringItems[i].id);
  }));
  $("#ringPrev").addEventListener("click", () => ringApi.step(-1)); $("#ringNext").addEventListener("click", () => ringApi.step(1));
  ring.addEventListener("keydown", (e) => { if (e.target === ring) { if (e.key === "ArrowLeft") ringApi.step(-1); if (e.key === "ArrowRight") ringApi.step(1); if (e.key === "Enter") openQuickView(ringItems[front].id); } });
  addEventListener("resize", () => { jarApi.refresh(); ringApi.refresh(); });

  /* Headlines: wrap each word so it can rise from behind a mask */
  function split(el) {
    if ($(".w", el)) return;
    let i = 0; const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
    while (walk.nextNode()) nodes.push(walk.currentNode);
    nodes.forEach((n) => {
      const f = document.createDocumentFragment();
      n.data.split(/(\s+)/).forEach((w) => {
        if (!w.trim()) return f.append(w ? " " : "");
        const o = document.createElement("span"), s = document.createElement("span");
        o.className = "w"; s.style.setProperty("--i", i++); s.textContent = w; o.append(s); f.append(o);
      });
      n.replaceWith(f);
    });
  }
  const HEADS = ".hero-title, .section-title, .t-title, .top-categories-title";
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target); e.target.classList.add("in");
    if (e.target.matches(".stat-box")) countUp($("h3", e.target));
  }), { threshold: .15, rootMargin: "0px 0px -6% 0px" });
  function countUp(h) {
    const m = h.textContent.match(/^(\d+)%$/); if (!m || calm || +m[1] === 0) return;
    const t0 = performance.now(), n = +m[1];
    (function f(now) { const k = Math.min(1, Math.max(0, now - t0) / 1200); h.textContent = Math.round(n * (1 - (1 - k) ** 3)) + "%"; if (k < 1) requestAnimationFrame(f); })(t0);
  }

  /* Text that depends on the language */
  function localise() {
    jars.forEach((j, i) => $("b", j).textContent = nameOf(jarItems[i]));
    cards.forEach((c, i) => {
      const p = ringItems[i];
      $("small", c).textContent = getCategoryName({ id: p.category, i18nKey: CAT[p.category] });
      $("h3", c).textContent = nameOf(p); $("strong", c).textContent = `${t("from")} ₹${p.weights[0].price}`; $("button", c).textContent = t("add");
      $(".ring-badge", c).textContent = PRODUCT_TRANSLATIONS[p.id]?.[lang()]?.badge || p.badge;
    });
    $$(HEADS).forEach(split); jarApi.refresh(); rotateText();
  }
  let tickN = 0;
  function rotateText() {
    const a = $("#annText"); a.textContent = t(`ann_${tickN % 3 + 1}`); replay(a);
    const s = $("#searchPill em"); s.textContent = `${t("search_for")} “${nameOf(ringItems[tickN % ringItems.length])}”`; replay(s);
  }
  if (!calm) setInterval(() => { if (!document.hidden) { tickN++; rotateText(); } }, 3600);
  $("#searchPill").addEventListener("click", () => openCategoryView("search"));

  const base = window.applyLanguage;
  window.applyLanguage = function (l) { base(l); localise(); };

  /* Reviews strip: click or tap to pause, again to resume */
  $("#customerReviewsGrid").addEventListener("click", (e) => { if (!e.target.closest("button, a")) e.currentTarget.classList.toggle("paused"); });

  /* Kitchen rituals: progress line follows the scroll */
  const steps = $(".ritual-steps"), stepEls = $$(".ritual-step");
  let queued = false;
  const line = () => {
    queued = false;
    const r = steps.getBoundingClientRect(), p = calm ? 1 : Math.max(0, Math.min(1, (innerHeight * .7 - r.top) / r.height));
    steps.style.setProperty("--p", p);
    stepEls.forEach((s, i) => s.classList.toggle("lit", p > (i + .25) / stepEls.length));
  };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(line); } }, { passive: true });

  document.addEventListener("DOMContentLoaded", () => {
    localise(); line();
    $$(HEADS).forEach((e) => io.observe(e));
    [".hero-metrics .metric-item", ".top-categories-grid", ".trust-card", ".ritual-step", ".stat-box", ".faq-item", ".dish-selector", ".pairing-display-card", ".box-steps li", ".hero-menu-card", ".heritage-media", ".bulk", ".newsletter-card", ".footer-col", ".reviews-grid"].forEach((s) =>
      $$(s).forEach((e, i) => { e.classList.add("rv"); e.style.setProperty("--i", i % 6); io.observe(e); }));
    $$(".fan").forEach((e) => io.observe(e));
  });
})();
