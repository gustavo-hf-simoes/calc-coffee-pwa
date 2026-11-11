/**
 * Calc Coffee - Lógica de Diagnóstico Sensorial e Rendimento de Extração (EY)
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CoachDiagnostic = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {

  function estimateEY(coffeeGrams, actualWaterMl, brewTimeSeconds, targetTimeSeconds) {
    const timeRatio = brewTimeSeconds / Math.max(60, targetTimeSeconds);
    let baseEY = 19.5;
    if (timeRatio > 1.15) baseEY += (timeRatio - 1.0) * 4.5;
    else if (timeRatio < 0.85) baseEY -= (1.0 - timeRatio) * 4.0;
    return Number(Math.min(26.0, Math.max(14.0, baseEY)).toFixed(1));
  }

  function diagnose(brewData, feedbackKey) {
    const { coffee, water, actualTime, targetTime, method, grind } = brewData;
    const ey = estimateEY(coffee, water, actualTime, targetTime);
    let diagnosis = {};

    if (feedbackKey === "bitter") {
      diagnosis = {
        key: "bitter",
        title: "Sobre-Extração Detectada (Excesso de Amargor)",
        ey,
        eyStatus: "Elevado (Acima de 21%)",
        severity: "warning",
        cause: "A água permaneceu tempo excessivo em contato com o café, dissolvendo taninos e compostos pesados.",
        adjustments: [
          "Engrosse a moagem em 1 a 2 cliques no seu moedor.",
          "Reduza a temperatura da água em 2°C.",
          "Acelere a velocidade dos despejos circulares."
        ],
        tip: "Mós cônicas de aço inox evitam a poeira fina causadora de amargor."
      };
    } else if (feedbackKey === "sour") {
      diagnosis = {
        key: "sour",
        title: "Sub-Extração Detectada (Acidez Cortante / Azedo)",
        ey,
        eyStatus: "Baixo (Abaixo de 18%)",
        severity: "warning",
        cause: "O fluxo de água passou rápido demais sem extrair os açúcares naturais e compostos doces.",
        adjustments: [
          "Afine a moagem em 1 a 2 cliques no seu moedor.",
          "Eleve a temperatura da água em 2°C a 3°C.",
          "Estenda o tempo de pré-infusão (bloom) em 10 segundos."
        ],
        tip: "Chaleira pescoço de ganso permite um fio constante de 4 a 6 ml/s."
      };
    } else if (feedbackKey === "weak") {
      diagnosis = {
        key: "weak",
        title: "Xícara Rala ou Desequilibrada (Sub-dosagem)",
        ey,
        eyStatus: "Desbalanceado",
        severity: "info",
        cause: "Proporção de água muito elevada ou ocorrência de canalização (água abriu fendas na cama de pó).",
        adjustments: [
          "Aumente a dose de café em 1g a 2g para o mesmo volume de água.",
          "Despeje em círculos suaves para assentar a cama de pó uniforme.",
          "Verifique se o leito de café ficou plano ao final."
        ],
        tip: "Balança de precisão garante a taxa de fluxo constante."
      };
    } else {
      // Golden Cup
      diagnosis = {
        key: "balanced",
        title: "Xícara de Ouro SCA (Equilíbrio Perfeito)",
        ey,
        eyStatus: "Ideal (19% a 21%)",
        severity: "success",
        cause: "Parabéns! Sua proporção, moagem e tempo de contato alcançaram a faixa áurea de extração.",
        adjustments: [
          "Salve esta receita no seu histórico para repetir a dose.",
          "Mantenha exatamente a mesma regulagem de cliques no seu moedor.",
          "Aproveite as notas aromáticas e a doçura natural do grão."
        ],
        tip: "Guarde os grãos em pote a vácuo para manter o frescor por 30 dias."
      };
    }

    return {
      ...diagnosis,
      method,
      coffee,
      water,
      actualTime,
      targetTime,
      createdAt: new Date().toISOString()
    };
  }

  return {
    estimateEY,
    diagnose
  };
});
