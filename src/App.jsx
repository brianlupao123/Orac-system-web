import { useEffect } from "react";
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
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";
import ChatWidget from "./components/ChatWidget";
import CookieConsent from "./components/CookieConsent";
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const { pathname } = useLocation();

  // Staff dashboard: no public header, footer, banner or chat widgets.
  if (pathname.startsWith("/admin")) {
    return (
      <main>
        <Admin />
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
      <ScrollToTop />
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
