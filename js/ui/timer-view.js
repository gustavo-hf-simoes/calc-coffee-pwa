/**
 * Calc Coffee - Controlador de Interface: Tela de Bancada (Timer & Overtime)
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.TimerView = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {

  let onBrewFinishCallback = null;
  let activeRecipe = null;

  function init(onBrewFinish) {
    onBrewFinishCallback = onBrewFinish;
    BrewTimer.onRender(render);

    const btnPlay = document.getElementById("btn-timer-play");
    const btnPause = document.getElementById("btn-timer-pause");
    const btnFinish = document.getElementById("btn-timer-finish");
    const btnReset = document.getElementById("btn-timer-reset");
    const btnSkip = document.getElementById("btn-timer-skip");
    const btnTestVoice = document.getElementById("btn-test-voice");

    if (btnPlay) {
      btnPlay.addEventListener("click", () => {
        BrewTimer.start();
        if (typeof CoffeeAnalytics !== "undefined" && CoffeeAnalytics.trackBrewStart) {
          CoffeeAnalytics.trackBrewStart({
            method: activeRecipe ? activeRecipe.methodName : "Melitta",
            water: activeRecipe ? activeRecipe.water : 300,
            coffee: activeRecipe ? activeRecipe.coffee : 20
          });
        }
      });
    }
    if (btnPause) {
      btnPause.addEventListener("click", () => BrewTimer.pause());
    }
    if (btnFinish) {
      btnFinish.addEventListener("click", () => BrewTimer.finishManual());
    }
    if (btnReset) {
      btnReset.addEventListener("click", () => BrewTimer.reset());
    }
    if (btnSkip) {
      btnSkip.addEventListener("click", () => BrewTimer.skipStep());
    }
    if (btnTestVoice) {
      btnTestVoice.addEventListener("click", () => {
        if (typeof TimerAudio !== "undefined" && TimerAudio.playVoiceDemo) {
          TimerAudio.playVoiceDemo();
        }
      });
    }

    const selAudio = document.getElementById("select-audio-mode");
    if (selAudio) {
      selAudio.addEventListener("change", (e) => {
        BrewTimer.setAudioMode(e.target.value);
      });
    }
  }

  function loadRecipe(recipe) {
    activeRecipe = recipe;
    BrewTimer.loadRecipe(recipe, (finishData) => {
      if (typeof CoffeeAnalytics !== "undefined" && CoffeeAnalytics.trackBrewFinish) {
        CoffeeAnalytics.trackBrewFinish({
          method: finishData.recipe ? finishData.recipe.methodName : "Filtrado",
          actualTime: finishData.actualTime,
          targetTime: finishData.targetTime,
          overtime: finishData.overtime
        });
      }
      if (typeof onBrewFinishCallback === "function") {
        onBrewFinishCallback(finishData);
      }
    });

    const elTitle = document.getElementById("timer-recipe-title");
    if (elTitle && recipe) {
      elTitle.innerText = `${recipe.profileName || recipe.methodName} • ${recipe.water}ml (${recipe.ratio})`;
    }
  }

  function render(data) {
    const elClock = document.getElementById("timer-clock-display");
    const elTarget = document.getElementById("timer-target-display");
    const elStepName = document.getElementById("timer-current-step-name");
    const elOvertime = document.getElementById("timer-overtime-badge");
    const elProgress = document.getElementById("timer-progress-fill");
    const btnPlay = document.getElementById("btn-timer-play");
    const btnPause = document.getElementById("btn-timer-pause");

    if (elClock) {
      const min = Math.floor(data.elapsed / 60);
      const sec = data.elapsed % 60;
      elClock.innerText = `${min < 10 ? "0" : ""}${min}:${sec < 10 ? "0" : ""}${sec}`;

      if (data.isOvertime) {
        elClock.classList.add("overtime");
        if (elOvertime) elOvertime.style.display = "inline-flex";
      } else {
        elClock.classList.remove("overtime");
        if (elOvertime) elOvertime.style.display = "none";
      }
    }

    if (data.currentStep && elTarget) {
      elTarget.innerText = `${data.currentStep.targetTotal} ml`;
      if (elStepName) elStepName.innerText = data.currentStep.name;
      const elDelta = document.getElementById("timer-pour-delta");
      if (elDelta) elDelta.innerText = `Despeje +${data.currentStep.added} ml neste passo`;
    }

    if (elProgress && data.totalTime > 0) {
      const pct = Math.min(100, (data.elapsed / data.totalTime) * 100);
      elProgress.style.width = `${pct}%`;
    }

    if (btnPlay && btnPause) {
      btnPlay.style.display = data.isRunning ? "none" : "block";
      btnPause.style.display = data.isRunning ? "block" : "none";
    }

    renderStepsList(data.steps, data.currentStepIndex);
  }

  function renderStepsList(steps, activeIdx) {
    const container = document.getElementById("timer-steps-container");
    if (!container || !Array.isArray(steps)) return;

    container.innerHTML = steps.map((s, idx) => {
      let statusClass = "";
      if (idx === activeIdx) statusClass = "active";
      else if (idx < activeIdx) statusClass = "done";

      return `
        <div class="step-card ${statusClass}">
          <div style="display:flex; align-items:center; gap:8px;">
            <div class="step-num">${idx + 1}</div>
            <div>
              <strong style="font-size:12px; color:var(--text-heading);">${s.name}</strong>
              <div style="font-size:11px; color:var(--text-secondary);">${s.subtitle}</div>
            </div>
          </div>
          <div class="step-target">
            <span class="step-target-total">${s.targetTotal} ml</span>
            <span class="step-target-added">+${s.added} ml</span>
          </div>
        </div>
      `;
    }).join("");
  }

  return { init, loadRecipe };
});
