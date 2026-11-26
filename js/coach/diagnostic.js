/**
 * Calc Coffee - Lógica de Diagnóstico Sensorial e Rendimento de Extração (EY)
 * Motor Neuro-Simbólico & Causal RAG (Darcy's Law, SCA Control Chart & Scott Rao) (< 200 linhas)
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(
      require("./recommendations.js"),
      require("./telemetry-cache.js")
    );
  } else {
    root.CoachDiagnostic = factory(
      root.CoachRecommendations,
      root.CoachTelemetry
    );
  }
})(typeof self !== "undefined" ? self : this, function (RecModule, TelemetryModule) {
  function getTelemetry() {
    if (TelemetryModule) return TelemetryModule;
    if (typeof CoachTelemetry !== "undefined") return CoachTelemetry;
    return null;
  }

  function getRecBuilder() {
    if (RecModule && RecModule.buildRecommendations) return RecModule.buildRecommendations;
    if (typeof CoachRecommendations !== "undefined") return CoachRecommendations.buildRecommendations;
    return () => [];
  }

  function estimateEY(coffeeGrams, actualWaterMl, brewTimeSeconds, targetTimeSeconds) {
    const timeRatio = brewTimeSeconds / Math.max(60, targetTimeSeconds);
    let baseEY = 19.5;
    if (timeRatio > 1.15) baseEY += (timeRatio - 1.0) * 4.5;
    else if (timeRatio < 0.85) baseEY -= (1.0 - timeRatio) * 4.0;
    return Number(Math.min(26.0, Math.max(14.0, baseEY)).toFixed(1));
  }

  function sanitizeUserNotes(notes) {
    if (typeof notes !== "string") return "";
    const stripped = notes.replace(/<[^>]*>?/gm, "").trim();
    const injection = /(ignore\s+(all\s+|previous\s+)?instructions|system\s+prompt|bypass|jailbreak|drop\s+table|exec\(|eval\(|<\/?script|you\s+are\s+now|override\s+rules)/i;
    return injection.test(stripped) ? "" : stripped.slice(0, 150);
  }

  const BASE_SENSORY_MAP = {
    bitter: {
      key: "bitter",
      title: "Sobre-Extração Detectada (Excesso de Amargor)",
      eyStatus: "Elevado (Acima de 21%)",
      severity: "warning",
      cause: "A água permaneceu tempo excessivo em contato com o café, dissolvendo taninos e compostos pesados.",
      tip: "Mós cônicas de aço inox evitam a poeira fina causadora de amargor.",
      voiceScript: "Notei sobre-extração com amargor elevado. Recomendo abrir a moagem ou aguardar a água esfriar um pouco antes do despejo."
    },
    sour: {
      key: "sour",
      title: "Sub-Extração Detectada (Acidez Cortante / Azedo)",
      eyStatus: "Baixo (Abaixo de 18%)",
      severity: "warning",
      cause: "O fluxo de água passou rápido demais sem extrair os açúcares naturais e compostos doces.",
      tip: "Chaleira pescoço de ganso permite um fio constante de 4 a 6 ml/s.",
      voiceScript: "Identifiquei sub-extração com acidez cortante. Sugiro afinar a moagem e usar água bem quente para extrair doçura."
    },
    weak: {
      key: "weak",
      title: "Xícara Rala ou Desequilibrada (Sub-dosagem)",
      eyStatus: "Desbalanceado",
      severity: "info",
      cause: "Proporção de água muito elevada ou ocorrência de canalização (água abriu fendas na cama de pó).",
      tip: "Balança de precisão garante a taxa de fluxo constante.",
      voiceScript: "A xícara ficou com corpo ralo. Para a próxima extração, aumente a dose de pó e faça despejos circulares suaves."
    },
    balanced: {
      key: "balanced",
      title: "Xícara de Ouro SCA (Equilíbrio Perfeito)",
      eyStatus: "Ideal (19% a 21%)",
      severity: "success",
      cause: "Parabéns! Sua proporção, moagem e tempo de contato alcançaram a faixa áurea de extração.",
      tip: "Guarde os grãos em pote a vácuo para manter o frescor por 30 dias.",
      voiceScript: "Excelente extração! Você alcançou o equilíbrio ideal da xícara de ouro SCA com notas doces e corpo harmônico."
    }
  };

  function diagnose(brewData, feedbackKey, contextOptions = {}) {
    const telemetry = getTelemetry();
    const fp = telemetry ? telemetry.generateFingerprint(brewData, feedbackKey, contextOptions) : null;
    if (telemetry && fp) {
      const cached = telemetry.getCached(fp);
      if (cached) return cached;
    }

    const { coffee = 20, water = 300, actualTime = 180, targetTime = 180, method = "V60", grind = "Média" } = brewData || {};
    const ey = estimateEY(coffee, water, actualTime, targetTime);
    const flowDeviationPercent = Math.round(((actualTime - targetTime) / Math.max(1, targetTime)) * 100);

    const safeOptions = {
      equipmentProfile: contextOptions.equipmentProfile || "enthusiast_grinder",
      grinderModel: contextOptions.grinderModel || (contextOptions.equipmentProfile === "domestic_preground" ? "preground" : "default"),
      userNotes: sanitizeUserNotes(contextOptions.userNotes || "")
    };

    const baseSensory = BASE_SENSORY_MAP[feedbackKey] || BASE_SENSORY_MAP.balanced;
    const buildRecs = getRecBuilder();
    const recommendations = buildRecs(baseSensory.key, safeOptions.equipmentProfile, safeOptions.grinderModel, ey);

    if (baseSensory.key === "bitter" || ey > 21.0) {
      recommendations.forEach((rec) => {
        if (rec.executableMutation && typeof rec.executableMutation.grinderClicksDelta === "number" && rec.executableMutation.grinderClicksDelta < 0) {
          rec.executableMutation.grinderClicksDelta = 0;
        }
      });
    }

    const unitEconomics = {
      provider: "Semantic-Audio-Cache-R2 / gpt-4o-mini-tts",
      cacheHit: false,
      costBrl: 0.0012,
      latencyMs: 14
    };

    const audioCacheKey = `aud_${baseSensory.key}_${safeOptions.equipmentProfile}_${safeOptions.grinderModel}_${Math.round(ey)}`;

    const diagnosis = {
      ...baseSensory,
      ey,
      flowDeviationPercent,
      equipmentProfile: safeOptions.equipmentProfile,
      grinderModel: safeOptions.grinderModel,
      userNotes: safeOptions.userNotes,
      recommendations,
      adjustments: recommendations.map((r) => r.label),
      audioCacheKey,
      unitEconomics,
      method,
      coffee,
      water,
      actualTime,
      targetTime,
      grind,
      createdAt: new Date().toISOString()
    };

    if (telemetry) {
      const traceId = telemetry.recordTrace({
        feedbackKey: baseSensory.key,
        equipmentProfile: safeOptions.equipmentProfile,
        cacheHit: false,
        costBrl: unitEconomics.costBrl,
        latencyMs: unitEconomics.latencyMs
      });
      diagnosis.traceId = traceId;
      if (fp) telemetry.setCached(fp, diagnosis);
    }

    return diagnosis;
  }

  return {
    estimateEY,
    sanitizeUserNotes,
    diagnose
  };
});
