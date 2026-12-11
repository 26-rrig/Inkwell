import { createRoot } from "react-dom/client";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { ConvexReactClient } from "convex/react";
// Fonts:
// IBM Plex Mono
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import "@fontsource/ibm-plex-mono/700.css";
// Merriweather
import "@fontsource/merriweather/400.css";
import "@fontsource/merriweather/500.css";
import "@fontsource/merriweather/600.css";
import "@fontsource/merriweather/700.css";
// Caveat
import "@fontsource/caveat/400.css";
import "@fontsource/caveat/500.css";
import "@fontsource/caveat/600.css";
import "@fontsource/caveat/700.css";
// Inter111
import "@blocknote/core/fonts/inter.css";
import "./index.css";
import App from "./App";

const convexUrl = import.meta.env.VITE_CONVEX_URL?.trim().replace(/\/+$/, "");
if (!convexUrl) {
  throw new Error("Missing VITE_CONVEX_URL environment variable.");
}

const convex = new ConvexReactClient(convexUrl);

createRoot(document.getElementById("root")!).render(
  <ConvexAuthProvider client={convex}>
    <App />
  </ConvexAuthProvider>,
);
