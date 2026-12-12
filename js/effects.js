/* ==========================================================
   Effects — the moving glow behind the editor, words that
   blur in, blocks that fade up as you scroll, and a soft
   spotlight that follows the cursor across glass cards.
   Called by shell.js once the IDE frame exists.
   ========================================================== */
window.Effects = (function () {
  const REVEAL = [
    ".lede",
    ".home-head",
    ".page > .btn-row",
    ".prose > *",
    ".timeline li",
    ".chips",
    ".card",
    ".now-list",
    ".callout",
    ".project",
    ".frontmatter",
    ".trail",
  ].join(",");
  const BLUR_WORDS = ".page-title, .section-title, .project h2";
  const GLASS = ".card, .project__media, .callout, .stop__card, .term";

  /* split a heading into words that blur in one after another */
  function splitWords(el) {
    if (el.dataset.split) return;
    el.dataset.split = "1";
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 1) return walk(n);
        if (n.nodeType !== 3 || !n.textContent.trim()) return;
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) return frag.append(part);
          const w = document.createElement("span");
          w.className = "bw";
          w.style.setProperty("--i", i++);
          w.textContent = part;
          frag.append(w);
        });
        n.replaceWith(frag);
      });
    };
    walk(el);
  }

  function init(scroll) {
    const page = scroll.querySelector(".editor__page");

    /* ---- blur-in headings + reveal blocks ---- */
    page.querySelectorAll(BLUR_WORDS).forEach(splitWords);
    const targets = [...page.querySelectorAll(BLUR_WORDS + "," + REVEAL)];
    targets.forEach((el) => {
      el.classList.add(el.matches(BLUR_WORDS) ? "blur-words" : "reveal");
      // stagger siblings that appear together
      const sibs = [...el.parentElement.children].filter((c) => c.matches(REVEAL));
      el.style.setProperty("--d", Math.max(0, sibs.indexOf(el)));
    });
    page.querySelectorAll(GLASS).forEach((el) => el.classList.add("glass"));
    page.querySelectorAll("[data-scramble]").forEach(scramble);
    page.querySelectorAll("[data-pixel-form]").forEach(pixelForm);

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) =>
          entries.forEach((en) => {
            if (!en.isIntersecting) return;
            en.target.classList.add("in");
            io.unobserve(en.target);
          }),
        { root: scroll, threshold: 0.12 }
      );
      targets.forEach((el) => io.observe(el));
    } else {
      targets.forEach((el) => el.classList.add("in"));
    }

    /* ---- glow layer: drifts on its own, follows scroll + cursor a little ---- */
    const glow = scroll.parentElement.querySelector(".glow__inner");
    let mx = 0;
    let my = 0;
    let frame = 0;
    const paint = () => {
      frame = 0;
      const y = scroll.scrollTop;
      glow.style.transform = `translate3d(${mx * 30}px, ${my * 24 - y * 0.12}px, 0)`;
    };
    const queue = () => frame || (frame = requestAnimationFrame(paint));
    scroll.addEventListener("scroll", queue, { passive: true });
    scroll.addEventListener("pointermove", (e) => {
      const r = scroll.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - 0.5;
      my = (e.clientY - r.top) / r.height - 0.5;
      queue();

      /* spotlight on the glass card under the cursor */
      const card = e.target.closest(".glass");
      if (card) {
        const c = card.getBoundingClientRect();
        card.style.setProperty("--x", e.clientX - c.left + "px");
        card.style.setProperty("--y", e.clientY - c.top + "px");
      }
    });
  }

  /* ---- big titles decode from code: >><0101 → letters → words ---- */
  const GLYPHS = "01<>/\\{}[]=+*#_$%&;:01";
  const esc = (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[c] || c;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function scramble(el) {
    const text = el.dataset.text || (el.dataset.text = el.textContent.trim());
    el.setAttribute("aria-label", text);
    cancelAnimationFrame(el._scr || 0);
    if (calm) return (el.textContent = text);
    const start = performance.now();
    // each letter settles at its own time, left to right with a little jitter
    const at = [...text].map((_, i) => 180 + i * 45 + Math.random() * 220);
    let last = 0;
    const tick = (now) => {
      const t = now - start;
      if (now - last > 45) {
        last = now;
        el.innerHTML = [...text]
          .map((ch, i) =>
            ch === " " || t >= at[i]
              ? esc(ch)
              : `<span class="scr" aria-hidden="true">${esc(GLYPHS[(Math.random() * GLYPHS.length) | 0])}</span>`
          )
          .join("");
      }
      if (t < Math.max(...at)) el._scr = requestAnimationFrame(tick);
      else el.textContent = text;
    };
    el._scr = requestAnimationFrame(tick);
  }

  /* ---- a picture forms out of code, then coarse pixels, then sharpens ----
     Only draws onto the canvas (never reads it back), so it also works
     when the page is opened straight from disk. */
  function pixelForm(img) {
    const box = img.parentElement;
    if (calm || !box) return;
    const run = () => {
      const w = img.clientWidth;
      const h = img.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cv = document.createElement("canvas");
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      cv.setAttribute("aria-hidden", "true");
      box.append(cv);
      box.classList.add("is-forming");
      const ctx = cv.getContext("2d");
      const tiny = document.createElement("canvas");
      const tctx = tiny.getContext("2d");
      const color = getComputedStyle(document.documentElement).getPropertyValue("--coral").trim() || "#ff8e74";
      // draw the picture at 1 dot per cell, then blow it up with hard edges
      const pixelate = (cell) => {
        const cw = Math.max(1, Math.round(cv.width / cell));
        const ch = Math.max(1, Math.round(cv.height / cell));
        tiny.width = cw;
        tiny.height = ch;
        tctx.clearRect(0, 0, cw, ch);
        tctx.drawImage(img, 0, 0, cw, ch);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(tiny, 0, 0, cw, ch, 0, 0, cv.width, cv.height);
      };
      const CODE = 900; // ms of flickering code
      const STEPS = [26, 18, 12, 8, 5, 3]; // then pixels that get finer
      const STEP = 120;
      const start = performance.now();
      let last = 0;
      const tick = (now) => {
        const t = now - start;
        if (now - last < 50) return requestAnimationFrame(tick);
        last = now;
        ctx.globalCompositeOperation = "source-over";
        ctx.clearRect(0, 0, cv.width, cv.height);
        if (t < CODE) {
          // a grid of random code glyphs, more of them as time goes on
          const cell = 22 * dpr;
          ctx.font = `700 ${cell * 0.9}px ui-monospace, Consolas, monospace`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = color;
          const fill = 0.25 + 0.75 * (t / CODE);
          for (let y = cell / 2; y < cv.height; y += cell)
            for (let x = cell / 2; x < cv.width; x += cell)
              if (Math.random() < fill) ctx.fillText(GLYPHS[(Math.random() * GLYPHS.length) | 0], x, y);
          // keep only the glyphs that sit on the picture
          ctx.globalCompositeOperation = "destination-in";
          pixelate(cell);
        } else {
          const i = Math.floor((t - CODE) / STEP);
          if (i >= STEPS.length) {
            cv.remove();
            box.classList.remove("is-forming");
            return;
          }
          pixelate(STEPS[i] * dpr);
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    img.complete ? run() : img.addEventListener("load", run, { once: true });
  }

  return { init, scramble, pixelForm };
})();
