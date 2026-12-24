const test = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { spielen } = require("../quest/lauf.js");

const wurzel = join(__dirname, "..");
const turm = readFileSync(join(wurzel, "spielwiese/turm.txt"), "utf8");
const umgebung = { repo: "ich/quest", besitzer: "ich", hauptzweig: "main", turm };
const ich = { login: "ich" };

// Kleiner Nachbau von GitHub im Speicher.
function nachbau() {
  const g = { issues: [], prs: [], zeilen: [], branches: { main: [] }, kommentare: {}, geschrieben: 0 };
  g.neu = (user, daten) => {
    const issue = { number: g.issues.length + g.prs.length + 1, state: "open", user, ...daten,
      labels: (daten.labels ?? []).map((name) => ({ name })) };
    g.issues.push(issue);
    return issue;
  };
  g.pr = (daten) => {
    const p = { number: g.issues.length + g.prs.length + 1, user: ich, body: "", merged_at: null, dateien: [], head: { ref: "x" }, ...daten };
    g.prs.push(p);
    return p;
  };
  g.api = async (methode, pfad, daten) => {
    const url = new URL(`http://x${pfad}`);
    const weg = decodeURIComponent(url.pathname).replace("/repos/ich/quest", "");
    if (methode !== "GET") g.geschrieben++;
    const m = weg.match(/^\/issues\/(\d+)(\/\w+)?$/);
    if (m) {
      const issue = g.issues.find((i) => i.number === Number(m[1]));
      const kommentare = (g.kommentare[issue.number] ??= []);
      if (methode === "PATCH") return Object.assign(issue, daten);
      if (methode === "GET") return kommentare;
      if (m[2] === "/comments") return kommentare.push({ user: { login: "bot" }, ...daten });
      return issue.labels.push(...daten.labels.map((name) => ({ name })));
    }
    if (weg === "/issues" && methode === "POST") return g.neu({ login: "bot" }, daten);
    if (weg === "/issues") return [...g.issues].reverse().map((i) => ({ ...i }));
    if (weg === "/pulls") return g.prs;
    if (weg === "/pulls/comments") return g.zeilen;
    if (weg.endsWith("/files")) return g.prs.find((p) => p.number === Number(weg.split("/")[2])).dateien.map((filename) => ({ filename }));
    if (weg === "/branches") return Object.keys(g.branches).map((name) => ({ name }));
    if (weg.startsWith("/compare/main...")) return { files: g.branches[weg.slice(16)].map((filename) => ({ filename })) };
    throw new Error(`Unbekannt: ${methode} ${weg}`);
  };
  g.level = (nr) => g.issues.find((i) => i.title === `Level ${nr}: ${i.title.split(": ")[1]}`);
  return g;
}
const liste = "- [x] a\n- [ ] b\n- [ ] c";

test("führt vom ersten Level bis zum Ende der Etappe", async () => {
  const g = nachbau();
  assert.equal(await spielen(g.api, umgebung), 1);
  assert.match(g.level(1).body, /- \[ \] Eigenes Issue/);

  const auftrag = g.neu(ich, { title: "Steckbrief", body: liste });
  assert.equal(await spielen(g.api, umgebung), 1);
  assert.match(g.level(1).body, /- \[x\] Eigenes Issue/);
  auftrag.labels.push({ name: "documentation" });
  assert.equal(await spielen(g.api, umgebung), 2);
  assert.equal(g.level(1).state, "closed");
  assert.match(g.kommentare[1][0].body, /Level 1 geschafft/);

  g.branches["mein/steckbrief"] = ["spielwiese/steckbrief.md"];
  assert.equal(await spielen(g.api, umgebung), 3);
  assert.match(g.level(3).body, new RegExp(`Closes #${auftrag.number}`));

  const pr = g.pr({ body: `Closes #${auftrag.number}`, dateien: ["spielwiese/steckbrief.md"], merged_at: "x" });
  assert.equal(await spielen(g.api, umgebung), 3);
  g.zeilen.push({ user: ich, pull_request_url: `https://api/pulls/${pr.number}` });
  assert.equal(await spielen(g.api, umgebung), 4);

  const dateien = ["spielwiese/turm.txt"];
  g.pr({ dateien, merged_at: "x" });
  assert.equal(await spielen(g.api, { ...umgebung, turm: "Schutt" }), 4);
  g.pr({ dateien, merged_at: "x", head: { ref: "revert-1-x" } });
  assert.equal(await spielen(g.api, umgebung), 4);

  // Das Wort kommt aus dem echten Verlauf, damit das Rätsel sicher lösbar ist.
  const verlauf = execFileSync("git", ["log", "-p", "--format=", "--", "spielwiese/truhe.txt"], { cwd: wurzel, encoding: "utf8" });
  (g.kommentare[g.level(4).number] ??= []).push({ user: ich, body: verlauf });
  assert.equal(await spielen(g.api, umgebung), null);
  assert.equal(g.issues.filter((i) => i.labels.some((l) => l.name === "geschafft")).length, 4);
});

test("schreibt nichts, wenn sich nichts geändert hat", async () => {
  const g = nachbau();
  await spielen(g.api, umgebung);
  g.geschrieben = 0;
  await spielen(g.api, umgebung);
  assert.equal(g.geschrieben, 0);
});

test("zählt fremde Issues nicht und öffnet ein zu früh geschlossenes Level wieder", async () => {
  const g = nachbau();
  await spielen(g.api, umgebung);
  g.neu({ login: "fremd" }, { title: "Hallo", body: liste, labels: ["bug"] });
  g.level(1).state = "closed";
  assert.equal(await spielen(g.api, umgebung), 1);
  assert.equal(g.level(1).state, "open");
  assert.match(g.level(1).body, /- \[ \] Eigenes Issue/);
});
