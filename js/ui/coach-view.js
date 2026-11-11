/**
 * Calc Coffee - Controlador de Interface: Copiloto IA Sensorial (Streaming & Histórico)
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CoachView = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {

  const GEAR_RECOMMENDATIONS = {
    bitter: { name: "Moedor Manual Timemore C3", tip: "Mós cônicas de aço inox evitam poeira fina que causa amargor." },
    sour: { name: "Chaleira Bico de Ganso Gooseneck", tip: "Controle de fluxo lento a 94°C para extrair os açúcares." },
    weak: { name: "Balança Digital com Timer (0.1g)", tip: "Proporção precisa e tempo de infusão calibrado milissegundo." },
    balanced: { name: "Koar de Porcelana Original", tip: "Sulcos em relevo para destacar a doçura e notas complexas." }
  };

  let lastBrewData = {
    coffee: 20, water: 300, actualTime: 180, targetTime: 180,
    method: "Hario V60", ratio: "1:15", grind: "Média"
  };

  function init() {
    bindSensoryCards();
    bindClearButton();
    renderHistory();
  }

  function setLastBrew(data) {
    if (!data) return;
    lastBrewData = {
      coffee: data.recipe ? data.recipe.coffee : 20,
      water: data.recipe ? data.recipe.water : 300,
      actualTime: data.actualTime || 180,
      targetTime: data.targetTime || 180,
      method: data.recipe ? data.recipe.methodName : "V60",
      ratio: data.recipe ? data.recipe.ratio : "1:15",
      grind: data.recipe ? data.recipe.grind : "Média"
    };

    const el = document.getElementById("coach-brew-context");
    if (el) el.innerText = `Avaliando: ${lastBrewData.method} • ${lastBrewData.water}ml em ${formatTime(lastBrewData.actualTime)}`;
  }

  function bindSensoryCards() {
    document.querySelectorAll(".sensory-card-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".sensory-card-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        evaluate(btn.dataset.feedback);
      });
    });
  }

  function bindClearButton() {
    const btn = document.getElementById("btn-clear-history");
    if (btn) {
      btn.addEventListener("click", () => {
        if (typeof CoffeeHistory !== "undefined" && CoffeeHistory.clearHistory) {
          CoffeeHistory.clearHistory();
          renderHistory();
        }
      });
    }
  }

  function evaluate(feedbackKey) {
    const diag = DialInCoach.diagnose(lastBrewData, feedbackKey);
    const box = document.getElementById("coach-ai-streaming-box");
    const container = document.getElementById("coach-ai-response-content");

    if (box) box.style.display = "block";
    if (!container) return;

    if (typeof CoffeeAnalytics !== "undefined" && CoffeeAnalytics.trackFeedback) {
      CoffeeAnalytics.trackFeedback(feedbackKey, lastBrewData.method);
    }

    if (typeof CoffeeHistory !== "undefined" && CoffeeHistory.saveToHistory) {
      CoffeeHistory.saveToHistory({
        method: lastBrewData.method,
        ratio: lastBrewData.ratio,
        time: lastBrewData.actualTime,
        feedbackKey,
        ey: diag.ey
      });
      renderHistory();
    }

    const gear = GEAR_RECOMMENDATIONS[feedbackKey] || GEAR_RECOMMENDATIONS.balanced;
    const gearCardHtml = `
      <div style="margin-top:12px; border-top:1px dashed var(--border-light); padding-top:10px;">
        <div style="font-size:11px; font-weight:800; color:var(--coffee-terracotta); text-transform:uppercase;">Equipamento Recomendado</div>
        <div style="font-size:13px; font-weight:800; color:var(--text-heading); margin-top:2px;">${gear.name}</div>
        <p style="font-size:11px; color:var(--text-secondary); margin:3px 0 8px;">${diag.tip || gear.tip}</p>
        <button id="btn-coach-gear-link" type="button" style="padding:6px 12px; font-size:11px; font-weight:800; background:var(--coffee-dark); color:#fff; border:none; border-radius:var(--radius-sm); cursor:pointer;">
          Ver na Curadoria (Cupom 10% OFF) ↗
        </button>
      </div>
    `;

    const fullHtml = `
      <div style="font-weight:800; font-size:15px; color:var(--coffee-dark); margin-bottom:6px;">${diag.title}</div>
      <div style="margin-bottom:8px;">${diag.cause}</div>
      <div style="font-weight:700; color:var(--coffee-terracotta); margin-top:8px;">Ajustes Recomendados:</div>
      <ul class="adjustment-list">${diag.adjustments.map((a) => `<li>${a}</li>`).join("")}</ul>
      <div class="ey-badge">Rendimento Estimado: ${diag.ey}% (${diag.eyStatus})</div>
      ${gearCardHtml}
    `;

    DialInCoach.streamText(container, fullHtml, () => {
      const btnLink = document.getElementById("btn-coach-gear-link");
      if (btnLink) {
        btnLink.addEventListener("click", () => {
          if (typeof NavView !== "undefined" && NavView.switchTab) NavView.switchTab("store");
        });
      }
    }, 12);
  }

  function renderHistory() {
    const container = document.getElementById("history-list-container");
    if (!container || typeof CoffeeHistory === "undefined") return;

    const items = CoffeeHistory.getHistory();
    if (!items || items.length === 0) {
      container.innerHTML = '<div class="history-empty-state">Nenhum preparo registrado ainda. Complete uma extração na bancada!</div>';
      return;
    }

    container.innerHTML = items.map((item) => {
      const isPerfect = item.feedbackKey === "balanced";
      const scoreClass = isPerfect ? "score-perfect" : "score-issue";
      const scoreLabel = isPerfect ? "★ Xícara de Ouro" : `${item.ey || 19.5}% EY`;
      const timeStr = formatTime(item.time || 180);
      return `
        <div class="history-card">
          <div>
            <div class="history-method">${item.method}</div>
            <div class="history-meta">${timeStr} • ${item.ratio || "1:15"}</div>
          </div>
          <div class="history-score ${scoreClass}">${scoreLabel}</div>
        </div>
      `;
    }).join("");
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  return { init, setLastBrew, renderHistory };
});
