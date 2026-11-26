/**
 * Calc Coffee - Controles de Entrada da Avaliacao Sensorial (CoachInputs)
 * Moedor do usuario (persistido), anotacao com ditado por voz e chave de leitura em voz alta.
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CoachInputs = factory();
})(typeof self !== "undefined" ? self : this, function () {
  const GRINDER_KEY = "calc_coffee_grinder_profile";
  const TTS_KEY = "calc_coffee_coach_tts";
  const MAX_NOTE = 120;

  function el(id) { return document.getElementById(id); }
  function load(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function store(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* modo privado: so nao persiste */ } }

  function init(onNoteChange) {
    const sel = el("coach-profile-select");
    if (sel) {
      const saved = load(GRINDER_KEY);
      if (saved && Array.from(sel.options).some((o) => o.value === saved)) sel.value = saved;
      sel.addEventListener("change", () => store(GRINDER_KEY, sel.value));
    }
    const tts = el("coach-tts-toggle");
    if (tts) {
      tts.checked = load(TTS_KEY) === "on"; // voz sintetizada e opcional: desligada por padrao
      tts.addEventListener("change", () => {
        store(TTS_KEY, tts.checked ? "on" : "off");
        if (!tts.checked && window.speechSynthesis) window.speechSynthesis.cancel();
      });
    }
    const notes = el("coach-notes-input");
    if (notes && onNoteChange) notes.addEventListener("change", () => onNoteChange(getNotes()));
    bindDictation(notes, onNoteChange);
  }

  // Ditado: acrescenta a fala ao texto da anotacao (nao substitui o que ja foi escrito)
  function bindDictation(notes, onNoteChange) {
    const btn = el("btn-coach-voice-stt");
    if (!btn || !notes) return;
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) { btn.style.display = "none"; return; }
    btn.addEventListener("click", () => {
      const rec = new SpeechRec();
      rec.lang = "pt-BR";
      rec.onstart = () => btn.classList.add("active");
      rec.onend = () => btn.classList.remove("active");
      rec.onresult = (e) => {
        if (!e.results || !e.results[0]) return;
        const spoken = e.results[0][0].transcript;
        notes.value = (notes.value ? `${notes.value} ${spoken}` : spoken).slice(0, MAX_NOTE);
        if (onNoteChange) onNoteChange(getNotes());
      };
      rec.start();
    });
  }

  function getGrinderProfile() {
    const sel = el("coach-profile-select");
    return sel ? sel.value : "enthusiast_grinder";
  }

  function getNotes() {
    const notes = el("coach-notes-input");
    return notes ? notes.value.trim().slice(0, MAX_NOTE) : "";
  }

  function resetNotes() {
    const notes = el("coach-notes-input");
    if (notes) notes.value = "";
  }

  function speak(text) {
    const tts = el("coach-tts-toggle");
    if (!text || !tts || !tts.checked || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = "pt-BR";
    window.speechSynthesis.speak(utt);
  }

  return { init, getGrinderProfile, getNotes, resetNotes, speak };
});
