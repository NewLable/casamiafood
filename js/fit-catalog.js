/* Search, sort and ingredient filters on the FIT category page. */
(function () {
  const SORTS = [
    { id: "menu", key: "sort.menu" },
    { id: "name-asc", key: "sort.fit_sort_name" },
    { id: "name-desc", key: "sort.fit_sort_name_za" },
    { id: "kcal-asc", key: "sort.fit_sort_kcal" },
    { id: "kcal-desc", key: "sort.fit_sort_kcal_more" },
    { id: "protein-desc", key: "sort.fit_sort_protein" },
    { id: "price-asc", key: "sort.price_asc" },
    { id: "price-desc", key: "sort.price_desc" }
  ];
  const SORT_KEY = "casamia_fit_sort";
  const SEARCH_KEY = "casamia_fit_query";
  const CHIP_KEY = "casamia_fit_chip";
  const SHELF_KEY = "casamia_fit_shelf";
  const FILTERS_KEY = "casamia_fit_filters";
  const KCAL_KEY = "casamia_fit_kcal";
  const KCAL_MIN = 200;
  const KCAL_MAX = 1000;
  const KCAL_STEP = 50;
  const KCAL_DEFAULT = 400;
  const SHELVES = ["all", "salad", "smoothie", "dressing", "candy"];
  const SHELF_ICON = { salad: "🥗", smoothie: "🥤", dressing: "🫙", candy: "🍬" };
  const FILTER_GROUPS = [
    { id: "ingredients", icon: "bowl", chips: ["chicken", "shrimp", "tuna", "turkey", "salmon", "avocado", "feta", "nuts"] },
    { id: "features", icon: "leaf", chips: ["none", "protein", "fiber", "glutenfree"] },
    { id: "calories", icon: "flame", chips: ["kcal"] }
  ];
  const FILTER_IDS = FILTER_GROUPS.flatMap((group) => group.chips);

  function readStore(key) {
    try {
      return sessionStorage.getItem(key) || "";
    } catch {
      return "";
    }
  }

  function writeStore(key, value) {
    try {
      if (value) sessionStorage.setItem(key, value);
      else sessionStorage.removeItem(key);
    } catch {
      /* private mode */
    }
  }

  function readFitSelection() {
    const savedShelf = readStore(SHELF_KEY);
    const savedFilters = readStore(FILTERS_KEY);
    if (savedShelf || savedFilters) {
      let parsed = [];
      try {
        const list = JSON.parse(savedFilters || "[]");
        parsed = FILTER_IDS.filter((id) => Array.isArray(list) && list.includes(id));
      } catch {
        parsed = [];
      }
      return { shelf: SHELVES.includes(savedShelf) ? savedShelf : "all", filters: parsed };
    }
    const legacy = readStore(CHIP_KEY);
    if (SHELVES.includes(legacy)) return { shelf: legacy || "all", filters: [] };
    if (FILTER_IDS.includes(legacy)) return { shelf: "all", filters: [legacy] };
    return { shelf: "all", filters: [] };
  }

  function snapKcal(value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return null;
    const snapped = Math.round(n / KCAL_STEP) * KCAL_STEP;
    if (snapped < KCAL_MIN || snapped > KCAL_MAX) return null;
    return snapped;
  }

  function persistFit(nextShelf, nextFilters, nextKcal) {
    const clean = (nextFilters || []).filter((id) => id !== "kcal");
    writeStore(SHELF_KEY, nextShelf === "all" ? "" : nextShelf);
    writeStore(FILTERS_KEY, clean.length ? JSON.stringify(clean) : "");
    writeStore(CHIP_KEY, "");
    writeStore(KCAL_KEY, nextKcal == null ? "" : String(nextKcal));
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

  function fold(value) {
    return String(value || "")
      .toLocaleLowerCase()
      .replace(/ё/g, "е")
      .replace(/ı/g, "i")
      .trim();
  }

  function boot() {
    const grid = document.getElementById("fit-grid");
    const tools = document.getElementById("fit-tools");
    const sortWrap = document.getElementById("fit-sort");
    const input = document.getElementById("fit-search");
    if (!grid || !tools || !sortWrap || !input || typeof CasaMia === "undefined") return;

    let sort = SORTS.some((item) => item.id === readStore(SORT_KEY)) ? readStore(SORT_KEY) : "menu";
    let query = readStore(SEARCH_KEY);
    let open = false;
    let sheetOpen = false;
    let draft = [];
    let scrollY = 0;
    const loaded = readFitSelection();
    let shelf = loaded.shelf;
    let filters = loaded.filters.filter((id) => id !== "kcal");
    let kcalMax = snapKcal(readStore(KCAL_KEY));
    if (kcalMax == null && loaded.filters.includes("kcal")) kcalMax = KCAL_DEFAULT;
    let kcalDraft = KCAL_DEFAULT;
    const menu = document.getElementById("fit-sort-menu");
    const button = document.getElementById("fit-sort-btn");
    const label = document.getElementById("fit-sort-label");
    const clear = document.getElementById("fit-search-clear");
    const empty = document.createElement("p");
    empty.className = "catalog-empty";
    empty.hidden = true;
    grid.appendChild(empty);

    input.value = query;
    input.placeholder = CasaMia.t("sort.fit_search_ph");
    input.setAttribute("aria-label", CasaMia.t("sort.fit_search"));
    if (clear) clear.setAttribute("aria-label", CasaMia.t("sort.clear"));
    empty.textContent = CasaMia.t("sort.fit_empty");

    function num(card, key) {
      return Number(card.dataset[key]) || 0;
    }

    function byName(a, b) {
      const locale = document.documentElement.lang || "ru";
      return (a.dataset.name || "").localeCompare(b.dataset.name || "", locale, { sensitivity: "base", numeric: true });
    }

    function compare(a, b) {
      if (sort === "name-asc") return byName(a, b) || num(a, "order") - num(b, "order");
      if (sort === "name-desc") return byName(b, a) || num(a, "order") - num(b, "order");
      if (sort === "kcal-asc") return num(a, "kcal") - num(b, "kcal") || byName(a, b);
      if (sort === "kcal-desc") return num(b, "kcal") - num(a, "kcal") || byName(a, b);
      if (sort === "protein-desc") return num(b, "protein") - num(a, "protein") || byName(a, b);
      if (sort === "price-asc") return num(a, "price") - num(b, "price") || byName(a, b);
      if (sort === "price-desc") return num(b, "price") - num(a, "price") || byName(a, b);
      return num(a, "order") - num(b, "order");
    }

    function matchesChip(card, chip) {
      const tags = (card.dataset.tags || "").split(/\s+/).filter(Boolean);
      const listed = ["salad", "smoothie", "dressing", "candy", "chicken", "shrimp", "tuna", "turkey", "salmon", "feta", "avocado", "nuts", "protein", "fiber"];
      if (listed.includes(chip)) return tags.includes(chip);
      if (chip === "none") return !tags.includes("nuts");
      if (chip === "glutenfree") return !tags.includes("gluten");
      return true;
    }

    function matches(card, nextFilters = filters, nextKcal = kcalMax) {
      const needle = fold(query);
      if (needle && !fold(card.dataset.search).includes(needle)) return false;
      if (shelf !== "all" && !matchesChip(card, shelf)) return false;
      if (!nextFilters.every((id) => matchesChip(card, id))) return false;
      if (nextKcal == null) return true;
      const kcal = num(card, "kcal");
      return kcal > 0 && kcal <= nextKcal;
    }

    function matchCount(nextFilters, nextKcal) {
      return [...grid.querySelectorAll("[data-fit-card]")].filter((card) => matches(card, nextFilters, nextKcal)).length;
    }

    function renderSort() {
      const active = SORTS.find((item) => item.id === sort) || SORTS[0];
      if (label) label.textContent = sort === "menu" ? CasaMia.t("sort.label") : CasaMia.t(active.key);
      button.classList.toggle("is-on", sort !== "menu");
      menu.innerHTML = SORTS.map((item) => `
        <button type="button" class="sort-option${item.id === sort ? " is-active" : ""}" role="option" aria-selected="${item.id === sort ? "true" : "false"}" data-sort="${item.id}">${CasaMia.t(item.key)}</button>
      `).join("");
      menu.querySelectorAll("[data-sort]").forEach((option) => {
        option.addEventListener("click", (event) => {
          event.stopPropagation();
          sort = option.dataset.sort;
          writeStore(SORT_KEY, sort === "menu" ? "" : sort);
          closeMenu();
          renderSort();
          apply();
        });
      });
    }

    function closeMenu() {
      open = false;
      menu.hidden = true;
      button.setAttribute("aria-expanded", "false");
    }

    const SHELF_ORDER = ["salad", "smoothie", "candy", "dressing"];

    function shelfOf(card) {
      return SHELF_ORDER.includes(card.dataset.shelf) ? card.dataset.shelf : "";
    }

    function apply() {
      grid.querySelectorAll(".fit-shelf-title").forEach((title) => title.remove());
      const cards = [...grid.querySelectorAll("[data-fit-card]")];
      cards.forEach((card) => {
        card.hidden = !matches(card);
      });
      const shown = cards.filter((card) => !card.hidden);
      if (sort === "menu") {
        shown.sort((a, b) => num(a, "order") - num(b, "order") || byName(a, b));
        SHELF_ORDER.forEach((name) => {
          const group = shown.filter((card) => shelfOf(card) === name);
          if (!group.length) return;
          const title = document.createElement("h2");
          title.className = "fit-shelf-title";
          title.textContent = CasaMia.t(`sort.fit_chip_${name}`);
          grid.appendChild(title);
          group.forEach((card) => grid.appendChild(card));
        });
        shown.filter((card) => !shelfOf(card)).forEach((card) => grid.appendChild(card));
      } else {
        cards.sort(compare);
        cards.forEach((card) => grid.appendChild(card));
      }
      if (sort === "menu") cards.filter((card) => card.hidden).forEach((card) => grid.appendChild(card));
      empty.hidden = shown.length > 0;
      grid.appendChild(empty);
      if (clear) clear.hidden = !query.trim();
      const countEl = document.getElementById("catalog-count");
      if (countEl) countEl.textContent = CasaMia.catalogFoundLabel(shown.length);
      if (sheetOpen) paintSheet();
    }

    function fitSvg(name) {
      const common = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"';
      if (name === "filter") return `<svg ${common}><path d="M4 6h16M7 12h10M10 18h4"/></svg>`;
      if (name === "bowl") return `<svg ${common}><path d="M4 11h16M6.5 11c.4 4.2 2.6 7 5.5 7s5.1-2.8 5.5-7"/><path d="M12 4v4"/></svg>`;
      if (name === "leaf") return `<svg ${common}><path d="M5 19c8 0 12-6 14-14-8 2-14 6-14 14z"/><path d="M5 19c2-4 6-7 11-9"/></svg>`;
      if (name === "flame") return `<svg ${common}><path d="M12 3c2 3 5 4.2 5 8a5 5 0 0 1-10 0c0-1.6 1-3 1.8-4.2C10 8.2 11 8 11 8c0-2 .6-3.6 1-5z"/></svg>`;
      return `<svg ${common}><path d="M6 9l6 6 6-6"/></svg>`;
    }

    function chipLabel(id) {
      if (id === "kcal") return CasaMia.t("sort.fit_kcal_upto", { n: kcalMax == null ? kcalDraft : kcalMax });
      const button = document.querySelector(`[data-fit-shelf="${id}"], [data-fit-filter="${id}"], [data-draft="${id}"]`);
      if (id === "kcal-any") return CasaMia.t("sort.fit_kcal_any");
      if (button && id !== "kcal-any") {
        const clone = button.cloneNode(true);
        clone.querySelectorAll(".chip-check, .chip-ico").forEach((node) => node.remove());
        const text = clone.textContent.trim();
        if (text) return text;
      }
      if (id === "all") return CasaMia.t("all");
      return CasaMia.t(`sort.fit_chip_${id}`);
    }

    function paintSelection() {
      document.querySelectorAll("[data-fit-shelf]").forEach((item) => {
        const on = item.dataset.fitShelf === shelf;
        item.classList.toggle("active", on);
        item.setAttribute("aria-pressed", on ? "true" : "false");
      });
      document.querySelectorAll("#fit-tools [data-fit-filter]").forEach((item) => {
        const id = item.dataset.fitFilter;
        const on = id === "kcal-any" ? kcalMax == null : id === "kcal" ? kcalMax != null : filters.includes(id);
        item.classList.toggle("active", on);
        item.setAttribute("aria-pressed", on ? "true" : "false");
        if (id === "kcal") {
          const check = item.querySelector(".chip-check");
          item.textContent = kcalMax != null ? CasaMia.t("sort.fit_kcal_upto", { n: kcalMax }) : CasaMia.t("sort.fit_chip_kcal");
          if (check) item.append(check);
        }
      });
      const total = filters.length + (kcalMax != null ? 1 : 0);
      const badge = document.querySelector("#fit-filter-open .fit-badge");
      const trigger = document.getElementById("fit-filter-open");
      if (badge) {
        badge.hidden = !total;
        badge.textContent = String(total);
      }
      if (trigger) {
        trigger.classList.toggle("is-on", total > 0);
        const label = CasaMia.t("sort.fit_filters");
        trigger.setAttribute("aria-label", total ? `${label}: ${total}` : label);
      }
      const deskReset = document.getElementById("fit-desktop-reset");
      if (deskReset) deskReset.hidden = !total;
      paintDesktopKcal();
      const active = document.getElementById("fit-active");
      if (!active) return;
      const shown = filters.slice();
      if (kcalMax != null) shown.push("kcal");
      if (!shown.length) {
        active.hidden = true;
        active.innerHTML = "";
        return;
      }
      active.hidden = false;
      active.innerHTML = shown.map((id) => `
        <button type="button" class="fit-active-chip" data-fit-remove="${id}">${chipLabel(id)}<span aria-hidden="true">×</span></button>
      `).join("") + `<button type="button" class="fit-active-reset" data-fit-reset>${CasaMia.t("sort.fit_reset")}</button>`;
    }

    function kcalSliderMarkup(value) {
      const ticks = [];
      for (let n = KCAL_MIN; n <= KCAL_MAX; n += KCAL_STEP) {
        const major = n % 200 === 0;
        ticks.push(`<span class="kcal-tick${major ? " is-major" : ""}">${major ? n : ""}</span>`);
      }
      const pct = ((value - KCAL_MIN) / (KCAL_MAX - KCAL_MIN)) * 100;
      return `<div class="kcal-slider" style="--kcal-pct:${pct}%">
        <p class="kcal-slider-readout">${CasaMia.t("sort.fit_kcal_upto", { n: value })}</p>
        <input class="kcal-range" type="range" min="${KCAL_MIN}" max="${KCAL_MAX}" step="${KCAL_STEP}" value="${value}" aria-valuemin="${KCAL_MIN}" aria-valuemax="${KCAL_MAX}" aria-valuenow="${value}" aria-label="${CasaMia.t("sort.fit_group_calories")}" data-kcal-range>
        <div class="kcal-scale" aria-hidden="true">${ticks.join("")}</div>
      </div>`;
    }

    function paintDesktopKcal() {
      const range = document.querySelector("#fit-tools [data-kcal-range]");
      if (!range) return;
      const live = document.activeElement === range;
      const value = live ? (snapKcal(range.value) || KCAL_DEFAULT) : (kcalMax == null ? KCAL_DEFAULT : kcalMax);
      const box = range.closest(".kcal-slider");
      const pct = ((value - KCAL_MIN) / (KCAL_MAX - KCAL_MIN)) * 100;
      if (box) box.style.setProperty("--kcal-pct", `${pct}%`);
      if (!live) range.value = String(kcalMax == null ? KCAL_DEFAULT : kcalMax);
      range.setAttribute("aria-valuenow", String(value));
      const readout = box?.querySelector(".kcal-slider-readout");
      if (readout) readout.textContent = CasaMia.t("sort.fit_kcal_upto", { n: value });
    }

    function commitDesktopKcal(range) {
      const next = snapKcal(range.value);
      if (next == null) return;
      kcalMax = next;
      persistFit(shelf, filters, kcalMax);
      paintSelection();
      apply();
    }

    function paintKcalSlider() {
      const range = document.querySelector("#fit-sheet [data-kcal-range]");
      if (!range) return;
      const box = range.closest(".kcal-slider");
      const pct = ((kcalDraft - KCAL_MIN) / (KCAL_MAX - KCAL_MIN)) * 100;
      if (box) box.style.setProperty("--kcal-pct", `${pct}%`);
      if (document.activeElement !== range) range.value = String(kcalDraft);
      range.setAttribute("aria-valuenow", String(kcalDraft));
      const readout = box?.querySelector(".kcal-slider-readout");
      if (readout) readout.textContent = CasaMia.t("sort.fit_kcal_upto", { n: kcalDraft });
    }

    function renderSheetBody() {
      const body = document.getElementById("fit-sheet-body");
      if (!body) return;
      body.innerHTML = FILTER_GROUPS.map((group) => {
        const content = group.id === "calories"
          ? kcalSliderMarkup(kcalDraft)
          : `<div class="fit-group-chips">${group.chips.map((id) => {
            const on = draft.includes(id);
            return `<button type="button" class="filter-btn filter-chip${on ? " active" : ""}" data-draft="${id}" aria-pressed="${on ? "true" : "false"}">${chipLabel(id)}<span class="chip-check" aria-hidden="true">✓</span></button>`;
          }).join("")}</div>`;
        return `<section class="fit-group-card">
          <h4 class="fit-group-title"><span class="fit-group-ico">${fitSvg(group.icon)}</span>${CasaMia.t(`sort.fit_group_${group.id}`)}</h4>
          ${content}
        </section>`;
      }).join("");
    }

    function paintSheet() {
      const root = document.getElementById("fit-sheet");
      if (!root) return;
      const title = root.querySelector("#fit-sheet-title");
      const close = root.querySelector(".fit-sheet-close");
      const backdrop = root.querySelector(".fit-sheet-backdrop");
      const reset = root.querySelector("#fit-sheet-reset");
      const applyBtn = root.querySelector("#fit-sheet-apply");
      if (title) title.textContent = CasaMia.t("sort.fit_filters_title");
      const closeLabel = CasaMia.t("sort.fit_close");
      if (close) {
        close.textContent = "×";
        close.setAttribute("aria-label", closeLabel);
      }
      if (backdrop) backdrop.setAttribute("aria-label", closeLabel);
      if (reset) reset.textContent = CasaMia.t("sort.fit_reset");
      if (applyBtn) applyBtn.textContent = CasaMia.fitShowLabel(matchCount(draft.filter((id) => id !== "kcal"), kcalDraft));
      root.querySelectorAll("[data-draft]").forEach((item) => {
        const id = item.dataset.draft;
        const on = draft.includes(id);
        item.classList.toggle("active", on);
        item.setAttribute("aria-pressed", on ? "true" : "false");
      });
      paintKcalSlider();
    }

    function lockScroll() {
      scrollY = window.scrollY || 0;
      document.body.classList.add("fit-sheet-open");
      document.body.style.position = "fixed";
      document.body.style.top = `-${scrollY}px`;
      document.body.style.left = "0";
      document.body.style.right = "0";
      document.body.style.width = "100%";
    }

    function unlockScroll() {
      if (!document.body.classList.contains("fit-sheet-open")) return;
      document.body.classList.remove("fit-sheet-open");
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.left = "";
      document.body.style.right = "";
      document.body.style.width = "";
      window.scrollTo(0, scrollY);
    }

    function openSheet() {
      if (sheetOpen) return;
      closeMenu();
      draft = filters.filter((id) => id !== "kcal");
      kcalDraft = kcalMax == null ? KCAL_DEFAULT : kcalMax;
      renderSheetBody();
      paintSheet();
      const root = document.getElementById("fit-sheet");
      root.hidden = false;
      lockScroll();
      window.requestAnimationFrame(() => {
        root.classList.add("is-open");
        sheetOpen = true;
        root.querySelector(".fit-sheet-close")?.focus();
      });
    }

    function closeSheet() {
      const root = document.getElementById("fit-sheet");
      if (!root || (!sheetOpen && root.hidden)) return;
      sheetOpen = false;
      root.classList.remove("is-open");
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        root.hidden = true;
        unlockScroll();
      };
      const panel = root.querySelector(".fit-sheet-panel");
      if (!panel || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        done();
        return;
      }
      panel.addEventListener("transitionend", done, { once: true });
      window.setTimeout(done, 420);
    }

    function commitFilters(next, nextKcal = kcalMax) {
      filters = FILTER_IDS.filter((id) => id !== "kcal" && next.includes(id));
      kcalMax = snapKcal(nextKcal);
      persistFit(shelf, filters, kcalMax);
      paintSelection();
      apply();
    }

    function mountFilters() {
      const bar = tools.previousElementSibling;
      const layout = document.createElement("div");
      layout.className = "catalog-layout";
      bar.before(layout);
      layout.append(bar);

      const shelves = document.createElement("div");
      shelves.className = "filters fit-shelves";
      shelves.id = "fit-shelves";
      SHELVES.forEach((id) => {
        const item = tools.querySelector(`[data-chip="${id}"]`);
        if (!item) return;
        item.dataset.fitShelf = id;
        item.removeAttribute("data-chip");
        item.setAttribute("aria-pressed", "false");
        if (SHELF_ICON[id]) item.insertAdjacentHTML("afterbegin", `<span class="chip-ico" aria-hidden="true">${SHELF_ICON[id]}</span>`);
        shelves.append(item);
      });
      layout.append(shelves);
      bindHScroll(shelves);

      const actions = document.createElement("div");
      actions.className = "fit-actions";
      actions.id = "fit-actions";
      actions.innerHTML = `
        <button type="button" class="sort-btn fit-filter-btn" id="fit-filter-open" aria-haspopup="dialog" aria-controls="fit-sheet">
          ${fitSvg("filter")}
          <span>${CasaMia.t("sort.fit_filters")}</span>
          <span class="fit-badge" aria-hidden="true" hidden>0</span>
        </button>`;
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
      const groups = document.createElement("div");
      groups.className = "fit-groups";
      FILTER_GROUPS.forEach((group) => {
        const section = document.createElement("section");
        section.className = "fit-group";
        const title = document.createElement("h3");
        title.className = "fit-group-title";
        title.innerHTML = `<span class="fit-group-ico">${fitSvg(group.icon)}</span>${CasaMia.t(`sort.fit_group_${group.id}`)}`;
        section.append(title);
        if (group.id === "calories") {
          section.insertAdjacentHTML("beforeend", kcalSliderMarkup(kcalMax == null ? KCAL_DEFAULT : kcalMax));
        } else {
          const row = document.createElement("div");
          row.className = "fit-group-chips";
          group.chips.forEach((id) => {
            const item = tools.querySelector(`[data-chip="${id}"]`);
            if (!item) return;
            item.dataset.fitFilter = id;
            item.removeAttribute("data-chip");
            item.classList.add("filter-chip");
            item.insertAdjacentHTML("beforeend", `<span class="chip-check" aria-hidden="true">✓</span>`);
            row.append(item);
          });
          section.append(row);
        }
        groups.append(section);
      });
      const reset = document.createElement("button");
      reset.type = "button";
      reset.id = "fit-desktop-reset";
      reset.className = "fit-active-reset fit-desktop-reset";
      reset.textContent = CasaMia.t("sort.fit_reset");
      reset.hidden = true;
      reset.addEventListener("click", () => commitFilters([], null));
      groups.prepend(reset);
      tools.innerHTML = "";
      tools.append(groups);
      layout.append(tools);
      const commitRange = (event) => {
        const range = event.target.closest("[data-kcal-range]");
        if (range) commitDesktopKcal(range);
      };
      tools.addEventListener("input", commitRange);
      tools.addEventListener("change", commitRange);

      const sheet = document.createElement("div");
      sheet.className = "fit-sheet";
      sheet.id = "fit-sheet";
      sheet.hidden = true;
      sheet.innerHTML = `
        <button type="button" class="fit-sheet-backdrop" data-fit-dismiss tabindex="-1"></button>
        <div class="fit-sheet-panel" role="dialog" aria-modal="true" aria-labelledby="fit-sheet-title">
          <div class="fit-sheet-grab" data-fit-grab><div class="fit-sheet-handle" aria-hidden="true"></div></div>
          <div class="fit-sheet-head">
            <h3 class="fit-sheet-title" id="fit-sheet-title"></h3>
            <button type="button" class="fit-sheet-close" data-fit-dismiss>×</button>
          </div>
          <div class="fit-sheet-body" id="fit-sheet-body"></div>
          <div class="fit-sheet-foot">
            <button type="button" class="btn btn-secondary" id="fit-sheet-reset"></button>
            <button type="button" class="btn btn-primary" id="fit-sheet-apply"></button>
          </div>
        </div>`;
      document.body.append(sheet);
      const grab = sheet.querySelector("[data-fit-grab]");
      const panel = sheet.querySelector(".fit-sheet-panel");
      let dragging = false;
      let startY = 0;
      let lastY = 0;
      grab.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) return;
        dragging = true;
        startY = lastY = event.clientY;
        panel.style.transition = "none";
      });
      grab.addEventListener("pointermove", (event) => {
        if (!dragging) return;
        lastY = event.clientY;
        panel.style.transform = `translateY(${Math.max(0, event.clientY - startY)}px)`;
      });
      const endDrag = () => {
        if (!dragging) return;
        dragging = false;
        const dy = Math.max(0, lastY - startY);
        panel.style.transition = "";
        panel.style.transform = "";
        if (dy > 88) closeSheet();
      };
      grab.addEventListener("pointerup", endDrag);
      grab.addEventListener("pointercancel", endDrag);
      window.matchMedia("(min-width: 768px)").addEventListener("change", (event) => {
        if (event.matches) closeSheet();
      });
    }

    button.addEventListener("click", (event) => {
      event.stopPropagation();
      open = !open;
      menu.hidden = !open;
      button.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", (event) => {
      if (!event.target.closest("#fit-sort")) closeMenu();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (sheetOpen) {
        closeSheet();
        return;
      }
      if (document.activeElement === input && input.value) {
        input.value = "";
        query = "";
        writeStore(SEARCH_KEY, "");
        apply();
        return;
      }
      closeMenu();
    });
    input.addEventListener("input", () => {
      query = input.value;
      writeStore(SEARCH_KEY, query.trim());
      apply();
    });
    clear?.addEventListener("click", (event) => {
      event.preventDefault();
      input.value = "";
      query = "";
      writeStore(SEARCH_KEY, "");
      apply();
      input.focus();
    });
    mountFilters();
    CasaMia.bindStickySearch(document.querySelector(".catalog-search"));
    document.getElementById("fit-shelves")?.addEventListener("click", (event) => {
      const item = event.target.closest("[data-fit-shelf]");
      if (!item) return;
      shelf = SHELVES.includes(item.dataset.fitShelf) ? item.dataset.fitShelf : "all";
      persistFit(shelf, filters, kcalMax);
      paintSelection();
      apply();
    });
    tools.addEventListener("click", (event) => {
      const item = event.target.closest("[data-fit-filter]");
      if (!item) return;
      const id = item.dataset.fitFilter;
      if (id === "kcal-any") commitFilters(filters, null);
      else if (id === "kcal") commitFilters(filters, kcalMax === KCAL_DEFAULT ? null : KCAL_DEFAULT);
      else if (filters.includes(id)) commitFilters(filters.filter((value) => value !== id));
      else commitFilters(filters.concat(id));
    });
    document.getElementById("fit-active")?.addEventListener("click", (event) => {
      const remove = event.target.closest("[data-fit-remove]");
      if (remove) {
        if (remove.dataset.fitRemove === "kcal") commitFilters(filters, null);
        else commitFilters(filters.filter((value) => value !== remove.dataset.fitRemove));
        return;
      }
      if (event.target.closest("[data-fit-reset]")) commitFilters([], null);
    });
    document.getElementById("fit-filter-open")?.addEventListener("click", (event) => {
      event.stopPropagation();
      openSheet();
    });
    const sheet = document.getElementById("fit-sheet");
    sheet?.addEventListener("click", (event) => {
      if (event.target.closest("[data-fit-dismiss]")) {
        closeSheet();
        return;
      }
      const draftBtn = event.target.closest("[data-draft]");
      if (draftBtn) {
        const id = draftBtn.dataset.draft;
        if (draft.includes(id)) draft = draft.filter((value) => value !== id);
        else draft = draft.concat(id);
        draft = FILTER_IDS.filter((item) => item !== "kcal" && draft.includes(item));
        paintSheet();
        return;
      }
      if (event.target.closest("#fit-sheet-reset")) {
        draft = [];
        kcalDraft = KCAL_DEFAULT;
        paintSheet();
        return;
      }
      if (event.target.closest("#fit-sheet-apply")) {
        commitFilters(draft, kcalDraft);
        closeSheet();
      }
    });
    sheet?.addEventListener("input", (event) => {
      const range = event.target.closest("[data-kcal-range]");
      if (!range) return;
      const next = snapKcal(range.value);
      if (next == null) return;
      kcalDraft = next;
      paintSheet();
    });
    sheet?.addEventListener("keydown", (event) => {
      if (event.key !== "Tab" || !sheetOpen) return;
      const items = [...sheet.querySelectorAll("button")].filter((el) => el.tabIndex >= 0 && el.offsetParent !== null);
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

    renderSort();
    paintSelection();
    apply();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
