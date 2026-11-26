/**
 * Calc Coffee - Motor Central do Cronômetro de Bancada (Core)
 * Suporte a overtime contínuo (+120s máx), alertas acústicos, pular passo e reset
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./audio.js"), require("./wakelock.js"));
  } else {
    root.TimerCore = factory(root.TimerAudio, root.TimerWakeLock);
  }
})(typeof self !== "undefined" ? self : this, function (AudioModule, WakeLockModule) {
  const MAX_OVERTIME = 120;
  const POUR_CLIPS = { 1: "pour_1.mp3", 2: "pour_2.mp3", 3: "pour_3.mp3", 4: "pour_4.mp3", 5: "pour_5.mp3" };

  let currentRecipe = null;
  let steps = [];
  let currentStepIndex = 0;
  let startTime = null;
  let elapsedBeforePause = 0;
  let timerInterval = null;
  let isRunning = false;
  let isPaused = false;
  let isOvertime = false;
  let stepsSkipped = false;
  let onFinishCallback = null;
  const renderListeners = [];

  function buildSteps(recipe) {
    if (recipe.isChampion && Array.isArray(recipe.timeline)) {
      return recipe.timeline.map((item, idx) => ({
        index: idx,
        name: item.name,
        subtitle: `Despeje +${item.added} ml até a balança marcar ${item.targetTotal} ml`,
        start: item.start,
        end: item.end,
        duration: item.end - item.start,
        added: item.added,
        targetTotal: item.targetTotal,
        isBloom: !!item.isBloom,
        pourNumber: item.pourNumber || idx
      }));
    }
    const bTime = recipe.bloom ? recipe.bloom.time : 35;
    const bWater = recipe.bloom ? recipe.bloom.water : 50;
    const res = [{
      index: 0,
      name: "Pré-Infusão (Bloom)",
      subtitle: `Despeje ${bWater} ml em espiral, umedecendo todo o pó para liberar o CO₂`,
      start: 0, end: bTime, duration: bTime, added: bWater, targetTotal: bWater, isBloom: true
    }];
    (recipe.pours || []).forEach((pour, idx) => {
      res.push({
        index: idx + 1,
        name: `Despejo ${pour.pourNumber}`,
        subtitle: `Despeje +${pour.added} ml em círculos lentos até a balança marcar ${pour.totalWater} ml`,
        start: pour.start, end: pour.end, duration: pour.duration, added: pour.added,
        targetTotal: pour.totalWater, isBloom: false, pourNumber: pour.pourNumber
      });
    });
    return res;
  }

  function playStepSound(step, isLast) {
    if (!step) return;
    AudioModule.stopAudio(); // cancela sinos e vozes pendentes do passo anterior
    AudioModule.playStepAlert();
    AudioModule.schedule(() => {
      const clip = step.isBloom ? "bloom.mp3" : (isLast ? "last_pour.mp3" : (POUR_CLIPS[step.pourNumber] || "pour_1.mp3"));
      AudioModule.playHumanVoice(clip, step.subtitle);
    }, 320);
  }

  function loadRecipe(recipe, onFinish) {
    stop();
    currentRecipe = recipe;
    steps = recipe ? buildSteps(recipe) : [];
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
    if (step && elapsedBeforePause === 0) playStepSound(step, currentStepIndex === steps.length - 1);
    clearInterval(timerInterval);
    timerInterval = setInterval(tick, 100);
    notifyRender();
  }

  function pause() {
    if (!isRunning) return;
    elapsedBeforePause = getElapsedSeconds();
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
    stepsSkipped = false;
    AudioModule.stopAudio();
    notifyRender();
  }

  function skipStep() {
    if (!steps || steps.length === 0) return;
    stepsSkipped = true;
    if (currentStepIndex < steps.length - 1) {
      currentStepIndex++;
      const nextStep = steps[currentStepIndex];
      if (isRunning) startTime = Date.now() - (nextStep.start * 1000);
      else elapsedBeforePause = nextStep.start;
      playStepSound(nextStep, currentStepIndex === steps.length - 1);
      notifyRender();
    } else {
      finishManual();
    }
  }

  function finishManual() {
    const finalElapsed = getElapsedSeconds();
    const wasOvertime = isOvertime;
    const wasSkipped = stepsSkipped;
    stop();
    AudioModule.playHumanVoice("finish.mp3", "Extração concluída com sucesso. Bom café!");
    if (typeof onFinishCallback === "function") {
      onFinishCallback({
        recipe: currentRecipe,
        actualTime: finalElapsed,
        targetTime: currentRecipe ? currentRecipe.totalTime : 180,
        overtime: wasOvertime,
        skipped: wasSkipped
      });
    }
  }

  function tick() {
    if (!isRunning) return;
    const elapsed = getElapsedSeconds();
    const totalTime = currentRecipe ? currentRecipe.totalTime : 180;
    if (elapsed >= totalTime) {
      isOvertime = true;
      if (elapsed >= totalTime + MAX_OVERTIME) { finishManual(); return; }
    }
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
    return isRunning ? Math.floor((Date.now() - startTime) / 1000) : elapsedBeforePause;
  }

  function notifyRender() {
    const data = {
      recipe: currentRecipe,
      steps,
      currentStep: steps[currentStepIndex] || null,
      currentStepIndex,
      elapsed: getElapsedSeconds(),
      totalTime: currentRecipe ? currentRecipe.totalTime : 180,
      isRunning,
      isPaused,
      isOvertime
    };
    renderListeners.forEach(fn => fn(data));
  }

  return {
    loadRecipe, start, pause, stop, reset: stop, skipStep, finishManual,
    onRender: fn => renderListeners.push(fn),
    getState: () => ({ isRunning, isPaused, isOvertime })
  };
});
