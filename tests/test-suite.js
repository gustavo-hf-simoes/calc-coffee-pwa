/**
 * Calc Coffee - Suíte Master de Testes Unitários e QA Rigoroso v2.5.0
 * Orquestra e executa todas as suítes modulares (< 200 linhas por arquivo)
 */

const methodsRatiosSuite = require("./test-methods-ratios.js");
const championsSuite = require("./test-champions.js");
const coachHistorySuite = require("./test-coach-history.js");
const timerSuite = require("./test-timer.js");
const storeAnalyticsSuite = require("./test-store-analytics.js");
const aiEvalsSuite = require("./test-ai-evals.js");
const mobileReleaseSuite = require("./test-mobile-release.js");

async function main() {
  console.log("\n=======================================================");
  console.log("SUÍTE DE TESTES UNITÁRIOS MASTER — CALC COFFEE v2.5.0");
  console.log("=======================================================");

  const suites = [
    methodsRatiosSuite,
    championsSuite,
    coachHistorySuite,
    timerSuite,
    storeAnalyticsSuite,
    aiEvalsSuite,
    mobileReleaseSuite
  ];

  let totalTests = 0;
  let passedTests = 0;
  let failedTests = 0;

  for (const suite of suites) {
    const res = await suite.run();
    totalTests += res.total;
    passedTests += res.passed;
    failedTests += res.failed;
  }

  console.log("\n-------------------------------------------------------");
  if (failedTests === 0) {
    console.log(`RESULTADO: ${passedTests} de ${totalTests} testes passaram com 100% de sucesso! (0 falhas)`);
    console.log("-------------------------------------------------------\n");
    process.exitCode = 0;
  } else {
    console.error(`RESULTADO: ${failedTests} de ${totalTests} testes falharam!`);
    console.log("-------------------------------------------------------\n");
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error("Erro fatal ao executar a suíte de testes:", err);
    process.exit(1);
  });
}

module.exports = { main };
