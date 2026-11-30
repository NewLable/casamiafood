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
    let chip = tools.querySelector(`[data-chip="${readStore(CHIP_KEY)}"]`) ? readStore(CHIP_KEY) : "all";
    let query = readStore(SEARCH_KEY);
    let open = false;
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

    function matches(card) {
      const needle = fold(query);
      if (needle && !fold(card.dataset.search).includes(needle)) return false;
      const tags = (card.dataset.tags || "").split(/\s+/).filter(Boolean);
      const listed = ["salad", "smoothie", "dressing", "candy", "chicken", "shrimp", "tuna", "turkey", "salmon", "feta", "avocado", "nuts", "protein", "fiber"];
      if (listed.includes(chip)) return tags.includes(chip);
      if (chip === "none") return !tags.includes("nuts");
      if (chip === "glutenfree") return !tags.includes("gluten");
      if (chip === "kcal") return num(card, "kcal") > 0 && num(card, "kcal") <= 400;
      return true;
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

    const SHELVES = ["salad", "smoothie", "candy", "dressing"];

    function shelfOf(card) {
      return SHELVES.includes(card.dataset.shelf) ? card.dataset.shelf : "";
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
        SHELVES.forEach((shelf) => {
          const group = shown.filter((card) => shelfOf(card) === shelf);
          if (!group.length) return;
          const title = document.createElement("h2");
          title.className = "fit-shelf-title";
          title.textContent = CasaMia.t(`sort.fit_chip_${shelf}`);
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
    }

    function setChip(next) {
      chip = next;
      writeStore(CHIP_KEY, chip === "all" ? "" : chip);
      tools.querySelectorAll("[data-chip]").forEach((item) => {
        item.classList.toggle("active", item.dataset.chip === chip);
      });
      apply();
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
    tools.addEventListener("click", (event) => {
      const item = event.target.closest("[data-chip]");
      if (!item) return;
      setChip(item.dataset.chip);
    });

    renderSort();
    setChip(chip);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
