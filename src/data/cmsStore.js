import { newsPosts as defaultNews, caseStudies as defaultProjects } from "./content.js";
import { DEFAULT_ORAC_SCHEDULE, calculateAvailability } from "../utils/scheduleEngine.js";

const POSTS_KEY = "orac_cms_posts";
const PROJECTS_KEY = "orac_cms_projects";
const COMMENTS_KEY = "orac_cms_comments";
const LIKES_KEY = "orac_cms_likes";
const ENQUIRIES_KEY = "orac_cms_enquiries";
const SCHEDULE_KEY = "orac_cms_schedule";

// Initialize sample data from content.js if empty
function initStore() {
  if (typeof window === "undefined") return;

  if (!localStorage.getItem(POSTS_KEY)) {
    const seededPosts = defaultNews.map((p, idx) => ({
      id: `post-${idx + 1}`,
      title: p.title,
      date: p.date,
      excerpt: p.excerpt,
      content: p.excerpt + " Full technical briefing and project notes prepared by Orac Systems engineering team.",
      category: "Operational Update",
      image: "https://oracsystems.co.zw/wp-content/uploads/2026/06/ChatGPT-Image-Jun-1-2026-12_53_51-PM-min.jpg",
      likes: Math.floor(Math.random() * 18) + 5,
    }));
    localStorage.setItem(POSTS_KEY, JSON.stringify(seededPosts));
  }

  if (!localStorage.getItem(PROJECTS_KEY)) {
    const seededProjects = defaultProjects.map((c, idx) => ({
      id: `proj-${idx + 1}`,
      client: c.client,
      sector: c.sector,
      title: c.title,
      summary: c.summary,
      scope: c.scope,
      outcome: c.outcome,
      image: c.image || "https://oracsystems.co.zw/wp-content/uploads/2026/06/convyor2-min.jpg",
      likes: Math.floor(Math.random() * 25) + 12,
    }));
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(seededProjects));
  }

  if (!localStorage.getItem(COMMENTS_KEY)) {
    const seededComments = [
      {
        id: "comm-1",
        targetId: "proj-1",
        name: "Tendai Moyo (Plant Engineer)",
        company: "Zimplats",
        text: "Outstanding turnaround on the conveyor scraper brackets. Operating without vibration.",
        createdAt: "2026-09-15T10:30:00Z",
      },
      {
        id: "comm-2",
        targetId: "post-1",
        name: "Farai Chitepo",
        company: "Mining Procurement",
        text: "Are the 1200mm lathe capacities open for abnormal shaft turning this quarter?",
        createdAt: "2026-10-02T14:15:00Z",
      },
    ];
    localStorage.setItem(COMMENTS_KEY, JSON.stringify(seededComments));
  }

  if (!localStorage.getItem(LIKES_KEY)) {
    localStorage.setItem(LIKES_KEY, JSON.stringify({}));
  }
}

// ─── POSTS (NEWS) CRUD ──────────────────────────────────────────
export function getPosts() {
  initStore();
  try {
    return JSON.parse(localStorage.getItem(POSTS_KEY) || "[]");
  } catch {
    return [];
  }
}

export function savePost(post) {
  const posts = getPosts();
  if (post.id) {
    const idx = posts.findIndex((p) => p.id === post.id);
    if (idx !== -1) {
      posts[idx] = { ...posts[idx], ...post, updatedAt: new Date().toISOString() };
    } else {
      posts.unshift({ ...post, id: `post-${Date.now()}` });
    }
  } else {
    posts.unshift({
      ...post,
      id: `post-${Date.now()}`,
      date: new Date().toLocaleDateString("en-GB", { month: "short", year: "numeric" }),
      likes: 0,
      createdAt: new Date().toISOString(),
    });
  }
  localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
  return posts;
}

export function deletePost(id) {
  const posts = getPosts().filter((p) => p.id !== id);
  localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
  return posts;
}

