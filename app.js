"use strict";

const DATA_FILES = {
  site: "/data/site.json",
  profile: "/data/profile.json",
  projects: "/data/projects.json",
  filmmaking: "/data/filmmaking.json",
  showreels: "/data/showreels.json",
  podcasts: "/data/podcasts.json",
  experience: "/data/experience.json",
  skills: "/data/skills.json",
  socials: "/data/social-links.json"
};

const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const text = (value) => typeof value === "string" ? value.trim() : "";
const validWebUrl = (value) => {
  const candidate = text(value);
  if (!candidate) return "";
  try {
    const url = new URL(candidate, window.location.href);
    return (url.protocol === "https:" || url.protocol === "http:") ? url.href : "";
  } catch {
    return "";
  }
};

async function readJson(path) {
  const response = await fetch(path, { headers: { Accept: "application/json" }, cache: "no-cache" });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.json();
}

function recordList(value, name, requiredFields = ["id", "videoUrl"], requireVideoUrl = true) {
  if (!Array.isArray(value)) {
    console.warn(`${name} must contain a JSON array. This section was skipped.`);
    return [];
  }

  const seen = new Set();
  return value.filter((entry) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) return false;
    const id = text(entry.id);
    if (!id || !/^[\w-]+$/.test(id) || seen.has(id)) return false;
    for (const field of requiredFields) {
      if (!text(entry[field])) return false;
    }
    if (requireVideoUrl && !validWebUrl(entry.videoUrl)) return false;
    seen.add(id);
    return true;
  });
}

function ratioClass(value) {
  return ["9:16", "1:1", "16:9"].includes(value) ? value : "16:9";
}

