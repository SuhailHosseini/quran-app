#!/usr/bin/env python3
"""Baut die Datendateien der App aus den heruntergeladenen Quellen.

Quellen (im Ordner RAW, siehe tools/README.md):
  uthmani.xml        Tanzil Quran Text (Uthmani, v1.1), tanzil.net  -> angezeigter Koran-Text (unverändert)
  de_bubenheim.txt   Bubenheim & Elyas, über tanzil.net               -> deutsche Bedeutung
  qc_<n>.json        Quran.com API (text_uthmani)                     -> nur zum Gegenprüfen
  wbw/<n>_<p>.json   Quran.com API (Wörter, Tajweed, Juz/Seite)       -> Wort-Bedeutungen (en), Tajweed-Ansicht
  chapters_*.json    Quran.com API                                    -> Surennamen

Der Koran-Text wird NICHT verändert. Das Skript bricht ab, wenn die zwei
unabhängigen Quellen (Tanzil und Quran.com) an irgendeiner Stelle abweichen
(abgesehen vom Rub-el-Hizb-Zeichen ۞ und Leerzeichen).
"""
import glob
import html
import json
import os
import re
import sys
import unicodedata
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict

RAW = sys.argv[1]
OUT = sys.argv[2]
os.makedirs(os.path.join(OUT, "s"), exist_ok=True)

# ---------- 1. Tanzil-Text ----------
xml_raw = open(os.path.join(RAW, "uthmani.xml"), encoding="utf-8").read()
license_block = re.search(r"<!--(.*?)-->", xml_raw, re.S).group(1).strip()
root = ET.fromstring(xml_raw)
tz, bism = {}, {}
for s in root.iter("sura"):
    n = int(s.get("index"))
    for a in s.iter("aya"):
        tz[(n, int(a.get("index")))] = a.get("text")
        if a.get("bismillah"):
            bism[n] = a.get("bismillah")
assert len(tz) == 6236, len(tz)

# ---------- 2. Gegenprüfung mit Quran.com ----------
def norm_check(t):
    return re.sub(r"\s+", " ", t.replace("۞", "")).strip()

qc = {}
for c in range(1, 115):
    for v in json.load(open(os.path.join(RAW, f"qc_{c}.json"), encoding="utf-8"))["verses"]:
        ch, ay = map(int, v["verse_key"].split(":"))
        qc[(ch, ay)] = v["text_uthmani"]
assert set(qc) == set(tz)
diff = [k for k in tz if norm_check(tz[k]) != norm_check(qc[k])]
if diff:
    sys.exit(f"ABBRUCH: Tanzil und Quran.com weichen ab bei {diff[:10]}")
print("Gegenprüfung OK: 6236/6236 Verse identisch (Buchstaben, Harakat, Waqf-Zeichen).")

# ---------- 3. Übersetzung ----------
de = {}
for line in open(os.path.join(RAW, "de_bubenheim.txt"), encoding="utf-8"):
    m = re.match(r"^(\d+)\|(\d+)\|(.*)$", line.rstrip("\n"))
    if m:
        de[(int(m[1]), int(m[2]))] = m[3]
assert len(de) == 6236, len(de)

# ---------- 4. Wort- und Tajweed-Daten ----------
V = {}
for f in glob.glob(os.path.join(RAW, "wbw", "*.json")):
    for v in json.load(open(f, encoding="utf-8"))["verses"]:
        ch, ay = map(int, v["verse_key"].split(":"))
        V[(ch, ay)] = v
assert len(V) == 6236

PAUSE = re.compile(r"^[ۖ-ۭ]+$")
TJ_CLASSES = {
    "ham_wasl", "laam_shamsiyah", "madda_normal", "madda_permissible", "madda_necessary",
    "madda_obligatory", "qalaqah", "ikhafa_shafawi", "ikhafa", "iqlab", "idgham_shafawi",
    "idgham_ghunnah", "idgham_wo_ghunnah", "idgham_mutajanisayn", "idgham_mutaqaribayn",
    "ghunnah", "slnt",
}

def tajweed_html(src):
    src = re.sub(r"<span class=end>.*?</span>", "", src).strip()
    out, pos = [], 0
    for m in re.finditer(r"<tajweed class=([a-z_]+)>(.*?)</tajweed>", src, re.S):
        out.append(html.escape(src[pos:m.start()]))
        cls = m[1] if m[1] in TJ_CLASSES else None
        inner = html.escape(m[2])
        out.append(f'<span class="tj-{cls}">{inner}</span>' if cls else inner)
        pos = m.end()
    out.append(html.escape(src[pos:]))
    res = "".join(out)
    assert "<tajweed" not in res and "<span class=end" not in res
    return res

def tokens(text):
    """Teilt den Tanzil-Vers in Wörter; Waqf-Zeichen hängen am vorigen Wort."""
    toks = []
    for part in text.split(" "):
        if not part:
            continue
        if PAUSE.match(part) and toks:
            toks[-1] += " " + part
        else:
            toks.append(part)
    return toks


def skel(t):
    """Nur Grundbuchstaben (ohne Zeichen/Träger), nur für den Wort-Abgleich."""
    t = re.sub("[\u0621-\u0627\u0649\u064A\u0648\u0671\u06CC\u0640]", "", t)
    return "".join(c for c in t if "\u0621" <= c <= "\u064A")


