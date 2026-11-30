function productIdFromHref(href) {
  const match = String(href || "").match(/\/p\/([^/?#]+)/);
  return match ? decodeURIComponent(match[1]) : "";
}

function hideUnavailableStaticCards() {
  if (document.getElementById("product-root")) return;
  const visible = new Set(CasaMia.visibleProducts().map((product) => product.id));
  document.querySelectorAll(".product-grid .product-card").forEach((card) => {
    const href = card.querySelector("a[href]")?.getAttribute("href");
    const id = productIdFromHref(href);
    if (id && !visible.has(id)) card.remove();
  });
}

function productIsListed(product) {
  if (!product || product.available === false) return false;
  const category = CasaMia.getAllCategories().find((item) => item.id === product.categoryId);
  return !!category && category.enabled !== false;
}

async function initProductPage() {
  await CasaMia.loadData();
  CasaMia.bindHeader();
  if (window.CasaMiaCart) CasaMiaCart.mount();
  hideUnavailableStaticCards();

  const root = document.getElementById("product-root");
  if (!root) return;
  const params = new URLSearchParams(location.search);
  const id = params.get("id") || document.body.dataset.productId || "";
  const product = CasaMia.getProduct(id);

  if (!productIsListed(product)) {
    root.innerHTML = `<p>${CasaMia.t("not_found")}</p><a class="btn btn-secondary" href="${CasaMia.homeHref("#menu")}">${CasaMia.t("back_menu")}</a>`;
    return;
  }

  let activeVariant = product.variants?.[0] || null;
  render(product, activeVariant);

  document.addEventListener("casamia:lang", () => render(product, activeVariant));

  function render(p, variant) {
    const category = CasaMia.getCategory(p.categoryId);
    const seo = window.CasaMiaSeo
      ? CasaMiaSeo.productSeo(p, CasaMia.getLang(), category)
      : { title: `${CasaMia.localized(p.name)} | Casa Mia`, description: CasaMia.localized(p.description), name: CasaMia.localized(p.name) };
    CasaMia.applySeo({ title: seo.title, description: seo.description });
    const photos = (p.images || []).filter(Boolean);
    const img = CasaMia.mediaUrl(p.thumbnail || photos[0]);
    const shots = photos.length > 1
      ? `<div class="product-shots">${photos.map((src) => {
          const url = CasaMia.mediaUrl(src);
          return `<button type="button" class="product-shot" data-shot="${url}"><img src="${url}" alt=""></button>`;
        }).join("")}</div>`
      : "";
    const ld = window.CasaMiaSeo
      ? CasaMiaSeo.productJsonLd({ ...p, price: variant ? variant.price : p.price }, CasaMia.getLang(), category)
      : null;
    if (ld) CasaMia.setJsonLd("schema-product", ld);
  const variantsHtml = p.variants?.length
      ? `<div>
          <strong style="font-size:.8rem;letter-spacing:.06em;text-transform:uppercase;color:var(--terracotta)">${CasaMia.t("choose_size")}</strong>
          <div class="variants">
            ${p.variants
              .map(
                (v) =>
                  `<button type="button" class="variant-btn ${variant?.id === v.id ? "active" : ""}" data-vid="${v.id}">${CasaMia.localized(v.label)} · ${v.price} ₺</button>`
              )
              .join("")}
          </div>
        </div>`
      : "";

    const cart = window.CasaMiaCart;
    const fav = cart ? cart.favBtnHtml(p.id) : "";
    const controls = cart
      ? cart.controlsHtml(p.id, { size: "lg", variantId: variant?.id || "" })
      : `<a class="btn btn-wa" href="${CasaMia.orderLink(p, variant)}" target="_blank" rel="noopener">${CasaMia.t("order_more")}</a>`;

    const catName = category ? CasaMia.localized(category.name) : "";
    root.innerHTML = `
      <nav class="crumbs" aria-label="breadcrumb">
        <a href="${CasaMia.homeHref("#menu")}">${CasaMia.t("nav_home")}</a>
        ${catName ? `<span aria-hidden="true">/</span> <a href="${CasaMia.categoryHref(category.id)}">${catName}</a>` : ""}
        <span aria-hidden="true">/</span> <span>${CasaMia.localized(p.name)}</span>
      </nav>
      <a class="back-link" href="${CasaMia.homeHref("#menu")}">← ${CasaMia.t("back_menu")}</a>
      <div class="product-layout">
        <div>
          <div class="product-gallery">
            <img src="${img}" alt="${CasaMia.localized(p.name)}" width="800" height="800" fetchpriority="high" decoding="async" draggable="false">
            ${CasaMia.saleMarkHtml(p)}
          </div>
          ${shots}
        </div>
        <div class="product-info">
          ${CasaMia.badgeHtml(p)}
          <div class="product-title-row">
            <h1>${CasaMia.localized(p.name)}</h1>
            ${fav}
          </div>
          <p class="desc">${CasaMia.localized(p.description)}</p>
          ${variantsHtml}
          <div class="price" style="font-size:1.6rem;margin:.4rem 0">${CasaMia.formatPrice(p, variant)}</div>
          <div class="weight" style="margin-bottom:1rem">${CasaMia.formatWeight(p, variant)}</div>
          <div class="btn-row product-cart-row">
            ${controls}
            <a class="btn btn-secondary" data-ig href="${CasaMia.igLink()}" target="_blank" rel="noopener">${CasaMia.t("cta_ig")}</a>
          </div>
          <div class="product-facts">
            ${nutritionFacts(p)}
            <div class="fact"><strong>${CasaMia.t("ingredients")}</strong>${CasaMia.localized(p.ingredients)}</div>
            ${CasaMia.localized(p.cook) ? `<div class="fact"><strong>${CasaMia.t("how_cook")}</strong>${CasaMia.localized(p.cook)}</div>` : ""}
            ${CasaMia.localized(p.serveWith) ? `<div class="fact"><strong>${CasaMia.t("serve")}</strong>${CasaMia.localized(p.serveWith)}</div>` : ""}
          </div>
        </div>
      </div>`;

    root.querySelectorAll("[data-shot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const photo = root.querySelector(".product-gallery img");
        if (photo) photo.src = btn.dataset.shot;
      });
    });

    root.querySelectorAll(".variant-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeVariant = p.variants.find((v) => v.id === btn.dataset.vid);
        render(p, activeVariant);
      });
    });
  }
}