function videoDetails(rawUrl) {
  const safeUrl = validWebUrl(rawUrl);
  if (!safeUrl) return { kind: "link", source: "" };

  let url;
  try { url = new URL(safeUrl); } catch { return { kind: "link", source: safeUrl }; }
  const host = url.hostname.toLowerCase().replace(/^www\./, "");

  if (host === "youtu.be" || host === "youtube.com" || host === "youtube-nocookie.com") {
    const segments = url.pathname.split("/").filter(Boolean);
    const id = host === "youtu.be"
      ? segments[0]
      : (segments[0] === "watch" ? url.searchParams.get("v") : segments[1]);
    if (id && /^[\w-]{6,}$/.test(id)) {
      return {
        kind: "iframe",
        source: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0`,
        external: `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`,
        thumbnail: `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`,
        platform: "YouTube"
      };
    }
  }

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = url.pathname.split("/").filter(Boolean).at(-1);
    if (id && /^\d+$/.test(id)) {
      return {
        kind: "iframe",
        source: `https://player.vimeo.com/video/${id}`,
        external: `https://vimeo.com/${id}`,
        thumbnail: "",
        platform: "Vimeo"
      };
    }
  }

  if (host === "drive.google.com") {
    const id = url.pathname.match(/\/file\/d\/([^/]+)/)?.[1] || url.searchParams.get("id");
    if (id) {
      return {
        kind: "iframe",
        source: `https://drive.google.com/file/d/${encodeURIComponent(id)}/preview`,
        external: `https://drive.google.com/file/d/${encodeURIComponent(id)}/view`,
        thumbnail: `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1200`,
        platform: "Google Drive"
      };
    }
  }

  if (/\.(mp4|webm|ogg)(?:$|[?#])/i.test(url.pathname + url.search + url.hash)) {
    return { kind: "video", source: safeUrl, external: safeUrl, thumbnail: "", platform: "Video" };
  }

  return { kind: "link", source: safeUrl, external: safeUrl, thumbnail: "", platform: "Video" };
}

function makeElement(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function setOptionalText(selector, value) {
  const node = one(selector);
  if (!node) return;
  const content = text(value);
  if (content) node.textContent = content;
  else node.hidden = true;
}

function thumbnailSource(entry) {
  const supplied = validWebUrl(entry.thumbnail || entry.coverImage || "");
  if (supplied) return supplied;
  const detail = videoDetails(entry.videoUrl);
  return detail.thumbnail || "";
}

function addPoster(frame, entry, index, kind = "project") {
  const fallback = makeElement("div", "media-placeholder");
  fallback.hidden = true;
  fallback.setAttribute("aria-hidden", "true");
  fallback.append(makeElement("span", "media-placeholder__number", String(index + 1).padStart(2, "0")));
  const posterLabel = kind === "podcast"
    ? text(entry.podcastName || entry.episodeTitle) || "Podcast episode · title pending"
    : text(entry.category || entry.title) || (kind === "showreel" ? "Showreel" : "Video edit");
  fallback.append(makeElement("span", "media-placeholder__label", posterLabel));
  frame.append(fallback);

  const source = thumbnailSource(entry);
  if (!source) {
    fallback.hidden = false;
    return;
  }

  const image = makeElement("img");
  image.src = source;
  image.alt = text(entry.thumbnailAlt) || `${text(entry.title || entry.episodeTitle) || "Video"} thumbnail`;
  image.loading = index < 3 ? "eager" : "lazy";
  image.decoding = "async";
  image.referrerPolicy = "no-referrer";
  image.addEventListener("error", () => {
    image.classList.add("is-failed");
    fallback.hidden = false;
  }, { once: true });
  frame.append(image);
}

const projectTitles = new Map();

function addVideoCard(entry, kind, index) {
  const playUrl = text(entry.videoUrl) || (kind === "podcast" ? text(entry.audioUrl) || text(entry.spotifyUrl) : "");
  const details = videoDetails(playUrl);
  if (!details.source) return null;

  const title = text(entry.title || entry.episodeTitle) || "Episode title pending";
  const card = makeElement("article", `media-card ${kind === "podcast" ? "podcast-card" : ""}`.trim());
  const ratio = ratioClass(entry.aspectRatio);
  const frame = makeElement("div", `media-frame ${ratio === "9:16" ? "media-frame--portrait" : ""}`.trim());
  frame.dataset.ratio = ratio;
  addPoster(frame, entry, index, kind);

  const play = makeElement("span", "media-play");
  play.setAttribute("aria-hidden", "true");
  play.textContent = details.kind === "link" ? "↗" : "▶";

  let trigger;
  if (details.kind === "link") {
    trigger = makeElement("a", "media-trigger");
    trigger.href = details.external;
    trigger.target = "_blank";
    trigger.rel = "noopener noreferrer";
    trigger.setAttribute("aria-label", `Open ${title} on ${details.platform}`);
  } else {
    trigger = makeElement("button", "media-trigger");
    trigger.type = "button";
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-label", `Play ${title}`);
    trigger.addEventListener("click", () => openVideo(entry, kind, title));
  }
  if (kind === "project") card.id = `project-${entry.id}`;
  trigger.append(frame, play);

  if (kind === "podcast") {
    card.append(trigger);
    const episodeTitle = text(entry.episodeTitle);
    card.append(makeElement("h3", "podcast-card__title", episodeTitle || "Episode title pending"));
    const showName = text(entry.podcastName);
    const episodeNumber = Number.isFinite(entry.episodeNumber) && entry.episodeNumber > 0 ? ` · Episode ${entry.episodeNumber}` : "";
    const category = text(entry.category);
    const detailsText = [showName, category, episodeNumber.replace(/^ · /, "")].filter(Boolean).join(" · ");
    if (detailsText) card.append(makeElement("p", "podcast-card__pending", detailsText));
    else card.append(makeElement("p", "podcast-card__pending", "Episode details to be supplied"));
    if (text(entry.description)) card.append(makeElement("p", "media-card__description", text(entry.description)));
    const links = makeElement("div", "podcast-card__links");
    const spotify = validWebUrl(entry.spotifyUrl || "");
    const audio = validWebUrl(entry.audioUrl || "");
    if (spotify) addExternalLink(links, spotify, "Listen on Spotify");
    if (audio) addExternalLink(links, audio, "Listen to audio");
    if (links.childElementCount) card.append(links);
  } else {
    const meta = makeElement("div", "media-card__meta");
    const category = text(entry.category);
    if (category) meta.append(makeElement("span", "media-card__category", category));
    const format = ratio === "9:16" ? "Vertical · 9:16" : ratio === "1:1" ? "Square · 1:1" : "Widescreen · 16:9";
    meta.append(makeElement("span", "media-card__ratio", format));
    card.append(trigger, meta, makeElement("h3", "media-card__title", title));
    const description = text(entry.description);
    if (description) card.append(makeElement("p", "media-card__description", description));
  }

  if (kind === "project") projectTitles.set(entry.id, title);
  return card;
}

function addExternalLink(container, href, label) {
  const link = makeElement("a", "", label);
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  container.append(link);
}

function renderMedia(records, containerSelector, kind, emptySelector, requiredFields) {
  const container = one(containerSelector);
  const empty = one(emptySelector);
  if (!container || !empty) return [];
  let entries = recordList(records, kind, kind === "podcast" ? ["id"] : requiredFields, kind !== "podcast");
  if (kind === "podcast") {
    entries = entries.filter((entry) => [entry.videoUrl, entry.audioUrl, entry.spotifyUrl].some((url) => validWebUrl(url || "")));
  }

  const prioritized = [...entries].sort((left, right) => Number(Boolean(right.featured)) - Number(Boolean(left.featured)));
  prioritized.forEach((entry, index) => {
    const card = addVideoCard(entry, kind, index);
    if (card) container.append(card);
  });
  empty.hidden = container.childElementCount > 0;
  return entries;
}

function renderShowreels(records) {
  const container = one("#showreel-grid");
  const placeholder = one("#showreel-empty");
  const entries = recordList(records, "showreels");
  const prioritized = [...entries].sort((left, right) => Number(Boolean(right.featured)) - Number(Boolean(left.featured)));

  prioritized.forEach((entry, index) => {
    const details = videoDetails(entry.videoUrl);
    if (!details.source) return;
    const card = makeElement("article", "reel-card");
    const title = text(entry.title) || "Showreel title pending";
    const trigger = makeElement(details.kind === "link" ? "a" : "button", "media-trigger");
    const frame = makeElement("div", "media-frame");
    addPoster(frame, entry, index, "showreel");
    const play = makeElement("span", "media-play");
    play.setAttribute("aria-hidden", "true");
    play.textContent = "▶";
    trigger.append(frame, play);
    if (details.kind === "link") {
      trigger.href = details.external;
      trigger.target = "_blank";
      trigger.rel = "noopener noreferrer";
      trigger.setAttribute("aria-label", `Open ${title} on ${details.platform}`);
    } else {
      trigger.type = "button";
      trigger.setAttribute("aria-haspopup", "dialog");
      trigger.setAttribute("aria-label", `Play ${title}`);
      trigger.addEventListener("click", () => openVideo(entry, "showreel", title));
    }
    card.append(trigger, makeElement("h3", "reel-card__title", title));
    const description = text(entry.description);
    if (description) card.append(makeElement("p", "reel-card__description", description));
    container.append(card);
  });

  placeholder.hidden = container.childElementCount > 0;
}

function creditText(value) {
  if (Array.isArray(value)) return value.map(text).filter(Boolean).join(", ");
  return text(value);
}

function renderFilmmaking(records) {
  const container = one("#filmmaking-grid");
  const empty = one("#filmmaking-empty");
  if (!container || !empty) return;
  if (!Array.isArray(records)) {
    console.warn("filmmaking must contain a JSON array. This section was skipped.");
    return;
  }

  const seen = new Set();
  const entries = records.filter((entry) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) return false;
    const id = text(entry.id);
    const title = text(entry.title);
    const projectType = text(entry.projectType || entry.type);
    if (!id || !/^[\w-]+$/.test(id) || seen.has(id) || !title || !projectType) return false;
    seen.add(id);
    return true;
  });

  [...entries]
    .sort((left, right) => Number(Boolean(right.featured)) - Number(Boolean(left.featured)))
    .forEach((entry, index) => {
      const title = text(entry.title);
      const card = makeElement("article", "film-card");
      const figure = makeElement("figure", "film-card__figure");
      const poster = validWebUrl(entry.poster || entry.thumbnail || "");
      const fallback = makeElement("div", "film-card__poster-placeholder");
      fallback.setAttribute("aria-hidden", "true");
      fallback.append(
        makeElement("span", "film-card__index", String(index + 1).padStart(2, "0")),
        makeElement("span", "film-card__poster-title", title),
        makeElement("span", "film-card__poster-note", "Poster / still pending")
      );

      if (poster) {
        const image = makeElement("img");
        image.src = poster;
        image.alt = text(entry.posterAlt) || `Poster or still for ${title}`;
        image.loading = "lazy";
        image.decoding = "async";
        image.addEventListener("error", () => {
          image.remove();
          fallback.hidden = false;
        }, { once: true });
        figure.append(image);
        fallback.hidden = true;
      }
      figure.append(fallback);

      const videoUrl = validWebUrl(entry.videoUrl || "");
      if (videoUrl) {
        const details = videoDetails(videoUrl);
        if (details.kind === "link") {
          const link = makeElement("a", "film-card__watch", "Open project ↗");
          link.href = details.external;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.setAttribute("aria-label", `Open ${title} project in a new tab`);
          figure.append(link);
        } else {
          const button = makeElement("button", "film-card__watch", "Watch project ↗");
          button.type = "button";
          button.setAttribute("aria-haspopup", "dialog");
          button.setAttribute("aria-label", `Watch ${title}`);
          button.addEventListener("click", () => openVideo(entry, "filmmaking", title));
          figure.append(button);
        }
      }
      card.append(figure);

      const type = text(entry.projectType || entry.type);
      const year = text(entry.releaseYear);
      const status = text(entry.productionStatus);
      const metadata = makeElement("div", "film-card__metadata");
      metadata.append(makeElement("span", "film-card__type", type));
      if (year) metadata.append(makeElement("span", "film-card__year", year));
      if (status) metadata.append(makeElement("span", "film-card__status", status));
      card.append(metadata, makeElement("h3", "film-card__title", title));

      if (text(entry.synopsis)) card.append(makeElement("p", "film-card__synopsis", text(entry.synopsis)));
      if (text(entry.role)) {
        const role = makeElement("p", "film-card__detail");
        role.append(makeElement("strong", "", "My role"), document.createTextNode(` ${text(entry.role)}`));
        card.append(role);
      }
      const credits = creditText(entry.credits);
      if (credits) {
        const creditLine = makeElement("p", "film-card__detail");
        creditLine.append(makeElement("strong", "", "Credits"), document.createTextNode(` ${credits}`));
        card.append(creditLine);
      }
      container.append(card);
    });

  empty.hidden = container.childElementCount > 0;
}

function createPlayer(details, title, ratio) {
  const container = one("#dialog-player");
  container.replaceChildren();
  container.dataset.ratio = ratioClass(ratio);

  if (details.kind === "video") {
    const player = makeElement("video");
    player.src = details.source;
    player.controls = true;
    player.playsInline = true;
    player.preload = "metadata";
    container.append(player);
    return;
  }

  if (details.kind === "iframe") {
    const player = makeElement("iframe");
    player.src = details.source;
    player.title = `${title} video player`;
    player.loading = "eager";
    player.referrerPolicy = "strict-origin-when-cross-origin";
    player.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    player.allowFullscreen = true;
    container.append(player);
  }
}

const dialog = one("#video-dialog");

function openVideo(entry, kind, title) {
  const playUrl = text(entry.videoUrl) || (kind === "podcast" ? text(entry.audioUrl) || text(entry.spotifyUrl) : "");
  const details = videoDetails(playUrl);
  one("#dialog-eyebrow").textContent = kind === "podcast" ? "Podcast episode" : kind === "showreel" ? "Showreel" : kind === "filmmaking" ? "Filmmaking project" : "Selected work";
  one("#dialog-title").textContent = title;
  one("#dialog-description").textContent = text(entry.synopsis || entry.description);
  const metadata = kind === "podcast"
    ? [text(entry.podcastName), text(entry.category), text(entry.episodeNumber ? `Episode ${entry.episodeNumber}` : ""), text(entry.publicationDate)].filter(Boolean)
    : kind === "filmmaking"
      ? [text(entry.projectType || entry.type), text(entry.role), text(entry.releaseYear), text(entry.productionStatus), creditText(entry.credits)].filter(Boolean)
    : [text(entry.category), text(entry.role), text(entry.year), ratioClass(entry.aspectRatio), ...(Array.isArray(entry.tags) ? entry.tags.map(text) : [])].filter(Boolean);
  one("#dialog-metadata").textContent = metadata.join(" · ");
  const external = one("#dialog-external");
  external.href = details.external || details.source;
  external.hidden = !external.href;
  createPlayer(details, title, entry.aspectRatio);
  if (!dialog.open) dialog.showModal();
  document.body.classList.add("dialog-open");
}

function closeVideo() {
  if (dialog.open) dialog.close();
}

one(".dialog-close").addEventListener("click", closeVideo);
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) closeVideo();
});
dialog.addEventListener("close", () => {
  one("#dialog-player").replaceChildren();
  document.body.classList.remove("dialog-open");
});

