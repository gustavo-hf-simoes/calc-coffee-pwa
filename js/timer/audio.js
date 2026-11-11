/**
 * Calc Coffee - Subsistema de Áudio (Web Audio API & Áudio Neural MP3)
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.TimerAudio = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {

  let audioCtx = null;
  let audioMode = "voice-chime"; // 'voice-chime', 'chime-only', 'silent'
  let currentAudio = null;

  function initAudio() {
    try {
      if (!audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContext();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
    } catch (e) {
      console.warn("Web Audio API indisponível:", e);
    }
  }

  function unlockAudio() {
    initAudio();
    if (typeof window !== "undefined" && !window._audioUnlocked) {
      try {
        const dummy = new Audio();
        dummy.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAA==";
        dummy.play().then(() => {
          window._audioUnlocked = true;
        }).catch(() => {});
      } catch (e) {}
    }
  }

  function playAcousticChime(freq = 523.25, duration = 0.8) {
    if (audioMode === "silent") return;
    try {
      initAudio();
      if (!audioCtx) return;
      const t = audioCtx.currentTime;

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.22, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + duration);
    } catch (e) {}
  }

  function playStepAlert() {
    playAcousticChime(523.25, 0.6); // C5
    setTimeout(() => playAcousticChime(659.25, 0.8), 120); // E5
  }

  function playHumanVoice(filename) {
    if (audioMode !== "voice-chime") return;
    if (currentAudio) {
      try {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      } catch (e) {}
      currentAudio = null;
    }
    try {
      const audio = new Audio(`audio/${filename}`);
      audio.preload = "auto";
      currentAudio = audio;
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {});
      }
    } catch (e) {}
  }

  return {
    initAudio,
    unlockAudio,
    playStepAlert,
    playHumanVoice,
    setAudioMode: (mode) => { audioMode = mode; },
    getAudioMode: () => audioMode,
    stopAudio: () => {
      if (currentAudio) {
        try { currentAudio.pause(); } catch (e) {}
        currentAudio = null;
      }
    }
  };
});
