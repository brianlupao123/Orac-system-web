import { newsPosts, caseStudies } from "./content.js";

// ── STAFF DRAFT STORE ──────────────────────────────────────────────────────
// Used only by the staff editor in /admin. Everything here is a draft kept in this one browser.
//
// The public pages never read this file: they show src/data/content.js, so every visitor sees the
// same content and a site update reaches everyone. To publish a draft, export it from the editor and
// have it added to content.js (or to WordPress).
// ───────────────────────────────────────────────────────────────────────────

const POSTS_KEY = "orac_cms_posts";
const PROJECTS_KEY = "orac_cms_projects";
export const PAGES_KEY = "orac_cms_pages";
const WP_CONFIG_KEY = "orac_wp_config";

const DEFAULT_POST_IMAGE = "/assets/real-images/ChatGPT-Image-Jun-1-2026-12_53_51-PM-min.jpg";
const DEFAULT_PROJECT_IMAGE =
  "/assets/real-images/Conveyor-Systems-Design-Manufacture-Installations-And-Maintenance-Services.jpg";

const defaultPosts = () =>
  newsPosts.map((p, idx) => ({
    id: `post-${idx + 1}`,
    title: p.title,
    date: p.date,
    excerpt: p.excerpt,
    category: "Operational Update",
    image: p.image || DEFAULT_POST_IMAGE,
  }));

const defaultProjects = () =>
  caseStudies.map((c) => ({
    id: c.id,
    client: c.client,
    sector: c.sector,
    location: c.location,
    title: c.title,
    summary: c.summary,
    scope: c.scope,
    image: c.image || DEFAULT_PROJECT_IMAGE,
  }));

// Earlier versions copied the site content into every visitor's browser as a plain array. Such a copy
// only counts as a draft if somebody actually edited it; otherwise the current site content is used.
const wasEdited = (item) => Boolean(item?.updatedAt || item?.createdAt || item?.isWpSynced);

function readDrafts(key, defaults) {
  if (typeof window === "undefined") return defaults();
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    if (saved?.version === 2 && Array.isArray(saved.items)) return saved.items;
    if (Array.isArray(saved) && saved.some(wasEdited)) return saved;
  } catch {
    // Unreadable draft: show the site content instead.
  }
  return defaults();
}

function writeDrafts(key, items) {
  localStorage.setItem(key, JSON.stringify({ version: 2, items }));
  return items;
}

function upsert(items, item, prefix) {
  const now = new Date().toISOString();
  const idx = item.id ? items.findIndex((i) => i.id === item.id) : -1;
  if (idx !== -1) {
    items[idx] = { ...items[idx], ...item, updatedAt: now };
    return items;
  }
  return [{ ...item, id: `${prefix}-${Date.now()}`, createdAt: now }, ...items];
}

// ─── NEWS DRAFTS ────────────────────────────────────────────────
export const getPosts = () => readDrafts(POSTS_KEY, defaultPosts);

export function savePost(post) {
  const date = post.date || new Date().toLocaleDateString("en-GB", { month: "short", year: "numeric" });
  return writeDrafts(POSTS_KEY, upsert(getPosts(), post.id ? post : { ...post, date }, "post"));
}

export const deletePost = (id) => writeDrafts(POSTS_KEY, getPosts().filter((p) => p.id !== id));

// ─── PROJECT DRAFTS ─────────────────────────────────────────────
export const getProjects = () => readDrafts(PROJECTS_KEY, defaultProjects);

export const saveProject = (project) => writeDrafts(PROJECTS_KEY, upsert(getProjects(), project, "proj"));

export const deleteProject = (id) => writeDrafts(PROJECTS_KEY, getProjects().filter((p) => p.id !== id));

// ─── COMMON MEDIA PRESETS FOR 1-CLICK ATTACHMENT ─────────────────
export const COMMON_ORAC_IMAGES = [
  { label: "Mining Site / OSP004", url: "/assets/real-images/OSP004.jpg" },
  { label: "Conveyor System", url: "/assets/real-images/Conveyor-Systems-Design-Manufacture-Installations-And-Maintenance-Services.jpg" },
  { label: "Plant Maintenance", url: "/assets/real-images/Plant-Maintenance-Service.jpg" },
  { label: "Shaft Alignment", url: "/assets/real-images/Shaft-Laser-Alignment-Services-1.jpg" },
  { label: "Bluffhill Pavers", url: "https://oracsystems.co.zw/wp-content/uploads/2025/03/pavers.jpg" },
  { label: "Idler Rollers", url: "/assets/real-images/Manufacturing-Of-Idler-Rollers-And-Frames.jpg" },
  { label: "Transport & Lifting", url: "/assets/real-images/ChatGPT-Image-Jun-1-2026-12_53_51-PM-min.jpg" },
  { label: "Metal Cutting", url: "/assets/real-images/903b1b8f-8144-41c5-83b3-717f21c1c99a-min.jpg" },
  { label: "Harare Workshop", url: "/assets/real-images/10a928f3-d347-44a5-af68-ec53bfee620b-min.jpg" },
  { label: "Crushing Renewal / OSP008", url: "/assets/real-images/OSP008.jpg" },
];

