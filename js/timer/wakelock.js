/**
 * Calc Coffee - Screen Wake Lock Controller
 * Impede que a tela do celular apague durante a extração na bancada
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.TimerWakeLock = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {

  let wakeLock = null;

  async function requestWakeLock() {
    try {
      if (typeof navigator !== "undefined" && "wakeLock" in navigator && !wakeLock) {
        wakeLock = await navigator.wakeLock.request("screen");
        wakeLock.addEventListener("release", () => {
          wakeLock = null;
          updateStatus(false);
        });
        updateStatus(true);
      }
    } catch (e) {
      updateStatus(false);
    }
  }

  function releaseWakeLock() {
    if (wakeLock) {
      wakeLock.release().catch(() => {});
      wakeLock = null;
      updateStatus(false);
    }
  }

  function updateStatus(active) {
    if (typeof document === "undefined") return;
    const pill = document.getElementById("wakelock-pill");
    if (pill) {
      pill.style.opacity = active ? "1" : "0.5";
    }
  }

  return {
    requestWakeLock,
    releaseWakeLock
  };
});
