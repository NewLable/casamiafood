/* Catalog filters & hits on landing */
async function initMenu() {
  await CasaMia.loadData();
  CasaMia.bindHeader();
  CasaMiaCart.mount();
  renderStaticBlocks();
  bindGallery();
  renderSort();
  bindSearch();
  ensureCatalogChrome();
  CasaMia.bindStickySearch(document.querySelector("#menu .catalog-search"));
  renderFilters();
  renderHits();
  renderCatalog("all");
  document.getElementById("seo-catalog")?.remove();
  injectMenuSchema();
  CasaMia.pinTopIfReload();

  document.addEventListener("casamia:lang", () => {
    CasaMia.applySeo();
    renderStaticBlocks();
    renderSort();
    syncSearchI18n();
    renderFilters(currentCategory);
    renderHits();
    renderCatalog(currentCategory);
    injectMenuSchema();
  });
}

const SORT_KEY = "casamia_catalog_sort";
const SEARCH_KEY = "casamia_catalog_query";
const SORT_OPTIONS = [
  { id: "menu", key: "sort.menu" },
  { id: "name-asc", key: "sort.name_az" },
  { id: "name-desc", key: "sort.name_za" },
  { id: "price-asc", key: "sort.price_asc" },
  { id: "price-desc", key: "sort.price_desc" }
];
const FIT_SORT_OPTIONS = [
  SORT_OPTIONS[0],
  SORT_OPTIONS[1],
  SORT_OPTIONS[2],
  { id: "kcal-asc", key: "sort.fit_sort_kcal" },
  { id: "kcal-desc", key: "sort.fit_sort_kcal_more" },
  { id: "protein-desc", key: "sort.fit_sort_protein" },
  SORT_OPTIONS[3],
  SORT_OPTIONS[4]
];
const FIT_SHELVES = ["all", "salad", "smoothie", "dressing", "candy"];
const FIT_SHELF_ICON = { salad: "🥗", smoothie: "🥤", dressing: "🫙", candy: "🍬" };
const FIT_FILTER_GROUPS = [
  { id: "ingredients", icon: "bowl", chips: ["chicken", "shrimp", "tuna", "turkey", "salmon", "avocado", "feta", "nuts"] },
  { id: "features", icon: "leaf", chips: ["none", "protein", "fiber", "glutenfree"] },
  { id: "calories", icon: "flame", chips: ["kcal"] }
];
const FIT_FILTER_IDS = FIT_FILTER_GROUPS.flatMap((group) => group.chips);
const FIT_CHIP_KEY = "casamia_fit_home_chip";
const FIT_SHELF_KEY = "casamia_fit_home_shelf";
const FIT_FILTERS_KEY = "casamia_fit_home_filters";
const FIT_KCAL_KEY = "casamia_fit_home_kcal";
const KCAL_MIN = 200;
const KCAL_MAX = 1000;
const KCAL_STEP = 50;
const KCAL_DEFAULT = 400;
const HITS_KEY = "casamia_hits_open";

let currentCategory = "all";
let currentSort = readSort();
let currentQuery = readQuery();
let currentFitShelf = "all";
let currentFitFilters = [];
let currentKcalMax = null;
let fitDraft = [];
let fitKcalDraft = KCAL_DEFAULT;
let fitSheetOpen = false;
let fitSheetBound = false;
let sheetScrollY = 0;
let hitsOpen = true;
let searchTimer = 0;
let sortMenuOpen = false;
let sortChromeBound = false;
let searchBound = false;

function snapKcal(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  const snapped = Math.round(n / KCAL_STEP) * KCAL_STEP;
  if (snapped < KCAL_MIN || snapped > KCAL_MAX) return null;
  return snapped;
}

function loadFitState() {
  currentFitShelf = "all";
  currentFitFilters = [];
  currentKcalMax = null;
  try {
    const savedShelf = sessionStorage.getItem(FIT_SHELF_KEY);
    const savedFilters = sessionStorage.getItem(FIT_FILTERS_KEY);
    const savedKcal = sessionStorage.getItem(FIT_KCAL_KEY);
    if (savedShelf || savedFilters || savedKcal) {
      if (FIT_SHELVES.includes(savedShelf)) currentFitShelf = savedShelf;
      const parsed = parseFitFilters(savedFilters);
      currentFitFilters = parsed.filter((id) => id !== "kcal");
      currentKcalMax = snapKcal(savedKcal);
      if (currentKcalMax == null && parsed.includes("kcal")) currentKcalMax = KCAL_DEFAULT;
      return;
    }
    const legacy = sessionStorage.getItem(FIT_CHIP_KEY) || "all";
    if (FIT_SHELVES.includes(legacy)) currentFitShelf = legacy;
    else if (legacy === "kcal") currentKcalMax = KCAL_DEFAULT;
    else if (FIT_FILTER_IDS.includes(legacy) && legacy !== "kcal") currentFitFilters = [legacy];
  } catch {
    currentFitShelf = "all";
    currentFitFilters = [];
    currentKcalMax = null;
  }
}

function parseFitFilters(raw) {
  try {
    const list = JSON.parse(raw || "[]");
    if (!Array.isArray(list)) return [];
    return FIT_FILTER_IDS.filter((id) => list.includes(id));
  } catch {
    return [];
  }
}

loadFitState();

function sortOptions() {
  return currentCategory === "fit" ? FIT_SORT_OPTIONS : SORT_OPTIONS;
}

function readSort() {
  try {
    const saved = sessionStorage.getItem(SORT_KEY);
    const pool = SORT_OPTIONS.concat(FIT_SORT_OPTIONS);
    if (pool.some((opt) => opt.id === saved)) return saved;
  } catch {
    /* private mode */
  }
  return "menu";
}

function persistSort(id) {
  currentSort = id;
  try {
    sessionStorage.setItem(SORT_KEY, id);
  } catch {
    /* private mode */
  }
}

function readQuery() {
  try {
    return String(sessionStorage.getItem(SEARCH_KEY) || "");
  } catch {
    return "";
  }
}

function persistQuery(value) {
  currentQuery = String(value || "");
  try {
    if (currentQuery) sessionStorage.setItem(SEARCH_KEY, currentQuery);
    else sessionStorage.removeItem(SEARCH_KEY);
  } catch {
    /* private mode */
  }
}

function foldText(value) {
  return String(value || "")
    .toLocaleLowerCase()
    .replace(/ё/g, "е")
    .replace(/ı/g, "i")
    .replace(/i̇/g, "i")
    .trim();
}

function matchesQuery(product, query) {
  const needle = foldText(query);
  if (!needle) return true;
  const parts = [];
  for (const field of [product.name, product.description, product.ingredients]) {
    if (!field) continue;
    if (typeof field === "string") parts.push(field);
    else parts.push(...Object.values(field));
  }
  return foldText(parts.join(" ")).includes(needle);
}

function catalogPrice(product) {
  return Number(product.price ?? product.variants?.[0]?.price) || 0;
}

function compareNames(a, b) {
  const locale = { ru: "ru", ua: "uk", tr: "tr", en: "en" }[CasaMia.getLang()] || "ru";
  const cmp = CasaMia.localized(a.name).localeCompare(CasaMia.localized(b.name), locale, {
    sensitivity: "base",
    numeric: true
  });
  return cmp || ((a.order || 0) - (b.order || 0));
}

