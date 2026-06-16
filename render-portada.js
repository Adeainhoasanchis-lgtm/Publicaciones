const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const A = 'file://' + path.join(__dirname, 'assets');
const LOGO = A + '/favicon.png';

const C = { azul:'#0A1F44', grafito:'#0D0D0F', blanco:'#F5F7FA',
  cian:'#00E5FF', verde:'#00FFA3', naranja:'#FF6B2C' };

const accent = C.cian;
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden}
body{font-family:'Inter',sans-serif;position:relative;background:${C.grafito};color:${C.blanco}}
.photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.grid-bg{position:absolute;inset:0;background-image:linear-gradient(rgba(0,229,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(0,229,255,.05) 1px,transparent 1px);background-size:60px 60px;z-index:2}
.glow{position:absolute;border-radius:50%;filter:blur(120px);opacity:.5;z-index:2;width:640px;height:640px;background:${accent};top:-180px;left:-140px}
.tag{display:inline-block;font-family:'IBM Plex Mono';font-size:26px;letter-spacing:4px;text-transform:uppercase;padding:12px 24px;border:1px solid ${accent}88;border-radius:100px;color:${accent};background:rgba(7,15,28,.45);backdrop-filter:blur(6px)}
.h1{font-family:'Space Grotesk';font-weight:700;line-height:1.02;letter-spacing:-1.5px;font-size:124px;text-shadow:0 4px 34px rgba(0,0,0,.6)}
.sub{font-size:42px;color:#c4d2e2;margin-top:34px;text-shadow:0 2px 18px rgba(0,0,0,.7);max-width:900px}
.brand{position:absolute;bottom:80px;left:72px;display:flex;align-items:center;gap:20px;z-index:6}
.brand .logo{width:88px;height:88px;border-radius:18px;background:#fff;padding:9px;box-shadow:0 6px 22px rgba(0,0,0,.4)}
.brand .logo img{width:100%;height:100%;object-fit:contain}
.brand .name{font-family:'Space Grotesk';font-weight:700;font-size:44px;letter-spacing:.3px;text-shadow:0 2px 14px rgba(0,0,0,.6)}
.brand .name b{color:${accent}}
.z{position:relative;z-index:4}
</style></head><body>
<img class="photo" src="${A}/almacen1.jpg">
<div style="position:absolute;inset:0;z-index:1;background:linear-gradient(158deg, rgba(6,13,26,.94) 0%, rgba(6,13,26,.78) 32%, rgba(6,13,26,.45) 58%, rgba(6,13,26,.95) 100%)"></div>
<div style="position:absolute;inset:0;z-index:1;background:radial-gradient(circle at 20% 22%, ${accent}22, transparent 45%)"></div>
<div class="grid-bg"></div>
<div class="glow"></div>
<div class="z" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:960px;text-align:center">
  <span class="tag">Logística con IA</span>
  <div class="h1" style="margin-top:40px">Digitaliza<br>tu <span style="color:${accent}">logística</span></div>
  <div class="sub" style="margin-left:auto;margin-right:auto">La tecnología de las grandes, a la medida de tu pyme.</div>
</div>
<div class="brand"><div class="logo"><img src="${LOGO}"></div><div class="name">Logística<b>PYMES</b></div></div>
</body></html>`;

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless:'new', args:['--no-sandbox'] });
  const tmp = path.join(__dirname, '_portada-tmp.html');
  fs.writeFileSync(tmp, html);
  const page = await browser.newPage();
  await page.setViewport({width:1080, height:1920, deviceScaleFactor:2});
  await page.goto('file://' + tmp, {waitUntil:'networkidle0'});
  await new Promise(r=>setTimeout(r,600));
  const out = path.join(process.env.HOME, 'Desktop', 'portada.png');
  await page.screenshot({path: out});
  await page.close();
  await browser.close();
  try { fs.unlinkSync(tmp); } catch(_){}
  console.log('OK ->', out);
})();
