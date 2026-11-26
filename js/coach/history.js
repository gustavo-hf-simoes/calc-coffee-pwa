/**
 * Calc Coffee - Histórico de Extrações Local (CoffeeHistory)
 * Persistência em LocalStorage com teto de 20 registros mais recentes
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CoffeeHistory = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {

  const STORAGE_KEY = "calc_coffee_history_v1";
  const MAX_ENTRIES = 20;

  function getHistory() {
    try {
      if (typeof localStorage === "undefined") return [];
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      console.warn("Erro ao ler histórico de extrações:", err);
      return [];
    }
  }

  function saveToHistory(entry = {}) {
    try {
      const history = getHistory();
      const record = {
        id: entry.id || `hist_${Date.now()}`,
        timestamp: entry.timestamp || Date.now(),
        method: entry.method || "Filtrado",
        ratio: entry.ratio || "1:15",
        time: entry.time || entry.actualTime || 180,
        feedbackKey: entry.feedbackKey || "balanced",
        ey: typeof entry.ey === "number" ? entry.ey : 20.0,
        notes: typeof entry.notes === "string" ? entry.notes.slice(0, 120) : ""
      };

      // Adiciona no topo e limita aos 20 mais recentes
      history.unshift(record);
      const trimmed = history.slice(0, MAX_ENTRIES);

      if (typeof localStorage !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
      }
      return record;
    } catch (err) {
      console.warn("Erro ao salvar no histórico:", err);
      return null;
    }
  }

  function persist(history) {
    if (typeof localStorage !== "undefined") localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }

  // A anotacao pode ser escrita depois de escolher o sabor: atualiza o registro ja salvo
  function updateNotes(id, notes) {
    try {
      const history = getHistory();
      const record = history.find((h) => h.id === id);
      if (!record) return false;
      record.notes = String(notes || "").slice(0, 120);
      persist(history);
      return true;
    } catch (err) {
      console.warn("Erro ao atualizar anotação:", err);
      return false;
    }
  }

  function removeEntry(id) {
    try {
      persist(getHistory().filter((h) => h.id !== id));
      return true;
    } catch (err) {
      console.warn("Erro ao remover registro:", err);
      return false;
    }
  }

  function clearHistory() {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.removeItem(STORAGE_KEY);
      }
      return true;
    } catch (err) {
      console.warn("Erro ao limpar histórico:", err);
      return false;
    }
  }

  return {
    getHistory,
    saveToHistory,
    updateNotes,
    removeEntry,
    clearHistory
  };
});
