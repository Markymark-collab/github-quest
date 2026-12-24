// Alle Level an einer Stelle, für die Webseite und für den Ablauf auf GitHub.
// Level ohne "aufgaben" sind angekündigt, aber noch nicht gebaut.
// {auftrag} wird durch die Nummer des eigenen Issues aus Level 1 ersetzt, {datei:...} durch einen Link.

const LEVEL = [
  {
    nr: 1, teil: "Grundlagen", titel: "Der Auftrag", lernt: "Issues, Labels, Checklisten",
    warum: "Ein Issue ist ein Auftragszettel. Ideen, Fehler und Aufgaben liegen damit an einem Ort und bekommen eine Nummer, auf die du später verweisen kannst.",
    schritte: [
      "Öffne oben **Issues** und klicke auf **New issue**.",
      "Gib einen Titel ein, zum Beispiel `Steckbrief schreiben`.",
      "Schreibe eine Checkliste in die Beschreibung:\n   ```\n   - [x] Idee haben\n   - [ ] Steckbrief schreiben\n   - [ ] Änderung prüfen\n   ```",
      "Wähle rechts bei **Labels** ein Label, zum Beispiel `documentation`.",
      "Klicke auf **Create**.",
    ],
    tipp: "Etwas vergessen? Du kannst Beschreibung und Labels jederzeit nachträglich ändern.",
    aufgaben: {
      issue: "Eigenes Issue angelegt",
      liste: "Darin eine Checkliste mit mindestens 3 Punkten, einer davon abgehakt",
      label: "Dazu mindestens ein Label vergeben",
    },
    fertig: "Dein erster Auftrag hängt am Brett. Seine Nummer brauchst du in Level 3 wieder.",
  },
  {
    nr: 2, teil: "Grundlagen", titel: "Die Parallelwelt", lernt: "Branch und Commit",
    warum: "Ein Branch ist eine Parallelwelt deines Projekts. Dort probierst du etwas aus, ohne dass sich `main` ändert.",
    schritte: [
      "Öffne {datei:spielwiese/steckbrief.md} und klicke rechts oben auf den Stift.",
      "Fülle den Steckbrief aus. Er ist öffentlich, also bitte nichts Privates.",
      "Klicke auf **Commit changes…**.",
      "Wähle **Create a new branch** und nenne ihn zum Beispiel `mein-steckbrief`.",
      "Klicke auf **Propose changes**. GitHub zeigt dir danach schon das Formular für Level 3. Halte hier an.",
    ],
    tipp: "Öffne danach die Datei in `main`: Dort steht noch der alte Text. Links über der Dateiliste wechselst du zwischen den Welten.",
    aufgaben: {
      branch: "Eigenen Branch neben `main` angelegt",
      datei: "Dort den Steckbrief geändert",
    },
    fertig: "Zwei Welten, ein Projekt. Jetzt führst du sie zusammen.",
  },
  {
    nr: 3, teil: "Grundlagen", titel: "Die Prüfung", lernt: "Pull Request mit Kommentaren",
    warum: "Ein Pull Request ist der Antrag, eine Parallelwelt in `main` zu übernehmen. Vorher sieht man sich jede Zeile an und kann sie kommentieren.",
    schritte: [
      "Öffne oben **Pull requests** und klicke auf **New pull request**.",
      "Stelle **base: main** und **compare: mein-steckbrief** ein und klicke auf **Create pull request**.",
      "Schreibe in die Beschreibung `Closes #{auftrag}` und erstelle den Pull Request.",
      "Öffne **Files changed**, fahre über eine Zeile, klicke auf das blaue Plus und sende einen Kommentar ab.",
      "Gehe zurück zu **Conversation** und klicke auf **Merge pull request**, dann auf **Confirm merge**.",
    ],
    tipp: "Schau danach in dein Issue #{auftrag}: Es hat sich durch das Wort `Closes` von selbst geschlossen.",
    aufgaben: {
      pr: "Pull Request nach `main` gestellt",
      verweis: "In der Beschreibung mit `Closes #{auftrag}` auf dein Issue verwiesen",
      kommentar: "Eine Zeile kommentiert",
      merge: "Den Pull Request übernommen",
    },
    fertig: "So arbeiten auch große Teams: Auftrag, Branch, Prüfung, Übernahme.",
  },
  {
    nr: 4, teil: "Grundlagen", titel: "Die Zeitreise", lernt: "Verlauf lesen, Änderung zurücknehmen",
    warum: "Git vergisst nichts. Du kannst nachsehen, was früher in einer Datei stand, und eine Änderung mit einem Klick zurücknehmen.",
    schritte: [
      "**Das vergrabene Wort:** In {datei:spielwiese/truhe.txt} stand früher ein Wort. Öffne die Datei, klicke auf **History** und suche den Commit, in dem es noch zu sehen ist.",
      "Schreibe das Wort hier als Kommentar.",
      "**Der Einsturz:** Ändere {datei:spielwiese/turm.txt} so, dass der Turm einstürzt. Nimm dafür einen neuen Branch und übernimm die Änderung per Pull Request.",
      "**Die Rettung:** Klicke unten in diesem Pull Request auf **Revert**. GitHub baut einen neuen Pull Request, der alles zurücknimmt.",
      "Übernimm auch diesen. Der Turm steht wieder.",
    ],
    tipp: "Revert löscht nichts. Einsturz und Rettung stehen beide im Verlauf, deshalb ist es so sicher.",
    aufgaben: {
      wort: "Das vergrabene Wort gefunden und hier kommentiert",
      einsturz: "Den Turm per Pull Request einstürzen lassen",
      rettung: "Den Einsturz mit **Revert** zurückgenommen",
      turm: "Der Turm in `main` sieht wieder aus wie am Anfang",
    },
    fertig: "Ab jetzt musst du vor keiner Änderung mehr Angst haben. Teil 1 ist geschafft!",
  },
  { nr: 5, teil: "Kniffe", titel: "Der Zusammenstoß", lernt: "Merge-Konflikte lösen" },
  { nr: 6, teil: "Kniffe", titel: "Die Kommandozentrale", lernt: "Projektboard und Meilensteine" },
  { nr: 7, teil: "Kniffe", titel: "Die Schatztruhe", lernt: "Versionen als Release veröffentlichen" },
  { nr: 8, teil: "Macht", titel: "Der Roboter", lernt: "Eigene Automatik mit GitHub Actions" },
  { nr: 9, teil: "Macht", titel: "Der Türsteher", lernt: "main schützen" },
  { nr: 10, teil: "Macht", titel: "Das Uhrwerk", lernt: "Aufgaben nach Zeitplan" },
  { nr: 11, teil: "Macht", titel: "Der Schutzschild", lernt: "Sicherheitswarnungen und Updates" },
  { nr: 12, teil: "Finale", titel: "Die Weltbühne", lernt: "Fork und Beitrag zu einem fremden Projekt" },
];

// Steht unsichtbar im Text jedes Level-Issues, damit es wiedererkannt wird.
const marke = (nr) => `<!-- quest:${nr} -->`;

if (typeof module !== "undefined") module.exports = { LEVEL, marke };
