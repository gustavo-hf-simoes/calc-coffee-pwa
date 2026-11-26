/**
 * Calc Coffee - Receitas Oficiais dos Campeões Mundiais & Nacionais
 * Parâmetros bibliográficos calibrados e cronogramas de despejo dedicados
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CoffeeChampions = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {

  const CHAMPIONS = {
    "tetsu-4-6": {
      id: "tetsu-4-6",
      name: "Método 4:6 (Tetsu Kasuya)",
      subtitle: "Campeão Mundial Brewers Cup 2016 • Hario V60",
      method: "V60",
      methodName: "Hario V60",
      coffee: 20.0,
      water: 300,
      ratio: "1:15",
      temp: 92,
      grind: "coarse",
      grindLabel: "Grossa (Areia de praia / Sal marinho)",
      roast: "light",
      totalTime: 210, // 3:30
      notes: "Moagem grossa. 40% da água inicial (50ml + 70ml) calibra a doçura e acidez; os 60% restantes (3x 60ml) dosam o corpo.",
      // Cronograma oficial em segundos
      timeline: [
        { name: "1º Despejo (Doçura)", start: 0, end: 45, added: 50, targetTotal: 50, isBloom: true },
        { name: "2º Despejo (Acidez)", start: 45, end: 90, added: 70, targetTotal: 120, isBloom: false, pourNumber: 1 },
        { name: "3º Despejo (Corpo)", start: 90, end: 135, added: 60, targetTotal: 180, isBloom: false, pourNumber: 2 },
        { name: "4º Despejo (Força)", start: 135, end: 180, added: 60, targetTotal: 240, isBloom: false, pourNumber: 3 },
        { name: "5º Despejo Final", start: 180, end: 210, added: 60, targetTotal: 300, isBloom: false, pourNumber: 4 }
      ]
    },
    "boram-um": {
      id: "boram-um",
      name: "Receita de Ouro (Boram Um)",
      subtitle: "Campeão Mundial Barista 2023 • Brasil • Hario V60",
      method: "V60",
      methodName: "Hario V60",
      coffee: 20.0,
      water: 300,
      ratio: "1:15",
      temp: 93,
      grind: "medium-coarse",
      grindLabel: "Média-Grossa",
      roast: "light",
      totalTime: 180, // 3:00
      notes: "Despejos gentis e circulares de 80ml com fluxo lento e sem turbulência na borda, preservando florais nobres e acidez aveludada.",
      timeline: [
        { name: "Pré-Infusão (Bloom)", start: 0, end: 40, added: 60, targetTotal: 60, isBloom: true },
        { name: "Despejo 1 (Florais)", start: 40, end: 80, added: 80, targetTotal: 140, isBloom: false, pourNumber: 1 },
        { name: "Despejo 2 (Doçura)", start: 80, end: 120, added: 80, targetTotal: 220, isBloom: false, pourNumber: 2 },
        { name: "Despejo 3 (Final)", start: 120, end: 180, added: 80, targetTotal: 300, isBloom: false, pourNumber: 3 }
      ]
    },
    "leo-moco": {
      id: "leo-moco",
      name: "Pulsos Rápidos (Léo Moço)",
      subtitle: "Tetracampeão Brasileiro de Barismo • Koar",
      method: "KOAR",
      methodName: "Koar",
      coffee: 18.0,
      water: 250,
      ratio: "1:14",
      temp: 94,
      grind: "medium",
      grindLabel: "Média",
      roast: "medium",
      totalTime: 150, // 2:30
      notes: "Pulsos rápidos no Koar que aproveitam a vazão de seus 16 sulcos em relevo, extraindo corpo xaroposo e notas de chocolate e caramelo.",
      timeline: [
        { name: "Pré-Infusão (Bloom)", start: 0, end: 30, added: 50, targetTotal: 50, isBloom: true },
        { name: "1º Pulso Rápido", start: 30, end: 75, added: 100, targetTotal: 150, isBloom: false, pourNumber: 1 },
        { name: "2º Pulso Final", start: 75, end: 150, added: 100, targetTotal: 250, isBloom: false, pourNumber: 2 }
      ]
    }
  };

  return {
    CHAMPIONS,
    getChampion: (id) => CHAMPIONS[id] || CHAMPIONS["tetsu-4-6"]
  };
});
