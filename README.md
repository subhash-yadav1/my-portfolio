# Subhash Yadav — Portfolio

A lightweight, responsive portfolio that brings together Subhash Yadav's professional identity as a video editor and post-production specialist with his creative identity as a filmmaker and visual storyteller. The site is plain HTML, CSS and JavaScript; portfolio content lives in JSON files under `data/`. No package manager, build step, database or third-party JavaScript library is required.

## Project structure

```text
index.html                 Homepage, page structure and SEO metadata
style.css                  Design system, layouts and responsive styles
app.js                     JSON loading, validation, galleries and video dialog
data/
  site.json                Site title, description, canonical URL and theme colour
  profile.json             Professional identity, bio, education, contact and CV
  projects.json            Selected editing work
  filmmaking.json         Independent film and creative development projects
  showreels.json           Main and category-specific reels
  podcasts.json            Podcast episodes, kept separate from editing projects
  experience.json          Verified roles and timeline details
  skills.json              Skill groups; groups with no skills are hidden
  social-links.json        Public social profile links
images/                    Portrait and CV currently used by the portfolio
logo/                      Existing favicon and logo assets
robots.txt                 Search crawler rules
sitemap.xml                Canonical homepage URL
CNAME                      Existing custom-domain configuration
CONTENT_REQUIREMENTS.md    Assets and details requested to complete the portfolio
```

## Preview locally

The browser needs a local web server to fetch JSON. From the project root, run:

```powershell
python -m http.server 8000
```

Then open `http://127.0.0.1:8000/`. Stop the server with `Ctrl+C`.

## Add a video project

Add an object to `data/projects.json`. Use a unique `id`; supported aspect ratios are `16:9`, `9:16` and `1:1`.

```json
{
  "id": "documentary-cut-01",
  "title": "Project title",
  "category": "Documentary",
  "description": "A short, factual description of the edit.",
  "thumbnail": "/images/projects/documentary-cut-01.jpg",
  "videoUrl": "https://www.youtube.com/watch?v=VIDEO_ID",
  "platform": "YouTube",
  "aspectRatio": "16:9",
  "featured": true,
  "year": "2025",
  "role": "Editor",
  "tags": ["documentary", "editing"]
}
```

`id`, `title` and `videoUrl` are required. The other fields are optional. Featured projects appear first; remaining projects keep their JSON order. Supported playback links include YouTube, Vimeo, Google Drive preview links and direct MP4/WebM/Ogg videos. Unsupported but valid HTTPS links open on their original site. YouTube and Google Drive thumbnails are requested from their source when `thumbnail` is empty; provide a custom thumbnail to use your own image. Use a public video link that allows embedding.

The gallery adapts to the number of valid entries. Invalid objects, duplicate IDs and unsafe video URLs are skipped, and missing optional fields are omitted.

## Add a showreel

Add an object to `data/showreels.json`. The first featured reel is prioritised; if the file is empty, the main-reel area clearly asks for a link.

```json
{
  "id": "main-reel",
  "title": "Showreel",
  "description": "A short description of this reel.",
  "thumbnail": "/images/showreel-cover.jpg",
  "videoUrl": "https://vimeo.com/VIDEO_ID",
  "platform": "Vimeo",
  "featured": true,
  "category": "Main",
  "aspectRatio": "16:9"
}
```

`id` and `videoUrl` are required. Additional reels can use any category. Supported links and optional fields work the same way as project entries.

## Add a filmmaking project

Add an object to `data/filmmaking.json`. Filmmaking entries appear in their own section, separate from commercial and other editing assignments. This file starts empty so the site does not imply that any films or credits exist before you add them.

