const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const A = 'file://' + path.join(__dirname, 'assets');
const LOGO = A + '/favicon.png';
const PHOTO = A + '/almacen1.jpg';
const OUT = '/Users/ainhoasanchisgomez/claude/publicaciones/posts/almacen-inteligente.png';

const C = { blanco:'#F5F7FA', grafito:'#0D0D0F', cian:'#00E5FF', verde:'#00FFA3', naranja:'#FF6B2C' };
const accent = C.verde;

const baseCSS = `
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1080px;overflow:hidden}
body{font-family:'Inter',sans-serif;position:relative;background:${C.grafito};color:${C.blanco}}
.photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center}
.grid-bg{position:absolute;inset:0;background-image:linear-gradient(rgba(0,229,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(0,229,255,.05) 1px,transparent 1px);background-size:54px 54px;z-index:2}
.glow{position:absolute;border-radius:50%;filter:blur(110px);opacity:.55;z-index:2}
.tag{display:inline-block;font-family:'IBM Plex Mono';font-size:20px;letter-spacing:3px;text-transform:uppercase;padding:10px 20px;border:1px solid ${accent}77;border-radius:100px;color:${accent};background:rgba(7,15,28,.5);backdrop-filter:blur(6px)}
.h1{font-family:'Space Grotesk';font-weight:700;line-height:1.02;letter-spacing:-1px;text-shadow:0 4px 30px rgba(0,0,0,.6);font-size:78px}
.sub{font-size:30px;color:#c4d2e2;margin-top:22px;text-shadow:0 2px 18px rgba(0,0,0,.6)}
.mono{font-family:'IBM Plex Mono'}
.card{backdrop-filter:blur(16px);background:rgba(10,20,38,.55);border:1px solid rgba(255,255,255,.14);border-radius:22px}
.z{position:relative;z-index:4}
.brand{position:absolute;bottom:46px;left:60px;display:flex;align-items:center;gap:14px;z-index:6}
.brand .logo{width:54px;height:54px;border-radius:13px;background:#fff;padding:6px;box-shadow:0 6px 22px rgba(0,0,0,.4)}
.brand .logo img{width:100%;height:100%;object-fit:contain}
.brand .name{font-family:'Space Grotesk';font-weight:700;font-size:28px;text-shadow:0 2px 14px rgba(0,0,0,.6)}
.brand .name b{color:${C.cian}}
.cta{position:absolute;right:60px;bottom:60px;z-index:6;display:inline-flex;align-items:center;gap:14px;padding:18px 28px;border-radius:100px;background:${accent};color:#04140b;font-family:'Space Grotesk';font-weight:700;font-size:24px;box-shadow:0 10px 40px ${accent}66}
.cta b{font-size:22px}
`;

const overlay = `<div style="position:absolute;inset:0;z-index:1;background:
  linear-gradient(158deg, rgba(6,13,26,.94) 0%, rgba(6,13,26,.78) 32%, rgba(6,13,26,.4) 58%, rgba(6,13,26,.92) 100%)"></div>
  <div style="position:absolute;inset:0;z-index:1;background:radial-gradient(circle at 18% 22%, ${accent}26, transparent 45%)"></div>`;
const brand = `<div class="brand"><div class="logo"><img src="${LOGO}"></div><div class="name">Logística<b>PYMES</b></div></div>`;

const chips = `<div class="z" style="position:absolute;left:60px;right:60px;top:600px;display:flex;gap:18px">
  ${[['Stock vivo','1.284 uds',C.verde],['Picking IA','24 rutas',C.cian],['Errores','0',C.naranja]].map(([t,v,c])=>`<div class="card" style="flex:1;padding:22px;text-align:center"><div class="mono" style="font-size:38px;font-weight:600;color:${c}">${v}</div><div style="font-size:20px;color:#9fb0c4;margin-top:4px">${t}</div></div>`).join('')}</div>`;

const body = `
  <img class="photo" src="${PHOTO}">
  ${overlay}
  <div class="grid-bg"></div>
  <div class="glow" style="width:520px;height:520px;background:${accent};top:-160px;left:-140px"></div>
  <div class="glow" style="width:380px;height:380px;background:${C.cian};bottom:-120px;right:-100px;opacity:.35"></div>
  <div class="z" style="position:absolute;top:80px;left:60px"><span class="tag">Almacén inteligente</span></div>
  <div class="z" style="position:absolute;top:170px;left:60px;width:900px">
    <div class="h1">Tu almacén debería<br>funcionar <span style="color:${accent}">solo</span>.</div>
    <div class="sub">Automatización, control y stock en tiempo real.</div>
  </div>
  ${chips}
  ${brand}`;

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${baseCSS}</style></head><body>${body}</body></html>`;

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless:'new', args:['--no-sandbox'] });
  const tmp = path.join(__dirname, '_render-almacen.html');
  fs.writeFileSync(tmp, html);
  const page = await browser.newPage();
  await page.setViewport({width:1080, height:1080, deviceScaleFactor:2});
  await page.goto('file://' + tmp, {waitUntil:'networkidle0'});
  await new Promise(r=>setTimeout(r,800));
  await page.screenshot({path:OUT});
  await browser.close();
  fs.unlinkSync(tmp);
  console.log('OK -> '+OUT);
})();