function renderExperience(value) {
  const list = one("#experience-list");
  const empty = one("#experience-empty");
  if (!Array.isArray(value)) return;
  const entries = value.filter((entry) => entry && typeof entry === "object" && text(entry.title));
  entries.forEach((entry) => {
    const item = makeElement("article", "timeline-entry");
    const heading = makeElement("div", "timeline-entry__heading");
    heading.append(makeElement("span", "", text(entry.title)));
    const dates = [text(entry.startDate), text(entry.endDate) || (entry.current ? "Present" : "")].filter(Boolean).join(" — ");
    if (dates) heading.append(makeElement("span", "timeline-entry__date", dates));
    item.append(heading);
    const organisation = text(entry.organisation || entry.organization || entry.company);
    if (organisation) item.append(makeElement("p", "timeline-entry__company", organisation));
    if (text(entry.description)) item.append(makeElement("p", "timeline-entry__description", text(entry.description)));
    if (Array.isArray(entry.responsibilities)) {
      entry.responsibilities.filter((value) => text(value)).forEach((responsibility) => {
        item.append(makeElement("p", "timeline-entry__description", text(responsibility)));
      });
    }
    if (Array.isArray(entry.projects)) {
      const related = makeElement("div", "timeline-related");
      entry.projects.map(text).filter(Boolean).forEach((projectId) => {
        const projectTitle = projectTitles.get(projectId);
        if (!projectTitle) return;
        const link = makeElement("a", "", projectTitle);
        link.href = `#project-${projectId}`;
        related.append(link);
      });
      if (related.childElementCount) item.append(related);
    }
    list.append(item);
  });
  empty.hidden = entries.length > 0;
}

