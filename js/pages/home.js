/* ==========================================================
   Home: the whole résumé along one string, every chapter open.
   Content: js/data/chapters.js · Trail: js/lib/string-trail.js
   Browse with the arrows, mouse wheel, swipe or ←/→ keys.
   ========================================================== */
(function () {
  const el = document.querySelector(".trail");
  if (!el) return;
  const pad = (n) => String(n).padStart(2, "0");
  const url = (href) => (href === "GITHUB" ? SITE.githubUrl : href === "REPO" ? SITE.repoUrl : href);
  const ext = (href) => (/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : "");

  const head = (c, i) => `
    <span class="stop__ghost" aria-hidden="true">${pad(i + 1)}</span>
    <div class="stop__head"><span class="stop__num">${pad(i + 1)}</span><span class="chord-badge chord-badge--tag">${c.tag}</span></div>
    <h2 class="stop__title">${c.title}</h2>`;

  const body = {
    intro: (c) => `
      <div class="chapter chapter--media">
        <div class="chapter__photo"><img src="${c.photo}" alt="Photo of ${SITE.name}" width="480" height="600" /></div>
        <div>${c.lines.map((l) => `<p>${l}</p>`).join("")}</div>
      </div>`,
    list: (c) => `
      <ul class="stop__body">${c.items.map((it) => `<li><b>${it.label}</b>${it.detail}</li>`).join("")}</ul>`,
    project: (c) => `
      <div class="chapter chapter--media">
        <figure class="chapter__shot">${
          c.video
            ? `<a class="vid" href="${c.video}" target="_blank" rel="noopener" aria-label="Watch ${c.title} on YouTube"><img src="${c.image}" alt="" width="800" height="500" loading="lazy" /><span class="vid__play" aria-hidden="true"></span></a>`
            : `<img src="${c.image}" alt="${c.title}" width="800" height="500" loading="lazy" />`
        }</figure>
        <div>
          <p>${c.text}</p>
          <dl class="chapter__facts">${c.facts.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>
          <a class="btn btn--sm" href="${url(c.link.href)}"${ext(url(c.link.href))}>${c.link.label}</a>
        </div>
      </div>`,
    links: (c) => `
      <p class="chapter__lede">${c.text}</p>
      <div class="btn-row">${c.links
        .map((l) => `<a class="btn btn--sm${l.coral ? " btn--coral" : ""}" href="${url(l.href)}"${ext(url(l.href))}>${l.label}</a>`)
        .join("")}</div>`,
  };

  const stops = CHAPTERS.map((c, i) => ({ id: "ch-" + i, html: head(c, i) + body[c.kind](c) }));
  const done = stops.map(() => "done");
  // the chapter title you land on decodes from code into words
  const decode = (i) => {
    const t = el.querySelectorAll(".stop__title")[i];
    if (t && window.Effects) Effects.scramble(t);
  };
  let trail = null;
  trail = StringTrail(el, stops, {
    onView: (i) => {
      if (!trail) return;
      trail.update(done, i); // the pick and the coral follow you
      trail.vibrate(0.25);
      decode(i);
      document.querySelector("[data-chapter]").textContent = `${pad(i + 1)} / ${pad(stops.length)} · ${CHAPTERS[i].title}`;
    },
  });
  trail.update(done, 0);
  trail.view(0, false);
  decode(0);

  document.addEventListener("keydown", (e) => {
    if (e.target.closest?.("input, textarea") || !document.querySelector(".palette").hidden) return;
    if (e.key === "ArrowRight") trail.view(trail.viewing + 1);
    else if (e.key === "ArrowLeft") trail.view(trail.viewing - 1);
  });
})();
