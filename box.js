/* "Start my box": pick 3 jars, watch them fly into the tray, add all three to the cart at normal menu prices. */
(() => {
  const SIZE = 3, TILT = [0, -9, 9];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const TEXT = {
    en: { bx_title: "Fill your box <i>with 3 favourites</i>", bx_drop: "Your jars land here", bx_some: "{n} of 3 in your box", bx_full: "Box ready!", bx_more: "Pick {n} more", bx_add: "Add box to cart", bx_note: "Mix any 3, repeats welcome. Normal menu prices.", bx_hint: "Tap a jar, or drag it into the tray", bx_done: "Your box of 3 is in the cart! 🎁" },
    te: { bx_title: "మీ బాక్స్ నింపండి <i>3 ఇష్టమైన రుచులతో</i>", bx_drop: "మీ జాడీలు ఇక్కడికి వస్తాయి", bx_some: "బాక్స్‌లో 3లో {n}", bx_full: "బాక్స్ సిద్ధం!", bx_more: "ఇంకా {n} ఎంచుకోండి", bx_add: "బాక్స్‌ను కార్ట్‌లో చేర్చండి", bx_note: "ఏవైనా 3 ఎంచుకోండి. సాధారణ మెనూ ధరలే.", bx_hint: "జాడీని నొక్కండి లేదా ట్రేలోకి లాగండి", bx_done: "మీ బాక్స్ కార్ట్‌లో చేరింది! 🎁" },
    hi: { bx_title: "अपना बॉक्स भरें <i>3 पसंदीदा स्वादों से</i>", bx_drop: "आपके जार यहाँ आएंगे", bx_some: "बॉक्स में 3 में से {n}", bx_full: "बॉक्स तैयार!", bx_more: "{n} और चुनें", bx_add: "बॉक्स कार्ट में डालें", bx_note: "कोई भी 3 चुनें। सामान्य मेनू कीमतें।", bx_hint: "जार पर टैप करें या ट्रे में खींचें", bx_done: "आपका बॉक्स कार्ट में है! 🎁" }
  };
  const lang = () => AppState.currentLang || "en";
  const t = (k, n) => TEXT[lang()][k].replace("{n}", n);
  const nameOf = (p) => PRODUCT_TRANSLATIONS[p.id]?.[lang()]?.title || p.title;
  const thumb = (p) => `./thumbs/${p.id}.jpg`;
  // Only items sold by weight fit a jar (Putharekulu boxes and Bobbatlu pieces do not)
  const JARS = PICKLE_PRODUCTS.filter((p) => p.weights.some((w) => w.size === "500g"));
  const SIZES = ["250g", "500g", "1kg"];
  const price = (p) => p.weights.find((w) => w.size === size).price;

  let slots = Array(SIZE).fill(null), cat = "veg-pickles", size = "500g", dragged = null, busy = false;
  const dlg = document.createElement("dialog");
  dlg.className = "bx"; dlg.setAttribute("aria-labelledby", "bxTitle");
  dlg.innerHTML = `<div class="bx-card">
    <button type="button" class="bx-close" aria-label="Close">✕</button>
    <div class="bx-pick"><h2 id="bxTitle"></h2><div class="bx-row" data-row="cat"></div><div class="bx-row" data-row="size"></div><ul class="bx-grid"></ul></div>
    <div class="bx-side"><div class="bx-tray">${TILT.map((r) => `<div class="bx-slot" style="--r:${r}deg"></div>`).join("")}<span class="bx-label" aria-live="polite"></span></div>
      <button type="button" class="bx-cta"></button><p class="bx-note"></p></div></div>`;
  document.body.append(dlg);
  const $ = (s) => dlg.querySelector(s), tray = $(".bx-tray"), slotEls = [...dlg.querySelectorAll(".bx-slot")], grid = $(".bx-grid"), cta = $(".bx-cta");

  function drawGrid() {
    $('[data-row="cat"]').innerHTML = TOP_CATEGORIES.map((c) => `<button type="button" class="bx-chip" data-cat="${c.id}" aria-pressed="${c.id === cat}">${safeEscape(getCategoryName(c))}</button>`).join("");
    $('[data-row="size"]').innerHTML = SIZES.map((s) => `<button type="button" class="bx-chip" data-size="${s}" aria-pressed="${s === size}">${s}</button>`).join("");
    grid.innerHTML = JARS.filter((p) => p.category === cat).map((p, i) => `<li><button type="button" class="bx-jar" data-id="${p.id}" style="--i:${Math.min(i, 12)}" draggable="${mouse}"><span class="bx-frame"><img class="bx-art" src="${thumb(p)}" alt="" draggable="false"><span class="bx-plus"></span></span>${safeEscape(nameOf(p))}<b></b></button></li>`).join("");
    drawState();
  }
  function drawState() {
    const picked = slots.filter(Boolean), n = picked.length, full = n === SIZE;
    grid.querySelectorAll(".bx-jar").forEach((b) => {
      const p = JARS.find((x) => x.id === b.dataset.id), c = picked.filter((x) => x.id === p.id).length;
      b.classList.toggle("on", c > 0); b.querySelector(".bx-plus").textContent = c || "+"; b.querySelector("b").textContent = `₹${price(p)}`;
    });
    slotEls.forEach((el, i) => {
      const p = slots[i], key = p ? p.id : "";
      if (el.dataset.key === key) return;
      el.dataset.key = key; el.classList.toggle("filled", !!p);
      el.innerHTML = p ? `<img src="${thumb(p)}" alt="${safeEscape(nameOf(p))}"><button type="button" data-out="${i}" aria-label="Remove ${safeEscape(nameOf(p))}">✕</button>` : i + 1;
    });
    tray.classList.toggle("has", n > 0); tray.classList.toggle("full", full);
    $(".bx-label").textContent = full ? t("bx_full") : n ? t("bx_some", n) : t("bx_drop");
    const sum = picked.reduce((a, p) => a + price(p), 0);
    cta.textContent = (full ? t("bx_add") : t("bx_more", SIZE - n)) + (n ? ` · ₹${sum}` : "");
    cta.classList.toggle("ready", full); cta.disabled = !full;
    $(".bx-note").textContent = n ? t("bx_note") : t("bx_hint");
  }

  /* Jar flies up in an arc, tilts, then lands in its slot with a little pop */
  function fly(img, slot, i) {
    const a = img.getBoundingClientRect(), r = `rotate(${TILT[i]}deg)`;
    slot.style.transform = "none"; const b = slot.getBoundingClientRect(); slot.style.transform = "";
    const c = img.cloneNode(); c.className = "bx-fly";
    Object.assign(c.style, { left: a.left + "px", top: a.top + "px", width: a.width + "px", height: a.height + "px" });
    dlg.append(c); slot.classList.add("flying");
    const s = b.width / a.width, x = b.left - a.left, y = b.top - a.top, lift = 70 + Math.min(100, Math.abs(x) * .16);
    // Rotation turns around the corner, so shift the end point to keep the jar centred on its slot
    const q = TILT[i] * Math.PI / 180, w = b.width / 2, h = b.height / 2;
    const ex = x + w - (w * Math.cos(q) - h * Math.sin(q)), ey = y + h - (w * Math.sin(q) + h * Math.cos(q));
    const land = () => {
      c.remove(); slot.classList.remove("flying");
      slot.animate([{ transform: `${r} scale(1.14)` }, { transform: `${r} scale(.96)`, offset: .6 }, { transform: r }], { duration: 280, easing: "ease-out" });
    };
    c.animate([{ transform: "translate(0,0) scale(1) rotate(0deg)" },
      { transform: `translate(${x * .45}px, ${Math.min(y, 0) * .45 - lift}px) scale(${(1 + s) / 2 * 1.12}) rotate(${TILT[i] - 14}deg)`, offset: .45 },
      { transform: `translate(${ex}px, ${ey}px) scale(${s}) rotate(${TILT[i]}deg)` }], { duration: 620, easing: "cubic-bezier(.45,.05,.4,1)" }).finished.then(land, land);
  }
  function pick(btn) {
    if (busy) return;
    const i = slots.indexOf(null);
    if (i < 0) { if (!calm) tray.animate([0, -9, 9, -5, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 360 }); return; }
    slots[i] = JARS.find((p) => p.id === btn.dataset.id);
    drawState();
    if (!calm) fly(btn.querySelector(".bx-art"), slotEls[i], i);
  }

  async function addBox() {
    if (busy || slots.includes(null)) return;
    busy = true;
    const say = window.showToast; window.showToast = () => {}; // one message for the box, not three
    try { slots.forEach((p) => addToCart(p.id, size, price(p))); } finally { window.showToast = say; }
    if (!calm) {
      const cart = [...document.querySelectorAll("#cartTrigger, #mobNavCart")].map((e) => e.getBoundingClientRect()).find((r) => r.width) || { left: innerWidth - 60, top: 20, width: 40, height: 40 };
      const b = tray.getBoundingClientRect(), x = cart.left + cart.width / 2 - b.left - b.width / 2, y = cart.top + cart.height / 2 - b.top - b.height / 2;
      const card = $(".bx-card"); card.style.overflow = "visible";
      await tray.animate([{ transform: "none" }, { transform: "scale(.86)", offset: .25 }, { transform: `translate(${x}px, ${y}px) scale(.06) rotate(20deg)`, opacity: .4 }], { duration: 620, easing: "cubic-bezier(.5,0,.5,1)" }).finished.catch(() => {});
      card.style.overflow = "";
    }
    slots = Array(SIZE).fill(null); busy = false;
    close(); showToast(t("bx_done")); openCart();
  }

  function open() {
    if (dlg.open) return;
    $("#bxTitle").innerHTML = t("bx_title"); slotEls.forEach((e) => delete e.dataset.key);
    drawGrid(); dlg.showModal(); document.body.style.overflow = "hidden";
    history.pushState({ box: true }, ""); // phone back button closes the popup
  }
  function close(fromBack) {
    if (!dlg.open) return;
    dlg.close(); document.body.style.overflow = "";
    if (fromBack !== true && history.state?.box) history.back();
  }
  window.openBoxBuilder = open;
  addEventListener("popstate", () => close(true));
  dlg.addEventListener("cancel", (e) => { e.preventDefault(); if (!busy) close(); });
  dlg.addEventListener("click", (e) => {
    if (busy) return;
    const b = e.target.closest("button");
    if (e.target === dlg || b?.matches(".bx-close")) return close();
    if (!b) return;
    if (b.matches(".bx-jar")) pick(b);
    else if (b.dataset.cat) { cat = b.dataset.cat; drawGrid(); grid.scrollTop = 0; $(`[data-cat="${cat}"]`).focus(); }
    else if (b.dataset.size) { size = b.dataset.size; dlg.querySelectorAll("[data-size]").forEach((x) => x.setAttribute("aria-pressed", x === b)); drawState(); }
    else if (b.dataset.out) { slots[+b.dataset.out] = null; drawState(); }
    else if (b === cta) addBox();
  });
  grid.addEventListener("dragstart", (e) => { dragged = e.target.closest(".bx-jar"); if (dragged) { e.dataTransfer.setData("text/plain", dragged.dataset.id); e.dataTransfer.effectAllowed = "copy"; } });
  tray.addEventListener("dragover", (e) => { if (dragged) { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; } });
  tray.addEventListener("drop", (e) => { e.preventDefault(); if (dragged) pick(dragged); dragged = null; });
  grid.addEventListener("dragend", () => { dragged = null; });
})();
