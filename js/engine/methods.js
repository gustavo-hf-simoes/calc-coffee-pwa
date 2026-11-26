/**
 * Calc Coffee - Métodos Filtrados de Extração (Percolação)
 * Ordenação oficial: 1º Melitta, 2º V60, 3º Koar, 4º Kalita Wave, 5º Chemex
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CoffeeMethods = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {

  const METHODS = {
    MELITTA: {
      id: "MELITTA",
      name: "Melitta",
      subtitle: "Filtro trapezoidal clássico com extração equilibrada",
      category: "percolation",
      defaultRatio: "1:15",
      defaultWater: 300,
      defaultGrind: "medium",
      defaultTemp: 93,
      bloomRatio: 2.5,
      bloomTime: 35,
      totalTime: 180,
      paperRetentionFactor: 1.0,
      active: true
    },
    V60: {
      id: "V60",
      name: "Hario V60",
      subtitle: "Cônico com ranhuras espirais para acidez brilhante e clareza",
      category: "percolation",
      defaultRatio: "1:15",
      defaultWater: 300,
      defaultGrind: "medium",
      defaultTemp: 93,
      bloomRatio: 3.0,
      bloomTime: 35,
      totalTime: 180,
      paperRetentionFactor: 1.0,
      active: true
    },
    KOAR: {
      id: "KOAR",
      name: "Koar",
      subtitle: "Método brasileiro com 16 sulcos em relevo para fluxo veloz",
      category: "percolation",
      defaultRatio: "1:14",
      defaultWater: 250,
      defaultGrind: "medium",
      defaultTemp: 94,
      bloomRatio: 2.5,
      bloomTime: 30,
      totalTime: 150,
      paperRetentionFactor: 1.0,
      active: true
    },
    KALITA: {
      id: "KALITA",
      name: "Kalita Wave",
      subtitle: "Base plana e 3 furos para extração uniforme e corpo aveludado",
      category: "percolation",
      defaultRatio: "1:16",
      defaultWater: 300,
      defaultGrind: "medium-coarse",
      defaultTemp: 92,
      bloomRatio: 2.5,
      bloomTime: 35,
      totalTime: 200,
      paperRetentionFactor: 1.05,
      active: true
    },
    CHEMEX: {
      id: "CHEMEX",
      name: "Chemex",
      subtitle: "Filtro de papel grosso de alta retenção para xícara cristalina",
      category: "percolation",
      defaultRatio: "1:16",
      defaultWater: 400,
      defaultGrind: "medium-coarse",
      defaultTemp: 92,
      bloomRatio: 2.5,
      bloomTime: 45,
      totalTime: 240,
      paperRetentionFactor: 1.15,
      active: true
    },
    // Métodos de infusão/imersão desativados temporariamente da tela inicial
    AEROPRESS: {
      id: "AEROPRESS",
      name: "AeroPress",
      subtitle: "Infusão sob pressão de ar manual",
      category: "infusion",
      defaultRatio: "1:13",
      defaultWater: 200,
      defaultGrind: "medium-fine",
      defaultTemp: 88,
      bloomRatio: 2.0,
      bloomTime: 30,
      totalTime: 120,
      paperRetentionFactor: 0.95,
      active: false
    },
    FRENCH_PRESS: {
      id: "FRENCH_PRESS",
      name: "Prensa Francesa",
      subtitle: "Imersão total e filtro de malha metálica",
      category: "infusion",
      defaultRatio: "1:15",
      defaultWater: 350,
      defaultGrind: "coarse",
      defaultTemp: 94,
      bloomRatio: 0,
      bloomTime: 0,
      totalTime: 240,
      paperRetentionFactor: 1.0,
      active: false
    }
  };

  return {
    METHODS,
    getActiveMethods: () => Object.values(METHODS).filter(m => m.active),
    getMethod: (id) => METHODS[id] || METHODS.MELITTA
  };
});
