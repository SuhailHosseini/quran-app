# Hifz – Koran lernen

Kostenlose Web-App (PWA) zum **Auswendiglernen des Korans**, zum Lernen von **Koran-Arabisch** und zum **richtigen Lesen** (Waqf-Zeichen, besondere Zeichen, Tajweed). Funktioniert offline, kein Konto, kein Abo. Der Fortschritt bleibt auf dem Gerät.

## Funktionen
- **Hifz:** Vers für Vers lernen mit Ausblend-Stufen (Ganz → Lücken → Anfänge → Verdeckt), Abfragen, Quiz und Wiederholungssystem (wie Anki).
- **Lesen:** Ganzer Koran mit deutscher Bedeutung (Bubenheim & Elyas), Tajweed-Farben und Wort-für-Wort-Bedeutung.
- **Lesen lernen:** Waqf-Zeichen, besondere Zeichen des Medina-Mushaf und Tajweed-Regeln mit echten Beispielen.
- **Wörter:** Die 1000 häufigsten Wortformen des Korans als Karteikarten und Quiz.

## Quellen
| Inhalt | Quelle |
|---|---|
| Arabischer Text | Tanzil Quran Text (Uthmani 1.1), tanzil.net, Medina-Mushaf, Ḥafṣ ʿan ʿĀṣim, **unverändert** |
| Deutsche Bedeutung | Bubenheim & Elyas (König-Fahd-Komplex), über tanzil.net |
| Tajweed, Wort für Wort (en), Juz/Seite | Quran.com API |
| Schrift | Amiri Quran (SIL OFL) |

Beim Erstellen (`tools/build_data.py`) wird jeder der 6236 Verse mit Quran.com verglichen. Weicht ein Zeichen ab, bricht das Skript ab.

## Daten neu erzeugen
```
python3 tools/build_data.py <ordner-mit-rohdaten> data
```
Die Rohdaten-Dateien sind im Kopf von `tools/build_data.py` beschrieben.
