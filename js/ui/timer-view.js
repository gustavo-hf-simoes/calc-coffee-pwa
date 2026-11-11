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

  function init(onBrewFinish) {
    onBrewFinishCallback = onBrewFinish;
    BrewTimer.onRender(render);

    const btnPlay = document.getElementById("btn-timer-play");
    const btnPause = document.getElementById("btn-timer-pause");
    const btnFinish = document.getElementById("btn-timer-finish");

    if (btnPlay) {
      btnPlay.addEventListener("click", () => BrewTimer.start());
    }
    if (btnPause) {
      btnPause.addEventListener("click", () => BrewTimer.pause());
    }
    if (btnFinish) {
      btnFinish.addEventListener("click", () => {
        BrewTimer.finishManual();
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
    BrewTimer.loadRecipe(recipe, (finishData) => {
      if (typeof onBrewFinishCallback === "function") {
        onBrewFinishCallback(finishData);
      }
    });

    const elTitle = document.getElementById("timer-recipe-title");
    if (elTitle) {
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
      
      // Controle do estado Overtime (Alerta visual piscante)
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
    }

    if (elProgress && data.totalTime > 0) {
      const pct = Math.min(100, (data.elapsed / data.totalTime) * 100);
      elProgress.style.width = `${pct}%`;
    }

    if (btnPlay && btnPause) {
      if (data.isRunning) {
        btnPlay.style.display = "none";
        btnPause.style.display = "block";
      } else {
        btnPlay.style.display = "block";
        btnPause.style.display = "none";
      }
    }

    renderStepsList(data.steps, data.currentStepIndex);
  }

  function renderStepsList(steps, activeIdx) {
    const container = document.getElementById("timer-steps-container");
    if (!container) return;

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
          <strong style="font-size:13px; color:var(--coffee-dark);">${s.targetTotal} ml</strong>
        </div>
      `;
    }).join("");
  }

  return { init, loadRecipe };
});
