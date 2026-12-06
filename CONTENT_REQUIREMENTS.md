# Content needed to complete the portfolio

The site works with its current content. The items below will replace clearly marked gaps or confirm details already present in the previous site. Do not add client names, role dates, tools or project descriptions unless they are accurate.

| Item | Suggested filename / details | Recommended format or dimensions | Used for | Status |
|---|---|---|---|---|
| Professional portrait | `images/profile-portrait.jpg` (or update `profileImage` in `data/profile.json`) | JPG or WebP, portrait crop around 1200 × 1500 px | Homepage hero and profile | Optional replacement; the existing `images/subhash final.jpg` is already in use |
| Logo, if available | The old yellow `logo/subhash-logo.png` is still in the project; for a replacement, use `logo/brand-mark.svg` or `logo/brand-mark.png` | SVG preferred; or transparent PNG, at least 512 × 512 px | Header/footer identity or browser icon | Optional; the current design uses a text wordmark because the existing mark has a different colour and style |
| Project names and context | Match each entry by `id` in `data/projects.json`; provide title, category, short description, year and role when known | Plain text; include only verified facts | Selected work cards and video details | Needed to replace the current format-based working titles with actual project details |
| Project thumbnails | `images/projects/<project-id>.jpg` and a matching `thumbnail` value in `data/projects.json` | JPG/WebP; 1600 × 900 px for 16:9, 900 × 1600 px for 9:16, or 1200 × 1200 px for 1:1 | Selected work cards | Optional; YouTube/Drive posters are requested automatically when available |
| Filmmaking projects | For each real short film, independent project, experiment, screenplay or creative development project, add verified title, type, synopsis, role, production status and release year to `data/filmmaking.json` | JSON; only `id`, `title` and `projectType` are needed to display a card | Dedicated Filmmaking section, separate from commercial editing work | Optional; the section stays empty until real projects are supplied. Planned or in-development work must be labeled accurately, and credits must be confirmed |
| Filmmaking posters or stills | `images/filmmaking/<project-id>.jpg`; set `poster` in `data/filmmaking.json` | JPG/WebP; 1600 × 1000 px landscape recommended, or use the original poster ratio | Filmmaking project cards | Optional; a designed placeholder appears when no poster is provided |
| Filmmaking video links and credits | Public video link and any confirmed collaborator credits for each relevant project | HTTPS URL; credits as names and roles | Project playback and credit details | Optional; projects without video links still display, and credits are never inferred |
| Original project video links | Public YouTube, Vimeo, Google Drive preview, or direct MP4/WebM links; match each to a project `id` | HTTPS URL; allow embeds for embedded playback | Selected work modal | Existing 10 links are already in `data/projects.json`; confirm they are the intended public links |
| Main showreel | Main reel link, title, short description, poster image, category and aspect ratio | Public HTTPS video; 16:9 preferred; poster around 1600 × 900 px | Prominent showreel section | Needed to replace the clearly marked showreel prompt |
| Additional showreels | Link, title, category and description for each reel | Public HTTPS video; use the actual aspect ratio | Category-specific reels | Optional; add entries to `data/showreels.json` |
| Podcast/show names and episode details | For each `sample-10` through `sample-19`: podcast name, episode title, category, description, episode number/date if known | Plain text; dates as `YYYY-MM-DD` | Separate podcast gallery | Existing video links are in `data/podcasts.json`; this metadata is missing |
| Podcast cover artwork | `images/podcast/<episode-id>.jpg`; set `coverImage` or `thumbnail` | JPG/PNG/WebP, square 1400 × 1400 px preferred | Podcast episode cards | Optional; video thumbnails are used when available |
| Podcast audio/Spotify links | `audioUrl` and/or `spotifyUrl` on the matching episode | Public HTTPS URL | Episode listening links | Optional |
| Professional experience | For each role: exact organisation, job title, start/end dates, factual summary, responsibilities and related project IDs | Plain text; dates such as `2023-01`; add to `data/experience.json` | About section timeline | Needed only if you want named roles and dates displayed; the site currently states the supplied 3–4 years of editing experience without inventing employers or dates |
| Professional biography | Any corrections or additions to the supplied title, experience summary, approach, location and education | Plain text | Homepage and About section | Current content uses the brief; corrections are optional |
| Contact email | Confirm the correct current address | Plain text email address | Contact section and reply path for the existing contact form | Please verify: the homepage listed `subahsh28736@gmail.com`, while an unrelated old page listed `subhash.com.np@gmail.com`; the homepage address is currently displayed |
| LinkedIn and other social URLs | Exact public profile URLs; confirm existing Instagram, Facebook and X links if they should remain | HTTPS URLs | Contact section | Instagram, Facebook and X are carried over from the old homepage; LinkedIn was omitted because the old pages contain conflicting profile URLs |
| CV | Current version to replace `images/my-cv.pdf` if needed | PDF, accessible text preferred | View CV link | Optional; the existing PDF is linked |
| Software and technical tools | Exact products/features you use and are comfortable listing | Plain text; no rating or percentage needed | Skills section | Optional; no unverified software names are currently shown |

### Current media IDs

- Editing projects: `sample-0` through `sample-9`.
- Podcast video links: `sample-10` through `sample-19`.

Edit the entry with the matching ID instead of adding a duplicate. Full field examples and local preview instructions are in [README.md](README.md).
