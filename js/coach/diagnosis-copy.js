/**
 * Calc Coffee - Texto Curto do Diagnostico Sensorial (DiagnosisCopy)
 * Uma frase de causa, uma sugestao principal e no maximo uma alternativa.
 * Linguagem de bancada: o barista decide pela prova, o app so aponta o proximo passo.
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.DiagnosisCopy = factory();
})(typeof self !== "undefined" ? self : this, function () {
  const COPY = {
    bitter: {
      title: "Amargo ou seco: passou do ponto",
      cause: "A água extraiu demais e puxou o amargor.",
      grinder: { main: "Moa um pouco mais grosso (1 a 2 cliques).", alt: "Ou use a água 2°C mais fria." },
      preground: { main: "Espere 1 minuto depois de ferver a água (cerca de 90°C).", alt: "Ou use um pouco mais de água (proporção 1:16)." }
    },
    sour: {
      title: "Ácido ou azedo: faltou extrair",
      cause: "A água passou rápido e não puxou a doçura.",
      grinder: { main: "Moa um pouco mais fino (1 a 2 cliques).", alt: "Ou use a água 2°C mais quente." },
      preground: { main: "Use a água logo depois de ferver.", alt: "Ou despeje mais devagar, em fio contínuo." }
    },
    weak: {
      title: "Fraco ou ralo: pouco café para a água",
      cause: "A bebida ficou diluída.",
      grinder: { main: "Use 1 a 2 g a mais de café com a mesma água.", alt: "Ou despeje em círculos suaves, molhando todo o pó por igual." },
      preground: { main: "Use 1 a 2 g a mais de café com a mesma água.", alt: "Ou despeje em círculos suaves, molhando todo o pó por igual." }
    },
    balanced: {
      title: "Xícara de ouro",
      cause: "Acidez, doçura e corpo em equilíbrio.",
      grinder: { main: "Repita esta receita. Use a anotação para lembrar do que gostou.", alt: "" },
      preground: { main: "Repita esta receita. Use a anotação para lembrar do que gostou.", alt: "" }
    }
  };

  function getCopy(feedbackKey, equipmentProfile) {
    const entry = COPY[feedbackKey] || COPY.balanced;
    const tips = equipmentProfile === "domestic_preground" ? entry.preground : entry.grinder;
    return { title: entry.title, cause: entry.cause, main: tips.main, alt: tips.alt };
  }

  // Fala curta: titulo + sugestao principal (sem a alternativa, para nao cansar)
  function getSpeech(feedbackKey, equipmentProfile) {
    const c = getCopy(feedbackKey, equipmentProfile);
    return `${c.title}. ${c.main}`;
  }

  return { getCopy, getSpeech };
});
