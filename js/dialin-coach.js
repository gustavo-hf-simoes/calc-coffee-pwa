/**
 * Calc Coffee - Fachada Pública do Copiloto Sensorial (DialInCoach)
 * Decomposto em submódulos conforme o padrão Deep Modules (< 200 linhas)
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(
      require("./coach/diagnostic.js"),
      require("./coach/streamer.js"),
      require("./coach/history.js"),
      require("./coach/telemetry-cache.js")
    );
  } else {
    root.DialInCoach = factory(
      root.CoachDiagnostic,
      root.CoachStreamer,
      root.CoffeeHistory,
      root.CoachTelemetry
    );
  }
})(typeof self !== "undefined" ? self : this, function (DiagnosticModule, StreamerModule, HistoryModule, TelemetryModule) {

  return {
    estimateEY: DiagnosticModule.estimateEY,
    estimateExtractionYield: DiagnosticModule.estimateEY,
    diagnose: (brewData, feedbackKey, contextOptions) => DiagnosticModule.diagnose(brewData, feedbackKey, contextOptions),
    streamText: StreamerModule.streamText,
    stopStreaming: StreamerModule.stopStreaming,
    saveToHistory: (entry) => (HistoryModule ? HistoryModule.saveToHistory(entry) : null),
    getHistory: () => (HistoryModule ? HistoryModule.getHistory() : []),
    clearHistory: () => (HistoryModule ? HistoryModule.clearHistory() : null),
    recordUserFeedback: (traceId, score, recipeMutation) => (TelemetryModule ? TelemetryModule.recordUserFeedback(traceId, score, recipeMutation) : null),
    getMetricsSummary: () => (TelemetryModule ? TelemetryModule.getMetricsSummary() : {}),
    applyRecipeMutation: (recipe, mutation) => {
      if (!recipe || !mutation) return recipe;
      const modified = { ...recipe };
      if (typeof mutation.deltaCoffeeGrams === "number") {
        modified.coffee = Number((Number(modified.coffee || 20) + mutation.deltaCoffeeGrams).toFixed(1));
      }
      if (typeof mutation.deltaWaterMl === "number") {
        modified.water = Math.round(Number(modified.water || 300) + mutation.deltaWaterMl);
      }
      if (typeof mutation.targetTempC === "number") {
        modified.temperature = mutation.targetTempC;
      }
      if (mutation.applySummary) {
        modified.note = mutation.applySummary;
      }
      return modified;
    }
  };
});
