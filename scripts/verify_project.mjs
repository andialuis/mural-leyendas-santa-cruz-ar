/**
 * Verificación automatizada de integridad, seguridad, accesibilidad, PWA y rendimiento (v2.22).
 * Cero dependencias externas. Se ejecuta en local (`npm test`) y en GitHub Actions (.github/workflows/ci.yml).
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const WORKER_DIR = path.resolve(ROOT, "..", "07_CLOUDFLARE_WORKER");

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function assertExists(relPath) {
  const full = path.join(ROOT, relPath);
  assert.ok(fs.existsSync(full), `Falta archivo requerido: ${relPath}`);
}

function walkFiles(dirPath) {
  const results = [];
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

// 0. Auto-saneamiento preventivo de desktop.ini dentro de .git/ (si Google Drive Desktop está activo en local)
const gitDir = path.join(ROOT, ".git");
if (fs.existsSync(gitDir) && fs.statSync(gitDir).isDirectory()) {
  let cleanedIni = 0;
  for (const f of walkFiles(gitDir)) {
    if (path.basename(f).toLowerCase() === "desktop.ini") {
      try {
        fs.chmodSync(f, 0o666);
      } catch (_) {}
      fs.unlinkSync(f);
      cleanedIni++;
    }
  }
  if (cleanedIni > 0) {
    console.log(`0. Auto-saneamiento Git: eliminados ${cleanedIni} archivos desktop.ini inyectados en .git/`);
  }
  execFileSync("git", ["fsck", "--no-dangling"], { cwd: ROOT, stdio: "pipe" });
}

console.log("1. Verificando archivos requeridos para GitHub y GitHub Pages...");
for (const reqFile of [
  ".nojekyll",
  ".gitattributes",
  ".editorconfig",
  ".gitignore",
  ".github/workflows/ci.yml",
  ".github/dependabot.yml",
  ".github/PULL_REQUEST_TEMPLATE.md",
  ".github/ISSUE_TEMPLATE/bug_report.yml",
  "index.html",
  "404.html",
  "privacidad.html",
  "sw.js",
  "scripts/dev_server.py",
  "robots.txt",
  "sitemap.xml",
  "manifest.webmanifest",
  "README.md",
  "CONTRIBUTING.md",
  "SECURITY.md",
  "LICENSE",
  "assets/targets.mind",
  "assets/escudo-cb.png",
  "assets/og-invitacion.jpg",
  "assets/icon-192.png",
  "assets/icon-512.png",
  "assets/icon-maskable-192.png",
  "assets/icon-maskable-512.png",
]) {
  assertExists(reqFile);
}
assert.ok(
  !fs.existsSync(path.join(ROOT, ".github/ISSUE_TEMPLATE/bug_report.md")),
  "No debe existir bug_report.md con YAML sin frontmatter (usar bug_report.yml)"
);

console.log("2. Verificando sintaxis de scripts JS propios...");
const ownJsFiles = [
  "sw.js",
  "js/leyendas-data.js",
  "js/ar-components.js",
  "js/ar-characters-3d.js",
  "js/frame-renderer.js",
  "js/photo-animator.js",
  "js/app.js",
];
for (const rel of ownJsFiles) {
  execFileSync(process.execPath, ["--check", path.join(ROOT, rel)], { stdio: "inherit" });
}

console.log("3. Validando JSON de manifest.webmanifest y separación purpose any/maskable...");
const pkg = JSON.parse(readText("package.json"));
const appVersion = pkg.version.split(".").slice(0, 2).join(".");
const manifest = JSON.parse(readText("manifest.webmanifest"));
assert.ok(manifest.name && manifest.short_name, "Manifest incompleto");
assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 4, "Manifest debe declarar iconos any y maskable");
for (const icon of manifest.icons) {
  const cleanIconPath = icon.src.split("?")[0].replace(/^\.\//, "");
  assertExists(cleanIconPath);
  assert.ok(
    icon.src.endsWith(`?v=${appVersion}`),
    `Cada ícono en manifest.webmanifest debe incluir ?v=${appVersion}: ${icon.src}`
  );
  assert.ok(
    icon.purpose === "any" || icon.purpose === "maskable",
    `Evitar mezclar 'any maskable' en el mismo icono: ${icon.src}`
  );
}

console.log("4. Verificando paridad DOM <-> JS <-> SW <-> MURAL_LEYENDAS (21 obras), WebGL y CSP...");
const html = readText("index.html");
const privHtml = readText("privacidad.html");
const notFoundHtml = readText("404.html");
const appJs = readText("js/app.js");
const arCompJs = readText("js/ar-components.js");
const frameJs = readText("js/frame-renderer.js");
const swTxt = readText("sw.js");

// Validar renderer A-Frame con ';' (nunca comas) y parche WebGL preserveDrawingBuffer real en ar-components.js
const rendererAttr = html.match(/\brenderer="([^"]+)"/);
assert.ok(rendererAttr, "Falta atributo renderer en <a-scene>");
assert.ok(!rendererAttr[1].includes(","), `El atributo renderer en <a-scene> no debe usar comas: ${rendererAttr[1]}`);
assert.ok(
  arCompJs.includes("__muralPreservePatched") && /preserveDrawingBuffer:\s*true/.test(arCompJs),
  "ar-components.js debe garantizar preserveDrawingBuffer: true sobre .a-canvas"
);

// Validar preload="none" en #mural-video para evitar descarga de .mp4 en arranque
assert.ok(
  /<video[\s\S]*?id="mural-video"[\s\S]*?preload="none"/i.test(html),
  '#mural-video debe usar preload="none" para no consumir datos antes de detectar un holograma'
);

// Validar CSP en las 3 páginas HTML y hash SHA-256 exacto en 404.html
for (const [label, doc] of [
  ["index.html", html],
  ["privacidad.html", privHtml],
  ["404.html", notFoundHtml],
]) {
  assert.ok(
    /http-equiv=["']Content-Security-Policy["']/i.test(doc),
    `Falta meta Content-Security-Policy en ${label}`
  );
}
assert.ok(!notFoundHtml.includes('href="/mural-leyendas-santa-cruz-ar/'), "404.html no debe tener href absoluto fijo");
const script404Match = notFoundHtml.match(/<script>([\s\S]*?)<\/script>/);
if (script404Match) {
  const expectedSha = crypto.createHash("sha256").update(script404Match[1], "utf8").digest("base64");
  assert.ok(
    notFoundHtml.includes(`'sha256-${expectedSha}'`),
    `El hash CSP sha256 de 404.html no coincide con su <script> inline (esperado sha256-${expectedSha})`
  );
}

// Validar dinámicamente que todo parámetro ?v=X.Y (excepto vendors 1.5.0 / 1.2.5) coincida con appVersion
assert.ok(appJs.includes(`appVersion: "${appVersion}"`), `app.js debe declarar appVersion: "${appVersion}"`);
const ALLOWED_VENDOR_VERSIONS = new Set(["1.5.0", "1.2.5"]);
for (const [label, content] of [
  ["index.html", html],
  ["manifest.webmanifest", readText("manifest.webmanifest")],
  ["sw.js", swTxt],
  ["js/app.js", appJs],
  ["js/frame-renderer.js", frameJs],
]) {
  for (const m of content.matchAll(/\?v=([0-9]+(?:\.[0-9]+)+)/g)) {
    const ver = m[1];
    assert.ok(
      ver === appVersion || ALLOWED_VENDOR_VERSIONS.has(ver),
      `Versión ?v=${ver} desfasada en ${label} (esperado ?v=${appVersion})`
    );
  }
}

// Evaluar constantes del Service Worker y auditar existencia + paridad de CORE_ASSETS
assert.ok(
  swTxt.includes(`mural-ar-scz-v${appVersion}`),
  `sw.js debe usar CACHE_NAME mural-ar-scz-v${appVersion}`
);
assert.ok(
  swTxt.includes('req.headers.has("range")') && swTxt.includes('.endsWith(".mp4")'),
  "sw.js debe excluir peticiones Range y .mp4 para compatibilidad de video en iOS Safari"
);
assert.ok(
  swTxt.includes("offlineFallbackResponse") && !swTxt.includes(".catch(() => cached)"),
  "sw.js jamás debe devolver cached (potencialmente undefined) directamente en un catch offline"
);

const swSandbox = {
  self: {
    addEventListener: () => {},
    skipWaiting: () => {},
    clients: { claim: () => {} },
    location: { origin: "https://andialuis.github.io" },
  },
  caches: {},
  Response: class {},
  URL,
};
vm.runInNewContext(`${swTxt}\nthis.__CORE_ASSETS__ = CORE_ASSETS;`, swSandbox);
const swCoreAssets = Array.from(swSandbox.__CORE_ASSETS__ || []);
assert.ok(swCoreAssets.length >= 18, "CORE_ASSETS en sw.js parece incompleto");
const swCoreSet = new Set(swCoreAssets);

for (const assetUrl of swCoreAssets) {
  const cleanRel = assetUrl.split("?")[0].replace(/^\.\//, "");
  if (cleanRel === "") continue;
  assertExists(cleanRel);
}
for (const icon of manifest.icons) {
  assert.ok(swCoreSet.has(icon.src), `El ícono ${icon.src} de manifest.webmanifest debe estar en CORE_ASSETS de sw.js`);
}
for (const m of html.matchAll(/(?:src|href)=["'](\.\/[^"']+)["']/g)) {
  const ref = m[1];
  if (ref.endsWith(".mp4") || ref.includes(".mp4?")) continue;
  if (ref === "./privacidad.html") continue;
  assert.ok(swCoreSet.has(ref), `El recurso ${ref} de index.html debe figurar con igual URL en CORE_ASSETS de sw.js`);
}

const htmlIds = new Set([...html.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]));
const missingIds = [...appJs.matchAll(/getElementById\(["']([^"']+)["']\)/g)]
  .map((m) => m[1])
  .filter((id) => !htmlIds.has(id));
assert.deepEqual(missingIds, [], `IDs faltantes en index.html: ${missingIds.join(", ")}`);

const sandbox = { window: {} };
vm.runInNewContext(readText("js/leyendas-data.js"), sandbox);
const leyendas = Array.from(sandbox.window.MURAL_LEYENDAS || []);
assert.equal(leyendas.length, 21, "MURAL_LEYENDAS debe contener exactamente 21 obras");

const indices = leyendas.map((o) => Number(o.targetIndex)).sort((a, b) => a - b);
assert.deepEqual(
  indices,
  Array.from({ length: 21 }, (_, i) => i),
  "targetIndex debe cubrir 0..20 sin duplicados ni vacíos"
);

for (const item of leyendas) {
  assert.ok(htmlIds.has(`mural-target-${item.targetIndex}`), `Falta #mural-target-${item.targetIndex} en HTML`);
  if (item.imagen) assertExists(item.imagen.replace(/^\.\//, ""));
  if (item.videoSrc) assertExists(item.videoSrc.replace(/^\.\//, ""));
}

console.log("5. Verificando catálogo 2.5D (22 recortes WebP/PNG) y ausencia de activos huérfanos en assets/...");
const charsJs = readText("js/ar-characters-3d.js");
assert.ok(!charsJs.includes('toDataURL("image/webp")'), "No usar canvas.toDataURL('image/webp') (falla en iOS Safari)");
const filesFound = [...charsJs.matchAll(/file:\s*"([^"]+)"/g)].map((m) => m[1]);
assert.equal(filesFound.length, 22, "Se esperaban 22 elementos en CHARACTER_CATALOG");
for (const f of filesFound) {
  assertExists(`assets/personajes_png/${f}`);
  assertExists(`assets/personajes_webp/${f.replace(/\.png$/i, ".webp")}`);
}

const runtimeBlob = [
  html,
  privHtml,
  notFoundHtml,
  readText("manifest.webmanifest"),
  readText("css/styles.css"),
  ...ownJsFiles.map(readText),
].join("\n");

for (const fullAsset of walkFiles(path.join(ROOT, "assets"))) {
  const baseName = path.basename(fullAsset);
  if (baseName === "README.md" || baseName.toLowerCase() === "desktop.ini") continue;
  const relPosix = path.relative(ROOT, fullAsset).split(path.sep).join("/");
  const stemPng = baseName.replace(/\.webp$/i, ".png");
  const isReferenced =
    runtimeBlob.includes(baseName) ||
    runtimeBlob.includes(relPosix) ||
    (relPosix.startsWith("assets/personajes_webp/") && runtimeBlob.includes(stemPng));
  assert.ok(isReferenced, `Activo huérfano no referenciado en runtime: ${relPosix}`);
}

console.log("6. Verificando candado de privacidad estudiantil, alcance legal Ley 548 y escaneo de secretos...");
assert.ok(
  appJs.includes("isStudentHologramVisible()") &&
    /function captureARPhoto\(\)\s*\{\s*if\s*\(isStudentHologramVisible\(\)\)/.test(appJs),
  "captureARPhoto debe bloquear fotos cuando hay un holograma estudiantil visible"
);
assert.ok(!appJs.includes("encodeGifFromFrames"), "No debe quedar lógica GIF obsoleta");

const licenseTxt = readText("LICENSE");
assert.ok(
  licenseTxt.includes("Ley N.º 548") && licenseTxt.includes("assets/videos/alpha/*.mp4"),
  "LICENSE debe excluir expresamente los videos estudiantiles bajo la Ley N.º 548"
);

const secretPatterns = [
  { name: "Google API Key", rx: /AIza[0-9A-Za-z_-]{20,}/ },
  { name: "Gemini Token", rx: /AQ\.Ab[0-9A-Za-z_-]{20,}/ },
  { name: "OpenAI/Generic sk- Key", rx: /\bsk-[0-9A-Za-z_-]{20,}/ },
  { name: "GitHub PAT", rx: /\b(ghp_[0-9A-Za-z]{30,}|github_pat_[0-9A-Za-z_]{40,})\b/ },
];

const secretScanFiles = [
  "index.html",
  "privacidad.html",
  "404.html",
  "css/styles.css",
  "README.md",
  "SECURITY.md",
  "CONTRIBUTING.md",
  ...ownJsFiles,
];
for (const rel of secretScanFiles) {
  const txt = readText(rel);
  for (const pat of secretPatterns) {
    assert.ok(!pat.rx.test(txt), `Posible credencial (${pat.name}) expuesta en ${rel}`);
  }
}

// 7. Si existe ../07_CLOUDFLARE_WORKER en el monorepo local, validar su sintaxis, wrangler.jsonc y secretos
const workerJsPath = path.join(WORKER_DIR, "worker.js");
if (fs.existsSync(workerJsPath)) {
  console.log("7. Verificando proxy serverless en ../07_CLOUDFLARE_WORKER/...");
  execFileSync(process.execPath, ["--check", workerJsPath], { stdio: "inherit" });
  const workerTxt = fs.readFileSync(workerJsPath, "utf8");
  for (const pat of secretPatterns) {
    assert.ok(!pat.rx.test(workerTxt), `Posible credencial (${pat.name}) expuesta en worker.js`);
  }
  assert.ok(workerTxt.includes("class QuotaCoordinator"), "worker.js debe exportar QuotaCoordinator Durable Object");
  assert.ok(
    workerTxt.includes(`version: "${appVersion}"`),
    `worker.js /health debe reportar version: "${appVersion}"`
  );
  assert.ok(!workerTxt.includes("await request.text()"), "worker.js no debe usar request.text() sin cota de stream");

  const wranglerPath = path.join(WORKER_DIR, "wrangler.jsonc");
  assert.ok(fs.existsSync(wranglerPath), "Falta wrangler.jsonc en 07_CLOUDFLARE_WORKER/");
  const wranglerRaw = fs.readFileSync(wranglerPath, "utf8").replace(/^\s*\/\/.*$/gm, "");
  const wranglerCfg = JSON.parse(wranglerRaw);
  assert.ok(wranglerCfg.compatibility_date, "wrangler.jsonc debe definir compatibility_date");
  assert.equal(wranglerCfg.observability?.enabled, true, "wrangler.jsonc debe activar observability.enabled");
  assert.equal(
    wranglerCfg.observability?.traces?.enabled,
    true,
    "wrangler.jsonc debe activar observability.traces.enabled"
  );
  assert.equal(
    wranglerCfg.preview_urls,
    false,
    "wrangler.jsonc debe desactivar preview_urls públicas por defecto"
  );
}

console.log(
  `VERIFICACION OK (v${appVersion}): 21 obras, 22 recortes PNG/WebP, SW PWA Cache-First, CSP + SHA-256 válidos, 0 activos huérfanos, 0 secretos y guardia Ley 548 activa.`
);