function renderSkills(value) {
  const container = one("#skill-groups");
  const groups = Array.isArray(value?.groups) ? value.groups : [];
  groups.forEach((group) => {
    const skills = Array.isArray(group?.skills) ? group.skills.map(text).filter(Boolean) : [];
    const name = text(group?.category);
    if (!name || !skills.length) return;
    const section = makeElement("section", "skill-group");
    section.append(makeElement("h4", "skill-group__name", name));
    const tags = makeElement("div", "skill-tags");
    skills.forEach((skill) => tags.append(makeElement("span", "skill-tag", skill)));
    section.append(tags);
    container.append(section);
  });
}

function renderEducation(value) {
  const list = one("#education-list");
  if (!Array.isArray(value)) return;
  value.forEach((item) => {
    if (!item || typeof item !== "object" || !text(item.qualification)) return;
    const li = document.createElement("li");
    li.append(makeElement("strong", "", text(item.qualification)));
    if (text(item.status)) li.append(makeElement("span", "", text(item.status)));
    list.append(li);
  });
  if (!list.childElementCount) one(".education-block").hidden = true;
}

function renderSocials(value) {
  const container = one("#social-links");
  if (!Array.isArray(value)) return;
  value.forEach((social) => {
    if (!social || typeof social !== "object") return;
    const href = validWebUrl(social.url);
    const label = text(social.label);
    if (!href || !label) return;
    addExternalLink(container, href, label);
  });
  if (!container.childElementCount) container.hidden = true;
}

