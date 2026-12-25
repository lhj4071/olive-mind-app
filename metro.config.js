const https = require('https');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// expo-sqlite 웹 지원: .wasm 파일을 정적 에셋으로 처리
config.resolver.assetExts.push('wasm');

// SharedArrayBuffer 활성화에 필요한 교차 출처 격리 헤더 (wa-sqlite 요구사항).
// 배포(netlify.toml)와 같게: COEP require-corp (credentialless 는 iPhone Safari 미지원),
// 약 사진은 /drug-img/… 로 식약처 서버를 중계 (src/lib/drugImage.ts).
const originalEnhanceMiddleware = config.server?.enhanceMiddleware;
config.server = {
  ...config.server,
  enhanceMiddleware: (middleware) => {
    const base = originalEnhanceMiddleware
      ? originalEnhanceMiddleware(middleware)
      : middleware;
    return (req, res, next) => {
      if (req.url && req.url.startsWith('/drug-img/')) {
        https.get('https://nedrug.mfds.go.kr/pbp/cmn/itemImageDownload/' + req.url.slice('/drug-img/'.length), (r) => {
          res.writeHead(r.statusCode || 502, { 'Content-Type': r.headers['content-type'] || 'image/jpeg' });
          r.pipe(res);
        }).on('error', () => { res.statusCode = 502; res.end(); });
        return;
      }
      res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
      res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
      base(req, res, next);
    };
  },
};

module.exports = config;
