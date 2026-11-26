/**
 * Calc Coffee - Fachada Pública do Motor Matemático (CoffeeEngine)
 * Decomposto em submódulos conforme o padrão Deep Modules (Ousterhout)
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(
      require("./engine/methods.js"),
      require("./engine/ratios.js"),
      require("./engine/champions.js"),
      require("./engine/calculator.js")
    );
  } else {
    root.CoffeeEngine = factory(
      root.CoffeeMethods,
      root.CoffeeRatios,
      root.CoffeeChampions,
      root.CoffeeCalculator
    );
  }
})(typeof self !== "undefined" ? self : this, function (MethodsModule, RatiosModule, ChampionsModule, CalculatorModule) {

  const CONFIG = {
    methods: MethodsModule.METHODS,
    ratios: RatiosModule.RATIOS,
    profiles: RatiosModule.PROFILES,
    champions: ChampionsModule.CHAMPIONS
  };

  function getMethodDefaults(methodId) {
    const m = MethodsModule.getMethod(methodId);
    return {
      water: m.defaultWater,
      ratio: m.defaultRatio,
      grind: m.defaultGrind,
      temp: m.defaultTemp
    };
  }

  return {
    CONFIG,
    calculateRecipe: CalculatorModule.calculate,
    getMethodDefaults,
    getActiveMethods: MethodsModule.getActiveMethods,
    getProfile: RatiosModule.getProfile,
    getChampion: ChampionsModule.getChampion
  };
});
