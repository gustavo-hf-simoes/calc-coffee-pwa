/**
 * Calc Coffee - Subsistema de Áudio (Web Audio API & Áudio Neural MP3 com Fallback Web Speech)
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./speech.js"));
  } else {
    root.TimerAudio = factory(root.TimerSpeech);
  }
})(typeof self !== "undefined" ? self : this, function (SpeechModule) {

  let audioCtx = null;
  let audioMode = "voice-chime"; // 'voice-chime', 'chime-only', 'silent'
  let currentAudio = null;
  let pendingTimers = [];
  let activeOscillators = [];

  function schedule(fn, delayMs) {
    const id = setTimeout(() => {
      pendingTimers = pendingTimers.filter((t) => t !== id);
      fn();
    }, delayMs);
    pendingTimers.push(id);
    return id;
  }

  const FALLBACK_PHRASES = {
    "bloom.mp3": "Inicie a pré-infusão umedecendo todo o pó de café.",
    "pour_1.mp3": "Primeiro despejo. Mantenha círculos lentos e constantes.",
    "pour_2.mp3": "Segundo despejo. Controle o fluxo contínuo de água.",
    "pour_3.mp3": "Terceiro despejo. Mantenha o leito de café nivelado.",
    "pour_4.mp3": "Quarto despejo. Mantenha a taxa de fluxo constante.",
    "pour_5.mp3": "Quinto despejo. Despejo final de água.",
    "last_pour.mp3": "Último despejo. Deixe o café drenar completamente.",
    "finish.mp3": "Extração concluída com sucesso. Bom café!"
  };

  function initAudio() {
    if (typeof window === "undefined") return;
    try {
      if (!audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) audioCtx = new AudioContext();
      }
      if (audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume();
      }
    } catch (e) {
      console.warn("Web Audio API indisponível:", e);
    }
  }

  function unlockAudio() {
    if (typeof window === "undefined") return;
    initAudio();
    if (!window._audioUnlocked && typeof Audio !== "undefined") {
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
    if (audioMode === "silent" || typeof window === "undefined") return;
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
      activeOscillators.push(osc);
      osc.onended = () => { activeOscillators = activeOscillators.filter((o) => o !== osc); };
    } catch (e) {}
  }

  function playStepAlert() {
    playAcousticChime(523.25, 0.6); // C5
    schedule(() => playAcousticChime(659.25, 0.8), 120); // E5
  }

  function fallbackSpeech(filename, customText) {
    const speech = SpeechModule || (typeof window !== "undefined" ? window.TimerSpeech : null);
    if (!speech || typeof speech.speak !== "function") return;
    const text = customText || FALLBACK_PHRASES[filename] || "Próximo despejo de água.";
    speech.speak(text);
  }

  function playHumanVoice(filename, fallbackText) {
    if (audioMode !== "voice-chime") return;
    stopVoice();

    if (typeof window === "undefined" || typeof Audio === "undefined") {
      fallbackSpeech(filename, fallbackText);
      return;
    }

    try {
      const audio = new Audio(`audio/${filename}`);
      audio.preload = "auto";
      currentAudio = audio;

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Clipe interrompido por um passo mais novo: nao fala a frase antiga
          if (currentAudio !== audio) return;
          fallbackSpeech(filename, fallbackText);
        });
      }
    } catch (e) {
      fallbackSpeech(filename, fallbackText);
    }
  }

  function playVoiceDemo() {
    unlockAudio();
    playStepAlert();
    setTimeout(() => {
      const speech = SpeechModule || (typeof window !== "undefined" ? window.TimerSpeech : null);
      if (speech && typeof speech.speak === "function") {
        speech.speak("Calc Coffee ativado. Despeje água em fluxo suave e contínuo.");
      } else {
        playHumanVoice("pour_1.mp3", "Calc Coffee ativado. Despeje água em fluxo suave e contínuo.");
      }
    }, 350);
  }

  function stopVoice() {
    if (currentAudio) {
      try {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      } catch (e) {}
      currentAudio = null;
    }
    const speech = SpeechModule || (typeof window !== "undefined" ? window.TimerSpeech : null);
    if (speech && typeof speech.stop === "function") {
      speech.stop();
    }
  }

  function stopAudio() {
    pendingTimers.forEach((id) => clearTimeout(id));
    pendingTimers = [];
    activeOscillators.forEach((osc) => { try { osc.stop(); } catch (e) {} });
    activeOscillators = [];
    stopVoice();
  }

  return {
    initAudio,
    unlockAudio,
    playStepAlert,
    playHumanVoice,
    playVoiceDemo,
    schedule,
    setAudioMode: (mode) => { audioMode = mode; },
    getAudioMode: () => audioMode,
    stopAudio
  };
});
