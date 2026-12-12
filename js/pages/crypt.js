/* ==========================================================
   The Crypt — a tiny text adventure where every room is a
   section of the résumé (data lives in js/data/resume.js).
   Type commands or click them. Progress is saved in localStorage.
   ========================================================== */
(function () {
  const R = window.RESUME;
  const S = window.SITE;
  const root = document.querySelector(".crypt");
  const out = root.querySelector(".term__out");
  const form = root.querySelector(".term__in");
  const input = form.querySelector("input");
  const toastEl = document.querySelector(".toast");

  const SAVE_KEY = "crypt-save";
  const DIRS = { n: "north", s: "south", e: "east", w: "west" };
  const ALIASES = { north: "n", south: "s", east: "e", west: "w", up: "n", down: "s" };

  const ACHIEVEMENTS = [
    { id: "first-steps", name: "First steps", desc: "Walk through the gate" },
    { id: "scholar", name: "Scholar", desc: "Every relic in the Nave", room: "nave" },
    { id: "arsenal", name: "Full arsenal", desc: "Every skill in the Reliquary", room: "reliquary" },
    { id: "archivist", name: "Archivist", desc: "Every project in the Catacombs", room: "catacombs" },
    { id: "scribe", name: "Scribe", desc: "Everything in the Scriptorium", room: "scriptorium" },
    { id: "turnkey", name: "Turnkey", desc: "Open the bell tower" },
    { id: "tolls", name: "For whom it tolls", desc: "Ring the bell" },
  ];

  /* ---------- state ---------- */
  const fresh = () => ({ room: "gate", inventory: [], visited: ["gate"], xp: 0, ach: [], unlocked: false, moves: 0 });
  let st = Object.assign(fresh(), JSON.parse(localStorage.getItem(SAVE_KEY) || "{}"));
  const save = () => localStorage.setItem(SAVE_KEY, JSON.stringify(st));

  const allItems = Object.values(R.rooms).flatMap((r) => r.items || []);
  const relics = allItems.filter((i) => i.kind !== "key");
  const here = () => R.rooms[st.room];
  const itemsHere = () => (here().items || []).filter((i) => !st.inventory.includes(i.id));
  const level = () => 1 + Math.floor(st.xp / 100);
  const relicCount = () => st.inventory.filter((id) => relics.some((r) => r.id === id)).length;

  /* ---------- output helpers ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const cmdBtn = (cmd, label = cmd) => `<button type="button" class="tk" data-cmd="${esc(cmd)}">${esc(label)}</button>`;

  function print(html, cls = "") {
    const line = document.createElement("div");
    line.className = "line " + cls;
    line.innerHTML = html;
    out.appendChild(line);
    out.scrollTop = out.scrollHeight;
  }
  function relicCard(i) {
    const sym = i.kind === "key" ? "i-key" : "orn-cross";
    return `<div class="relic">
      <svg class="relic__icon" aria-hidden="true"><use href="#${sym}"/></svg>
      <div><b>${esc(i.label)}</b> <span class="relic__tag">${esc(i.tag)}</span><p>${esc(i.detail)}</p></div>
    </div>`;
  }
  let toastTimer;
  function toast(title, text) {
    toastEl.innerHTML = `<b>${esc(title)}</b><span>${esc(text)}</span>`;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2800);
  }

  /* ---------- progression ---------- */
  function gain(n) {
    const before = level();
    st.xp += n;
    if (level() > before) {
      print(`✦ LEVEL UP — you are now level ${level()}.`, "ok");
      toast("Level up", `Level ${level()}`);
    }
  }
  function unlock(id) {
    if (st.ach.includes(id)) return;
    const a = ACHIEVEMENTS.find((x) => x.id === id);
    st.ach.push(id);
    print(`🏆 Achievement unlocked: <b>${a.name}</b> — ${a.desc}`, "ok");
    toast("Achievement unlocked", a.name);
  }
  function checkSets() {
    ACHIEVEMENTS.filter((a) => a.room).forEach((a) => {
      const need = (R.rooms[a.room].items || []).filter((i) => i.kind !== "key");
      if (need.length && need.every((i) => st.inventory.includes(i.id))) unlock(a.id);
    });
  }

  /* ---------- world ---------- */
  function describe() {
    const r = here();
    print(`<span class="room-title">${esc(r.name)}</span><span class="room-sec">${esc(r.section)}</span>`);
    print(esc(r.text), "dim");
    const items = itemsHere();
    if (items.length) print("You notice: " + items.map((i) => cmdBtn("take " + i.name, i.name)).join(" ") + (items.length > 1 ? " " + cmdBtn("take all") : ""));
    if (r.bell && st.unlocked) print(`The bell is within reach: ${cmdBtn("ring bell")}`);
    const exits = Object.entries(r.exits).map(([d, dest]) => {
      const lock = R.rooms[dest].locked && !st.unlocked ? " 🔒" : "";
      return cmdBtn(DIRS[d], DIRS[d] + lock);
    });
    print("Exits: " + exits.join(" "));
  }

  function move(d) {
    const dest = here().exits[d];
    if (!dest) return print("Cold stone. You can't go that way.", "err");
    const room = R.rooms[dest];
    if (room.locked && !st.unlocked) {
      if (!st.inventory.includes(room.key)) return print("The tower door is locked. Something rusty below might fit…", "err");
      st.unlocked = true;
      print("You turn the iron key. The tower door groans open.", "ok");
      unlock("turnkey");
    }
    st.room = dest;
    st.moves++;
    if (!st.visited.includes(dest)) {
      st.visited.push(dest);
      gain(10);
    }
    unlock("first-steps");
    describe();
  }

  function take(what) {
    if (!what) return print("Take what?", "err");
    const list = itemsHere();
    const picks = what === "all" ? list : list.filter((i) => i.name === what || i.label.toLowerCase().includes(what));
    if (!picks.length) return print(`There's no “${esc(what)}” here.`, "err");
    picks.forEach((i) => {
      st.inventory.push(i.id);
      print(relicCard(i));
      gain(i.kind === "key" ? 10 : 25);
    });
    checkSets();
  }

  function read(what) {
    const i = allItems.find((x) => x.name === what && (st.inventory.includes(x.id) || itemsHere().includes(x)));
    if (!i) return print(`You don't have a “${esc(what)}”.`, "err");
    print(relicCard(i));
  }

  function ring() {
    if (!here().bell) return print("There's no bell here. Only silence.", "err");
    unlock("tolls");
    print(`<pre class="bell-art">        ✝
      _/ \\_
     /     \\
    |  DONG  |
    |_______|
       (_)</pre>`);
    const links = [
      `<a href="${S.githubUrl}" target="_blank" rel="noopener">github.com/${esc(S.githubUser)}</a>`,
      `<a href="${S.repoUrl}" target="_blank" rel="noopener">source of this site</a>`,
      S.linkedin ? `<a href="${S.linkedin}" target="_blank" rel="noopener">LinkedIn</a>` : "",
    ].filter(Boolean);
    print("The bell's echo carries my name across the city. Find me here: " + links.join(" · "), "ok");
    print(`Résumé complete: level ${level()}, ${relicCount()}/${relics.length} relics, ${st.moves} moves. ${cmdBtn("reset", "play again")}`);
  }

  /* ---------- commands ---------- */
  const HELP = [
    ["look", "describe the room"],
    ["n / s / e / w", "move (or click a direction)"],
    ["take <item>", "pick something up — or take all"],
    ["inventory", "what you carry"],
    ["read <item>", "look closely at an item"],
    ["stats", "your character sheet"],
    ["ring bell", "you'll know when"],
    ["clear · reset", "wipe the screen · start over"],
  ];
  const COMMANDS = {
    help: () => print(HELP.map(([c, d]) => `<span class="kw">${esc(c)}</span> <span class="dim">— ${esc(d)}</span>`).join("<br>")),
    look: describe,
    l: describe,
    ls: describe,
    go: (a) => move(ALIASES[a] || a),
    take: take,
    get: take,
    inventory: () => {
      const inv = allItems.filter((i) => st.inventory.includes(i.id));
      print(inv.length ? "You carry: " + inv.map((i) => cmdBtn("read " + i.name, i.name)).join(" ") : "Your pockets are empty.", inv.length ? "" : "dim");
    },
    read: read,
    examine: read,
    x: read,
    stats: () =>
      print(
        `<span class="kw">${esc(S.name)}</span>, ${esc(R.playerClass)}<br>` +
          `level ${level()} · ${st.xp} xp · relics ${relicCount()}/${relics.length} · rooms ${st.visited.length}/${Object.keys(R.rooms).length} · moves ${st.moves}`
      ),
    ring: ring,
    whoami: () => print(`${esc(S.name)} — ${esc(R.playerClass)}. ${cmdBtn("stats")}`),
    clear: () => (out.innerHTML = ""),
    reset: () => {
      st = fresh();
      save();
      out.innerHTML = "";
      intro(true);
    },
    sudo: () => print("Nice try. The crypt answers to no root.", "err"),
    exit: () => (location.href = "index.html"),
  };
  COMMANDS.i = COMMANDS.inventory;
  COMMANDS.inv = COMMANDS.inventory;
  COMMANDS.quit = COMMANDS.exit;

  function run(raw, echo = true) {
    const line = raw.trim().toLowerCase();
    if (!line) return;
    if (echo) print(`<span class="prompt">wanderer@crypt:${esc(st.room)}$</span> ${esc(raw)}`, "echo");
    const [cmd, ...rest] = line.split(/\s+/);
    const arg = rest.join(" ");
    const dir = ALIASES[cmd] || (DIRS[cmd] ? cmd : null);
    if (dir) move(dir);
    else if (COMMANDS[cmd]) COMMANDS[cmd](arg);
    else print(`command not found: ${esc(cmd)} — try ${cmdBtn("help")}`, "err");
    save();
    renderHud();
  }

  /* ---------- HUD ---------- */
  function renderHud() {
    root.querySelector("[data-hud=level]").textContent = level();
    root.querySelector("[data-hud=xp]").textContent = `${st.xp % 100} / 100 xp`;
    root.querySelector(".xpbar span").style.width = (st.xp % 100) + "%";
    root.querySelector("[data-hud=relics]").textContent = `${relicCount()}/${relics.length}`;
    const sbRelics = document.getElementById("sb-relics");
    if (sbRelics) sbRelics.textContent = st.inventory.length;
    root.querySelector("[data-hud=rooms]").textContent = `${st.visited.length}/${Object.keys(R.rooms).length}`;

    // map
    const exits = here().exits;
    const cells = [];
    for (let y = 0; y < 3; y++)
      for (let x = 0; x < 3; x++) {
        const entry = Object.entries(R.rooms).find(([, r]) => r.x === x && r.y === y);
        if (!entry) {
          cells.push('<span class="map__cell map__cell--void"></span>');
          continue;
        }
        const [id, r] = entry;
        const seen = st.visited.includes(id);
        const dir = Object.keys(exits).find((d) => exits[d] === id);
        const cls = ["map__cell", id === st.room ? "is-here" : "", seen ? "is-seen" : "", dir ? "is-near" : ""].join(" ");
        const label = seen ? r.name.replace("The ", "") : "?";
        cells.push(
          dir
            ? `<button type="button" class="${cls}" data-cmd="${DIRS[dir]}" title="Go ${DIRS[dir]}">${esc(label)}</button>`
            : `<span class="${cls}">${esc(label)}</span>`
        );
      }
    root.querySelector(".map").innerHTML = cells.join("");

    // achievements
    root.querySelector(".achievements").innerHTML = ACHIEVEMENTS.map(
      (a) => `<li class="${st.ach.includes(a.id) ? "is-on" : ""}"><b>${esc(a.name)}</b><span>${esc(a.desc)}</span></li>`
    ).join("");
  }

  /* ---------- boot ---------- */
  function intro(force) {
    print(`<span class="crypt-banner">The Crypt</span>`);
    if (force || (st.moves === 0 && st.inventory.length === 0)) {
      print("A résumé you can walk through. Explore the rooms, collect relics, unlock the tower.", "dim");
      print(`New here? Type ${cmdBtn("help")} or just click the words in <span class="kw">coral</span>.`, "dim");
    } else {
      print("Welcome back, wanderer. Your relics are where you left them.", "dim");
    }
    describe();
  }

  const history = [];
  let hIdx = 0;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    history.push(input.value);
    hIdx = history.length;
    run(input.value);
    input.value = "";
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && hIdx > 0) input.value = history[--hIdx];
    else if (e.key === "ArrowDown") input.value = history[++hIdx] || ((hIdx = history.length), "");
    else return;
    e.preventDefault();
  });
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cmd]");
    if (b) {
      run(b.dataset.cmd);
      input.focus({ preventScroll: true });
    } else if (e.target.closest(".term__out")) {
      if (!window.getSelection().toString()) input.focus({ preventScroll: true });
    }
  });

  intro(false);
  renderHud();
})();
