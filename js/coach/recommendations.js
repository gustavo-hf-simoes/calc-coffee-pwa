/**
 * Calc Coffee - Motor Declarativo de Regras Causais e Recomendações
 * Baseado na Lei de Darcy, SCA Coffee Control Chart & Gagné (2020) (< 200 linhas)
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CoachRecommendations = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  function makeRec(id, label, isRecommended, description, mut) {
    return {
      id, label, isRecommended, description,
      executableMutation: {
        id, label, isRecommended, description,
        deltaCoffeeGrams: mut.deltaCoffeeGrams || 0,
        deltaWaterMl: mut.deltaWaterMl || 0,
        targetTempC: mut.targetTempC || 93,
        postBoilRestSeconds: typeof mut.postBoilRestSeconds === "number" ? mut.postBoilRestSeconds : 0,
        grinderClicksDelta: mut.grinderClicksDelta !== undefined ? mut.grinderClicksDelta : null,
        applySummary: mut.applySummary || ""
      }
    };
  }

  function getBitterDomestic() {
    return [
      makeRec("rec_stove_rest", "(Recomendado) Descanse a água no fogão (60s-90s) e abrevie o gotejamento", true,
        "Aguarde de 60s a 90s após fervura (~90°C) para cortar taninos e retire o coador antes do gotejamento amargo final.",
        { targetTempC: 90, postBoilRestSeconds: 75, grinderClicksDelta: null, applySummary: "Água a 90°C (75s descanso pós-fervura) + corte antecipado" }),
      makeRec("rec_ratio_dilute", "Ajuste a proporção para 1:16 com água branda", false,
        "Aumente ligeiramente a água sem estender o tempo para diluir a concentração de compostos pesados.",
        { deltaWaterMl: 20, targetTempC: 91, postBoilRestSeconds: 60, grinderClicksDelta: null, applySummary: "+20ml de água para diluição equilibrada" }),
      makeRec("rec_gear_grinder", "Dica de Evolução: Moedor cônico para moagem mais grossa", false,
        "Pós de mercado finos saturam o Melitta. Um moedor manual Timemore C3 permitirá abrir a moagem livremente.",
        { targetTempC: 92, grinderClicksDelta: 2, applySummary: "Moedor com mós de aço para controle de granulometria" })
    ];
  }

  function getBitterEnthusiast(grinder) {
    let label = "(Recomendado) Engrosse a moagem em 1 a 2 cliques no seu moedor";
    let clicks = 2;
    let desc = "Aumente a granulometria para elevar a permeabilidade hidráulica (Lei de Darcy) e reduzir tempo de contato.";
    if (grinder === "kingrinder_k6") {
      clicks = 6;
      label = "(Recomendado) Engrosse a moagem em +6 a +8 cliques (Kingrinder K6)";
      desc = "Abra de 6 a 8 cliques no anel externo do Kingrinder K6 (16µm/clique) para reduzir contato e cortar taninos.";
    } else if (grinder === "timemore_c3") {
      label = "(Recomendado) Engrosse a moagem em +2 cliques (Timemore C3)";
      desc = "Abra 2 cliques no Timemore C3 (ex: de 13 para 15) para acelerar a drenagem sem poeira fina.";
    } else if (grinder === "comandante_c40") {
      label = "(Recomendado) Engrosse a moagem em +2 a +3 cliques (Comandante C40)";
      desc = "Abra de 2 a 3 cliques no dial do Comandante C40 (~30µm/clique) para diminuir área superficial.";
    }

    return [
      makeRec("rec_grind_coarse", label, true, desc,
        { targetTempC: 91, postBoilRestSeconds: 60, grinderClicksDelta: clicks, applySummary: (grinder === "kingrinder_k6" ? "Kingrinder K6: +6 cliques | Temp: 91°C" : `Moagem +${clicks} cliques | Temp: 91°C`) }),
      makeRec("rec_temp_down", "Reduza a temperatura da água em 2°C", false,
        "Água a 91°C diminui a solvência térmica de taninos e compostos pesados adstringentes.",
        { targetTempC: 91, postBoilRestSeconds: 60, grinderClicksDelta: null, applySummary: "Reduzir temperatura da água para 91°C" }),
      makeRec("rec_flow_fast", "Acelere a velocidade dos despejos circulares", false,
        "Mantenha fluxo ágil de 5 a 6 ml/s para abreviar a infusão total antes do amargor.",
        { targetTempC: 92, grinderClicksDelta: null, applySummary: "Despejos mais ágeis para reduzir tempo total" })
    ];
  }

  function getSourDomestic() {
    return [
      makeRec("rec_stove_hot", "(Recomendado) Use água fervendo do fogão (96°C) e estenda o bloom", true,
        "Despeje a água logo após a fervura e deixe a pré-infusão por 45s para acelerar a extração de compostos doces.",
        { targetTempC: 96, postBoilRestSeconds: 10, grinderClicksDelta: null, applySummary: "Água a 96°C + bloom estendido para 45s" }),
      makeRec("rec_slow_pour", "Aumente o tempo de contato com despejos circulares lentos", false,
        "Despeje em fio contínuo para evitar que a água passe rápido sem extrair a doçura.",
        { targetTempC: 95, postBoilRestSeconds: 15, grinderClicksDelta: null, applySummary: "Despejos lentos para estender extração" }),
      makeRec("rec_gear_grinder_sour", "Dica de Evolução: Moedor manual para calibrar granulometria fina", false,
        "Um moedor manual permitirá afinar o grão com precisão para extrair mais açúcares naturais.",
        { targetTempC: 94, grinderClicksDelta: -2, applySummary: "Moedor com mós de aço para micro-ajustes" })
    ];
  }

  function getSourEnthusiast(grinder) {
    let label = "(Recomendado) Afine a moagem em 1 a 2 cliques no seu moedor";
    let clicks = -2;
    let desc = "Feche 1 a 2 cliques no moedor para diminuir a taxa de escoamento e extrair açúcares e acidez doce.";
    if (grinder === "kingrinder_k6") {
      clicks = -6;
      label = "(Recomendado) Afine a moagem em -6 a -8 cliques (Kingrinder K6)";
      desc = "Feche de 6 a 8 cliques no anel externo do Kingrinder K6 para estender a infusão e cortar acidez azeda.";
    } else if (grinder === "timemore_c3") {
      label = "(Recomendado) Afine a moagem em -2 cliques (Timemore C3)";
      desc = "Feche 2 cliques no Timemore C3 (ex: de 15 para 13) para elevar a superfície de contato.";
    }

    return [
      makeRec("rec_grind_fine", label, true, desc,
        { targetTempC: 95, postBoilRestSeconds: 15, grinderClicksDelta: clicks, applySummary: `Moagem ${clicks} cliques | Temp: 95°C` }),
      makeRec("rec_temp_up", "Eleve a temperatura da água em 2°C a 3°C", false,
        "Mais energia térmica extrai os açúcares e compostos aromáticos mais complexos.",
        { targetTempC: 95, postBoilRestSeconds: 15, grinderClicksDelta: null, applySummary: "Elevar temperatura em +2°C a +3°C" }),
      makeRec("rec_bloom_extend", "Estenda o tempo de pré-infusão (bloom) em 10 segundos", false,
        "Favorece desgaseificação completa do CO2, liberando o poro do pó para a extração doçura.",
        { targetTempC: 94, grinderClicksDelta: null, applySummary: "Estender bloom em +10s" })
    ];
  }

  function getWeak() {
    return [
      makeRec("rec_dose_up", "(Recomendado) Aumente a dose de café em 1g a 2g para o mesmo volume de água", true,
        "Eleve a concentração de pó para alcançar TDS ideal e corpo aveludado na xícara.",
        { deltaCoffeeGrams: 1.5, targetTempC: 93, postBoilRestSeconds: 30, grinderClicksDelta: null, applySummary: "+1.5g de pó para elevar TDS e corpo" }),
      makeRec("rec_pour_even", "Despeje em círculos suaves para assentar a cama de pó uniforme", false,
        "Despejos concêntricos evitam canalização e garantem passagem uniforme de água.",
        { targetTempC: 93, postBoilRestSeconds: 30, grinderClicksDelta: null, applySummary: "Despejo circular suave anti-canalização" }),
      makeRec("rec_flat_bed", "Verifique se o leito de café ficou plano ao final", false,
        "Cama cônica ou fendas laterais indicam turbulência excessiva e extração desbalanceada.",
        { targetTempC: 93, grinderClicksDelta: null, applySummary: "Conferir leito plano pós-extração" })
    ];
  }

  function getBalanced() {
    return [
      makeRec("rec_save_brew", "(Recomendado) Salve esta receita no seu histórico para repetir a dose", true,
        "Parabéns! Registre as proporções desta extração de ouro para repetir com fidelidade.",
        { targetTempC: 93, postBoilRestSeconds: 30, grinderClicksDelta: 0, applySummary: "Receita de Ouro SCA salva no diário" }),
      makeRec("rec_keep_grind", "Mantenha exatamente a mesma regulagem de cliques no seu moedor", false,
        "A granulometria atual e o tempo de contato alcançaram a faixa áurea de extração.",
        { targetTempC: 93, postBoilRestSeconds: 30, grinderClicksDelta: 0, applySummary: "Manter cliques atuais do moedor" }),
      makeRec("rec_enjoy_fresh", "Aproveite as notas aromáticas e a doçura natural do grão", false,
        "Guarde os grãos em pote a vácuo para manter os óleos essenciais intactos por 30 dias.",
        { targetTempC: 93, grinderClicksDelta: 0, applySummary: "Degustação sensorial áurea" })
    ];
  }

  function buildRecommendations(feedbackKey, profile, grinder) {
    const isDom = profile === "domestic_preground";
    if (feedbackKey === "bitter") return isDom ? getBitterDomestic() : getBitterEnthusiast(grinder);
    if (feedbackKey === "sour") return isDom ? getSourDomestic() : getSourEnthusiast(grinder);
    if (feedbackKey === "weak") return getWeak();
    return getBalanced();
  }

  return { buildRecommendations, makeRec };
});
