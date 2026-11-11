/**
 * Calc Coffee - Motor Central do Cronômetro de Bancada (Core)
 * Suporte a overtime contínuo (+120s máx), alertas acústicos e parada manual
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./audio.js"), require("./wakelock.js"));
  } else {
    root.TimerCore = factory(root.TimerAudio, root.TimerWakeLock);
  }
})(typeof self !== "undefined" ? self : this, function (AudioModule, WakeLockModule) {

  const MAX_OVERTIME = 120; // 2 minutos de tempo excedido de segurança

  let currentRecipe = null;
  let steps = [];
  let currentStepIndex = 0;
  let startTime = null;
  let elapsedBeforePause = 0;
  let timerInterval = null;
  let isRunning = false;
  let isPaused = false;
  let isOvertime = false;
  let onFinishCallback = null;
  let renderListeners = [];

  function buildSteps(recipe) {
    if (recipe.isChampion && Array.isArray(recipe.timeline)) {
      return recipe.timeline.map((item, idx) => ({
        index: idx,
        name: item.name,
        subtitle: `Despeje ${item.added} ml com fluxo uniforme`,
        start: item.start,
        end: item.end,
        duration: item.end - item.start,
        added: item.added,
        targetTotal: item.targetTotal,
        isBloom: !!item.isBloom,
        pourNumber: item.pourNumber || idx
      }));
    }

    const res = [{
      index: 0,
      name: "Pré-Infusão (Bloom)",
      subtitle: "Umedeça todo o pó em espiral para liberar os gases (CO₂)",
      start: 0,
      end: recipe.bloom.time,
      duration: recipe.bloom.time,
      added: recipe.bloom.water,
      targetTotal: recipe.bloom.water,
      isBloom: true
    }];

    (recipe.pours || []).forEach((pour, idx) => {
      res.push({
        index: idx + 1,
        name: `Despejo ${pour.pourNumber}`,
        subtitle: `Despeje ${pour.added} ml de forma contínua em círculos lentos`,
        start: pour.start,
        end: pour.end,
        duration: pour.duration,
        added: pour.added,
        targetTotal: pour.totalWater,
        isBloom: false,
        pourNumber: pour.pourNumber
      });
    });
    return res;
  }

  function playStepSound(step, isLast) {
    AudioModule.playStepAlert();
    setTimeout(() => {
      let clip = "pour_1.mp3";
      if (step.isBloom) clip = "bloom.mp3";
      else if (isLast) clip = "last_pour.mp3";
      else if (step.pourNumber === 2) clip = "pour_2.mp3";
      else if (step.pourNumber === 3) clip = "pour_3.mp3";
      else if (step.pourNumber === 4) clip = "pour_4.mp3";
      else if (step.pourNumber === 5) clip = "pour_5.mp3";
      AudioModule.playHumanVoice(clip);
    }, 320);
  }

  function loadRecipe(recipe, onFinish) {
    stop();
    currentRecipe = recipe;
    steps = buildSteps(recipe);
    currentStepIndex = 0;
    elapsedBeforePause = 0;
    isOvertime = false;
    onFinishCallback = onFinish;
    notifyRender();
  }

  function start() {
    if (isRunning) return;
    AudioModule.unlockAudio();
    WakeLockModule.requestWakeLock();
    isRunning = true;
    isPaused = false;
    isOvertime = false;
    startTime = Date.now() - (elapsedBeforePause * 1000);

    const step = steps[currentStepIndex];
    if (step && elapsedBeforePause === 0) {
      playStepSound(step, currentStepIndex === steps.length - 1);
    }
    clearInterval(timerInterval);
    timerInterval = setInterval(tick, 100);
  }

  function pause() {
    if (!isRunning) return;
    isRunning = false;
    isPaused = true;
    clearInterval(timerInterval);
    WakeLockModule.releaseWakeLock();
    AudioModule.stopAudio();
    notifyRender();
  }

  function stop() {
    isRunning = false;
    isPaused = false;
    isOvertime = false;
    clearInterval(timerInterval);
    WakeLockModule.releaseWakeLock();
    elapsedBeforePause = 0;
    currentStepIndex = 0;
    AudioModule.stopAudio();
    notifyRender();
  }

  function finishManual() {
    const finalElapsed = getElapsedSeconds();
    stop();
    AudioModule.playHumanVoice("finish.mp3");
    if (typeof onFinishCallback === "function") {
      onFinishCallback({
        recipe: currentRecipe,
        actualTime: finalElapsed,
        targetTime: currentRecipe.totalTime,
        overtime: isOvertime
      });
    }
  }

  function tick() {
    if (!isRunning) return;
    const elapsed = getElapsedSeconds();
    const totalTime = currentRecipe ? currentRecipe.totalTime : 180;

    // Detecção de Overtime
    if (elapsed >= totalTime) {
      isOvertime = true;
      if (elapsed >= totalTime + MAX_OVERTIME) {
        finishManual();
        return;
      }
    }

    // Avanço de etapa durante o tempo regular
    if (!isOvertime && currentStepIndex < steps.length - 1) {
      const nextStep = steps[currentStepIndex + 1];
      if (elapsed >= nextStep.start) {
        currentStepIndex++;
        playStepSound(nextStep, currentStepIndex === steps.length - 1);
      }
    }
    notifyRender();
  }

  function getElapsedSeconds() {
    if (!isRunning) return elapsedBeforePause;
    return Math.floor((Date.now() - startTime) / 1000);
  }

  function notifyRender() {
    const elapsed = getElapsedSeconds();
    const data = {
      recipe: currentRecipe,
      steps,
      currentStep: steps[currentStepIndex] || null,
      currentStepIndex,
      elapsed,
      totalTime: currentRecipe ? currentRecipe.totalTime : 180,
      isRunning,
      isPaused,
      isOvertime
    };
    renderListeners.forEach(fn => fn(data));
  }

  return {
    loadRecipe,
    start,
    pause,
    stop,
    finishManual,
    onRender: (fn) => renderListeners.push(fn),
    getState: () => ({ isRunning, isPaused, isOvertime })
  };
});
