import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
// Self-hosted fonts: no third-party DNS lookup, no render-blocking stylesheet from another origin
import "@fontsource-variable/fraunces/full.css";
import "@fontsource-variable/figtree/wght.css";
import "@fontsource/dm-mono/400.css";
import "@fontsource/dm-mono/500.css";
import "@fontsource/mukta/400.css";
import "@fontsource/mukta/500.css";
import "@fontsource/mukta/600.css";
import "@fontsource/mukta/700.css";
import "@/styles/index.css";
import { VakyamUiProvider } from "@/i18n/vakyamStrings";
import { MotionProvider } from "@/motion/MotionProvider";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <VakyamUiProvider>
      <MotionProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </MotionProvider>
    </VakyamUiProvider>
  </StrictMode>
);
