import { MessageCircle } from "lucide-react";

export default function WhatsAppFloat() {
  return (
    <a
      href="https://wa.me/263777851134?text=Hello%20ORAC%20Systems,%20I%20would%20like%20to%20request%20a%20quote"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Orac Systems on WhatsApp"
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        zIndex: 1000,
        background: "#25D366",
        color: "white",
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "12px 20px",
        borderRadius: 100,
        boxShadow: "0 8px 24px rgba(37, 211, 102, 0.4)",
        fontWeight: 700,
        fontSize: 14,
        textDecoration: "none",
        transition: "all 0.3s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-3px)";
        e.currentTarget.style.boxShadow = "0 12px 28px rgba(37, 211, 102, 0.55)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "none";
        e.currentTarget.style.boxShadow = "0 8px 24px rgba(37, 211, 102, 0.4)";
      }}
    >
      <MessageCircle size={20} />
      <span>WhatsApp Us</span>
    </a>
  );
}
