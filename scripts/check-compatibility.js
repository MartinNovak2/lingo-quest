// Lightweight regression checks for the oldest supported Android WebView target.
const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');

const root = path.join(__dirname, '..');
const web = name => fs.readFileSync(path.join(root, 'web', name), 'utf8');
const jsFiles = ['data.js', 'data2.js', 'data3.js', 'data4.js', 'data5.js', 'supabase-config.js', 'auth.js', 'progress-sync.js', 'app.js'];
const cssFiles = ['style.css', 'style2.css', 'style3.css', 'account.css'];

for (const name of jsFiles) {
  esbuild.transformSync(web(name), { loader: 'js', target: 'chrome55' });
}
for (const name of cssFiles) {
  esbuild.transformSync(web(name), { loader: 'css', target: 'chrome55' });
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
if (!sw.includes("r.method!=='GET'") || !sw.includes("new URL(r.url).origin!==self.location.origin")) throw new Error('Service worker must ignore non-GET and cross-origin requests.');
if (!sw.includes("'/icon-512.png'")) throw new Error('Service worker should cache the 512px app icon.');
if (!html.includes("<script src='/data5.js'></script>") || !sw.includes("'/data5.js'")) throw new Error('Latest Slovenian course data must load and be precached.');
const build = fs.readFileSync(path.join(root, 'scripts', 'build.js'), 'utf8');
if (!build.includes("const TARGET = 'chrome55'")) throw new Error('Native app bundle must target older Android WebViews.');
if (!build.includes("'lq-dist-v3'")) throw new Error('Built app service-worker cache must be versioned.');
if (build.includes("'/auth.js'") || build.includes("'/progress-sync.js'")) throw new Error('Built service worker must not cache scripts bundled into app.js.');
if (css.includes('color-mix(')) throw new Error('Avoid color-mix(), which is unavailable in older Android WebViews.');

const manifest = JSON.parse(web('manifest.webmanifest'));
if (!manifest.start_url || !manifest.scope || !manifest.icons || !manifest.icons.length) throw new Error('PWA manifest is incomplete.');
if (!build.includes("'open-source.html'")) throw new Error('Static open-source page must be included in the production bundle.');


if (!web('interface-i18n.js').includes('count<350') || !web('interface-i18n.js').includes("if(r.type==='childList')")) throw new Error('Dev interface localization must scan full screens and observe dynamic tool output.');

console.log('Phone compatibility checks passed (Chrome 55 syntax/CSS target and legacy layout fallbacks).');
