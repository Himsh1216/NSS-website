# NSS IIT Bhubaneswar Website

The website of the National Service Scheme unit at IIT Bhubaneswar: https://nss.iitbbs.ac.in

It is a static React site built with Vite and served from Vercel's CDN. There is no backend server: blog posts are a JSON file in this repo, forms are Google Forms, and new event reports arrive through a Google Apps Script (see `automation/`).

## Run it locally

Needs Node.js 22.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in build/
npm run preview   # serve the production build
```

## Project structure

```
NSS-website/
├── index.html                 # Head metadata: favicons, Open Graph tags, JSON-LD
├── public/                    # Static files, served as-is
│   ├── events/<year>/         # Photos added by the Google Form automation
│   ├── past_events_photos/    # Photos of older blog posts (2025-26/ holds the Oct 2025 - Sep 2026 posts)
│   ├── Team_photos/           # Current team photos; archive/<year>/ keeps past rosters (+ roster.json)
│   ├── Hero_section_home_photos/, Initiatives_photos/, events_photos/, icons/
│   └── favicon.ico, og-image.png, manifest.json, robots.txt
├── src/
│   ├── siteConfig.js          # Contact email, phone, social links, volunteer form link
│   ├── data/blogPosts.json    # Every blog post, newest first (edited by hand or by the automation)
│   ├── data/blog.js           # Loads and sorts the posts
│   ├── data/team.js           # People shown on the Team page
│   ├── components/            # Navbar, Footer
│   ├── pages/                 # HomePage, About, BlogPage, TeamPage (non-home pages load on demand)
│   ├── App.jsx                # Routes
│   └── main.jsx
├── automation/                # Google Form -> blog + Facebook/Instagram/X publisher, and its setup guide
├── vercel.json                # Build settings, SPA rewrites, cache headers
└── vite.config.js
```

## Common edits

- **Add or fix a blog post**: use the event Google Form (`automation/README.md`), or edit `src/data/blogPosts.json` directly. Each post needs a unique `id` and an `isoDate` (`YYYY-MM-DD`), which sorts the list and fills the year filter. `/blog?post=<id>` opens a post directly.
- **Contacts, social links, volunteer form**: `src/siteConfig.js`.
- **Team**: edit `src/data/team.js`, and put photos at the `image` paths in `public/Team_photos/`. A missing photo shows a placeholder. When a new team takes over, move old photos to `public/Team_photos/archive/<academic-year>/` with a `roster.json` (see `archive/2024-25/`).
- **Images**: use WebP or JPEG, at most 1600 px wide. Photos straight from a phone or as PNG are 5-20 times larger and slow the site down.

## Deployment

Every push to `main` deploys to production on Vercel. Pull requests get a preview link. `vercel.json` sets the build (`npm run build`, output in `build/`), rewrites every path to `index.html` for client-side routing, and lets browsers cache hashed assets for a year.

## Search and link previews

The favicon set, `og-image.png`, `manifest.json` and the JSON-LD block in `index.html` were generated from `public/Navbar_photos/National-Service-Scheme-L.png`. The Open Graph and JSON-LD URLs are absolute (https://nss.iitbbs.ac.in), so update them if the domain changes.

## Contact

coordinator.nss@iitbbs.ac.in