function configureProfile(profile) {
  if (!profile || typeof profile !== "object") return;
  setOptionalText("#hero-role", profile.title);
  setOptionalText("#hero-intro", profile.intro);
  setOptionalText("#about-copy", profile.about);
  setOptionalText("#about-location", profile.location ? `Based in ${text(profile.location)}` : "");
  setOptionalText("#experience-summary", profile.experienceSummary);
  if (Array.isArray(profile.supportingPositioning)) {
    const supporting = profile.supportingPositioning.map(text).filter(Boolean).join(" · ");
    setOptionalText("#hero-supporting", supporting);
  }
  const imagePath = validWebUrl(profile.profileImage || "");
  if (imagePath) {
    const image = one("#profile-image");
    image.src = imagePath;
    image.alt = `Portrait of ${text(profile.name) || "Subhash Yadav"}`;
    const canonical = one('link[rel="canonical"]')?.href || window.location.origin;
    const metadataImage = new URL(imagePath, canonical).href;
    const ogImage = one('meta[property="og:image"]');
    const twitterImage = one('meta[name="twitter:image"]');
    const ogAlt = one('meta[property="og:image:alt"]');
    if (ogImage) ogImage.content = metadataImage;
    if (twitterImage) twitterImage.content = metadataImage;
    if (ogAlt) ogAlt.content = image.alt;
  }
  const email = text(profile.contactEmail);
  if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    const link = one("#contact-email");
    link.href = `mailto:${email}`;
    link.firstChild.textContent = `${email} `;
  } else {
    one("#contact-email").hidden = true;
  }
  const cv = validWebUrl(profile.cvLink || "");
  if (cv) one("#cv-link").href = cv;
  else one("#cv-link").hidden = true;

  const personData = one('script[type="application/ld+json"]');
  if (personData) {
    try {
      const structured = JSON.parse(personData.textContent);
      if (text(profile.name)) structured.name = text(profile.name);
      if (text(profile.title)) structured.jobTitle = text(profile.title);
      if (text(profile.about)) structured.description = text(profile.about);
      const image = validWebUrl(profile.profileImage || "");
      if (image) structured.image = new URL(image, one('link[rel="canonical"]')?.href || window.location.origin).href;
      personData.textContent = JSON.stringify(structured);
    } catch (error) {
      console.warn("The structured profile metadata could not be updated.", error);
    }
  }
}

