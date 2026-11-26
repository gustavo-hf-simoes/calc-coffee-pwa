/**
 * Calc Coffee - Fachada Pública do Cronômetro de Bancada (BrewTimer)
 * Decomposto em submódulos conforme o padrão Deep Modules (< 200 linhas)
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(
      require("./timer/audio.js"),
      require("./timer/wakelock.js"),
      require("./timer/core.js")
    );
  } else {
    root.BrewTimer = factory(
      root.TimerAudio,
      root.TimerWakeLock,
      root.TimerCore
    );
  }
})(typeof self !== "undefined" ? self : this, function (AudioModule, WakeLockModule, CoreModule) {

  return {
    loadRecipe: CoreModule.loadRecipe,
    start: CoreModule.start,
    pause: CoreModule.pause,
    stop: CoreModule.stop,
    reset: CoreModule.reset,
    skipStep: CoreModule.skipStep,
    finishManual: CoreModule.finishManual,
    onRender: CoreModule.onRender,
    getState: CoreModule.getState,
    setAudioMode: AudioModule.setAudioMode,
    getAudioMode: AudioModule.getAudioMode,
    unlockAudio: AudioModule.unlockAudio
  };
});
