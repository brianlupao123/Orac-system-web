import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import About from "./pages/About";
import Services from "./pages/Services";
import News from "./pages/News";
import Projects from "./pages/Projects";
import Contact from "./pages/Contact";
import Quote from "./pages/Quote";
import Survey from "./pages/Survey";
import Feedback from "./pages/Feedback";
import Industries from "./pages/Industries";
import NotFound from "./pages/NotFound";
import ChatWidget from "./components/ChatWidget";
import CookieConsent from "./components/CookieConsent";

// Staff only, so visitors never download it.
const Admin = lazy(() => import("./pages/Admin"));

const SITE_TITLE = "Orac Systems | Heavy Engineering, Conveyors & Civil Construction — Harare";
const PAGE_TITLES = {
  "/about": "About Us",
  "/services": "Products & Services",
  "/news": "News & Updates",
  "/projects": "Projects",
  "/contact": "Contact Us",
  "/quote": "Request a Quote",
  "/survey": "Request a Site Survey",
  "/feedback": "Feedback",
  "/industries": "Industries We Serve",
  "/admin": "Staff",
};

// On every page change: scroll to the top (unless the link points at one card), and update the
// browser title and the canonical address so each page is listed separately by search engines.
function PageMeta() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
    const path = pathname.replace(/\/+$/, "") || "/";
    const known = path === "/" || path in PAGE_TITLES;
    document.title = path === "/" ? SITE_TITLE : `${PAGE_TITLES[path] || "Page Not Found"} | Orac Systems`;
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical && known) canonical.href = new URL(path, canonical.href).href;
  }, [pathname, hash]);
  return null;
}

export default function App() {
  const { pathname } = useLocation();

  // Staff dashboard: no public header, footer, banner or chat widgets.
  if (pathname.startsWith("/admin")) {
    return (
      <main>
        <PageMeta />
        <Suspense fallback={<p style={{ padding: 24 }}>Loading staff dashboard...</p>}>
          <Admin />
        </Suspense>
      </main>
    );
  }

  // Iframe embed route: no public header, footer, or chat widgets.
  if (pathname.startsWith("/embed/survey")) {
    return (
      <main style={{ padding: "20px" }}>
        <Survey />
      </main>
    );
  }

  return (
    <>
      <PageMeta />
      <Header />
      <main id="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/news" element={<News />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/quote" element={<Quote />} />
          <Route path="/survey" element={<Survey />} />
          <Route path="/feedback" element={<Feedback />} />
          <Route path="/industries" element={<Industries />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <ChatWidget />
      <CookieConsent />
    </>
  );
}
