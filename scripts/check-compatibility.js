// Lightweight regression checks for the oldest supported Android WebView target.
const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');

const root = path.join(__dirname, '..');
const web = name => fs.readFileSync(path.join(root, 'web', name), 'utf8');
const jsFiles = ['data.js', 'data2.js', 'data3.js', 'data4.js', 'supabase-config.js', 'auth.js', 'progress-sync.js', 'app.js'];
const cssFiles = ['style.css', 'style2.css', 'style3.css', 'account.css'];

for (const name of jsFiles) {
  esbuild.transformSync(web(name), { loader: 'js', target: 'chrome61' });
}
for (const name of cssFiles) {
  esbuild.transformSync(web(name), { loader: 'css', target: 'chrome61' });
}

const html = web('index.html');
const css = cssFiles.map(web).join('\n');
const app = web('app.js');
const sw = web('sw.js');

if (!html.includes("<script src='/progress-sync.js'></script>")) throw new Error('Progress sync script is missing.');
if (!html.includes("<script src='/auth.js'></script>")) throw new Error('Auth bootstrap script is missing.');
if (html.includes('cdn.jsdelivr.net/npm/@supabase')) throw new Error('Supabase SDK must not load during guest startup.');
if (!css.includes('.nogap') || !app.includes("row-gap:1px")) throw new Error('Flex-gap fallback for older WebViews is missing.');
if (!css.includes('.nogridgap') || !app.includes("gridTemplateColumns='1fr'")) throw new Error('Grid-gap fallback for older WebViews is missing.');
if (!css.includes('@supports not (aspect-ratio:3/4)')) throw new Error('Video aspect-ratio fallback is missing.');
if (!css.includes('@supports not (background:conic-gradient(red,blue))')) throw new Error('Progress-ring fallback is missing.');
if (!sw.includes("if(e.request.method!='GET')return")) throw new Error('Service worker must ignore non-GET requests.');

const manifest = JSON.parse(web('manifest.webmanifest'));
if (!manifest.start_url || !manifest.scope || !manifest.icons || !manifest.icons.length) throw new Error('PWA manifest is incomplete.');

console.log('Phone compatibility checks passed (Chrome 61 syntax/CSS target and legacy layout fallbacks).');
