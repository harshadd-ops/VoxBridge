import { fileURLToPath, URL } from "node:url";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * Preloads the two Latin font files the first screen needs (Fraunces headline, Figtree body),
 * so the hero renders in its real typeface instead of swapping a moment after load.
 */
function preloadHeroFonts(): Plugin {
  const wanted = [/fraunces-latin-full-normal-.*\.woff2$/, /figtree-latin-wght-normal-.*\.woff2$/];
  return {
    name: "preload-hero-fonts",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        const files = Object.keys(ctx.bundle ?? {}).filter((f) => wanted.some((re) => re.test(f)));
        const tags = files
          .map((f) => `    <link rel="preload" href="/${f}" as="font" type="font/woff2" crossorigin />`)
          .join("\n");
        return tags ? html.replace("</title>", `</title>\n${tags}`) : html;
      }
    }
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), preloadHeroFonts()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) }
  },
  build: {
    outDir: "dist",
    sourcemap: false,
    target: "es2020",
    cssCodeSplit: true,
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (id.includes("firebase") || id.includes("@firebase")) {
            if (id.includes("firestore")) {
              return "vendor-firebase-firestore";
            }
            return "vendor-firebase-core";
          }
          if (/[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) {
            return "vendor-react";
          }
          if (/[\\/]node_modules[\\/](motion|framer-motion|motion-dom|motion-utils)[\\/]/.test(id)) {
            return "vendor-motion";
          }
          if (
            /[\\/]node_modules[\\/](@heroui|@react-aria|react-aria|react-aria-components|@react-stately|react-stately|@internationalized|@react-types|tailwind-variants|tailwind-merge)[\\/]/.test(
              id
            )
          ) {
            return "vendor-heroui";
          }
          if (id.includes("lucide-react")) {
            return "vendor-icons";
          }
          return undefined;
        }
      }
    }
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts"
  }
});