function configureSite(site) {
  if (!site || typeof site !== "object") return;
  if (text(site.pageTitle)) document.title = text(site.pageTitle);
  if (text(site.description)) {
    const description = one('meta[name="description"]');
    const ogDescription = one('meta[property="og:description"]');
    const twitterDescription = one('meta[name="twitter:description"]');
    if (description) description.content = text(site.description);
    if (ogDescription) ogDescription.content = text(site.description);
    if (twitterDescription) twitterDescription.content = text(site.description);
  }
  const canonicalUrl = validWebUrl(site.canonicalUrl || "");
  if (canonicalUrl) {
    const canonical = one('link[rel="canonical"]');
    const ogUrl = one('meta[property="og:url"]');
    const twitterUrl = one('meta[name="twitter:url"]');
    if (canonical) canonical.href = canonicalUrl;
    if (ogUrl) ogUrl.content = canonicalUrl;
    if (twitterUrl) twitterUrl.content = canonicalUrl;
    const personData = one('script[type="application/ld+json"]');
    if (personData) {
      try {
        const structured = JSON.parse(personData.textContent);
        structured.url = canonicalUrl;
        personData.textContent = JSON.stringify(structured);
      } catch (error) {
        console.warn("The canonical profile metadata could not be updated.", error);
      }
    }
  }
  if (text(site.themeColor)) {
    const theme = one('meta[name="theme-color"]');
    if (theme) theme.content = text(site.themeColor);
  }
  if (text(site.pageTitle)) {
    const ogTitle = one('meta[property="og:title"]');
    const twitterTitle = one('meta[name="twitter:title"]');
    if (ogTitle) ogTitle.content = text(site.pageTitle);
    if (twitterTitle) twitterTitle.content = text(site.pageTitle);
  }
  if (text(site.siteName)) {
    const siteName = one('meta[property="og:site_name"]');
    if (siteName) siteName.content = text(site.siteName);
  }
  setupContactForm(site.contactFormEndpoint);
}