```json
[
  {
    "id": "your-project-id",
    "title": "Your verified project title",
    "projectType": "Short film, film experiment, screenplay, or another type",
    "synopsis": "A short, factual synopsis.",
    "role": "Your confirmed role",
    "poster": "/images/filmmaking/your-project-poster.jpg",
    "posterAlt": "Describe the poster or still image",
    "videoUrl": "https://www.youtube.com/watch?v=VIDEO_ID",
    "releaseYear": "2026",
    "productionStatus": "In development",
    "credits": [],
    "featured": false
  }
]
```

Only `id`, `title` and `projectType` are needed to render an entry. The synopsis, role, poster, video link, release year, production status and credits are optional. This lets you list a screenplay or a project in development before it has a video. Use the status that accurately describes the project; do not label a planned or in-development project as completed. Add credits only when confirmed. Posters and thumbnails can be site-relative paths or public HTTPS image URLs. Video links support the same YouTube, Vimeo, Google Drive and direct video formats as editing projects.

The project card uses a designed placeholder when no poster is available. If the video link is empty, the card remains informational and has no playback control. Projects are sorted by `featured` first and otherwise keep their JSON order. Invalid entries and duplicate IDs are skipped.

## Add a podcast episode

Add an object to `data/podcasts.json`. Podcast videos appear in their own section and are not mixed into selected projects.

```json
{
  "id": "podcast-episode-01",
  "episodeTitle": "Episode title",
  "podcastName": "Podcast name",
  "description": "A short episode summary.",
  "coverImage": "/images/podcast/episode-01.jpg",
  "thumbnail": "/images/podcast/episode-01-video.jpg",
  "videoUrl": "https://www.youtube.com/watch?v=VIDEO_ID",
  "audioUrl": "https://example.com/episode-audio",
  "spotifyUrl": "https://open.spotify.com/episode/EPISODE_ID",
  "episodeNumber": 1,
  "publicationDate": "2025-06-01",
  "category": "Interview"
}
```

Only `id` and `videoUrl` are required. Episode titles, show names, dates, artwork, audio and Spotify links can be added when available. With an empty episode title, the page labels the card “Episode title pending” rather than making up a title.

## Add verified experience and skills

Add timeline objects to `data/experience.json`:

```json
{
  "organization": "Organisation name",
  "title": "Job title",
  "startDate": "2023-01",
  "endDate": "2025-06",
  "current": false,
  "description": "A factual summary of the work.",
  "responsibilities": ["Verified responsibility"],
  "projects": ["Related project ID"]
}
```

The timeline uses the title as its required field; dates and descriptions are optional. Edit the arrays in `data/skills.json` to update skill groups. Empty groups are hidden. Add tools or technical skills only when they accurately describe your experience.

## Replace the profile photo or update professional information

Place a portrait in `images/`, then change `profileImage` in `data/profile.json` to its site-relative path (for example, `/images/profile-portrait.jpg`). The current site uses `/images/subhash%20final.jpg`. Change `cvLink` to a replacement PDF when needed.

Update the name, title, intro, about text, experience summary, location, contact email and education entries in `data/profile.json`. Update public profiles in `data/social-links.json`. Site description, title, canonical URL, theme colour and the existing Google Apps Script contact-form endpoint are in `data/site.json`. The form appears only when a valid endpoint is configured. If that deployment is retired, remove or replace its endpoint; visitors can still email directly. Google’s cross-origin form response cannot confirm delivery in the browser, so the form reports that the message is on its way and provides the direct-email fallback.

## Deploy

This is a root-based static site. Publish the repository root to the existing static host; no build or install command is needed. Keep `CNAME` and the Google verification file at the repository root. When deploying through GitHub Pages, publish the root of the selected branch. Check the deployed page and JSON URLs after upload, and confirm video links are public and allow embedding.

## Content status

The existing editing links and podcast video links have been kept, but the original page did not provide their real project/episode titles or context. These are labeled by format or as pending until details are supplied. The main showreel, role timeline and technical software are not fabricated. See [CONTENT_REQUIREMENTS.md](CONTENT_REQUIREMENTS.md) for the specific details and assets that would complete them.
