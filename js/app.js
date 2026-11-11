/**
 * Calc Coffee - Orquestrador Principal da Aplicação
 * Padrão Mediator conectando Views, Engine, Timer e Coach (< 200 linhas)
 */

document.addEventListener("DOMContentLoaded", () => {
  // Inicializa a navegação
  NavView.init((tab) => {
    if (tab === "timer" && !BrewTimer.getState().isRunning) {
      const currentRecipe = BrewView.getCalculatedRecipe();
      TimerView.loadRecipe(currentRecipe);
    }
  });

  // Inicializa tela de preparo e conecta ao timer
  BrewView.init((recipe) => {
    TimerView.loadRecipe(recipe);
    NavView.switchTab("timer");
  });

  // Inicializa tela do timer e conecta ao copiloto IA
  TimerView.init((finishData) => {
    CoachView.setLastBrew(finishData);
    NavView.switchTab("coach");
  });

  // Inicializa tela do copiloto IA
  CoachView.init();

  // Registro de Service Worker para PWA Offline
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
});
