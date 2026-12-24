// Zeigt die Level und liest den Spielstand aus den Issues des Repositorys.

// Auf GitHub Pages steckt der Name in der Adresse, lokal gilt die Vorgabe.
function repoName({ hostname, pathname }) {
  const besitzer = hostname.match(/^([\w-]+)\.github\.io$/)?.[1];
  const projekt = pathname.split("/")[1];
  return besitzer && projekt ? `${besitzer}/${projekt}` : "Markymark-collab/github-quest";
}

// Ergibt je Level: geschafft, dran, gesperrt oder geplant.
function levelStand(issues) {
  let frei = true;
  return LEVEL.map((level) => {
    const issue = issues.find((i) => i.body?.includes(marke(level.nr)));
    const geschafft = Boolean(issue?.labels.some((l) => l.name === "geschafft"));
    let stand = "gesperrt";
    if (geschafft) stand = "geschafft";
    else if (!level.aufgaben) stand = "geplant";
    else if (frei) stand = "dran";
    if (!geschafft) frei = false;
    return { ...level, stand, link: issue?.html_url };
  });
}

const WORTE = { geschafft: "Geschafft", dran: "Jetzt dran", gesperrt: "Gesperrt", geplant: "In Vorbereitung" };

function neu(tag, klasse, text) {
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  if (text) e.textContent = text;
  return e;
}

function levelKarte(level) {
  const karte = neu("li", `level ${level.stand}`);
  const text = neu("div");
  const titel = neu("h3");
  if (level.link) {
    const link = neu("a", "", level.titel);
    link.href = level.link;
    titel.append(link);
  } else {
    titel.textContent = level.titel;
  }
  text.append(titel, neu("p", "", level.lernt), neu("p", "zustand", WORTE[level.stand]));
  const abzeichen = neu("span", "abzeichen", String(level.nr));
  abzeichen.setAttribute("aria-hidden", "true");
  karte.append(abzeichen, text);
  return karte;
}

function zeigen(issues) {
  const level = levelStand(issues);
  const teile = [...new Set(level.map((l) => l.teil))].map((teil) => {
    const abschnitt = neu("section");
    const liste = neu("ol");
    liste.append(...level.filter((l) => l.teil === teil).map(levelKarte));
    abschnitt.append(neu("h2", "", teil), liste);
    return abschnitt;
  });
  document.getElementById("karte").replaceChildren(...teile);

  const geschafft = level.filter((l) => l.stand === "geschafft").length;
  const dran = level.find((l) => l.stand === "dran");
  document.getElementById("balken").value = geschafft;
  document.getElementById("stand").textContent = `${geschafft} von ${level.length} Leveln geschafft`;
  const weiter = document.getElementById("weiter");
  weiter.hidden = !dran?.link;
  if (dran?.link) {
    weiter.href = dran.link;
    weiter.textContent = `Weiter mit Level ${dran.nr}: ${dran.titel}`;
  }
}

async function laden() {
  zeigen([]);
  const stand = document.getElementById("stand");
  stand.textContent = "Spielstand wird geladen …";
  try {
    const antwort = await fetch(
      `https://api.github.com/repos/${repoName(window.location)}/issues?labels=quest&state=all&per_page=100`,
      { cache: "no-cache" }
    );
    if (!antwort.ok) throw new Error(String(antwort.status));
    const issues = await antwort.json();
    zeigen(issues);
    if (!issues.length) stand.textContent = "Noch kein Level angelegt. Der Spielleiter startet nach dem ersten Hochladen.";
  } catch (fehler) {
    stand.textContent = {
      404: "Noch kein Spielstand: Das Repository ist nicht zu finden.",
      403: "GitHub antwortet gerade nicht mehr, weil zu oft gefragt wurde. Bitte später neu laden.",
      429: "GitHub antwortet gerade nicht mehr, weil zu oft gefragt wurde. Bitte später neu laden.",
    }[fehler.message] ?? "Der Spielstand ließ sich nicht laden. Bitte die Verbindung prüfen und neu laden.";
  }
}

if (typeof document !== "undefined") laden();
