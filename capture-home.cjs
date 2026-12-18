const fs = require('fs');
const http = require('http');

const PORT = 5173;
const CDP = 'http://localhost:9222';
const OUT = 'f:/veneth-studio-github/screenshots';
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

function get(path) {
  return new Promise((resolve, reject) => {
    http.get(CDP + path, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', reject);
  });
}

const WebSocket = globalThis.WebSocket;
let pageWs;
let seq = 0;
const pending = new Map();
const events = [];

function wsSend(method, params) {
  return new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    pageWs.send(JSON.stringify({ id, method, params }));
    setTimeout(() => reject(new Error('timeout ' + method)), 15000);
  });
}

async function main() {
  const targets = await get('/json/list');
  const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
  const wsUrl = pageTarget.webSocketDebuggerUrl;
  pageWs = new WebSocket(wsUrl);
  await new Promise((res) => (pageWs.onopen = res));
  pageWs.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) p.reject(msg.error);
      else p.resolve(msg.result);
    } else {
      events.push(msg);
    }
  };

  await wsSend('Page.enable', {});
  await wsSend('Runtime.enable', {});
  await wsSend('Emulation.setDeviceMetricsOverride', {
    mobile: false, width: 1440, height: 900, deviceScaleFactor: 1, screenWidth: 1440, screenHeight: 900
  });

  await wsSend('Page.navigate', { url: `http://localhost:${PORT}/index.html` });
  // wait for load
  await new Promise((res) => {
    const check = setInterval(() => {
      const loaded = events.some((e) => e.method === 'Page.loadEventFired');
      if (loaded) { clearInterval(check); res(); }
    }, 100);
    setTimeout(() => res(), 8000);
  });

  const captures = [
    { name: 'desktop', width: 1440, height: 900, mobile: false },
    { name: 'tablet', width: 768, height: 1024, mobile: true },
    { name: 'mobile', width: 390, height: 844, mobile: true },
  ];

  for (const cap of captures) {
    await wsSend('Emulation.setDeviceMetricsOverride', {
      mobile: cap.mobile, width: cap.width, height: cap.height, deviceScaleFactor: 1,
      screenWidth: cap.width, screenHeight: cap.height
    });
    await new Promise((r) => setTimeout(r, 600)); // settle layout
    const shot = await wsSend('Page.captureScreenshot', {
      format: 'png', quality: 90, captureBeyondViewport: true
    });
    fs.writeFileSync(`${OUT}/${cap.name}.png`, Buffer.from(shot.data, 'base64'));
    console.log('saved', cap.name, cap.width + 'x' + cap.height);
  }

  pageWs.close();
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
