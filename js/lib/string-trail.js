/* ==========================================================
   String trail — the résumé laid out along one guitar string.
   Stops sit on the string like frets. The track slides left as
   you progress; the played part of the string turns coral, and
   strumming makes the whole string vibrate as standing waves.

   const trail = StringTrail(element, stops)
     stops:  [{ id, html }]          card markup per stop
     trail.update(states, current)   states[i] = "done" | "current" | "locked"
     trail.view(i)                   slide stop i to the centre
     trail.vibrate(strength)         0..1
   ========================================================== */
window.StringTrail = function (el, stops, { onView } = {}) {
  const n = stops.length;
  let vw = 0; // viewport width
  let gap = 440;
  let H = 0;
  let viewing = 0;
  let current = 0;

  el.innerHTML = `
    <div class="trail__track">
      <svg class="trail__svg" aria-hidden="true">
        <defs>
          <linearGradient id="wire-g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#fbf8f2"/><stop offset="1" stop-color="#8f877c"/>
          </linearGradient>
          <clipPath id="played-clip"><rect class="trail__clip" x="0" y="0" height="100%" width="0"/></clipPath>
        </defs>
        <path class="trail__wire"/>
        <path class="trail__winding"/>
        <path class="trail__played" clip-path="url(#played-clip)"/>
      </svg>
      ${stops
        .map(
          (s, i) => `
        <div class="stop stop--${i % 2 ? "down" : "up"}" data-i="${i}">
          <button type="button" class="stop__node" data-view="${i}" aria-label="Go to stop ${i + 1}">
            ${icon("orn-cross", "stop__cross")}
          </button>
          <article class="stop__card">${s.html}</article>
        </div>`
        )
        .join("")}
      <div class="pick" aria-hidden="true">
        <svg viewBox="0 0 40 46"><path d="M20 45C12 36 2 22 2 12 2 5 9 1 20 1s18 4 18 11c0 10-10 24-18 33z"/><use href="#orn-cross" x="12" y="6" width="16" height="21"/></svg>
      </div>
    </div>
    <button type="button" class="trail__nav trail__nav--prev" data-step="-1" aria-label="Previous section">‹</button>
    <button type="button" class="trail__nav trail__nav--next" data-step="1" aria-label="Next section">›</button>`;

  const track = el.querySelector(".trail__track");
  const svg = el.querySelector(".trail__svg");
  const wire = el.querySelector(".trail__wire");
  const winding = el.querySelector(".trail__winding");
  const played = el.querySelector(".trail__played");
  const clip = el.querySelector(".trail__clip");
  const pick = el.querySelector(".pick");
  const stopEls = [...el.querySelectorAll(".stop")];

  const xOf = (i) => vw / 2 + i * gap;

  /* ---------- geometry ---------- */
  function layout() {
    vw = el.clientWidth;
    H = el.clientHeight;
    gap = vw < 700 ? Math.max(300, vw * 0.86) : 440;
    const W = xOf(n - 1) + vw / 2;
    track.style.width = W + "px";
    svg.setAttribute("width", W);
    svg.setAttribute("height", H);
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    stopEls.forEach((s, i) => (s.style.left = xOf(i) + "px"));
    pick.style.left = xOf(current) + "px";
    playedTarget = xOf(current);
    playedX = playedTarget;
    clip.setAttribute("width", playedX);
    draw(0);
    view(viewing, false);
  }

  /* ---------- the vibrating string ---------- */
  let energy = 0;
  let t0 = 0;
  let playedX = 0;
  let playedTarget = 0;
  let raf = 0;

  function pathAt(amp, phase) {
    const W = xOf(n - 1) + vw / 2;
    const mid = H / 2;
    let d = `M0 ${mid}`;
    for (let x = 6; x <= W; x += 6) {
      // standing wave: every stretch between two stops is one vibrating half-wave
      const local = (((x - vw / 2) % gap) + gap) % gap;
      const y = mid + amp * Math.sin((Math.PI * local) / gap) * Math.cos(phase);
      d += ` L${x} ${y.toFixed(2)}`;
    }
    return d;
  }
  function draw(time) {
    const age = (time - t0) / 1000;
    const amp = energy * 16 * Math.exp(-age * 2.6);
    const d = pathAt(amp, age * Math.PI * 2 * 9);
    wire.setAttribute("d", d);
    winding.setAttribute("d", d);
    played.setAttribute("d", d);
    playedX += (playedTarget - playedX) * 0.08;
    clip.setAttribute("width", playedX.toFixed(1));
    return amp > 0.05 || Math.abs(playedTarget - playedX) > 0.5;
  }
  function loop(time) {
    raf = draw(time) ? requestAnimationFrame(loop) : 0;
  }
  function kick() {
    if (!raf) raf = requestAnimationFrame(loop);
  }

  /* ---------- api ---------- */
  function view(i, smooth = true) {
    viewing = Math.max(0, Math.min(n - 1, i));
    track.style.transition = smooth ? "" : "none";
    track.style.transform = `translateX(${-viewing * gap}px)`;
    stopEls.forEach((s, k) => s.classList.toggle("is-viewed", k === viewing));
    el.querySelector(".trail__nav--prev").disabled = viewing === 0;
    el.querySelector(".trail__nav--next").disabled = viewing === n - 1;
    if (onView) onView(viewing);
  }
  function update(states, cur) {
    current = cur;
    stopEls.forEach((s, i) => {
      s.classList.toggle("is-done", states[i] === "done");
      s.classList.toggle("is-current", states[i] === "current");
      s.classList.toggle("is-locked", states[i] === "locked");
    });
    pick.style.left = xOf(cur) + "px";
    playedTarget = xOf(cur);
    kick();
  }
  function vibrate(strength = 1) {
    energy = Math.min(1, strength);
    t0 = performance.now();
    pick.classList.remove("is-bouncing");
    void pick.offsetWidth;
    pick.classList.add("is-bouncing");
    kick();
  }
  function setCard(i, html) {
    stopEls[i].querySelector(".stop__card").innerHTML = html;
  }

  /* ---------- browsing ---------- */
  el.addEventListener("click", (e) => {
    const b = e.target.closest("[data-step], [data-view]");
    if (!b) return;
    if (b.dataset.step) view(viewing + +b.dataset.step);
    else view(+b.dataset.view);
  });
  // sideways scrolling (trackpad swipe, Shift + wheel) moves along the string;
  // plain up/down scrolling is left alone so the page still scrolls
  let wheelLock = 0;
  el.addEventListener(
    "wheel",
    (e) => {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      const dir = Math.sign(delta);
      if (!dir || (dir < 0 && viewing === 0) || (dir > 0 && viewing === n - 1)) return;
      e.preventDefault();
      if (performance.now() < wheelLock) return;
      wheelLock = performance.now() + 450;
      view(viewing + dir);
    },
    { passive: false }
  );
  // swipe on touch screens
  let touchX = null;
  el.addEventListener("touchstart", (e) => (touchX = e.touches[0].clientX), { passive: true });
  el.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) view(viewing + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  new ResizeObserver(layout).observe(el);
  layout();

  return { view, update, vibrate, setCard, get viewing() { return viewing; } };
};
