/**
 * Calc Coffee - Testes do Copiloto IA Sensorial & Diário de Extrações (CoffeeHistory)
 */

const { assert, createMockStorage, createSuiteRunner } = require("./test-helpers.js");
const DialInCoach = require("../js/dialin-coach.js");
const CoachDiagnostic = require("../js/coach/diagnostic.js");
const CoffeeHistory = require("../js/coach/history.js");
const DiagnosisCopy = require("../js/coach/diagnosis-copy.js");

const suite = createSuiteRunner("3. Copiloto IA Sensorial & Diário de Extrações (History)");

// 3.1 Copiloto IA Sensorial (Diagnósticos e EY)
suite.test("Deve estimar Extraction Yield (EY) com faixas padrão e limites de saturação", () => {
  // Tempo alvo 180s, tempo real 180s (proporção 1.0) -> EY base 19.5%
  const normalEY = DialInCoach.estimateEY(20, 300, 180, 180);
  assert.strictEqual(normalEY, 19.5);

  // Tempo real 240s (proporção 1.33 > 1.15) -> sobre-extração (21.0%)
  const overEY = DialInCoach.estimateEY(20, 300, 240, 180);
  assert.strictEqual(overEY, 21.0);

  // Tempo real 120s (proporção 0.67 < 0.85) -> sub-extração (18.2%)
  const underEY = DialInCoach.estimateEY(20, 300, 120, 180);
  assert.strictEqual(underEY, 18.2);

  // Limite máximo saturação clampado em 26.0%
  const clampedMax = DialInCoach.estimateEY(20, 300, 600, 180);
  assert.strictEqual(clampedMax, 26.0);

  // Limite mínimo para tempo extremamente rápido (redução máxima de 4.0% sobre base 19.5%)
  const clampedMin = CoachDiagnostic.estimateEY(20, 300, 1, 180);
  assert.strictEqual(clampedMin, 15.5);
});

suite.test("Deve diagnosticar sobre-extração para queixa amargo/seco com severity warning", () => {
  const brew = { coffee: 20, water: 300, actualTime: 240, targetTime: 180, method: "V60" };
  const diag = DialInCoach.diagnose(brew, "bitter");

  assert.strictEqual(diag.key, "bitter");
  assert.strictEqual(diag.severity, "warning");
  assert.strictEqual(diag.title.includes("Sobre-Extração"), true);
  assert.strictEqual(diag.adjustments.length >= 3, true);
  assert.strictEqual(diag.adjustments[0].includes("Engrosse a moagem"), true);
});

suite.test("Deve diagnosticar sub-extração para queixa ácido/azedo com severity warning", () => {
  const brew = { coffee: 20, water: 300, actualTime: 110, targetTime: 180, method: "V60" };
  const diag = DialInCoach.diagnose(brew, "sour");

  assert.strictEqual(diag.key, "sour");
  assert.strictEqual(diag.severity, "warning");
  assert.strictEqual(diag.title.includes("Sub-Extração"), true);
  assert.strictEqual(diag.adjustments.length >= 3, true);
  assert.strictEqual(diag.adjustments[0].includes("Afine a moagem"), true);
});

suite.test("Deve diagnosticar xícara rala/subdosagem para queixa fraco/chafé com severity info", () => {
  const brew = { coffee: 15, water: 300, actualTime: 180, targetTime: 180, method: "MELITTA" };
  const diag = DialInCoach.diagnose(brew, "weak");

  assert.strictEqual(diag.key, "weak");
  assert.strictEqual(diag.severity, "info");
  assert.strictEqual(diag.title.includes("Xícara Rala"), true);
  assert.strictEqual(diag.adjustments.length >= 3, true);
  assert.strictEqual(diag.adjustments[0].includes("Aumente a dose"), true);
});

suite.test("Deve diagnosticar Xícara de Ouro SCA para queixa equilibrado/doce com severity success", () => {
  const brew = { coffee: 20, water: 300, actualTime: 180, targetTime: 180, method: "KOAR" };
  const diag = DialInCoach.diagnose(brew, "balanced");

  assert.strictEqual(diag.key, "balanced");
  assert.strictEqual(diag.severity, "success");
  assert.strictEqual(diag.title.includes("Xícara de Ouro SCA"), true);
  assert.strictEqual(diag.adjustments.length >= 3, true);
});

// 3.2 Diário de Extrações (CoffeeHistory)
suite.test("Deve persistir e recuperar histórico de extrações com schema de dados válido", () => {
  global.localStorage = createMockStorage();
  CoffeeHistory.clearHistory();

  const record = CoffeeHistory.saveToHistory({
    method: "Hario V60",
    ratio: "1:15",
    time: 175,
    feedbackKey: "balanced",
    ey: 19.8
  });

  assert.strictEqual(typeof record.id, "string");
  assert.strictEqual(record.method, "Hario V60");
  assert.strictEqual(record.ratio, "1:15");
  assert.strictEqual(record.time, 175);
  assert.strictEqual(record.feedbackKey, "balanced");
  assert.strictEqual(record.ey, 19.8);

  const list = CoffeeHistory.getHistory();
  assert.strictEqual(list.length, 1);
  assert.strictEqual(list[0].id, record.id);
});

