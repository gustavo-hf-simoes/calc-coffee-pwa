/**
 * Calc Coffee - Escalas de Proporção (Ratio) e Perfis Sensoriais de Extração
 * Sequência oficial: 1º Gourmet, 2º Clássico, 3º Frutado, 4º Floral, 5º Exótico
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CoffeeRatios = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {

  // Escala expandida de 1:10 até 1:20
  const RATIOS = {
    "1:10": 10,
    "1:11": 11,
    "1:12": 12,
    "1:13": 13,
    "1:14": 14,
    "1:15": 15,
    "1:16": 16,
    "1:17": 17,
    "1:18": 18,
    "1:19": 19,
    "1:20": 20
  };

  const PROFILES = {
    gourmet: {
      id: "gourmet",
      name: "Gourmet / Intenso",
      ratio: "1:12",
      grind: "fine",
      poursCount: 2,
      distribution: [1.2, 1.0],
      suggestedRoast: "dark",
      desc: "Alta densidade e concentração de sólidos. Ideal para quem aprecia corpo denso e persistência prolongada."
    },
    classico: {
      id: "classico",
      name: "Clássico Equilibrado",
      ratio: "1:15",
      grind: "medium",
      poursCount: 3,
      distribution: [1.0, 1.0, 1.0],
      suggestedRoast: "medium",
      desc: "Xícara harmoniosa de acordo com a Golden Cup SCA. Doçura caramelizada e corpo aveludado sem amargor."
    },
    frutado: {
      id: "frutado",
      name: "Notas Frutadas & Cítricas",
      ratio: "1:15",
      grind: "medium-fine",
      poursCount: 3,
      distribution: [1.1, 1.0, 0.9],
      suggestedRoast: "medium",
      desc: "Destaca compostos aromáticos voláteis de frutas amarelas e vermelhas com finalização limpa e viva."
    },
    floral: {
      id: "floral",
      name: "Acidez Viva & Floral",
      ratio: "1:16",
      grind: "medium-coarse",
      poursCount: 4,
      distribution: [1.0, 1.0, 1.0, 1.0],
      suggestedRoast: "medium",
      desc: "Extração translúcida e delicada que preserva notas de jasmim e chá branco com acidez tartárica e málica."
    },
    exotico: {
      id: "exotico",
      name: "Exótico & Anaeróbico",
      ratio: "1:17",
      grind: "coarse",
      poursCount: 4,
      distribution: [0.9, 1.0, 1.0, 1.1],
      suggestedRoast: "light",
      desc: "Microlotes fermentados. Moagem grossa e ratio alto para não sobrecarregar as notas vinosas e de frutas maduras."
    }
  };

  function getRoastForProfile(profileKey) {
    if (profileKey === "exotico") return "light";
    if (profileKey === "gourmet") return "dark";
    return "medium";
  }

  function getProfileForRoast(roastKey) {
    if (roastKey === "light") return "exotico";
    if (roastKey === "dark") return "gourmet";
    return "classico";
  }

  return {
    RATIOS,
    PROFILES,
    getRatioValue: (key) => RATIOS[key] || 15,
    getProfile: (key) => PROFILES[key] || PROFILES.classico,
    getRoastForProfile,
    getProfileForRoast
  };
});
