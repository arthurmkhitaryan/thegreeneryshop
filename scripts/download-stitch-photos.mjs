/**
 * Extracts lh3.googleusercontent.com image URLs from design/stitch/html/*.html
 * and downloads them to design/stitch/photos/ + writes manifest.json
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const htmlDir = path.join(root, "design/stitch/html");
const outDir = path.join(root, "design/stitch/photos");

const urls = [];
const seen = new Set();

function collectFromFile(filePath) {
  const content = fs.readFileSync(filePath, "utf8");
  const re = /src="(https:\/\/lh3\.googleusercontent\.com[^"]+)"/g;
  let m;
  while ((m = re.exec(content))) {
    const u = m[1];
    if (!seen.has(u)) {
      seen.add(u);
      urls.push(u);
    }
  }
}

if (!fs.existsSync(htmlDir)) {
  console.error("Missing folder:", htmlDir);
  process.exit(1);
}

for (const f of fs.readdirSync(htmlDir)) {
  if (f.endsWith(".html")) {
    collectFromFile(path.join(htmlDir, f));
  }
}

fs.mkdirSync(outDir, { recursive: true });

const manifest = [];

for (let i = 0; i < urls.length; i++) {
  const url = urls[i];
  const name = `photo-${String(i + 1).padStart(3, "0")}.jpg`;
  const filePath = path.join(outDir, name);
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; PlantShopAssetBot/1.0; +https://localhost)",
      },
    });
    if (!res.ok) {
      console.error("FAIL", res.status, url.slice(0, 80));
      manifest.push({ file: name, url, error: res.status });
      continue;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(filePath, buf);
    console.log("OK", name, buf.length, "bytes");
    manifest.push({ file: name, url, bytes: buf.length });
  } catch (e) {
    console.error("ERR", url.slice(0, 60), e.message);
    manifest.push({ file: name, url, error: String(e) });
  }
}

fs.writeFileSync(
  path.join(outDir, "manifest.json"),
  JSON.stringify({ generated: new Date().toISOString(), count: urls.length, items: manifest }, null, 2),
  "utf8",
);
console.log("Done.", urls.length, "unique URLs →", outDir);