// ─── PROJECTS CRUD ──────────────────────────────────────────────
export function getProjects() {
  initStore();
  try {
    return JSON.parse(localStorage.getItem(PROJECTS_KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveProject(project) {
  const projects = getProjects();
  if (project.id) {
    const idx = projects.findIndex((p) => p.id === project.id);
    if (idx !== -1) {
      projects[idx] = { ...projects[idx], ...project, updatedAt: new Date().toISOString() };
    } else {
      projects.unshift({ ...project, id: `proj-${Date.now()}` });
    }
  } else {
    projects.unshift({
      ...project,
      id: `proj-${Date.now()}`,
      likes: 0,
      createdAt: new Date().toISOString(),
    });
  }
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  return projects;
}

export function deleteProject(id) {
  const projects = getProjects().filter((p) => p.id !== id);
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  return projects;
}

// ─── COMMENTS CRUD ──────────────────────────────────────────────
export function getComments(targetId) {
  initStore();
  try {
    const all = JSON.parse(localStorage.getItem(COMMENTS_KEY) || "[]");
    return targetId ? all.filter((c) => c.targetId === targetId) : all;
  } catch {
    return [];
  }
}

export function addComment(comment) {
  initStore();
  const all = JSON.parse(localStorage.getItem(COMMENTS_KEY) || "[]");
  const newComm = {
    ...comment,
    id: `comm-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  all.unshift(newComm);
  localStorage.setItem(COMMENTS_KEY, JSON.stringify(all));
  return newComm;
}

export function deleteComment(id) {
  initStore();
  const all = JSON.parse(localStorage.getItem(COMMENTS_KEY) || "[]").filter((c) => c.id !== id);
  localStorage.setItem(COMMENTS_KEY, JSON.stringify(all));
  return all;
}

// ─── ENQUIRIES & RFQs (LOCAL / WORDPRESS INGRESS) ───────────────
export function getEnquiries() {
  initStore();
  try {
    return JSON.parse(localStorage.getItem(ENQUIRIES_KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveEnquiry(enquiry) {
  initStore();
  const all = getEnquiries();
  const prefix = enquiry.type === "quote" || enquiry.type === "emergency" ? "OS-RFQ" : "OS-ENQ";
  const id = enquiry.id || `${prefix}-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
  const record = {
    ...enquiry,
    id,
    createdAt: enquiry.createdAt || new Date().toISOString(),
    status: enquiry.status || "new",
  };
  all.unshift(record);
  localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(all));

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("orac_enquiry_received", { detail: record }));
  }
  return record;
}

export function updateStoredEnquiry(id, patch) {
  initStore();
  const all = getEnquiries();
  const idx = all.findIndex((e) => e.id === id);
  if (idx !== -1) {
    all[idx] = { ...all[idx], ...patch, updatedAt: new Date().toISOString() };
    localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(all));
    return all[idx];
  }
  return null;
}

export function deleteStoredEnquiry(id) {
  initStore();
  const all = getEnquiries().filter((e) => e.id !== id);
  localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(all));
  return all;
}

// ─── SITE SURVEY SCHEDULE & AVAILABILITY STORE ───────────────────
export function getStoredSchedule() {
  initStore();
  try {
    const raw = localStorage.getItem(SCHEDULE_KEY);
    return raw ? { ...DEFAULT_ORAC_SCHEDULE, ...JSON.parse(raw) } : { ...DEFAULT_ORAC_SCHEDULE };
  } catch {
    return { ...DEFAULT_ORAC_SCHEDULE };
  }
}

export function saveStoredSchedule(schedule) {
  initStore();
  const merged = { ...DEFAULT_ORAC_SCHEDULE, ...schedule };
  localStorage.setItem(SCHEDULE_KEY, JSON.stringify(merged));
  return merged;
}

export function getClientAvailability(days = 21) {
  const sched = getStoredSchedule();
  const bookings = getEnquiries().filter((e) => e.type === "survey" || e.slotDate);
  const calculatedDays = calculateAvailability(sched, null, days, bookings);
  return {
    enabled: sched.enabled,
    timezone: "Africa/Harare (UTC+2)",
    days: calculatedDays,
  };
}

// ─── LIKES ──────────────────────────────────────────────────────
export function getLikes(targetId) {
  initStore();
  try {
    const likesMap = JSON.parse(localStorage.getItem(LIKES_KEY) || "{}");
    return !!likesMap[targetId];
  } catch {
    return false;
  }
}