function setupContactForm(rawEndpoint) {
  const endpoint = validWebUrl(rawEndpoint || "");
  if (!endpoint) return;
  let url;
  try { url = new URL(endpoint); } catch { return; }
  if (url.hostname !== "script.google.com" || !/^\/macros\/s\/[^/]+\/exec$/.test(url.pathname)) return;

  const wrap = one("#contact-form-wrap");
  const form = one("#contact-form");
  if (!wrap || !form) return;
  wrap.hidden = false;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = one("#contact-submit");
    const status = one("#contact-status");
    button.disabled = true;
    status.textContent = "Sending your message…";
    try {
      const response = await fetch(endpoint, { method: "POST", body: new FormData(form), mode: "no-cors" });
      if (response.type !== "opaque" && !response.ok) throw new Error(`Contact form returned HTTP ${response.status}`);
      form.reset();
      status.textContent = response.type === "opaque"
        ? "Your message is on its way. If you do not hear back, please use the email link above."
        : "Thank you — your message has been sent.";
    } catch (error) {
      console.error("Contact form submission failed.", error);
      status.textContent = "The form could not confirm delivery. Please use the email link above.";
    } finally {
      button.disabled = false;
    }
  });
}

async function loadSection(key, fallback) {
  try { return await readJson(DATA_FILES[key]); }
  catch (error) {
    console.error(`Could not load ${key} content.`, error);
    return fallback;
  }
}

function setupNavigation() {
  const button = one(".menu-toggle");
  const nav = one(".site-nav");
  const setOpen = (open) => {
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    nav.classList.toggle("is-open", open);
  };
  button.addEventListener("click", () => setOpen(button.getAttribute("aria-expanded") !== "true"));
  all("a", nav).forEach((link) => link.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
}

function setupReveals() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const revealables = all(".hero__copy, .hero__portrait, .section-heading, .media-card, .reel-card, .reel-pending, .film-card, .filmmaking-intro, .about-intro, .detail-block, .contact-section > div");
  if (!revealables.length) return;
  document.documentElement.classList.add("motion-enhanced");
  const observer = new IntersectionObserver((entries, activeObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      activeObserver.unobserve(entry.target);
    });
  }, { threshold: 0.06, rootMargin: "0px 0px -28px 0px" });
  revealables.forEach((element, index) => {
    element.classList.add("reveal");
    element.style.setProperty("--reveal-delay", `${Math.min(index % 3, 2) * 45}ms`);
    observer.observe(element);
  });
}

async function init() {
  setupNavigation();
  const keys = Object.keys(DATA_FILES);
  const results = await Promise.all(keys.map((key) => loadSection(key, null)));
  const content = Object.fromEntries(keys.map((key, index) => [key, results[index]]));
  configureSite(content.site);
  configureProfile(content.profile);
  renderMedia(content.projects, "#project-grid", "project", "#projects-empty", ["id", "title", "videoUrl"]);
  renderShowreels(content.showreels);
  renderFilmmaking(content.filmmaking);
  renderMedia(content.podcasts, "#podcast-grid", "podcast", "#podcasts-empty", ["id", "videoUrl"]);
  renderExperience(content.experience);
  renderSkills(content.skills);
  renderEducation(content.profile?.education);
  renderSocials(content.socials);
  one("#current-year").textContent = String(new Date().getFullYear());
  setupReveals();
}

init();
