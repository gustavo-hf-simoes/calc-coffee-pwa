/**
 * Calc Coffee - Controlador de Interface: Copiloto IA Sensorial (Streaming)
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CoachView = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {

  let lastBrewData = {
    coffee: 20,
    water: 300,
    actualTime: 180,
    targetTime: 180,
    method: "Hario V60",
    grind: "Média"
  };

  function init() {
    bindSensoryCards();
  }

  function setLastBrew(data) {
    if (!data) return;
    lastBrewData = {
      coffee: data.recipe ? data.recipe.coffee : 20,
      water: data.recipe ? data.recipe.water : 300,
      actualTime: data.actualTime || 180,
      targetTime: data.targetTime || 180,
      method: data.recipe ? data.recipe.methodName : "V60",
      grind: data.recipe ? data.recipe.grind : "Média"
    };

    const elContext = document.getElementById("coach-brew-context");
    if (elContext) {
      elContext.innerText = `Avaliando: ${lastBrewData.method} • ${lastBrewData.water}ml em ${formatTime(lastBrewData.actualTime)}`;
    }
  }

  function bindSensoryCards() {
    document.querySelectorAll(".sensory-card-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".sensory-card-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        evaluate(btn.dataset.feedback);
      });
    });
  }

  function evaluate(feedbackKey) {
    const diag = DialInCoach.diagnose(lastBrewData, feedbackKey);
    const box = document.getElementById("coach-ai-streaming-box");
    const container = document.getElementById("coach-ai-response-content");

    if (box) box.style.display = "block";
    if (!container) return;

    const fullHtml = `
      <div style="font-weight:800; font-size:15px; color:var(--coffee-dark); margin-bottom:6px;">
        ${diag.title}
      </div>
      <div style="margin-bottom:8px;">${diag.cause}</div>
      <div style="font-weight:700; color:var(--coffee-terracotta); margin-top:8px;">Ajustes Recomendados:</div>
      <ul class="adjustment-list">
        ${diag.adjustments.map(adj => `<li>${adj}</li>`).join("")}
      </ul>
      <div style="margin-top:8px; font-size:12px; color:var(--text-secondary);">
        💡 <strong>Dica de Barista:</strong> ${diag.tip}
      </div>
      <div class="ey-badge">Rendimento Estimado: ${diag.ey}% (${diag.eyStatus})</div>
    `;

    DialInCoach.streamText(container, fullHtml, null, 14);
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  return { init, setLastBrew };
});