function sortProducts(list) {
  const items = list.slice();
  if (currentSort === "name-asc") items.sort(compareNames);
  else if (currentSort === "name-desc") items.sort((a, b) => compareNames(b, a));
  else if (currentSort === "kcal-asc") {
    items.sort((a, b) => CasaMia.fitPortion(a).kcal - CasaMia.fitPortion(b).kcal || compareNames(a, b));
  } else if (currentSort === "kcal-desc") {
    items.sort((a, b) => CasaMia.fitPortion(b).kcal - CasaMia.fitPortion(a).kcal || compareNames(a, b));
  } else if (currentSort === "protein-desc") {
    items.sort((a, b) => CasaMia.fitPortion(b).protein - CasaMia.fitPortion(a).protein || compareNames(a, b));
  } else if (currentSort === "price-asc") {
    items.sort((a, b) => catalogPrice(a) - catalogPrice(b) || compareNames(a, b));
  } else if (currentSort === "price-desc") {
    items.sort((a, b) => catalogPrice(b) - catalogPrice(a) || compareNames(a, b));
  } else {
    items.sort((a, b) => (a.order || 0) - (b.order || 0));
  }
  return items;
}

function closeSortMenu() {
  sortMenuOpen = false;
  const menu = document.getElementById("sort-menu");
  const btn = document.getElementById("sort-btn");
  if (menu) menu.hidden = true;
  if (btn) btn.setAttribute("aria-expanded", "false");
}

function bindSortChrome() {
  if (sortChromeBound) return;
  sortChromeBound = true;
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".catalog-sort")) closeSortMenu();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const search = document.getElementById("catalog-search");
    if (fitSheetOpen) {
      closeFitSheet();
      return;
    }
    if (search && document.activeElement === search && search.value) {
      search.value = "";
      applySearch("", false);
      return;
    }
    closeSortMenu();
  });
}

function renderSort() {
  const wrap = document.getElementById("catalog-sort");
  if (!wrap) return;
  sortMenuOpen = false;
  bindSortChrome();
  const options = sortOptions();
  if (!options.some((opt) => opt.id === currentSort)) persistSort("menu");
  const active = options.find((opt) => opt.id === currentSort) || options[0];
  const label = currentSort === "menu" ? CasaMia.t("sort.label") : CasaMia.t(active.key);
  wrap.innerHTML = `
    <button type="button" class="sort-btn${currentSort === "menu" ? "" : " is-on"}" id="sort-btn" aria-expanded="false" aria-haspopup="listbox" aria-controls="sort-menu">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M8 15V5M8 5 5 8M8 5l3 3M16 9v10M16 19l3-3M16 19l-3-3"/></svg>
      <span>${label}</span>
      <svg class="sort-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
    </button>
    <div class="sort-menu" id="sort-menu" role="listbox" aria-label="${CasaMia.t("sort.label")}" hidden>
      ${options.map((opt) => `
        <button type="button" class="sort-option${opt.id === currentSort ? " is-active" : ""}" role="option" aria-selected="${opt.id === currentSort ? "true" : "false"}" data-sort="${opt.id}">${CasaMia.t(opt.key)}</button>
      `).join("")}
    </div>`;
  const btn = wrap.querySelector("#sort-btn");
  const menu = wrap.querySelector("#sort-menu");
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    sortMenuOpen = !sortMenuOpen;
    menu.hidden = !sortMenuOpen;
    btn.setAttribute("aria-expanded", sortMenuOpen ? "true" : "false");
  });
  wrap.querySelectorAll("[data-sort]").forEach((option) => {
    option.addEventListener("click", (e) => {
      e.stopPropagation();
      persistSort(option.dataset.sort);
      closeSortMenu();
      renderSort();
      renderCatalog(currentCategory);
    });
  });
}

function syncSearchI18n() {
  const input = document.getElementById("catalog-search");
  const clear = document.getElementById("catalog-search-clear");
  if (input) {
    input.placeholder = CasaMia.t("sort.search_ph");
    input.setAttribute("aria-label", CasaMia.t("sort.search"));
  }
  if (clear) clear.setAttribute("aria-label", CasaMia.t("sort.clear"));
}

function syncSearchClear() {
  const input = document.getElementById("catalog-search");
  const clear = document.getElementById("catalog-search-clear");
  if (!clear) return;
  clear.hidden = !(input && input.value.trim());
}

function applySearch(value, animate) {
  persistQuery(value);
  syncSearchClear();
  renderCatalog(currentCategory, { animate: animate !== false });
}

function bindSearch() {
  const input = document.getElementById("catalog-search");
  const clear = document.getElementById("catalog-search-clear");
  if (!input) return;
  syncSearchI18n();
  if (currentQuery) input.value = currentQuery;
  syncSearchClear();
  if (searchBound) return;
  searchBound = true;
  input.addEventListener("input", () => {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(() => {
      applySearch(input.value, false);
    }, 120);
  });
  clear?.addEventListener("click", (e) => {
    e.preventDefault();
    window.clearTimeout(searchTimer);
    input.value = "";
    applySearch("", false);
    input.focus();
  });
}

function renderFilters(active = "all") {
  currentCategory = active;
  const wrap = document.getElementById("filters");
  if (!wrap) return;
  const cats = CasaMia.getCategories();
  wrap.innerHTML = [
    `<a class="filter-btn ${active === "all" ? "active" : ""}" href="${CasaMia.homeHref("#menu")}" data-cat="all">${CasaMia.t("all")}</a>`,
    ...cats.map(
      (c) =>
        `<a class="filter-btn ${active === c.id ? "active" : ""}" href="${CasaMia.categoryHref(c.id)}" data-cat="${c.id}"><span class="cat-dot" style="background:${c.color || "var(--olive)"}"></span>${c.emoji || ""} ${CasaMia.localized(c.name)}</a>`
    )
  ].join("");
  wrap.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      renderFilters(btn.dataset.cat);
      renderCatalog(btn.dataset.cat);
    });
  });
  bindHScroll(wrap);
  renderFitTools();
  renderSort();
}

const hScrollBound = new WeakSet();

function bindHScroll(el) {
  if (!el || hScrollBound.has(el)) return;
  hScrollBound.add(el);
  el.addEventListener("wheel", (event) => {
    if (el.scrollWidth <= el.clientWidth + 2) return;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (!delta) return;
    el.scrollLeft += delta;
    event.preventDefault();
  }, { passive: false });
  let drag = null;
  el.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, left: el.scrollLeft, moved: false, captured: false };
  });
  el.addEventListener("pointermove", (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    if (Math.abs(dx) > 8) drag.moved = true;
    if (!drag.moved) return;
    el.scrollLeft = drag.left - dx;
    if (!drag.captured) {
      drag.captured = true;
      el.setPointerCapture?.(event.pointerId);
    }
  });
  const end = (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const moved = drag.moved;
    drag = null;
    if (!moved) return;
    const stopClick = (clickEvent) => {
      clickEvent.preventDefault();
      clickEvent.stopPropagation();
    };
    el.addEventListener("click", stopClick, true);
    window.setTimeout(() => el.removeEventListener("click", stopClick, true), 0);
  };
  el.addEventListener("pointerup", end);
  el.addEventListener("pointercancel", () => {
    drag = null;
  });
}

