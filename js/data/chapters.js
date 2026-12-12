/* ==========================================================
   Home page chapters, laid along the string from left to right.
   EDIT the [bracketed] text with your real info, in your own words.
   kinds:
     intro    photo + summary
     list     label/detail pairs
     project  image + description + facts + link
     links    a row of buttons
   ========================================================== */
window.CHAPTERS = [
  {
    kind: "intro",
    title: "Hello",
    tag: "index.html",
    photo: "assets/img/profile.svg", // TODO: your photo, e.g. assets/img/me.jpg
    lines: [
      "[Your major] student at [University].",
      "[2–3 sentences in your own voice: who you are, what you're into outside class, and what you want to build next.]",
    ],
  },
  {
    kind: "list",
    title: "Background",
    tag: "about.md",
    items: [
      { label: "Where I'm from", detail: "[City, country. One line about growing up there.]" },
      { label: "How I got into tech", detail: "[The moment that started it.]" },
    ],
  },
  {
    kind: "list",
    title: "Education",
    tag: "about.md",
    items: [
      { label: "[University]", detail: "[Degree / major], 2025 to now. [Favourite course.]" },
      { label: "[High school]", detail: "[Years]. [One line about it.]" },
    ],
  },
  {
    kind: "list",
    title: "Skills",
    tag: "about.md",
    items: [
      { label: "HTML & CSS", detail: "[What you can build with them.]" },
      { label: "JavaScript", detail: "[What you've made with it.]" },
      { label: "Git & GitHub", detail: "[How you use them.]" },
      { label: "Guitar", detail: "[How long you've played, what you play.]" },
    ],
  },
  {
    kind: "project",
    title: "[Project 1 title]",
    tag: "projects/01",
    image: "assets/img/projects/project-1.svg", // TODO: screenshot
    text: "[What was the task, what did you make, and what was the hardest part? 2–3 sentences.]",
    facts: [["when", "[month year]"], ["role", "[solo / team of N]"]],
    link: { label: "View project", href: "projects.html#project-1" },
  },
  {
    kind: "project",
    title: "Hour of Code",
    tag: "projects/02",
    image: "assets/img/projects/hour-of-code.svg",
    text: "[Which Hour of Code activity you did, what you built, and one thing that surprised you.]",
    facts: [["when", "[month year]"], ["role", "[participant / volunteer]"]],
    link: { label: "View project", href: "projects.html#project-2" },
  },
  {
    kind: "project",
    title: "Robotics",
    tag: "projects/03",
    image: "assets/img/projects/robotics.svg",
    text: "[What the robot had to do, how your team built it, what broke, and how you fixed it.]",
    facts: [["when", "[month year]"], ["team", "[names or team of N]"]],
    link: { label: "Watch the demo", href: "projects.html#project-3" },
  },
  {
    kind: "project",
    title: "This website",
    tag: "projects/04",
    image: "assets/img/projects/this-website.svg",
    text: "[Why a VS Code frame, why the gothic look, what you'd add next.]",
    facts: [["when", "December 2026"], ["built with", "HTML, CSS, JavaScript"]],
    link: { label: "Source on GitHub", href: "REPO" },
  },
  {
    kind: "list",
    title: "Activities",
    tag: "about.md",
    items: [
      { label: "[Club]", detail: "[Your role in a club or society.]" },
      { label: "[Volunteering]", detail: "[Where, and what you did.]" },
    ],
  },
  {
    kind: "links",
    title: "Find me",
    tag: "end of string",
    text: "That's the whole string. Play it for real in GuitarMaster, or find me here:",
    links: [
      { label: "▶ GuitarMaster", href: "guitar.html", coral: true },
      { label: "GitHub", href: "GITHUB" },
      { label: "about.md", href: "about.html" },
      { label: "projects/", href: "projects.html" },
    ],
  },
];
