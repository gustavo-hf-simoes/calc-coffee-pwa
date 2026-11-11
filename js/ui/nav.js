/**
 * Calc Coffee - Controlador da Barra de Navegação Inferior (Nav)
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.NavView = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {

  function init(onTabChange) {
    document.querySelectorAll(".nav-item").forEach(btn => {
      btn.addEventListener("click", () => {
        const tab = btn.dataset.tab;
        switchTab(tab);
        if (typeof onTabChange === "function") {
          onTabChange(tab);
        }
      });
    });
  }

  function switchTab(tabId) {
    // Atualiza botões
    document.querySelectorAll(".nav-item").forEach(b => {
      if (b.dataset.tab === tabId) b.classList.add("active");
      else b.classList.remove("active");
    });

    // Atualiza seções
    document.querySelectorAll(".view-section").forEach(sec => {
      if (sec.id === `view-${tabId}`) sec.classList.add("active");
      else sec.classList.remove("active");
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return { init, switchTab };
});
