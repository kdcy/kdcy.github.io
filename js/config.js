/* ==========================================================
   Site config — EDIT THIS FILE FIRST.
   The top menu, footer links and GitHub buttons read from here.
   ========================================================== */
window.SITE = {
  name: "Abubakar Aliev",
  githubUser: "kdcy",
  repoName: "kdcy.github.io",
  linkedin: "", // optional, e.g. "https://www.linkedin.com/in/you"
  year: new Date().getFullYear(),

  /* the pages in the top menu, in order */
  pages: [
    { id: "home", href: "index.html", label: "Home" },
    { id: "about", href: "about.html", label: "About" },
    { id: "projects", href: "projects.html", label: "Projects" },
    { id: "guitar", href: "guitar.html", label: "GuitarMaster" },
  ],
};

SITE.githubUrl = `https://github.com/${SITE.githubUser}`;
SITE.repoUrl = `${SITE.githubUrl}/${SITE.repoName}`;