function matchesFitChip(product, chip) {
  const tags = CasaMia.fitTags(product);
  const listed = ["salad", "smoothie", "dressing", "candy", "chicken", "shrimp", "tuna", "turkey", "salmon", "feta", "avocado", "nuts", "protein", "fiber"];
  if (listed.includes(chip)) return tags.includes(chip);
  if (chip === "none") return !tags.includes("nuts");
  if (chip === "glutenfree") return !tags.includes("gluten");
  return true;
}

function productMatchesFit(product, shelf, filters, kcalMax) {
  if (shelf && shelf !== "all" && !matchesFitChip(product, shelf)) return false;
  if (!(filters || []).every((id) => matchesFitChip(product, id))) return false;
  if (kcalMax == null) return true;
  const kcal = CasaMia.fitPortion(product).kcal;
  return kcal > 0 && kcal <= kcalMax;
}

function fitMatchCount(shelf, filters, kcalMax) {
  let list = CasaMia.visibleProducts().filter((product) => product.categoryId === "fit");
  if (currentQuery.trim()) list = list.filter((product) => matchesQuery(product, currentQuery));
  return list.filter((product) => productMatchesFit(product, shelf, filters, kcalMax)).length;
}

function kcalLimitLabel(value) {
  return CasaMia.t("sort.fit_kcal_upto", { n: value });
}

function appliedFitChips() {
  const chips = currentFitFilters.filter((id) => id !== "kcal");
  if (currentKcalMax != null) chips.push("kcal");
  return chips;
}

function fitChipLabel(id) {
  if (id === "all") return CasaMia.t("all");
  if (id === "kcal-any") return CasaMia.t("sort.fit_kcal_any");
  return CasaMia.t(`sort.fit_chip_${id}`);
}

function persistFit() {
  try {
    if (currentFitShelf === "all") sessionStorage.removeItem(FIT_SHELF_KEY);
    else sessionStorage.setItem(FIT_SHELF_KEY, currentFitShelf);
    const storedFilters = currentFitFilters.filter((id) => id !== "kcal");
    if (!storedFilters.length) sessionStorage.removeItem(FIT_FILTERS_KEY);
    else sessionStorage.setItem(FIT_FILTERS_KEY, JSON.stringify(storedFilters));
    if (currentKcalMax == null) sessionStorage.removeItem(FIT_KCAL_KEY);
    else sessionStorage.setItem(FIT_KCAL_KEY, String(currentKcalMax));
    sessionStorage.removeItem(FIT_CHIP_KEY);
  } catch {
    /* private mode */
  }
}

function fitSvg(name) {
  const common = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"';
  if (name === "filter") return `<svg ${common}><path d="M4 6h16M7 12h10M10 18h4"/></svg>`;
  if (name === "bowl") return `<svg ${common}><path d="M4 11h16M6.5 11c.4 4.2 2.6 7 5.5 7s5.1-2.8 5.5-7"/><path d="M12 4v4"/></svg>`;
  if (name === "leaf") return `<svg ${common}><path d="M5 19c8 0 12-6 14-14-8 2-14 6-14 14z"/><path d="M5 19c2-4 6-7 11-9"/></svg>`;
  if (name === "flame") return `<svg ${common}><path d="M12 3c2 3 5 4.2 5 8a5 5 0 0 1-10 0c0-1.6 1-3 1.8-4.2C10 8.2 11 8 11 8c0-2 .6-3.6 1-5z"/></svg>`;
  return `<svg ${common}><path d="M6 9l6 6 6-6"/></svg>`;
}

function chipButton(id, pressed, attr) {
  return `<button type="button" class="filter-btn filter-chip${pressed ? " active" : ""}" ${attr}="${id}" aria-pressed="${pressed ? "true" : "false"}">${escHtml(fitChipLabel(id))}<span class="chip-check" aria-hidden="true">✓</span></button>`;
}

function ensureCatalogChrome() {
  const filters = document.getElementById("filters");
  const tools = document.getElementById("fit-home-tools");
  const bar = document.querySelector("#menu .catalog-bar");
  if (!filters || !tools || !bar || document.getElementById("catalog-layout")) return;
  const layout = document.createElement("div");
  layout.id = "catalog-layout";
  layout.className = "catalog-layout";
  bar.before(layout);
  layout.append(bar, filters);

  const shelves = document.createElement("div");
  shelves.className = "filters fit-shelves";
  shelves.id = "fit-shelves";
  shelves.hidden = true;
  layout.append(shelves);

  const actions = document.createElement("div");
  actions.className = "fit-actions";
  actions.id = "fit-actions";
  actions.hidden = true;
  layout.append(actions);

  const count = document.createElement("p");
  count.className = "catalog-count";
  count.id = "catalog-count";
  layout.append(count);

  const active = document.createElement("div");
  active.className = "fit-active";
  active.id = "fit-active";
  active.hidden = true;
  layout.append(active);

  tools.classList.add("fit-desktop-filters");
  layout.append(tools);

  const sheet = document.createElement("div");
  sheet.className = "fit-sheet";
  sheet.id = "fit-sheet";
  sheet.hidden = true;
  sheet.innerHTML = `
    <button type="button" class="fit-sheet-backdrop" data-fit-dismiss tabindex="-1"></button>
    <div class="fit-sheet-panel" role="dialog" aria-modal="true" aria-labelledby="fit-sheet-title">
      <div class="fit-sheet-grab" data-fit-grab>
        <div class="fit-sheet-handle" aria-hidden="true"></div>
      </div>
      <div class="fit-sheet-head">
        <h3 class="fit-sheet-title" id="fit-sheet-title"></h3>
        <button type="button" class="fit-sheet-close" data-fit-dismiss></button>
      </div>
      <div class="fit-sheet-body" id="fit-sheet-body"></div>
      <div class="fit-sheet-foot">
        <button type="button" class="btn btn-secondary" id="fit-sheet-reset"></button>
        <button type="button" class="btn btn-primary" id="fit-sheet-apply"></button>
      </div>
    </div>`;
  document.body.append(sheet);
  bindFitSheet();
}

