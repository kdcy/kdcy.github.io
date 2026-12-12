/* ==========================================================
   IDE shell — wraps each page's <main> in a VS Code-style frame:
   title bar, activity bar, explorer, tabs, breadcrumbs, line
   numbers, minimap, status bar, footer and a command palette.

   Each page only needs:
     <body data-page="home"> <main> ...content... </main> </body>
   ========================================================== */
(function () {
  const S = window.SITE;
  const body = document.body;
  const page = S.pages.find((p) => p.id === body.dataset.page) || S.pages[0];
  const main = document.querySelector("main");
  const LINE_H = 22;

  /* ---------- small builders ---------- */
  const BADGES = {
    html: ["&lt;&gt;", "html"],
    md: ["M↓", "md"],
    js: ["JS", "js"],
    css: ["#", "css"],
    ino: ["∞", "ino"],
    readme: ["i", "readme"],
  };
  function badge(type) {
    if (type === "exe") return icon("guitar", "ft ft--exe");
    if (type === "folder") return icon("folder", "ft ft--folder");
    const [txt, cls] = BADGES[type] || ["•", "md"];
    return `<span class="ft ft--${cls}" aria-hidden="true">${txt}</span>`;
  }
  const isCurrent = (href) => href.split("#")[0] === page.href;

  /* ---------- title bar ---------- */
  const titlebar = `
    <header class="titlebar">
      <div class="titlebar__left">
        <button class="titlebar__burger" data-action="drawer" aria-label="Open file explorer">${icon("menu")}</button>
        <a class="titlebar__logo" href="index.html" title="Home"><img src="assets/img/logo.jpg" alt="" width="256" height="256" /></a>
        <nav class="menubar" aria-hidden="true">
          <span>File</span><span>Edit</span><span>Selection</span><span>View</span><span>Go</span><span>Run</span><span>Terminal</span><span>Help</span>
        </nav>
      </div>
      <button class="command-center" data-action="palette" aria-label="Search pages (Ctrl+P)">
        ${icon("search")}<span>${S.repoName}</span><kbd>Ctrl P</kbd>
      </button>
      <div class="titlebar__right">
        <a class="run-game ${page.id === "guitar" ? "is-active" : ""}" href="guitar.html" title="Run GuitarMaster.exe">${icon("guitar")}<span>GuitarMaster</span></a>
        <span class="win-btn" aria-hidden="true">&#x2500;</span><span class="win-btn" aria-hidden="true">&#x25A2;</span><span class="win-btn win-btn--close" aria-hidden="true">&#x2715;</span>
      </div>
    </header>`;

  /* ---------- activity bar ---------- */
  const activity = `
    <nav class="activitybar" aria-label="Activity bar">
      <button class="act ${page.id !== "guitar" ? "is-active" : ""}" data-action="sidebar" title="Explorer (Ctrl+B)" aria-label="Toggle explorer">${icon("files")}</button>
      <button class="act" data-action="palette" title="Search (Ctrl+P)" aria-label="Search pages">${icon("search")}</button>
      <a class="act" href="${S.repoUrl}/commits" target="_blank" rel="noopener" title="Source control — commit history" aria-label="Commit history on GitHub">${icon("branch")}</a>
      <a class="act ${page.id === "guitar" ? "is-active" : ""}" href="guitar.html" title="GuitarMaster: the game" aria-label="Play GuitarMaster">${icon("guitar")}</a>
      <span class="act-spacer"></span>
      <a class="act" href="${S.repoUrl}" target="_blank" rel="noopener" title="Source code on GitHub" aria-label="GitHub repository">${icon("github")}</a>
    </nav>`;

  /* ---------- explorer ---------- */
  function treeItem(p, depth = 0) {
    const active = p.href === page.href ? " is-active" : "";
    const hint = p.label && depth === 0 ? `<span class="tree__hint">${p.label}</span>` : "";
    return `<a class="tree__item${active}" style="--depth:${depth}" href="${p.href}">
              ${badge(p.type)}<span class="tree__name">${p.file}</span>${hint}</a>`;
  }
  const treeHtml = S.pages
    .map((p) => {
      if (!p.children) return `<li>${treeItem(p)}</li>`;
      const kids = p.children.map((c) => `<li>${treeItem(c, 1)}</li>`).join("");
      return `<li class="tree__folder is-open">
                <button class="tree__twisty" data-action="twisty" aria-label="Collapse folder">${icon("chevron")}</button>
                ${treeItem(p)}
                <ul>${kids}</ul>
              </li>`;
    })
    .join("");

  const outlineLinks = [...main.querySelectorAll("h2[id], article[id][data-outline]")]
    .map((h) => `<li><a class="outline__item" href="#${h.id}">${h.dataset.outline || h.textContent}</a></li>`)
    .join("");

  const sidebar = `
    <aside class="sidebar" id="sidebar" aria-label="File explorer">
      <div class="sidebar__title">Explorer <button class="sidebar__close" data-action="drawer" aria-label="Close explorer">${icon("x")}</button></div>
      <div class="sidebar__section">
        <div class="sidebar__heading">${icon("chevron", "icon icon--down")} ${S.repoName}</div>
        <ul class="tree">
          ${treeHtml}
          <li><a class="tree__item" href="${S.repoUrl}#readme" target="_blank" rel="noopener">
              ${badge("readme")}<span class="tree__name">README.md</span><span class="tree__hint">repo ${icon("external", "icon icon--xs")}</span></a></li>
        </ul>
      </div>
      ${
        outlineLinks
          ? `<div class="sidebar__section sidebar__section--outline">
               <div class="sidebar__heading">${icon("chevron", "icon icon--down")} Outline</div>
               <ul class="outline">${outlineLinks}</ul>
             </div>`
          : ""
      }
    </aside>`;

  /* ---------- tabs + breadcrumbs ---------- */
  const tabs = S.pages
    .map(
      (p) => `<a class="tab ${p.id === page.id ? "is-active" : ""}" href="${p.href}" ${p.id === page.id ? 'aria-current="page"' : ""}>
                ${badge(p.type)}<span>${p.type === "folder" ? p.file + "/" : p.file}</span></a>`
    )
    .join("");

  const crumbs = [S.repoName, "src", page.type === "folder" ? page.file + "/" : page.file]
    .map((c, i, a) => `<span>${i === a.length - 1 ? badge(page.type) : ""}${c}</span>`)
    .join(icon("chevron", "icon icon--crumb"));

  /* ---------- footer (inside the editor, after main) ---------- */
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

  /* ---------- status bar ---------- */
  const chords = JSON.parse(localStorage.getItem("guitar-save") || "{}").unlocked || [];
  const status = `
    <div class="statusbar" role="status">
      <a class="sb" href="${S.repoUrl}" target="_blank" rel="noopener">${icon("branch")} main</a>
      <span class="sb sb--hide-sm">&#x2297; 0 &nbsp;&#x26A0; 0</span>
      <a class="sb sb--hide-sm" href="guitar.html">${icon("guitar")} chords <span id="sb-chords">${chords.length}</span></a>
      <span class="sb-spacer"></span>
      <span class="sb" id="sb-pos">Ln 1, Col 1</span>
      <span class="sb sb--hide-sm">Spaces: 2</span>
      <span class="sb sb--hide-sm">UTF-8</span>
      <span class="sb sb--hide-sm">${page.lang}</span>
      <a class="sb" href="${S.githubUrl}" target="_blank" rel="noopener">${icon("github")} ${S.githubUser}</a>
    </div>`;

  /* ---------- fill [data-site] slots + tab title from config ---------- */
  document.querySelectorAll("[data-site]").forEach((el) => (el.textContent = S[el.dataset.site]));
  document.title = `${page.label} · ${S.name}`;
  document.querySelectorAll("[data-repo-link]").forEach((a) => {
    a.href = S.repoUrl;
    a.target = "_blank";
    a.rel = "noopener";
  });

  /* ---------- assemble ---------- */
  const ide = document.createElement("div");
  ide.className = "ide";
  if (localStorage.getItem("sidebar-hidden") === "1" || page.id === "guitar") ide.classList.add("sidebar-hidden");
  ide.innerHTML = `
    ${titlebar}${activity}${sidebar}
    <section class="editor">
      <nav class="tabs" aria-label="Pages">${tabs}</nav>
      <div class="breadcrumbs">${crumbs}</div>
      <div class="editor__body">
        <div class="glow" aria-hidden="true"><div class="glow__inner"><i></i><i></i><i></i><i></i></div></div>
        <div class="editor__scroll" id="scroll">
          <pre class="gutter" aria-hidden="true"></pre>
          <div class="editor__page" id="top"></div>
        </div>
        <div class="minimap" aria-hidden="true"><div class="minimap__track"></div><div class="minimap__view"></div></div>
      </div>
    </section>
    ${status}
    <div class="drawer-scrim" data-action="drawer"></div>`;

  const pageEl = ide.querySelector(".editor__page");
  pageEl.appendChild(main);
  pageEl.insertAdjacentHTML("beforeend", footer);
  body.appendChild(ide);

  const scroll = ide.querySelector("#scroll");
  const gutter = ide.querySelector(".gutter");
  const pos = ide.querySelector("#sb-pos");

  /* ---------- line numbers ---------- */
  function paintGutter() {
    const n = Math.ceil(pageEl.scrollHeight / LINE_H);
    if (gutter.childElementCount === n) return;
    gutter.innerHTML = Array.from({ length: n }, (_, i) => `<span>${i + 1}</span>`).join("");
  }

  /* ---------- minimap ---------- */
  const mm = ide.querySelector(".minimap");
  const mmTrack = mm.querySelector(".minimap__track");
  const mmView = mm.querySelector(".minimap__view");
  let mmScale = 0.1;
  function paintMinimap() {
    if (!mm.offsetParent) return;
    mmScale = Math.min(0.12, mm.clientHeight / pageEl.scrollHeight);
    const top0 = pageEl.getBoundingClientRect().top;
    const left0 = pageEl.getBoundingClientRect().left;
    const bars = [...pageEl.querySelectorAll("h1,h2,h3,p,li,img,figcaption,blockquote,dt")]
      .filter((el) => el.offsetParent)
      .map((el) => {
        const r = el.getBoundingClientRect();
        const kind = /^H/.test(el.tagName) ? "h" : el.tagName === "IMG" ? "img" : "t";
        const width = kind === "img" ? 70 : Math.min(100, 12 + (el.textContent.trim().length / 120) * 100);
        const indent = Math.max(0, Math.min(40, ((r.left - left0) / pageEl.clientWidth) * 100));
        return `<i class="mm-${kind}" style="top:${((r.top - top0) * mmScale).toFixed(1)}px;height:${Math.max(2, r.height * mmScale).toFixed(1)}px;left:${indent}%;width:${width}%"></i>`;
      });
    mmTrack.innerHTML = bars.join("");
    syncMinimap();
  }
  function syncMinimap() {
    mmView.style.top = scroll.scrollTop * mmScale + "px";
    mmView.style.height = scroll.clientHeight * mmScale + "px";
  }
  function minimapJump(e) {
    const y = e.clientY - mm.getBoundingClientRect().top;
    scroll.scrollTop = y / mmScale - scroll.clientHeight / 2;
  }
  mm.addEventListener("pointerdown", (e) => {
    minimapJump(e);
    const move = (ev) => minimapJump(ev);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", () => window.removeEventListener("pointermove", move), { once: true });
  });

  /* ---------- scroll → status bar ---------- */
  scroll.addEventListener(
    "scroll",
    () => {
      const ln = Math.floor(scroll.scrollTop / LINE_H) + 1;
      pos.textContent = `Ln ${ln}, Col ${1 + (ln % 7) * 4}`;
      syncMinimap();
    },
    { passive: true }
  );

  /* ---------- explorer: highlight project file in view ---------- */
  const childLinks = ide.querySelectorAll('.tree__item[href*="#"]');
  if (childLinks.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          childLinks.forEach((a) => a.classList.toggle("is-active", a.hash === "#" + en.target.id));
        });
      },
      { root: scroll, rootMargin: "-30% 0px -60% 0px" }
    );
    childLinks.forEach((a) => {
      const t = isCurrent(a.getAttribute("href")) && document.getElementById(a.hash.slice(1));
      if (t) io.observe(t);
    });
  }

  /* ---------- command palette ---------- */
  const entries = [];
  S.pages.forEach((p) => {
    entries.push({ label: p.type === "folder" ? p.file + "/" : p.file, hint: p.label, href: p.href, type: p.type });
    (p.children || []).forEach((c) => entries.push({ label: c.file, hint: "projects", href: c.href, type: c.type }));
  });
  main.querySelectorAll("h2[id], article[id][data-outline]").forEach((h) =>
    entries.push({ label: "#" + (h.dataset.outline || h.textContent), hint: "this page", href: "#" + h.id, type: "md" })
  );
  entries.push({ label: "Open repository on GitHub", hint: S.repoName, href: S.repoUrl, type: "readme", ext: true });

  const pal = document.createElement("div");
  pal.className = "palette";
  pal.hidden = true;
  pal.innerHTML = `
    <div class="palette__box" role="dialog" aria-label="Go to page">
      <input class="palette__input" type="text" placeholder="Go to file… (type to filter)" aria-label="Filter pages" />
      <ul class="palette__list" role="listbox"></ul>
    </div>`;
  body.appendChild(pal);
  const palInput = pal.querySelector("input");
  const palList = pal.querySelector("ul");
  let palSel = 0;
  let palItems = [];

  function renderPalette() {
    const q = palInput.value.toLowerCase().trim();
    palItems = entries.filter((e) => (e.label + " " + e.hint).toLowerCase().includes(q));
    palSel = Math.min(palSel, Math.max(0, palItems.length - 1));
    palList.innerHTML =
      palItems
        .map(
          (e, i) => `<li role="option" aria-selected="${i === palSel}" data-i="${i}">
                      ${badge(e.type)}<span>${e.label}</span><small>${e.hint}</small></li>`
        )
        .join("") || `<li class="palette__empty">No matching files</li>`;
  }
  function openPalette() {
    pal.hidden = false;
    palInput.value = "";
    palSel = 0;
    renderPalette();
    palInput.focus();
  }
  function closePalette() {
    pal.hidden = true;
  }
  function go(e) {
    closePalette();
    if (!e) return;
    if (e.ext) window.open(e.href, "_blank", "noopener");
    else location.href = e.href;
  }
  palInput.addEventListener("input", () => {
    palSel = 0;
    renderPalette();
  });
  palInput.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowDown") palSel = Math.min(palItems.length - 1, palSel + 1);
    else if (ev.key === "ArrowUp") palSel = Math.max(0, palSel - 1);
    else if (ev.key === "Enter") return go(palItems[palSel]);
    else return;
    ev.preventDefault();
    renderPalette();
  });
  palList.addEventListener("click", (ev) => {
    const li = ev.target.closest("li[data-i]");
    if (li) go(palItems[+li.dataset.i]);
  });
  pal.addEventListener("click", (ev) => ev.target === pal && closePalette());

  /* ---------- actions ---------- */
  function toggleSidebar() {
    ide.classList.toggle("sidebar-hidden");
    localStorage.setItem("sidebar-hidden", ide.classList.contains("sidebar-hidden") ? "1" : "0");
    ide.querySelector('[data-action="sidebar"]').classList.toggle("is-active", !ide.classList.contains("sidebar-hidden"));
    setTimeout(relayout, 220);
  }
  ide.addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-action]");
    if (!btn) {
      if (ev.target.closest(".sidebar a")) ide.classList.remove("drawer-open");
      return;
    }
    const a = btn.dataset.action;
    if (a === "palette") openPalette();
    if (a === "sidebar") toggleSidebar();
    if (a === "drawer") ide.classList.toggle("drawer-open");
    if (a === "twisty") btn.parentElement.classList.toggle("is-open");
  });
  document.addEventListener("keydown", (ev) => {
    const mod = ev.ctrlKey || ev.metaKey;
    if (mod && (ev.key === "p" || ev.key === "k")) {
      ev.preventDefault();
      openPalette();
    } else if (mod && ev.key === "b") {
      ev.preventDefault();
      toggleSidebar();
    } else if (ev.key === "Escape") {
      closePalette();
      ide.classList.remove("drawer-open");
    }
  });

  /* ---------- layout passes ---------- */
  function relayout() {
    paintGutter();
    paintMinimap();
  }
  Ornaments.render(ide);
  if (window.Effects) Effects.init(ide.querySelector("#scroll"));
  new ResizeObserver(relayout).observe(pageEl);
  window.addEventListener("load", relayout);

  body.classList.add("shell-ready");
  if (location.hash) {
    const t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (t) requestAnimationFrame(() => t.scrollIntoView());
  }
  document.dispatchEvent(new CustomEvent("shell:ready", { detail: { scroll, page } }));
})();
