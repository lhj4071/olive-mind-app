// Tiny proxy: forwards to Expo dev server on 8081, adds COOP/COEP headers.
const http = require('http');
http.createServer((req, res) => {
  const p = http.request({ host: 'localhost', port: 8081, path: req.url, method: req.method, headers: req.headers }, (r) => {
    const h = { ...r.headers,
      'cross-origin-embedder-policy': 'credentialless',
      'cross-origin-opener-policy': 'same-origin' };
    res.writeHead(r.statusCode, h);
    r.pipe(res);
  });
  p.on('error', (e) => { res.writeHead(502); res.end(String(e)); });
  req.pipe(p);
}).listen(8082, () => console.log('proxy on 8082'));
