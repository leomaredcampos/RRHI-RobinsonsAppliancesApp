// server.js
import https from "https";
import fs from "fs";
import next from "next";
import path from "path";
import { fileURLToPath } from "url";

// Allow self-signed certs (para sa backend proxy)
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

// Path sa self-signed certificate
const keyPath = path.join(__dirname, "cert", "key.pem");
const certPath = path.join(__dirname, "cert", "cert.pem");

if (!fs.existsSync(keyPath) || !fs.existsSync(certPath)) {
  console.error("❌ Certificate files not found!");
  console.error(`Looking for: ${keyPath} and ${certPath}`);
  process.exit(1);
}

const httpsOptions = {
  key: fs.readFileSync(keyPath),
  cert: fs.readFileSync(certPath),
};

const PORT = process.env.PORT || 5001;
const HOST = "0.0.0.0";

app.prepare().then(() => {
  const server = https.createServer(httpsOptions, (req, res) => {
    handle(req, res);
  });

  server.listen(PORT, HOST, (err) => {
    if (err) throw err;
    console.log(`✅ Next.js HTTPS dev server running at https://0.0.0.0:${PORT}`);
    console.log(`📱 Access from network: https://192.168.100.6:${PORT}`);
  });

  server.on("error", (err) => {
    console.error("❌ Server error:", err);
  });
}).catch((err) => {
  console.error("❌ Failed to prepare app:", err);
  process.exit(1);
});
