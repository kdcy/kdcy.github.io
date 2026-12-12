/* ==========================================================
   Guitar view — a playable electric guitar drawn in SVG:
   black offset body, black pickguard with a cream pinstripe,
   chrome humbuckers and bridge, dark board with cream shark-fin
   inlays, 3+3 headstock with the owner's name in script.
   Clickable layer on top: frets, open/mute at the nut, tuners
   (pluck one string) and a strum zone between the pickups.

   const g = GuitarView(el, { name, onFret, onNut, onPluck, onStrum })
   g.render(frets, hint)   frets[s] = 0..12 | "x"   (s: 0 = low E)
   g.ring(s)               string vibration
   ========================================================== */
window.GuitarView = function (el, opts) {
  const VW = 1000;
  const VH = 360;
  const FRETS = 12;
  const NUT = 866;
  const BRIDGE = 56;
  const SCALE = 2 * (NUT - 348); // fret 12 lands on the body joint
  const fretX = (n) => NUT - SCALE * (1 - Math.pow(2, -n / 12));
  // s = 0 (low E) is the top string, as on a guitar facing you
  const strY = (s) => 180 + (s - 2.5) * 18.6;
  const GAUGE = [3.3, 2.8, 2.3, 1.8, 1.4, 1.1];
  // 3+3 headstock: low strings on top, nearest post = outermost string
  const POSTS = [
    [908, 128],
    [938, 122],
    [968, 116],
    [968, 244],
    [938, 238],
    [908, 232],
  ];
  const keyY = (s) => (s < 3 ? 112 - (POSTS[s][0] - 900) * 0.24 - 14 : 248 + (POSTS[s][0] - 900) * 0.23 + 14);
  const pct = (v, of) => ((v / of) * 100).toFixed(3) + "%";

  /* ---------- drawing ---------- */
  const chrome = "url(#chrome)";

  const inlays = [1, 3, 5, 7, 9]
    .map((n) => {
      const l = fretX(n) + 5;
      const r = fretX(n - 1) - 5;
      const w = r - l;
      const t = 129;
      const b = 231;
      return (
        `<rect x="${l}" y="${t}" width="${w}" height="${b - t}" fill="#ece3cf"/>` +
        `<path d="M${l + w * 0.22} ${b - 6} L${l + w * 0.4} ${b - 6} L${r - w * 0.22} ${t + 6} L${r - w * 0.4} ${t + 6}Z" fill="#141210"/>`
      );
    })
    .join("");
  const cross12 = `<use href="#orn-cross" x="${(fretX(11) + fretX(12)) / 2 - 15}" y="160" width="30" height="40" class="inst__cross"/>`;

  const fretWires = Array.from({ length: FRETS }, (_, i) => {
    const x = fretX(i + 1);
    return `<rect x="${x - 1.6}" y="122" width="3.2" height="116" rx="1.2" fill="${chrome}"/>`;
  }).join("");

  const humbucker = (x) => {
    const poles = [x + 11, x + 29]
      .map((px) => Array.from({ length: 6 }, (_, s) => `<circle cx="${px}" cy="${strY(s)}" r="3.2" fill="${chrome}"/>`).join(""))
      .join("");
    return (
      `<rect x="${x - 6}" y="108" width="52" height="144" rx="4" fill="#0a0a0a" stroke="#2c2c2c"/>` +
      `<rect x="${x}" y="114" width="40" height="132" rx="5" fill="#0d0d0d" stroke="${chrome}" stroke-width="3"/>` +
      poles
    );
  };

  const strings = Array.from({ length: 6 }, (_, s) => {
    const y = strY(s);
    const [px, py] = POSTS[s];
    const wound = s < 3 ? `<line class="s__wind" x1="${BRIDGE}" y1="${y}" x2="${NUT}" y2="${y}" stroke-width="${GAUGE[s]}"/>` : "";
    return `<g class="s s--${s}">
      <line class="s__line" x1="${BRIDGE}" y1="${y}" x2="${NUT}" y2="${y}" stroke-width="${GAUGE[s]}"/>
      ${wound}
      <line class="s__line s__head" x1="${NUT}" y1="${y}" x2="${px}" y2="${py}" stroke-width="${GAUGE[s] * 0.8}"/>
    </g>`;
  }).join("");

  const tuners = POSTS.map(([x, y], s) => {
    const ky = keyY(s);
    return (
      `<line x1="${x}" y1="${y}" x2="${x}" y2="${ky}" stroke="#bdbdb9" stroke-width="4"/>` +
      `<rect x="${x - 8}" y="${ky - 9}" width="16" height="18" rx="5" fill="${chrome}" stroke="#777" stroke-width=".6"/>` +
      `<circle cx="${x}" cy="${y}" r="6.5" fill="${chrome}" stroke="#555" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="2" fill="#333"/>`
    );
  }).join("");

  const name = (opts.name || "").split(" ").pop();

  el.innerHTML = `
    <svg class="inst__svg" viewBox="0 0 ${VW} ${VH}" aria-hidden="true">
      <defs>
        <linearGradient id="chrome" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#f4f4f2"/><stop offset=".45" stop-color="#a9aaa8"/>
          <stop offset=".55" stop-color="#7c7d7b"/><stop offset="1" stop-color="#e2e2df"/>
        </linearGradient>
        <radialGradient id="body-sheen" cx="35%" cy="25%" r="80%">
          <stop offset="0" stop-color="#2b2b2b"/><stop offset=".55" stop-color="#121212"/><stop offset="1" stop-color="#070707"/>
        </radialGradient>
        <linearGradient id="board" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#1d1a18"/><stop offset=".5" stop-color="#141110"/><stop offset="1" stop-color="#1b1816"/>
        </linearGradient>
      </defs>

      <!-- body -->
      <path class="inst__body" d="M350 122C338 108 336 84 354 64C364 52 356 36 334 40C290 50 246 76 186 66C120 54 50 26 26 66C10 96 14 140 14 180C14 236 8 292 44 326C84 356 176 352 236 338C296 324 334 298 348 264C354 252 356 244 350 238Z"
            fill="url(#body-sheen)" stroke="#d9d0bf" stroke-width="2.2"/>
      <path d="M344 124C334 108 334 88 344 74C350 64 344 56 334 60C292 78 250 96 190 88L130 88C108 88 100 104 100 124L100 260C100 284 116 296 138 296L290 296C320 296 342 276 344 252Z"
            fill="#151515" stroke="#e8dfcf" stroke-width="1.1"/>
      <g fill="${chrome}">
        <circle cx="112" cy="100" r="2.2"/><circle cx="210" cy="94" r="2.2"/><circle cx="318" cy="80" r="2.2"/>
        <circle cx="112" cy="282" r="2.2"/><circle cx="220" cy="286" r="2.2"/><circle cx="330" cy="266" r="2.2"/>
      </g>
      <use href="#orn-cross" x="236" y="262" width="18" height="24" class="inst__guard-cross"/>
      ${humbucker(166)}
      ${humbucker(276)}
      <!-- tailpiece + bridge -->
      <rect x="44" y="118" width="24" height="124" rx="7" fill="${chrome}" stroke="#666" stroke-width=".8"/>
      ${Array.from({ length: 6 }, (_, s) => `<circle cx="56" cy="${strY(s)}" r="3" fill="#2a2a2a"/>`).join("")}
      <rect x="112" y="118" width="16" height="124" rx="5" fill="${chrome}" stroke="#666" stroke-width=".8"/>
      ${Array.from({ length: 6 }, (_, s) => `<rect x="114" y="${strY(s) - 4}" width="12" height="8" rx="2" fill="#9a9b98"/>`).join("")}
      <!-- control plate -->
      <path d="M42 288C60 266 110 264 136 284C150 312 112 344 68 338C46 334 36 308 42 288Z" fill="${chrome}" stroke="#777" stroke-width=".8"/>
      <circle cx="72" cy="314" r="11" fill="#161616" stroke="#5d5d5d" stroke-width="2"/>
      <circle cx="106" cy="296" r="11" fill="#161616" stroke="#5d5d5d" stroke-width="2"/>
      <circle cx="250" cy="236" r="6" fill="${chrome}"/>

      <!-- neck -->
      <rect x="340" y="120" width="${NUT - 340}" height="120" fill="url(#board)"/>
      <rect x="340" y="120" width="${NUT - 340}" height="2.4" fill="#e9e0cc"/>
      <rect x="340" y="237.6" width="${NUT - 340}" height="2.4" fill="#e9e0cc"/>
      ${inlays}
      ${cross12}
      ${fretWires}
      <rect x="${NUT - 2}" y="120" width="7" height="120" fill="#efe7d6"/>

      <!-- headstock -->
      <path d="M${NUT + 5} 120L900 112C940 104 975 96 992 90L996 270C975 266 940 258 900 248L${NUT + 5} 240Z"
            fill="#0e0e0e" stroke="#d9d0bf" stroke-width="2"/>
      <text x="952" y="188" class="inst__logo" transform="rotate(-6 952 188)">${name}</text>
      ${tuners}

      <!-- strings over everything -->
      ${strings}
    </svg>
    <div class="inst__hits"></div>`;

  /* ---------- clickable layer ---------- */
  const hits = el.querySelector(".inst__hits");
  let html = "";
  for (let s = 0; s < 6; s++) {
    const y = strY(s);
    const top = pct(y - 9.3, VH);
    const h = pct(18.6, VH);
    for (let f = 1; f <= FRETS; f++) {
      const l = fretX(f);
      html += `<button type="button" class="hit fret" data-s="${s}" data-f="${f}" style="left:${pct(l, VW)};width:${pct(fretX(f - 1) - l, VW)};top:${top};height:${h}" aria-label="String ${6 - s}, fret ${f}"><i></i></button>`;
    }
    html += `<button type="button" class="hit nut" data-s="${s}" style="left:${pct(NUT + 6, VW)};width:${pct(24, VW)};top:${top};height:${h}" aria-label="String ${6 - s}: open or muted"></button>`;
    const [px] = POSTS[s];
    const ky = keyY(s);
    html += `<button type="button" class="hit tuner" data-pluck="${s}" style="left:${pct(px - 11, VW)};width:${pct(22, VW)};top:${pct(ky - 12, VH)};height:${pct(24, VH)}" title="Pluck string ${6 - s} (key ${6 - s})" aria-label="Pluck string ${6 - s}"></button>`;
  }
  html += `<button type="button" class="hit strum-zone" data-action="strum" style="left:${pct(214, VW)};width:${pct(56, VW)};top:${pct(114, VH)};height:${pct(132, VH)}" aria-label="Strum"><span>strum</span></button>`;
  hits.innerHTML = html;

  const groups = [...el.querySelectorAll(".s")];
  const fretBtns = [...hits.querySelectorAll(".fret")];
  const nutBtns = [...hits.querySelectorAll(".nut")];

  function render(frets, hint) {
    fretBtns.forEach((b) => {
      const s = +b.dataset.s;
      const f = +b.dataset.f;
      b.classList.toggle("is-down", frets[s] === f);
      b.classList.toggle("is-hint", !!hint && hint[s] === f);
    });
    nutBtns.forEach((b) => {
      const s = +b.dataset.s;
      b.textContent = frets[s] === "x" ? "×" : frets[s] === 0 ? "○" : "";
      b.classList.toggle("is-muted", frets[s] === "x");
      b.classList.toggle("is-hint", !!hint && (hint[s] === 0 || hint[s] === "x"));
      b.dataset.hint = hint ? (hint[s] === "x" ? "×" : hint[s] === 0 ? "○" : "") : "";
    });
    groups.forEach((g, s) => g.classList.toggle("is-muted", frets[s] === "x"));
  }

  function ring(s) {
    const g = groups[s];
    g.classList.remove("is-ringing");
    void g.getBoundingClientRect();
    g.classList.add("is-ringing");
  }

  return { render, ring, frets: FRETS };
};
