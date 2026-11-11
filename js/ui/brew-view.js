/**
 * Calc Coffee - Controlador de Interface: Tela de Preparo & Presets
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.BrewView = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {

  const METHOD_PHYSICS = {
    MELITTA: { title: "Melitta:", desc: "Filtro trapezoidal com fluxo equilibrado e extração uniforme." },
    V60: { title: "Hario V60:", desc: "Filtro cônico com ranhuras espirais a 60° para acidez brilhante e clareza." },
    KOAR: { title: "Koar:", desc: "Filtro cônico com 16 sulcos em relevo para fluxo veloz e corpo aveludado." },
    KALITA: { title: "Kalita Wave:", desc: "Base plana com 3 furos e filtro ondulado para extração homogênea e doçura." },
    CHEMEX: { title: "Chemex:", desc: "Filtro de papel grosso de alta retenção para xícara cristalina." }
  };

  let currentState = {
    mode: "custom", method: "MELITTA", profile: "classico",
    ratio: "1:15", water: 300, roast: "medium", grind: "medium", selectedChampion: "tetsu-4-6"
  };
  let onStartBrewCallback = null;

  function init(onStartBrew) {
    onStartBrewCallback = onStartBrew;
    bindPresetToggle();
    bindMethodCards();
    bindChampionCards();
    bindSelects();
    bindVolumeSteppers();
    bindStartButton();
    updatePhysicsBanner(currentState.method);
    updateRecipe();
  }

  function bindPresetToggle() {
    const btnCustom = document.getElementById("tab-mode-custom");
    const btnChamps = document.getElementById("tab-mode-champions");
    const secCustom = document.getElementById("section-custom-params");
    const secChamps = document.getElementById("section-champions-params");
    if (!btnCustom || !btnChamps) return;

    btnCustom.addEventListener("click", () => {
      currentState.mode = "custom";
      btnCustom.classList.add("active");
      btnChamps.classList.remove("active");
      secCustom.style.display = "block";
      secChamps.style.display = "none";
      updateRecipe();
    });

    btnChamps.addEventListener("click", () => {
      currentState.mode = "champions";
      btnChamps.classList.add("active");
      btnCustom.classList.remove("active");
      secCustom.style.display = "none";
      secChamps.style.display = "block";
      updateRecipe();
    });
  }

  function bindMethodCards() {
    document.querySelectorAll(".method-card").forEach((card) => {
      card.addEventListener("click", () => {
        document.querySelectorAll(".method-card").forEach((c) => c.classList.remove("active"));
        card.classList.add("active");
        currentState.method = card.dataset.method;
        const defaults = CoffeeEngine.getMethodDefaults(currentState.method);
        if (defaults) {
          currentState.water = defaults.water;
          currentState.ratio = defaults.ratio;
          const elW = document.getElementById("input-water");
          const elR = document.getElementById("select-ratio");
          if (elW) elW.value = defaults.water;
          if (elR) elR.value = defaults.ratio;
        }
        updatePhysicsBanner(currentState.method);
        updateRecipe();
      });
    });
  }

  function updatePhysicsBanner(methodKey) {
    const b = METHOD_PHYSICS[methodKey] || METHOD_PHYSICS.MELITTA;
    const elT = document.getElementById("method-physics-title");
    const elD = document.getElementById("method-physics-desc");
    if (elT) elT.innerText = b.title;
    if (elD) elD.innerText = b.desc;
  }

  function bindVolumeSteppers() {
    document.querySelectorAll(".volume-steppers .stepper-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-water");
        currentState.water = val === "+50" ? (currentState.water || 300) + 50 : Number(val) || 300;
        const elW = document.getElementById("input-water");
        if (elW) elW.value = currentState.water;
        updateRecipe();
      });
    });
  }

  function bindChampionCards() {
    document.querySelectorAll(".champion-card-item").forEach((card) => {
      card.addEventListener("click", () => {
        document.querySelectorAll(".champion-card-item").forEach((c) => c.classList.remove("active"));
        card.classList.add("active");
        currentState.selectedChampion = card.dataset.champId;
        updateRecipe();
      });
    });
  }

  function bindSelects() {
    const elRatio = document.getElementById("select-ratio");
    const elProfile = document.getElementById("select-profile");
    const elRoast = document.getElementById("select-roast");
    const elWater = document.getElementById("input-water");

    if (elRatio) elRatio.addEventListener("change", (e) => { currentState.ratio = e.target.value; updateRecipe(); });
    if (elWater) elWater.addEventListener("input", (e) => { currentState.water = Number(e.target.value) || 300; updateRecipe(); });

    if (elProfile) {
      elProfile.addEventListener("change", (e) => {
        currentState.profile = e.target.value;
        currentState.roast = (typeof CoffeeRatios !== "undefined" && CoffeeRatios.getRoastForProfile)
          ? CoffeeRatios.getRoastForProfile(currentState.profile)
          : ((typeof CoffeeEngine !== "undefined" && CoffeeEngine.CONFIG && CoffeeEngine.CONFIG.getRoastForProfile)
            ? CoffeeEngine.CONFIG.getRoastForProfile(currentState.profile)
            : (currentState.profile === "exotico" ? "light" : (currentState.profile === "gourmet" ? "dark" : "medium")));
        if (elRoast) elRoast.value = currentState.roast;
        updateRecipe();
      });
    }

    if (elRoast) {
      elRoast.addEventListener("change", (e) => {
        currentState.roast = e.target.value;
        currentState.profile = (typeof CoffeeRatios !== "undefined" && CoffeeRatios.getProfileForRoast)
          ? CoffeeRatios.getProfileForRoast(currentState.roast)
          : (currentState.roast === "light" ? "exotico" : (currentState.roast === "dark" ? "gourmet" : "classico"));
        if (elProfile) elProfile.value = currentState.profile;
        updateRecipe();
      });
    }
  }

  function bindStartButton() {
    const btn = document.getElementById("btn-start-bench");
    if (btn) {
      btn.addEventListener("click", () => {
        if (typeof onStartBrewCallback === "function") onStartBrewCallback(getCalculatedRecipe());
      });
    }
  }

  function getCalculatedRecipe() {
    return currentState.mode === "champions"
      ? CoffeeEngine.calculateRecipe({ championId: currentState.selectedChampion })
      : CoffeeEngine.calculateRecipe(currentState);
  }

  function updateRecipe() {
    const recipe = getCalculatedRecipe();
    const elMethod = document.getElementById("sum-method-name");
    const elCoffee = document.getElementById("sum-coffee");
    const elWater = document.getElementById("sum-water");
    const elTemp = document.getElementById("sum-temp");
    const elTime = document.getElementById("sum-time");

    if (elMethod) elMethod.innerText = recipe.isChampion ? `${recipe.profileName} (${recipe.methodName})` : recipe.methodName;
    if (elCoffee) elCoffee.innerText = recipe.coffee.toFixed(1);
    if (elWater) elWater.innerText = recipe.water;
    if (elTemp) elTemp.innerText = `${recipe.temperature}°C`;
    if (elTime) {
      const min = Math.floor(recipe.totalTime / 60);
      const sec = recipe.totalTime % 60;
      elTime.innerText = `${min}:${sec < 10 ? "0" : ""}${sec}`;
    }
  }

  return { init, getCalculatedRecipe };
});
