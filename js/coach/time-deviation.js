/**
 * Calc Coffee - Classificador de Desvio de Tempo da Extracao
 * Janela de tolerancia de bancada: ate 20s ok, 21-30s atencao, acima de 30s alerta.
 * Ordem de extracao: acidez -> docura -> amargor. O tempo e so uma pista: o aviso
 * nao prescreve ajuste; a recomendacao vem depois da avaliacao sensorial.
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.TimeDeviation = factory();
})(typeof self !== "undefined" ? self : this, function () {
  const TOLERANCE_SEC = 20;
  const ALERT_SEC = 30;

  function formatDelta(sec) {
    const abs = Math.abs(Math.round(sec));
    if (abs < 60) return `${abs}s`;
    const m = Math.floor(abs / 60);
    const s = abs % 60;
    return `${m}min${s ? ` ${s}s` : ""}`;
  }

  // Informativo: o tempo e uma pista, quem decide o ajuste e a prova na xicara
  function classify(actualTime, targetTime, options) {
    const actual = Number(actualTime) || 0;
    const target = Number(targetTime) || 0;
    const deltaSec = Math.round(actual - target);
    const abs = Math.abs(deltaSec);
    const delta = formatDelta(deltaSec);

    if (options && options.skipped) {
      return { level: "info", deltaSec, title: "Passos pulados",
        message: "Como alguns passos foram pulados, o tempo medido não representa a extração. Avalie só pela prova." };
    }
    if (target <= 0 || abs <= TOLERANCE_SEC) {
      return { level: "ok", deltaSec, title: "Tempo dentro do alvo", message: "Extração dentro da janela de ±20s do tempo alvo." };
    }
    const isOver = deltaSec > 0;
    const level = abs <= ALERT_SEC ? "attention" : "alert";
    const title = `Tempo ${delta} ${isOver ? "acima" : "abaixo"} do alvo`;
    const message = isOver
      ? "Prove antes de concluir. Se sentir amargor ou secura, o tempo longo é uma causa provável."
      : "Prove antes de concluir. Se sentir acidez cortante ou corpo ralo, o tempo curto é uma causa provável.";
    return { level, direction: isOver ? "over" : "under", deltaSec, title, message };
  }

  return { classify, TOLERANCE_SEC, ALERT_SEC };
});
