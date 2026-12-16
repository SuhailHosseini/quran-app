/* Fortschritt, Einstellungen und Wiederholungssystem (nur lokal auf dem Gerät). */
(function () {
  "use strict";
  const KEY = "hifz-app.v1";

  const defaults = () => ({
    version: 1,
    verses: {},   // "78:1" -> Karte
    words: {},    // Wort-ID -> Karte
    days: {},     // "2026-12-16" -> Anzahl bearbeiteter Karten
    lastSurah: null,
    quiz: {},     // Level-ID -> beste Sterne (0–3)
    blitzBest: 0,
    settings: { arSize: 1.9, showDe: true, tajweed: false, newWordsPerDay: 10 },
  });

  let state;
  try {
    state = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || "{}"));
    state.settings = Object.assign(defaults().settings, state.settings);
  } catch (e) {
    state = defaults();
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* Speicher voll */ }
  }

  function dateStr(d = new Date()) {
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }
  function dayNum(s = dateStr()) {
    const [y, m, d] = s.split("-").map(Number);
    return Math.round(Date.UTC(y, m - 1, d) / 86400000);
  }
  const today = () => dayNum();

  /* Vereinfachtes SM-2 (wie Anki). grade: 1 Nochmal, 2 Schwer, 3 Gut, 4 Leicht */
  function schedule(card, grade) {
    const t = today();
    card = card ? Object.assign({}, card) : { ivl: 0, ease: 2.5, reps: 0, lapses: 0, added: t };
    if (grade === 1) {
      card.reps = 0;
      card.lapses = (card.lapses || 0) + 1;
      card.ease = Math.max(1.3, card.ease - 0.2);
      card.ivl = 0;
      card.due = t;
    } else {
      if (card.reps === 0) card.ivl = grade === 4 ? 3 : 1;
      else if (card.reps === 1) card.ivl = grade === 2 ? 2 : grade === 3 ? 3 : 6;
      else card.ivl = Math.max(card.ivl + 1, Math.round(card.ivl * (grade === 2 ? 1.2 : grade === 3 ? card.ease : card.ease * 1.3)));
      card.ease = Math.min(3.0, Math.max(1.3, card.ease + (grade === 2 ? -0.15 : grade === 4 ? 0.15 : 0)));
      card.reps += 1;
      card.due = t + card.ivl;
    }
    card.last = t;
    return card;
  }

  function logActivity(n = 1) {
    const d = dateStr();
    state.days[d] = (state.days[d] || 0) + n;
  }

  function streak() {
    let n = 0;
    const d = new Date();
    if (!state.days[dateStr(d)]) d.setDate(d.getDate() - 1); // heute noch nichts? dann ab gestern zählen
    while (state.days[dateStr(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  function gradeVerse(key, grade) {
    state.verses[key] = schedule(state.verses[key], grade);
    logActivity();
    save();
  }
  function gradeWord(id, grade) {
    state.words[id] = schedule(state.words[id], grade);
    logActivity();
    save();
  }
  const due = (map) => Object.keys(map).filter((k) => map[k].due <= today());
  const newWordsToday = () => Object.values(state.words).filter((c) => c.added === today()).length;

  function setLevelStars(id, stars) {
    state.quiz = state.quiz || {};
    if (stars > (state.quiz[id] || 0)) state.quiz[id] = stars;
    logActivity();
    save();
  }
  function setBlitz(score) {
    if (score > (state.blitzBest || 0)) state.blitzBest = score;
    logActivity();
    save();
  }

  function exportJSON() { return JSON.stringify(state, null, 1); }
  function importJSON(text) {
    const data = JSON.parse(text);
    if (!data || typeof data !== "object" || !data.verses || !data.words) throw new Error("Keine gültige Sicherung");
    state = Object.assign(defaults(), data);
    state.settings = Object.assign(defaults().settings, data.settings || {});
    save();
  }
  function reset() { state = defaults(); save(); }

  window.Store = {
    get state() { return state; },
    save, schedule, gradeVerse, gradeWord, due, today, streak, logActivity, newWordsToday,
    exportJSON, importJSON, reset, dateStr, setLevelStars, setBlitz,
  };
})();
