import { useEffect, useRef, useState } from "react";
import { fetchPublicGoogleProfile, isBackendSyncEnabled } from "../api";

const clientId = import.meta.env?.VITE_GOOGLE_CLIENT_ID?.trim();
let scriptReady;
let initialized = false;
let receiveCredential;

function loadGoogle() {
  if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id);
  if (!scriptReady) {
    scriptReady = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      const failed = () => {
        script.remove();
        scriptReady = undefined;
        reject(new Error("Google sign-in was unavailable."));
      };
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.onload = () => {
        const google = window.google?.accounts?.id;
        if (google) resolve(google);
        else failed();
      };
      script.onerror = failed;
      document.head.appendChild(script);
    });
  }
  return scriptReady;
}

export default function PublicGoogleSignIn({ setForm }) {
  const container = useRef(null);
  const [message, setMessage] = useState("");
  const enabled = Boolean(clientId && isBackendSyncEnabled());

  useEffect(() => {
    if (!enabled) return;
    const button = container.current;
    let disposed = false;
    let request;
    const failure = "Google sign-in is unavailable. You can still enter your details below.";
    async function handleCredential(credential) {
      if (disposed) return;
      request?.abort();
      const controller = new AbortController();
      request = controller;
      setMessage("Checking your Google sign-in…");
      try {
        const profile = await fetchPublicGoogleProfile(credential, controller.signal);
        if (disposed || controller.signal.aborted) return;
        setForm((form) => ({ ...form, name: profile.name || form.name, email: profile.email }));
        setMessage("Contact details filled in. Review them before submitting.");
      } catch {
        if (!disposed && !controller.signal.aborted) setMessage(failure);
      }
    }

    loadGoogle().then((google) => {
      if (disposed) return;
      if (!initialized) {
        google.initialize({
          client_id: clientId,
          ux_mode: "popup",
          auto_select: false,
          callback: (response) => receiveCredential?.(response.credential)
        });
        initialized = true;
      }
      receiveCredential = handleCredential;
      google.renderButton(button, { type: "standard", size: "large", text: "continue_with" });
    }).catch(() => {
      if (!disposed) setMessage(failure);
    });

    return () => {
      disposed = true;
      request?.abort();
      if (receiveCredential === handleCredential) receiveCredential = undefined;
      button.replaceChildren();
    };
  }, [enabled, setForm]);

  if (!enabled) return null;
  return (
    <div>
      <div ref={container} />
      <p>Use Google to fill in your name and email, or enter them below.</p>
      {message && <p role="status">{message}</p>}
    </div>
  );
}
