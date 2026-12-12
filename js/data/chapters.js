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
    tag: "Intro",
    photo: "assets/img/me.jpg",
    lines: [
      "Electrical & Electronics Engineering at ADA University.",
      "I'm Abubakar Aliev, love to live life carelessly and eventually want to reach a point in life where I can lay all day in bed without working. Unfortunately pretty unrealistic.",
    ],
  },
  {
    kind: "list",
    title: "Background",
    tag: "About",
    items: [
      { label: "Where I'm from", detail: "I'm Chechen but was born here in Baku, Azerbaijan. Grew up here, yet haven't learnt the language well." },
      { label: "How I got into tech", detail: "Got into tech after watching Formula 1 and the engineering behind it." },
    ],
  },
  {
    kind: "list",
    title: "Education",
    tag: "About",
    items: [
      { label: "ADA University", detail: "Electrical & Electronics Engineering, undergraduate. Started this year, 1st year." },
      { label: "Favourite course", detail: "Public Speaking." },
      { label: "School No. 20", detail: "Finished school here." },
    ],
  },
  {
    kind: "list",
    title: "Skills",
    tag: "About",
    items: [
      { label: "Public speaking", detail: "A pretty good orator." },
      { label: "Drums", detail: "Amateur drums player." },
      { label: "Music", detail: "Metalcore enthusiast." },
    ],
  },
  {
    kind: "project",
    title: "Logic Gates",
    tag: "Project 1",
    image: "assets/img/projects/project-1.jpg",
    video: "https://youtu.be/XF2Tkgxbxrs",
    text: "We worked on logic gates: NOT, AND and OR.",
    facts: [["team", "Team 20"], ["when", "October 2026"]],
    link: { label: "Watch on YouTube", href: "https://youtu.be/XF2Tkgxbxrs" },
  },
  {
    kind: "project",
    title: "Hour of AI",
    tag: "Project 2",
    image: "assets/img/projects/hour-of-ai.jpg",
    video: "https://youtu.be/U7KrSY15t5w",
    text: "For Hour of AI we visited School No. 60 and taught 7th graders the principles behind algorithms and programming.",
    facts: [["team", "Team 20"], ["when", "November 2026"]],
    link: { label: "Watch on YouTube", href: "https://youtu.be/U7KrSY15t5w" },
  },
  {
    kind: "project",
    title: "Robotics",
    tag: "Project 3",
    image: "assets/img/projects/robotics.jpg",
    video: "https://youtu.be/Fp0fmm4t4a4",
    text: "We had to code a program that makes our LEGO EV3 robot move along a taped path.",
    facts: [["team", "Team 20"], ["when", "November 2026"]],
    link: { label: "Watch on YouTube", href: "https://youtu.be/Fp0fmm4t4a4" },
  },
  {
    kind: "project",
    title: "This website",
    tag: "Project 4",
    image: "assets/img/projects/this-website.jpg",
    text: "[Why the gothic look, what you'd add next.]",
    facts: [["when", "December 2026"], ["built with", "HTML, CSS, JavaScript"]],
    link: { label: "Source on GitHub", href: "REPO" },
  },
  {
    kind: "links",
    title: "Find me",
    tag: "Links",
    text: "That's the whole string. Play it for real in GuitarMaster, or find me here:",
    links: [
      { label: "▶ GuitarMaster", href: "guitar.html", coral: true },
      { label: "GitHub", href: "GITHUB" },
      { label: "About", href: "about.html" },
      { label: "Projects", href: "projects.html" },
    ],
  },
];
