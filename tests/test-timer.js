/**
 * Calc Coffee - Testes do Cronômetro de Bancada (TimerCore & BrewTimer)
 */

const { assert, createSuiteRunner } = require("./test-helpers.js");
const CoffeeEngine = require("../js/engine.js");
const TimerCore = require("../js/timer/core.js");
const BrewTimer = require("../js/timer.js");

const suite = createSuiteRunner("4. Cronômetro de Bancada, Passos, Overtime & Controles");

// 4.1 Construção de Passos (Timeline / Step Building)
suite.test("Deve construir etapas corretas para método de percolação padrão (Bloom + Despejos)", () => {
  const recipe = CoffeeEngine.calculateRecipe({ method: "MELITTA", water: 300 });
  let renderState = null;
  TimerCore.onRender((s) => { renderState = s; });

  TimerCore.loadRecipe(recipe);
  assert.strictEqual(renderState.steps.length, 4); // 1 Bloom + 3 Despejos
  assert.strictEqual(renderState.steps[0].isBloom, true);
  assert.strictEqual(renderState.steps[0].name, "Pré-Infusão (Bloom)");
  assert.strictEqual(renderState.steps[3].targetTotal, 300);
  TimerCore.stop();
});

suite.test("Deve construir etapas dedicadas para receitas de campeões (Tetsu 4:6 e Boram Um)", () => {
  const tetsuRecipe = CoffeeEngine.calculateRecipe({ championId: "tetsu-4-6" });
  let renderState = null;
  TimerCore.onRender((s) => { renderState = s; });

  TimerCore.loadRecipe(tetsuRecipe);
  assert.strictEqual(renderState.steps.length, 5);
  assert.strictEqual(renderState.steps[0].name, "1º Despejo (Doçura)");
  assert.strictEqual(renderState.steps[4].targetTotal, 300);

  const boramRecipe = CoffeeEngine.calculateRecipe({ championId: "boram-um" });
  TimerCore.loadRecipe(boramRecipe);
  assert.strictEqual(renderState.steps.length, 4);
  assert.strictEqual(renderState.steps[3].targetTotal, 300);
  TimerCore.stop();
});

// 4.2 Avançar Passo (Skip Step)
suite.test("Deve avançar passos sucessivos com skipStep() e finalizar no último passo", () => {
  const recipe = CoffeeEngine.calculateRecipe({ championId: "leo-moco" }); // 3 etapas
  let finished = false;
  let renderState = null;
  TimerCore.onRender((s) => { renderState = s; });

  TimerCore.loadRecipe(recipe, () => { finished = true; });
  assert.strictEqual(renderState.currentStepIndex, 0);

  TimerCore.skipStep();
  assert.strictEqual(renderState.currentStepIndex, 1);

  TimerCore.skipStep();
  assert.strictEqual(renderState.currentStepIndex, 2);

  TimerCore.skipStep(); // No último passo, skipStep chama finishManual()
  assert.strictEqual(finished, true);
  TimerCore.stop();
});

// 4.3 Conclusão Manual (finishManual)
suite.test("Deve concluir extração manualmente via finishManual() entregando dados ao callback", () => {
  const recipe = CoffeeEngine.calculateRecipe({ method: "KOAR", water: 250 });
  let callbackData = null;

  TimerCore.loadRecipe(recipe, (res) => { callbackData = res; });
  TimerCore.finishManual();

  assert.strictEqual(callbackData !== null, true);
  assert.strictEqual(callbackData.targetTime, 150);
  assert.strictEqual(callbackData.overtime, false);
  assert.strictEqual(callbackData.recipe.method, "KOAR");
  TimerCore.stop();
});

// 4.4 Reset do Cronômetro
suite.test("Deve resetar cronômetro para estado zerado com reset()", () => {
  const recipe = CoffeeEngine.calculateRecipe({ method: "V60", water: 300 });
  let renderState = null;
  TimerCore.onRender((s) => { renderState = s; });

  TimerCore.loadRecipe(recipe);
  TimerCore.skipStep();
  assert.strictEqual(renderState.currentStepIndex, 1);

  TimerCore.reset();
  const state = TimerCore.getState();
  assert.strictEqual(state.isRunning, false);
  assert.strictEqual(state.isPaused, false);
  assert.strictEqual(state.isOvertime, false);
  assert.strictEqual(renderState.elapsed, 0);
  assert.strictEqual(renderState.currentStepIndex, 0);
});

