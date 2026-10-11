import { newsPosts as defaultNews, caseStudies as defaultProjects } from "./content";

const POSTS_KEY = "orac_cms_posts";
const PROJECTS_KEY = "orac_cms_projects";
const COMMENTS_KEY = "orac_cms_comments";
const LIKES_KEY = "orac_cms_likes";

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