function bindFitSheet() {
  if (fitSheetBound) return;
  const root = document.getElementById("fit-sheet");
  if (!root) return;
  fitSheetBound = true;
  root.addEventListener("click", (event) => {
    if (event.target.closest("[data-fit-dismiss]")) {
      closeFitSheet();
      return;
    }
    const draft = event.target.closest("[data-draft]");
    if (draft) {
      toggleFitDraft(draft.dataset.draft);
      return;
    }
    if (event.target.closest("#fit-sheet-reset")) {
      fitDraft = [];
      fitKcalDraft = KCAL_DEFAULT;
      paintFitSheet();
      return;
    }
    if (event.target.closest("#fit-sheet-apply")) applyFitDraft();
  });
  root.addEventListener("input", (event) => {
    const range = event.target.closest("[data-kcal-range]");
    if (!range) return;
    const next = snapKcal(range.value);
    if (next == null) return;
    fitKcalDraft = next;
    paintFitSheet();
  });
  root.addEventListener("keydown", (event) => {
    if (event.key !== "Tab" || !fitSheetOpen) return;
    const items = [...root.querySelectorAll("button")].filter((el) => el.tabIndex >= 0 && !el.disabled && el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  const grab = root.querySelector("[data-fit-grab]");
  const panel = root.querySelector(".fit-sheet-panel");
  let dragging = false;
  let startY = 0;
  let lastY = 0;
  grab?.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    dragging = true;
    startY = lastY = event.clientY;
    panel.style.transition = "none";
    grab.setPointerCapture?.(event.pointerId);
  });
  grab?.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    lastY = event.clientY;
    const dy = Math.max(0, event.clientY - startY);
    panel.style.transform = `translateY(${dy}px)`;
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    const dy = Math.max(0, lastY - startY);
    panel.style.transition = "";
    panel.style.transform = "";
    if (dy > 88) closeFitSheet();
  };
  grab?.addEventListener("pointerup", endDrag);
  grab?.addEventListener("pointercancel", endDrag);
  window.matchMedia("(min-width: 768px)").addEventListener("change", (event) => {
    if (event.matches) closeFitSheet();
  });
}

function lockSheetScroll() {
  if (document.body.classList.contains("fit-sheet-open")) return;
  sheetScrollY = window.scrollY || 0;
  document.body.classList.add("fit-sheet-open");
  document.body.style.position = "fixed";
  document.body.style.top = `-${sheetScrollY}px`;
  document.body.style.left = "0";
  document.body.style.right = "0";
  document.body.style.width = "100%";
}

function unlockSheetScroll() {
  if (!document.body.classList.contains("fit-sheet-open")) return;
  document.body.classList.remove("fit-sheet-open");
  document.body.style.position = "";
  document.body.style.top = "";
  document.body.style.left = "";
  document.body.style.right = "";
  document.body.style.width = "";
  window.scrollTo(0, sheetScrollY);
}

function kcalSliderMarkup(value) {
  const ticks = [];
  for (let n = KCAL_MIN; n <= KCAL_MAX; n += KCAL_STEP) {
    const major = n % 200 === 0;
    ticks.push(`<span class="kcal-tick${major ? " is-major" : ""}">${major ? n : ""}</span>`);
  }
  const pct = ((value - KCAL_MIN) / (KCAL_MAX - KCAL_MIN)) * 100;
  return `<div class="kcal-slider" style="--kcal-pct:${pct}%">
    <p class="kcal-slider-readout">${escHtml(kcalLimitLabel(value))}</p>
    <input class="kcal-range" type="range" min="${KCAL_MIN}" max="${KCAL_MAX}" step="${KCAL_STEP}" value="${value}" aria-valuemin="${KCAL_MIN}" aria-valuemax="${KCAL_MAX}" aria-valuenow="${value}" aria-label="${escHtml(CasaMia.t("sort.fit_group_calories"))}" data-kcal-range>
    <div class="kcal-scale" aria-hidden="true">${ticks.join("")}</div>
  </div>`;
}

function paintRange(range, value, live) {
  if (!range) return;
  const box = range.closest(".kcal-slider");
  const pct = ((value - KCAL_MIN) / (KCAL_MAX - KCAL_MIN)) * 100;
  if (box) box.style.setProperty("--kcal-pct", `${pct}%`);
  if (!live && document.activeElement !== range) range.value = String(value);
  range.setAttribute("aria-valuenow", String(value));
  const readout = box?.querySelector(".kcal-slider-readout");
  if (readout) readout.textContent = kcalLimitLabel(value);
}

function paintKcalSlider() {
  paintRange(document.querySelector("#fit-sheet [data-kcal-range]"), fitKcalDraft, false);
}

function paintDesktopKcal() {
  const value = currentKcalMax == null ? KCAL_DEFAULT : currentKcalMax;
  paintRange(document.querySelector("#fit-home-tools [data-kcal-range]"), value, document.activeElement?.matches?.("#fit-home-tools [data-kcal-range]"));
}

function commitDesktopKcal(range) {
  const next = snapKcal(range.value);
  if (next == null) return;
  currentKcalMax = next;
  persistFit();
  paintRange(range, next, true);
  renderCatalog("fit", { animate: false });
  paintFitStatus();
}

function bindDesktopKcal(wrap) {
  if (!wrap || wrap.dataset.kcalBound === "1") return;
  wrap.dataset.kcalBound = "1";
  wrap.addEventListener("input", (event) => {
    const range = event.target.closest("[data-kcal-range]");
    if (range) commitDesktopKcal(range);
  });
  wrap.addEventListener("change", (event) => {
    const range = event.target.closest("[data-kcal-range]");
    if (range) commitDesktopKcal(range);
  });
}

function renderSheetBody() {
  const body = document.getElementById("fit-sheet-body");
  if (!body) return;
  body.innerHTML = FIT_FILTER_GROUPS.map((group) => {
    const content = group.id === "calories"
      ? kcalSliderMarkup(fitKcalDraft)
      : `<div class="fit-group-chips">${group.chips.map((id) => chipButton(id, fitDraft.includes(id), "data-draft")).join("")}</div>`;
    return `<section class="fit-group-card">
      <h4 class="fit-group-title"><span class="fit-group-ico">${fitSvg(group.icon)}</span>${escHtml(CasaMia.t(`sort.fit_group_${group.id}`))}</h4>
      ${content}
    </section>`;
  }).join("");
}

