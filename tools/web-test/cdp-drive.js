// Usage: node cdp-drive.js <steps.json>
// steps.json: { profile, width, height, steps: [ {go:url} | {wait:ms} | {click:"text"} | {clickNth:["text",n]}
//   | {type:["placeholder","value"]} | {shot:"file.png"} | {text:true} | {eval:"js"} | {resize:[w,h]} | {scroll:px} ] }
// Persistent profile keeps the login session between runs.
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const cfg = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const dir = path.dirname(path.resolve(process.argv[2]));
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9300 + Math.floor(Math.random() * 500);
let W = cfg.width || 430, H = cfg.height || 900;
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`,
  `--user-data-dir=${path.join(dir, cfg.profile || 'drive-prof')}`, `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  let targets;
  for (let i = 0; i < 50; i++) {
    try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (targets.length) break; } catch {}
    await sleep(200);
  }
  await sleep(1500); try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch {} console.log("TARGETS " + targets.filter((t) => t.type === "page" || t.type === "worker" || t.type === "shared_worker").map((t) => t.type + ":" + t.url.slice(0, 40)).join(" , "));
  const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
  let id = 0; const pending = {}; const logs = [];
  const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending[i] = res; ws.send(JSON.stringify({ id: i, method, params })); });
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pending[d.id]) { pending[d.id](d.result || d.error); delete pending[d.id]; return; }
    if (d.method === 'Runtime.consoleAPICalled' && (d.params.type === 'error' || (d.params.type === 'warning' && /sync|supabase|\[db\]/i.test(JSON.stringify(d.params.args)))))
      logs.push('[error] ' + d.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 500));
    if (d.method === 'Page.javascriptDialogOpening') { logs.push('[dialog:' + d.params.type + '] ' + d.params.message.replace(/\n/g,' / ')); ws.send(JSON.stringify({ id: ++id, method: 'Page.handleJavaScriptDialog', params: { accept: true } })); }
    if (d.method === 'Runtime.exceptionThrown')
      logs.push('[exception] ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).slice(0, 700));
    if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error')
      logs.push('[net] ' + d.params.entry.text.slice(0, 200) + ' ' + (d.params.entry.url || '').slice(0, 200));
  };
  await new Promise((r) => (ws.onopen = r));
  await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');
  if (cfg.init) await send('Page.addScriptToEvaluateOnNewDocument', { source: cfg.init });
  const metrics = () => send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 700 });
  await metrics();
  const evalv = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result?.value;
  const clickAt = async (x, y) => {
    for (const type of ['mousePressed', 'mouseReleased'])
      await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
  };
  // find the smallest visible element whose own text matches exactly
  const findText = (t, n = 0) => evalv(`(() => {
    const t = ${JSON.stringify(t)}; const out = [];
    for (const el of document.querySelectorAll('body *')) {
      const s = (el.innerText || '').trim();
      if (s !== t) continue;
      const r0 = el.getBoundingClientRect();
      if (r0.width === 0 || r0.height === 0) continue;
      if ([...el.children].some(c => (c.innerText || '').trim() === t)) continue;
      out.push(el);
    }
    const el = out[${n}];
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    if (r.y < 0 || r.y + r.height > innerHeight || !hit || !(el.contains(hit) || hit.contains(el))) {
      // off-screen: fire press events on the element itself (RN-web listens to pointer/mouse + click)
      const o = { bubbles: true, cancelable: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, pointerType: 'mouse', isPrimary: true, button: 0 };
      el.dispatchEvent(new PointerEvent('pointerdown', o)); el.dispatchEvent(new MouseEvent('mousedown', o));
      el.dispatchEvent(new PointerEvent('pointerup', o));   el.dispatchEvent(new MouseEvent('mouseup', o));
      el.dispatchEvent(new MouseEvent('click', o));
      return { dispatched: true };
    }
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  })()`);

  for (const st of cfg.steps) {
    const k = Object.keys(st)[0], v = st[k];
    if (k === 'go') { await send('Page.navigate', { url: v }); await sleep(4000); }
    else if (k === 'wait') await sleep(v);
    else if (k === 'resize') { [W, H] = v; await metrics(); await sleep(800); }
    else if (k === 'click' || k === 'clickNth') {
      const [t, n] = k === 'click' ? [v, 0] : v;
      const p = await findText(t, n);
      if (!p) { console.log(`! click: "${t}" not found`); continue; }
      if (!p.dispatched) await clickAt(p.x, p.y);
      await sleep(1200);
      console.log(`click "${t}"`);
    } else if (k === 'type') {
      const [ph, val] = v;
      const ok = await evalv(`(() => { const el = [...document.querySelectorAll('input,textarea')].find(e => e.placeholder === ${JSON.stringify(ph)}); if (!el) return false; el.focus(); return true; })()`);
      if (!ok) { console.log(`! type: placeholder "${ph}" not found`); continue; }
      await send('Input.insertText', { text: val }); await sleep(300);
    } else if (k === 'scroll') {
      await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: W / 2, y: H / 2, deltaX: 0, deltaY: v }); await sleep(800);
    } else if (k === 'shot') {
      const full = st.full !== false;
      let clip;
      if (full) {
        // grow viewport to the tallest scrollable content so the whole page is captured
        const h = await evalv(`Math.max(...[...document.querySelectorAll('*')].map(e => e.scrollHeight > e.clientHeight + 5 && getComputedStyle(e).overflowY !== 'visible' ? e.scrollHeight : 0), document.documentElement.scrollHeight)`);
        const hh = Math.min(Math.max(h || H, H), 6000);
        await send('Emulation.setDeviceMetricsOverride', { width: W, height: hh, deviceScaleFactor: 1, mobile: W < 700 });
        await sleep(900);
      }
      const s = await send('Page.captureScreenshot', { format: 'png', clip });
      fs.writeFileSync(path.join(dir, v), Buffer.from(s.data, 'base64'));
      if (full) { await metrics(); await sleep(300); }
      console.log(`shot ${v}`);
    } else if (k === 'text') console.log('TEXT ' + (await evalv('location.pathname + "\\n" + document.body.innerText.slice(0, 2500)')));
    else if (k === 'eval') console.log('EVAL ' + JSON.stringify(await evalv(v)));
  }
  console.log('LOGS\n' + [...new Set(logs)].join('\n'));
  ws.close(); chrome.kill(); setTimeout(() => process.exit(0), 500);
})().catch((e) => { console.error(e); chrome.kill(); process.exit(1); });
