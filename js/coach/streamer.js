/**
 * Calc Coffee - Efeito de Text Streaming (IA Respondendo ao Vivo)
 * Renderiza textos e diagnósticos de forma fluida simulando inferência em tempo real
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CoachStreamer = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {

  let currentTimeout = null;

  function streamText(targetElement, text, onComplete, speed = 16) {
    if (!targetElement) return;
    if (currentTimeout) clearTimeout(currentTimeout);

    targetElement.innerHTML = "";
    targetElement.classList.add("streaming-active");
    
    let index = 0;
    const len = text.length;

    function nextChar() {
      if (index < len) {
        // Suporte a tags HTML rápidas
        if (text[index] === "<") {
          const closeIndex = text.indexOf(">", index);
          if (closeIndex !== -1) {
            targetElement.innerHTML += text.substring(index, closeIndex + 1);
            index = closeIndex + 1;
          } else {
            targetElement.innerHTML += text[index++];
          }
        } else {
          targetElement.innerHTML += text[index++];
        }
        currentTimeout = setTimeout(nextChar, speed);
      } else {
        targetElement.classList.remove("streaming-active");
        if (typeof onComplete === "function") onComplete();
      }
    }

    nextChar();
  }

  function stopStreaming() {
    if (currentTimeout) {
      clearTimeout(currentTimeout);
      currentTimeout = null;
    }
  }

  return {
    streamText,
    stopStreaming
  };
});
