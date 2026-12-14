/**
 * Copy and configuration for the retro Mac mini game in the About section.
 *
 * Everything a human would want to edit lives here: the teaser text, the window
 * chrome labels and the facts each recovered file unlocks.
 */

import type { Lang } from "./i18n";

export type MiniGameFact = {
  /** Stable id, also used inside the localStorage record of unlocked files. */
  id: string;
  /** Filename shown on the floppy in the game and in the recovered file list. */
  file: string;
  title: string;
  text: string;
};

export const MINIGAME_COPY = {
  headline: "Want to unlock more about me?",
  subtext:
    "Five personal files went missing in an old backup. Recover them in a small retro Mac app and each one tells you something the rest of this page does not.",
  button: "Open Profile Recovery",
  windowTitle: "Profile Recovery",
  statusIdle: "Ready. Insert disk to begin.",
  statusInProgress: "Recovering profile data…",
  statusComplete: "Profile recovery complete.",
  statusLocked: "Disk drive locked. Please wait.",
  lockTitle: "Disk error",
  lockText:
    "The bugs corrupted the read head. The drive needs five minutes to cool down before another recovery attempt.",
  lockReady: "The drive is ready again.",
  lockButton: "Insert disk",
} as const;

/** The five files scattered around the disk, in the order they are listed. */
export const MINIGAME_FACTS: MiniGameFact[] = [
  {
    id: "fact-1",
    file: "Origin.txt",
    title: "It started with curiosity, not a plan",
    text: "In 2019 I wanted to know how websites actually worked, so I built one. Then small tools for my family, mostly to fix things that annoyed them. Nobody told me to — that is still the reason I like this job.",
  },
  {
    id: "fact-2",
    file: "Builds.txt",
    title: "I build things people actually open",
    text: "My favourite projects are the ones with real users: a native iOS app, tooling for my karate club, infrastructure I host myself. A project only feels finished to me once someone else relies on it.",
  },
  {
    id: "fact-3",
    file: "Setup.txt",
    title: "Apprenticeship by day, BMS-W on top",
    text: "I work as an apprentice application developer and attend the Vocational Baccalaureate alongside it. Two schedules, one calendar — which is exactly why I plan carefully and write code my future self can still read.",
  },
  {
    id: "fact-4",
    file: "Offline.txt",
    title: "Karate keeps me honest",
    text: "Brown belt at Kaisho Karate Bassersdorf, competing in Kata, and teaching the kids' group since 2025. Repetition until it is clean — the same habit I bring to refactoring.",
  },
  {
    id: "fact-5",
    file: "Random.txt",
    title: "Four languages and a permanent soundtrack",
    text: "German, Italian, English and French, with Spanish in progress. And I rarely code in silence — the top tracks in the Spotify card are genuinely what was playing while I built it.",
  },
];

/** Appears only once all five files are recovered. */
export const MINIGAME_SECRET: MiniGameFact = {
  id: "fact-secret",
  file: "Trash.txt",
  title: "There is a second easter egg on this site",
  text: "Close this window and choose Arcade under ‘On my desk’ on the homepage. It opens in a new tab.",
};

export const MINIGAME_STORAGE_KEY = "sm.about.recovered";
/** Hearts left and, if the player ran out, the moment the drive unlocks again. */
export const MINIGAME_LOCK_KEY = "sm.about.run";

