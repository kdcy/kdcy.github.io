/* ==========================================================
   Résumé data for the Crypt game (crypt.html).
   Each room = one section of your résumé. Each item = one entry.
   EDIT the `label`, `tag` and `detail` fields with your real info.
   `name` is the one word players type: "take quill".
   Map coordinates: x = column (0-2), y = row (0 = top).
   ========================================================== */
window.RESUME = {
  playerClass: "Information Systems initiate", // TODO: your title

  rooms: {
    gate: {
      name: "The Iron Gate",
      section: "Start",
      x: 1,
      y: 2,
      exits: { n: "nave" },
      text:
        "Rain on black iron. Behind the gate a cathedral leans into the fog. Every room inside holds a piece of who I am.",
      items: [],
    },

    nave: {
      name: "The Nave",
      section: "Education",
      x: 1,
      y: 1,
      exits: { s: "gate", n: "tower", w: "catacombs", e: "reliquary" },
      text: "Long pews, cold candles. On the altar lie the records of where I studied.",
      items: [
        { id: "seal", name: "seal", label: "Wax Seal of [University]", tag: "education", detail: "[Degree / major], 2025 — now. [Favourite course or something you're proud of.]" },
        { id: "diploma", name: "diploma", label: "Rolled Diploma", tag: "education", detail: "[High school name], [years]. [One line about it.]" },
      ],
    },

    reliquary: {
      name: "The Reliquary",
      section: "Skills",
      x: 2,
      y: 1,
      exits: { w: "nave" },
      text: "Glass cases line the walls. Each relic is a skill I've earned the hard way.",
      items: [
        { id: "quill", name: "quill", label: "Quill of HTML", tag: "skill", detail: "[How well you know it and where you used it.]" },
        { id: "ink", name: "ink", label: "Vial of CSS", tag: "skill", detail: "[e.g. built this whole gothic theme by hand.]" },
        { id: "dagger", name: "dagger", label: "JavaScript Dagger", tag: "skill", detail: "[e.g. wrote the game you're playing.]" },
        { id: "lantern", name: "lantern", label: "Lantern of Git", tag: "skill", detail: "[add, commit, push — and the time it saved you.]" },
        { id: "chalice", name: "chalice", label: "[Another skill] Chalice", tag: "skill", detail: "[Python? Arduino? A language you speak?]" },
      ],
    },

    catacombs: {
      name: "The Catacombs",
      section: "Projects",
      x: 0,
      y: 1,
      exits: { e: "nave", n: "scriptorium" },
      text: "Bones, dust, and the remains of past projects. Something metal glints in an alcove.",
      items: [
        { id: "tablet", name: "tablet", label: "Stone Tablet — Project 1", tag: "project", detail: "[One-line summary of Project 1.] See projects.html#project-1" },
        { id: "hourglass", name: "hourglass", label: "Hourglass — Hour of Code", tag: "project", detail: "[One-line summary of your Hour of Code project.]" },
        { id: "automaton", name: "automaton", label: "Brass Automaton — Robotics", tag: "project", detail: "[One-line summary of the robot.]" },
        { id: "mirror", name: "mirror", label: "Black Mirror — this website", tag: "project", detail: "A VS Code-shaped site in charcoal, cream and coral. You're inside it." },
        { id: "key", name: "key", label: "Rusted Iron Key", tag: "key", kind: "key", detail: "Heavy, old, shaped for a tower door." },
      ],
    },

    scriptorium: {
      name: "The Scriptorium",
      section: "Activities",
      x: 0,
      y: 0,
      exits: { s: "catacombs", e: "tower" },
      text: "Desks stacked with letters and ribbons — everything I've done outside class.",
      items: [
        { id: "banner", name: "banner", label: "Torn Banner — [Club]", tag: "activity", detail: "[Your role in a club or society.]" },
        { id: "candle", name: "candle", label: "Votive Candle — [Volunteering]", tag: "activity", detail: "[Where you volunteered and what you did.]" },
        { id: "medal", name: "medal", label: "Tarnished Medal — [Competition]", tag: "activity", detail: "[Olympiad, hackathon, sport — and the result.]" },
      ],
    },

    tower: {
      name: "The Bell Tower",
      section: "Contact",
      x: 1,
      y: 0,
      exits: { s: "nave", w: "scriptorium" },
      locked: true,
      key: "key",
      bell: true,
      text: "Wind howls through the arches. A great bronze bell hangs above you, waiting.",
      items: [],
    },
  },
};
