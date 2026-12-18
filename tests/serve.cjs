// tiny static server for the tests (the pages need http for fetch)
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' };
module.exports = () => new Promise((ok) => {
  const s = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0].split('#')[0])); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': T[path.extname(f)] || 'text/plain' }); r.end(b); } }); });
  s.listen(0, '127.0.0.1', () => ok({ base: 'http://127.0.0.1:' + s.address().port + '/', close: () => s.close() }));
});