const LOCAL_COPY = {
  en: {
    ...MINIGAME_COPY,
    close: "Close the mini app", views: "Mini app views", disk: "Disk", files: "Files",
    recovered: "Files recovered", restart: "Restart", playAgain: "Play again", reveal: "Reveal without playing",
    revealRest: "Reveal the rest", cooling: "The drive is cooling down", controls: "Move with the arrows or pad. A bug costs one heart.",
    boot: "Welcome to Macintosh", secretHint: "One more file is in the Trash.", remainingHint: "Return to the disk to find the rest.",
    back: "Back to disk", explore: "Keep exploring", achievement: "Achievement unlocked", recoveredFile: "Recovered",
    lockedFile: "Locked file", pendingFile: "Not recovered yet", board: "Game board. Use the arrow keys to move and collect files.",
    focus: "Focus the desktop to take control", move: "Then use the arrow keys", pad: "Direction controls",
    directions: { Up: "Up", Left: "Left", Right: "Right", Down: "Down" },
    lives: (left: number, max: number) => `${left} of ${max} hearts left`,
    lockMinutes: (minutes: number) => `Locked for another ${minutes} min.`,
  },
  de: {
    headline: "Profil-Wiederherstellung",
    subtext: "In einem alten Backup fehlen fünf persönliche Dateien. Stelle sie auf dem Retro-Desktop wieder her und entdecke die Geschichten darin.",
    button: "Wiederherstellung öffnen", windowTitle: "Profil wiederherstellen", statusIdle: "Bereit. Diskette einlegen.",
    statusInProgress: "Profildaten werden wiederhergestellt …", statusComplete: "Profil wiederhergestellt.", statusLocked: "Laufwerk gesperrt. Bitte warten.",
    lockTitle: "Lesefehler", lockText: "Die Käfer haben den Lesekopf beschädigt. Das Laufwerk muss fünf Minuten abkühlen.",
    lockReady: "Das Laufwerk ist wieder bereit.", lockButton: "Diskette einlegen",
    close: "Minispiel schliessen", views: "Ansichten des Minispiels", disk: "Diskette", files: "Dateien",
    recovered: "Dateien wiederhergestellt", restart: "Neu starten", playAgain: "Erneut spielen", reveal: "Ohne Spielen anzeigen",
    revealRest: "Übrige Dateien anzeigen", cooling: "Das Laufwerk kühlt ab", controls: "Steuere mit Pfeiltasten oder Steuerkreuz. Ein Käfer kostet ein Herz.",
    boot: "Willkommen auf dem Macintosh", secretHint: "Eine weitere Datei liegt im Papierkorb.", remainingHint: "Auf der Diskette findest du die übrigen Dateien.",
    back: "Zurück zur Diskette", explore: "Weiter erkunden", achievement: "Erfolg freigeschaltet", recoveredFile: "Wiederhergestellt",
    lockedFile: "Gesperrte Datei", pendingFile: "Noch nicht wiederhergestellt", board: "Spielfeld. Bewege dich mit den Pfeiltasten und sammle Dateien.",
    focus: "Wähle den Desktop aus, um zu spielen", move: "Steuere dann mit den Pfeiltasten", pad: "Steuerkreuz",
    directions: { Up: "Nach oben", Left: "Nach links", Right: "Nach rechts", Down: "Nach unten" },
    lives: (left: number, max: number) => `Noch ${left} von ${max} Herzen`,
    lockMinutes: (minutes: number) => `Noch ${minutes} Min. gesperrt.`,
  },
  it: {
    headline: "Recupero del profilo",
    subtext: "In un vecchio backup mancano cinque file personali. Recuperali dal desktop rétro e scopri le storie che contengono.",
    button: "Apri il recupero", windowTitle: "Recupero del profilo", statusIdle: "Pronto. Inserisci il disco.",
    statusInProgress: "Recupero dei dati del profilo…", statusComplete: "Profilo recuperato.", statusLocked: "Unità bloccata. Attendi.",
    lockTitle: "Errore di lettura", lockText: "Gli insetti hanno danneggiato la testina. Lascia raffreddare l’unità per cinque minuti.",
    lockReady: "L’unità è di nuovo pronta.", lockButton: "Inserisci il disco",
    close: "Chiudi il minigioco", views: "Viste del minigioco", disk: "Disco", files: "File",
    recovered: "File recuperati", restart: "Ricomincia", playAgain: "Gioca ancora", reveal: "Mostra senza giocare",
    revealRest: "Mostra i file rimanenti", cooling: "L’unità si sta raffreddando", controls: "Usa le frecce o il pad. Ogni insetto costa un cuore.",
    boot: "Benvenuta su Macintosh", secretHint: "Nel Cestino c’è ancora un file.", remainingHint: "Torna al disco per trovare gli altri file.",
    back: "Torna al disco", explore: "Continua a esplorare", achievement: "Traguardo sbloccato", recoveredFile: "Recuperato",
    lockedFile: "File bloccato", pendingFile: "Non ancora recuperato", board: "Tabellone. Usa le frecce per muoverti e raccogliere i file.",
    focus: "Seleziona il desktop per prendere il controllo", move: "Poi muoviti con le frecce", pad: "Comandi direzionali",
    directions: { Up: "Su", Left: "Sinistra", Right: "Destra", Down: "Giù" },
    lives: (left: number, max: number) => `${left} cuori rimasti su ${max}`,
    lockMinutes: (minutes: number) => `Bloccata ancora per ${minutes} min.`,
  },
};

