import express from "express";
import next from "next";

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

async function startServer() {
  try {
    await app.prepare();
    const server = express();

    // Disable X-Powered-By header for security
    server.disable('x-powered-by');

    server.use((req, res, nextFn) => {
      res.setHeader("X-Frame-Options", "DENY");
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("X-XSS-Protection", "1; mode=block");
      nextFn();
    });

    server.get("/api/health", (req, res) => {
      res.json({ status: "ok" });
    });

    server.all("*", (req, res) => handle(req, res));

    const port = process.env.PORT || 3000;
    server.listen(port, "0.0.0.0", () => {
      console.log(`🚀 Server ready at http://0.0.0.0:${port}`);
    });
  } catch (err) {
    console.error("❌ Error starting server:", err);
    process.exit(1);
  }
}

startServer();
