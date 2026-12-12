/* ==========================================================
   Ornaments — procedurally drawn barbed-vine strips and dividers,
   in the spirit of gothic sleeve prints. Deterministic per seed.

   Usage in HTML:
     <div class="thorn-strip" data-seed="3"></div>   (vertical vine)
     <div class="divider"></div>                       (horizontal rule)
   ========================================================== */
(function () {
  function rng(seed) {
    let s = seed * 9301 + 49297;
    return () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
  }

  /* vertical vine: spine + thorns + curls + crosses with hanging drips */
  function thornStrip(height, seed = 1) {
    const r = rng(seed);
    const w = 70;
    const cx = w / 2;
    const xAt = (y) => cx + Math.sin(y / 55 + seed) * 4;

    let spine = `M${xAt(0).toFixed(1)} 0`;
    for (let y = 8; y <= height; y += 8) spine += ` L${xAt(y).toFixed(1)} ${y}`;

    let parts = "";
    let side = 1;
    for (let y = 14; y < height - 10; y += 16 + r() * 18) {
      const x = xAt(y);
      side *= -1;
      const len = 8 + r() * 14;
      // thorn: thin barbed triangle angled upward
      parts += `<path class="t-fill" d="M${x} ${y - 2.2} L${x + side * len} ${y - len * 0.75} L${x} ${y + 2.2}Z"/>`;
      if (r() > 0.62) {
        // curl
        const s = side;
        parts += `<path d="M${x} ${y + 6} q${s * 16} -2 ${s * 15} -14 q-1 -7 -8 -5 q-4 2 -1 6"/>`;
      }
    }

    // crosses with drips
    for (let y = 120 + r() * 60; y < height - 70; y += 240 + r() * 120) {
      const x = xAt(y);
      parts += `<use href="#orn-cross" x="${x - 15}" y="${y - 16}" width="30" height="39" class="t-fill"/>`;
      for (let d = -12; d <= 12; d += 6) {
        const len = 14 + r() * 26;
        parts += `<path d="M${x + d} ${y + 2} v${len}"/><circle class="t-fill" cx="${x + d}" cy="${y + 2 + len}" r="1.3"/>`;
      }
    }

    return (
      `<svg viewBox="0 0 ${w} ${height}" width="${w}" height="${height}" aria-hidden="true">` +
      `<path d="${spine}" stroke-width="1.6"/>${parts}</svg>`
    );
  }

  /* horizontal divider: cross in the middle, barbed lines outward */
  function divider() {
    const w = 640;
    const mid = w / 2;
    const y = 34;
    let barbs = "";
    let i = 0;
    for (let x = 44; x < mid - 44; x += 18, i++) {
      const t = x / mid; // 0 at the edge, ~1 near the cross: barbs grow inward
      const h = 2 + t * t * 14;
      const up = i % 2 ? -1 : 1; // alternate up / down, like barbed wire
      barbs +=
        `<path class="t-fill" d="M${x} ${y - 1.2} L${x + 5 + t * 4} ${y - up * h} L${x + 2.5} ${y + 1.2}Z"/>` +
        `<path class="t-fill" d="M${w - x} ${y - 1.2} L${w - x - 5 - t * 4} ${y - up * h} L${w - x - 2.5} ${y + 1.2}Z"/>`;
    }
    let drips = "";
    for (const d of [-16, -10, 10, 16]) {
      const len = 10 + Math.abs(d) * 0.9;
      drips += `<path d="M${mid + d} ${y + 4} v${len}"/><circle class="t-fill" cx="${mid + d}" cy="${y + 4 + len}" r="1.3"/>`;
    }
    return (
      `<svg viewBox="0 0 ${w} 76" aria-hidden="true">` +
      `<path d="M30 ${y} H${mid - 30} M${mid + 30} ${y} H${w - 30}"/>` +
      `<path d="M${mid - 30} ${y} q-8 -10 -18 -4 M${mid + 30} ${y} q8 -10 18 -4"/>` +
      `<circle class="t-fill" cx="30" cy="${y}" r="2.4"/><circle class="t-fill" cx="${w - 30}" cy="${y}" r="2.4"/>` +
      barbs +
      drips +
      `<use href="#orn-cross" x="${mid - 22}" y="3" width="44" height="58" class="t-fill"/></svg>`
    );
  }

  function render(root = document) {
    root.querySelectorAll(".thorn-strip").forEach((el) => {
      const h = Number(el.dataset.height || 3200);
      el.innerHTML = thornStrip(h, Number(el.dataset.seed || 1));
    });
    root.querySelectorAll(".divider").forEach((el) => (el.innerHTML = divider()));
  }

  window.Ornaments = { thornStrip, divider, render };
})();
