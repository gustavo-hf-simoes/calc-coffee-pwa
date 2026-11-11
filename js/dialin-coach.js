/**
 * Calc Coffee - Fachada Pública do Copiloto Sensorial (DialInCoach)
 * Decomposto em submódulos conforme o padrão Deep Modules (< 200 linhas)
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(
      require("./coach/diagnostic.js"),
      require("./coach/streamer.js"),
      require("./coach/history.js")
    );
  } else {
    root.DialInCoach = factory(
      root.CoachDiagnostic,
      root.CoachStreamer,
      root.CoffeeHistory
    );
  }
})(typeof self !== "undefined" ? self : this, function (DiagnosticModule, StreamerModule, HistoryModule) {

  return {
    estimateEY: DiagnosticModule.estimateEY,
    estimateExtractionYield: DiagnosticModule.estimateEY,
    diagnose: DiagnosticModule.diagnose,
    streamText: StreamerModule.streamText,
    stopStreaming: StreamerModule.stopStreaming,
    saveToHistory: (entry) => (HistoryModule ? HistoryModule.saveToHistory(entry) : null),
    getHistory: () => (HistoryModule ? HistoryModule.getHistory() : []),
    clearHistory: () => (HistoryModule ? HistoryModule.clearHistory() : null)
  };
});