function paintFitSheet() {
  const root = document.getElementById("fit-sheet");
  if (!root) return;
  const title = root.querySelector("#fit-sheet-title");
  const close = root.querySelector(".fit-sheet-close");
  const backdrop = root.querySelector(".fit-sheet-backdrop");
  const reset = root.querySelector("#fit-sheet-reset");
  const apply = root.querySelector("#fit-sheet-apply");
  if (title) title.textContent = CasaMia.t("sort.fit_filters_title");
  const closeLabel = CasaMia.t("sort.fit_close");
  if (close) {
    close.textContent = "×";
    close.setAttribute("aria-label", closeLabel);
  }
  if (backdrop) backdrop.setAttribute("aria-label", closeLabel);
  if (reset) reset.textContent = CasaMia.t("sort.fit_reset");
  if (apply) apply.textContent = CasaMia.fitShowLabel(fitMatchCount(currentFitShelf, fitDraft.filter((id) => id !== "kcal"), fitKcalDraft));
  root.querySelectorAll("[data-draft]").forEach((btn) => {
    const id = btn.dataset.draft;
    const on = fitDraft.includes(id);
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  paintKcalSlider();
}

function toggleFitDraft(id) {
  if (id === "kcal-any") fitDraft = fitDraft.filter((item) => item !== "kcal");
  else if (fitDraft.includes(id)) fitDraft = fitDraft.filter((item) => item !== id);
  else fitDraft = fitDraft.concat(id);
  fitDraft = FIT_FILTER_IDS.filter((item) => fitDraft.includes(item));
  paintFitSheet();
}

function openFitSheet() {
  if (currentCategory !== "fit" || fitSheetOpen) return;
  closeSortMenu();
  ensureCatalogChrome();
  fitDraft = currentFitFilters.filter((id) => id !== "kcal");
  fitKcalDraft = currentKcalMax == null ? KCAL_DEFAULT : currentKcalMax;
  renderSheetBody();
  paintFitSheet();
  const root = document.getElementById("fit-sheet");
  if (!root) return;
  root.hidden = false;
  lockSheetScroll();
  window.requestAnimationFrame(() => {
    root.classList.add("is-open");
    fitSheetOpen = true;
    root.querySelector(".fit-sheet-close")?.focus();
  });
}

function closeFitSheet() {
  const root = document.getElementById("fit-sheet");
  if (!root || !fitSheetOpen && root.hidden) return;
  fitSheetOpen = false;
  root.classList.remove("is-open");
  const panel = root.querySelector(".fit-sheet-panel");
  let settled = false;
  const done = () => {
    if (settled) return;
    settled = true;
    root.hidden = true;
    if (panel) panel.style.transform = "";
    unlockSheetScroll();
  };
  if (!panel || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    done();
    return;
  }
  panel.addEventListener("transitionend", done, { once: true });
  window.setTimeout(done, 420);
}

function applyFitDraft() {
  currentFitFilters = FIT_FILTER_IDS.filter((id) => id !== "kcal" && fitDraft.includes(id));
  currentKcalMax = fitKcalDraft;
  persistFit();
  closeFitSheet();
  renderFitTools();
  renderCatalog(currentCategory, { animate: false });
}

function setFitShelf(id) {
  currentFitShelf = FIT_SHELVES.includes(id) ? id : "all";
  persistFit();
  renderFitTools();
  renderCatalog("fit", { animate: false });
}

function clearFitKcal() {
  currentKcalMax = null;
  persistFit();
  renderFitTools();
  renderCatalog("fit", { animate: false });
}

function clearFitFilters() {
  currentFitFilters = [];
  currentKcalMax = null;
  persistFit();
  renderFitTools();
  renderCatalog("fit", { animate: false });
}

function toggleAppliedFilter(id) {
  if (id === "kcal") {
    currentKcalMax = null;
    persistFit();
    renderFitTools();
    renderCatalog("fit", { animate: false });
    return;
  }
  if (!FIT_FILTER_IDS.includes(id) || id === "kcal") return;
  if (currentFitFilters.includes(id)) currentFitFilters = currentFitFilters.filter((item) => item !== id);
  else currentFitFilters = currentFitFilters.concat(id);
  currentFitFilters = FIT_FILTER_IDS.filter((item) => item !== "kcal" && currentFitFilters.includes(item));
  persistFit();
  renderFitTools();
  renderCatalog("fit", { animate: false });
}

function paintFitStatus() {
  const count = appliedFitChips().length;
  const reset = document.getElementById("fit-desktop-reset");
  if (reset) reset.hidden = !count;
  const open = document.getElementById("fit-filter-open");
  if (open) {
    open.classList.toggle("is-on", count > 0);
    const label = CasaMia.t("sort.fit_filters");
    open.setAttribute("aria-label", count ? `${label}: ${count}` : label);
    const badge = open.querySelector(".fit-badge");
    if (badge) {
      badge.hidden = !count;
      badge.textContent = String(count);
    }
  }
  const active = document.getElementById("fit-active");
  if (!active || currentCategory !== "fit") return;
  if (!count) {
    active.hidden = true;
    active.innerHTML = "";
    return;
  }
  active.hidden = false;
  active.innerHTML = appliedFitChips().map((id) => {
    const label = id === "kcal" ? kcalLimitLabel(currentKcalMax) : fitChipLabel(id);
    return `<button type="button" class="fit-active-chip" data-fit-remove="${id}" aria-label="${escHtml(label)}. ${escHtml(CasaMia.t("sort.fit_remove"))}">
      ${escHtml(label)}<span aria-hidden="true">×</span>
    </button>`;
  }).join("") + `<button type="button" class="fit-active-reset" id="fit-reset-applied">${escHtml(CasaMia.t("sort.fit_reset"))}</button>`;
  active.querySelectorAll("[data-fit-remove]").forEach((btn) => {
    btn.addEventListener("click", () => toggleAppliedFilter(btn.dataset.fitRemove));
  });
  active.querySelector("#fit-reset-applied")?.addEventListener("click", clearFitFilters);
}

function renderFitTools() {
  ensureCatalogChrome();
  const wrap = document.getElementById("fit-home-tools");
  const shelves = document.getElementById("fit-shelves");
  const actions = document.getElementById("fit-actions");
  const active = document.getElementById("fit-active");
  if (!wrap || !shelves || !actions || !active) return;
  if (currentCategory !== "fit") {
    if (fitSheetOpen) closeFitSheet();
    shelves.hidden = true;
    shelves.innerHTML = "";
    actions.hidden = true;
    actions.innerHTML = "";
    active.hidden = true;
    active.innerHTML = "";
    wrap.hidden = true;
    wrap.innerHTML = "";
    return;
  }
  shelves.hidden = false;
  actions.hidden = false;
  wrap.hidden = false;
  shelves.innerHTML = FIT_SHELVES.map((id) => {
    const icon = FIT_SHELF_ICON[id] ? `<span class="chip-ico" aria-hidden="true">${FIT_SHELF_ICON[id]}</span>` : "";
    const on = id === currentFitShelf;
    return `<button type="button" class="filter-btn${on ? " active" : ""}" data-fit-shelf="${id}" aria-pressed="${on ? "true" : "false"}">${icon}${escHtml(fitChipLabel(id))}</button>`;
  }).join("");
  shelves.querySelectorAll("[data-fit-shelf]").forEach((btn) => {
    btn.addEventListener("click", () => setFitShelf(btn.dataset.fitShelf));
  });
  bindHScroll(shelves);
  const count = appliedFitChips().length;
  actions.innerHTML = `
    <button type="button" class="sort-btn fit-filter-btn${count ? " is-on" : ""}" id="fit-filter-open" aria-haspopup="dialog" aria-controls="fit-sheet" aria-label="${escHtml(count ? `${CasaMia.t("sort.fit_filters")}: ${count}` : CasaMia.t("sort.fit_filters"))}">
      ${fitSvg("filter")}
      <span>${escHtml(CasaMia.t("sort.fit_filters"))}</span>
      <span class="fit-badge" aria-hidden="true"${count ? "" : " hidden"}>${count}</span>
    </button>`;
  actions.querySelector("#fit-filter-open")?.addEventListener("click", (event) => {
    event.stopPropagation();
    openFitSheet();
  });
  if (!count) {
    active.hidden = true;
    active.innerHTML = "";
  } else {
    active.hidden = false;
    active.innerHTML = appliedFitChips().map((id) => {
      const label = id === "kcal" ? kcalLimitLabel(currentKcalMax) : fitChipLabel(id);
      return `<button type="button" class="fit-active-chip" data-fit-remove="${id}" aria-label="${escHtml(label)}. ${escHtml(CasaMia.t("sort.fit_remove"))}">
        ${escHtml(label)}<span aria-hidden="true">×</span>
      </button>`;
    }).join("") + `<button type="button" class="fit-active-reset" id="fit-reset-applied">${escHtml(CasaMia.t("sort.fit_reset"))}</button>`;
    active.querySelectorAll("[data-fit-remove]").forEach((btn) => {
      btn.addEventListener("click", () => toggleAppliedFilter(btn.dataset.fitRemove));
    });
    active.querySelector("#fit-reset-applied")?.addEventListener("click", clearFitFilters);
  }
  wrap.innerHTML = `<div class="fit-groups"><button type="button" class="fit-active-reset fit-desktop-reset" id="fit-desktop-reset">${escHtml(CasaMia.t("sort.fit_reset"))}</button>${FIT_FILTER_GROUPS.map((group) => {
    const content = group.id === "calories"
      ? kcalSliderMarkup(currentKcalMax == null ? KCAL_DEFAULT : currentKcalMax)
      : `<div class="fit-group-chips">${group.chips.filter((id) => id !== "kcal").map((id) => chipButton(id, currentFitFilters.includes(id), "data-fit-filter")).join("")}</div>`;
    return `<section class="fit-group">
      <h3 class="fit-group-title"><span class="fit-group-ico">${fitSvg(group.icon)}</span>${escHtml(CasaMia.t(`sort.fit_group_${group.id}`))}</h3>
      ${content}
    </section>`;
  }).join("")}</div>`;
  wrap.querySelector("#fit-desktop-reset")?.addEventListener("click", clearFitFilters);
  bindDesktopKcal(wrap);
  wrap.querySelectorAll("[data-fit-filter]").forEach((btn) => {
    btn.addEventListener("click", () => toggleAppliedFilter(btn.dataset.fitFilter));
  });
  paintFitStatus();
  if (fitSheetOpen) {
    renderSheetBody();
    paintFitSheet();
  }
}

function renderCatalog(categoryId, options = {}) {
  const grid = document.getElementById("product-grid");
  if (!grid) return;
  const animate = options.animate !== false;
  let list = CasaMia.visibleProducts();
  if (categoryId && categoryId !== "all") {
    list = list.filter((p) => p.categoryId === categoryId);
  }
  if (currentQuery.trim()) {
    list = list.filter((p) => matchesQuery(p, currentQuery));
  }
  if (categoryId === "fit") {
    list = list.filter((p) => productMatchesFit(p, currentFitShelf, currentFitFilters, currentKcalMax));
  }
  list = sortProducts(list);
  const countEl = document.getElementById("catalog-count");
  if (countEl) countEl.textContent = CasaMia.catalogFoundLabel(list.length);
  if (!list.length) {
    const emptyKey = categoryId === "fit" ? "sort.fit_empty" : "sort.empty";
    grid.innerHTML = `<p class="catalog-empty">${CasaMia.t(emptyKey)}</p>`;
    return;
  }
  const cardHtml = (product, index) => {
    const card = CasaMia.productCard(product);
    const delay = animate ? ` style="animation-delay:${Math.min(index, 12) * 40}ms"` : ` style="animation:none"`;
    return card.replace('class="product-card"', `class="product-card"${delay}`);
  };
  if (categoryId === "fit" && currentSort === "menu") {
    const shelves = ["salad", "smoothie", "candy", "dressing"];
    const html = [];
    let index = 0;
    shelves.forEach((shelf) => {
      const group = list.filter((product) => product.fitShelf === shelf);
      if (!group.length) return;
      html.push(`<h2 class="fit-shelf-title">${CasaMia.t(`sort.fit_chip_${shelf}`)}</h2>`);
      group.forEach((product) => html.push(cardHtml(product, index++)));
    });
    list.filter((product) => !shelves.includes(product.fitShelf)).forEach((product) => {
      html.push(cardHtml(product, index++));
    });
    grid.innerHTML = html.join("");
    return;
  }
  grid.innerHTML = list.map((product, index) => cardHtml(product, index)).join("");
}

function readHitsOpen() {
  try {
    return sessionStorage.getItem(HITS_KEY) !== "0";
  } catch {
    return true;
  }
}

function ensureHitsChrome() {
  const row = document.getElementById("hits");
  const heading = document.querySelector('#menu h3.hits-heading[data-i18n="hits_title"]');
  if (!row || !heading || document.getElementById("hits-block")) return;
  const block = document.createElement("section");
  block.className = "hits-block";
  block.id = "hits-block";
  heading.before(block);
  const head = document.createElement("div");
  head.className = "hits-head";
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "hits-toggle";
  toggle.id = "hits-toggle";
  toggle.setAttribute("aria-controls", "hits");
  toggle.innerHTML = `<svg class="hits-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>`;
  head.append(heading, toggle);
  block.append(head, row);
  hitsOpen = readHitsOpen();
  toggle.addEventListener("click", () => {
    hitsOpen = !hitsOpen;
    try {
      sessionStorage.setItem(HITS_KEY, hitsOpen ? "1" : "0");
    } catch {
      /* private mode */
    }
    applyHitsOpen();
  });
  applyHitsOpen();
}

function applyHitsOpen() {
  const block = document.getElementById("hits-block");
  const toggle = document.getElementById("hits-toggle");
  if (!block || !toggle) return;
  block.classList.toggle("is-collapsed", !hitsOpen);
  toggle.setAttribute("aria-expanded", hitsOpen ? "true" : "false");
  toggle.setAttribute("aria-label", CasaMia.t(hitsOpen ? "sort.hits_collapse" : "sort.hits_expand"));
}

function renderHits() {
  ensureHitsChrome();
  applyHitsOpen();
  const wrap = document.getElementById("hits");
  if (!wrap) return;
  const hits = CasaMia.visibleProducts()
    .filter((p) => p.badges?.hit)
    .map((p, index) => ({ p, index }))
    .sort((a, b) => {
      const ao = Number(a.p.hitOrder) || 0;
      const bo = Number(b.p.hitOrder) || 0;
      if (ao !== bo) return ao - bo;
      return a.index - b.index;
    })
    .slice(0, 6)
    .map(({ p }) => p);
  wrap.innerHTML = hits
    .map((p) => {
      const img = CasaMia.mediaUrl(p.thumbnail || p.images?.[0]);
      return `<a class="hit-item" href="${CasaMia.productHref(p.id)}">
        <img src="${img}" alt="${CasaMia.localized(p.name)}" width="56" height="56" loading="lazy" decoding="async" draggable="false">
        <div>
          <strong>${CasaMia.localized(p.name)}</strong>
          <span class="price">${CasaMia.formatPrice(p)}</span>
        </div>
      </a>`;
    })
    .join("");
}

function galleryItems(gallery) {
  return (gallery?.items || [])
    .filter((item) => item.visible !== false && item.image)
    .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
}

function escHtml(value) {
  return String(value || "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

function mountCarousel(root, slidesHtml, options) {
  const track = root.querySelector(".carousel-track");
  const dots = root.querySelector(".carousel-dots");
  if (!track || !dots) return;
  const count = slidesHtml.length;
  const canLoop = count > 1;
  const sequence = canLoop ? slidesHtml.concat(slidesHtml) : slidesHtml;
  track.innerHTML = sequence.join("");
  track.style.transition = "none";
  track.style.transform = "";
  delete track.dataset.moving;
  dots.innerHTML = canLoop
    ? slidesHtml.map((_, index) => `<button type="button" class="carousel-dot${index === 0 ? " is-on" : ""}" data-index="${index}" aria-label="${index + 1}"></button>`).join("")
    : "";
  root.classList.toggle("is-static", !canLoop);
  root.dataset.count = String(count);
  root.dataset.pos = "0";
  root.dataset.autoplay = options.autoplay === false ? "false" : "true";
  root.dataset.interval = String(Math.min(30, Math.max(2, Number(options.interval) || 5)));
  root.querySelector("[data-carousel-prev]")?.setAttribute("aria-label", options.prevLabel || "");
  root.querySelector("[data-carousel-next]")?.setAttribute("aria-label", options.nextLabel || "");
  markVisibleSlides(track);
  startCarousel(root);
}

function renderGallery() {
  const root = document.getElementById("photo-carousel");
  const section = document.getElementById("gallery");
  if (!root || !section) return;
  const gallery = CasaMia.getGallery() || {};
  const items = galleryItems(gallery);
  const show = gallery.visible !== false && items.length > 0;
  section.hidden = !show;
  document.querySelectorAll('a[href="#gallery"]').forEach((link) => {
    link.hidden = !show;
  });
  if (!show) {
    window.clearInterval(root._timer);
    return;
  }

  const title = document.getElementById("gallery-title");
  const heading = CasaMia.localized(gallery.title) || CasaMia.t("gallery_title");
  if (title && heading) title.textContent = heading;
  const slides = items.map((item) => {
    const caption = escHtml(CasaMia.localized(item.caption));
    return `<div class="carousel-slide"><img src="${CasaMia.mediaUrl(item.image)}" alt="${caption}" width="1200" height="1067" decoding="async" draggable="false"><p class="carousel-caption">${caption}</p></div>`;
  });
  mountCarousel(root, slides, {
    autoplay: gallery.autoplay !== false,
    interval: gallery.interval,
    prevLabel: CasaMia.t("gallery_prev"),
    nextLabel: CasaMia.t("gallery_next")
  });
}

function bindCarousel(root) {
  if (!root || root.dataset.bound) return;
  root.dataset.bound = "1";
  root.querySelector("[data-carousel-prev]")?.addEventListener("click", () => shiftCarousel(root, -1));
  root.querySelector("[data-carousel-next]")?.addEventListener("click", () => shiftCarousel(root, 1));
  root.querySelector(".carousel-dots")?.addEventListener("click", (event) => {
    const dot = event.target.closest("[data-index]");
    if (!dot) return;
    jumpCarousel(root, Number(dot.dataset.index));
  });
  const frame = root.querySelector(".carousel-viewport");
  let startX = 0;
  let pointer = 0;
  frame?.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    pointer = event.pointerId;
    startX = event.clientX;
    frame.setPointerCapture?.(event.pointerId);
  });
  frame?.addEventListener("pointerup", (event) => {
    if (event.pointerId !== pointer) return;
    const delta = event.clientX - startX;
    if (Math.abs(delta) < 36) return;
    shiftCarousel(root, delta > 0 ? -1 : 1);
  });
  root.addEventListener("mouseenter", () => {
    root.dataset.paused = "1";
  });
  root.addEventListener("mouseleave", () => {
    delete root.dataset.paused;
  });
  window.addEventListener("resize", () => {
    const track = root.querySelector(".carousel-track");
    if (!track) return;
    track.style.transition = "none";
    track.style.transform = "";
  });
}

function bindGallery() {
  document.querySelectorAll(".photo-carousel").forEach(bindCarousel);
}

function carouselStep(track) {
  const slide = track.children[0];
  if (!slide) return 0;
  const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
  return slide.getBoundingClientRect().width + gap;
}

function markVisibleSlides(track) {
  [...track.children].forEach((slide, index) => {
    if (index < 3) slide.removeAttribute("aria-hidden");
    else slide.setAttribute("aria-hidden", "true");
  });
}

function paintCarouselPos(root) {
  const pos = Number(root.dataset.pos) || 0;
  root.querySelectorAll(".carousel-dot").forEach((dot, index) => {
    dot.classList.toggle("is-on", index === pos);
  });
}

function shiftCarousel(root, direction) {
  const count = Number(root.dataset.count) || 0;
  const track = root.querySelector(".carousel-track");
  if (!track || count < 2 || track.dataset.moving) return;
  const step = carouselStep(track);
  if (!step) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pos = Number(root.dataset.pos) || 0;
  track.dataset.moving = "1";

  const settle = (next) => {
    track.style.transition = "none";
    track.style.transform = "";
    void track.offsetWidth;
    track.style.transition = "";
    delete track.dataset.moving;
    root.dataset.pos = String((next + count) % count);
    markVisibleSlides(track);
    paintCarouselPos(root);
  };

  if (direction > 0) {
    track.style.transition = reduce ? "none" : "";
    track.style.transform = `translateX(-${step}px)`;
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      track.appendChild(track.firstElementChild);
      settle(pos + 1);
    };
    if (reduce) done();
    else {
      track.addEventListener("transitionend", done, { once: true });
      window.setTimeout(() => {
        if (track.dataset.moving) done();
      }, 600);
    }
    return;
  }

  track.insertBefore(track.lastElementChild, track.firstElementChild);
  track.style.transition = "none";
  track.style.transform = `translateX(-${step}px)`;
  void track.offsetWidth;
  track.style.transition = reduce ? "none" : "";
  window.requestAnimationFrame(() => {
    track.style.transform = "";
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      settle(pos - 1);
    };
    if (reduce) done();
    else {
      track.addEventListener("transitionend", done, { once: true });
      window.setTimeout(() => {
        if (track.dataset.moving) done();
      }, 600);
    }
  });
}

