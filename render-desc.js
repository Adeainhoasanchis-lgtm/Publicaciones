const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const A = 'file://' + path.join(__dirname, 'assets');
const LOGO = A + '/favicon.png';
const PHOTO = 'file:///Users/ainhoasanchisgomez/Downloads/business-concept-with-copy-space-office-desk-table-with-pen-focus-analysis-chart-computer-notebook-cup-coffee-desk-vintage-tone-retro-filter-selective-focus.jpg';
const OUT = '/Users/ainhoasanchisgomez/claude/publicaciones/27-05/07-un-panel-descargas.png';

const C = { blanco:'#F5F7FA', grafito:'#0D0D0F', cian:'#00E5FF', verde:'#00FFA3', naranja:'#FF6B2C' };

const baseCSS = `
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1350px;overflow:hidden}
body{font-family:'Inter',sans-serif;position:relative;background:${C.grafito};color:${C.blanco}}
.photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:70% center}
.glow{position:absolute;border-radius:50%;filter:blur(100px);opacity:.5;z-index:2}
.tag{display:inline-block;font-family:'IBM Plex Mono';font-size:22px;letter-spacing:3px;text-transform:uppercase;padding:10px 20px;border:1px solid rgba(0,229,255,.45);border-radius:100px;color:${C.cian};background:rgba(7,15,28,.45);backdrop-filter:blur(6px)}
.h1{font-family:'Space Grotesk';font-weight:700;line-height:1.02;letter-spacing:-1px;text-shadow:0 4px 30px rgba(0,0,0,.55)}
.sub{font-size:34px;color:#c4d2e2;margin-top:26px;text-shadow:0 2px 18px rgba(0,0,0,.6)}
.mono{font-family:'IBM Plex Mono'}
.card{backdrop-filter:blur(16px);background:rgba(10,20,38,.55);border:1px solid rgba(255,255,255,.14);border-radius:24px}
.z{position:relative;z-index:4}
.brand{position:absolute;bottom:48px;left:64px;display:flex;align-items:center;gap:16px;z-index:6}
.brand .logo{width:60px;height:60px;border-radius:14px;background:#fff;padding:6px;box-shadow:0 6px 22px rgba(0,0,0,.4)}
.brand .logo img{width:100%;height:100%;object-fit:contain}
.brand .name{font-family:'Space Grotesk';font-weight:700;font-size:30px;letter-spacing:.3px;text-shadow:0 2px 14px rgba(0,0,0,.6)}
.brand .name b{color:${C.cian}}
`;

const accent = C.cian;
const overlay = `<div style="position:absolute;inset:0;z-index:1;background:
  linear-gradient(158deg, rgba(6,13,26,.96) 0%, rgba(6,13,26,.85) 34%, rgba(6,13,26,.55) 60%, rgba(6,13,26,.94) 100%)"></div>
  <div style="position:absolute;inset:0;z-index:1;background:radial-gradient(circle at 18% 22%, ${accent}22, transparent 45%)"></div>`;
const brand = `<div class="brand"><div class="logo"><img src="${LOGO}"></div><div class="name">Logística<b>PYMES</b></div></div>`;

const chips = `<div class="z" style="position:absolute;left:64px;right:64px;top:700px;display:flex;gap:20px">
  ${[['Entregas','98,4%',C.verde],['Flota','24/26',C.cian],['Incidencias','2',C.naranja]].map(([t,v,c])=>`<div class="card" style="flex:1;padding:24px;text-align:center"><div class="mono" style="font-size:44px;font-weight:600;color:${c}">${v}</div><div style="font-size:22px;color:#9fb0c4">${t}</div></div>`).join('')}</div>`;

const body = `
  <img class="photo" src="${PHOTO}">
  ${overlay}
  <div class="glow" style="width:560px;height:560px;background:${accent};top:-160px;left:-120px"></div>
  <div class="z" style="position:absolute;top:96px;left:64px"><span class="tag" style="border-color:${accent}77;color:${accent}">CRM + ERP + Logística</span></div>
  <div class="z" style="position:absolute;top:200px;left:64px;width:880px">
    <div class="h1" style="font-size:90px">Un solo panel.<br>Toda tu <span style="color:${accent}">operación</span>.</div>
    <div class="sub">CRM, ERP y logística hablando el mismo idioma.</div>
  </div>
  ${chips}
  ${brand}`;

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${baseCSS}</style></head><body>${body}</body></html>`;

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless:'new', args:['--no-sandbox'] });
  const tmp = path.join(__dirname, '_render-desc.html');
  fs.writeFileSync(tmp, html);
  const page = await browser.newPage();
  await page.setViewport({width:1080, height:1350, deviceScaleFactor:2});
  await page.goto('file://' + tmp, {waitUntil:'networkidle0'});
  await new Promise(r=>setTimeout(r,800));
  await page.screenshot({path:OUT});
  await browser.close();
  fs.unlinkSync(tmp);
  console.log('OK -> '+OUT);
})();
