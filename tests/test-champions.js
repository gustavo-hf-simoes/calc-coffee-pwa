/**
 * Calc Coffee - Testes das Receitas dos Campeões & Balanço de Massa
 */

const { assert, createSuiteRunner } = require("./test-helpers.js");
const CoffeeEngine = require("../js/engine.js");

const suite = createSuiteRunner("2. Receitas dos Campeões Mundiais & Nacionais");

// 2.1 Tetsu Kasuya 4:6
suite.test("Deve calcular Tetsu Kasuya 4:6 com 20g pó, 300ml água, 92°C e 5 etapas", () => {
  const recipe = CoffeeEngine.calculateRecipe({ championId: "tetsu-4-6" });
  assert.strictEqual(recipe.isChampion, true);
  assert.strictEqual(recipe.championId, "tetsu-4-6");
  assert.strictEqual(recipe.coffee, 20.0);
  assert.strictEqual(recipe.water, 300);
  assert.strictEqual(recipe.temperature, 92);
  assert.strictEqual(recipe.totalTime, 210);
  assert.strictEqual(recipe.ratio, "1:15");
  assert.strictEqual(recipe.expectedBeverage, 260); // 300 - (20 * 2) = 260
  assert.strictEqual(recipe.timeline.length, 5);

  // Validação dos volumes em cada etapa (40% doçura/acidez + 60% corpo/força)
  assert.strictEqual(recipe.timeline[0].added, 50);
  assert.strictEqual(recipe.timeline[0].targetTotal, 50);
  assert.strictEqual(recipe.timeline[0].isBloom, true);

  assert.strictEqual(recipe.timeline[1].added, 70);
  assert.strictEqual(recipe.timeline[1].targetTotal, 120);

  assert.strictEqual(recipe.timeline[2].added, 60);
  assert.strictEqual(recipe.timeline[2].targetTotal, 180);

  assert.strictEqual(recipe.timeline[3].added, 60);
  assert.strictEqual(recipe.timeline[3].targetTotal, 240);

  assert.strictEqual(recipe.timeline[4].added, 60);
  assert.strictEqual(recipe.timeline[4].targetTotal, 300);
});

// 2.2 Boram Um
suite.test("Deve calcular Boram Um com 20g pó, 300ml água, 93°C e 4 etapas", () => {
  const recipe = CoffeeEngine.calculateRecipe({ championId: "boram-um" });
  assert.strictEqual(recipe.isChampion, true);
  assert.strictEqual(recipe.championId, "boram-um");
  assert.strictEqual(recipe.coffee, 20.0);
  assert.strictEqual(recipe.water, 300);
  assert.strictEqual(recipe.temperature, 93);
  assert.strictEqual(recipe.totalTime, 180);
  assert.strictEqual(recipe.ratio, "1:15");
  assert.strictEqual(recipe.expectedBeverage, 260); // 300 - (20 * 2) = 260
  assert.strictEqual(recipe.timeline.length, 4);

  // 60ml bloom + 3x 80ml
  assert.strictEqual(recipe.timeline[0].added, 60);
  assert.strictEqual(recipe.timeline[0].targetTotal, 60);
  assert.strictEqual(recipe.timeline[1].added, 80);
  assert.strictEqual(recipe.timeline[1].targetTotal, 140);
  assert.strictEqual(recipe.timeline[2].added, 80);
  assert.strictEqual(recipe.timeline[2].targetTotal, 220);
  assert.strictEqual(recipe.timeline[3].added, 80);
  assert.strictEqual(recipe.timeline[3].targetTotal, 300);
});

// 2.3 Léo Moço (Koar)
suite.test("Deve calcular Léo Moço (Koar) com 18g pó, 250ml água, 94°C e 3 etapas", () => {
  const recipe = CoffeeEngine.calculateRecipe({ championId: "leo-moco" });
  assert.strictEqual(recipe.isChampion, true);
  assert.strictEqual(recipe.championId, "leo-moco");
  assert.strictEqual(recipe.coffee, 18.0);
  assert.strictEqual(recipe.water, 250);
  assert.strictEqual(recipe.temperature, 94);
  assert.strictEqual(recipe.totalTime, 150);
  assert.strictEqual(recipe.ratio, "1:14");
  assert.strictEqual(recipe.expectedBeverage, 214); // 250 - (18 * 2) = 214
  assert.strictEqual(recipe.timeline.length, 3);

  // 50ml bloom + 2x 100ml
  assert.strictEqual(recipe.timeline[0].added, 50);
  assert.strictEqual(recipe.timeline[0].targetTotal, 50);
  assert.strictEqual(recipe.timeline[1].added, 100);
  assert.strictEqual(recipe.timeline[1].targetTotal, 150);
  assert.strictEqual(recipe.timeline[2].added, 100);
  assert.strictEqual(recipe.timeline[2].targetTotal, 250);
});

// 2.4 Total Water Metric
suite.test("Deve validar métrica total de água (ml) igual ao target final das etapas", () => {
  const tetsu = CoffeeEngine.calculateRecipe({ championId: "tetsu-4-6" });
  const boram = CoffeeEngine.calculateRecipe({ championId: "boram-um" });
  const leo = CoffeeEngine.calculateRecipe({ championId: "leo-moco" });

  assert.strictEqual(tetsu.water, tetsu.timeline[tetsu.timeline.length - 1].targetTotal);
  assert.strictEqual(boram.water, boram.timeline[boram.timeline.length - 1].targetTotal);
  assert.strictEqual(leo.water, leo.timeline[leo.timeline.length - 1].targetTotal);
});

module.exports = suite;
