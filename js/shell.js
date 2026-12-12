/* ==========================================================
   Layout — the parts every page shares:
   a slim top bar (logo, page menu, GitHub button), the glowing
   background, and the footer.

   Each page only needs:
     <body data-page="home"> <main> ...content... </main> </body>
   ========================================================== */
(function () {
  const S = window.SITE;
  const body = document.body;
  const page = S.pages.find((p) => p.id === body.dataset.page) || S.pages[0];
  const main = document.querySelector("main");

  /* ---------- top bar ---------- */
  const links = S.pages
    .map(
      (p) =>
        `<a class="topnav__link${p.id === page.id ? " is-active" : ""}${p.id === "guitar" ? " topnav__link--game" : ""}" href="${p.href}"${
          p.id === page.id ? ' aria-current="page"' : ""
        }>${p.id === "guitar" ? icon("guitar") : ""}${p.label}</a>`
    )
    .join("");

  const topbar = `
    <header class="topbar">
      <a class="topbar__logo" href="index.html" aria-label="${S.name}, home">
        <img src="assets/img/logo.jpg" alt="" width="256" height="256" />
      </a>
      <nav class="topnav" aria-label="Main">${links}</nav>
      <a class="topbar__icon" href="${S.repoUrl}" target="_blank" rel="noopener" aria-label="GitHub repository of this website" title="Source on GitHub">${icon("github")}</a>
    </header>`;

  /* ---------- footer ---------- */
  const footer = `
    <footer class="site-footer">
      <div class="divider"></div>
      <p class="site-footer__script">A branch cannot comprehend that it is merely a part of the tree.</p>
      <p class="site-footer__cite">— Blaise Pascal</p>
      <div class="site-footer__row">
        <span>&copy; ${S.year} ${S.name}</span>
        <nav class="site-footer__nav" aria-label="Footer">
          ${S.pages.map((p) => `<a href="${p.href}">${p.label}</a>`).join("")}
        </nav>
        <div class="site-footer__icons">
          <a href="${S.repoUrl}" target="_blank" rel="noopener" aria-label="Website source on GitHub" title="Source on GitHub">${icon("github")}</a>
          ${S.linkedin ? `<a href="${S.linkedin}" target="_blank" rel="noopener" aria-label="LinkedIn" title="LinkedIn">${icon("linkedin")}</a>` : ""}
          <a href="#top" aria-label="Back to top" title="Back to top">${icon("up")}</a>
        </div>
      </div>
      <p class="site-footer__small">Hand-built with HTML, CSS &amp; vanilla JavaScript · hosted on GitHub Pages</p>
    </footer>`;

  /* ---------- fill [data-site] slots + tab title from config ---------- */
  document.querySelectorAll("[data-site]").forEach((el) => (el.textContent = S[el.dataset.site]));
  document.title = `${page.label} · ${S.name}`;
  document.querySelectorAll("[data-repo-link]").forEach((a) => {
    a.href = S.repoUrl;
    a.target = "_blank";
    a.rel = "noopener";
  });

  /* ---------- assemble ---------- */
  body.id = "top";
  body.insertAdjacentHTML(
    "afterbegin",
    `<div class="glow" aria-hidden="true"><div class="glow__inner"><i></i><i></i><i></i><i></i></div></div>${topbar}`
  );
  main.insertAdjacentHTML("afterend", footer);

  // the top bar gets a solid backdrop once you scroll
  const bar = document.querySelector(".topbar");
  const onScroll = () => bar.classList.toggle("is-stuck", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  Ornaments.render(document);
  if (window.Effects) Effects.init(document.body);
  body.classList.add("shell-ready");
})();
