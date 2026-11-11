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

  let currentState = {
    mode: "custom", // 'custom' | 'champions'
    method: "MELITTA",
    profile: "classico",
    ratio: "1:15",
    water: 300,
    roast: "medium",
    grind: "medium",
    selectedChampion: "tetsu-4-6"
  };

  let onStartBrewCallback = null;

  function init(onStartBrew) {
    onStartBrewCallback = onStartBrew;
    bindPresetToggle();
    bindMethodCards();
    bindChampionCards();
    bindSelects();
    bindStartButton();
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
    document.querySelectorAll(".method-card").forEach(card => {
      card.addEventListener("click", () => {
        document.querySelectorAll(".method-card").forEach(c => c.classList.remove("active"));
        card.classList.add("active");
        currentState.method = card.dataset.method;
        const defaults = CoffeeEngine.getMethodDefaults(currentState.method);
        if (defaults) {
          currentState.water = defaults.water;
          currentState.ratio = defaults.ratio;
          const elWater = document.getElementById("input-water");
          const elRatio = document.getElementById("select-ratio");
          if (elWater) elWater.value = defaults.water;
          if (elRatio) elRatio.value = defaults.ratio;
        }
        updateRecipe();
      });
    });
  }

  function bindChampionCards() {
    document.querySelectorAll(".champion-card-item").forEach(card => {
      card.addEventListener("click", () => {
        document.querySelectorAll(".champion-card-item").forEach(c => c.classList.remove("active"));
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

    if (elRatio) {
      elRatio.addEventListener("change", (e) => {
        currentState.ratio = e.target.value;
        updateRecipe();
      });
    }

    if (elProfile) {
      elProfile.addEventListener("change", (e) => {
        currentState.profile = e.target.value;
        // Preset automático inverso: Perfil -> Torra
        if (currentState.profile === "exotico" && elRoast) elRoast.value = "light";
        else if (currentState.profile === "gourmet" && elRoast) elRoast.value = "dark";
        updateRecipe();
      });
    }

    // Preset de Torra Solicitado pelo Eduardo no Áudio 4
    if (elRoast) {
      elRoast.addEventListener("change", (e) => {
        currentState.roast = e.target.value;
        if (currentState.roast === "light" && elProfile) {
          elProfile.value = "exotico";
          currentState.profile = "exotico";
        } else if (currentState.roast === "dark" && elProfile) {
          elProfile.value = "gourmet";
          currentState.profile = "gourmet";
        } else if (currentState.roast === "medium" && elProfile) {
          elProfile.value = "classico";
          currentState.profile = "classico";
        }
        updateRecipe();
      });
    }

    if (elWater) {
      elWater.addEventListener("input", (e) => {
        currentState.water = Number(e.target.value) || 300;
        updateRecipe();
      });
    }
  }

  function bindStartButton() {
    const btn = document.getElementById("btn-start-bench");
    if (btn) {
      btn.addEventListener("click", () => {
        if (typeof onStartBrewCallback === "function") {
          onStartBrewCallback(getCalculatedRecipe());
        }
      });
    }
  }

  function getCalculatedRecipe() {
    if (currentState.mode === "champions") {
      return CoffeeEngine.calculateRecipe({ championId: currentState.selectedChampion });
    }
    return CoffeeEngine.calculateRecipe(currentState);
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
    if (elWater) elWater.innerText = recipe.water; // Adicionado conforme o Item 8.1
    if (elTemp) elTemp.innerText = `${recipe.temperature}°C`;
    if (elTime) {
      const min = Math.floor(recipe.totalTime / 60);
      const sec = recipe.totalTime % 60;
      elTime.innerText = `${min}:${sec < 10 ? "0" : ""}${sec}`;
    }
  }

  return { init, getCalculatedRecipe };
});
