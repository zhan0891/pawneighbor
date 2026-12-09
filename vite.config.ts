import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Local-only: lets the presentation page save edits to the script file.
// `apply: "serve"` means it exists in `vite` dev only, never in the GitHub Pages build.
function scriptEditor(): Plugin {
  const file = fileURLToPath(new URL("./src/data/presentation-script.md", import.meta.url));
  return {
    name: "pawneighbor-script-editor",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use("/__save-script", (req, res) => {
        if (req.method !== "POST") {
          res.statusCode = 405;
          res.end();
          return;
        }
        let body = "";
        req.on("data", (c) => (body += c));
        req.on("end", () => {
          try {
            const { text } = JSON.parse(body) as { text: string };
            if (typeof text !== "string" || !text.includes("## ")) throw new Error("bad script");
            writeFileSync(file, text);
            res.end("ok");
          } catch {
            res.statusCode = 400;
            res.end("invalid");
          }
        });
      });
    },
  };
}

// GitHub Pages serves the site from /<repo>/. Override with BASE_PATH if needed.
export default defineConfig({
  base: process.env.BASE_PATH ?? "/pawneighbor/",
  plugins: [react(), tailwindcss(), scriptEditor()],
});