// 4.5 Transição de Overtime sem parada automática
suite.test("Deve ativar isOvertime ao atingir tempo total sem auto-stop imediato", (done) => {
  const recipe = CoffeeEngine.calculateRecipe({ method: "MELITTA", water: 300 }); // totalTime = 180s
  let renderState = null;
  TimerCore.onRender((s) => { renderState = s; });
  TimerCore.loadRecipe(recipe);

  const realNow = Date.now;
  let mockTime = 1000000;
  Date.now = () => mockTime;

  TimerCore.start();
  assert.strictEqual(renderState.isOvertime, false);

  // Avança o relógio para 185s (ultrapassando 180s)
  mockTime += 185000;

  setTimeout(() => {
    try {
      assert.strictEqual(renderState.isOvertime, true);
      assert.strictEqual(renderState.isRunning, true); // Permanece rodando em overtime
      assert.strictEqual(renderState.elapsed >= 180, true);
    } finally {
      TimerCore.stop();
      Date.now = realNow;
    }
    if (done) done();
  }, 150);
});

suite.test("Deve entregar overtime: true no callback quando finishManual() for acionado durante overtime", (done) => {
  const recipe = CoffeeEngine.calculateRecipe({ method: "MELITTA", water: 300 });
  let callbackData = null;
  TimerCore.loadRecipe(recipe, (res) => { callbackData = res; });

  const realNow = Date.now;
  let mockTime = 1000000;
  Date.now = () => mockTime;

  TimerCore.start();
  mockTime += 195000;

  setTimeout(() => {
    try {
      TimerCore.finishManual();
      assert.strictEqual(callbackData !== null, true);
      assert.strictEqual(callbackData.overtime, true);
      assert.strictEqual(callbackData.actualTime >= 180, true);
      assert.strictEqual(callbackData.targetTime, 180);
    } finally {
      TimerCore.stop();
      Date.now = realNow;
    }
    if (done) done();
  }, 150);
});

// 4.6 Fachada BrewTimer e Modos de Áudio
suite.test("Deve controlar modos de áudio através da fachada pública BrewTimer", () => {
  BrewTimer.setAudioMode("voice");
  assert.strictEqual(BrewTimer.getAudioMode(), "voice");

  BrewTimer.setAudioMode("beeps");
  assert.strictEqual(BrewTimer.getAudioMode(), "beeps");

  BrewTimer.setAudioMode("mute");
  assert.strictEqual(BrewTimer.getAudioMode(), "mute");

  // Restaura modo padrão
  BrewTimer.setAudioMode("voice");
});

// 4.x Audio ao pular passos: nao deve empilhar vozes antigas
suite.test("Pular todos os passos rapidamente fala apenas a mensagem final (sem vozes empilhadas)", async () => {
  const TimerSpeech = require("../js/timer/speech.js");
  const TimerAudio = require("../js/timer/audio.js");
  const originalSpeak = TimerSpeech.speak;
  const spoken = [];
  TimerSpeech.speak = (text) => { spoken.push(text); return true; };
  TimerAudio.setAudioMode("voice-chime");
  try {
    const recipe = CoffeeEngine.calculateRecipe({ method: "MELITTA", water: 300 });
    TimerCore.loadRecipe(recipe, () => {});
    TimerCore.skipStep();
    TimerCore.skipStep();
    TimerCore.skipStep();
    TimerCore.skipStep(); // ultimo passo -> finishManual()
    await new Promise((resolve) => setTimeout(resolve, 450));
    assert.deepStrictEqual(spoken, ["Extração concluída com sucesso. Bom café!"]);
  } finally {
    TimerSpeech.speak = originalSpeak;
    TimerAudio.setAudioMode("voice");
  }
});

suite.test("Subtitulo do passo informa quanto despejar e a leitura acumulada da balanca", () => {
  const recipe = CoffeeEngine.calculateRecipe({ method: "MELITTA", water: 300 });
  let renderState = null;
  TimerCore.onRender((s) => { renderState = s; });
  TimerCore.loadRecipe(recipe);
  const pour1 = renderState.steps[1];
  assert.ok(pour1.subtitle.includes(`+${pour1.added} ml`));
  assert.ok(pour1.subtitle.includes(`balança marcar ${pour1.targetTotal} ml`));
  TimerCore.stop();
});

module.exports = suite;
