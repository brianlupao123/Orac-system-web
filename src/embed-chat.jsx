import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import ChatWidget from "./components/ChatWidget";
import "./index.css"; // Include the global styles (like colors/fonts)
import "./theme.css";

// Find or create the container for the chat widget
let container = document.getElementById("orac-chat-widget-container");

if (!container) {
  container = document.createElement("div");
  container.id = "orac-chat-widget-container";
  document.body.appendChild(container);
}

const root = createRoot(container);
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <ChatWidget />
    </BrowserRouter>
  </React.StrictMode>
);
