/* ==========================================================
   SVG sprite — UI icons + the ornate cross.
   Injected once into <body>; use with <svg><use href="#i-name"/></svg>
   ========================================================== */
(function () {
  const ICONS = {
    files:
      '<path d="M15 2H8a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V6z"/><path d="M15 2v4h4"/><path d="M3 7v13a2 2 0 0 0 2 2h9"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.6-4.6"/>',
    branch:
      '<path d="M6 3v12"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>',
    skull:
      '<circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><path d="M8 20v2h8v-2"/><path d="m12.5 17-.5-1-.5 1h1z"/><path d="M16 20a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20"/>',
    guitar:
      '<path d="m11.9 12.1 4.5-4.5"/><path d="M20.1 2.3a1 1 0 0 0-1.4 0l-1.1 1.1A2 2 0 0 0 17 4.8v1.4a2 2 0 0 1-.6 1.4 2 2 0 0 1 1.4-.6h1.4a2 2 0 0 0 1.4-.6l1.1-1.1a1 1 0 0 0 0-1.4z"/><path d="m6 16 2 2"/><path d="M8.2 9.9C8.7 8.8 9.8 8 11 8c2.8 0 5 2.2 5 5 0 1.2-.8 2.3-1.9 2.8l-.9.4A2 2 0 0 0 12 18a4 4 0 0 1-4 4c-3.3 0-6-2.7-6-6a4 4 0 0 1 4-4 2 2 0 0 0 1.8-1.2z"/><circle cx="11.5" cy="12.5" r=".6" fill="currentColor"/>',
    volume: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
    mute: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    folder:
      '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    linkedin:
      '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10.5V17M8 7.2v.01M12 17v-3.6a2.4 2.4 0 0 1 4.8 0V17M12 10.5V17"/>',
    up: '<path d="m6 15 6-6 6 6"/>',
    key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  };

  const GITHUB =
    '<symbol id="i-github" viewBox="0 0 16 16"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></symbol>';

  /* Ornate cross: flared arms with ball finials and an inset "enamel"
     channel, long lower arm. viewBox 100 x 130, centre at (50,45). */
  const CROSS =
    '<symbol id="orn-cross" viewBox="0 0 100 130" shape-rendering="crispEdges">' +
    '<path fill="currentColor" d="M30 0h40v10h-40zM40 10h20v10h-20zM40 20h20v10h-20zM0 30h10v10h-10zM40 30h20v10h-20zM90 30h10v10h-10zM0 40h100v10h-100zM0 50h100v10h-100zM0 60h10v10h-10zM40 60h20v10h-20zM90 60h10v10h-10zM40 70h20v10h-20zM40 80h20v10h-20zM40 90h20v10h-20zM40 100h20v10h-20zM30 110h40v10h-40zM20 120h60v10h-60z"/>' +
    '<path fill="#000" opacity=".32" d="M60 0h10v10h-10zM50 10h10v10h-10zM50 20h10v10h-10zM90 30h10v10h-10zM0 50h40v10h-40zM80 50h20v10h-20zM0 60h10v10h-10zM90 60h10v10h-10zM50 70h10v10h-10zM50 80h10v10h-10zM50 90h10v10h-10zM50 100h10v10h-10zM60 110h10v10h-10zM70 120h10v10h-10z"/>' +
    '<path fill="#151515" opacity=".8" d="M40 40h20v20h-20z"/><path fill="currentColor" d="M45 45h10v10h-10z"/>' +
    "</symbol>";

  let symbols = GITHUB + CROSS;
  for (const [name, body] of Object.entries(ICONS)) {
    symbols +=
      `<symbol id="i-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" ` +
      `stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${body}</symbol>`;
  }

  const holder = document.createElement("div");
  holder.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">${symbols}</svg>`;
  document.body.prepend(holder.firstChild);

  /* tiny helper used by the other scripts */
  window.icon = (name, cls = "icon") =>
    `<svg class="${cls}" aria-hidden="true"><use href="#${name.startsWith("orn") ? name : "i-" + name}"/></svg>`;
})();