// ─── PAGE BANNER DRAFTS ──────────────────────────────────────────
export const DEFAULT_PAGES = [
  {
    id: "home",
    name: "Home",
    path: "/",
    title: "Orac Systems",
    subtitle: "Turnkey Mining & Heavy Industrial Engineering in Zimbabwe",
    heroBadge: "Zimbabwe's Mining Partner · Fabrication to Handover",
    leadText: "Turnkey SMPP fabrication, 1200mm lathe machining, TRU-TRAC conveyor reliability, and heavy precast construction.",
    bannerImage: "/assets/real-images/OSP004.jpg",
  },
  {
    id: "about",
    name: "About Us",
    path: "/about",
    title: "About Orac Systems",
    subtitle: "Two Decades of Engineering Precision & Modern Construction Leadership in Zimbabwe",
    heroBadge: "Corporate Heritage Since 2003",
    leadText: "Operating from Bluffhill Industrial Park in Harare, we eliminate import delays with aggressive in-country engineering and fabrication.",
    bannerImage: "/assets/real-images/3ee8c7eb-ca32-43ca-9de6-aa235830e1a7-min.jpg",
  },
  {
    id: "services",
    name: "Our Products & Services",
    path: "/services",
    title: "Our Products & Services",
    subtitle: "Turnkey Engineering, Modern Construction & Heavy Logistics Solutions",
    heroBadge: "Integrated Capabilities",
    leadText: "Full range of SMPP project fabrication, machining, TRU-TRAC distribution, automated ready-mix, 3D pavers, and heavy haulage.",
    bannerImage: "/assets/real-images/Conveyor-Systems-Design-Manufacture-Installations-And-Maintenance-Services.jpg",
  },
  {
    id: "projects",
    name: "Projects",
    path: "/projects",
    title: "Engineering & Infrastructure Projects",
    subtitle: "Proven Delivery for Zimbabwe's Tier-One Mining & Heavy Industry Leaders",
    heroBadge: "Project Track Record",
    leadText: "Complex SMPP, pipeline, and structural projects for Zimplats, Metallon Gold, Mimosa, and Freda Rebecca.",
    bannerImage: "/assets/real-images/OSP008.jpg",
  },
  {
    id: "news",
    name: "News & Updates",
    path: "/news",
    title: "News & Updates",
    subtitle: "Latest operational developments, project milestones, and capability expansions",
    heroBadge: "Operational Briefings",
    leadText: "Stay informed on new plant acquisitions, project handovers, and technical service updates across Zimbabwe.",
    bannerImage: "/assets/real-images/Manufacturing-Of-Idler-Rollers-And-Frames.jpg",
  },
  {
    id: "contact",
    name: "Contact Us",
    path: "/contact",
    title: "Contact Us",
    subtitle: "Head Office, Regional Branches & Site Support Contacts",
    heroBadge: "National Operations Footprint",
    leadText: "Direct contact with our engineering and project teams in Harare, Bulawayo, Zvishavane, Selous, and Ngezi.",
    bannerImage: "https://oracsystems.co.zw/wp-content/uploads/2025/03/pavers.jpg",
  },
  {
    id: "survey",
    name: "Site Survey & Audits",
    path: "/survey",
    title: "Request a Site Survey",
    subtitle: "On-site mechanical audits, Fixturlaser shaft alignment, and conveyor inspections",
    heroBadge: "Field Technical Team",
    leadText: "Our engineers travel to your mine or industrial facility with diagnostic instrumentation.",
    bannerImage: "/assets/real-images/Shaft-Laser-Alignment-Services-1.jpg",
  },
  {
    id: "quote",
    name: "Request a Quote",
    path: "/quote",
    title: "Technical Scope & Enquiry",
    subtitle: "Share your technical scope and site details for Sales and Engineering review",
    heroBadge: "Sales & Engineering",
    leadText: "Send your specifications or bill of quantities for review by our estimating team.",
    bannerImage: "/assets/real-images/OSP004.jpg",
  },
];

