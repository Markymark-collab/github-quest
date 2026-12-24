# GitHub-Quest

Ein Lernspiel, das selbst ein GitHub-Repository ist: Jedes Level ist ein Issue, und GitHub prüft automatisch, ob die Mission erledigt ist.

## Spielen

1. Issues öffnen und das Level mit der kleinsten offenen Nummer lesen.
2. Mission erledigen. Der Spielleiter hakt sie ab, meist in weniger als einer Minute.
3. Ist alles abgehakt, schließt er das Level und legt das nächste an.

Hakt etwas, unter **Actions** den Ablauf **Spielleiter** öffnen und **Run workflow** klicken. Dort steht auch, was noch offen ist.

Den Spielstand zeigt die Webseite (`index.html`, veröffentlicht über GitHub Pages).

Es zählt nur, was der Besitzer des Repositorys selbst tut.

## Stand

Spielbar sind Level 1 bis 4. Die Level 5 bis 12 sind geplant.

## Aufbau

- `quest/level.js`: Texte und Aufgaben aller Level
- `quest/pruefen.js`: wann eine Aufgabe erfüllt ist
- `quest/lauf.js`, `quest/start.js`: der Spielleiter
- `.github/workflows/quest.yml`: wann er läuft
- `spielwiese/`: Dateien zum Üben

Tests mit installiertem Node.js: `node --test`
