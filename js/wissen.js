/* Inhalte für den Bereich „Wissen“: Wissenskarten, Quizfragen, Wahr/Falsch.
   Jede Angabe hat eine Quelle. Zahlen mit „gezählt“ wurden direkt im Tanzil-Text
   (Medina-Mushaf, Ḥafṣ) nachgezählt. */
(function () {
  "use strict";

  const art = {
    hira: `<svg viewBox="0 0 200 110" aria-hidden="true"><defs><linearGradient id="gh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14254a"/><stop offset="1" stop-color="#3b3f7a"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#ffe9a8"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient></defs><rect width="200" height="110" fill="url(#gh)"/><g fill="#fff"><circle cx="20" cy="18" r="1.2"/><circle cx="48" cy="30" r="1"/><circle cx="90" cy="12" r="1.4"/><circle cx="130" cy="26" r="1"/><circle cx="182" cy="14" r="1.3"/><circle cx="160" cy="40" r="1"/></g><path d="M160 14a12 12 0 1 0 9 20 10 10 0 1 1-9-20z" fill="#f3d27a"/><path d="M0 110 L40 70 L70 82 L105 38 L140 78 L170 64 L200 90 L200 110Z" fill="#6b4a32"/><path d="M0 110 L30 92 L80 98 L120 86 L160 96 L200 104 L200 110Z" fill="#4a3324"/><circle cx="104" cy="66" r="22" fill="url(#glow)"/><path d="M96 74 q8-14 16 0z" fill="#ffd97a"/></svg>`,
    scroll: `<svg viewBox="0 0 200 110" aria-hidden="true"><rect width="200" height="110" fill="#e9f3ee"/><rect x="38" y="20" width="110" height="72" rx="4" fill="#f6e7c1" stroke="#c9a768" stroke-width="2"/><rect x="30" y="16" width="14" height="80" rx="7" fill="#b98b4e"/><rect x="142" y="16" width="14" height="80" rx="7" fill="#b98b4e"/><g stroke="#8a6a3a" stroke-width="2.5" stroke-linecap="round"><line x1="58" y1="36" x2="128" y2="36"/><line x1="66" y1="48" x2="128" y2="48"/><line x1="58" y1="60" x2="120" y2="60"/><line x1="74" y1="72" x2="128" y2="72"/></g><path d="M150 96 L182 30 q6 2 4 8 L156 98z" fill="#0f5b4b"/><circle cx="176" cy="96" r="9" fill="#1f2a27"/><rect x="170" y="84" width="12" height="6" rx="2" fill="#1f2a27"/></svg>`,
    numbers: `<svg viewBox="0 0 200 110" aria-hidden="true"><rect width="200" height="110" fill="#fdf1e2"/><path d="M100 30 C80 20 50 20 30 26 L30 92 C50 86 80 86 100 96Z" fill="#0f5b4b"/><path d="M100 30 C120 20 150 20 170 26 L170 92 C150 86 120 86 100 96Z" fill="#14735f"/><path d="M100 34 C82 26 56 26 38 30 L38 86 C56 82 82 82 100 90Z" fill="#fffaf0"/><path d="M100 34 C118 26 144 26 162 30 L162 86 C144 82 118 82 100 90Z" fill="#fffaf0"/><text x="69" y="64" font-size="18" text-anchor="middle" fill="#b88a2e" font-weight="700">114</text><text x="131" y="64" font-size="16" text-anchor="middle" fill="#b88a2e" font-weight="700">6236</text><g fill="#e8a33d"><path d="M20 14 l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/><path d="M180 12 l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g></svg>`,
    ark: `<svg viewBox="0 0 200 110" aria-hidden="true"><rect width="200" height="110" fill="#cfe8f5"/><circle cx="160" cy="26" r="14" fill="#f6c453"/><path d="M50 62 L150 62 L136 84 L64 84Z" fill="#8a5a35"/><rect x="78" y="44" width="44" height="18" rx="2" fill="#b07a4c"/><rect x="88" y="50" width="8" height="6" fill="#f6e7c1"/><rect x="104" y="50" width="8" height="6" fill="#f6e7c1"/><path d="M0 84 q12-8 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 V110 H0Z" fill="#2b7bb0"/><path d="M0 94 q12-8 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 V110 H0Z" fill="#1d5f8c"/><path d="M30 30 q4-6 8 0 q4-6 8 0" stroke="#4a5" stroke-width="2" fill="none"/></svg>`,
    lamp: `<svg viewBox="0 0 200 110" aria-hidden="true"><rect width="200" height="110" fill="#2a1f3d"/><g fill="#f3d27a"><circle cx="30" cy="20" r="1.5"/><circle cx="60" cy="40" r="1"/><circle cx="160" cy="18" r="1.5"/><circle cx="178" cy="50" r="1"/><circle cx="140" cy="44" r="1"/></g><line x1="100" y1="0" x2="100" y2="22" stroke="#c9a768" stroke-width="2"/><path d="M84 30 L116 30 L110 22 L90 22Z" fill="#c9a768"/><path d="M82 30 L118 30 L124 70 Q100 86 76 70Z" fill="#0f7a63"/><path d="M90 36 L110 36 L114 66 Q100 76 86 66Z" fill="#ffe2a0"/><circle cx="100" cy="56" r="26" fill="#ffe2a0" opacity=".18"/><path d="M92 80 L108 80 L104 90 L96 90Z" fill="#c9a768"/><path d="M40 70a14 14 0 1 0 10 24 11 11 0 1 1-10-24z" fill="#f3d27a"/></svg>`,
  };

  const S = (s) => s; // nur zur Lesbarkeit

  const cats = [
    {
      id: "offenbarung", title: "Die Offenbarung", sub: "Wann, wo und wie der Koran herabkam", art: "hira", color: "#3b3f7a",
      facts: [
        ["Die erste Offenbarung", "Die ersten Verse waren der Anfang von Sure al-ʿAlaq (96:1–5): „Lies im Namen deines Herrn …“. Der Engel Jibrīl brachte sie dem Propheten ﷺ in der Höhle Ḥirāʾ auf einem Berg bei Mekka.", "Sahih al-Bukhari 3"],
        ["Im Monat Ramadan", "Der Koran wurde im Monat Ramadan herabgesandt – in der Nacht der Bestimmung (Laylat al-Qadr), die besser ist als tausend Monate.", "Koran 2:185, 97:1–3"],
        ["Etwa 23 Jahre lang", "Der Koran kam nicht auf einmal, sondern Stück für Stück über etwa 23 Jahre: rund 13 Jahre in Mekka und 10 Jahre in Medina. Der Prophet ﷺ war beim Beginn 40 Jahre alt.", "Sahih al-Bukhari (Bericht von Ibn ʿAbbās); Koran 17:106, 25:32"],
        ["Durch den Engel Jibrīl", "Jibrīl (Gabriel) brachte die Offenbarung. Der Koran nennt ihn auch „der vertrauenswürdige Geist“ (ar-Rūḥ al-Amīn).", "Koran 2:97, 26:193–194"],
        ["Auf Arabisch", "Allah sandte den Koran in klarer arabischer Sprache herab.", "Koran 12:2, 26:195"],
        ["Wiederholung im Ramadan", "Jibrīl ging den Koran jedes Jahr im Ramadan mit dem Propheten ﷺ durch – in seinem letzten Lebensjahr zweimal.", "Sahih al-Bukhari 4998"],
        ["Die letzten Offenbarungen", "Welcher Vers als letzter kam, darüber haben die Gelehrten verschiedene Meinungen. Nach Ibn ʿAbbās waren es die Verse über Zinsen (Ribā, 2:278–281). Der Vers „Heute habe ich euch eure Religion vervollkommnet“ (5:3) kam am Tag von ʿArafa bei der Abschiedswallfahrt.", "Sahih al-Bukhari 4544 und 45"],
        ["Mekka und Medina", "Nach der Einteilung im Medina-Mushaf gibt es 86 mekkanische und 28 medinensische Suren. Mekkanisch = vor der Hidschra offenbart, medinensisch = danach.", "Medina-Mushaf (Angaben über Quran.com)"],
      ],
      quiz: [
        ["Welche Verse wurden zuerst offenbart?", ["Sure al-ʿAlaq 96:1–5", "Sure al-Fātiḥa", "Āyat al-Kursī", "Sure al-Ikhlāṣ"], 0, "„Lies im Namen deines Herrn …“ – Sahih al-Bukhari 3."],
        ["Wo kam die erste Offenbarung?", ["In der Höhle Ḥirāʾ", "In der Kaaba", "In Medina", "Auf dem Berg ʿArafa"], 0, "In der Höhle Ḥirāʾ bei Mekka – Sahih al-Bukhari 3."],
        ["In welchem Monat wurde der Koran herabgesandt?", ["Ramadan", "Dhul-Ḥiddscha", "Muḥarram", "Schaʿbān"], 0, "Koran 2:185."],
        ["Wie lange dauerte die Offenbarung ungefähr?", ["23 Jahre", "10 Jahre", "40 Jahre", "7 Jahre"], 0, "13 Jahre in Mekka, 10 in Medina."],
        ["Welcher Engel brachte die Offenbarung?", ["Jibrīl", "Mīkāʾīl", "Isrāfīl", "Mālik"], 0, "Koran 2:97."],
        ["Wie alt war der Prophet ﷺ bei der ersten Offenbarung?", ["40 Jahre", "25 Jahre", "33 Jahre", "50 Jahre"], 0, "Sahih al-Bukhari (Ibn ʿAbbās)."],
        ["Wie oft ging Jibrīl den Koran im letzten Lebensjahr des Propheten ﷺ durch?", ["Zweimal", "Einmal", "Dreimal", "Gar nicht"], 0, "Sahih al-Bukhari 4998."],
        ["Wie viele Suren sind laut Medina-Mushaf mekkanisch?", ["86", "28", "57", "100"], 0, "86 mekkanisch, 28 medinensisch."],
        ["Welcher Vers kam am Tag von ʿArafa bei der Abschiedswallfahrt?", ["„Heute habe ich euch eure Religion vervollkommnet“ (5:3)", "Āyat al-Kursī (2:255)", "„Lies!“ (96:1)", "Der Lichtvers (24:35)"], 0, "Sahih al-Bukhari 45."],
      ],
    },
    {
      id: "sammlung", title: "Sammlung & Schrift", sub: "Wie der Koran bewahrt und aufgeschrieben wurde", art: "scroll", color: "#8a6a3a",
      facts: [
        ["Im Herzen und auf Schreibmaterial", "Schon zur Zeit des Propheten ﷺ lernten viele Gefährten den Koran auswendig. Schreiber wie Zayd ibn Thābit schrieben ihn auf Palmblattstiele, flache Steine und andere Materialien.", "Sahih al-Bukhari 4986"],
        ["Abū Bakr sammelt den Koran", "Nach der Schlacht von Yamāma, in der viele Koranträger starben, ließ der Kalif Abū Bakr auf Rat von ʿUmar den Koran in einem Buch sammeln. Zayd ibn Thābit übernahm die Aufgabe. Diese Blätter waren später bei ʿUmar und dann bei Ḥafṣa.", "Sahih al-Bukhari 4986"],
        ["ʿUthmān verschickt Abschriften", "Der Kalif ʿUthmān ließ von diesen Blättern Abschriften (Maṣāḥif) anfertigen – im Dialekt der Quraysch – und in die großen Städte schicken. Daran arbeiteten Zayd ibn Thābit, ʿAbdullāh ibn az-Zubair, Saʿīd ibn al-ʿĀṣ und ʿAbd ar-Raḥmān ibn al-Ḥārith.", "Sahih al-Bukhari 4987"],
        ["Die „uthmanische“ Schrift", "Die Schreibweise dieser Abschriften heißt Rasm ʿUthmānī. Der Medina-Mushaf – und auch der Text in dieser App – folgt dieser Schreibweise. Darum steht z. B. ٱلرَّحْمَـٰنِ mit kleinem Alif.", "Medina-Mushaf, Tanzil"],
        ["Punkte und Vokalzeichen", "Die ersten Abschriften hatten noch keine Punkte und Vokalzeichen. Sie wurden später ergänzt, damit auch Nicht-Araber richtig lesen. Der Text selbst wurde dabei nicht verändert.", "Koranwissenschaften (ʿUlūm al-Qurʾān)"],
        ["Allah schützt den Koran", "„Gewiss, Wir haben die Ermahnung herabgesandt, und Wir werden sie gewiss bewahren.“", "Koran 15:9"],
        ["Die Reihenfolge", "Die Suren stehen nicht in der Reihenfolge der Offenbarung. Die Reihenfolge der Verse innerhalb der Suren hat der Prophet ﷺ selbst festgelegt – darüber sind sich die Gelehrten einig.", "Konsens der Gelehrten"],
        ["Juz und Hizb", "Der Koran ist in 30 Juzʾ (Teile) und 60 Ḥizb eingeteilt. Das ist eine Lese-Einteilung, damit man z. B. in einem Monat den ganzen Koran liest – sie ist kein Teil der Offenbarung.", "Medina-Mushaf"],
      ],
      quiz: [
        ["Welcher Kalif ließ den Koran zuerst in einem Buch sammeln?", ["Abū Bakr", "ʿUthmān", "ʿAlī", "Muʿāwiya"], 0, "Sahih al-Bukhari 4986."],
        ["Wer übernahm die Sammlung unter Abū Bakr?", ["Zayd ibn Thābit", "Bilāl", "Abū Huraira", "Ibn Masʿūd"], 0, "Sahih al-Bukhari 4986."],
        ["Nach welcher Schlacht wurde der Koran gesammelt?", ["Yamāma", "Badr", "Uḥud", "Khandaq"], 0, "Viele Koranträger starben dort – Sahih al-Bukhari 4986."],
        ["Bei wem waren die gesammelten Blätter nach ʿUmar?", ["Ḥafṣa", "ʿĀʾischa", "Fāṭima", "Khadīdscha"], 0, "Sahih al-Bukhari 4986."],
        ["Welcher Kalif ließ Abschriften in die Städte schicken?", ["ʿUthmān", "Abū Bakr", "ʿUmar", "ʿAlī"], 0, "Sahih al-Bukhari 4987."],
        ["In welchem Dialekt wurden die uthmanischen Abschriften geschrieben?", ["Quraysch", "Tamīm", "Hudhail", "Ṭayyiʾ"], 0, "Sahih al-Bukhari 4987."],
        ["In wie viele Juzʾ ist der Koran eingeteilt?", ["30", "60", "114", "7"], 0, "30 Juzʾ, 60 Ḥizb."],
        ["Welcher Vers sagt, dass Allah den Koran bewahrt?", ["15:9", "2:255", "112:1", "1:1"], 0, "„… und Wir werden sie gewiss bewahren.“"],
      ],
    },
    {
      id: "zahlen", title: "Zahlen & Rekorde", sub: "Längste Sure, kürzester Vers & mehr", art: "numbers", color: "#b88a2e",
      facts: [
        ["114 Suren, 6236 Verse", "Der Koran hat 114 Suren und – nach der Zählung von Kūfa, die zur Lesart Ḥafṣ gehört – 6236 Verse.", "gezählt im Tanzil-Text"],
        ["Längste und kürzeste Sure", "Die längste Sure ist al-Baqara (286 Verse). Die kürzeste ist al-Kauthar (3 Verse, 10 Wörter). Auch al-ʿAṣr und an-Naṣr haben 3 Verse, sind aber länger.", "gezählt im Tanzil-Text"],
        ["Der längste Vers", "Der längste Vers ist 2:282, der „Vers der Schuld“ (Āyat ad-Dain), mit 128 Wörtern.", "gezählt im Tanzil-Text"],
        ["Verse aus einem Wort", "Manche Verse bestehen nur aus einem Wort, z. B. 55:64 مُدْهَآمَّتَانِ („dunkelgrün“) oder 103:1 وَٱلْعَصْرِ. Noch kürzer sind Verse aus einzelnen Buchstaben wie طه (20:1).", "gezählt im Tanzil-Text"],
        ["Rätselhafte Buchstaben", "29 Suren beginnen mit einzelnen Buchstaben wie الٓمٓ oder حمٓ (al-Ḥurūf al-Muqaṭṭaʿa). Ihre genaue Bedeutung kennt Allah.", "Medina-Mushaf"],
        ["Juz mit den meisten Versen", "Alle Juzʾ sind ungefähr gleich lang. Weil die Verse aber verschieden lang sind, hat Juz 30 die meisten Verse (564) und 37 Suren, Juz 6 die wenigsten Verse (110).", "gezählt im Tanzil-Text"],
        ["Basmala: 114-mal", "Jede Sure außer at-Tauba (9) beginnt mit der Basmala. Dafür steht sie in Sure an-Naml (27:30) zusätzlich mitten im Text – so kommt sie 114-mal vor.", "Koran 9:1, 27:30"],
        ["604 Seiten", "Der Medina-Mushaf hat 604 Seiten, jeder Juz ungefähr 20 Seiten.", "Medina-Mushaf"],
        ["Rund 77.400 Wörter", "Der Koran hat rund 77.400 Wörter (je nach Zählweise etwas unterschiedlich) und das Wort „Allah“ kommt rund 2.700-mal vor.", "gezählt im Tanzil-Text"],
      ],
      quiz: [
        ["Wie viele Suren hat der Koran?", ["114", "113", "120", "99"], 0, "114 Suren."],
        ["Wie viele Verse hat der Koran (Zählung von Kūfa)?", ["6236", "6666", "6000", "7000"], 0, "6236 – die oft gehörte Zahl 6666 ist nicht richtig."],
        ["Welche Sure ist die längste?", ["al-Baqara", "Āl ʿImrān", "an-Nisāʾ", "al-Kahf"], 0, "286 Verse."],
        ["Welche Sure ist die kürzeste?", ["al-Kauthar", "al-Ikhlāṣ", "al-Fātiḥa", "an-Nās"], 0, "3 Verse, 10 Wörter."],
        ["Welcher ist der längste Vers?", ["2:282 (Vers der Schuld)", "2:255 (Āyat al-Kursī)", "24:35 (Lichtvers)", "1:1"], 0, "2:282 mit 128 Wörtern."],
        ["Welche Sure beginnt nicht mit der Basmala?", ["at-Tauba", "al-Fātiḥa", "Yā-Sīn", "an-Naml"], 0, "Sure 9."],
        ["In welcher Sure steht die Basmala zusätzlich mitten im Text?", ["an-Naml", "al-Baqara", "Maryam", "Yūsuf"], 0, "27:30."],
        ["Wie viele Suren beginnen mit einzelnen Buchstaben?", ["29", "14", "7", "40"], 0, "z. B. الٓمٓ, حمٓ, يسٓ."],
        ["Welcher Juz hat die meisten Suren?", ["Juz 30", "Juz 1", "Juz 15", "Juz 29"], 0, "37 Suren (78–114)."],
        ["Wie viele Seiten hat der Medina-Mushaf?", ["604", "550", "700", "114"], 0, "604 Seiten."],
      ],
    },
    {
      id: "propheten", title: "Propheten & Geschichten", sub: "Wer im Koran genannt wird", art: "ark", color: "#2b7bb0",
      facts: [
        ["25 Propheten mit Namen", "Im Koran werden 25 Propheten namentlich genannt: Ādam, Idrīs, Nūḥ, Hūd, Ṣāliḥ, Ibrāhīm, Lūṭ, Ismāʿīl, Isḥāq, Yaʿqūb, Yūsuf, Ayyūb, Schuʿaib, Mūsā, Hārūn, Dhul-Kifl, Dāwūd, Sulaimān, Ilyās, al-Yasaʿ, Yūnus, Zakariyyā, Yaḥyā, ʿĪsā und Muhammad ﷺ. Es gab noch viele weitere Propheten (40:78).", "Koran; 40:78"],
        ["Muhammad ﷺ im Koran", "Der Name „Muhammad“ steht 4-mal im Koran (3:144, 33:40, 47:2, 48:29), dazu einmal „Aḥmad“ (61:6). Sure 47 trägt seinen Namen. In 33:40 heißt er „das Siegel der Propheten“.", "gezählt im Tanzil-Text"],
        ["Mūsā am häufigsten", "Kein Prophet wird so oft genannt wie Mūsā (Moses): 136-mal. Danach kommen u. a. Ibrāhīm (69), Nūḥ (43), Yūsuf (27), ʿĪsā (25) und Ādam (25).", "gezählt im Tanzil-Text"],
        ["Maryam", "Maryam ist die einzige Frau, die im Koran mit Namen genannt wird – 34-mal. Sure 19 ist nach ihr benannt.", "gezählt im Tanzil-Text"],
        ["Suren mit Prophetennamen", "Sechs Suren tragen den Namen eines Propheten: Yūnus (10), Hūd (11), Yūsuf (12), Ibrāhīm (14), Muhammad (47) und Nūḥ (71).", "Medina-Mushaf"],
        ["Die schönste Erzählung", "Die Geschichte von Yūsuf wird fast vollständig in einer einzigen Sure erzählt. Allah nennt sie „die schönste der Erzählungen“.", "Koran 12:3"],
        ["Geschichten in Sure al-Kahf", "Sure al-Kahf (18) erzählt vier Geschichten: die Leute der Höhle, der Besitzer der zwei Gärten, Mūsā und al-Khaḍir, und Dhul-Qarnain.", "Koran 18"],
        ["Jibrīl mit Namen", "Der Engel Jibrīl wird 3-mal mit Namen genannt (2:97, 2:98, 66:4).", "gezählt im Tanzil-Text"],
      ],
      quiz: [
        ["Wie oft steht der Name „Muhammad“ im Koran?", ["4-mal", "1-mal", "25-mal", "99-mal"], 0, "3:144, 33:40, 47:2, 48:29."],
        ["In welchem Vers wird der Prophet „Aḥmad“ genannt?", ["61:6", "1:1", "33:40", "112:1"], 0, "ʿĪsā verkündet einen Gesandten namens Aḥmad."],
        ["Welcher Prophet wird am häufigsten genannt?", ["Mūsā", "Ibrāhīm", "ʿĪsā", "Nūḥ"], 0, "136-mal."],
        ["Wie viele Propheten werden mit Namen genannt?", ["25", "12", "40", "124"], 0, "25 Propheten."],
        ["Welche Frau wird als einzige mit Namen genannt?", ["Maryam", "Āsiya", "Khadīdscha", "Ḥawwāʾ"], 0, "34-mal."],
        ["Welche Geschichte heißt „die schönste der Erzählungen“?", ["Die Geschichte von Yūsuf", "Die Arche von Nūḥ", "Die Leute der Höhle", "Die Geschichte von Lūṭ"], 0, "Koran 12:3."],
        ["Welcher Vers nennt Muhammad ﷺ „das Siegel der Propheten“?", ["33:40", "3:144", "48:29", "47:2"], 0, "Koran 33:40."],
        ["Welche Sure erzählt von Mūsā und al-Khaḍir?", ["al-Kahf", "Yūsuf", "Maryam", "Ṭā-Hā"], 0, "Koran 18:60–82."],
        ["Welche Sure ist NICHT nach einem Propheten benannt?", ["al-Kahf", "Yūnus", "Hūd", "Ibrāhīm"], 0, "al-Kahf = „die Höhle“."],
      ],
    },
    {
      id: "besonders", title: "Besondere Suren & Verse", sub: "Was die Sunna über sie sagt", art: "lamp", color: "#0f7a63",
      facts: [
        ["Die größte Sure", "Al-Fātiḥa ist die größte Sure im Koran – „die sieben oft wiederholten (Verse)“.", "Sahih al-Bukhari 4474; Koran 15:87"],
        ["Der größte Vers", "Āyat al-Kursī (2:255) ist der größte Vers im Buch Allahs.", "Sahih Muslim 810"],
        ["Ein Drittel des Korans", "Sure al-Ikhlāṣ (112) entspricht einem Drittel des Korans.", "Sahih al-Bukhari 5013"],
        ["Die letzten zwei Verse von al-Baqara", "Wer die letzten zwei Verse von Sure al-Baqara in der Nacht liest, dem genügen sie.", "Sahih al-Bukhari 5009"],
        ["Schutz vor dem Daddschāl", "Wer die ersten zehn Verse von Sure al-Kahf auswendig kann, wird vor dem Daddschāl geschützt.", "Sahih Muslim 809"],
        ["Sure al-Mulk", "Eine Sure von 30 Versen legt für ihren Leser Fürsprache ein, bis ihm vergeben wird: Sure al-Mulk (67).", "Sunan at-Tirmidhī 2891 (ḥasan)"],
        ["Laylat al-Qadr", "Die Nacht der Bestimmung ist besser als tausend Monate.", "Koran 97:3"],
        ["Sajda beim Lesen", "An 15 Stellen ist im Mushaf die Niederwerfung beim Lesen markiert (۩). Nach hanafitischer Lehre ist sie wājib, und es sind 14 Stellen (ohne 22:77).", "gezählt im Tanzil-Text; hanafitische Fiqh-Werke"],
      ],
      quiz: [
        ["Welche Sure ist die größte im Koran?", ["al-Fātiḥa", "al-Baqara", "Yā-Sīn", "al-Ikhlāṣ"], 0, "Sahih al-Bukhari 4474."],
        ["Welcher Vers ist der größte im Koran?", ["Āyat al-Kursī (2:255)", "2:282", "112:1", "1:1"], 0, "Sahih Muslim 810."],
        ["Welche Sure entspricht einem Drittel des Korans?", ["al-Ikhlāṣ", "al-Fātiḥa", "al-Kauthar", "an-Nās"], 0, "Sahih al-Bukhari 5013."],
        ["Welche Verse von al-Kahf schützen vor dem Daddschāl?", ["Die ersten zehn", "Die letzten zwei", "Vers 1 bis 3", "Die ganze Sure"], 0, "Sahih Muslim 809."],
        ["Welche Sure legt Fürsprache für ihren Leser ein?", ["al-Mulk", "al-Wāqiʿa", "ar-Raḥmān", "al-Kahf"], 0, "at-Tirmidhī 2891."],
        ["Laylat al-Qadr ist besser als …", ["tausend Monate", "hundert Jahre", "ein Jahr", "tausend Tage"], 0, "Koran 97:3."],
        ["Wie viele Sajda-Stellen sind im Medina-Mushaf markiert?", ["15", "7", "14", "30"], 0, "15 Stellen; nach hanafitischer Lehre 14."],
        ["Was genügt dem, der es nachts liest?", ["Die letzten zwei Verse von al-Baqara", "Sure al-Mulk", "Āyat an-Nūr", "Sure Yā-Sīn"], 0, "Sahih al-Bukhari 5009."],
      ],
    },
  ];

  // Wahr/Falsch für die Blitzrunde: [Aussage, wahr?, Erklärung]
  const tf = [
    ["Der Koran hat 114 Suren.", true, "Richtig: 114 Suren."],
    ["Der Koran hat 6666 Verse.", false, "Falsch: 6236 Verse (Zählung von Kūfa)."],
    ["Die erste Offenbarung war Sure al-Fātiḥa.", false, "Falsch: Es war 96:1–5 („Lies!“)."],
    ["Die erste Offenbarung kam in der Höhle Ḥirāʾ.", true, "Richtig – Sahih al-Bukhari 3."],
    ["Der Koran wurde im Ramadan herabgesandt.", true, "Richtig – Koran 2:185."],
    ["Die Offenbarung dauerte etwa 23 Jahre.", true, "Richtig: ca. 13 Jahre Mekka, 10 Jahre Medina."],
    ["Abū Bakr ließ den Koran zuerst in einem Buch sammeln.", true, "Richtig – Sahih al-Bukhari 4986."],
    ["ʿUthmān schickte Abschriften des Korans in die Städte.", true, "Richtig – Sahih al-Bukhari 4987."],
    ["Al-Baqara ist die längste Sure.", true, "Richtig: 286 Verse."],
    ["Al-Ikhlāṣ ist die kürzeste Sure.", false, "Falsch: al-Kauthar ist die kürzeste."],
    ["Sure at-Tauba beginnt ohne Basmala.", true, "Richtig – Sure 9."],
    ["Der Name „Muhammad“ steht 4-mal im Koran.", true, "Richtig: 3:144, 33:40, 47:2, 48:29."],
    ["ʿĪsā ist der am häufigsten genannte Prophet.", false, "Falsch: Mūsā (136-mal)."],
    ["Maryam ist die einzige Frau, die im Koran mit Namen genannt wird.", true, "Richtig: 34-mal."],
    ["Im Koran werden 25 Propheten mit Namen genannt.", true, "Richtig."],
    ["Āyat al-Kursī ist der längste Vers im Koran.", false, "Falsch: Der längste ist 2:282. Āyat al-Kursī ist der größte Vers (Muslim 810)."],
    ["Al-Fātiḥa ist die größte Sure.", true, "Richtig – Sahih al-Bukhari 4474."],
    ["Al-Ikhlāṣ entspricht einem Drittel des Korans.", true, "Richtig – Sahih al-Bukhari 5013."],
    ["Der Koran ist in 30 Juzʾ eingeteilt.", true, "Richtig."],
    ["Die Suren stehen in der Reihenfolge der Offenbarung.", false, "Falsch: Die Reihenfolge ist eine andere."],
    ["Laylat al-Qadr ist besser als tausend Monate.", true, "Richtig – Koran 97:3."],
    ["Jibrīl brachte die Offenbarung.", true, "Richtig – Koran 2:97."],
    ["Der Prophet ﷺ war bei der ersten Offenbarung 25 Jahre alt.", false, "Falsch: Er war 40 Jahre alt."],
    ["Zayd ibn Thābit sammelte den Koran unter Abū Bakr.", true, "Richtig – Sahih al-Bukhari 4986."],
    ["Die Geschichte von Yūsuf steht in Sure al-Kahf.", false, "Falsch: in Sure Yūsuf (12)."],
    ["Sure 47 heißt „Muhammad“.", true, "Richtig."],
    ["Der Medina-Mushaf hat 604 Seiten.", true, "Richtig."],
    ["Die Basmala steht in Sure an-Naml zweimal.", true, "Richtig: am Anfang und in 27:30."],
    ["Es gibt 28 mekkanische Suren.", false, "Falsch: 86 mekkanische, 28 medinensische."],
    ["Jibrīl ging den Koran jeden Ramadan mit dem Propheten ﷺ durch.", true, "Richtig – Sahih al-Bukhari 4998."],
  ];

  cats.forEach((c) => { c.group = "koran"; });
  const M = window.MENSCHEN || { art: {}, cats: [], tf: [] };
  M.cats.forEach((c) => { c.group = "menschen"; });
  window.WISSEN = {
    art: Object.assign({}, art, M.art),
    cats: cats.concat(M.cats),
    groups: [["koran", "Über den Koran"], ["menschen", "Menschen im Islam"]],
    tf: tf.concat(M.tf),
    S,
  };
})();
