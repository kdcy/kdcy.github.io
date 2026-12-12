/* ==========================================================
   Site config — EDIT THIS FILE FIRST.
   Everything the IDE frame shows (name, repo, explorer files,
   tabs, links) is read from here.
   ========================================================== */
window.SITE = {
  name: "Your Name",            // TODO: your name
  githubUser: "yourusername",   // TODO: your GitHub username
  repoName: "yourusername.github.io", // TODO: repo name (or "SITE-1101")
  linkedin: "",                 // optional, e.g. "https://www.linkedin.com/in/you"
  year: new Date().getFullYear(),

  /* Pages = explorer files = editor tabs. `file` is what shows in the IDE. */
  pages: [
    { id: "home", file: "index.html", href: "index.html", label: "Home", type: "html", lang: "HTML" },
    { id: "about", file: "about.md", href: "about.html", label: "About", type: "md", lang: "Markdown" },
    {
      id: "projects",
      file: "projects",
      href: "projects.html",
      label: "Projects",
      type: "folder",
      lang: "HTML",
      children: [
        { file: "01-project-one.html", href: "projects.html#project-1", type: "html" },
        { file: "02-hour-of-code.js", href: "projects.html#project-2", type: "js" },
        { file: "03-robotics.ino", href: "projects.html#project-3", type: "ino" },
        { file: "04-this-website.css", href: "projects.html#project-4", type: "css" },
      ],
    },
    { id: "crypt", file: "crypt.exe", href: "crypt.html", label: "Crypt", type: "exe", lang: "Game" },
  ],
};

SITE.githubUrl = `https://github.com/${SITE.githubUser}`;
SITE.repoUrl = `${SITE.githubUrl}/${SITE.repoName}`;
