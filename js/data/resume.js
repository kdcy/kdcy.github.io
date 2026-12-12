/* ==========================================================
   Résumé data for the guitar game (guitar.html).

   Each section is sealed by a chord. Fret that chord on the
   fretboard and strum to break the seal and reveal the entries.
   After every seal is broken, the encore asks for a progression.

   Chord shapes list frets from the LOW E string to the HIGH e string.
   0 = open string, "x" = muted, 1-5 = fret number.
   EDIT the `entries` with your real info (keep it in your own words).
   ========================================================== */
window.CHORDS = {
  Em: [0, 2, 2, 0, 0, 0],
  Am: ["x", 0, 2, 2, 1, 0],
  C: ["x", 3, 2, 0, 1, 0],
  G: [3, 2, 0, 0, 0, 3],
  D: ["x", "x", 0, 2, 3, 2],
  E: [0, 2, 2, 1, 0, 0],
  A: ["x", 0, 2, 2, 2, 0],
  Dm: ["x", "x", 0, 2, 3, 1],
};

window.RESUME = {
  playerClass: "Six-string initiate", // TODO: your title

  sections: [
    {
      id: "background",
      title: "Background",
      seal: "Seal of Origins",
      chord: "Em",
      entries: [
        { label: "Where I'm from", detail: "[City, country — one line about growing up there.]" },
        { label: "How I got into tech", detail: "[The moment that started it.]" },
      ],
    },
    {
      id: "education",
      title: "Education",
      seal: "Seal of the Scholar",
      chord: "Am",
      entries: [
        { label: "[University]", detail: "[Degree / major], 2025 — now. [Favourite course.]" },
        { label: "[High school]", detail: "[Years]. [One line about it.]" },
      ],
    },
    {
      id: "skills",
      title: "Skills",
      seal: "Seal of the Craft",
      chord: "C",
      entries: [
        { label: "HTML & CSS", detail: "[e.g. built this whole gothic theme by hand.]" },
        { label: "JavaScript", detail: "[e.g. wrote the guitar you're playing right now.]" },
        { label: "Git & GitHub", detail: "[add, commit, push — and what it saved you from.]" },
        { label: "Guitar", detail: "[How long you've played, what you play.]" },
      ],
    },
    {
      id: "projects",
      title: "Projects",
      seal: "Seal of Works",
      chord: "G",
      entries: [
        { label: "Project 1", detail: "[One-line summary.]", href: "projects.html#project-1" },
        { label: "Hour of Code", detail: "[One-line summary.]", href: "projects.html#project-2" },
        { label: "Robotics", detail: "[One-line summary.]", href: "projects.html#project-3" },
        { label: "This website", detail: "A VS Code-shaped site in charcoal, cream and coral, with a cursed guitar inside.", href: "projects.html#project-4" },
      ],
    },
    {
      id: "activities",
      title: "Activities",
      seal: "Seal of Deeds",
      chord: "D",
      entries: [
        { label: "[Club]", detail: "[Your role in a club or society.]" },
        { label: "[Volunteering]", detail: "[Where, and what you did.]" },
      ],
    },
  ],

  /* unlocked after every seal is broken: play these chords in order */
  encore: {
    title: "Encore",
    progression: ["Em", "C", "G", "D"],
    text: "The last seal falls. The strings keep ringing long after you stop.",
  },
};
