// Einstieg für GitHub Actions. Alle Angaben kommen aus der Umgebung des Ablaufs.

const { readFileSync } = require("node:fs");
const { spielen } = require("./lauf.js");

const { GITHUB_API_URL, GITHUB_REPOSITORY, GITHUB_REPOSITORY_OWNER, HAUPTZWEIG, GITHUB_TOKEN } = process.env;

async function api(methode, pfad, daten) {
  const antwort = await fetch(GITHUB_API_URL + pfad, {
    method: methode,
    headers: {
      accept: "application/vnd.github+json",
      authorization: `Bearer ${GITHUB_TOKEN}`,
      "x-github-api-version": "2022-11-28",
    },
    body: daten && JSON.stringify(daten),
  });
  if (!antwort.ok) throw new Error(`${methode} ${pfad}: ${antwort.status} ${await antwort.text()}`);
  return antwort.json();
}

async function labelAnlegen(name, color, description) {
  try {
    await api("POST", `/repos/${GITHUB_REPOSITORY}/labels`, { name, color, description });
  } catch (fehler) {
    if (!fehler.message.includes(": 422 ")) throw fehler; // 422: Das Label gibt es schon.
  }
}

async function start() {
  await labelAnlegen("quest", "007ba7", "Level von GitHub-Quest");
  await labelAnlegen("geschafft", "2da44e", "Vom Spielleiter bestätigt");
  await spielen(api, {
    repo: GITHUB_REPOSITORY,
    besitzer: GITHUB_REPOSITORY_OWNER,
    hauptzweig: HAUPTZWEIG,
    turm: readFileSync("spielwiese/turm.txt", "utf8"),
  }, console.log);
}

start().catch((fehler) => {
  console.error(fehler);
  process.exitCode = 1;
});
