/**
 * Calc Coffee - Cache Semântico de Diagnóstico & Telemetria GenAI
 * Custo Zero (< 5ms) para consultas repetidas + OpenTelemetry Feedback Flywheel (< 200 linhas)
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CoachTelemetry = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  const cacheStore = new Map();
  const traces = [];
  const metrics = {
    totalDiagnoses: 0,
    cacheHits: 0,
    cacheMisses: 0,
    totalCostBrl: 0.0,
    positiveFeedbackCount: 0,
    negativeFeedbackCount: 0
  };

  function generateFingerprint(brewData, feedbackKey, contextOptions) {
    const b = brewData || {};
    const c = contextOptions || {};
    const method = b.method || "V60";
    const profile = c.equipmentProfile || "enthusiast_grinder";
    const grinder = c.grinderModel || "default";
    const cGram = Math.round(Number(b.coffee) || 20);
    const wMl = Math.round(Number(b.water) || 300);
    const actT = Math.round(Number(b.actualTime) || 180);
    const tgtT = Math.round(Number(b.targetTime) || 180);
    const timeDeltaBin = Math.round(((actT - tgtT) / Math.max(1, tgtT)) * 10);
    return `${feedbackKey}_${method}_${profile}_${grinder}_${cGram}_${wMl}_${timeDeltaBin}`;
  }

  function getCached(fingerprint) {
    if (!fingerprint || !cacheStore.has(fingerprint)) {
      return null;
    }
    const entry = cacheStore.get(fingerprint);
    metrics.totalDiagnoses += 1;
    metrics.cacheHits += 1;
    return {
      ...entry,
      unitEconomics: {
        provider: "Semantic-Audio-Cache-R2 / gpt-4o-mini-tts",
        cacheHit: true,
        costBrl: 0.0,
        latencyMs: 2
      }
    };
  }

  function setCached(fingerprint, diagnosis) {
    if (!fingerprint || !diagnosis) return;
    if (cacheStore.size > 100) {
      const firstKey = cacheStore.keys().next().value;
      cacheStore.delete(firstKey);
    }
    cacheStore.set(fingerprint, { ...diagnosis });
  }

  function recordTrace(traceData) {
    const isHit = Boolean(traceData.cacheHit);
    if (!isHit) {
      metrics.totalDiagnoses += 1;
      metrics.cacheMisses += 1;
      metrics.totalCostBrl += traceData.costBrl || 0.0012;
    }
    const traceId = traceData.traceId || `trc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const trace = {
      traceId,
      timestamp: new Date().toISOString(),
      cacheHit: isHit,
      costBrl: isHit ? 0.0 : (traceData.costBrl || 0.0012),
      latencyMs: traceData.latencyMs || (isHit ? 2 : 14),
      feedbackKey: traceData.feedbackKey,
      equipmentProfile: traceData.equipmentProfile
    };
    traces.push(trace);
    if (traces.length > 100) traces.shift();
    return traceId;
  }

  function recordUserFeedback(traceId, score, recipeMutation) {
    const numScore = Number(score) || 0;
    if (numScore > 0) {
      metrics.positiveFeedbackCount += 1;
    } else {
      metrics.negativeFeedbackCount += 1;
    }
    const existing = traces.find((t) => t.traceId === traceId);
    if (existing) {
      existing.userFeedback = {
        score: numScore,
        recipeMutation: recipeMutation || null,
        recordedAt: new Date().toISOString()
      };
    }
    return { success: true, traceId, score: numScore };
  }

  function getMetricsSummary() {
    const total = metrics.totalDiagnoses;
    const hitRate = total > 0 ? Number(((metrics.cacheHits / total) * 100).toFixed(1)) : 0;
    const totalFb = metrics.positiveFeedbackCount + metrics.negativeFeedbackCount;
    const satisfactionRate = totalFb > 0 ? Number(((metrics.positiveFeedbackCount / totalFb) * 100).toFixed(1)) : 100;

    return {
      totalDiagnoses: metrics.totalDiagnoses,
      cacheHits: metrics.cacheHits,
      cacheMisses: metrics.cacheMisses,
      cacheHitRatePercent: hitRate,
      totalCostBrl: Number(metrics.totalCostBrl.toFixed(4)),
      positiveFeedbackCount: metrics.positiveFeedbackCount,
      negativeFeedbackCount: metrics.negativeFeedbackCount,
      feedbackSatisfactionRatePercent: satisfactionRate
    };
  }

  function clearCache() {
    cacheStore.clear();
    traces.length = 0;
    metrics.totalDiagnoses = 0;
    metrics.cacheHits = 0;
    metrics.cacheMisses = 0;
    metrics.totalCostBrl = 0.0;
    metrics.positiveFeedbackCount = 0;
    metrics.negativeFeedbackCount = 0;
  }

  return {
    generateFingerprint,
    getCached,
    setCached,
    recordTrace,
    recordUserFeedback,
    getMetricsSummary,
    clearCache
  };
});
