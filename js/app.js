/* Hifz – Koran lernen. Reines JavaScript, keine Abhängigkeiten. */
(function () {
  "use strict";

  const S = window.Store;
  const view = document.getElementById("view");
  const titleEl = document.getElementById("title");
  const backBtn = document.getElementById("backBtn");
  const sheet = document.getElementById("sheet");
  const sheetCard = document.getElementById("sheetCard");

  /* ---------- Hilfsfunktionen ---------- */
  const h = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const arNum = (n) => Number(n).toLocaleString("ar-EG", { useGrouping: false });
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const PAUSE = /^[ۖ-ۭ]+$/;
  const MARKS = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g;
  const plain = (w) => w.replace(MARKS, "").replace(/[ٱآأإ]/g, "ا").replace(/[یى]/g, "ي");

  /** Teilt einen Vers in Wörter; Waqf-Zeichen gehören zum vorigen Wort. */
  function tokens(text) {
    const out = [];
    for (const part of text.split(" ")) {
      if (!part) continue;
      if (PAUSE.test(part) && out.length) out[out.length - 1].mark += (out[out.length - 1].mark ? " " : "") + part;
      else out.push({ word: part, mark: "" });
    }
    return out;
  }
  const seg = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter("ar", { granularity: "grapheme" }) : null;
  function firstGrapheme(word) {
    if (seg) { const it = seg.segment(word)[Symbol.iterator]().next(); return it.value ? it.value.segment : word; }
    const m = word.match(/^.[ً-ٰٟۖ-ۭ]*/u);
    return m ? m[0] : word;
  }

  const cache = {};
  async function getJSON(path) {
    if (!cache[path]) {
      cache[path] = fetch(path).then((r) => { if (!r.ok) throw new Error(path); return r.json(); });
      cache[path].catch(() => delete cache[path]);
    }
    return cache[path];
  }
  const surahs = () => getJSON("data/surahs.json");
  const surah = (n) => getJSON(`data/s/${n}.json`);
  const words = () => getJSON("data/words.json");
  const surahMeta = async (n) => (await surahs())[n - 1];
  async function verse(key) { const [s, a] = key.split(":").map(Number); return (await surah(s)).v[a - 1]; }

  const JUZ30 = [1, ...Array.from({ length: 37 }, (_, i) => 114 - i)]; // Al-Fatiha, dann An-Nas rückwärts bis An-Naba
  const JUZ29 = Array.from({ length: 11 }, (_, i) => 67 + i);

  function applySettings() {
    document.documentElement.style.setProperty("--ar-size", S.state.settings.arSize + "rem");
    const st = S.streak();
    document.getElementById("streak").textContent = st ? `🔥 ${st}` : "";
  }

  /* ---------- Darstellung eines Verses ---------- */
  // level: 0 ganz, 1 jede 2. Lücke, 2 nur Anfangsbuchstaben, 3 alles verdeckt
  function verseHTML(v, opts = {}) {
    const level = opts.level || 0;
    const revealed = opts.revealed || new Set();
    const prefix = opts.prefix || "";
    if (opts.tajweed && !level) {
      return `<span>${v.tj}</span>${opts.num === false ? "" : ` <span class="ayah-num">${arNum(v.a)}</span>`}`;
    }
    const parts = tokens(v.t).map((tk, i) => {
      const id = `${prefix}${i}`;
      let cls = "w";
      let inner = h(tk.word);
      const hideIt = level === 3 || (level === 1 && i % 2 === 1) || level === 2;
      if (hideIt && !revealed.has(id)) {
        if (level === 2) {
          const f = firstGrapheme(tk.word);
          cls += " hint";
          inner = `${h(f)}<span class="rest">${h(tk.word.slice(f.length))}</span>`;
        } else cls += " hid";
      }
      if (opts.hl === i) cls += " hilite";
      const mark = tk.mark ? ` <span class="waqf${opts.hlChar && tk.mark.includes(opts.hlChar) ? " waqf-hl" : ""}">${h(tk.mark)}</span>` : "";
      return `<span class="${cls}" data-w="${id}">${inner}</span>${mark}`;
    });
    return parts.join(" ") + (opts.num === false ? "" : ` <span class="ayah-num">${arNum(v.a)}</span>`);
  }

  function openSheet(html) {
    sheetCard.innerHTML = html;
    sheet.hidden = false;
  }
  function closeSheet() { sheet.hidden = true; }
  function notify(msg) {
    openSheet(`<p class="center" style="font-size:1.05rem">${h(msg)}</p><button class="btn primary block" data-close>OK</button>`);
  }
  function ask(msg, yesLabel, onYes) {
    openSheet(`<p class="center" style="font-size:1.05rem">${h(msg)}</p><div class="btn-row"><button class="btn" data-close>Abbrechen</button><button class="btn primary" id="askYes" style="background:var(--danger);border-color:var(--danger)">${h(yesLabel)}</button></div>`);
    document.getElementById("askYes").onclick = () => { closeSheet(); onYes(); };
  }
  sheet.addEventListener("click", (e) => { if (e.target === sheet || e.target.closest("[data-close]")) closeSheet(); });

  function intervalLabel(card, grade) {
    const c = S.schedule(card, grade);
    const d = c.due - S.today();
    if (d <= 0) return "gleich";
    if (d === 1) return "1 Tag";
    if (d < 31) return `${d} Tage`;
    return `${Math.round(d / 30)} Mon.`;
  }
  function gradeButtons(card) {
    const names = ["", "Nochmal", "Schwer", "Gut", "Leicht"];
    return `<div class="grade">${[1, 2, 3, 4].map((g) => `<button class="g${g}" data-grade="${g}">${names[g]}<small>${intervalLabel(card, g)}</small></button>`).join("")}</div>`;
  }

  /* ---------- Router ---------- */
  let current = null; // Aufräumfunktion der aktuellen Ansicht
  const routes = [];
  const route = (re, fn, opts = {}) => routes.push({ re, fn, ...opts });

  async function render() {
    closeSheet();
    const hash = location.hash.replace(/^#/, "") || "/";
    const [path, qs] = hash.split("?");
    const params = new URLSearchParams(qs || "");
    for (const r of routes) {
      const m = path.match(r.re);
      if (!m) continue;
      document.querySelectorAll(".tabbar a").forEach((a) => a.classList.toggle("active", a.dataset.tab === r.tab));
      backBtn.hidden = !r.parent;
      backBtn.onclick = () => { location.hash = typeof r.parent === "function" ? r.parent(m) : r.parent; };
      view.onclick = null;
      view.oninput = null;
      view.onchange = null;
      if (current) { try { current(); } catch (e) { /* ignore */ } current = null; }
      try {
        const res = await r.fn(m, params);
        if (typeof res === "function") current = res;
      } catch (err) {
        console.error(err);
        view.innerHTML = `<div class="empty">Konnte nicht geladen werden. Bist du offline? Öffne die Seite einmal mit Internet, danach geht es auch offline.<br><br><button class="btn" onclick="location.reload()">Neu laden</button></div>`;
      }
      applySettings();
      window.scrollTo(0, 0);
      return;
    }
    location.hash = "#/";
  }
  function setTitle(t) { titleEl.textContent = t; document.title = `${t} – Hifz`; }

  /* ---------- Start ---------- */
  route(/^\/$/, async () => {
    setTitle("Hifz");
    const st = S.state;
    const dueV = S.due(st.verses).length;
    const dueW = S.due(st.words).length;
    const nVerses = Object.keys(st.verses).length;
    const nWords = Object.keys(st.words).length;
    const last = st.lastSurah ? await surahMeta(st.lastSurah) : null;
    const first = nVerses === 0 && nWords === 0;
    view.innerHTML = `
      <div class="card">
        <div class="ar center" style="font-size:1.6rem;line-height:1.8;color:var(--brand)">بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</div>
        <p class="center muted small">As-salāmu ʿalaikum! ${first ? "Schön, dass du da bist." : `Heute: ${st.days[S.dateStr()] || 0} Karten geübt.`}</p>
      </div>
      ${first ? `<div class="card"><h2>So funktioniert's</h2>
        <p><b>Hifz:</b> Wähle eine Sure, lerne Vers für Vers (Wörter werden nach und nach ausgeblendet) und tippe auf „Kann ich“. Danach fragt dich die App automatisch zum richtigen Zeitpunkt wieder ab.</p>
        <p><b>Lesen:</b> Koran mit deutscher Bedeutung, Tajweed-Farben und Wort-für-Wort. Unter „Lesen lernen“ werden Waqf-Zeichen und Tajweed erklärt.</p>
        <p><b>Wörter:</b> Die häufigsten Wörter des Korans als Karteikarten.</p>
        <p class="muted small">Alles bleibt auf deinem Handy gespeichert. Kein Konto, kein Abo.</p></div>` : ""}
      <div class="grid2">
        <a class="tile ${dueV ? "primary" : ""}" href="#/review"><div class="big">${dueV}</div><div class="lbl">Verse wiederholen</div></a>
        <a class="tile ${dueW ? "primary" : ""}" href="#/words/review"><div class="big">${dueW}</div><div class="lbl">Wörter wiederholen</div></a>
      </div>
      <div class="section-title">Weitermachen</div>
      <ul class="list">
        ${last ? `<li><a href="#/hifz/${last.n}"><span class="num">${last.n}</span><span class="li-main"><span class="t">${h(last.name)} auswendig lernen</span><span class="s">${progressText(last)}</span></span><span class="ar-name">${h(last.ar)}</span></a></li>` : `<li><a href="#/hifz"><span class="num">◉</span><span class="li-main"><span class="t">Mit Hifz anfangen</span><span class="s">Empfehlung: Al-Fātiḥa, dann die kurzen Suren aus Juz ʿAmma</span></span></a></li>`}
        <li><a href="#/words/new"><span class="num">ع</span><span class="li-main"><span class="t">Neue Wörter lernen</span><span class="s">${nWords} von 1000 häufigsten Wörtern gelernt</span></span></a></li>
        <li><a href="#/wissen"><span class="num">✦</span><span class="li-main"><span class="t">Wissen über den Koran</span><span class="s">Wissenskarten, Quiz-Reise und Blitzrunde</span></span></a></li>
        <li><a href="#/learn"><span class="num">۞</span><span class="li-main"><span class="t">Lesen lernen</span><span class="s">Waqf-Zeichen, besondere Zeichen, Tajweed-Farben</span></span></a></li>
      </ul>
      <div class="section-title">Dein Stand</div>
      <div class="grid2">
        <div class="tile"><div class="big">${nVerses}</div><div class="lbl">Verse im Gedächtnis-Training</div></div>
        <div class="tile"><div class="big">${S.streak()}</div><div class="lbl">Tage am Stück</div></div>
      </div>`;
  }, { tab: "home" });

  function learnedCount(meta) {
    let n = 0;
    for (let a = 1; a <= meta.count; a++) if (S.state.verses[`${meta.n}:${a}`]) n++;
    return n;
  }
  function progressText(meta) {
    const n = learnedCount(meta);
    return `${n} / ${meta.count} Verse gelernt`;
  }

  /* ---------- Hifz: Suren-Liste ---------- */
  route(/^\/hifz$/, async (m, params) => {
    setTitle("Hifz – Auswendig lernen");
    const filter = params.get("f") || "30";
    const all = await surahs();
    const list = filter === "30" ? JUZ30.map((n) => all[n - 1]) : filter === "29" ? JUZ29.map((n) => all[n - 1]) : all;
    const dueV = S.due(S.state.verses).length;
    view.innerHTML = `
      ${dueV ? `<a class="btn primary block" href="#/review" style="margin-bottom:12px">${dueV} Verse wiederholen</a>` : ""}
      <div class="chips">
        <a class="chip ${filter === "30" ? "on" : ""}" href="#/hifz?f=30">Juz ʿAmma (30)</a>
        <a class="chip ${filter === "29" ? "on" : ""}" href="#/hifz?f=29">Juz Tabārak (29)</a>
        <a class="chip ${filter === "all" ? "on" : ""}" href="#/hifz?f=all">Alle 114 Suren</a>
      </div>
      ${filter === "30" ? `<p class="muted small">Tipp: Viele beginnen mit Al-Fātiḥa und lernen dann Juz ʿAmma von hinten (An-Nās, Al-Falaq, …), weil die Suren dort kurz sind.</p>` : ""}
      <ul class="list">${list.map((s) => {
        const n = learnedCount(s);
        const pct = Math.round((100 * n) / s.count);
        return `<li><a href="#/hifz/${s.n}"><span class="num">${s.n}</span><span class="li-main"><span class="t">${h(s.name)}</span><span class="s">${h(s.en)} · ${s.count} Verse${n ? ` · ${pct} %` : ""}</span>${n ? `<div class="bar"><i style="width:${pct}%"></i></div>` : ""}</span><span class="ar-name">${h(s.ar)}</span></a></li>`;
      }).join("")}</ul>`;
  }, { tab: "hifz" });

  /* ---------- Hifz: Sure lernen ---------- */
  route(/^\/hifz\/(\d+)$/, async (m, params) => {
    const n = Number(m[1]);
    if (n < 1 || n > 114) { location.hash = "#/hifz"; return; }
    const meta = await surahMeta(n);
    const data = await surah(n);
    S.state.lastSurah = n; S.save();
    setTitle(meta.name);
    const mode = params.get("m") || "learn";
    const st = { i: Math.min(Math.max(Number(params.get("v") || 1), 1), meta.count) - 1, level: 0, revealed: new Set(), all: false };
    const settings = S.state.settings;

    const modeBar = () => `<div class="seg" style="margin-bottom:12px">
      <button data-mode="learn" class="${mode === "learn" ? "on" : ""}">Lernen</button>
      <button data-mode="test" class="${mode === "test" ? "on" : ""}">Abfragen</button>
      <button data-mode="quiz" class="${mode === "quiz" ? "on" : ""}">Quiz</button></div>`;

    if (mode === "test") return hifzTest(meta, data, modeBar);
    if (mode === "quiz") return hifzQuiz(meta, data, modeBar);

    function draw() {
      const v = data.v[st.i];
      const key = `${n}:${v.a}`;
      const card = S.state.verses[key];
      const learned = learnedCount(meta);
      const levelBar = `<div class="seg">${["Ganz", "Lücken", "Anfänge", "Verdeckt"].map((l, i) => `<button data-level="${i}" class="${st.level === i ? "on" : ""}">${l}</button>`).join("")}</div>`;
      let body;
      if (st.all) {
        body = `<div class="card">${data.bism && n !== 1 ? `<div class="ar bism">${h(data.bism)}</div>` : ""}<div class="ar">${data.v.map((vv, k) => verseHTML(vv, { level: st.level, revealed: st.revealed, prefix: `${k}-` })).join(" ")}</div>
          ${settings.showDe ? `<div class="de">${data.v.map((vv) => `(${vv.a}) ${h(vv.de)}`).join(" ")}</div>` : ""}</div>`;
      } else {
        const prev = st.i > 0 ? data.v[st.i - 1] : null;
        body = `<div class="card">
          <div class="verse-head"><span>Vers ${v.a} von ${meta.count}</span><span>${card ? (card.due <= S.today() ? "fällig" : `wiederholen in ${card.due - S.today()} T.`) : "neu"}</span></div>
          ${prev ? `<div class="ar context">${verseHTML(prev, { num: true })}</div>` : data.bism && n !== 1 ? `<div class="ar bism">${h(data.bism)}</div>` : ""}
          <div class="ar">${verseHTML(v, { level: st.level, revealed: st.revealed, prefix: `${st.i}-` })}</div>
          ${settings.showDe ? `<div class="de">${h(v.de)}</div>` : ""}
        </div>`;
      }
      view.innerHTML = `${modeBar()}
        <div class="row small muted" style="margin-bottom:6px"><span>${learned} / ${meta.count} Verse gelernt</span><span class="spacer"></span><span>Juz ${v.j} · Seite ${v.p}</span></div>
        <div class="bar" style="margin-bottom:12px"><i style="width:${(100 * learned) / meta.count}%"></i></div>
        ${levelBar}
        <div class="toggles">
          <button class="chip ${settings.showDe ? "on" : ""}" data-act="de">Deutsch</button>
          <button class="chip ${st.all ? "on" : ""}" data-act="all">Ganze Sure</button>
          ${st.level ? `<button class="chip" data-act="revealall">Alles zeigen</button>` : ""}
        </div>
        ${st.level ? `<p class="muted small">Sag den Vers leise auf. Tippe auf ein verdecktes Wort, um nachzusehen.</p>` : `<p class="muted small">Lies den Vers mehrmals (mit Bedeutung), dann wähle „Lücken“, „Anfänge“ und „Verdeckt“.</p>`}
        ${body}
        ${st.all ? `<button class="btn primary block" data-act="addall">Alle Verse ins Wiederholen aufnehmen</button>` : `
        <div class="btn-row">
          <button class="btn" data-act="prev" ${st.i === 0 ? "disabled" : ""}>‹ Zurück</button>
          <button class="btn" data-act="next" ${st.i === meta.count - 1 ? "disabled" : ""}>Weiter ›</button>
        </div>
        ${card ? `<p class="center muted small" style="margin-top:12px">✓ Dieser Vers ist im Wiederholen.</p>` : `<button class="btn primary block" style="margin-top:10px" data-act="know">✓ Kann ich – ins Wiederholen</button>`}`}`;
    }

    view.onclick = (e) => {
      const t = e.target.closest("[data-mode],[data-level],[data-act],[data-w]");
      if (!t) return;
      if (t.dataset.mode) { location.hash = `#/hifz/${n}?m=${t.dataset.mode}`; return; }
      if (t.dataset.level) { st.level = Number(t.dataset.level); st.revealed.clear(); draw(); return; }
      if (t.dataset.w) {
        if (t.classList.contains("hid") || t.classList.contains("hint")) { st.revealed.add(t.dataset.w); draw(); }
        return;
      }
      const a = t.dataset.act;
      if (a === "de") { settings.showDe = !settings.showDe; S.save(); }
      if (a === "all") { st.all = !st.all; st.revealed.clear(); }
      if (a === "revealall") { st.level = 0; st.revealed.clear(); }
      if (a === "prev" && st.i > 0) { st.i--; st.revealed.clear(); window.scrollTo(0, 0); }
      if (a === "next" && st.i < meta.count - 1) { st.i++; st.revealed.clear(); window.scrollTo(0, 0); }
      if (a === "know") {
        const key = `${n}:${data.v[st.i].a}`;
        S.gradeVerse(key, 3);
        if (st.i < meta.count - 1) { st.i++; st.level = 0; st.revealed.clear(); window.scrollTo(0, 0); }
      }
      if (a === "addall") {
        let added = 0;
        for (const vv of data.v) { const key = `${n}:${vv.a}`; if (!S.state.verses[key]) { S.gradeVerse(key, 3); added++; } }
        notify(added ? `${added} Verse wurden ins Wiederholen aufgenommen.` : "Alle Verse sind schon im Wiederholen.");
      }
      draw();
    };
    draw();
  }, { tab: "hifz", parent: "#/hifz" });

  /* Abfragen: Vers für Vers aus dem Gedächtnis, mit Bewertung */
  function hifzTest(meta, data, modeBar) {
    const n = meta.n;
    const st = { i: 0, shown: false, done: 0 };
    function draw() {
      if (st.i >= meta.count) {
        view.innerHTML = `${modeBar()}<div class="card center"><h2>Mā shāʾ Allāh! 🎉</h2><p>Du hast die ganze Sure ${h(meta.name)} abgefragt.</p>
          <div class="btn-row"><button class="btn" data-act="restart">Nochmal</button><a class="btn primary" href="#/review">Wiederholen</a></div></div>`;
        return;
      }
      const v = data.v[st.i];
      const key = `${n}:${v.a}`;
      const prev = st.i > 0 ? data.v[st.i - 1] : null;
      view.innerHTML = `${modeBar()}
        <div class="progress-dots">${data.v.length <= 40 ? data.v.map((_, k) => `<i class="${k < st.i ? "done" : ""}"></i>`).join("") : `<i class="done" style="flex:${st.i}"></i><i style="flex:${meta.count - st.i}"></i>`}</div>
        <div class="card">
          <div class="verse-head"><span>${h(meta.name)} · Vers ${v.a}</span></div>
          ${prev ? `<p class="muted small">Vorheriger Vers:</p><div class="ar context">${verseHTML(prev)}</div>` : `<p class="muted small">Anfang der Sure:</p>${data.bism && n !== 1 ? `<div class="ar bism">${h(data.bism)}</div>` : ""}`}
          <p class="small"><b>Wie geht Vers ${v.a} weiter?</b> Sag ihn auf, dann deck auf.</p>
          ${st.shown ? `<div class="ar">${verseHTML(v)}</div><div class="de">${h(v.de)}</div>${gradeButtons(S.state.verses[key])}`
            : `<div class="ar" style="opacity:.9">${verseHTML(v, { level: st.hint ? 2 : 3 })}</div>
               <div class="btn-row"><button class="btn" data-act="hint">Anfänge zeigen</button><button class="btn primary" data-act="show">Aufdecken</button></div>`}
        </div>`;
    }
    view.onclick = (e) => {
      const t = e.target.closest("[data-mode],[data-act],[data-grade]");
      if (!t) return;
      if (t.dataset.mode) { location.hash = `#/hifz/${n}?m=${t.dataset.mode}`; return; }
      if (t.dataset.grade) {
        S.gradeVerse(`${n}:${data.v[st.i].a}`, Number(t.dataset.grade));
        st.i++; st.shown = false; st.hint = false; window.scrollTo(0, 0);
      }
      const a = t.dataset.act;
      if (a === "show") st.shown = true;
      if (a === "hint") st.hint = true;
      if (a === "restart") { st.i = 0; st.shown = false; }
      draw();
    };
    draw();
  }

  /* Quiz: nächster Vers & fehlendes Wort */
  async function hifzQuiz(meta, data, modeBar) {
    const n = meta.n;
    let pool = data.v;
    // Für kurze Suren: falsche Antworten aus Nachbar-Suren holen
    let extra = [];
    if (meta.count < 6) {
      const others = JUZ30.filter((x) => x !== n && x !== 1).slice(0, 8);
      for (const o of others) extra = extra.concat((await surah(o)).v);
    }
    const questions = [];
    for (let k = 0; k < 10; k++) {
      const type = meta.count >= 2 && Math.random() < 0.5 ? "next" : "word";
      if (type === "next") {
        const i = Math.floor(Math.random() * (meta.count - 1));
        const right = pool[i + 1];
        const wrong = shuffle(pool.concat(extra).filter((x) => x.t !== right.t && x !== pool[i])).slice(0, 2);
        questions.push({ type, q: pool[i], right: right.t, options: shuffle([right.t, ...wrong.map((x) => x.t)]) });
      } else {
        const v = pick(pool);
        const toks = tokens(v.t);
        const j = Math.floor(Math.random() * toks.length);
        const rightW = toks[j].word;
        const cand = [...new Set(pool.concat(extra).flatMap((x) => tokens(x.t).map((t) => t.word)))].filter((w) => plain(w) !== plain(rightW));
        questions.push({ type, q: v, j, right: rightW, options: shuffle([rightW, ...shuffle(cand).slice(0, 3)]) });
      }
    }
    const st = { k: 0, score: 0, answered: null };
    function draw() {
      if (st.k >= questions.length) {
        view.innerHTML = `${modeBar()}<div class="card center"><h2>${st.score} / ${questions.length} richtig</h2>
          <p>${st.score >= 8 ? "Sehr gut, mā shāʾ Allāh!" : "Weiter üben – das wird!"}</p>
          <button class="btn primary" data-act="again">Neues Quiz</button></div>`;
        return;
      }
      const q = questions[st.k];
      const head = `<div class="progress-dots">${questions.map((_, i) => `<i class="${i < st.k ? "done" : ""}"></i>`).join("")}</div>`;
      let body;
      if (q.type === "next") {
        body = `<p class="small"><b>Welcher Vers kommt nach diesem?</b></p><div class="ar">${verseHTML(q.q)}</div>`;
      } else {
        const toks = tokens(q.q.t);
        body = `<p class="small"><b>Welches Wort fehlt?</b> (Vers ${q.q.a})</p><div class="ar">${toks.map((t, i) => (i === q.j ? `<span class="w hid">${h(t.word)}</span>` : h(t.word)) + (t.mark ? " " + h(t.mark) : "")).join(" ")} <span class="ayah-num">${arNum(q.q.a)}</span></div>`;
      }
      view.innerHTML = `${modeBar()}${head}<div class="card">${body}
        <div class="options">${q.options.map((o, i) => {
          let cls = "opt ar";
          if (st.answered !== null) { if (o === q.right) cls += " right"; else if (i === st.answered) cls += " wrong"; }
          return `<button class="${cls}" data-opt="${i}">${h(o)}</button>`;
        }).join("")}</div>
        ${st.answered !== null ? `<button class="btn primary block" style="margin-top:12px" data-act="next">Weiter</button>` : ""}</div>`;
    }
    view.onclick = (e) => {
      const t = e.target.closest("[data-mode],[data-act],[data-opt]");
      if (!t) return;
      if (t.dataset.mode) { location.hash = `#/hifz/${n}?m=${t.dataset.mode}`; return; }
      if (t.dataset.opt && st.answered === null) {
        st.answered = Number(t.dataset.opt);
        const q = questions[st.k];
        if (q.options[st.answered] === q.right) st.score++;
        S.logActivity(); S.save();
      }
      if (t.dataset.act === "next") { st.k++; st.answered = null; }
      if (t.dataset.act === "again") { render(); return; }
      draw();
    };
    draw();
  }

  /* ---------- Wiederholen (alle fälligen Verse) ---------- */
  route(/^\/review$/, async () => {
    setTitle("Verse wiederholen");
    const keys = S.due(S.state.verses).sort((a, b) => S.state.verses[a].due - S.state.verses[b].due || cmpKey(a, b));
    const queue = keys.slice();
    const st = { shown: false, hint: false, done: 0 };
    const total = queue.length;
    async function draw() {
      if (!queue.length) {
        view.innerHTML = `<div class="empty"><div style="font-size:3rem">✓</div><p>${total ? "Alles wiederholt. Bārak Allāhu fīk!" : "Gerade ist nichts fällig."}</p>
          <a class="btn primary" href="#/hifz">Neue Verse lernen</a></div>`;
        return;
      }
      const key = queue[0];
      const [s, a] = key.split(":").map(Number);
      const meta = await surahMeta(s);
      const data = await surah(s);
      const v = data.v[a - 1];
      const prev = a > 1 ? data.v[a - 2] : null;
      view.innerHTML = `<div class="row small muted" style="margin-bottom:8px"><span>${st.done} erledigt</span><span class="spacer"></span><span>${queue.length} übrig</span></div>
        <div class="card">
          <div class="verse-head"><span>${h(meta.name)} · Vers ${a}</span><span class="ar-name" style="font-size:1rem">${h(meta.ar)}</span></div>
          ${prev ? `<div class="ar context">${verseHTML(prev)}</div>` : `<p class="muted small">Anfang der Sure</p>${data.bism && s !== 1 ? `<div class="ar bism">${h(data.bism)}</div>` : ""}`}
          ${st.shown ? `<div class="ar">${verseHTML(v)}</div><div class="de">${h(v.de)}</div>${gradeButtons(S.state.verses[key])}`
            : `<p class="small"><b>Wie geht es weiter?</b> Sag den Vers auf.</p><div class="ar">${verseHTML(v, { level: st.hint ? 2 : 3 })}</div>
               <div class="btn-row"><button class="btn" data-act="hint">Anfänge</button><button class="btn primary" data-act="show">Aufdecken</button></div>`}
        </div>
        <p class="muted small center">Nochmal = konnte ich nicht · Schwer = mit Mühe · Gut = sicher · Leicht = sofort</p>`;
    }
    view.onclick = async (e) => {
      const t = e.target.closest("[data-act],[data-grade]");
      if (!t) return;
      if (t.dataset.grade) {
        const g = Number(t.dataset.grade);
        const key = queue.shift();
        S.gradeVerse(key, g);
        if (g === 1) queue.push(key); // später in dieser Runde nochmal
        else st.done++;
        st.shown = false; st.hint = false;
        window.scrollTo(0, 0);
      }
      if (t.dataset.act === "show") st.shown = true;
      if (t.dataset.act === "hint") st.hint = true;
      draw();
    };
    await draw();
  }, { tab: "hifz", parent: "#/hifz" });

  function cmpKey(a, b) { const [x1, y1] = a.split(":").map(Number); const [x2, y2] = b.split(":").map(Number); return x1 - x2 || y1 - y2; }

  /* ---------- Lesen ---------- */
  route(/^\/read$/, async () => {
    setTitle("Koran lesen");
    const all = await surahs();
    view.innerHTML = `
      <a class="tile" href="#/learn" style="margin-bottom:14px"><b>Lesen lernen</b><div class="lbl">Waqf-Zeichen (wo anhalten?), besondere Zeichen und Tajweed-Farben – mit Beispielen aus dem Koran</div></a>
      <input id="q" type="search" placeholder="Sure suchen (Name oder Nummer)" class="opt" style="width:100%;margin-bottom:12px">
      <ul class="list" id="sl">${all.map((s) => `<li data-s="${h((s.n + " " + s.name + " " + s.en).toLowerCase())}"><a href="#/read/${s.n}"><span class="num">${s.n}</span><span class="li-main"><span class="t">${h(s.name)}</span><span class="s">${h(s.en)} · ${s.count} Verse · ${s.place === "makkah" ? "mekkanisch" : "medinensisch"}</span></span><span class="ar-name">${h(s.ar)}</span></a></li>`).join("")}</ul>`;
    view.oninput = (e) => {
      if (e.target.id !== "q") return;
      const q = e.target.value.trim().toLowerCase();
      view.querySelectorAll("#sl li").forEach((li) => { li.hidden = q && !li.dataset.s.includes(q); });
    };
  }, { tab: "read" });

  route(/^\/read\/(\d+)$/, async (m) => {
    const n = Number(m[1]);
    if (n < 1 || n > 114) { location.hash = "#/read"; return; }
    const meta = await surahMeta(n);
    const data = await surah(n);
    setTitle(`${meta.n}. ${meta.name}`);
    const settings = S.state.settings;
    function draw() {
      view.innerHTML = `
        <div class="toggles">
          <button class="chip ${settings.showDe ? "on" : ""}" data-act="de">Deutsch</button>
          <button class="chip ${settings.tajweed ? "on" : ""}" data-act="tj">Tajweed-Farben</button>
          <a class="chip" href="#/hifz/${n}">Auswendig lernen</a>
        </div>
        ${settings.tajweed ? `<p class="notice">Tajweed-Farben: <a href="#/learn/tajweed">Bedeutung der Farben</a>. Diese Ansicht nutzt die Tajweed-Daten von Quran.com (gleicher Medina-Mushaf). Tippe in der normalen Ansicht auf ein Wort für die Wortbedeutung.</p>` : `<p class="muted small">Tippe auf ein Wort für seine Bedeutung.</p>`}
        <div class="card">
          <div class="center"><span class="ar-name" style="font-size:1.8rem">${h(meta.ar)}</span><div class="muted small">${h(meta.en)} · ${meta.count} Verse</div></div>
          ${data.bism && n !== 1 ? `<div class="ar bism">${h(data.bism)}</div>` : ""}
          ${data.v.map((v, i) => `<div class="verse" id="v${v.a}">
            <div class="ar">${verseHTML(v, { tajweed: settings.tajweed, prefix: `${i}-` })}</div>
            ${settings.showDe ? `<div class="de"><b>${v.a}</b> ${h(v.de)}</div>` : ""}</div>`).join("")}
        </div>
        <div class="btn-row">${n > 1 ? `<a class="btn" href="#/read/${n - 1}">‹ Sure ${n - 1}</a>` : "<span></span>"}${n < 114 ? `<a class="btn" href="#/read/${n + 1}">Sure ${n + 1} ›</a>` : "<span></span>"}</div>`;
    }
    view.onclick = (e) => {
      const t = e.target.closest("[data-act],[data-w]");
      if (!t) return;
      if (t.dataset.w) {
        const [vi, wi] = t.dataset.w.split("-").map(Number);
        const v = data.v[vi];
        const tk = tokens(v.t)[wi];
        const [gl, tr] = v.w[wi] || ["", ""];
        view.querySelectorAll(".w.sel").forEach((x) => x.classList.remove("sel"));
        t.classList.add("sel");
        openSheet(`<div class="ar center" style="font-size:2.4rem">${h(tk.word)}</div>
          <p class="center"><b>${h(gl)}</b><br><span class="muted">${h(tr)}</span></p>
          <p class="muted small center">Wortbedeutung auf Englisch (Quran.com, Wort für Wort) · ${h(meta.name)} ${n}:${v.a}, Wort ${wi + 1}</p>
          <p class="de center">${h(v.de)}</p>
          <button class="btn block" data-close>Schließen</button>`);
        return;
      }
      if (t.dataset.act === "de") settings.showDe = !settings.showDe;
      if (t.dataset.act === "tj") settings.tajweed = !settings.tajweed;
      S.save();
      const y = window.scrollY; draw(); window.scrollTo(0, y);
    };
    draw();
  }, { tab: "read", parent: "#/read" });

  /* ---------- Lesen lernen ---------- */
  const WAQF_INFO = [
    ["lazim", "مـ", "Waqf Lāzim – hier anhalten", "Hier hält man an. Würde man weiterlesen, könnte ein falscher Sinn entstehen."],
    ["la", "لا", "Waqf Mamnūʿ – hier nicht anhalten", "Der Satz ist noch nicht vollständig. Muss man doch atmen, geht man danach ein Stück zurück und liest ab einer passenden Stelle neu."],
    ["jaiz", "ج", "Waqf Jāʾiz – beides erlaubt", "Anhalten und Weiterlesen sind gleichermaßen erlaubt."],
    ["sila", "صلى", "al-Waṣl awlā – Weiterlesen ist besser", "Anhalten ist erlaubt, aber Weiterlesen ist besser."],
    ["qala", "قلى", "al-Waqf awlā – Anhalten ist besser", "Weiterlesen ist erlaubt, aber Anhalten ist besser."],
    ["muanaqa", "∴ ∴", "Muʿānaqa – nur an einer der zwei Stellen", "Die drei Punkte kommen immer paarweise. Man hält an der ersten oder an der zweiten Stelle an – aber nicht an beiden."],
  ];
  const MARK_INFO = [
    ["ٱ", "Hamzat al-Waṣl (Alif mit kleinem ص-Kopf)", "Wird nicht gesprochen, wenn man vom vorigen Wort weiterliest. Beginnt man mit diesem Wort, spricht man ein Hamza mit Vokal.", "ٱللَّهُ"],
    ["ـ۟ـ", "Kleiner runder Kreis über einem Buchstaben", "Dieser Buchstabe wird nie gesprochen – weder beim Weiterlesen noch beim Anhalten.", "كَانُوا۟"],
    ["ـ۠ـ", "Kleines längliches Null-Zeichen", "Wird beim Weiterlesen nicht gesprochen, beim Anhalten aber schon (z. B. أَنَا۠ → beim Weiterlesen „ana“ kurz).", "أَنَا۠"],
    ["ـٰ", "Kleines (Dolch-)Alif", "Wird als langes „ā“ gelesen, obwohl kein normales Alif geschrieben ist.", "ٱلرَّحْمَـٰنِ"],
    ["ـۥ ـۦ", "Kleines Waw / kleines Ya nach ه", "Der Vokal des Pronomens ه wird auf 2 Harakat gedehnt (Ṣila), z. B. lahū, bihī.", "رَبُّهُۥ"],
    ["ـٓـ", "Madda-Zeichen (Welle)", "Hier wird länger als 2 Harakat gedehnt (Madd) – siehe Tajweed-Farben.", "ٱلْمَآءَ"],
    ["ـۢـ ـۭـ", "Kleines Mim (über oder unter dem Buchstaben)", "Iqlāb: Nūn Sākina oder Tanwīn wird vor ب wie م gesprochen, mit Ghunna.", "مِنۢ بَعْدِ"],
    ["ـۜـ", "Kleines س", "Über einem ص: Der Buchstabe wird als س gelesen. Steht es allein zwischen zwei Wörtern, ist es eine Sakta: kurz anhalten ohne zu atmen (bei Ḥafṣ an 4 Stellen, z. B. 83:14).", "وَيَبْصُۜطُ"],
    ["۩", "Sajda-Zeichen", "Stelle der Sajdat at-Tilāwa (Niederwerfung beim Lesen). Nach der hanafitischen Rechtsschule ist sie wājib. Der Medina-Mushaf markiert 15 Stellen; nach hanafitischer Lehre sind es 14 – die zweite Stelle in Sure al-Ḥajj (22:77) zählt dort nicht als Tilāwa-Niederwerfung. Im Zweifel frag deinen Imam.", "۩"],
  ];
  const TJ_INFO = [
    ["ham_wasl", "Hamzat al-Waṣl", "beim Weiterlesen nicht gesprochen"],
    ["laam_shamsiyah", "Lām Schamsiyya", "das ل von „al-“ wird nicht gesprochen, der nächste Buchstabe wird verdoppelt"],
    ["slnt", "Stummer Buchstabe", "wird nicht gesprochen"],
    ["madda_normal", "Madd Ṭabīʿī", "natürliche Dehnung: 2 Harakat"],
    ["madda_permissible", "Madd Jāʾiz", "erlaubte Dehnung (z. B. Munfaṣil oder ʿĀriḍ): länger als 2 Harakat erlaubt"],
    ["madda_obligatory", "Madd Wājib Muttaṣil", "Pflicht-Dehnung: 4–5 Harakat"],
    ["madda_necessary", "Madd Lāzim", "notwendige Dehnung: 6 Harakat"],
    ["ghunnah", "Ghunna", "Nasalklang bei نّ und مّ: 2 Harakat"],
    ["qalaqah", "Qalqala", "ق ط ب ج د mit Sukun „prallen“ leicht nach"],
    ["ikhafa", "Ikhfāʾ", "Nūn Sākina/Tanwīn wird verborgen gesprochen, mit Ghunna"],
    ["ikhafa_shafawi", "Ikhfāʾ Schafawī", "م mit Sukun vor ب: verborgen, mit Ghunna"],
    ["iqlab", "Iqlāb", "Nūn Sākina/Tanwīn vor ب wird zu م, mit Ghunna"],
    ["idgham_ghunnah", "Idghām mit Ghunna", "Nūn Sākina/Tanwīn verschmilzt mit ي ن م و, mit Ghunna"],
    ["idgham_wo_ghunnah", "Idghām ohne Ghunna", "Nūn Sākina/Tanwīn verschmilzt mit ل oder ر"],
    ["idgham_shafawi", "Idghām Schafawī", "م mit Sukun vor م: verschmolzen, mit Ghunna"],
    ["idgham_mutajanisayn", "Idghām verwandter Laute", "zwei verwandte Buchstaben verschmelzen (z. B. ت in ط)"],
  ];

  route(/^\/learn$/, async () => {
    setTitle("Lesen lernen");
    view.innerHTML = `
      <p class="muted">Im Medina-Mushaf stehen viele kleine Zeichen. Sie zeigen, wo man anhält, was man nicht spricht und wie lang man dehnt. Hier lernst du sie mit echten Beispielen.</p>
      <ul class="list">
        <li><a href="#/learn/waqf"><span class="num">ج</span><span class="li-main"><span class="t">Waqf-Zeichen</span><span class="s">Wo darf, soll oder muss man anhalten?</span></span></a></li>
        <li><a href="#/learn/marks"><span class="num">ٱ</span><span class="li-main"><span class="t">Besondere Zeichen</span><span class="s">Stumme Buchstaben, kleines Alif, Sajda …</span></span></a></li>
        <li><a href="#/learn/tajweed"><span class="num">●</span><span class="li-main"><span class="t">Tajweed-Farben</span><span class="s">Ghunna, Madd, Qalqala, Idghām …</span></span></a></li>
        <li><a href="#/learn/quiz"><span class="num">?</span><span class="li-main"><span class="t">Quiz: Waqf-Zeichen</span><span class="s">Teste dich selbst</span></span></a></li>
      </ul>
      <p class="notice">Diese Erklärungen beziehen sich auf die Lesart Ḥafṣ ʿan ʿĀṣim (Medina-Mushaf). Eine App ersetzt keinen Lehrer: Lass deine Rezitation am besten von einem Imam oder Qāriʾ prüfen.</p>`;
  }, { tab: "read", parent: "#/read" });

  route(/^\/learn\/waqf$/, async () => {
    setTitle("Waqf-Zeichen");
    const waqf = await getJSON("data/waqf.json");
    const blocks = [];
    for (const [id, sign, title, text] of WAQF_INFO) {
      const w = waqf[id];
      const key = w.ex[0];
      const v = await verse(key);
      const meta = await surahMeta(Number(key.split(":")[0]));
      blocks.push(`<div class="card"><div class="row"><span class="big-sign">${h(sign)}</span><div><h2>${h(title)}</h2><div class="muted small">steht klein über dem Text · kommt ${w.count}× im Koran vor</div></div></div>
        <p>${h(text)}</p>
        <p class="muted small">Beispiel: ${h(meta.name)} ${key}</p>
        <div class="ar">${verseHTML(v, { hlChar: w.char })}</div></div>`);
    }
    view.innerHTML = `<p class="muted">Die Zeichen stehen klein über dem Text. Am Versende (Kreis mit Zahl) darf man immer anhalten. Beim Anhalten spricht man das letzte Wort meist mit Sukun (ohne Endvokal).</p>${blocks.join("")}`;
  }, { tab: "read", parent: "#/learn" });

  route(/^\/learn\/marks$/, async () => {
    setTitle("Besondere Zeichen");
    view.innerHTML = MARK_INFO.map(([sign, title, text, ex]) => `<div class="card"><div class="row"><span class="big-sign" style="color:var(--brand)">${h(sign)}</span><div><h2>${h(title)}</h2></div></div>
      <p>${h(text)}</p>${ex !== sign ? `<div class="ar center">${h(ex)}</div>` : ""}</div>`).join("");
  }, { tab: "read", parent: "#/learn" });

  route(/^\/learn\/tajweed$/, async () => {
    setTitle("Tajweed-Farben");
    // Beispiele aus Juz ʿAmma suchen
    const ex = {};
    for (const s of JUZ30.slice(1).reverse()) {
      const d = await surah(s);
      for (const v of d.v) {
        for (const [cls] of TJ_INFO) if (!ex[cls] && v.tj.includes(`tj-${cls}"`)) ex[cls] = { s, v };
      }
    }
    if (!ex.madda_necessary) { const d = await surah(2); ex.madda_necessary = { s: 2, v: d.v[0] }; }
    view.innerHTML = `<p class="muted">Im farbigen Tajweed-Mushaf zeigt jede Farbe eine Regel. Unten siehst du jede Regel mit einem Beispiel – die markierte Stelle ist umrandet.</p>
      ${TJ_INFO.map(([cls, name, text]) => {
        const e = ex[cls];
        const html = e ? e.v.tj.replace(new RegExp(`class="tj-${cls}"`), `class="tj-${cls}" style="outline:2px solid currentColor;outline-offset:2px;border-radius:4px"`) : "";
        return `<div class="card"><div class="row"><span class="dot tj-${cls}" style="background:currentColor"></span><h2 style="margin:0" class="tj-${cls}">${h(name)}</h2></div>
          <p>${h(text)}</p>${e ? `<p class="muted small">Beispiel: Sure ${e.s}, Vers ${e.v.a}</p><div class="ar">${html}</div>` : ""}</div>`;
      }).join("")}
      <p class="notice">Farben und Regeln nach Quran.com (Ḥafṣ ʿan ʿĀṣim). 1 Haraka ≈ die Zeit, einen Finger zu beugen.</p>`;
  }, { tab: "read", parent: "#/learn" });

  route(/^\/learn\/quiz$/, async () => {
    setTitle("Quiz: Waqf-Zeichen");
    const waqf = await getJSON("data/waqf.json");
    const qs = shuffle(WAQF_INFO.concat(WAQF_INFO)).slice(0, 8);
    const st = { k: 0, score: 0, answered: null, opts: [] };
    function draw() {
      if (st.k >= qs.length) {
        view.innerHTML = `<div class="card center"><h2>${st.score} / ${qs.length} richtig</h2><div class="btn-row"><a class="btn" href="#/learn/waqf">Nochmal lesen</a><button class="btn primary" data-act="again">Neues Quiz</button></div></div>`;
        return;
      }
      const q = qs[st.k];
      if (!st.opts.length) st.opts = shuffle(WAQF_INFO.map((x) => x[2]));
      view.innerHTML = `<div class="progress-dots">${qs.map((_, i) => `<i class="${i < st.k ? "done" : ""}"></i>`).join("")}</div>
        <div class="card center"><p class="small"><b>Was bedeutet dieses Zeichen?</b></p><div class="big-sign" style="font-size:4rem">${h(q[1])}</div>
        <div class="options">${st.opts.map((o, i) => {
          let cls = "opt";
          if (st.answered !== null) { if (o === q[2]) cls += " right"; else if (i === st.answered) cls += " wrong"; }
          return `<button class="${cls}" data-opt="${i}">${h(o)}</button>`;
        }).join("")}</div>
        ${st.answered !== null ? `<p class="small">${h(q[3])}</p><button class="btn primary block" data-act="next">Weiter</button>` : ""}</div>`;
    }
    view.onclick = (e) => {
      const t = e.target.closest("[data-act],[data-opt]");
      if (!t) return;
      if (t.dataset.opt && st.answered === null) {
        st.answered = Number(t.dataset.opt);
        if (st.opts[st.answered] === qs[st.k][2]) st.score++;
        S.logActivity(); S.save();
      }
      if (t.dataset.act === "next") { st.k++; st.answered = null; st.opts = []; }
      if (t.dataset.act === "again") { render(); return; }
      draw();
    };
    draw();
  }, { tab: "read", parent: "#/learn" });

  /* ---------- Wörter ---------- */
  route(/^\/words$/, async (m, params) => {
    setTitle("Koran-Wörter");
    const list = await words();
    const st = S.state;
    const learnedIds = new Set(Object.keys(st.words).map(Number));
    let cov = 0;
    const total = list.length ? list[list.length - 1].cov / (list.reduce((a, w) => a + w.n, 0)) : 0;
    let sumN = 0; for (const w of list) if (learnedIds.has(w.id)) sumN += w.n;
    cov = Math.round(sumN * total * 10) / 10;
    const dueW = S.due(st.words).length;
    const limit = Number(params.get("n") || 50);
    view.innerHTML = `
      <div class="grid2">
        <div class="tile"><div class="big">${learnedIds.size}</div><div class="lbl">Wörter gelernt</div></div>
        <div class="tile"><div class="big">${cov} %</div><div class="lbl">aller Wörter im Koran erkennst du</div></div>
      </div>
      <div class="btn-row" style="margin-top:14px"><a class="btn primary" href="#/words/new">Neue Wörter</a><a class="btn ${dueW ? "primary" : ""}" href="#/words/review">Wiederholen (${dueW})</a></div>
      <a class="btn block" href="#/words/quiz" style="margin-top:8px">Quiz</a>
      <p class="notice">Die Wörter sind nach Häufigkeit sortiert: Die ersten 300 Wortformen machen schon über die Hälfte des Korantextes aus. Die Wortbedeutungen stammen von Quran.com (Wort für Wort) und sind auf Englisch – eine geprüfte deutsche Wort-für-Wort-Übersetzung gibt es dort nicht.</p>
      <div class="section-title">Häufigste Wörter</div>
      <ul class="list">${list.slice(0, limit).map((w) => `<li><div class="li"><span class="num">${w.id}</span><span class="li-main"><span class="t">${h(w.en)}</span><span class="s">${h(w.tr)} · ${w.n}× im Koran ${learnedIds.has(w.id) ? "· ✓" : ""}</span></span><span class="ar-name" style="font-size:1.6rem">${h(w.ar)}</span></div></li>`).join("")}</ul>
      ${limit < list.length ? `<a class="btn block" style="margin-top:10px" href="#/words?n=${limit + 100}">Mehr anzeigen</a>` : ""}`;
  }, { tab: "words" });

  function wordCard(w, shown, card, example) {
    return `<div class="card center">
      <div class="ar center" style="font-size:3rem;line-height:1.8">${h(w.ar)}</div>
      ${shown ? `<p style="font-size:1.3rem;margin:4px 0"><b>${h(w.en)}</b></p><p class="muted">${h(w.tr)} · ${w.n}× im Koran</p>
        ${example ? `<p class="muted small">Beispiel: ${h(example.name)} ${w.ex}</p><div class="ar" style="font-size:calc(var(--ar-size)*.85)">${example.html}</div><div class="de">${h(example.de)}</div>` : ""}
        ${gradeButtons(card)}`
        : `<button class="btn primary block" data-act="show">Bedeutung zeigen</button>`}
    </div>`;
  }
  async function exampleFor(w) {
    const v = await verse(w.ex);
    const meta = await surahMeta(Number(w.ex.split(":")[0]));
    const toks = tokens(v.t);
    const idx = toks.findIndex((t) => plain(t.word) === plain(w.ar));
    return { name: meta.name, de: v.de, html: verseHTML(v, { hl: idx }) };
  }

  async function wordSession(title, ids, isNew) {
    setTitle(title);
    const list = await words();
    const byId = new Map(list.map((w) => [w.id, w]));
    const queue = ids.slice();
    const st = { shown: false, done: 0 };
    async function draw() {
      if (!queue.length) {
        view.innerHTML = `<div class="empty"><div style="font-size:3rem">✓</div><p>${st.done ? `${st.done} Wörter geschafft!` : isNew ? "Für heute hast du genug neue Wörter gelernt. Morgen geht's weiter!" : "Gerade ist nichts fällig."}</p>
          <div class="btn-row"><a class="btn" href="#/words">Übersicht</a><a class="btn primary" href="#/words/quiz">Quiz</a></div></div>`;
        return;
      }
      const w = byId.get(queue[0]);
      const ex = st.shown ? await exampleFor(w) : null;
      view.innerHTML = `<div class="row small muted" style="margin-bottom:8px"><span>${isNew ? "Neues Wort" : "Wiederholen"}</span><span class="spacer"></span><span>${queue.length} übrig</span></div>${wordCard(w, st.shown, S.state.words[w.id], ex)}`;
    }
    view.onclick = (e) => {
      const t = e.target.closest("[data-act],[data-grade]");
      if (!t) return;
      if (t.dataset.act === "show") st.shown = true;
      if (t.dataset.grade) {
        const g = Number(t.dataset.grade);
        const id = queue.shift();
        S.gradeWord(id, g);
        if (g === 1) queue.push(id); else st.done++;
        st.shown = false;
      }
      draw();
    };
    await draw();
  }

  route(/^\/words\/new$/, async () => {
    const list = await words();
    const left = Math.max(0, S.state.settings.newWordsPerDay - S.newWordsToday());
    const ids = list.filter((w) => !S.state.words[w.id]).slice(0, left).map((w) => w.id);
    await wordSession("Neue Wörter", ids, true);
  }, { tab: "words", parent: "#/words" });

  route(/^\/words\/review$/, async () => {
    const ids = S.due(S.state.words).map(Number).sort((a, b) => S.state.words[a].due - S.state.words[b].due);
    await wordSession("Wörter wiederholen", ids, false);
  }, { tab: "words", parent: "#/words" });

  route(/^\/words\/quiz$/, async () => {
    setTitle("Wörter-Quiz");
    const list = await words();
    const learned = list.filter((w) => S.state.words[w.id]);
    const pool = learned.length >= 8 ? learned : list.slice(0, 40);
    const qs = shuffle(pool).slice(0, 10).map((w) => {
      const wrong = shuffle(list.slice(0, 300).filter((x) => x.en.toLowerCase() !== w.en.toLowerCase())).slice(0, 3);
      return { w, opts: shuffle([w.en, ...new Set(wrong.map((x) => x.en))].slice(0, 4)) };
    });
    const st = { k: 0, score: 0, answered: null };
    function draw() {
      if (st.k >= qs.length) {
        view.innerHTML = `<div class="card center"><h2>${st.score} / ${qs.length} richtig</h2>${learned.length < 8 ? `<p class="muted small">Tipp: Lerne erst ein paar neue Wörter – dann kommen im Quiz deine Wörter dran.</p>` : ""}<div class="btn-row"><a class="btn" href="#/words">Übersicht</a><button class="btn primary" data-act="again">Neues Quiz</button></div></div>`;
        return;
      }
      const q = qs[st.k];
      view.innerHTML = `<div class="progress-dots">${qs.map((_, i) => `<i class="${i < st.k ? "done" : ""}"></i>`).join("")}</div>
        <div class="card center"><p class="small"><b>Was bedeutet dieses Wort?</b></p><div class="ar center" style="font-size:3rem;line-height:1.8">${h(q.w.ar)}</div>
        <div class="options">${q.opts.map((o, i) => {
          let cls = "opt";
          if (st.answered !== null) { if (o === q.w.en) cls += " right"; else if (i === st.answered) cls += " wrong"; }
          return `<button class="${cls}" data-opt="${i}">${h(o)}</button>`;
        }).join("")}</div>
        ${st.answered !== null ? `<p class="muted small">${h(q.w.tr)} · ${q.w.n}× im Koran</p><button class="btn primary block" data-act="next">Weiter</button>` : ""}</div>`;
    }
    view.onclick = (e) => {
      const t = e.target.closest("[data-act],[data-opt]");
      if (!t) return;
      if (t.dataset.opt && st.answered === null) {
        st.answered = Number(t.dataset.opt);
        if (qs[st.k].opts[st.answered] === qs[st.k].w.en) st.score++;
        S.logActivity(); S.save();
      }
      if (t.dataset.act === "next") { st.k++; st.answered = null; }
      if (t.dataset.act === "again") { render(); return; }
      draw();
    };
    draw();
  }, { tab: "words", parent: "#/words" });

  /* ---------- Wissen über den Koran ---------- */
  const W = window.WISSEN;
  const MASTERS = [
    { id: "meister", group: "koran", title: "Meister: Koran", sub: "Gemischte Fragen über den Koran", art: "numbers", color: "#b88a2e" },
    { id: "meister2", group: "menschen", title: "Meister: Menschen", sub: "Gemischte Fragen über Propheten, Gefährten und Gelehrte", art: "books", color: "#6b3fa0" },
  ];
  const LEVELS = W.groups.flatMap(([g]) => W.cats.filter((c) => c.group === g).concat(MASTERS.filter((m) => m.group === g)));
  const starsHTML = (n) => `<span class="stars">${[1, 2, 3].map((i) => (i <= n ? "★" : `<span class="off">★</span>`)).join("")}</span>`;
  const levelStars = (id) => (S.state.quiz || {})[id] || 0;
  // In jedem Abschnitt ist das erste Level offen; danach schaltet ein Stern das nächste frei.
  const unlocked = (i) => i === 0 || LEVELS[i - 1].group !== LEVELS[i].group || levelStars(LEVELS[i - 1].id) > 0;
  const isMaster = (l) => l.id.startsWith("meister");

  route(/^\/wissen$/, async () => {
    setTitle("Wissen");
    const total = LEVELS.reduce((a, l) => a + levelStars(l.id), 0);
    view.innerHTML = `
      <div class="hero"><div class="art">${W.art.hira}</div><div class="over"><h2>Wissen</h2><div class="small">Über den Koran und die Menschen im Islam – mit Quellen</div></div></div>
      <div class="grid2">
        <a class="tile primary" href="#/wissen/reise"><div class="big">★ ${total}/${LEVELS.length * 3}</div><div class="lbl">Quiz-Reise mit ${LEVELS.length} Leveln</div></a>
        <a class="tile" href="#/wissen/blitz"><div class="big">⚡ ${S.state.blitzBest || 0}</div><div class="lbl">Blitzrunde: Wahr oder falsch? (Rekord)</div></a>
      </div>
      ${W.groups.map(([g, label]) => `<div class="section-title">${h(label)}</div>
      <div class="grid2">${W.cats.filter((c) => c.group === g).map((c) => `<a class="cat-tile" href="#/wissen/k/${c.id}"><div class="art">${W.art[c.art]}</div><div class="cap"><b>${h(c.title)}</b><span>${c.facts.length} Karten · ${c.quiz.length} Fragen</span></div></a>`).join("")}</div>`).join("")}
      <p class="notice">Jede Karte nennt ihre Quelle: Koranvers, Hadith-Sammlung (z. B. Sahih al-Bukhari) oder „gezählt im Tanzil-Text“ – diese Zahlen wurden direkt im geprüften Koran-Text dieser App nachgezählt.</p>`;
  }, { tab: "wissen" });

  route(/^\/wissen\/k\/([a-z]+)$/, async (m) => {
    const c = W.cats.find((x) => x.id === m[1]);
    if (!c) { location.hash = "#/wissen"; return; }
    setTitle(c.title);
    view.innerHTML = `<div class="hero"><div class="art">${W.art[c.art]}</div><div class="over"><h2>${h(c.title)}</h2><div class="small">${h(c.sub)}</div></div></div>
      ${c.facts.map(([t, txt, src]) => `<div class="card fact" style="--c:${c.color}"><h3>${h(t)}</h3><p>${h(txt)}</p><div class="src">${h(src)}</div></div>`).join("")}
      <a class="btn primary block" href="#/wissen/play/${c.id}">Quiz zu diesem Thema</a>`;
  }, { tab: "wissen", parent: "#/wissen" });

  route(/^\/wissen\/reise$/, async () => {
    setTitle("Quiz-Reise");
    view.innerHTML = `<p class="muted">Löse ein Level mit mindestens einem Stern, um das nächste freizuschalten. Du hast pro Level 3 Herzen ♥.</p>
      ${W.groups.map(([g, label]) => `<div class="section-title">${h(label)}</div><div class="levels">${LEVELS.map((l, i) => {
        if (l.group !== g) return "";
        const open = unlocked(i);
        const nr = LEVELS.slice(0, i + 1).filter((x) => x.group === g).length;
        return `<a class="level ${open ? "" : "locked"}" href="#/wissen/play/${l.id}"><span class="thumb">${W.art[l.art]}</span><span class="li-main"><span class="t">Level ${nr}: ${h(l.title)}</span><span class="s">${open ? h(l.sub) : "🔒 Noch gesperrt"}</span>${starsHTML(levelStars(l.id))}</span></a>`;
      }).join("")}</div>`).join("")}`;
  }, { tab: "wissen", parent: "#/wissen" });

  route(/^\/wissen\/play\/([a-z0-9]+)$/, async (m) => {
    const idx = LEVELS.findIndex((l) => l.id === m[1]);
    if (idx < 0) { location.hash = "#/wissen"; return; }
    const lvl = LEVELS[idx];
    setTitle(lvl.title);
    const pool = isMaster(lvl) ? W.cats.filter((c) => c.group === lvl.group).flatMap((c) => c.quiz) : lvl.quiz;
    const qs = shuffle(pool).slice(0, isMaster(lvl) ? 12 : 10).map(([q, opts, right, why]) => {
      const o = shuffle(opts.map((t, i) => ({ t, ok: i === right })));
      return { q, o, why };
    });
    const st = { k: 0, hearts: 3, wrong: 0, answered: null };
    function draw() {
      if (st.hearts <= 0) {
        view.innerHTML = `<div class="card center"><div class="art">${W.art[lvl.art]}</div><h2 style="margin-top:12px">Keine Herzen mehr</h2><p>Kein Problem – lies die Wissenskarten und versuch es nochmal!</p>
          <div class="btn-row">${!isMaster(lvl) ? `<a class="btn" href="#/wissen/k/${lvl.id}">Karten lesen</a>` : ""}<button class="btn primary" data-act="again">Nochmal</button></div></div>`;
        return;
      }
      if (st.k >= qs.length) {
        const stars = st.wrong === 0 ? 3 : st.wrong === 1 ? 2 : 1;
        S.setLevelStars(lvl.id, stars);
        const next = LEVELS[idx + 1] && LEVELS[idx + 1].group === lvl.group ? LEVELS[idx + 1] : null;
        view.innerHTML = `<div class="card center"><div class="art">${W.art[lvl.art]}</div>
          <h2 style="margin-top:12px">Level geschafft! Mā shāʾ Allāh</h2><div style="font-size:2rem">${starsHTML(stars)}</div>
          <p>${qs.length - st.wrong} von ${qs.length} richtig</p>
          <div class="btn-row"><button class="btn" data-act="again">Nochmal</button>${next ? `<a class="btn primary" href="#/wissen/play/${next.id}">Nächstes Level</a>` : `<a class="btn primary" href="#/wissen/reise">Übersicht</a>`}</div></div>`;
        return;
      }
      const q = qs[st.k];
      view.innerHTML = `<div class="row" style="margin-bottom:8px"><span class="hearts">${"♥".repeat(st.hearts)}<span style="opacity:.25">${"♥".repeat(3 - st.hearts)}</span></span><span class="spacer"></span><span class="small muted">Frage ${st.k + 1} / ${qs.length}</span></div>
        <div class="progress-dots">${qs.map((_, i) => `<i class="${i < st.k ? "done" : ""}"></i>`).join("")}</div>
        <div class="card"><p style="font-size:1.1rem;font-weight:600;margin-top:0">${h(q.q)}</p>
          <div class="options">${q.o.map((o, i) => {
            let cls = "opt";
            if (st.answered !== null) { if (o.ok) cls += " right"; else if (i === st.answered) cls += " wrong"; }
            return `<button class="${cls}" data-opt="${i}">${h(o.t)}</button>`;
          }).join("")}</div>
          ${st.answered !== null ? `<p class="src" style="margin-top:12px">${h(q.why)}</p><button class="btn primary block" style="margin-top:10px" data-act="next">Weiter</button>` : ""}</div>`;
    }
    view.onclick = (e) => {
      const t = e.target.closest("[data-act],[data-opt]");
      if (!t) return;
      if (t.dataset.opt && st.answered === null) {
        st.answered = Number(t.dataset.opt);
        if (!qs[st.k].o[st.answered].ok) { st.wrong++; st.hearts--; }
      }
      if (t.dataset.act === "next") { st.k++; st.answered = null; }
      if (t.dataset.act === "again") { render(); return; }
      draw();
    };
    draw();
  }, { tab: "wissen", parent: "#/wissen/reise" });

  route(/^\/wissen\/blitz$/, async () => {
    setTitle("Blitzrunde");
    const SECONDS = 60;
    const st = { running: false, left: SECONDS, score: 0, list: [], i: 0, mistakes: [], timer: null };
    function stop() { if (st.timer) { clearInterval(st.timer); st.timer = null; } }
    function draw() {
      if (!st.running && st.left === SECONDS) {
        view.innerHTML = `<div class="card center"><div class="art">${W.art.lamp}</div><h2 style="margin-top:12px">⚡ Wahr oder falsch?</h2>
          <p>Du hast ${SECONDS} Sekunden. Beantworte so viele Aussagen über den Koran wie möglich.</p><p class="muted small">Dein Rekord: ${S.state.blitzBest || 0}</p>
          <button class="btn primary block" data-act="start">Los geht's</button></div>`;
        return;
      }
      if (!st.running) {
        const rec = st.score > 0 && st.score >= (S.state.blitzBest || 0);
        view.innerHTML = `<div class="card center"><h2>${st.score} richtig ${rec ? "– neuer Rekord! 🎉" : ""}</h2><p class="muted small">Rekord: ${S.state.blitzBest || 0}</p>
          ${st.mistakes.length ? `<div style="text-align:left"><p class="small"><b>Das solltest du dir merken:</b></p>${st.mistakes.map((x) => `<p class="small">• ${h(x[0])}<br><span class="muted">${h(x[2])}</span></p>`).join("")}</div>` : "<p>Keine Fehler – sehr stark!</p>"}
          <div class="btn-row"><a class="btn" href="#/wissen">Zurück</a><button class="btn primary" data-act="start">Nochmal</button></div></div>`;
        return;
      }
      const s = st.list[st.i % st.list.length];
      view.innerHTML = `<div class="row" style="margin-bottom:6px"><b>⚡ ${st.score}</b><span class="spacer"></span><span class="small muted">${st.left} s</span></div>
        <div class="timer"><i style="width:${(100 * st.left) / SECONDS}%"></i></div>
        <div class="card" id="bcard"><div class="statement">${h(s[0])}</div>
        <div class="tf-btns"><button class="g1" data-tf="0">✗ Falsch</button><button class="g3" data-tf="1">✓ Wahr</button></div></div>`;
    }
    function tick() {
      st.left--;
      const bar = view.querySelector(".timer i");
      if (st.left <= 0) { stop(); st.running = false; st.left = 0; S.setBlitz(st.score); draw(); return; }
      if (bar) { bar.style.width = `${(100 * st.left) / SECONDS}%`; const lab = view.querySelector(".row .muted"); if (lab) lab.textContent = `${st.left} s`; }
    }
    view.onclick = (e) => {
      const t = e.target.closest("[data-act],[data-tf]");
      if (!t) return;
      if (t.dataset.act === "start") {
        stop();
        Object.assign(st, { running: true, left: SECONDS, score: 0, list: shuffle(W.tf), i: 0, mistakes: [] });
        st.timer = setInterval(tick, 1000);
        draw();
        return;
      }
      if (t.dataset.tf && st.running) {
        const s = st.list[st.i % st.list.length];
        const ok = (t.dataset.tf === "1") === s[1];
        if (ok) st.score++; else if (!st.mistakes.includes(s)) st.mistakes.push(s);
        st.i++;
        draw();
        const card = document.getElementById("bcard");
        if (card) card.classList.add(ok ? "flash-ok" : "flash-bad");
      }
    };
    draw();
    return stop;
  }, { tab: "wissen", parent: "#/wissen" });

  /* ---------- Mehr: Fortschritt, Einstellungen, Sicherung ---------- */
  route(/^\/more$/, async () => {
    setTitle("Mehr");
    const st = S.state;
    const vCards = Object.values(st.verses);
    const strong = vCards.filter((c) => c.ivl >= 21).length;
    const days = [];
    for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(st.days[S.dateStr(d)] || 0); }
    const max = Math.max(1, ...days);
    view.innerHTML = `
      <div class="section-title">Fortschritt</div>
      <div class="card">
        <table class="t">
          <tr><td>Verse im Wiederholen</td><td style="text-align:right"><b>${vCards.length}</b></td></tr>
          <tr><td>davon sicher (≥ 3 Wochen Abstand)</td><td style="text-align:right"><b>${strong}</b></td></tr>
          <tr><td>Wörter gelernt</td><td style="text-align:right"><b>${Object.keys(st.words).length}</b></td></tr>
          <tr><td>Tage am Stück</td><td style="text-align:right"><b>${S.streak()}</b></td></tr>
        </table>
        <p class="muted small" style="margin-top:12px">Letzte 14 Tage</p>
        <div style="display:flex;align-items:flex-end;gap:4px;height:60px">${days.map((d) => `<div title="${d}" style="flex:1;background:${d ? "var(--brand)" : "var(--line)"};height:${Math.max(4, (60 * d) / max)}px;border-radius:3px"></div>`).join("")}</div>
      </div>

      <div class="section-title">Einstellungen</div>
      <div class="card">
        <label class="small">Größe der arabischen Schrift</label>
        <input type="range" min="1.3" max="3" step="0.1" value="${st.settings.arSize}" id="arSize">
        <div class="ar center">بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</div>
        <label class="small">Neue Wörter pro Tag: <b id="nwv">${st.settings.newWordsPerDay}</b></label>
        <input type="range" min="5" max="30" step="5" value="${st.settings.newWordsPerDay}" id="nw">
      </div>

      <div class="section-title">Datensicherung</div>
      <div class="card">
        <p class="small muted">Dein Fortschritt ist nur auf diesem Gerät gespeichert. Speichere ab und zu eine Sicherung (z. B. in Dateien/iCloud).</p>
        <div class="btn-row"><button class="btn" data-act="export">Sicherung speichern</button><label class="btn">Sicherung laden<input type="file" accept="application/json,.json" id="imp" hidden></label></div>
        <button class="btn block" style="margin-top:8px;color:var(--danger)" data-act="reset">Alles zurücksetzen</button>
      </div>

      <div class="section-title">Info</div>
      <ul class="list">
        <li><a href="#/about"><span class="num">i</span><span class="li-main"><span class="t">Quellen & Echtheit des Textes</span><span class="s">Woher der Koran-Text kommt und wie er geprüft wurde</span></span></a></li>
        <li><a href="#/help"><span class="num">?</span><span class="li-main"><span class="t">Als App installieren</span><span class="s">Zum Startbildschirm hinzufügen</span></span></a></li>
      </ul>`;
    view.oninput = (e) => {
      if (e.target.id === "arSize") { st.settings.arSize = Number(e.target.value); S.save(); applySettings(); }
      if (e.target.id === "nw") { st.settings.newWordsPerDay = Number(e.target.value); document.getElementById("nwv").textContent = e.target.value; S.save(); }
    };
    view.onchange = async (e) => {
      if (e.target.id !== "imp" || !e.target.files[0]) return;
      try {
        S.importJSON(await e.target.files[0].text());
        await render();
        notify("Sicherung geladen.");
      } catch (err) { notify("Diese Datei ist keine gültige Sicherung."); }
    };
    view.onclick = async (e) => {
      const t = e.target.closest("[data-act]");
      if (!t) return;
      if (t.dataset.act === "export") {
        const name = `hifz-sicherung-${S.dateStr()}.json`;
        const blob = new Blob([S.exportJSON()], { type: "application/json" });
        const file = new File([blob], name, { type: "application/json" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try { await navigator.share({ files: [file], title: name }); return; } catch (err) { if (err.name === "AbortError") return; }
        }
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob); a.download = name; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      }
      if (t.dataset.act === "reset") ask("Wirklich den ganzen Fortschritt löschen?", "Löschen", () => { S.reset(); render(); });
    };
  }, { tab: "more" });

  route(/^\/about$/, async () => {
    setTitle("Quellen & Echtheit");
    const lic = await fetch("data/LICENSE-TANZIL.txt").then((r) => r.text()).catch(() => "");
    view.innerHTML = `
      <div class="card"><h2>Koran-Text</h2>
        <p>Der arabische Text ist der <b>Tanzil Quran Text (Uthmani, Version 1.1)</b> von <a href="https://tanzil.net" target="_blank" rel="noopener">tanzil.net</a>. Er entspricht dem <b>Medina-Mushaf</b> des König-Fahd-Komplexes (Lesart Ḥafṣ ʿan ʿĀṣim) und wird von Fachleuten des Tanzil-Projekts geprüft und überwacht.</p>
        <p>Der Text wird in dieser App <b>unverändert</b> angezeigt.</p>
        <h3>Gegenprüfung</h3>
        <p>Beim Erstellen der App wurde jeder der 6236 Verse automatisch mit einer zweiten, unabhängigen Quelle verglichen (<a href="https://quran.com" target="_blank" rel="noopener">Quran.com</a>). Alle Buchstaben, Vokalzeichen (Harakat) und Waqf-Zeichen stimmen überein. Der einzige Unterschied: Quran.com fügt das Zeichen ۞ (Beginn eines Hizb-Viertels) ein – das ist eine Einteilungsmarke, kein Teil des Textes.</p>
      </div>
      <div class="card"><h2>Deutsche Bedeutung</h2><p>Übersetzung von <b>A. S. F. Bubenheim und N. Elyas</b>, herausgegeben vom König-Fahd-Komplex in Medina; Text über tanzil.net. Eine Übersetzung gibt nur die Bedeutung wieder und ist nicht der Koran selbst.</p></div>
      <div class="card"><h2>Weitere Daten</h2>
        <p><b>Tajweed-Farben, Wort-für-Wort-Bedeutungen (Englisch), Juz/Seite:</b> Quran.com. Die Wortbedeutungen wurden über die Buchstaben eindeutig den Wörtern des Tanzil-Textes zugeordnet.</p>
        <p><b>Schrift:</b> Amiri Quran (SIL Open Font License).</p></div>
      <div class="card"><h2>Hinweis</h2><p>Diese App ist ein Lernhilfsmittel und ersetzt keinen Lehrer. Lass deine Rezitation am besten von einem Imam oder Qāriʾ prüfen. Wenn dir ein Fehler auffällt, melde ihn bitte.</p></div>
      <div class="card"><h2>Tanzil-Lizenz</h2><pre style="white-space:pre-wrap;font-size:.75rem">${h(lic)}</pre></div>`;
  }, { tab: "more", parent: "#/more" });

  route(/^\/help$/, async () => {
    setTitle("Als App installieren");
    view.innerHTML = `
      <div class="card"><h2>iPhone (Safari)</h2><ol><li>Diese Seite in <b>Safari</b> öffnen.</li><li>Unten auf das <b>Teilen</b>-Symbol (Quadrat mit Pfeil) tippen.</li><li><b>„Zum Home-Bildschirm“</b> wählen.</li></ol></div>
      <div class="card"><h2>Android (Chrome)</h2><ol><li>Oben rechts auf <b>⋮</b> tippen.</li><li><b>„App installieren“</b> oder „Zum Startbildschirm hinzufügen“.</li></ol></div>
      <p class="muted small">Danach funktioniert die App auch ohne Internet (Suren, die du einmal geöffnet hast, sowie Juz ʿAmma).</p>`;
  }, { tab: "more", parent: "#/more" });

  /* ---------- Start ---------- */
  window.addEventListener("hashchange", render);
  render();

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
