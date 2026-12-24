// Prüfregeln: Aus den Fakten von GitHub wird je Aufgabe wahr oder falsch. Ohne Netzzugriff, damit testbar.

const { createHash } = require("node:crypto");

const hash = (text) => createHash("sha256").update(text).digest("hex");

// Als Prüfsumme, damit das Lösungswort nicht hier zu lesen ist.
const WORT = "3702d34ed2b03f397d4f442929d4dc6f24a60c39dfeb1c1b02d9f0ffef6a2cb0";
const TURM = "db1e146ba1b5a9359c50025dfc275abbe884a09aa22d7fe065bef6ddc1b5f3e0";
const STECKBRIEF_DATEI = "spielwiese/steckbrief.md";
const TURM_DATEI = "spielwiese/turm.txt";

function enthaeltWort(text, gesucht = WORT) {
  return (text ?? "").toUpperCase().split(/[^A-ZÄÖÜ]+/).some((wort) => hash(wort) === gesucht);
}

const turmSteht = (text) => hash(text.replace(/\r\n/g, "\n").trimEnd()) === TURM;

function issueStand(issue) {
  const punkte = [...(issue?.body ?? "").matchAll(/^\s*[-*] \[([ xX])\]/gm)];
  return {
    issue: Boolean(issue),
    liste: punkte.length >= 3 && punkte.some((p) => p[1] !== " "),
    label: (issue?.labels ?? []).length > 0,
  };
}

const anzahl = (stand) => Object.values(stand).filter(Boolean).length;
const amWeitesten = (staende) => staende.reduce((a, b) => (anzahl(b) > anzahl(a) ? b : a));

const verweist = (text, nummer) =>
  new RegExp(`\\b(close[sd]?|fix(e[sd])?|resolve[sd]?):?\\s+#${nummer}\\b`, "i").test(text ?? "");

const istRevert = (pr) => /^revert-/.test(pr.head.ref);

const PRUEFUNGEN = {
  1: ({ eigeneIssues }) => amWeitesten([issueStand(null), ...eigeneIssues.map(issueStand)]),

  2: ({ branches, prs }) => {
    // Wer schon übernommen und den Branch gelöscht hat, soll nicht festhängen.
    const uebernommen = prs.some((pr) => pr.merged_at && pr.dateien.includes(STECKBRIEF_DATEI));
    return {
      branch: uebernommen || branches.length > 0,
      datei: uebernommen || branches.some((b) => b.dateien.includes(STECKBRIEF_DATEI)),
    };
  },

  3: ({ prs, auftrag }) => amWeitesten([
    { pr: false, verweis: false, kommentar: false, merge: false },
    ...prs.filter((pr) => !istRevert(pr)).map((pr) => ({
      pr: true,
      verweis: verweist(pr.body, auftrag),
      kommentar: pr.zeilenkommentare > 0,
      merge: Boolean(pr.merged_at),
    })),
  ]),

  4: ({ prs, kommentare, turm }) => {
    const amTurm = prs.filter((pr) => pr.merged_at && pr.dateien.includes(TURM_DATEI));
    const einsturz = amTurm.some((pr) => !istRevert(pr));
    const rettung = einsturz && amTurm.some(istRevert);
    return {
      wort: kommentare.some((text) => enthaeltWort(text)),
      einsturz,
      rettung,
      turm: rettung && turmSteht(turm),
    };
  },
};

module.exports = { PRUEFUNGEN, enthaeltWort, turmSteht, hash };
