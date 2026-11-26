/**
 * Calc Coffee - Síntese de Voz de Bancada (Web Speech API)
 * Tom calmo de barista para instruções hands-free (pt-BR)
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.TimerSpeech = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {

  function isSupported() {
    return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  }

  function getBestVoice() {
    if (!isSupported()) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    // Prioriza vozes em português brasileiro naturais/neurais
    return (
      voices.find((v) => v.lang === "pt-BR" && (v.name.includes("Natural") || v.name.includes("Google") || v.name.includes("Luciana"))) ||
      voices.find((v) => v.lang === "pt-BR") ||
      voices.find((v) => v.lang.startsWith("pt")) ||
      null
    );
  }

  function speak(text) {
    if (!isSupported() || !text) return false;

    try {
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "pt-BR";
      utterance.rate = 0.90; // Tom cadenciado e calmo
      utterance.pitch = 0.96; // Levemente aveludado

      const voice = getBestVoice();
      if (voice) utterance.voice = voice;

      window.speechSynthesis.speak(utterance);
      return true;
    } catch (err) {
      console.warn("Falha na síntese de voz:", err);
      return false;
    }
  }

  function stop() {
    if (isSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
  }

  return {
    isSupported,
    speak,
    stop
  };
});
