/**
 * Calc Coffee - Controlador de Interface: Curadoria de Cafés & Equipamentos (StoreView)
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.StoreView = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {

  let currentCategory = "all";

  function init() {
    bindCategories();
    render(currentCategory);
  }

  function bindCategories() {
    const buttons = document.querySelectorAll(".shop-category-btn");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentCategory = btn.dataset.category || "all";
        render(currentCategory);
      });
    });
  }

  function render(category = "all") {
    const container = document.getElementById("products-feed");
    if (!container || typeof CoffeeStore === "undefined") return;

    const products = CoffeeStore.getProducts(category);
    if (!products || products.length === 0) {
      container.innerHTML = '<div class="history-empty-state">Nenhum produto encontrado nesta categoria.</div>';
      return;
    }

    container.innerHTML = products.map((p) => `
      <div class="product-card" data-id="${p.id}">
        <span class="product-tag">${p.badge || "Recomendado"}</span>
        <h3 class="product-title">${p.title}</h3>
        <div class="product-roaster">${p.roaster} • ${p.package || ""}</div>
        <div class="product-notes">${p.notes}</div>
        <div class="product-footer">
          <div>
            <div class="product-price">${p.price}</div>
            <div style="font-size:10px; color:var(--text-muted);">Cupom: <strong>${p.coupon || "CALCCOFFEE10"}</strong></div>
          </div>
          <a href="${p.link}" target="_blank" rel="noopener noreferrer" class="btn-buy" data-id="${p.id}" data-title="${p.title}">
            Comprar ↗
          </a>
        </div>
      </div>
    `).join("");

    container.querySelectorAll(".btn-buy").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        const title = btn.getAttribute("data-title");
        if (typeof CoffeeAnalytics !== "undefined" && CoffeeAnalytics.trackAffiliateClick) {
          CoffeeAnalytics.trackAffiliateClick(id, title);
        }
      });
    });
  }

  return { init, render };
});