function jumpCarousel(root, target) {
  const count = Number(root.dataset.count) || 0;
  const track = root.querySelector(".carousel-track");
  if (!track || count < 2) return;
  const pos = Number(root.dataset.pos) || 0;
  const hops = (target - pos + count) % count;
  track.style.transition = "none";
  track.style.transform = "";
  for (let i = 0; i < hops; i += 1) track.appendChild(track.firstElementChild);
  delete track.dataset.moving;
  root.dataset.pos = String(target % count);
  markVisibleSlides(track);
  paintCarouselPos(root);
}

function startCarousel(root) {
  window.clearInterval(root._timer);
  if (root.classList.contains("is-static") || root.dataset.autoplay !== "true") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const seconds = Math.min(30, Math.max(2, Number(root.dataset.interval) || 5));
  root._timer = window.setInterval(() => {
    if (root.dataset.paused || document.hidden || root.closest("[hidden]")) return;
    shiftCarousel(root, 1);
  }, seconds * 1000);
}

function renderStaticBlocks() {
  const settings = CasaMia.getSettings();
  if (!settings) return;

  const features = document.getElementById("features");
  if (features) {
    features.innerHTML = (settings.features || [])
      .map(
        (f) => `<div class="feature-card">
        <div class="icon" aria-hidden="true">${iconSvg(f.icon)}</div>
        <h3>${CasaMia.localized(f.title)}</h3>
        <p>${CasaMia.localized(f.text)}</p>
      </div>`
      )
      .join("");
  }

  const aboutTitle = document.getElementById("about-title");
  const aboutSubtitle = document.getElementById("about-subtitle");
  const aboutText = document.getElementById("about-text");
  const aboutClosing = document.getElementById("about-closing");
  const heroTagline = document.getElementById("hero-tagline");
  if (aboutTitle) aboutTitle.textContent = CasaMia.localized(settings.about.title);
  if (aboutSubtitle) aboutSubtitle.textContent = CasaMia.localized(settings.about.subtitle);
  if (aboutText) {
    const html = CasaMia.localized(settings.about.text)
      .split(/\n\n+/)
      .filter(Boolean)
      .map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`)
      .join("");
    aboutText.innerHTML = html;
  }
  if (aboutClosing) aboutClosing.textContent = CasaMia.localized(settings.about.closing);
  if (heroTagline) {
    heroTagline.textContent = CasaMia.localized(settings.hero?.subtitle || settings.brand?.tagline);
  }

  const waCta = CasaMia.localized(settings.hero?.ctaWhatsapp);
  const igCta = CasaMia.localized(settings.hero?.ctaInstagram);
  if (waCta) document.querySelectorAll("[data-i18n='cta_wa']").forEach((el) => { el.textContent = waCta; });
  if (igCta) document.querySelectorAll("[data-i18n='cta_ig']").forEach((el) => { el.textContent = igCta; });

  const cook = document.getElementById("cook-grid");
  if (cook) {
    cook.innerHTML = (settings.cookGuide || [])
      .map(
        (c) => `<div class="cook-card">
        <div class="emoji">${c.emoji}</div>
        <div>
          <h3>${CasaMia.localized(c.title)}</h3>
          <p>${CasaMia.localized(c.time)}</p>
        </div>
      </div>`
      )
      .join("");
  }

  const deliveryTitle = document.getElementById("delivery-title");
  const deliveryDesc = document.getElementById("delivery-description");
  if (deliveryTitle && settings.delivery?.title) {
    deliveryTitle.textContent = CasaMia.localized(settings.delivery.title);
  }
  if (deliveryDesc) {
    deliveryDesc.textContent = CasaMia.localized(settings.delivery?.description);
    deliveryDesc.hidden = !deliveryDesc.textContent;
  }

  const delivery = document.getElementById("delivery-list");
  if (delivery) {
    const cost = CasaMia.localized(settings.delivery.cost);
    delivery.innerHTML = `
      <div><strong>${CasaMia.t("areas")}</strong><span>${CasaMia.localized(settings.delivery.areas)}</span></div>
      ${cost ? `<div><strong>${CasaMia.t("delivery_cost")}</strong><span>${cost}</span></div>` : ""}
      <div><strong>${CasaMia.t("hours")}</strong><span>${CasaMia.localized(settings.delivery.hours)}</span></div>
      <div><strong>${CasaMia.t("payment")}</strong><span>${CasaMia.localized(settings.delivery.payment)}</span></div>`;
  }

  const reviewsSection = document.getElementById("reviews");
  const reviewsOn = settings.sections?.reviews !== false;
  if (reviewsSection) reviewsSection.hidden = !reviewsOn;
  document.querySelectorAll('a[href="#reviews"]').forEach((link) => {
    link.hidden = !reviewsOn;
  });

  const reviewsRoot = document.getElementById("reviews-carousel");
  if (reviewsRoot && reviewsOn) {
    const list = CasaMia.getReviews() || [];
    const carousel = settings.sections?.reviewsCarousel || {};
    const slides = list.map((r) => {
      const stars = "★".repeat(Math.min(5, Number(r.rating) || 5));
      const photo = r.photo
        ? `<img class="review-photo" src="${CasaMia.mediaUrl(r.photo)}" alt="" width="48" height="48" draggable="false">`
        : "";
      const text = escHtml(CasaMia.localized(r.text));
      return `<article class="carousel-slide review-card">
        ${photo}
        <div class="stars" aria-label="${r.rating || 5}">${stars}</div>
        <p>«${text}»</p>
        <div class="name">${escHtml(r.name)}</div>
      </article>`;
    });
    mountCarousel(reviewsRoot, slides, {
      autoplay: carousel.autoplay !== false,
      interval: carousel.interval,
      prevLabel: CasaMia.t("reviews_prev"),
      nextLabel: CasaMia.t("reviews_next")
    });
  } else if (reviewsRoot) {
    window.clearInterval(reviewsRoot._timer);
  }

  renderGallery();

  const waDisplay = document.getElementById("wa-display");
  const igDisplay = document.getElementById("ig-display");
  const extra = document.getElementById("contact-extra");
  if (waDisplay) waDisplay.textContent = settings.contacts.whatsappDisplay || settings.contacts.whatsapp;
  if (igDisplay) igDisplay.textContent = `@${settings.contacts.instagram}`;
  if (extra) {
    const bits = [];
    const address = CasaMia.localized(settings.contacts.address);
    if (address) bits.push(address);
    if (settings.contacts.phone) bits.push(settings.contacts.phone);
    if (settings.contacts.email) bits.push(settings.contacts.email);
    extra.textContent = bits.join(" · ");
    extra.hidden = !bits.length;
  }
}

function injectMenuSchema() {
  const items = CasaMia.visibleProducts().map((p) => {
    const price = p.price || p.variants?.[0]?.price;
    const item = {
      "@type": "MenuItem",
      name: CasaMia.localized(p.name),
      description: CasaMia.localized(p.description),
      url: `${CasaMia.SITE_ORIGIN}${CasaMia.productHref(p.id).replace(/^(?!\/)/, "/")}`
    };
    if (price) {
      item.offers = { "@type": "Offer", price: String(price), priceCurrency: "TRY" };
    }
    return item;
  });
  CasaMia.setJsonLd("schema-menu", {
    "@context": "https://schema.org",
    "@type": "Menu",
    name: "Casa Mia",
    url: `${CasaMia.SITE_ORIGIN}/#menu`,
    hasMenuItem: items
  });
}

function iconSvg(name) {
  const common = 'width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"';
  if (name === "hand") return `<svg ${common}><path d="M8 13V7a1 1 0 0 1 2 0v4m2-2V5a1 1 0 0 1 2 0v6m2-1V8a1 1 0 1 1 2 0v7a5 5 0 0 1-5 5H10a5 5 0 0 1-4.5-2.7L4 14.5a1.5 1.5 0 0 1 2.6-1.5L8 15"/></svg>`;
  if (name === "leaf") return `<svg ${common}><path d="M5 19c8 0 12-6 14-14-8 2-14 6-14 14z"/><path d="M5 19c2-4 6-7 11-9"/></svg>`;
  if (name === "freeze") return `<svg ${common}><path d="M12 2v20M5 6l14 12M19 6 5 18M4 12h16"/></svg>`;
  return `<svg ${common}><path d="M3 7h13l2 4h3v6h-2a2 2 0 1 1-4 0H9a2 2 0 1 1-4 0H3V7z"/><path d="M16 7V5H8"/></svg>`;
}

document.addEventListener("DOMContentLoaded", initMenu);
