/**
 * Calc Coffee - Controlador da Barra de Navegação Inferior (Nav)
 * Padrão Zero-Scroll (sem auto-scroll que desloque a interface)
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.NavView = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {

  function init(onTabChange) {
    document.querySelectorAll(".nav-item").forEach((btn) => {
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
    // Atualiza botões da barra inferior
    document.querySelectorAll(".nav-item").forEach((b) => {
      if (b.dataset.tab === tabId) b.classList.add("active");
      else b.classList.remove("active");
    });

    // Atualiza seções ativas no container
    document.querySelectorAll(".view-section").forEach((sec) => {
      if (sec.id === `view-${tabId}`) sec.classList.add("active");
      else sec.classList.remove("active");
    });
    // Zero-Scroll Pattern: sem window.scrollTo
  }

  return { init, switchTab };
});
