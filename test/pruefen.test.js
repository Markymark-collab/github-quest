const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { PRUEFUNGEN, enthaeltWort, turmSteht, hash } = require("../quest/pruefen.js");
const { LEVEL } = require("../quest/level.js");

const liste = "- [x] a\n- [ ] b\n- [ ] c";
const pr = (mehr) => ({ head: { ref: "x" }, body: "", merged_at: null, dateien: [], zeilenkommentare: 0, ...mehr });

test("jedes gebaute Level hat Prüfungen für genau seine Aufgaben", () => {
  const leer = { eigeneIssues: [], prs: [], branches: [], kommentare: [], turm: "" };
  for (const level of LEVEL.filter((l) => l.aufgaben)) {
    const stand = PRUEFUNGEN[level.nr](leer);
    assert.deepEqual(Object.keys(stand), Object.keys(level.aufgaben), `Level ${level.nr}`);
    assert.ok(Object.values(stand).every((w) => w === false), `Level ${level.nr} beginnt offen`);
  }
  assert.deepEqual(LEVEL.map((l) => l.nr), [...Array(12)].map((_, i) => i + 1));
});

test("Level 1 verlangt Liste, Haken und Label im selben Issue", () => {
  const pruefe = (...eigeneIssues) => PRUEFUNGEN[1]({ eigeneIssues });
  assert.deepEqual(pruefe({ body: liste, labels: [{ name: "bug" }] }), { issue: true, liste: true, label: true });
  assert.equal(pruefe({ body: liste.replace("x", " "), labels: [] }).liste, false);
  assert.equal(pruefe({ body: "- [x] a\n- [ ] b", labels: [] }).liste, false);
  const getrennt = pruefe({ body: liste, labels: [] }, { body: null, labels: [{ name: "bug" }] });
  assert.ok(Object.values(getrennt).includes(false));
});

test("Level 2 zählt nur den Steckbrief, auch nach der Übernahme", () => {
  assert.deepEqual(PRUEFUNGEN[2]({ prs: [], branches: [{ dateien: ["README.md"] }] }), { branch: true, datei: false });
  assert.deepEqual(PRUEFUNGEN[2]({ prs: [], branches: [{ dateien: ["spielwiese/steckbrief.md"] }] }), { branch: true, datei: true });
  assert.deepEqual(PRUEFUNGEN[2]({ prs: [pr({ merged_at: "x", dateien: ["spielwiese/steckbrief.md"] })], branches: [] }), { branch: true, datei: true });
});

test("Level 3 erkennt den Verweis auf das richtige Issue", () => {
  const pruefe = (body) => PRUEFUNGEN[3]({ prs: [pr({ body })], auftrag: 2 }).verweis;
  assert.equal(pruefe("closes #2"), true);
  assert.equal(pruefe("Fixes: #2."), true);
  assert.equal(pruefe("Closes #23"), false);
  assert.equal(pruefe("siehe #2"), false);
  assert.equal(pruefe(null), false);
});

test("Level 4 verlangt Einsturz, Rettung und den alten Turm", () => {
  const turm = readFileSync(join(__dirname, "../spielwiese/turm.txt"), "utf8");
  const dateien = ["spielwiese/turm.txt"];
  const einsturz = pr({ merged_at: "x", dateien });
  const rettung = pr({ merged_at: "y", dateien, head: { ref: "revert-5-x" } });
  const pruefe = (prs, t = turm) => PRUEFUNGEN[4]({ prs, kommentare: [], turm: t });
  assert.deepEqual(pruefe([einsturz], "kaputt"), { wort: false, einsturz: true, rettung: false, turm: false });
  assert.deepEqual(pruefe([einsturz, rettung]), { wort: false, einsturz: true, rettung: true, turm: true });
  assert.equal(pruefe([einsturz, rettung], "kaputt").turm, false);
});

test("Turmvergleich verzeiht Windows-Zeilenenden", () => {
  const turm = readFileSync(join(__dirname, "../spielwiese/turm.txt"), "utf8").replace(/\r?\n/g, "\r\n");
  assert.equal(turmSteht(turm), true);
});

test("das gesuchte Wort zählt in jeder Schreibweise und mitten im Satz", () => {
  assert.equal(enthaeltWort("Es ist: beispiel!", hash("BEISPIEL")), true);
  assert.equal(enthaeltWort("beispiele", hash("BEISPIEL")), false);
  assert.equal(enthaeltWort("Truhe"), false);
  assert.equal(enthaeltWort(null), false);
});