export function toggleLike(targetId, type = "post") {
  initStore();
  const likesMap = JSON.parse(localStorage.getItem(LIKES_KEY) || "{}");
  const isLiked = !!likesMap[targetId];

  // Toggle user state
  if (isLiked) {
    delete likesMap[targetId];
  } else {
    likesMap[targetId] = true;
  }
  localStorage.setItem(LIKES_KEY, JSON.stringify(likesMap));

  // Update count on target
  if (type === "post") {
    const posts = getPosts();
    const p = posts.find((item) => item.id === targetId);
    if (p) {
      p.likes = Math.max(0, (p.likes || 0) + (isLiked ? -1 : 1));
      localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
      return { isLiked: !isLiked, count: p.likes };
    }
  } else if (type === "project") {
    const projects = getProjects();
    const pr = projects.find((item) => item.id === targetId);
    if (pr) {
      pr.likes = Math.max(0, (pr.likes || 0) + (isLiked ? -1 : 1));
      localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
      return { isLiked: !isLiked, count: pr.likes };
    }
  }

  return { isLiked: !isLiked, count: 0 };
}

// ─── COMMON MEDIA PRESETS FOR 1-CLICK ATTACHMENT ─────────────────
export const COMMON_ORAC_IMAGES = [
  { label: "Mining Site / OSP004", url: "https://oracsystems.co.zw/wp-content/uploads/2026/06/OSP004.jpg" },
  { label: "Conveyor System", url: "https://oracsystems.co.zw/wp-content/uploads/2025/03/Conveyor-Systems-Design-Manufacture-Installations-And-Maintenance-Services.jpg" },
  { label: "Plant Maintenance", url: "https://oracsystems.co.zw/wp-content/uploads/2025/03/Plant-Maintenance-Service.jpg" },
  { label: "Shaft Alignment", url: "https://oracsystems.co.zw/wp-content/uploads/2025/03/Shaft-Laser-Alignment-Services-1.jpg" },
  { label: "Bluffhill Pavers", url: "https://oracsystems.co.zw/wp-content/uploads/2025/03/pavers.jpg" },
  { label: "Idler Rollers", url: "https://oracsystems.co.zw/wp-content/uploads/2025/03/Manufacturing-Of-Idler-Rollers-And-Frames.jpg" },
  { label: "Heavy Logistics Fleet", url: "https://oracsystems.co.zw/wp-content/uploads/2026/06/903b1b8f-8144-41c5-83b3-717f21c1c99a-min.jpg" },
  { label: "Harare Workshop", url: "https://oracsystems.co.zw/wp-content/uploads/2026/06/10a928f3-d347-44a5-af68-ec53bfee620b-min.jpg" },
  { label: "Crushing Renewal / OSP008", url: "https://oracsystems.co.zw/wp-content/uploads/2026/06/OSP008.jpg" },
];

// ─── PAGES CONTENT CRUD ──────────────────────────────────────────
export const PAGES_KEY = "orac_cms_pages";

