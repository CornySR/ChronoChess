<p align="center">
  <img src="assets/banner.svg" alt="ChronoChess – Schach gegen die Zeit" width="100%">
</p>

<h1 align="center">♟️⏳ ChronoChess</h1>

<p align="center">
  <strong>Schach gegen die Zeit.</strong><br>
  Jede Figur kostet Chrono-Sekunden. Schlagen, Schach geben und Umwandeln schenken dir Zeit zurück.
</p>

<p align="center">
  <img alt="Version" src="https://img.shields.io/badge/version-v0.1-67e8f9">
  <img alt="Status" src="https://img.shields.io/badge/status-Prototyp-fbbf24">
  <img alt="Spielmodi" src="https://img.shields.io/badge/Modi-KI%20%7C%202%20Spieler-22c55e">
</p>

<p align="center">
  <a href="https://cornysr.github.io/ChronoChess/"><strong>▶️ ChronoChess direkt im Browser spielen</strong></a>
</p>

![ChronoChess Spielvorschau](assets/preview.svg)

## Was ist ChronoChess?

ChronoChess ist eine Schachvariante, bei der Zeit nicht nur eine Begrenzung ist, sondern Teil der Strategie.

Du spielst nach den normalen Schachregeln. Zusätzlich besitzt jeder Spieler eine **Chrono-Uhr**. Sie läuft, während du am Zug bist. Jeder Zug kostet Zeit, abhängig von der bewegten Figur. Dadurch kann ein billiger Bauernzug manchmal besser sein als ein spektakulärer, aber teurer Damenangriff.

Wer schachmatt setzt, gewinnt. Wer keine Chrono-Zeit mehr hat, verliert.

## Die Chrono-Regeln

| Aktion | Zeit |
| --- | ---: |
| Bauer ziehen | **−1 Sekunde** |
| König ziehen | **−1 Sekunde** |
| Springer ziehen | **−3 Sekunden** |
| Läufer ziehen | **−3 Sekunden** |
| Turm ziehen | **−5 Sekunden** |
| Dame ziehen | **−9 Sekunden** |
| Figur schlagen | **Hälfte ihrer Zugkosten zurück** |
| Schach geben | **+5 Sekunden** |
| Bauer umwandeln | **+10 Sekunden** |
| Nach jedem Zug | **+2 Sekunden Bonus** |

Die Rückerstattung beim Schlagen wird abgerundet. Die Uhr startet nach dem ersten Zug.

### Beispiel

Du ziehst mit dem Springer und schlägst dabei einen Turm:

- Springerzug: −3 Sekunden
- Turm geschlagen: +2 Sekunden
- Zugbonus: +2 Sekunden
- **Ergebnis: +1 Sekunde**

Ein guter Angriff kann dir also Zeit schenken. Ein planloser Damenmarsch kann dich dagegen teuer zu stehen kommen.

## Funktionen der ersten Version

- ♟️ Vollständige Schachregeln
- ♜ Rochade, En passant und Umwandlung mit Figurenauswahl
- ♔ Schach, Schachmatt, Patt und Remisregeln
- 🤖 KI in drei Stärken: Leicht, Mittel und Stark
- ⚪ Als Weiß gegen die KI spielen
- ⚫ Als Schwarz gegen die KI spielen
- 👥 Zwei Spieler an einem Gerät
- ⏱️ Startzeit wählbar: 3, 5 oder 10 Minuten
- ⏳ Chrono-Kosten, Zeitrückerstattungen und Bonussekunden
- 🕰️ Zwei gut sichtbare Uhren mit Warnfarbe bei wenig Zeit
- ♙ Anzeige geschlagener Figuren
- 📜 Zugliste und letzte Zeitabrechnung
- ↩️ Zug zurücknehmen
- 🔄 Brett drehen
- ⏸️ Pause und Weitermachen
- 📱 Responsives Design für Desktop und Handy
- 🌙 Dunkles, ruhiges Spiel-Design

## Spielen

ChronoChess ist ein eigenständiger Web-Prototyp. Es ist keine Installation und kein Konto nötig.

**[▶️ ChronoChess direkt im Browser spielen](https://cornysr.github.io/ChronoChess/)**

Alternativ kannst du das Repository herunterladen oder klonen und die `index.html` lokal im Browser öffnen. Danach Modus, KI-Stärke und Startzeit wählen und losspielen.

## Warum Zeit als Ressource?

Im normalen Schach ist die Dame fast immer die stärkste Figur. In ChronoChess hat sie einen Preis: Jeder Damenzug kostet neun Sekunden. Springer und Läufer sind günstiger, Bauern und König sind besonders sparsam.

Dadurch entstehen neue Entscheidungen:

- Greife ich mit der Dame an oder spare ich Zeit?
- Lohnt sich ein Schlag, wenn meine Figur danach verloren geht?
- Kann ich mit Schachgeboten Zeit gewinnen?
- Ist ein ruhiger Bauernzug vielleicht der beste Zug der Stellung?
- Muss ich schneller spielen, obwohl die Stellung kompliziert ist?

Genau diese Mischung aus Schach, Zeitdruck und Ressourcenmanagement ist der Kern von ChronoChess.

## Projektstatus

Dies ist **Version 0.1**, der erste spielbare Prototyp.

Die Regeln sind bewusst einfach gehalten, damit sie leicht zu verstehen und gut zu testen sind. Feedback zur Balance ist ausdrücklich erwünscht, besonders zu diesen Fragen:

- Sind die Zugkosten zu hoch oder zu niedrig?
- Ist die Dame mit −9 Sekunden zu teuer?
- Sind +5 Sekunden für Schach zu großzügig?
- Fühlt sich die Startzeit von fünf Minuten gut an?
- Sollte die KI die Chrono-Zeit noch stärker in ihre Entscheidungen einbeziehen?

## Ideen für kommende Versionen

- [ ] Zeitdiebstahl als Spezialregel
- [ ] Einstellbare Chrono-Kosten
- [ ] Verschiedene Spielmodi, zum Beispiel Blitz, Klassisch und Chaos
- [ ] Partieanalyse mit Zeitverlauf
- [ ] Online-Spiel gegen Freunde
- [ ] Rangliste und Spielstatistiken
- [ ] Eigene Eröffnungen und Chrono-Rätsel
- [ ] Sound- und Animationseffekte
- [ ] Speichern und Fortsetzen von Partien

## Entstehung

ChronoChess ist Cornys Projektidee: eine Schachvariante, bei der Zeitmechanik und Figurenwerte miteinander verbunden sind.

Die erste spielbare Version wurde gemeinsam mit **Lara**, Cornys persönlicher Muse-Assistentin, als Web-Prototyp gebaut.

## Mitmachen

Ideen, Regelvorschläge, Fehlerberichte und Balance-Feedback sind willkommen. Eröffne einfach ein Issue oder beschreibe, welche Regel sich im Spiel besonders gut oder schlecht angefühlt hat.

## Lizenz

ChronoChess wird unter der [MIT-Lizenz](LICENSE) veröffentlicht.

---

<p align="center">
  <strong>ChronoChess – weil jeder Zug Zeit kostet.</strong>
</p>
