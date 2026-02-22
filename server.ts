import express from "express";
import { createServer as createViteServer } from "vite";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // API Route to save RSS feed
  app.post("/api/save-rss", (req, res) => {
    const { rssContent } = req.body;
    if (!rssContent) {
      return res.status(400).json({ error: "No RSS content provided" });
    }

    const rssDir = path.join(__dirname, "rss");
    const rssPath = path.join(rssDir, "feed.rss");

    try {
      if (!fs.existsSync(rssDir)) {
        fs.mkdirSync(rssDir, { recursive: true });
      }
      fs.writeFileSync(rssPath, rssContent);
      console.log(`RSS feed saved to ${rssPath}`);
      res.json({ success: true, path: "/rss/feed.rss" });
    } catch (error) {
      console.error("Error saving RSS feed:", error);
      res.status(500).json({ error: "Failed to save RSS feed" });
    }
  });

  // Serve the rss directory statically
  app.use("/rss", express.static(path.join(__dirname, "rss")));

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // In production, serve the dist folder
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
