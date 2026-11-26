/**
 * Calc Coffee - Motor Físico de Extração e Balanço de Massa
 * Princípio da conservação de massa e dinâmicas de percolação
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(
      require("./methods.js"),
      require("./ratios.js"),
      require("./champions.js"),
      require("./grind.js")
    );
  } else {
    root.CoffeeCalculator = factory(
      root.CoffeeMethods,
      root.CoffeeRatios,
      root.CoffeeChampions,
      root.CoffeeGrind
    );
  }
})(typeof self !== "undefined" ? self : this, function (MethodsModule, RatiosModule, ChampionsModule, GrindModule) {

  const ABSORPTION_FACTOR = 2.0; // Cada 1g de pó retém 2.0g de água na borra

  function calculateCustomRecipe(input) {
    const method = MethodsModule.getMethod(input.method);
    const profile = RatiosModule.getProfile(input.profile);
    const ratioKey = input.ratio || profile.ratio;
    const ratioVal = RatiosModule.getRatioValue(ratioKey);

    // Ancora no cafe pesado (g) quando informado; caso contrario, na agua total (ml)
    const inputCoffee = Number(input.coffee);
    const hasCoffee = Number.isFinite(inputCoffee) && inputCoffee > 0;
    const water = hasCoffee
      ? Math.round(inputCoffee * ratioVal)
      : (Number(input.water) || method.defaultWater || 300);
    const coffee = hasCoffee
      ? Number(inputCoffee.toFixed(1))
      : Number((water / ratioVal).toFixed(1));
    const expectedBeverage = Math.max(0, Math.round(water - (coffee * ABSORPTION_FACTOR)));

    // Temperatura de acordo com a torra
    const roast = input.roast || profile.suggestedRoast || "medium";
    let temperature = method.defaultTemp;
    if (roast === "light") temperature = Math.min(96, method.defaultTemp + 1);
    if (roast === "dark") temperature = Math.max(86, method.defaultTemp - 3);

    // Pré-infusão (Bloom)
    const bloomWater = Math.min(Math.round(water * 0.35), Math.round(coffee * method.bloomRatio));
    const remainingWater = water - bloomWater;
    const bloomTime = method.bloomTime;
    const effectiveTime = Math.max(60, method.totalTime - bloomTime);

    // Distribuição dos despejos
    const poursCount = profile.poursCount;
    const dist = profile.distribution.slice(0, poursCount);
    const sumDist = dist.reduce((a, b) => a + b, 0);

    let accumulatedWater = bloomWater;
    let accumulatedTime = bloomTime;
    const stepDuration = Math.round(effectiveTime / poursCount);

    const pours = dist.map((weight, idx) => {
      const isLast = idx === poursCount - 1;
      const addedWater = isLast 
        ? (water - accumulatedWater) 
        : Math.round((remainingWater * weight) / sumDist);
      
      const startTime = accumulatedTime;
      const endTime = isLast ? method.totalTime : accumulatedTime + stepDuration;
      accumulatedWater += addedWater;
      accumulatedTime = endTime;

      return {
        pourNumber: idx + 1,
        added: addedWater,
        totalWater: accumulatedWater,
        start: startTime,
        end: endTime,
        duration: endTime - startTime
      };
    });

    const grind = GrindModule.getGrind(GrindModule.resolveGrind(method.defaultGrind, profile.grind));

    return {
      isChampion: false,
      method: method.id,
      methodName: method.name,
      profile: profile.id,
      profileName: profile.name,
      water: Math.round(water),
      coffee,
      ratio: ratioKey,
      temperature,
      grind: grind.id,
      grindLabel: grind.label,
      grindReference: grind.reference,
      roast,
      expectedBeverage,
      totalTime: method.totalTime,
      bloom: {
        water: bloomWater,
        time: bloomTime,
        ratioMultiplier: method.bloomRatio
      },
      pours,
      sensoryNotes: profile.desc
    };
  }

  function calculateChampionRecipe(championId) {
    const champ = ChampionsModule.getChampion(championId);
    const coffee = champ.coffee;
    const water = champ.water;
    const expectedBeverage = Math.round(water - (coffee * ABSORPTION_FACTOR));

    return {
      isChampion: true,
      championId: champ.id,
      method: champ.method,
      methodName: champ.methodName,
      profileName: champ.name,
      water,
      coffee,
      ratio: champ.ratio,
      temperature: champ.temp,
      grind: champ.grind,
      grindLabel: GrindModule.getGrind(champ.grind).label,
      grindReference: GrindModule.getGrind(champ.grind).reference,
      roast: champ.roast,
      expectedBeverage,
      totalTime: champ.totalTime,
      timeline: champ.timeline,
      sensoryNotes: champ.notes
    };
  }

  return {
    calculateCustomRecipe,
    calculateChampionRecipe,
    calculate: (input) => {
      if (input && input.championId) {
        return calculateChampionRecipe(input.championId);
      }
      return calculateCustomRecipe(input || {});
    }
  };
});