const LOCAL_FACTS = {
  de: [
    { file: "Anfang.txt", title: "Angefangen hat es mit Neugier", text: "2019 wollte ich wissen, wie Websites funktionieren, und baute selbst eine. Danach entstanden kleine Werkzeuge, die meiner Familie den Alltag erleichterten. Diese Neugier begleitet mich bis heute." },
    { file: "Projekte.txt", title: "Ich baue Dinge, die jemand benutzt", text: "Meine liebsten Projekte haben echte Nutzerinnen und Nutzer: eine native iOS-App, ein Werkzeug für meinen Karateverein und Infrastruktur, die ich selbst hoste. Fertig fühlt sich ein Projekt an, wenn sich jemand darauf verlässt." },
    { file: "Alltag.txt", title: "Lehre und BMS-W", text: "Ich mache eine Lehre als Applikationsentwicklerin und besuche daneben die Berufsmaturitätsschule. Zwei Stundenpläne in einem Kalender helfen mir, bewusst zu planen und verständlichen Code zu schreiben." },
    { file: "Offline.txt", title: "Was mir Karate beibringt", text: "Im Kaisho Karate Bassersdorf trage ich den braunen Gürtel, trete in Kata an und unterrichte seit 2025 Kinder. Beim Karate wie beim Refactoring wiederhole ich die Schritte, bis sie sitzen." },
    { file: "Musik.txt", title: "Vier Sprachen und ständig Musik", text: "Ich spreche Deutsch, Italienisch, Englisch und Französisch und lerne Spanisch. Beim Programmieren läuft fast immer Musik. Meine meistgehörten Titel findest du in der Spotify-Karte." },
    { file: "Papierkorb.txt", title: "Auf der Website steckt noch eine Überraschung", text: "Schliesse dieses Fenster und wähle auf der Startseite unter «Auf meinem Schreibtisch» die Karte «Arcade». Die Spielhalle öffnet sich in einem neuen Tab." },
  ],
  it: [
    { file: "Origini.txt", title: "Tutto è iniziato dalla curiosità", text: "Nel 2019 volevo capire come funzionassero i siti web, così ne ho creato uno. Poi ho costruito piccoli strumenti per risolvere problemi quotidiani della mia famiglia. È la stessa curiosità che mi accompagna oggi." },
    { file: "Progetti.txt", title: "Costruisco strumenti che vengono usati", text: "I miei progetti preferiti hanno utenti reali: un’app iOS nativa, uno strumento per il club di karate e un’infrastruttura che gestisco io. Per me un progetto è finito quando qualcuno ci conta." },
    { file: "Routine.txt", title: "Apprendistato e maturità professionale", text: "Faccio l’apprendistato nello sviluppo di applicazioni e frequento la scuola di maturità professionale. Due orari in un calendario mi aiutano a pianificare bene e a scrivere codice che capirò anche in futuro." },
    { file: "Offline.txt", title: "Cosa mi insegna il karate", text: "Ho la cintura marrone al Kaisho Karate Bassersdorf, gareggio nel kata e dal 2025 insegno ai bambini. Ripeto i gesti finché riescono bene, una pratica che porto anche nel refactoring." },
    { file: "Musica.txt", title: "Quattro lingue e una colonna sonora", text: "Parlo tedesco, italiano, inglese e francese e sto imparando lo spagnolo. Ascolto quasi sempre musica mentre programmo. I brani più ascoltati sono nella scheda Spotify." },
    { file: "Cestino.txt", title: "Il sito nasconde un’altra sorpresa", text: "Chiudi questa finestra e scegli Arcade nella sezione «Sulla mia scrivania» della pagina iniziale. La sala giochi si aprirà in una nuova scheda." },
  ],
};

export function miniGameText(lang: Lang) {
  const original = [...MINIGAME_FACTS, MINIGAME_SECRET];
  const items = lang === "en" ? original : original.map((fact, index) => ({ ...fact, ...LOCAL_FACTS[lang][index] }));
  return { copy: LOCAL_COPY[lang], items };
}

export const ARCADE_PATH = "/assets/arcade/arcade.html";
