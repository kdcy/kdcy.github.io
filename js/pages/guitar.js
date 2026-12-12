/* ==========================================================
   GuitarMaster: the game. A playable résumé, separate from Home.
   The résumé lies along one guitar string. Each stop is sealed
   by a chord: fret it, strum, and the string carries you on to
   the next stop. The last stop is an encore progression.
   Data: js/data/resume.js · Sound: js/lib/guitar-synth.js
   Trail: js/lib/string-trail.js
   ========================================================== */
(function () {
  const R = window.RESUME;
  const CHORDS = window.CHORDS;
  const S = window.SITE;
  const synth = window.GuitarSynth;
  const root = document.querySelector(".guitar");
  const out = root.querySelector(".term__out");
  const toastEl = document.querySelector(".toast");

  const STRING_NAMES = ["E", "A", "D", "G", "B", "e"]; // low → high
  const SAVE_KEY = "guitar-save";
  const SECTIONS = R.sections;
  const ENCORE = SECTIONS.length; // index of the last stop

  const ACHIEVEMENTS = [
    { id: "first", name: "First strum", desc: "Strum anything at all" },
    { id: "clean", name: "By ear", desc: "Break a seal without a hint" },
    { id: "setlist", name: "Full setlist", desc: "Break all five seals" },
    { id: "encore", name: "Encore", desc: "Play the final progression" },
    { id: "calloused", name: "Calloused", desc: "Sound 150 strings" },
  ];

  /* ---------- state ---------- */
  const fresh = () => ({ unlocked: [], hinted: [], xp: 0, ach: [], plucks: 0, step: 0, encore: false });
  let st = Object.assign(fresh(), JSON.parse(localStorage.getItem(SAVE_KEY) || "{}"));
  const save = () => localStorage.setItem(SAVE_KEY, JSON.stringify(st));

  let frets = [0, 0, 0, 0, 0, 0]; // what your fingers hold, low E → high e
  let hint = null; // chord shape shown as ghost dots

  const level = () => 1 + Math.floor(st.xp / 100);
  const cur = () => Math.min(st.unlocked.length, ENCORE); // the stop you're standing at
  const targetChord = () => (cur() < ENCORE ? SECTIONS[cur()].chord : R.encore.progression[st.step]);
  const matches = (held, shape) =>
    shape.every((want, i) => (want === "x" ? held[i] === "x" || held[i] === 0 : held[i] === want));
  const chordNameOf = (held) => Object.keys(CHORDS).find((n) => matches(held, CHORDS[n]));

  /* ---------- helpers ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  function print(html, cls = "") {
    const line = document.createElement("div");
    line.className = "line " + cls;
    line.innerHTML = html;
    out.appendChild(line);
    out.scrollTop = out.scrollHeight;
  }
  let toastTimer;
  function toast(title, text) {
    toastEl.innerHTML = `<b>${esc(title)}</b><span>${esc(text)}</span>`;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2800);
  }
  function gain(n) {
    const before = level();
    st.xp += n;
    if (level() > before) toast("Level up", `Level ${level()}`);
  }
  function award(id) {
    if (st.ach.includes(id)) return;
    const a = ACHIEVEMENTS.find((x) => x.id === id);
    st.ach.push(id);
    print(`🏆 <b>${esc(a.name)}</b> — ${esc(a.desc)}`, "ok");
    toast("Achievement unlocked", a.name);
  }

  /* ---------- the trail (cards along the string) ---------- */
  function sectionCard(sec, i) {
    const items = sec.entries
      .map((e) => {
        const label = e.href ? `<a href="${esc(e.href)}">${esc(e.label)}</a>` : esc(e.label);
        return `<li><b>${label}</b><span>${esc(e.detail)}</span></li>`;
      })
      .join("");
    return `
      <header class="stop__head">
        <span class="stop__num">${String(i + 1).padStart(2, "0")}</span>
        <span class="chord-badge">${esc(sec.chord)}</span>
      </header>
      <h3 class="stop__title">${esc(sec.title)}</h3>
      <p class="stop__seal">${esc(sec.seal)}</p>
      <ul class="stop__body">${items}</ul>
      <p class="stop__lock">Sealed. Play <b>${esc(sec.chord)}</b> to break it.</p>`;
  }
  function encoreCard() {
    const chips = R.encore.progression
      .map((c, i) => `<span class="chord-badge ${st.encore || i < st.step ? "is-played" : ""}">${esc(c)}</span>`)
      .join('<span class="arrow">→</span>');
    const links = [
      `<a href="${S.githubUrl}" target="_blank" rel="noopener">github.com/${esc(S.githubUser)}</a>`,
      `<a href="${S.repoUrl}" target="_blank" rel="noopener">this site's source</a>`,
      S.linkedin ? `<a href="${S.linkedin}" target="_blank" rel="noopener">LinkedIn</a>` : "",
    ].filter(Boolean);
    return `
      <header class="stop__head"><span class="stop__num">♪</span></header>
      <h3 class="stop__title">${esc(R.encore.title)}</h3>
      <p class="stop__seal">Play the progression, in order</p>
      <p class="progression">${chips}</p>
      <div class="stop__body">
        <p>${esc(R.encore.text)}</p>
        <p>Find ${esc(S.name)}: ${links.join(" · ")}</p>
        <button type="button" class="tk" data-action="reset">play again</button>
      </div>
      <p class="stop__lock">${cur() < ENCORE ? "Break every seal to reach the encore." : "Strum the chords above, one after another."}</p>`;
  }

  const trail = StringTrail(
    root.querySelector(".trail"),
    [...SECTIONS.map((s, i) => ({ html: sectionCard(s, i) })), { html: encoreCard() }]
  );

  function renderTrail() {
    const c = cur();
    const states = Array.from({ length: ENCORE + 1 }, (_, i) =>
      i < c || (i === ENCORE && st.encore) ? "done" : i === c ? "current" : "locked"
    );
    trail.setCard(ENCORE, encoreCard());
    trail.update(states, c);
  }

  /* ---------- the guitar ---------- */
  const guitar = GuitarView(root.querySelector(".instrument"));

  function renderBoard() {
    guitar.render(frets, hint);
    root.querySelector("[data-held]").textContent = frets
      .map((f, s) => `${STRING_NAMES[s]}:${f === "x" ? "×" : synth.noteName(s, f)}`)
      .join("  ");
  }
  const ring = (s) => guitar.ring(s);

  function pluck(s) {
    if (frets[s] === "x") return;
    synth.pluck(s, frets[s]);
    ring(s);
    trail.vibrate(0.35);
    st.plucks++;
    if (st.plucks >= 150) award("calloused");
  }

  /* ---------- the game ---------- */
  function strum() {
    synth.strum(frets);
    frets.forEach((f, s) => f !== "x" && ring(s));
    const sounding = frets.filter((f) => f !== "x").length;
    st.plucks += sounding;
    if (!sounding) return print("You strum dead strings. Silence.", "dim");
    trail.vibrate(sounding / 6);
    award("first");
    if (st.plucks >= 150) award("calloused");

    const name = chordNameOf(frets);
    const want = targetChord();
    if (st.encore) return print(`♪ <b>${esc(name || "?")}</b> — the set is over, but play on.`, "dim");
    if (cur() < ENCORE) {
      if (name === want) return breakSeal(SECTIONS[cur()]);
      const later = SECTIONS.find((s, i) => i > cur() && s.chord === name);
      if (later) print(`♪ <b>${esc(name)}</b> belongs to the ${esc(later.seal)}. The string doesn't reach that far yet.`, "dim");
      else print(`♪ ${name ? `<b>${esc(name)}</b>` : "A strange chord"}. Nothing stirs.`, "dim");
      print(`This seal wants <span class="kw">${esc(want)}</span>. Press <kbd>H</kbd> for a hint.`, "dim");
      return;
    }
    encoreStep(name);
  }

  function breakSeal(sec) {
    const hinted = st.hinted.includes(sec.id);
    st.unlocked.push(sec.id);
    hint = null;
    print(`♪ <b>${esc(sec.chord)}</b> — the ${esc(sec.seal)} breaks. <b>${esc(sec.title)}</b> unlocked.`, "ok");
    gain(hinted ? 20 : 40);
    if (!hinted) award("clean");
    if (cur() === ENCORE) {
      award("setlist");
      print(`Every seal is broken. Encore: <span class="kw">${R.encore.progression.join(" → ")}</span>`, "ok");
    }
    after();
    // let the card unblur, then travel left along the string to the next stop
    trail.view(cur() - 1);
    setTimeout(() => trail.view(cur()), 1300);
  }

  function encoreStep(name) {
    const prog = R.encore.progression;
    if (name === prog[st.step]) {
      st.step++;
      print(`♪ <b>${esc(name)}</b> — ${st.step}/${prog.length}`, "ok");
      if (st.step === prog.length) {
        st.encore = true;
        gain(60);
        award("encore");
        print(esc(R.encore.text), "ok");
      }
    } else {
      st.step = name === prog[0] ? 1 : 0;
      print(`♪ ${name ? esc(name) : "That"} breaks the progression — ${st.step ? "1/" + prog.length : "start again from " + prog[0]}.`, "err");
    }
    hint = null;
    after();
    trail.view(ENCORE);
  }

  function showHint() {
    if (st.encore) return;
    const chord = targetChord();
    hint = CHORDS[chord];
    if (cur() < ENCORE && !st.hinted.includes(SECTIONS[cur()].id)) st.hinted.push(SECTIONS[cur()].id);
    print(`Hint: the ghost rings show <b>${esc(chord)}</b>. ○ = open, × = muted.`, "dim");
    after();
  }

  /* ---------- HUD ---------- */
  function renderHud() {
    root.querySelector("[data-hud=level]").textContent = level();
    root.querySelector("[data-hud=xp]").textContent = `${st.xp % 100} / 100 xp`;
    root.querySelector(".xpbar span").style.width = (st.xp % 100) + "%";
    root.querySelector("[data-hud=seals]").textContent = `${st.unlocked.length}/${SECTIONS.length}`;
    root.querySelector("[data-hud=plucks]").textContent = st.plucks;
    const sb = document.getElementById("sb-chords");
    if (sb) sb.textContent = st.unlocked.length;

    root.querySelector(".achievements").innerHTML = ACHIEVEMENTS.map(
      (a) => `<li class="${st.ach.includes(a.id) ? "is-on" : ""}"><b>${esc(a.name)}</b><span>${esc(a.desc)}</span></li>`
    ).join("");

    const c = cur();
    root.querySelector("[data-target]").innerHTML = st.encore
      ? "The set is over. The guitar is still yours."
      : c < ENCORE
      ? `${String(c + 1).padStart(2, "0")} · ${esc(SECTIONS[c].seal)} — play <span class="target-chord">${esc(targetChord())}</span>`
      : `Encore · chord ${st.step + 1} of ${R.encore.progression.length} — play <span class="target-chord">${esc(targetChord())}</span>`;
  }

  function after() {
    save();
    renderBoard();
    renderHud();
    renderTrail();
  }

  /* ---------- input ---------- */
  root.addEventListener("click", (e) => {
    synth.unlock();
    const el = e.target.closest("button");
    if (!el) return;
    if (el.classList.contains("fret")) {
      const s = +el.dataset.s;
      const f = +el.dataset.f;
      frets[s] = frets[s] === f ? 0 : f;
      pluck(s);
      after();
    } else if (el.classList.contains("nut")) {
      const s = +el.dataset.s;
      frets[s] = frets[s] === 0 ? "x" : 0;
      pluck(s);
      after();
    } else if (el.dataset.pluck) {
      pluck(+el.dataset.pluck);
      save();
      renderHud();
    } else {
      const a = el.dataset.action;
      if (a === "strum") {
        strum();
        after();
      } else if (a === "hint") showHint();
      else if (a === "clear") {
        frets = [0, 0, 0, 0, 0, 0];
        after();
      } else if (a === "sound") {
        synth.muted = !synth.muted;
        renderSound();
      } else if (a === "reset") {
        st = fresh();
        frets = [0, 0, 0, 0, 0, 0];
        hint = null;
        out.innerHTML = "";
        intro();
        after();
        trail.view(0);
      }
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea") || !document.querySelector(".palette").hidden) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (/^[1-6]$/.test(k)) {
      synth.unlock();
      pluck(6 - +k); // key 1 = string 1 = high e
      renderHud();
    } else if (k === " ") {
      synth.unlock();
      strum();
      after();
    } else if (k === "h") showHint();
    else if (k === "c") {
      frets = [0, 0, 0, 0, 0, 0];
      after();
    } else if (k === "arrowleft") trail.view(trail.viewing - 1);
    else if (k === "arrowright") trail.view(trail.viewing + 1);
    else return;
    e.preventDefault();
  });

  function renderSound() {
    const b = root.querySelector('[data-action="sound"]');
    b.innerHTML = icon(synth.muted ? "mute" : "volume") + `<span>${synth.muted ? "sound off" : "sound on"}</span>`;
  }

  /* ---------- boot ---------- */
  function intro() {
    if (!st.unlocked.length) {
      print("Five seals lie along this string. Each one breaks to a single chord.", "dim");
      print("Click the neck to place fingers, ○ by the nut mutes a string. Strum over the pickups or press <kbd>Space</kbd>. Tuners pluck single strings.", "dim");
    } else {
      print(`Welcome back. ${st.unlocked.length}/${SECTIONS.length} seals broken.`, "dim");
    }
  }

  renderSound();
  intro();
  after();
  trail.view(cur(), false);
})();
