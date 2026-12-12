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
      "Electrical & Electronics Engineering at ADA University.",
      "I'm Abubakar Aliev, love to live life carelessly and eventually want to reach a point in life where I can lay all day in bed without working. Unfortunately pretty unrealistic.",
    ],
  },
  {
    kind: "list",
    title: "Background",
    tag: "about.md",
    items: [
      { label: "Where I'm from", detail: "I'm Chechen but was born here in Baku, Azerbaijan. Grew up here, yet haven't learnt the language well." },
      { label: "How I got into tech", detail: "Got into tech after watching Formula 1 and the engineering behind it." },
    ],
  },
  {
    kind: "list",
    title: "Education",
    tag: "about.md",
    items: [
      { label: "ADA University", detail: "Electrical & Electronics Engineering, undergraduate. Started this year, 1st year." },
      { label: "Favourite course", detail: "Public Speaking." },
      { label: "School No. 20", detail: "Finished school here." },
    ],
  },
  {
    kind: "list",
    title: "Skills",
    tag: "about.md",
    items: [
      { label: "Public speaking", detail: "A pretty good orator." },
      { label: "Drums", detail: "Amateur drums player." },
      { label: "Music", detail: "Metalcore enthusiast." },
    ],
  },
  {
    kind: "project",
    title: "Team Project 1",
    tag: "projects/01",
    image: "assets/img/projects/project-1.jpg",
    video: "https://youtu.be/XF2Tkgxbxrs",
    text: "[What was the task, what did you make, and what was the hardest part? 2–3 sentences.]",
    facts: [["team", "Team 20"], ["when", "[month year]"]],
    link: { label: "Watch on YouTube", href: "https://youtu.be/XF2Tkgxbxrs" },
  },
  {
    kind: "project",
    title: "Hour of Code",
    tag: "projects/02",
    image: "assets/img/projects/hour-of-code.jpg",
    video: "https://youtu.be/U7KrSY15t5w",
    text: "[Which Hour of Code activity you did, what you built, and one thing that surprised you.]",
    facts: [["team", "Team 20"], ["when", "[month year]"]],
    link: { label: "Watch on YouTube", href: "https://youtu.be/U7KrSY15t5w" },
  },
  {
    kind: "project",
    title: "Robotics",
    tag: "projects/03",
    image: "assets/img/projects/robotics.jpg",
    video: "https://youtu.be/Fp0fmm4t4a4",
    text: "[What the robot had to do, how your team built it, what broke, and how you fixed it.]",
    facts: [["team", "Team 20"], ["when", "[month year]"]],
    link: { label: "Watch on YouTube", href: "https://youtu.be/Fp0fmm4t4a4" },
  },
  {
    kind: "project",
    title: "This website",
    tag: "projects/04",
    image: "assets/img/projects/this-website.jpg",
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