def align(toks, qws, key):
    """Ordnet jedem Tanzil-Wort die Quran.com-Bedeutung zu (über die Buchstaben)."""
    res, i = [], 0
    for w in qws:
        target = skel(w["text_uthmani"])
        gl, tr = w["translation"]["text"] or "", w["transliteration"]["text"] or ""
        acc = ""
        while i < len(toks) and len(acc) < len(target):
            acc += skel(toks[i])
            res.append((gl, tr))
            i += 1
        if acc != target:
            sys.exit(f"ABBRUCH: Wortabgleich fehlgeschlagen bei {key}")
    if i != len(toks):
        sys.exit(f"ABBRUCH: Wortanzahl passt nicht bei {key}")
    return res

ARABIC_MARKS = re.compile(r"[ؐ-ًؚ-ٰٟۖ-ۭـ]")

def plain(word):
    """Wortform ohne Zeichen, nur zum Gruppieren der Vokabeln (nie zum Anzeigen)."""
    w = ARABIC_MARKS.sub("", word)
    w = re.sub("[ٱآأإ]", "ا", w)
    w = w.replace("ی", "ي").replace("ى", "ي")
    return w

verse_count = Counter()
vocab = defaultdict(lambda: {"n": 0, "forms": Counter(), "gl": Counter(), "tr": Counter(), "ex": None})

chapters_en = {c["id"]: c for c in json.load(open(os.path.join(RAW, "chapters_en.json"), encoding="utf-8"))["chapters"]}
surahs = []
for n in range(1, 115):
    meta = chapters_en[n]
    verses = []
    for a in range(1, meta["verses_count"] + 1):
        v = V[(n, a)]
        text = tz[(n, a)]
        toks = tokens(text)
        qwords = align(toks, [w for w in v["words"] if w["char_type_name"] == "word"], f"{n}:{a}")
        for tok, (gl, tr) in zip(toks, qwords):
            base = tok.split(" ")[0]
            key = plain(base)
            e = vocab[key]
            e["n"] += 1
            e["forms"][base] += 1
            e["gl"][gl] += 1
            e["tr"][tr] += 1
            if e["ex"] is None:
                e["ex"] = f"{n}:{a}"
        verses.append({
            "a": a,
            "t": text,
            "de": de[(n, a)],
            "tj": tajweed_html(v["text_uthmani_tajweed"]),
            "w": [[gl, tr] for gl, tr in qwords],
            "j": v["juz_number"],
            "p": v["page_number"],
        })
    with open(os.path.join(OUT, "s", f"{n}.json"), "w", encoding="utf-8") as f:
        json.dump({"n": n, "bism": bism.get(n), "v": verses}, f, ensure_ascii=False, separators=(",", ":"))
    surahs.append({
        "n": n,
        "ar": meta["name_arabic"],
        "name": meta["name_simple"],
        "en": meta["translated_name"]["name"],
        "count": meta["verses_count"],
        "place": meta["revelation_place"],
        "juz": V[(n, 1)]["juz_number"],
        "page": V[(n, 1)]["page_number"],
    })

with open(os.path.join(OUT, "surahs.json"), "w", encoding="utf-8") as f:
    json.dump(surahs, f, ensure_ascii=False, separators=(",", ":"))

# ---------- 5. Vokabeln nach Häufigkeit ----------
total = sum(e["n"] for e in vocab.values())
items = sorted(vocab.items(), key=lambda kv: -kv[1]["n"])
words, cum = [], 0
for i, (key, e) in enumerate(items[:1000]):
    cum += e["n"]
    words.append({
        "id": i + 1,
        "ar": e["forms"].most_common(1)[0][0],
        "en": e["gl"].most_common(1)[0][0],
        "tr": e["tr"].most_common(1)[0][0],
        "n": e["n"],
        "cov": round(100 * cum / total, 1),
        "ex": e["ex"],
    })
with open(os.path.join(OUT, "words.json"), "w", encoding="utf-8") as f:
    json.dump(words, f, ensure_ascii=False, separators=(",", ":"))
print(f"Vokabeln: {len(vocab)} Wortformen, Top 1000 decken {words[-1]['cov']} % ab "
      f"(Top 300: {words[299]['cov']} %).")

# ---------- 6. Waqf-Zeichen: Anzahl + Beispiele ----------
WAQF = {"ۘ": "lazim", "ۙ": "la", "ۚ": "jaiz", "ۖ": "sila", "ۗ": "qala", "ۛ": "muanaqa"}
waqf = {}
for ch, name in WAQF.items():
    keys = [f"{s}:{a}" for (s, a), t in sorted(tz.items()) if ch in t]
    juz30 = [k for k in keys if int(k.split(":")[0]) >= 78]
    waqf[name] = {"char": ch, "count": sum(t.count(ch) for t in tz.values()), "ex": (juz30 or keys)[:4]}
with open(os.path.join(OUT, "waqf.json"), "w", encoding="utf-8") as f:
    json.dump(waqf, f, ensure_ascii=False, indent=1)

with open(os.path.join(OUT, "LICENSE-TANZIL.txt"), "w", encoding="utf-8") as f:
    f.write(license_block + "\n")
print("Fertig.")
