// Builds a minified, older-WebView-friendly bundle into dist/ for the store apps. Run: npm run build
const esbuild = require('esbuild'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const root = path.join(__dirname, '..'), web = f => path.join(root, 'web', f), out = f => path.join(root, 'dist', f);
fs.rmSync(path.join(root, 'dist'), { recursive: true, force: true });
fs.mkdirSync(path.join(root, 'dist'));
const read = f => fs.readFileSync(web(f), 'utf8');
const TARGET = 'chrome55'; // match older Android 7 WebViews; runtime fallbacks cover unsupported CSS/layout features
const JS = ['data.js', 'data2.js', 'data3.js', 'data4.js', 'data5.js', 'supabase-config.js', 'auth.js', 'progress-sync.js', 'translate.js', 'app.js'], CSS = ['style.css', 'style2.css', 'style3.css', 'account.css'];
const js = esbuild.transformSync(JS.map(read).join('\n'), { minify: true, target: TARGET, charset: 'utf8' }).code;
const css = esbuild.transformSync(CSS.map(read).join('\n'), { loader: 'css', minify: true, target: TARGET }).code;
const sw = esbuild.transformSync(read('sw.js').replace(/const C='[^']*',A=\[[^\]]*\]/, "const C='lq-dist-v3',A=['/','/style.css','/app.js','/manifest.webmanifest','/icon-192.png','/icon-512.png','/icon.svg']"), { minify: true }).code;
const html = read('index.html').replace(/<link rel='stylesheet'[^>]*>\n?/g, '').replace(/<script src[^>]*><\/script>\n?/g, '')
  .replace('</head>', "<link rel='stylesheet' href='/style.css'>\n</head>").replace('</body>', "<script src='/app.js'></script>\n</body>");
fs.writeFileSync(out('app.js'), js); fs.writeFileSync(out('style.css'), css); fs.writeFileSync(out('sw.js'), sw); fs.writeFileSync(out('index.html'), html);
for (const f of ['manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'open-source.html']) fs.copyFileSync(web(f), out(f));
const size = files => files.reduce((n, f) => n + fs.statSync(f).size, 0);
const br = files => files.reduce((n, f) => n + zlib.brotliCompressSync(fs.readFileSync(f)).length, 0);
const src = fs.readdirSync(path.join(root, 'web')).filter(f => f != 'vercel.json').map(web), dst = fs.readdirSync(path.join(root, 'dist')).map(out);
const kb = n => (n / 1024).toFixed(1) + ' KB';
console.log(`web/  ${src.length} files  ${kb(size(src))} raw  ${kb(br(src))} brotli`);
console.log(`dist/ ${dst.length} files  ${kb(size(dst))} raw  ${kb(br(dst))} brotli`);