export const getPages = () => readDrafts(PAGES_KEY, () => DEFAULT_PAGES.map((p) => ({ ...p })));

export function savePage(pageData) {
  const pages = getPages();
  const updated = { ...pageData, updatedAt: new Date().toISOString() };
  const idx = pages.findIndex((p) => p.id === pageData.id);
  if (idx !== -1) pages[idx] = { ...pages[idx], ...updated };
  else pages.push(updated);
  return writeDrafts(PAGES_KEY, pages);
}

export function resetPage(id) {
  const original = DEFAULT_PAGES.find((p) => p.id === id);
  if (!original) return getPages();
  return writeDrafts(PAGES_KEY, getPages().map((p) => (p.id === id ? { ...original } : p)));
}

// ─── WORDPRESS (READ-ONLY IMPORT INTO DRAFTS) ───────────────────
// No WordPress username or password is kept here: browser storage is not a safe place for one.
export const DEFAULT_WP_CONFIG = {
  apiUrl: "https://oracsystems.co.zw/wp-json/wp/v2",
  lastSync: null,
};

export function getWpConfig() {
  if (typeof window === "undefined") return { ...DEFAULT_WP_CONFIG };
  try {
    const saved = JSON.parse(localStorage.getItem(WP_CONFIG_KEY) || "null") || {};
    // An earlier version could store WordPress sign-in details here. Remove them if they are present.
    if ("appPassword" in saved || "username" in saved) {
      const { appPassword, username, ...safe } = saved;
      localStorage.setItem(WP_CONFIG_KEY, JSON.stringify(safe));
      return { ...DEFAULT_WP_CONFIG, ...safe };
    }
    return { ...DEFAULT_WP_CONFIG, ...saved };
  } catch {
    return { ...DEFAULT_WP_CONFIG };
  }
}

export function saveWpConfig(cfg) {
  const { apiUrl, lastSync } = { ...getWpConfig(), ...cfg };
  const updated = { apiUrl, lastSync };
  localStorage.setItem(WP_CONFIG_KEY, JSON.stringify(updated));
  return updated;
}

/** Tests reachability of the WordPress REST API endpoint. */
export async function testWpConnection(customUrl = null) {
  const url = (customUrl || getWpConfig().apiUrl || "").replace(/\/+$/, "");
  if (!url) return { ok: false, message: "Please provide a valid WordPress REST API URL." };

  try {
    const res = await fetch(`${url}/posts?per_page=1`, { headers: { Accept: "application/json" } });
    if (!res.ok) {
      return { ok: false, status: res.status, message: `WordPress answered with an error (HTTP ${res.status}). Check the address or the server's permissions.` };
    }
    return { ok: true, status: res.status, message: "Connected to WordPress." };
  } catch (err) {
    // Usually CORS or a network failure.
    return { ok: false, message: `Could not connect to ${url}. ${err.message}. WordPress may be blocking requests from this site (CORS).` };
  }
}

const stripTags = (html) => String(html || "").replace(/<[^>]*>?/gm, "").trim();

/** Fetches recent published posts from the WordPress REST API, as plain text. */
export async function fetchWpPosts() {
  const url = getWpConfig().apiUrl.replace(/\/+$/, "");
  const res = await fetch(`${url}/posts?_embed&per_page=20`, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);

  const rawPosts = await res.json();
  if (!Array.isArray(rawPosts)) return [];

  return rawPosts.map((wp) => {
    const excerpt = stripTags(wp.excerpt?.rendered);
    return {
      id: `wp-${wp.id}`,
      title: stripTags(wp.title?.rendered) || "Untitled Post",
      date: new Date(wp.date).toLocaleDateString("en-GB", { month: "short", year: "numeric" }),
      excerpt: excerpt.slice(0, 240) + (excerpt.length > 240 ? "..." : ""),
      category: "WordPress News",
      image: wp._embedded?.["wp:featuredmedia"]?.[0]?.source_url || COMMON_ORAC_IMAGES[0].url,
      isWpSynced: true,
    };
  });
}

/** Copies live WordPress posts into this browser's drafts. */
export async function syncWpPostsToLocal() {
  const wpPosts = await fetchWpPosts();
  if (!wpPosts.length) return { ok: false, count: 0, message: "No posts returned from WordPress." };

  const merged = [...wpPosts, ...getPosts().filter((p) => !p.id.startsWith("wp-"))];
  writeDrafts(POSTS_KEY, merged);
  saveWpConfig({ lastSync: new Date().toISOString() });
  return { ok: true, count: wpPosts.length, total: merged.length };
}