export const DEFAULT_PAGES = [
  {
    id: "home",
    name: "Home",
    path: "/",
    title: "Orac Systems",
    subtitle: "Turnkey Mining & Heavy Industrial Engineering in Zimbabwe",
    heroBadge: "Zimbabwe's Mining Partner · Fabrication to Handover",
    leadText: "Turnkey SMPP fabrication, 1200mm lathe machining, certified TRU-TRAC conveyor reliability, and heavy precast construction.",
    bannerImage: "https://oracsystems.co.zw/wp-content/uploads/2026/06/OSP004.jpg",
  },
  {
    id: "about",
    name: "About Us",
    path: "/about",
    title: "About Orac Systems",
    subtitle: "Two Decades of Engineering Precision & Modern Construction Leadership in Zimbabwe",
    heroBadge: "Corporate Heritage Since 2003",
    leadText: "Operating from Bluffhill Industrial Park in Harare, we eliminate import delays with aggressive in-country engineering and fabrication.",
    bannerImage: "https://oracsystems.co.zw/wp-content/uploads/2026/06/3ee8c7eb-ca32-43ca-9de6-aa235830e1a7-min.jpg",
  },
  {
    id: "services",
    name: "Our Products & Services",
    path: "/services",
    title: "Our Products & Services",
    subtitle: "Turnkey Engineering, Modern Construction & Heavy Logistics Solutions",
    heroBadge: "Integrated Capabilities",
    leadText: "Full range of SMPP project fabrication, machining, TRU-TRAC distribution, automated ready-mix, 3D pavers, and heavy haulage.",
    bannerImage: "https://oracsystems.co.zw/wp-content/uploads/2025/03/Conveyor-Systems-Design-Manufacture-Installations-And-Maintenance-Services.jpg",
  },
  {
    id: "projects",
    name: "Projects",
    path: "/projects",
    title: "Engineering & Infrastructure Projects",
    subtitle: "Proven Delivery for Zimbabwe's Tier-One Mining & Heavy Industry Leaders",
    heroBadge: "Verified Track Record",
    leadText: "Consistently delivering complex SMPP, pipeline, and structural projects for Zimplats, Metallon Gold, Mimosa, and Freda Rebecca.",
    bannerImage: "https://oracsystems.co.zw/wp-content/uploads/2026/06/OSP008.jpg",
  },
  {
    id: "news",
    name: "News & Updates",
    path: "/news",
    title: "News & Updates",
    subtitle: "Latest operational developments, project milestones, and capability expansions",
    heroBadge: "Operational Briefings",
    leadText: "Stay informed on new plant acquisitions, project handovers, and technical service updates across Zimbabwe.",
    bannerImage: "https://oracsystems.co.zw/wp-content/uploads/2025/03/Manufacturing-Of-Idler-Rollers-And-Frames.jpg",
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
    title: "Book a Site Survey",
    subtitle: "On-site mechanical audits, Fixturlaser shaft alignment, and conveyor inspections",
    heroBadge: "Field Technical Team",
    leadText: "Our certified engineers mobilize to your mine or industrial facility with calibrated diagnostic instrumentation.",
    bannerImage: "https://oracsystems.co.zw/wp-content/uploads/2025/03/Shaft-Laser-Alignment-Services-1.jpg",
  },
  {
    id: "quote",
    name: "Request a Quote",
    path: "/quote",
    title: "Request a Formal Quotation",
    subtitle: "Fast engineering estimates, bill of quantities review, and fabrication quotes",
    heroBadge: "Commercial Directorate",
    leadText: "Submit your specifications or bill of quantities for rapid turnaround from our estimating team.",
    bannerImage: "https://oracsystems.co.zw/wp-content/uploads/2026/06/OSP004.jpg",
  },
];

