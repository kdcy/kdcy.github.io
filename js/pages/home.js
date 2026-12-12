/* ==========================================================
   Home page — live GitHub numbers + current year on the badge
   ========================================================== */
(function () {
  const year = String(new Date().getFullYear());
  const badge = document.querySelector(".year-badge");
  if (badge) {
    badge.textContent = year;
    badge.dataset.text = year;
  }
  const yearNow = document.getElementById("year-now");
  if (yearNow) yearNow.textContent = year;

  /* Public GitHub profile stats (no login needed, 60 requests/hour). */
  const slots = document.querySelectorAll("[data-gh]");
  if (!slots.length || SITE.githubUser === "yourusername") return;

  const cacheKey = "gh-user-" + SITE.githubUser;
  const cached = JSON.parse(sessionStorage.getItem(cacheKey) || "null");
  const fill = (data) => slots.forEach((el) => (el.textContent = data[el.dataset.gh] ?? "—"));

  if (cached) return fill(cached);
  fetch(`https://api.github.com/users/${SITE.githubUser}`)
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((data) => {
      sessionStorage.setItem(cacheKey, JSON.stringify(data));
      fill(data);
    })
    .catch(() => {}); // keep the dash if GitHub is unreachable
})();
