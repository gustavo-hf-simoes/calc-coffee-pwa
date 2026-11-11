/**
 * Calc Coffee - Testes de Métodos de Percolação, Proporções, Torras e Balanço de Massa
 */

const { assert, createSuiteRunner } = require("./test-helpers.js");
const CoffeeEngine = require("../js/engine.js");
const CoffeeMethods = require("../js/engine/methods.js");
const CoffeeRatios = require("../js/engine/ratios.js");

const suite = createSuiteRunner("1. Métodos de Percolação, Escala de Ratios e Perfis de Torra");

// 1.1 Métodos de Percolação e Ordenação
suite.test("Deve listar os 5 métodos de percolação na ordem exata e ativos", () => {
  const activeMethods = CoffeeEngine.getActiveMethods().map(m => m.id);
  assert.deepStrictEqual(activeMethods, ["MELITTA", "V60", "KOAR", "KALITA", "CHEMEX"]);
  assert.strictEqual(activeMethods[0], "MELITTA");
  assert.strictEqual(activeMethods[1], "V60");
  assert.strictEqual(activeMethods[2], "KOAR");
  assert.strictEqual(activeMethods[3], "KALITA");
  assert.strictEqual(activeMethods[4], "CHEMEX");
});

suite.test("Deve manter métodos de imersão/infusão inativos na grade principal", () => {
  const allMethods = CoffeeMethods.METHODS;
  assert.strictEqual(allMethods.AEROPRESS.active, false);
  assert.strictEqual(allMethods.FRENCH_PRESS.active, false);
});

suite.test("Deve carregar presets oficiais de cada método de percolação", () => {
  const melitta = CoffeeEngine.getMethodDefaults("MELITTA");
  assert.strictEqual(melitta.water, 300);
  assert.strictEqual(melitta.ratio, "1:15");
  assert.strictEqual(melitta.temp, 93);

  const koar = CoffeeEngine.getMethodDefaults("KOAR");
  assert.strictEqual(koar.water, 250);
  assert.strictEqual(koar.ratio, "1:14");
  assert.strictEqual(koar.temp, 94);

  const chemex = CoffeeEngine.getMethodDefaults("CHEMEX");
  assert.strictEqual(chemex.water, 400);
  assert.strictEqual(chemex.ratio, "1:16");
  assert.strictEqual(chemex.temp, 92);

  const kalita = CoffeeEngine.getMethodDefaults("KALITA");
  assert.strictEqual(kalita.water, 300);
  assert.strictEqual(kalita.ratio, "1:16");
});

// 1.2 Escala de Proporções (1:10 a 1:20)
suite.test("Deve cobrir a escala completa de 1:10 até 1:20 com 11 valores numéricos", () => {
  const ratios = CoffeeEngine.CONFIG.ratios;
  const expectedRatios = [
    "1:10", "1:11", "1:12", "1:13", "1:14",
    "1:15", "1:16", "1:17", "1:18", "1:19", "1:20"
  ];
  assert.deepStrictEqual(Object.keys(ratios), expectedRatios);
  expectedRatios.forEach((key, idx) => {
    assert.strictEqual(ratios[key], 10 + idx);
    assert.strictEqual(CoffeeRatios.getRatioValue(key), 10 + idx);
  });
});

// 1.3 Perfis Sensoriais de Extração e Ordenação
suite.test("Deve conter os 5 perfis sensoriais na ordem oficial: Gourmet, Clássico, Frutado, Floral, Exótico", () => {
  const profiles = Object.keys(CoffeeEngine.CONFIG.profiles);
  assert.deepStrictEqual(profiles, ["gourmet", "classico", "frutado", "floral", "exotico"]);
  assert.strictEqual(profiles[0], "gourmet");
  assert.strictEqual(profiles[1], "classico");
  assert.strictEqual(profiles[2], "frutado");
  assert.strictEqual(profiles[3], "floral");
  assert.strictEqual(profiles[4], "exotico");
});

// 1.4 Presets Bidirecionais de Torra e Perfil (Eduardo Req 4)
suite.test("Deve mapear perfil para torra sugerida (exotico->light, gourmet->dark, classico/frutado/floral->medium)", () => {
  const profiles = CoffeeEngine.CONFIG.profiles;
  assert.strictEqual(profiles.exotico.suggestedRoast, "light");
  assert.strictEqual(profiles.gourmet.suggestedRoast, "dark");
  assert.strictEqual(profiles.classico.suggestedRoast, "medium");
  assert.strictEqual(profiles.frutado.suggestedRoast, "medium");
  assert.strictEqual(profiles.floral.suggestedRoast, "medium");

  // Asserção direta na lógica canônica de CoffeeRatios
  assert.strictEqual(CoffeeRatios.getRoastForProfile("exotico"), "light");
  assert.strictEqual(CoffeeRatios.getRoastForProfile("gourmet"), "dark");
  assert.strictEqual(CoffeeRatios.getRoastForProfile("classico"), "medium");
  assert.strictEqual(CoffeeRatios.getRoastForProfile("frutado"), "medium");
  assert.strictEqual(CoffeeRatios.getRoastForProfile("floral"), "medium");
});

suite.test("Deve mapear torra para perfil correspondente (light->exotico, dark->gourmet, medium->classico)", () => {
  // Asserção direta na lógica canônica de CoffeeRatios
  assert.strictEqual(CoffeeRatios.getProfileForRoast("light"), "exotico");
  assert.strictEqual(CoffeeRatios.getProfileForRoast("dark"), "gourmet");
  assert.strictEqual(CoffeeRatios.getProfileForRoast("medium"), "classico");
});

// 1.5 Física de Extração e Balanço de Massa
suite.test("Deve calcular dose de café e bebida esperada com fator de absorção 2.0x", () => {
  const recipe = CoffeeEngine.calculateRecipe({
    method: "MELITTA",
    profile: "classico",
    water: 300,
    ratio: "1:15"
  });
  // 300ml / 15 = 20.0g de café
  assert.strictEqual(recipe.coffee, 20.0);
  // Bebida esperada = 300 - (20 * 2) = 260ml
  assert.strictEqual(recipe.expectedBeverage, 260);
  assert.strictEqual(recipe.water, 300);
});

suite.test("Deve ajustar a temperatura da água conforme a torra especificada", () => {
  const recipeLight = CoffeeEngine.calculateRecipe({
    method: "V60",
    profile: "exotico",
    water: 300,
    roast: "light"
  });
  // Default temp V60 é 93°C; com light soma +1 (94°C)
  assert.strictEqual(recipeLight.temperature, 94);

  const recipeDark = CoffeeEngine.calculateRecipe({
    method: "V60",
    profile: "gourmet",
    water: 300,
    roast: "dark"
  });
  // Default temp V60 é 93°C; com dark subtrai -3 (90°C)
  assert.strictEqual(recipeDark.temperature, 90);
});

module.exports = suite;
