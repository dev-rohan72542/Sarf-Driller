// Builds a single self-contained index.html from the files in src/.
// Usage: node build.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const src = join(root, 'src');

let html = await readFile(join(src, 'index.html'), 'utf8');

// Inline local stylesheets.
for (const match of [...html.matchAll(/[ \t]*<link rel="stylesheet" href="([^"]+)">\r?\n?/g)]) {
  const [tag, href] = match;
  if (/^https?:/i.test(href)) continue;
  const css = await readFile(join(src, href), 'utf8');
  html = html.replace(tag, () => `<style>\n${css}\n</style>\n`);
}

// Inline local scripts, preserving order.
for (const match of [...html.matchAll(/[ \t]*<script src="([^"]+)"><\/script>\r?\n?/g)]) {
  const [tag, srcPath] = match;
  if (/^https?:/i.test(srcPath)) continue;
  const js = await readFile(join(src, srcPath), 'utf8');
  html = html.replace(tag, () => `<script>\n${js.replace(/<\/script/gi, '<\\/script')}\n</script>\n`);
}

const banner = '<!-- Built with node build.mjs — edit files in src/ and rebuild. -->\n';
if (!html.includes('Built with node build.mjs')) html = html.replace('<!doctype html>', () => `<!doctype html>\n${banner}`);
await writeFile(join(root, 'index.html'), html, 'utf8');
console.log(`Built index.html (${(Buffer.byteLength(html) / 1024).toFixed(1)} KB)`);
