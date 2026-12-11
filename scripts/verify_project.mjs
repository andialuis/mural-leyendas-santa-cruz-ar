/**
 * Verificación automatizada de integridad (Cero dependencias externas).
 * Se ejecuta en local (`npm test`) y en GitHub Actions (.github/workflows/ci.yml).
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function assertExists(relPath) {
  const full = path.join(ROOT, relPath);
  assert.ok(fs.existsSync(full), `Falta archivo requerido: ${relPath}`);
}

console.log("1. Verificando archivos requeridos para GitHub y GitHub Pages...");
for (const reqFile of [
  ".nojekyll",
  ".gitattributes",
  ".editorconfig",
  ".gitignore",
  "index.html",
  "404.html",
  "privacidad.html",
  "robots.txt",
  "sitemap.xml",
  "manifest.webmanifest",
  "README.md",
  "CONTRIBUTING.md",
  "SECURITY.md",
  "LICENSE",
  "assets/targets.mind",
  "assets/escudo-cb.png",
  "assets/escudo-cb.webp",
  "assets/og-invitacion.jpg",
]) {
  assertExists(reqFile);
}

console.log("2. Verificando sintaxis de scripts JS propios...");
const ownJsFiles = [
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

console.log("3. Validando JSON de manifest.webmanifest...");
const manifest = JSON.parse(readText("manifest.webmanifest"));
assert.ok(manifest.name && manifest.short_name, "Manifest incompleto");
assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2, "Manifest sin iconos");
for (const icon of manifest.icons) {
  assertExists(icon.src.replace(/^\.\//, ""));
}

console.log("4. Verificando paridad DOM <-> JS <-> MURAL_LEYENDAS (21 obras)...");
const html = readText("index.html");
const htmlIds = new Set([...html.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]));
const appJs = readText("js/app.js");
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

console.log("5. Verificando catálogo 2.5D y sus 22 recortes WebP/PNG...");
const charsJs = readText("js/ar-characters-3d.js");
const filesFound = [...charsJs.matchAll(/file:\s*"([^"]+)"/g)].map((m) => m[1]);
assert.equal(filesFound.length, 22, "Se esperaban 22 elementos en CHARACTER_CATALOG");
for (const f of filesFound) {
  assertExists(`assets/personajes_png/${f}`);
  assertExists(`assets/personajes_webp/${f.replace(/\.png$/i, ".webp")}`);
}

console.log("6. Verificando candado de privacidad estudiantil y ausencia de secretos expuestos...");
assert.ok(
  appJs.includes("isStudentHologramVisible()") &&
    /function captureARPhoto\(\)\s*\{\s*if\s*\(isStudentHologramVisible\(\)\)/.test(appJs),
  "captureARPhoto debe bloquear fotos cuando hay un holograma estudiantil visible"
);
assert.ok(!appJs.includes("encodeGifFromFrames"), "No debe quedar lógica GIF obsoleta");

const secretScanFiles = [
  "index.html",
  "privacidad.html",
  "404.html",
  "css/styles.css",
  ...ownJsFiles,
];
for (const rel of secretScanFiles) {
  const txt = readText(rel);
  assert.ok(!/AIza[0-9A-Za-z_-]{20,}/.test(txt), `Posible API key expuesta en ${rel}`);
  assert.ok(!/AQ\.Ab[0-9A-Za-z_-]{20,}/.test(txt), `Posible token Gemini expuesto en ${rel}`);
}

console.log("VERIFICACION OK: 21 obras, 22 recortes PNG/WebP, 0 secretos y guardia de privacidad activa.");
