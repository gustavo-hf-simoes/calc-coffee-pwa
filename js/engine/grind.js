/**
 * Calc Coffee - Escala de Moagem com Referencias do Dia a Dia
 * Parte da moagem padrao do metodo; o perfil sensorial desloca no maximo 1 degrau.
 * As referencias visuais sao aproximadas: ponto de partida, o ajuste fino vem da prova.
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CoffeeGrind = factory();
})(typeof self !== "undefined" ? self : this, function () {
  const GRIND_SCALE = [
    { id: "extra-fine", label: "Extrafina", reference: "farinha / açúcar de confeiteiro" },
    { id: "fine", label: "Fina", reference: "sal refinado" },
    { id: "medium-fine", label: "Média-fina", reference: "açúcar refinado / areia fina" },
    { id: "medium", label: "Média", reference: "açúcar cristal" },
    { id: "medium-coarse", label: "Média-grossa", reference: "areia grossa" },
    { id: "coarse", label: "Grossa", reference: "sal grosso" }
  ];
  const BASELINE = "medium";

  function indexOf(id) {
    return GRIND_SCALE.findIndex((g) => g.id === id);
  }

  function getGrind(id) {
    return GRIND_SCALE[indexOf(id)] || GRIND_SCALE[indexOf(BASELINE)];
  }

  // Perfil "fino" puxa um degrau para fino; perfil "grosso" um degrau para grosso
  function resolveGrind(methodGrind, profileGrind) {
    const base = indexOf(methodGrind) >= 0 ? indexOf(methodGrind) : indexOf(BASELINE);
    const shift = Math.sign((indexOf(profileGrind) >= 0 ? indexOf(profileGrind) : indexOf(BASELINE)) - indexOf(BASELINE));
    const idx = Math.min(GRIND_SCALE.length - 1, Math.max(1, base + shift)); // filtrados nunca extrafino
    return GRIND_SCALE[idx].id;
  }

  return { GRIND_SCALE, getGrind, resolveGrind };
});
