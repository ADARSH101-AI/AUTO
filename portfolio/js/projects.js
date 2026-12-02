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
     featured    – true for ONE video you want shown extra large at the top

   Order here = order on the website.
   ========================================================= */

const PROJECTS = [
  {
    title: "They Jailed Amit Shah in 2010… Then Everything Changed",
    category: "cinematic-documentary",
    year: "2026",
    description: "A 30-minute political thriller told as a cinematic documentary: arrest, exile and a comeback that changed Indian politics.",
    youtube: "https://www.youtube.com/watch?v=OjwnkGmLZr4",
    featured: true,
  },
  {
    title: "How Lord Ganesha Was Born",
    category: "ai-short-film",
    year: "2026",
    description: "An epic mythological AI short film: the birth of Ganesha, told with emotion and scale.",
    youtube: "https://www.youtube.com/watch?v=rvmlR_luGlE",
  },
  {
    title: "What Happened to Saudi Arabia’s $500 Billion City?",
    category: "3d-faceless",
    year: "2026",
    description: "A faceless 3D explainer on NEOM and The Line: mega-scale renders, maps and motion graphics.",
    youtube: "https://www.youtube.com/watch?v=p7f9R3jHg58",
  },
  {
    title: "How Marathas Took Revenge on Aurangzeb",
    category: "animated-documentary",
    year: "2026",
    description: "A full-length animated history documentary in 4K: battles, courts and the Maratha resistance.",
    youtube: "https://www.youtube.com/watch?v=H7cWEOYbQYE",
  },
  {
    title: "He Tried to Kill Yogi… Then Everything Changed!",
    category: "cinematic-documentary",
    year: "2026",
    description: "A true-crime political story rebuilt with cinematic AI visuals and tension-driven editing.",
    youtube: "https://www.youtube.com/watch?v=uUcwu7-nz9U",
  },
  {
    title: "How Chhatrapati Shivaji Killed Afzal Khan",
    category: "animated-documentary",
    year: "2025",
    description: "The legendary Pratapgad encounter as a full animated documentary, from the strategy to the strike.",
    youtube: "https://www.youtube.com/watch?v=8AY-r-L-7CY",
  },
  {
    title: "Salman Khan’s 41 Calls Destroyed Vivek Oberoi… Then This Happened!",
    category: "cinematic-documentary",
    year: "2026",
    description: "A Bollywood rivalry and comeback story with dramatic recreations and documentary pacing.",
    youtube: "https://www.youtube.com/watch?v=FZ2GScpWZeI",
  },
  {
    title: "What Really Happened on Flydubai Flight FZ1073?",
    category: "3d-faceless",
    year: "2026",
    description: "An aviation investigation in 3D: cockpit cutaways and a step-by-step reconstruction.",
    youtube: "https://www.youtube.com/watch?v=BsGp45C9otQ",
  },
  {
    title: "Kambli Blamed Sachin for His Failure… The Truth Was Different!",
    category: "cinematic-documentary",
    year: "2026",
    description: "A friendship, fame and downfall story from Indian cricket, told as a cinematic documentary.",
    youtube: "https://www.youtube.com/watch?v=tzjfdLjaEl8",
  },
  {
    title: "How Kashmir Killed Its Own Hindus",
    category: "animated-documentary",
    year: "2026",
    description: "A full documentary on the Kashmiri Hindu exodus with photoreal, emotionally grounded animation.",
    youtube: "https://www.youtube.com/watch?v=JAmtWTst6ec",
  },
  {
    title: "Mukesh Ambani’s 15-Year Revenge Against His Own Brother!",
    category: "cinematic-documentary",
    year: "2026",
    description: "India’s biggest business feud, dramatised as a high-stakes cinematic documentary.",
    youtube: "https://www.youtube.com/watch?v=NoN_U7h0olQ",
  },
  {
    title: "Secrets of Ganga: Short Animated Film",
    category: "ai-short-film",
    year: "2025",
    description: "A mythic short film on the descent of the Ganga, with Shiva, the heavens and a raging river.",
    youtube: "https://www.youtube.com/watch?v=plof-MX2e6k",
  },
  {
    title: "The Temple With ₹1 Lakh Crore That Couldn’t Pay Its Bills!",
    category: "cinematic-documentary",
    year: "2026",
    description: "The mystery of Padmanabhaswamy’s hidden vaults, told through cinematic recreation.",
    youtube: "https://www.youtube.com/watch?v=uodrxWf1Xk0",
  },
];

/* Labels shown on the cards — change the wording here if you like */
const CATEGORY_LABELS = {
  "animated-documentary": "Animated Documentary",
  "cinematic-documentary": "Cinematic Documentary",
  "3d-faceless": "3D Faceless Animation",
  "ai-short-film": "AI Short Film",
};

/* =========================================================
   THE TEAM — shown under the founder in the About area
   photo: put the picture in assets/team/ and write its path,
          e.g. "assets/team/alok.jpg". Leave "" to show initials.
   ========================================================= */
const TEAM = [
  { name: "Alok Singh",      role: "Editor · Sound Artist",  photo: "assets/team/alok.jpg" },
  { name: "Himanshu Mishra", role: "Brahma Studio",          photo: "assets/team/himanshu.jpg" },
  { name: "Vansh Rathore",   role: "Brahma Studio",          photo: "assets/team/vansh.jpg" },
  { name: "Abhay Yadav",     role: "Brahma Studio",          photo: "assets/team/abhay.jpg" },
];
/* Photos are cropped so every face sits at the same height and size
   (eyes at 40% of the frame, 800×1000). Send new photos to keep that match. */

/* =========================================================
   BOOK A CALL — your availability (India time, IST)
   ========================================================= */
const BOOKING = {
  daysAhead: 21,                       // how many days clients can book ahead
  closedDays: [0],                     // 0 = Sunday, 6 = Saturday … days you don't take calls
  slots: ["11:00", "12:00", "13:00", "15:00", "16:00", "17:00", "18:00", "19:00"], // 24-hour IST
  durationMinutes: 20,
  minNoticeHours: 2,                   // earliest a same-day call can be booked
  whatsapp: "919759268617",            // country code + number, no "+"
  email: "bbhardwaj1470@gmail.com",
};
