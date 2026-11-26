/**
 * Calc Coffee - Controlador de Interface: Avaliacao Sensorial e Diario
 * Diagnostico curto (causa + 1 sugestao + 1 alternativa) renderizado de uma vez, sem efeito de digitacao.
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CoachView = factory();
})(typeof self !== "undefined" ? self : this, function () {
  const FLAVOR_LABELS = { bitter: "Amargo", sour: "Ácido", weak: "Ralo" };

  let lastHistoryId = null;
  let lastBrewData = { coffee: 20, water: 300, actualTime: 180, targetTime: 180, method: "Hario V60", ratio: "1:15", grind: "Média" };

  function init() {
    bindSensoryCards();
    bindClearButton();
    if (typeof CoachInputs !== "undefined") CoachInputs.init(onNoteChange);
    renderHistory();
  }

  function setLastBrew(data) {
    if (!data) return;
    const r = data.recipe || {};
    lastBrewData = {
      coffee: r.coffee || 20, water: r.water || 300, actualTime: data.actualTime || 180,
      targetTime: data.targetTime || 180, method: r.methodName || "V60", ratio: r.ratio || "1:15", grind: r.grind || "Média"
    };
    const el = document.getElementById("coach-brew-context");
    if (el) el.innerText = `Avaliando: ${lastBrewData.method} • ${lastBrewData.water}ml em ${formatTime(lastBrewData.actualTime)} (alvo ${formatTime(lastBrewData.targetTime)})`;
    renderTimeAlert(lastBrewData.actualTime, lastBrewData.targetTime, !!data.skipped);
    lastHistoryId = null;
    if (typeof CoachInputs !== "undefined") CoachInputs.resetNotes();
  }

  function onNoteChange(notes) {
    if (!lastHistoryId || typeof CoffeeHistory === "undefined" || !CoffeeHistory.updateNotes) return;
    CoffeeHistory.updateNotes(lastHistoryId, notes);
    renderHistory();
  }

  function renderTimeAlert(actualTime, targetTime, skipped) {
    const box = document.getElementById("coach-time-alert");
    if (!box || typeof TimeDeviation === "undefined") return;
    const res = TimeDeviation.classify(actualTime, targetTime, { skipped });
    box.className = `time-alert level-${res.level}`;
    box.innerHTML = `<strong>${res.title}</strong>${res.message}`;
    box.style.display = "block";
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
    const inputs = typeof CoachInputs !== "undefined" ? CoachInputs : null;
    const notes = inputs ? inputs.getNotes() : "";
    const profile = inputs ? inputs.getGrinderProfile() : "enthusiast_grinder";
    // O motor de diagnostico continua alimentando historico e telemetria; a tela mostra so o texto curto
    const diag = DialInCoach.diagnose(lastBrewData, feedbackKey, { equipmentProfile: profile, userNotes: notes });
    const box = document.getElementById("coach-ai-streaming-box");
    const container = document.getElementById("coach-ai-response-content");
    if (box) box.style.display = "block";
    if (!container) return;

    if (typeof CoffeeAnalytics !== "undefined" && CoffeeAnalytics.trackFeedback) CoffeeAnalytics.trackFeedback(feedbackKey, lastBrewData.method);
    if (typeof CoffeeHistory !== "undefined" && CoffeeHistory.saveToHistory) {
      // Trocar de sabor na mesma extracao substitui a avaliacao em vez de duplicar
      if (lastHistoryId && CoffeeHistory.removeEntry) CoffeeHistory.removeEntry(lastHistoryId);
      const saved = CoffeeHistory.saveToHistory({ method: lastBrewData.method, ratio: lastBrewData.ratio, time: lastBrewData.actualTime, feedbackKey, ey: diag.ey, notes });
      lastHistoryId = saved ? saved.id : null;
      renderHistory();
    }

    const copy = DiagnosisCopy.getCopy(feedbackKey, profile);
    container.innerHTML = `<div class="diag-title">${copy.title}</div>
      <p class="diag-cause">${copy.cause}</p>
      <div class="diag-next-label">${feedbackKey === "balanced" ? "Próxima vez" : "Na próxima, experimente"}</div>
      <p class="diag-main">${copy.main}</p>
      ${copy.alt ? `<p class="diag-alt">${copy.alt}</p>` : ""}
      ${feedbackKey === "balanced" ? "" : '<button id="btn-coach-gear-link" type="button" class="diag-link">Ver acessórios que ajudam na Curadoria</button>'}`;
    const btnLink = document.getElementById("btn-coach-gear-link");
    if (btnLink) btnLink.addEventListener("click", () => { if (typeof NavView !== "undefined" && NavView.switchTab) NavView.switchTab("store"); });
    if (inputs) inputs.speak(DiagnosisCopy.getSpeech(feedbackKey, profile));
    if (box && box.scrollIntoView) box.scrollIntoView({ behavior: "smooth", block: "nearest" });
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
      return `<div class="history-card">
        <div><div class="history-method">${item.method}</div><div class="history-meta">${formatTime(item.time || 180)} • ${item.ratio || "1:15"}</div>${item.notes ? `<div class="history-note">${escapeHtml(item.notes)}</div>` : ""}</div>
        <div class="history-score ${isPerfect ? 'score-perfect' : 'score-issue'}">${isPerfect ? '★ Xícara de Ouro' : (FLAVOR_LABELS[item.feedbackKey] || 'Avaliado')}</div>
      </div>`;
    }).join("");
  }

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60); const s = sec % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  return { init, setLastBrew, renderHistory };
});
