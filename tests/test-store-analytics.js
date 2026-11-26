/**
 * Calc Coffee - Testes de Curadoria de Produtos (CoffeeStore) & Telemetria (CoffeeAnalytics)
 */

const { assert, createMockStorage, createSuiteRunner } = require("./test-helpers.js");
const CoffeeStore = require("../js/store.js");
const CoffeeAnalytics = require("../js/analytics.js");

const suite = createSuiteRunner("5. Curadoria de Produtos & Telemetria / Analytics");

// 5.1 Curadoria (CoffeeStore)
suite.test("Deve retornar todos os 8 produtos cadastrados com getProducts('all') ou sem parâmetros", () => {
  const allProducts = CoffeeStore.getProducts("all");
  const defaultProducts = CoffeeStore.getProducts();

  assert.strictEqual(allProducts.length, 8);
  assert.strictEqual(defaultProducts.length, 8);
  assert.deepStrictEqual(allProducts, defaultProducts);
});

suite.test("Deve filtrar exatamente 3 cafés especiais com getProducts('beans')", () => {
  const beans = CoffeeStore.getProducts("beans");
  assert.strictEqual(beans.length, 3);
  beans.forEach((item) => {
    assert.strictEqual(item.category, "beans");
    assert.strictEqual(typeof item.sca, "string");
    assert.strictEqual(typeof item.notes, "string");
  });

  const ids = beans.map((b) => b.id);
  assert.strictEqual(ids.includes("grao-mantiqueira"), true);
  assert.strictEqual(ids.includes("grao-cerrado"), true);
  assert.strictEqual(ids.includes("grao-caparao"), true);
});

suite.test("Deve filtrar exatamente 5 equipamentos barista com getProducts('gear')", () => {
  const gear = CoffeeStore.getProducts("gear");
  assert.strictEqual(gear.length, 5);
  gear.forEach((item) => {
    assert.strictEqual(item.category, "gear");
    assert.strictEqual(typeof item.price, "string");
    assert.strictEqual(typeof item.link, "string");
  });

  const ids = gear.map((g) => g.id);
  assert.strictEqual(ids.includes("moedor-timemore"), true);
  assert.strictEqual(ids.includes("chaleira-gooseneck"), true);
  assert.strictEqual(ids.includes("balanca-timer"), true);
  assert.strictEqual(ids.includes("koar-porcelana"), true);
  assert.strictEqual(ids.includes("filtros-v60"), true);
});

suite.test("Deve validar integridade dos cupons de desconto (CALCCOFFEE10)", () => {
  const mantiqueira = CoffeeStore.getProducts("beans").find((p) => p.id === "grao-mantiqueira");
  assert.strictEqual(mantiqueira.coupon, "CALCCOFFEE10");

  const koar = CoffeeStore.getProducts("gear").find((p) => p.id === "koar-porcelana");
  assert.strictEqual(koar.coupon, "CALCCOFFEE10");
});

suite.test("Deve verificar integridade do schema de dados de cada produto", () => {
  const products = CoffeeStore.getProducts("all");
  products.forEach((p) => {
    assert.strictEqual(typeof p.id, "string");
    assert.strictEqual(typeof p.title, "string");
    assert.strictEqual(typeof p.category, "string");
    assert.strictEqual(typeof p.price, "string");
    assert.strictEqual(typeof p.partner, "string");
    assert.strictEqual(typeof p.link, "string");
    assert.strictEqual(p.link.startsWith("http"), true);
  });
});

// 5.2 Telemetria & Analytics Anônimo (CoffeeAnalytics)
suite.test("Deve registrar e recuperar eventos de telemetria no buffer de localStorage", () => {
  global.localStorage = createMockStorage();

  CoffeeAnalytics.trackBrewStart({ method: "MELITTA", water: 300 });
  CoffeeAnalytics.trackBrewFinish({ method: "MELITTA", actualTime: 182 });
  CoffeeAnalytics.trackFeedback("balanced", "MELITTA");
  CoffeeAnalytics.trackAffiliateClick("grao-mantiqueira", "Moka Clube");

  const events = CoffeeAnalytics.getEvents();
  assert.strictEqual(events.length, 4);

  assert.strictEqual(events[0].event, "brew_started");
  assert.strictEqual(events[0].properties.method, "MELITTA");

  assert.strictEqual(events[1].event, "brew_completed");
  assert.strictEqual(events[1].properties.actualTime, 182);

  assert.strictEqual(events[2].event, "sensory_feedback");
  assert.strictEqual(events[2].properties.feedbackKey, "balanced");

  assert.strictEqual(events[3].event, "affiliate_clicked");
  assert.strictEqual(events[3].properties.productId, "grao-mantiqueira");
});

suite.test("Deve limitar o buffer de telemetria em no máximo 100 eventos", () => {
  global.localStorage = createMockStorage();
  const origLog = console.log;
  console.log = () => {};

  try {
    for (let i = 0; i < 115; i++) {
      CoffeeAnalytics.trackBrewStart({ count: i });
    }
  } finally {
    console.log = origLog;
  }

  const events = CoffeeAnalytics.getEvents();
  assert.strictEqual(events.length, 100);
  // O último evento no buffer deve ter count = 114
  assert.strictEqual(events[99].properties.count, 114);
});

suite.test("Deve tratar ausência de localStorage em getEvents() sem quebrar a execução", () => {
  const savedStorage = global.localStorage;
  delete global.localStorage;

  const events = CoffeeAnalytics.getEvents();
  assert.deepStrictEqual(events, []);

  // Deve logar sem lançar exceção
  CoffeeAnalytics.trackBrewStart({ method: "KOAR" });

  global.localStorage = savedStorage;
});

module.exports = suite;
