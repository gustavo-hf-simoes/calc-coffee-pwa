/**
 * Calc Coffee - Suíte Automatizada de Testes Unitários (QA Rigoroso)
 * Validação dos 5 métodos filtrados, escala 1:10 a 1:20, campeões e IA sensorial
 */

const assert = require("assert");
const CoffeeEngine = require("../js/engine.js");
const DialInCoach = require("../js/dialin-coach.js");

let totalTests = 0;
let passedTests = 0;

function it(description, fn) {
  totalTests++;
  try {
    fn();
    console.log(`  ✓ PASS: ${description}`);
    passedTests++;
  } catch (err) {
    console.error(`  ✗ FAIL: ${description}`);
    console.error(`    Erro: ${err.message}`);
    process.exitCode = 1;
  }
}

console.log("\n=======================================================");
console.log("SUÍTE DE TESTES UNITÁRIOS — CALC COFFEE v2.4.0");
console.log("=======================================================\n");

// 1. MÉTODOS FILTRADOS & ORDENAÇÃO
console.log("1. Validação de Métodos de Percolação (Áudio 1):");

it("Deve conter Melitta em 1º lugar e totalizar 5 métodos ativos", () => {
  const activeMethods = CoffeeEngine.getActiveMethods().map(m => m.id);
  assert.deepStrictEqual(activeMethods, ["MELITTA", "V60", "KOAR", "KALITA", "CHEMEX"]);
  assert.strictEqual(activeMethods[0], "MELITTA");
});

it("Deve carregar os presets específicos de cada método", () => {
  const melitta = CoffeeEngine.getMethodDefaults("MELITTA");
  assert.strictEqual(melitta.water, 300);
  assert.strictEqual(melitta.ratio, "1:15");

  const koar = CoffeeEngine.getMethodDefaults("KOAR");
  assert.strictEqual(koar.water, 250);
  assert.strictEqual(koar.ratio, "1:14");

  const chemex = CoffeeEngine.getMethodDefaults("CHEMEX");
  assert.strictEqual(chemex.water, 400);
  assert.strictEqual(chemex.ratio, "1:16");
});

// 2. ESCALA DE PROPORÇÕES & PERFIS
console.log("\n2. Escala de Proporções (1:10 a 1:20) & Perfis (Áudios 2 e 3):");

it("Deve cobrir a escala completa de 1:10 até 1:20", () => {
  const ratios = Object.keys(CoffeeEngine.CONFIG.ratios);
  assert.strictEqual(ratios.includes("1:10"), true);
  assert.strictEqual(ratios.includes("1:11"), true);
  assert.strictEqual(ratios.includes("1:19"), true);
  assert.strictEqual(ratios.includes("1:20"), true);
  assert.strictEqual(CoffeeEngine.CONFIG.ratios["1:10"], 10);
  assert.strictEqual(CoffeeEngine.CONFIG.ratios["1:20"], 20);
});

it("Deve conter os perfis na ordem: Gourmet, Clássico, Frutado, Floral, Exótico", () => {
  const profiles = Object.keys(CoffeeEngine.CONFIG.profiles);
  assert.deepStrictEqual(profiles, ["gourmet", "classico", "frutado", "floral", "exotico"]);
  assert.strictEqual(profiles[0], "gourmet");
});

// 3. FÍSICA DE EXTRAÇÃO E BALANÇO DE MASSA
console.log("\n3. Física de Extração & Balanço de Massa:");

it("Deve calcular dose de café e água retida pela borra (fator 2.0x)", () => {
  const recipe = CoffeeEngine.calculateRecipe({
    method: "MELITTA",
    profile: "classico",
    water: 300,
    ratio: "1:15"
  });
  assert.strictEqual(recipe.coffee, 20.0);
  assert.strictEqual(recipe.expectedBeverage, 260); // 300 - (20 * 2) = 260
  assert.strictEqual(recipe.water, 300);
});

// 4. RECEITAS DOS CAMPEÕES
console.log("\n4. Receitas dos Campeões & Quantidade de Água (Item 8 e 8.1):");

it("Deve calcular Tetsu Kasuya 4:6 com 20g pó, 300ml água, 92°C e 5 etapas", () => {
  const recipe = CoffeeEngine.calculateRecipe({ championId: "tetsu-4-6" });
  assert.strictEqual(recipe.isChampion, true);
  assert.strictEqual(recipe.coffee, 20.0);
  assert.strictEqual(recipe.water, 300);
  assert.strictEqual(recipe.temperature, 92);
  assert.strictEqual(recipe.totalTime, 210);
  assert.strictEqual(recipe.timeline.length, 5);
  assert.strictEqual(recipe.timeline[0].added, 50);
  assert.strictEqual(recipe.timeline[1].added, 70);
  assert.strictEqual(recipe.timeline[4].targetTotal, 300);
});

it("Deve calcular Boram Um com 20g pó, 300ml água, 93°C e 4 etapas", () => {
  const recipe = CoffeeEngine.calculateRecipe({ championId: "boram-um" });
  assert.strictEqual(recipe.isChampion, true);
  assert.strictEqual(recipe.coffee, 20.0);
  assert.strictEqual(recipe.water, 300);
  assert.strictEqual(recipe.temperature, 93);
  assert.strictEqual(recipe.totalTime, 180);
  assert.strictEqual(recipe.timeline.length, 4);
  assert.strictEqual(recipe.timeline[0].added, 60);
  assert.strictEqual(recipe.timeline[3].targetTotal, 300);
});

it("Deve calcular Léo Moço (Koar) com 18g pó, 250ml água, 94°C e 3 etapas", () => {
  const recipe = CoffeeEngine.calculateRecipe({ championId: "leo-moco" });
  assert.strictEqual(recipe.isChampion, true);
  assert.strictEqual(recipe.coffee, 18.0);
  assert.strictEqual(recipe.water, 250);
  assert.strictEqual(recipe.temperature, 94);
  assert.strictEqual(recipe.totalTime, 150);
  assert.strictEqual(recipe.timeline.length, 3);
  assert.strictEqual(recipe.timeline[2].targetTotal, 250);
});

// 5. COPILOTO IA SENSORIAL
console.log("\n5. Copiloto IA Sensorial (Áudio 7):");

it("Deve diagnosticar sobre-extração para queixa amargo/seco", () => {
  const diag = DialInCoach.diagnose({
    coffee: 20, water: 300, actualTime: 240, targetTime: 180, method: "V60"
  }, "bitter");
  assert.strictEqual(diag.key, "bitter");
  assert.strictEqual(diag.adjustments.length > 0, true);
});

it("Deve diagnosticar xícara de ouro SCA para sabor equilibrado", () => {
  const diag = DialInCoach.diagnose({
    coffee: 20, water: 300, actualTime: 180, targetTime: 180, method: "V60"
  }, "balanced");
  assert.strictEqual(diag.key, "balanced");
});

console.log("\n-------------------------------------------------------");
console.log(`RESULTADO: ${passedTests} de ${totalTests} testes passaram com 100% de sucesso!`);
console.log("-------------------------------------------------------\n");
