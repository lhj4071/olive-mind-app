// Tiny proxy: forwards to Expo dev server on 8081, adds COOP/COEP headers (배포 netlify.toml 과 같게).
// /drug-img/* 는 식약처 약 사진 서버로 중계 (src/lib/drugImage.ts).
const http = require('http');
const https = require('https');
const COI = { 'cross-origin-embedder-policy': 'require-corp', 'cross-origin-opener-policy': 'same-origin' };
http.createServer((req, res) => {
  if (req.url.startsWith('/drug-img/')) {
    https.get('https://nedrug.mfds.go.kr/pbp/cmn/itemImageDownload/' + req.url.slice('/drug-img/'.length), (r) => {
      res.writeHead(r.statusCode, { 'content-type': r.headers['content-type'] || 'image/jpeg', ...COI });
      r.pipe(res);
    }).on('error', (e) => { res.writeHead(502); res.end(String(e)); });
    return;
  }
  const p = http.request({ host: 'localhost', port: 8081, path: req.url, method: req.method, headers: req.headers }, (r) => {
    res.writeHead(r.statusCode, { ...r.headers, ...COI });
    r.pipe(res);
  });
  p.on('error', (e) => { res.writeHead(502); res.end(String(e)); });
  req.pipe(p);
}).listen(8082, () => console.log('proxy on 8082'));
