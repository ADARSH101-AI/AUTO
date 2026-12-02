# Brahma Studio — Portfolio Website

A dark, cinematic one-page portfolio for **Brahma Studio** (founded by Adarsh Bhardwaj).
Plain HTML, CSS and JavaScript: no build step, no frameworks.

```
portfolio/
├── index.html        ← all page text (hero, services, team, contact…)
├── css/style.css     ← design (colours are at the top, in :root)
├── js/projects.js    ← YOUR VIDEOS — edit this to update the Work section
├── js/main.js        ← behaviour (video player, filters, menu, form)
└── assets/           ← favicon, and team photos if you add them
```

## Add your YouTube videos

Open `js/projects.js` and fill in one block per video:

```js
{
  title: "The Lost City of Dwarka",
  category: "animated-documentary",   // animated-documentary | cinematic-documentary | 3d-faceless | ai-short-film
  year: "2025",
  description: "A 12-minute animated documentary on the legend and archaeology of Dwarka.",
  youtube: "https://www.youtube.com/watch?v=XXXXXXXXXXX",
  featured: true,                     // optional, use on ONE video to show it large
},
```

- The thumbnail is taken from YouTube automatically.
- Clicking a card plays the video in a pop-up player on your site.
- YouTube Shorts links (`/shorts/…`) open in a vertical player.
- Delete any placeholder blocks you don't need. A filter button hides itself when no video uses its category.

> The video must allow embedding. This is on by default. If a client's channel has turned it off, the player shows "Video unavailable".

## Add the founder photo

1. Put a portrait photo in `assets/` as `assets/adarsh.jpg`. A 4:5 vertical crop works best.
2. In `index.html`, in the About section, find `<span class="member__initials">AB</span>` and replace it with
   `<img src="assets/adarsh.jpg" alt="Adarsh Bhardwaj, founder of Brahma Studio" />`.

## Preview locally

Double-click `index.html`, or run a tiny server from this folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Publish online (free)

- **Netlify Drop** (easiest): go to https://app.netlify.com/drop and drag the `portfolio` folder in. You get a link right away, and you can attach a custom domain later.
- **GitHub Pages**: put the contents of this folder in its own repository (for example `brahma-studio`), then go to *Settings → Pages → Deploy from branch → main / root*.

## Contact form

The form needs no server. It opens the visitor's email app with the message pre-filled and addressed to `bbhardwaj1470@gmail.com`.
To receive messages straight into your inbox instead, create a free form at https://formspree.io and we can switch the form to it.
