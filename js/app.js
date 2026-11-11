/**
 * Calc Coffee - Orquestrador Principal da Aplicação
 * Padrão Mediator conectando Views, Engine, Timer, Coach e Curadoria (< 200 linhas)
 */

document.addEventListener("DOMContentLoaded", () => {
  // 1. Inicializa a barra de navegação das 4 telas
  if (typeof NavView !== "undefined") {
    NavView.init((tab) => {
      if (tab === "timer" && typeof BrewTimer !== "undefined" && !BrewTimer.getState().isRunning) {
        if (typeof BrewView !== "undefined" && typeof TimerView !== "undefined") {
          const currentRecipe = BrewView.getCalculatedRecipe();
          TimerView.loadRecipe(currentRecipe);
        }
      }
    });
  }

  // 2. Inicializa tela de preparo e conecta ao timer
  if (typeof BrewView !== "undefined") {
    BrewView.init((recipe) => {
      if (typeof TimerView !== "undefined") {
        TimerView.loadRecipe(recipe);
      }
      if (typeof NavView !== "undefined") {
        NavView.switchTab("timer");
      }
    });
  }

  // 3. Inicializa tela do timer e conecta ao copiloto IA
  if (typeof TimerView !== "undefined") {
    TimerView.init((finishData) => {
      if (typeof CoachView !== "undefined") {
        CoachView.setLastBrew(finishData);
      }
      if (typeof NavView !== "undefined") {
        NavView.switchTab("coach");
      }
    });
  }

  // 4. Inicializa copiloto IA sensorial e histórico
  if (typeof CoachView !== "undefined") {
    CoachView.init();
  }

  // 5. Inicializa catálogo de curadoria e afiliação
  if (typeof StoreView !== "undefined") {
    StoreView.init();
  }

  // 6. Registro de Service Worker para PWA Offline
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
});
