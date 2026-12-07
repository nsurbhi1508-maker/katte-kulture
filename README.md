# Katte Kulture: student concept website

A multi-page, responsive website concept for **Katte Kulture**, a café in Jayanagar, Bengaluru. Built as a college final project with plain HTML, CSS and vanilla JavaScript, so it runs on GitHub Pages with no build step. The only library is **Lenis 1.1.20** (smooth scroll), loaded from jsDelivr with a pinned version and an integrity hash. If it fails to load, the site still works.

> Student concept draft. This is **not** the official Katte Kulture website.

## Structure

| File | Purpose |
| --- | --- |
| `index.html` | Full-screen hero photo carousel with stacked quick links (DIHA-style opening), press strip, story, craft pillars, menu preview, mood picker, food rail, "Savour the moment", ambience row, sample testimonials, Instagram grid, newsletter, FAQ |
| `about.html` | Labelled blocks: Our Story, The Katte, Our Coffee, Our Kitchen, Favourites |
| `menu.html` | Featured photos plus a filterable, animated menu (Hot Drinks, Cold Drinks, Food, Sweet) |
| `gallery.html` | Asymmetric placeholder gallery with photo viewer |
| `events.html` | Concept event ideas (no real dates) |
| `404.html` | Friendly "page not found" page used by GitHub Pages |
| `credits.html` | Photo credits and licences for the stand-in photos |
| `contact.html` | Address, hours, Google Maps link, table-request message builder, FAQ |
| `css/style.css` | Palette variables, layout, dark mode, motion |
| `js/main.js` | All behaviour, with a numbered comment per section |
| `js/photos.js` | List of photos you have added (see below) |
| `images/` | Put real photos here |

## Stand-in photos (Wikimedia Commons)

The photos now on the site are freely licensed stand-ins from Wikimedia Commons (coffee, food, shade-coffee landscapes, garden terraces). **None of them show Katte Kulture.** Each is credited with its licence on `credits.html` and the footer says so on every page. Loaded photos get alt text beginning "Stand-in photo from Wikimedia Commons for:". Replace them with the café's own photos (same file names) before any public use, then remove the footer note and credits page.

## Adding real photos

Each placeholder shows the file name it expects, such as `images/hero-courtyard.jpg`.

1. Save the photo in `images/` with exactly that name.
2. Add the name to the list in `js/photos.js`.

The list exists so the browser never asks for photos you have not added yet (no 404 errors). Photos below the fold load lazily. Optional blur-up: save a tiny copy (about 24px wide) as `images/tiny/<same name>` and list it as `'tiny/<same name>'`. It shows blurred first, then the sharp photo fades in. Only use photos you own or have permission to use.

## Motion

Page fade/slide transitions, Lenis smooth scrolling, scroll reveals, hero slow zoom and line-by-line headline, hover lift and image zoom, animated menu filtering, katte-stone section dividers, header that hides on scroll down, and a sticky "Plan a visit" button on phones. Everything non-essential switches off under `prefers-reduced-motion` (autoplay, smooth scroll, reveals, transitions). Content stays visible if JavaScript fails.

## Content rules followed

- Only facts supplied in the brief are used. Every menu price reads "Price to be confirmed". Drink temperatures are marked to be confirmed.
- Testimonials are three clearly labelled **SAMPLE** quotes, not real reviews. Event cards are labelled **Concept** with no dates.
- The FAQ answers only confirmed facts. Parking, reservations and events say "Please call the cafe to confirm".
- "Order online" is a placeholder (link to be confirmed). The newsletter and table-request forms send nothing.
- No logo, only the "Katte Kulture" text wordmark.

## Things to confirm with the café before any public use

"Made fresh daily" and "Specialty Coffee" labels, the ambience caption, menu descriptions, and the Design Pataki press link.

## Run locally

Open `index.html` in a browser, or run `python3 -m http.server 8000` in this folder and visit http://localhost:8000.

## Deploy to GitHub Pages

1. Push this folder to a GitHub repository.
2. Settings → Pages → Deploy from branch → `main` / root.
3. Your site appears at `https://<username>.github.io/<repo>/`.

## Palette

Plantation green `#2F4A3A`, roasted coffee `#3A2A22`, katte stone `#CFC8BA`, marble white `#F3F1EC`, clay `#B8613B`. Fonts: Cormorant Garamond and Inter from Google Fonts, with Georgia and system fallbacks.

## Submission pack

`submission/summary-document.html` is the summary document for the assignment (business details, interview answers, goals, audience, features, design and tool decisions, wireframes, AI use, hosting). Open it in a browser, fill the yellow fields (name, roll number, owner permission, live link, GitHub link), then Print → Save as PDF and name it `RollNo_WD_FinalProject.pdf`. The GitHub link and the write-up must go in that same PDF.
