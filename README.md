# kdcy.github.io

My personal website for **SITE 1101 – Principles of Information Systems** (Fall 2026).
A gothic, distressed-print theme in charcoal, cream and coral, with a glowing background,
glass cards and a pill-shaped top menu. Hosted on GitHub Pages.

**Live site:** https://kdcy.github.io

## Pages

| File | Page | What's on it |
| --- | --- | --- |
| `index.html` | Home | My name and the whole résumé along one string: photo + intro, background, education, skills, all four projects, links. Every chapter is open. |
| `about.html` | About | Background, education timeline, skills, currently |
| `projects.html` | Projects | Logic Gates, Hour of AI, Robotics, this website |
| `guitar.html` | GuitarMaster | **The game**, separate from the site: play guitar chords to unlock résumé sections. |

## Features

- One script (`js/shell.js`) adds the top bar, page menu, GitHub button, glowing background and footer
  to every page, so each HTML file only contains its own content.
- Home: chapters sit on a guitar string that slides left. Swipe sideways, click the arrows or press
  `←`/`→`; the pick and the coral part of the string follow you. Content lives in `js/data/chapters.js`.
- GuitarMaster (the game): the résumé is laid out along one guitar string. Each section is sealed by a chord
  (Em, Am, C, G). Fret the chord on the playable guitar and strum to break the seal. The section
  unlocks and the trail slides left to the next stop. The last stop is an encore progression.
  Sound is synthesized in the browser (Karplus-Strong plucked strings plus a generated reverb). XP, levels and
  achievements are saved in `localStorage`. Keys: `1`–`6` pluck strings, `Space` strums, `H` hint, `C` clear,
  `←`/`→` move along the trail.
- Big titles decode from code (`>><0101`) into letters, then words (`Effects.scramble` in `js/effects.js`). Ornaments (pixel crosses, barbed vines, dividers) are drawn in SVG by code.
- Background: drifting coral glow, glass cards, headings that blur in.
- Responsive: on phones the menu drops to its own row and cards stack.

## Structure

```
├── index.html            Home
├── about.html            About
├── projects.html         Projects
├── guitar.html           GuitarMaster, the game
├── css/
│   ├── tokens.css        colours, fonts, sizes (the palette lives here)
│   ├── base.css          reset, typography, grain texture
│   ├── shell.css         top bar, pill menu, page width
│   ├── components.css    page content: cards, timeline, projects, footer
│   ├── effects.css       glow background, glass, reveal animations
│   ├── trail.css         the string with chapters (Home and the game)
│   ├── home.css          Home: name header, chapter cards
│   └── guitar.css        the game: guitar, stats
├── js/
│   ├── config.js         ← name, GitHub username, pages (edit this first)
│   ├── sprite.js         SVG icons + the ornate cross
│   ├── ornaments.js      draws vines and dividers
│   ├── shell.js          builds the top bar, menu, background and footer
│   ├── effects.js        glow, reveals, cursor spotlight
│   ├── data/chapters.js  ← Home chapters (edit your info here)
│   ├── data/resume.js    game sections, their chords, the encore
│   ├── lib/
│   │   ├── guitar-synth.js   plucked-string sound
│   │   ├── guitar-view.js    the playable guitar (drawn as a shadow)
│   │   └── string-trail.js   sections laid along one string
│   └── pages/            page-specific scripts (home.js, guitar.js)
└── assets/img/           KDCY logo, painting logo + favicon, profile photo, video thumbnails
```

## Run locally

No build step. Open `index.html` in a browser, or use the VS Code **Live Server** extension.

## Palette

| | |
| --- | --- |
| Charcoal | `#2a2a2a` |
| Cream | `#f3efe8` |
| Coral | `#ff8e74` |

Fonts: Jacquard 24, a pixel blackletter (headings), Inter (body), JetBrains Mono (small labels), Pinyon Script (quotes).
