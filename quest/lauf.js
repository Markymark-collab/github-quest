// Spielleiter: sieht nach, welches Level dran ist, hakt Erledigtes ab und legt das nächste Level an.
// "api(methode, pfad, daten)" spricht mit GitHub, in den Tests mit einem Nachbau.

const { LEVEL, marke } = require("./level.js");
const { PRUEFUNGEN } = require("./pruefen.js");

const labelNamen = (issue) => issue.labels.map((l) => l.name);

async function alle(api, pfad) {
  const ergebnis = [];
  for (let seite = 1; ; seite++) {
    const teil = await api("GET", `${pfad}${pfad.includes("?") ? "&" : "?"}per_page=100&page=${seite}`);
    ergebnis.push(...teil);
    if (teil.length < 100) return ergebnis;
  }
}

function issueText(level, stand, { repo, hauptzweig, auftrag }) {
  const fuellen = (text) => text
    .replaceAll("{auftrag}", auftrag ?? "NUMMER")
    .replace(/\{datei:([^}]+)\}/g, (_, datei) => `[\`${datei}\`](https://github.com/${repo}/blob/${hauptzweig}/${datei})`);
  return fuellen([
    `**Du lernst:** ${level.lernt}`,
    level.warum,
    "## Mission",
    Object.entries(level.aufgaben).map(([id, text]) => `- [${stand[id] ? "x" : " "}] ${text}`).join("\n"),
    "Die Haken setzt der Spielleiter von selbst, meist in weniger als einer Minute.",
    "## So geht's",
    level.schritte.map((schritt, i) => `${i + 1}. ${schritt}`).join("\n"),
    `> **Tipp:** ${level.tipp}`,
    marke(level.nr),
  ].join("\n\n"));
}

async function faktenSammeln(api, { repo, besitzer, hauptzweig, turm }, nr, issues, levelIssue) {
  const vonMir = (eintrag) => eintrag.user?.login === besitzer;
  const eigeneIssues = issues
    .filter((i) => vonMir(i) && !i.pull_request && !labelNamen(i).includes("quest"))
    .sort((a, b) => a.number - b.number);
  const fakten = { eigeneIssues, turm, prs: [], branches: [], kommentare: [] };
  fakten.auftrag = eigeneIssues.find((i) => PRUEFUNGEN[1]({ eigeneIssues: [i] }).liste)?.number;
  if (nr === 1) return fakten;

  const zeilen = (await alle(api, `/repos/${repo}/pulls/comments`)).filter(vonMir);
  for (const pr of (await alle(api, `/repos/${repo}/pulls?state=all&base=${encodeURIComponent(hauptzweig)}`)).filter(vonMir)) {
    fakten.prs.push({
      ...pr,
      dateien: (await alle(api, `/repos/${repo}/pulls/${pr.number}/files`)).map((d) => d.filename),
      zeilenkommentare: zeilen.filter((k) => k.pull_request_url.endsWith(`/pulls/${pr.number}`)).length,
    });
  }
  if (nr === 2) {
    for (const { name } of await alle(api, `/repos/${repo}/branches`)) {
      if (name === hauptzweig) continue;
      const vergleich = await api("GET", `/repos/${repo}/compare/${encodeURIComponent(hauptzweig)}...${encodeURIComponent(name)}`);
      fakten.branches.push({ name, dateien: (vergleich.files ?? []).map((d) => d.filename) });
    }
  }
  if (nr === 4 && levelIssue) {
    fakten.kommentare = (await alle(api, `/repos/${repo}/issues/${levelIssue.number}/comments`)).filter(vonMir).map((k) => k.body);
  }
  return fakten;
}

async function spielen(api, umgebung, melden = () => {}) {
  const { repo } = umgebung;
  const issues = await alle(api, `/repos/${repo}/issues?state=all`);
  const gebaut = LEVEL.filter((l) => l.aufgaben);

  for (const level of gebaut) {
    let issue = issues.find((i) => labelNamen(i).includes("quest") && i.body?.includes(marke(level.nr)));
    if (issue && labelNamen(issue).includes("geschafft")) continue;

    const fakten = await faktenSammeln(api, umgebung, level.nr, issues, issue);
    const stand = PRUEFUNGEN[level.nr](fakten);
    const text = issueText(level, stand, { ...umgebung, auftrag: fakten.auftrag });
    if (!issue) {
      issue = await api("POST", `/repos/${repo}/issues`, {
        title: `Level ${level.nr}: ${level.titel}`, body: text, labels: ["quest"],
      });
    } else if (issue.state === "closed" || issue.body.replace(/\r\n/g, "\n") !== text) {
      await api("PATCH", `/repos/${repo}/issues/${issue.number}`, { body: text, state: "open" });
    }
    const offen = Object.keys(level.aufgaben).filter((id) => !stand[id]);
    melden(`Level ${level.nr}: ${offen.length ? `offen: ${offen.join(", ")}` : "geschafft"}`);
    if (offen.length) return level.nr;

    const pfad = `/repos/${repo}/issues/${issue.number}`;
    await api("POST", `${pfad}/comments`, { body: `**Level ${level.nr} geschafft!** ${level.fertig}` });
    await api("PATCH", pfad, { state: "closed", state_reason: "completed" });
    // Zuletzt, damit ein abgebrochener Lauf beim nächsten Mal weitermacht.
    await api("POST", `${pfad}/labels`, { labels: ["geschafft"] });
  }
  return null;
}

module.exports = { spielen, issueText };
