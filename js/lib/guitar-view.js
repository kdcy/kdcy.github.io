/* ==========================================================
   Guitar view: a playable guitar shown as a shadow.
   The full instrument (a black Jackson offset: body, pickguard,
   humbuckers, bridge, control plate, bound neck, 3+3 headstock)
   is drawn, then flattened into one dark silhouette by the
   #shadow filter. Only faint fret guides and the strings sit on
   top. A pressed string lights coral from the bridge to the finger.
   Clickable layer on top: frets, open/mute at the nut, tuners
   (pluck one string) and a strum zone between the pickups.

   const g = GuitarView(el)
   g.render(frets, hint)   frets[s] = 0..12 | "x"   (s: 0 = low E)
   g.ring(s)               string vibration
   ========================================================== */
window.GuitarView = function (el) {
  const VW = 1000;
  const VY = 40; // viewBox top
  const VH = 290;
  const SP = 15; // string spacing
  const KY = 0.84; // body squash: slimmer than the old drawing
  const ky = (y) => 180 + (y - 180) * KY;
  const FRETS = 12;
  const NUT = 866;
  const TAIL = 60; // where the strings anchor in the stop tailpiece
  const SCALE = 2 * (NUT - 348); // fret 12 lands at the body joint
  const fretX = (n) => NUT - SCALE * (1 - Math.pow(2, -n / 12));
  // s = 0 (low E) is the top string, as on a guitar facing you
  const strY = (s) => 180 + (s - 2.5) * SP;
  const GAUGE = [2.5, 2.1, 1.7, 1.3, 1.0, 0.85];
  // 3+3 headstock: low strings on top, nearest post = outermost string
  const POSTS = [
    [908, 140],
    [938, 134],
    [968, 129],
    [968, 231],
    [938, 226],
    [908, 220],
  ];
  const KEYS = [102, 94, 89, 271, 266, 258]; // y of each tuner button
  const keyY = (s) => KEYS[s];
  const pct = (v, of) => ((v / of) * 100).toFixed(3) + "%";
  const pctY = (v) => pct(v - VY, VH);
  const f1 = (n) => n.toFixed(1);

  // small seeded random so the wood grain is the same on every visit
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  /* ---------- parts ---------- */
  const BODY =
    "M350 122C338 108 336 84 354 64C364 52 356 36 334 40C290 50 246 76 186 66C120 54 50 26 26 66C10 96 14 140 14 180C14 236 8 292 44 326C84 356 176 352 236 338C296 324 334 298 348 264C354 252 356 244 350 238Z";
  const GUARD =
    "M344 124C334 108 334 88 344 74C350 64 344 56 334 60C292 78 250 96 190 88L130 88C108 88 100 104 100 124L100 260C100 284 116 296 138 296L290 296C320 296 342 276 344 252Z";
  const HEAD =
    `M${NUT + 4} 121C884 116 894 108 905 100C930 88 962 82 984 88C1000 94 1002 130 998 180` +
    `C1002 232 1000 266 984 272C962 278 930 272 905 260C894 252 884 244 ${NUT + 4} 239Z`;

  const SQ = `translate(0 ${180 * (1 - KY)}) scale(1 ${KY})`;
  const screw = (x, y, r = 2.6) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#chrome-r)" stroke="#3a3a3a" stroke-width=".5"/>` +
    `<path d="M${x - r * 0.6} ${y}h${r * 1.2}M${x} ${y - r * 0.6}v${r * 1.2}" stroke="#555" stroke-width=".6"/>`;

  // ebony grain
  const grain = Array.from({ length: 22 }, () => {
    const y = 136 + rnd() * 88;
    const a = (rnd() - 0.5) * 3;
    const b = (rnd() - 0.5) * 3;
    return `<path d="M338 ${f1(y)}C500 ${f1(y + a)} 680 ${f1(y + b)} ${NUT} ${f1(y + a * 0.5)}" stroke="${rnd() > 0.5 ? "#2c2521" : "#0b0908"}" stroke-width="${f1(0.4 + rnd() * 0.9)}" opacity=".7" fill="none"/>`;
  }).join("");

  // pearl shark fins: straight edge toward the nut, swept edge toward the body
  const fins = [1, 3, 5, 7, 9, 12]
    .map((n) => {
      const l = fretX(n);
      const r = fretX(n - 1);
      const w = r - l;
      const L = l + w * 0.12;
      const R = r - w * 0.14;
      const t = 138;
      const b = 222;
      const h = b - t;
      return (
        `<path d="M${f1(L)} ${b}L${f1(R)} ${b}L${f1(R)} ${t}` +
        `C${f1(R - w * 0.36)} ${f1(t + h * 0.1)} ${f1(L + w * 0.04)} ${f1(t + h * 0.5)} ${f1(L)} ${b}Z" fill="url(#pearl)"/>` +
        `<path d="M${f1(R)} ${t}C${f1(R - w * 0.36)} ${f1(t + h * 0.1)} ${f1(L + w * 0.04)} ${f1(t + h * 0.5)} ${f1(L)} ${b}" stroke="#fff" stroke-opacity=".5" stroke-width=".8" fill="none"/>`
      );
    })
    .join("");

  const fretWires = Array.from({ length: FRETS }, (_, i) => {
    const x = fretX(i + 1);
    return (
      `<rect x="${f1(x - 1.3)}" y="134.5" width="2.6" height="91" rx="1" fill="url(#nickel)"/>` +
      `<rect x="${f1(x - 0.45)}" y="135" width=".7" height="90" fill="#fff" opacity=".55"/>`
    );
  }).join("");

  // chrome-covered humbucker in a black ring
  const humbucker = (x) => {
    const ring = `<rect x="${x - 7}" y="118" width="50" height="124" rx="5" fill="#090909" stroke="#2e2e2e" stroke-width=".8"/>`;
    const ringScrews = [
      [x - 3, 123],
      [x + 39, 123],
      [x - 3, 237],
      [x + 39, 237],
    ]
      .map(([sx, sy]) => screw(sx, sy, 1.6))
      .join("");
    const cover =
      `<rect x="${x}" y="128" width="36" height="104" rx="3.5" fill="url(#chrome-h)" stroke="#5a5a5a" stroke-width=".6"/>` +
      `<rect x="${x + 3}" y="130" width="5" height="100" rx="2.5" fill="#fff" opacity=".35"/>` +
      `<rect x="${x + 27}" y="130" width="3.5" height="100" rx="1.75" fill="#000" opacity=".18"/>`;
    const poles = Array.from({ length: 6 }, (_, s) => {
      const y = strY(s);
      return `<circle cx="${x + 13}" cy="${y}" r="2.6" fill="url(#chrome-r)" stroke="#444" stroke-width=".5"/><path d="M${x + 11.2} ${y}h3.6" stroke="#444" stroke-width=".6"/>`;
    }).join("");
    return ring + ringScrews + cover + poles;
  };

  const tuneomatic =
    `<circle cx="118" cy="128" r="6" fill="url(#chrome-r)" stroke="#555" stroke-width=".6"/><circle cx="118" cy="128" r="1.8" fill="#2a2a2a"/>` +
    `<circle cx="118" cy="232" r="6" fill="url(#chrome-r)" stroke="#555" stroke-width=".6"/><circle cx="118" cy="232" r="1.8" fill="#2a2a2a"/>` +
    `<rect x="112.5" y="131" width="11" height="98" rx="3" fill="url(#chrome-h)" stroke="#555" stroke-width=".6"/>` +
    Array.from({ length: 6 }, (_, s) => {
      const y = strY(s);
      return (
        `<rect x="113.5" y="${f1(y - 4.4)}" width="9" height="8.8" rx="1.3" fill="url(#chrome-h)" stroke="#4a4a4a" stroke-width=".5"/>` +
        `<path d="M115 ${f1(y)}h6" stroke="#333" stroke-width=".7"/>` +
        `<circle cx="109.5" cy="${f1(y)}" r="1.4" fill="url(#chrome-r)" stroke="#555" stroke-width=".35"/>`
      );
    }).join("");

  const tailpiece =
    `<circle cx="66" cy="127" r="7" fill="url(#chrome-r)" stroke="#555" stroke-width=".6"/><path d="M62 127h8" stroke="#444" stroke-width=".9"/>` +
    `<circle cx="66" cy="233" r="7" fill="url(#chrome-r)" stroke="#555" stroke-width=".6"/><path d="M62 233h8" stroke="#444" stroke-width=".9"/>` +
    `<rect x="57" y="130" width="18" height="100" rx="8" fill="url(#chrome-h)" stroke="#555" stroke-width=".6"/>` +
    `<rect x="59.5" y="133" width="4" height="94" rx="2" fill="#fff" opacity=".4"/>` +
    Array.from({ length: 6 }, (_, s) => `<circle cx="${TAIL + 1}" cy="${f1(strY(s))}" r="2" fill="#1a1a1a"/><circle cx="${TAIL}" cy="${f1(strY(s))}" r="1.2" fill="#8a6a3a"/>`).join("");

  const knob = (x, y) =>
    `<circle cx="${x}" cy="${y + 1.5}" r="10" fill="#000" opacity=".5"/>` +
    `<circle cx="${x}" cy="${y}" r="10" fill="url(#knob)" stroke="#000" stroke-width=".8"/>` +
    `<circle cx="${x}" cy="${y}" r="10" fill="none" stroke="#3c3c3c" stroke-width="1.2" stroke-dasharray=".8 1.1"/>` +
    `<circle cx="${x}" cy="${y}" r="5.6" fill="url(#chrome-r)" stroke="#333" stroke-width=".5"/>` +
    `<path d="M${x} ${y - 9}v3.6" stroke="#e8dfcf" stroke-width="1.1" stroke-linecap="round"/>`;

  const controlPlate =
    `<path d="M40 290C58 266 112 262 140 284C154 314 114 348 68 342C44 338 34 312 40 290Z" transform="${SQ}" vector-effect="non-scaling-stroke" fill="url(#chrome-h)" stroke="#5f5f5f" stroke-width=".7"/>` +
    `<path d="M48 291C64 274 108 271 130 287" transform="${SQ}" vector-effect="non-scaling-stroke" stroke="#fff" stroke-opacity=".55" stroke-width="1.4" fill="none" stroke-linecap="round"/>` +
    screw(52, ky(300), 1.6) +
    screw(128, ky(292), 1.6) +
    knob(76, ky(314)) +
    knob(110, ky(297)) +
    // output jack on the plate's lower edge
    `<circle cx="104" cy="${ky(331)}" r="4.6" fill="url(#chrome-r)" stroke="#444" stroke-width=".5"/><circle cx="104" cy="${ky(331)}" r="2.3" fill="#111"/>`;

  const toggle =
    `<circle cx="62" cy="101" r="7" fill="url(#chrome-r)" stroke="#444" stroke-width=".6"/>` +
    `<circle cx="62" cy="101" r="4.2" fill="#1a1a1a" stroke="#777" stroke-width=".6"/>` +
    `<path d="M62 101L72 90" stroke="#cfcfcb" stroke-width="2.2" stroke-linecap="round"/>` +
    `<circle cx="73" cy="89" r="3.2" fill="#efe6d2" stroke="#8a7f6c" stroke-width=".5"/>`;

  const guardScrews = [
    [112, 100],
    [210, 94],
    [318, 80],
    [112, 282],
    [220, 286],
    [330, 266],
    [338, 140],
    [338, 230],
  ]
.map(([x, y]) => screw(x, ky(y), 1.8))
    .join("");

  const nutSlots = Array.from({ length: 6 }, (_, s) => `<rect x="${NUT - 1.5}" y="${f1(strY(s) - 1)}" width="6" height="2" fill="#b9ad97"/>`).join("");

  const strings = Array.from({ length: 6 }, (_, s) => {
    const y = f1(strY(s));
    const [px, py] = POSTS[s];
    const wound = s < 3 ? `<line class="s__wind" x1="${TAIL}" y1="${y}" x2="${NUT}" y2="${y}" stroke-width="${GAUGE[s]}"/>` : "";
    return `<g class="s s--${s}">
      <line class="s__line" x1="${TAIL}" y1="${y}" x2="${NUT}" y2="${y}" stroke-width="${GAUGE[s]}"/>
      ${wound}
      <line class="s__lit" x1="${TAIL}" y1="${y}" x2="${TAIL}" y2="${y}" stroke-width="${GAUGE[s] + 0.6}"/>
      <line class="s__line s__head" x1="${NUT + 3}" y1="${y}" x2="${px}" y2="${py}" stroke-width="${GAUGE[s] * 0.85}"/>
    </g>`;
  }).join("");

  // Kluson-style: housing at the edge, shaft, oval key; bushing + post with string wrap
  const tuners = POSTS.map(([x, y], s) => {
    const ky = keyY(s);
    const up = s < 3;
    const hy = up ? ky + 7 : ky - 7;
    return (
      `<line x1="${x}" y1="${y}" x2="${x}" y2="${ky}" stroke="#9c9c98" stroke-width="2.4"/>` +
      `<rect x="${x - 5.5}" y="${hy - 4}" width="11" height="8" rx="2" fill="url(#chrome-h)" stroke="#555" stroke-width=".5"/>` +
      `<ellipse cx="${x}" cy="${ky}" rx="6.5" ry="7.8" fill="url(#chrome-r)" stroke="#4a4a4a" stroke-width=".6"/>` +
      `<ellipse cx="${x - 2}" cy="${ky - 2.4}" rx="2" ry="2.6" fill="#fff" opacity=".6"/>` +
      `<circle cx="${x}" cy="${y}" r="5.8" fill="url(#chrome-r)" stroke="#3d3d3d" stroke-width=".6"/>` +
      `<circle cx="${x}" cy="${y}" r="3.6" fill="none" stroke="#d8d6d0" stroke-width="1.2" stroke-dasharray="1 .7"/>` +
      `<circle cx="${x}" cy="${y}" r="2" fill="url(#chrome-r)" stroke="#333" stroke-width=".4"/><path d="M${x - 1.4} ${y}h2.8" stroke="#333" stroke-width=".55"/>`
    );
  }).join("");

  const trussCover =
    `<path d="M${NUT + 7} 171C${NUT + 7} 174 ${NUT + 7} 186 ${NUT + 7} 189C${NUT + 15} 192 ${NUT + 25} 188 ${NUT + 29} 180C${NUT + 25} 172 ${NUT + 15} 168 ${NUT + 7} 171Z" fill="#111" stroke="#e6dcc6" stroke-width=".7"/>` +
    screw(NUT + 12, 175.5, 1.1) +
    screw(NUT + 12, 184.5, 1.1);

  el.innerHTML = `
    <svg class="inst__svg" viewBox="0 ${VY} ${VW} ${VH}" aria-hidden="true">
      <defs>
        <linearGradient id="chrome-h" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#8b8c8a"/><stop offset=".22" stop-color="#f6f6f4"/><stop offset=".5" stop-color="#b9bab7"/>
          <stop offset=".78" stop-color="#e9e9e6"/><stop offset="1" stop-color="#6f706e"/>
        </linearGradient>
        <radialGradient id="chrome-r" cx="38%" cy="32%" r="75%">
          <stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#c9cac7"/><stop offset="1" stop-color="#6b6c6a"/>
        </radialGradient>
        <linearGradient id="nickel" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#6d6c69"/><stop offset=".45" stop-color="#e6e4df"/><stop offset="1" stop-color="#7b7a76"/>
        </linearGradient>
        <radialGradient id="knob" cx="40%" cy="35%" r="70%">
          <stop offset="0" stop-color="#3a3a3a"/><stop offset=".6" stop-color="#121212"/><stop offset="1" stop-color="#050505"/>
        </radialGradient>
        <radialGradient id="body-fill" cx="40%" cy="30%" r="85%">
          <stop offset="0" stop-color="#1d1d1d"/><stop offset=".5" stop-color="#0c0c0c"/><stop offset="1" stop-color="#040404"/>
        </radialGradient>
        <linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="guard-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#1b1b1b"/><stop offset=".5" stop-color="#0e0e0e"/><stop offset="1" stop-color="#151515"/>
        </linearGradient>
        <linearGradient id="board" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#1e1916"/><stop offset=".5" stop-color="#120f0d"/><stop offset="1" stop-color="#1b1613"/>
        </linearGradient>
        <linearGradient id="pearl" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#fbf5e8"/><stop offset=".35" stop-color="#e9dcc2"/><stop offset=".6" stop-color="#f6eee0"/>
          <stop offset=".8" stop-color="#e3d3b8"/><stop offset="1" stop-color="#f4ebd9"/>
        </linearGradient>
        <linearGradient id="head-fill" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#0a0a0a"/><stop offset=".6" stop-color="#171717"/><stop offset="1" stop-color="#0c0c0c"/>
        </linearGradient>
        <linearGradient id="heel-shadow" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/>
        </linearGradient>
        <filter id="shadow" x="-2%" y="-5%" width="104%" height="110%">
          <feFlood flood-color="#0a0909" result="c"/>
          <feComposite in="c" in2="SourceAlpha" operator="in" result="s"/>
          <feGaussianBlur in="s" stdDeviation=".7"/>
        </filter>
        <clipPath id="body-clip"><path d="${BODY}" transform="${SQ}"/></clipPath>
      </defs>

      <g class="inst__art" filter="url(#shadow)">
      <!-- body: black edge, cream binding, gloss -->
      <g transform="${SQ}">
        <path d="${BODY}" fill="#030303" stroke="#030303" stroke-width="5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
        <path d="${BODY}" fill="url(#body-fill)" stroke="#eadfca" stroke-width="2.4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
        <path d="${BODY}" fill="none" stroke="#000" stroke-opacity=".55" stroke-width=".5" vector-effect="non-scaling-stroke"/>
      </g>
      <g clip-path="url(#body-clip)">
        <path d="M30 70C80 40 150 60 200 72C250 84 300 58 340 48L344 62C300 76 250 100 196 92C140 84 80 64 34 96Z" transform="${SQ}" fill="url(#gloss)"/>
        <path d="M24 250C30 290 60 322 110 334L104 342C54 330 22 300 16 256Z" transform="${SQ}" fill="#fff" opacity=".08"/>
      </g>
      ${toggle}
      <circle cx="16" cy="180" r="4" fill="url(#chrome-r)" stroke="#333" stroke-width=".5"/>

      <!-- pickguard: black with a cream pinstripe -->
      <g transform="${SQ}">
        <path d="${GUARD}" fill="#000" opacity=".55" transform="translate(1 2)"/>
        <path d="${GUARD}" fill="url(#guard-fill)" stroke="#eee4d0" stroke-width="1" vector-effect="non-scaling-stroke"/>
        <path d="${GUARD}" fill="none" stroke="#000" stroke-width=".35" vector-effect="non-scaling-stroke"/>
      </g>
      ${guardScrews}
      <use href="#orn-cross" x="226" y="${ky(266)}" width="11" height="14" class="inst__guard-cross"/>

      ${humbucker(152)}
      ${humbucker(270)}
      ${tailpiece}
      ${tuneomatic}
      ${controlPlate}

      <!-- neck: bound ebony board, nickel frets, pearl shark fins -->
      <rect x="326" y="131" width="26" height="98" fill="url(#heel-shadow)" opacity=".8"/>
      <rect x="338" y="134" width="${NUT - 338}" height="92" fill="url(#board)"/>
      ${grain}
      ${fins}
      ${fretWires}
      <rect x="338" y="132.4" width="${NUT - 338}" height="2" fill="#ece2cd"/>
      <rect x="338" y="225.6" width="${NUT - 338}" height="2" fill="#ece2cd"/>
      <rect x="338" y="132" width="${NUT - 338}" height=".5" fill="#000" opacity=".6"/>
      <rect x="338" y="227.5" width="${NUT - 338}" height=".5" fill="#000" opacity=".6"/>
      <rect x="${NUT - 1.5}" y="132.4" width="6" height="95.2" rx=".8" fill="#efe7d6" stroke="#bfb39c" stroke-width=".4"/>
      ${nutSlots}

      <!-- headstock: bound, 3+3 -->
      <g transform="${SQ}">
        <path d="${HEAD}" fill="#030303" stroke="#030303" stroke-width="4.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
        <path d="${HEAD}" fill="url(#head-fill)" stroke="#eadfca" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
        <path d="M910 112C940 100 968 96 988 102" stroke="#fff" stroke-opacity=".12" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>
      </g>
      ${trussCover}
      <text x="942" y="187" class="inst__logo" transform="rotate(-4 942 187)">Jackson</text>
      ${tuners}

      </g>

      <!-- faint guides on the shadow so you can see where to fret -->
      <g class="inst__guides">
        ${[1, 3, 5, 7, 9, 12].map((n) => `<circle cx="${f1((fretX(n) + fretX(n - 1)) / 2)}" cy="180" r="${n === 12 ? 3.2 : 2.6}" class="g-dot"/>`).join("")}
        ${Array.from({ length: FRETS }, (_, i) => `<line x1="${f1(fretX(i + 1))}" y1="137" x2="${f1(fretX(i + 1))}" y2="223" class="g-fret"/>`).join("")}
        <line x1="${NUT + 1}" y1="135" x2="${NUT + 1}" y2="225" class="g-nut"/>
      </g>

      <!-- strings over everything -->
      ${strings}
    </svg>
    <div class="inst__hits"></div>`;

  /* ---------- clickable layer ---------- */
  const hits = el.querySelector(".inst__hits");
  let html = "";
  for (let s = 0; s < 6; s++) {
    const y = strY(s);
    const top = pctY(y - SP / 2);
    const h = pct(SP, VH);
    for (let f = 1; f <= FRETS; f++) {
      const l = fretX(f);
      html += `<button type="button" class="hit fret" data-s="${s}" data-f="${f}" style="left:${pct(l, VW)};width:${pct(fretX(f - 1) - l, VW)};top:${top};height:${h}" aria-label="String ${6 - s}, fret ${f}"><i></i></button>`;
    }
    html += `<button type="button" class="hit nut" data-s="${s}" style="left:${pct(NUT + 6, VW)};width:${pct(24, VW)};top:${top};height:${h}" aria-label="String ${6 - s}: open or muted"></button>`;
    const [px] = POSTS[s];
    const ty = keyY(s);
    html += `<button type="button" class="hit tuner" data-pluck="${s}" style="left:${pct(px - 9, VW)};width:${pct(18, VW)};top:${pctY(ty - 10)};height:${pct(20, VH)}" title="Pluck string ${6 - s} (key ${6 - s})" aria-label="Pluck string ${6 - s}"></button>`;
  }
  html += `<button type="button" class="hit strum-zone" data-action="strum" style="left:${pct(200, VW)};width:${pct(60, VW)};top:${pctY(128)};height:${pct(104, VH)}" aria-label="Strum"><span>strum</span></button>`;
  hits.innerHTML = html;

  const groups = [...el.querySelectorAll(".s")];
  const lits = groups.map((g) => g.querySelector(".s__lit"));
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
    groups.forEach((g, s) => {
      const f = frets[s];
      g.classList.toggle("is-muted", f === "x");
      g.classList.toggle("is-pressed", typeof f === "number" && f > 0);
      lits[s].setAttribute("x2", typeof f === "number" && f > 0 ? f1(fretX(f)) : TAIL);
    });
  }

  function ring(s) {
    const g = groups[s];
    g.classList.remove("is-ringing");
    void g.getBoundingClientRect();
    g.classList.add("is-ringing");
  }

  return { render, ring, frets: FRETS };
};