export function getPages() {
  if (typeof window === "undefined") return DEFAULT_PAGES;
  try {
    const raw = localStorage.getItem(PAGES_KEY);
    if (!raw) {
      localStorage.setItem(PAGES_KEY, JSON.stringify(DEFAULT_PAGES));
      return DEFAULT_PAGES;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_PAGES;
  }
}

export function getPage(id) {
  const pages = getPages();
  return pages.find((p) => p.id === id) || DEFAULT_PAGES.find((p) => p.id === id) || null;
}

export function savePage(pageData) {
  const pages = getPages();
  const idx = pages.findIndex((p) => p.id === pageData.id);
  if (idx !== -1) {
    pages[idx] = { ...pages[idx], ...pageData, updatedAt: new Date().toISOString() };
  } else {
    pages.push({ ...pageData, updatedAt: new Date().toISOString() });
  }
  localStorage.setItem(PAGES_KEY, JSON.stringify(pages));
  return pages;
}

export function resetPage(id) {
  const defaultP = DEFAULT_PAGES.find((p) => p.id === id);
  if (!defaultP) return getPages();
  return savePage(defaultP);
}

// ─── WORDPRESS REST API INTEGRATION ────────────────────────────
const WP_CONFIG_KEY = "orac_wp_config";

export const DEFAULT_WP_CONFIG = {
  apiUrl: "https://oracsystems.co.zw/wp-json/wp/v2",
  username: "",
  appPassword: "",
  autoSync: false,
  lastSync: null,
};

export function getWpConfig() {
  if (typeof window === "undefined") return DEFAULT_WP_CONFIG;
  try {
    const raw = localStorage.getItem(WP_CONFIG_KEY);
    return raw ? { ...DEFAULT_WP_CONFIG, ...JSON.parse(raw) } : DEFAULT_WP_CONFIG;
  } catch {
    return DEFAULT_WP_CONFIG;
  }
}

export function saveWpConfig(cfg) {
  const updated = { ...getWpConfig(), ...cfg };
  localStorage.setItem(WP_CONFIG_KEY, JSON.stringify(updated));
  return updated;
}

/**
 * Tests reachability of the WordPress REST API endpoint
 */
export async function testWpConnection(customUrl = null) {
  const cfg = getWpConfig();
  const url = (customUrl || cfg.apiUrl || "").replace(/\/+$/, "");

  if (!url) {
    return { ok: false, message: "Please provide a valid WordPress REST API URL." };
  }

  try {
    const res = await fetch(`${url}/posts?per_page=1`, {
      method: "GET",
      headers: { "Accept": "application/json" },
    });

    if (res.ok) {
      const data = await res.json();
      return {
        ok: true,
        status: res.status,
        message: `Successfully connected to WordPress REST API (${Array.isArray(data) ? data.length : 0} sample post reachable).`,
        postCount: Array.isArray(data) ? data.length : 0,
      };
    } else {
      return {
        ok: false,
        status: res.status,
        message: `WordPress responded with HTTP status ${res.status} (${res.statusText}). Check endpoint URL or server permissions.`,
      };
    }
  } catch (err) {
    // Usually CORS or network failure
    return {
      ok: false,
      message: `Could not connect to ${url}. Reason: ${err.message}. If running in browser across different domains, enable CORS on WordPress or use local proxy.`,
    };
  }
}

/**
 * Fetches recent published posts from WordPress REST API
 */
export async function fetchWpPosts() {
  const cfg = getWpConfig();
  const url = cfg.apiUrl.replace(/\/+$/, "");

  try {
    const res = await fetch(`${url}/posts?_embed&per_page=20`, {
      method: "GET",
      headers: { "Accept": "application/json" },
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);

    const rawPosts = await res.json();
    if (!Array.isArray(rawPosts)) return [];

    return rawPosts.map((wp) => {
      // Extract featured media if available
      const media = wp._embedded?.["wp:featuredmedia"]?.[0]?.source_url;
      // Clean HTML tags from excerpt
      const cleanExcerpt = wp.excerpt?.rendered
        ? wp.excerpt.rendered.replace(/<[^>]*>?/gm, "").trim()
        : "";

      return {
        id: `wp-${wp.id}`,
        title: wp.title?.rendered ? wp.title.rendered.replace(/<[^>]*>?/gm, "") : "Untitled Post",
        date: new Date(wp.date).toLocaleDateString("en-GB", { month: "short", year: "numeric" }),
        excerpt: cleanExcerpt.slice(0, 240) + (cleanExcerpt.length > 240 ? "..." : ""),
        content: wp.content?.rendered || cleanExcerpt,
        category: "WordPress News",
        image: media || COMMON_ORAC_IMAGES[0].url,
        likes: Math.floor(Math.random() * 20) + 10,
        isWpSynced: true,
      };
    });
  } catch (err) {
    console.warn("fetchWpPosts error:", err.message);
    throw err;
  }
}

/**
 * Synchronizes live WordPress posts into local storage
 */
export async function syncWpPostsToLocal() {
  const wpPosts = await fetchWpPosts();
  if (!wpPosts.length) return { ok: false, count: 0, message: "No posts returned from WordPress." };

  const localPosts = getPosts();
  // Merge: Keep local posts that aren't WP synced, prepend WP posts
  const existingNonWp = localPosts.filter((p) => !p.id.startsWith("wp-"));
  const merged = [...wpPosts, ...existingNonWp];

  localStorage.setItem(POSTS_KEY, JSON.stringify(merged));
  saveWpConfig({ lastSync: new Date().toISOString() });

  return { ok: true, count: wpPosts.length, total: merged.length };
}

/**
 * Pushes a post to WordPress REST API using Application Passwords (if credentials present)
 */
export async function pushPostToWp(post) {
  const cfg = getWpConfig();
  const url = cfg.apiUrl.replace(/\/+$/, "");

  if (!cfg.username || !cfg.appPassword) {
    return {
      ok: false,
      requiresAuth: true,
      message: "WordPress Application Password is required to publish directly. You can configure it in WordPress Settings or use the 'Export WordPress JSON' tool.",
    };
  }

  const authHeader = "Basic " + btoa(`${cfg.username}:${cfg.appPassword}`);

  try {
    const res = await fetch(`${url}/posts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": authHeader,
      },
      body: JSON.stringify({
        title: post.title,
        content: post.content || post.excerpt,
        excerpt: post.excerpt,
        status: "publish",
      }),
    });

    if (res.ok) {
      const created = await res.json();
      return { ok: true, id: created.id, link: created.link, message: "Published successfully to WordPress!" };
    } else {
      const errData = await res.json().catch(() => ({}));
      return { ok: false, status: res.status, message: errData.message || `WordPress rejected publish with status ${res.status}.` };
    }
  } catch (err) {
    return { ok: false, message: `Failed to push to WordPress: ${err.message}` };
  }
}