function nutritionFacts(product) {
  const n = product.nutrition || {};
  const has = ["kcal", "protein", "fat", "carbs"].some((key) => Number(n[key]) > 0);
  if (!has) return "";
  const grams = Number(product.nutritionGrams || product.weight) || 0;
  const scale = grams > 0 ? grams / 100 : 0;
  const round = (value) => Math.round((Number(value) || 0) * scale);
  const unit = CasaMia.t("grams");
  const line = (kcal, protein, fat, carbs) =>
    `${kcal} ${CasaMia.t("kcal")} · ${CasaMia.t("protein")} ${protein} ${unit} · ${CasaMia.t("fat")} ${fat} ${unit} · ${CasaMia.t("carb")} ${carbs} ${unit}`;
  const portion = scale
    ? `<div class="fact"><strong>${CasaMia.t("nutrition_portion")} ${grams} ${unit}</strong>${line(round(n.kcal), round(n.protein), round(n.fat), round(n.carbs))}</div>`
    : "";
  const per = `<div class="fact"><strong>${CasaMia.t("nutrition_100")}</strong>${line(n.kcal, n.protein, n.fat, n.carbs)}</div>`;
  const fresh = product.madeToOrder
    ? `<div class="fact"><strong>${CasaMia.t(product.fitShelf === "salad" ? "fit_salad_order" : "made_to_order")}</strong>${CasaMia.t(product.fitShelf === "salad" ? "fit_salad_order_text" : "made_to_order_text")}</div>`
    : "";
  const dressing = CasaMia.localized(product.includedDressing);
  const namedSauce = dressing && !/уже заправ|заправлений|already dressed|zeytinyağı ile hazır/i.test(dressing);
  const included = dressing
    ? `<div class="fact"><strong>${CasaMia.t(namedSauce ? "included_dressing_sauce" : "included_dressing")}</strong>${dressing}</div>`
    : "";
  return fresh + portion + per + included;
}

document.addEventListener("DOMContentLoaded", initProductPage);
