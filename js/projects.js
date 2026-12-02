/* =========================================================
   YOUR PORTFOLIO — edit this file to add / change videos
   =========================================================

   For each video, fill in:
     title       – the video's title
     category    – one of:
                     "animated-documentary"
                     "cinematic-documentary"
                     "3d-faceless"
                     "ai-short-film"
     year        – e.g. "2025"
     description – one short line about the video
     youtube     – paste the full YouTube link, for example:
                     "https://www.youtube.com/watch?v=XXXXXXXXXXX"
                     "https://youtu.be/XXXXXXXXXXX"
                     "https://www.youtube.com/shorts/XXXXXXXXXXX"
                   (the thumbnail is picked up automatically)
     featured    – true for ONE video you want shown large at the top

   Order here = order on the website.
   Leave youtube as "" and the card shows a "Coming soon" poster.
   ========================================================= */

const PROJECTS = [
  {
    title: "Animated Documentary — Title Here",
    category: "animated-documentary",
    year: "2025",
    description: "One line about this film — topic, style or what makes it special.",
    youtube: "",
    featured: true,
  },
  {
    title: "Cinematic Documentary — Title Here",
    category: "cinematic-documentary",
    year: "2025",
    description: "Photoreal AI recreation of a historical era or event.",
    youtube: "",
  },
  {
    title: "3D Faceless Animation — Title Here",
    category: "3d-faceless",
    year: "2025",
    description: "Episode from a faceless YouTube series with consistent 3D characters.",
    youtube: "",
  },
  {
    title: "AI Short Film — Title Here",
    category: "ai-short-film",
    year: "2025",
    description: "An original narrative short, written, directed and scored by the studio.",
    youtube: "",
  },
  {
    title: "Animated Documentary — Title Here",
    category: "animated-documentary",
    year: "2024",
    description: "One line about this film.",
    youtube: "",
  },
  {
    title: "Cinematic Documentary — Title Here",
    category: "cinematic-documentary",
    year: "2024",
    description: "One line about this film.",
    youtube: "",
  },
  {
    title: "3D Faceless Animation — Title Here",
    category: "3d-faceless",
    year: "2024",
    description: "One line about this film.",
    youtube: "",
  },
  {
    title: "AI Short Film — Title Here",
    category: "ai-short-film",
    year: "2024",
    description: "One line about this film.",
    youtube: "",
  },
];

/* Labels shown on the cards — change the wording here if you like */
const CATEGORY_LABELS = {
  "animated-documentary": "Animated Documentary",
  "cinematic-documentary": "Cinematic Documentary",
  "3d-faceless": "3D Faceless Animation",
  "ai-short-film": "AI Short Film",
};