suite.test("Deve limitar o histórico aos 20 registros mais recentes (FIFO Capping)", () => {
  global.localStorage = createMockStorage();
  CoffeeHistory.clearHistory();

  // Adiciona 25 registros sucessivos
  for (let i = 1; i <= 25; i++) {
    CoffeeHistory.saveToHistory({
      method: "V60",
      ratio: "1:15",
      time: 150 + i,
      feedbackKey: i % 2 === 0 ? "balanced" : "bitter",
      ey: 19.0 + (i * 0.1)
    });
  }

  const list = CoffeeHistory.getHistory();
  // Deve conter exatamente 20 registros
  assert.strictEqual(list.length, 20);
  // O mais recente adicionado (i = 25, time = 175) deve estar no topo (índice 0)
  assert.strictEqual(list[0].time, 175);
  // O registro mais antigo mantido deve ser o i = 6 (time = 156)
  assert.strictEqual(list[19].time, 156);
});

suite.test("Deve limpar o histórico com clearHistory()", () => {
  global.localStorage = createMockStorage();
  CoffeeHistory.saveToHistory({ method: "CHEMEX" });
  assert.strictEqual(CoffeeHistory.getHistory().length, 1);

  CoffeeHistory.clearHistory();
  assert.strictEqual(CoffeeHistory.getHistory().length, 0);
});

suite.test("Deve tratar com segurança ambiente sem localStorage sem lançar exceções", () => {
  const savedStorage = global.localStorage;
  delete global.localStorage;

  const history = CoffeeHistory.getHistory();
  assert.deepStrictEqual(history, []);

  const saved = CoffeeHistory.saveToHistory({ method: "MELITTA" });
  assert.strictEqual(saved.method, "MELITTA");

  const cleared = CoffeeHistory.clearHistory();
  assert.strictEqual(cleared, true);

  global.localStorage = savedStorage;
});

// Desvio de tempo na avaliacao (janela de bancada do barista)
suite.test("Deve classificar o desvio de tempo: ate 20s ok, 21-30s atencao, acima de 30s alerta", () => {
  const TimeDeviation = require("../js/coach/time-deviation.js");
  assert.strictEqual(TimeDeviation.classify(195, 180).level, "ok");
  assert.strictEqual(TimeDeviation.classify(200, 180).level, "ok");
  assert.strictEqual(TimeDeviation.classify(205, 180).level, "attention");
  const over = TimeDeviation.classify(280, 180);
  assert.strictEqual(over.level, "alert");
  assert.strictEqual(over.direction, "over");
  assert.ok(over.title.includes("1min 40s"));
  assert.ok(over.message.includes("Prove antes"));
  assert.ok(over.message.includes("amargor"));
  const under = TimeDeviation.classify(130, 180);
  assert.strictEqual(under.level, "alert");
  assert.strictEqual(under.direction, "under");
  const skipped = TimeDeviation.classify(60, 180, { skipped: true });
  assert.strictEqual(skipped.level, "info");
});

suite.test("Deve salvar, atualizar e substituir a anotacao sensorial no diario", () => {
  global.localStorage = createMockStorage();
  const rec = CoffeeHistory.saveToHistory({ method: "Chemex", feedbackKey: "bitter", notes: "final seco" });
  assert.strictEqual(CoffeeHistory.getHistory()[0].notes, "final seco");
  assert.strictEqual(CoffeeHistory.updateNotes(rec.id, "notas de chocolate"), true);
  assert.strictEqual(CoffeeHistory.getHistory()[0].notes, "notas de chocolate");
  assert.strictEqual(CoffeeHistory.updateNotes("inexistente", "x"), false);
  CoffeeHistory.removeEntry(rec.id);
  assert.strictEqual(CoffeeHistory.getHistory().length, 0);
});

suite.test("Deve gerar diagnostico curto coerente com o equipamento do usuario", () => {
  const grinder = DiagnosisCopy.getCopy("bitter", "enthusiast_grinder");
  assert.ok(grinder.main.includes("grosso"));
  const preground = DiagnosisCopy.getCopy("bitter", "domestic_preground");
  assert.ok(!preground.main.includes("Moa") && !preground.alt.includes("Moa")); // sem moedor, nao sugere moagem
  assert.ok(DiagnosisCopy.getCopy("sour", "pro_barista").main.includes("fino"));
  assert.strictEqual(DiagnosisCopy.getCopy("balanced", "enthusiast_grinder").alt, "");
  assert.strictEqual(DiagnosisCopy.getCopy("desconhecido").title, "Xícara de ouro");
  const speech = DiagnosisCopy.getSpeech("weak", "enthusiast_grinder");
  assert.ok(speech.length < 120, "fala curta");
});

module.exports = suite;
