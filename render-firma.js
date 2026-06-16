const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const A = 'file://' + path.join(__dirname, 'assets');
const LOGO = A + '/logo-lp.png';
const OUT_DIR = '/Users/ainhoasanchisgomez/claude/firma';
const OUT_PNG = OUT_DIR + '/firma-ainhoa.png';
const OUT_HTML = OUT_DIR + '/firma-ainhoa.html';

const W = 640, H = 200;

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;background:#fff;font-family:'Inter',sans-serif;color:#0D0D0F}
.sig{display:flex;align-items:center;gap:22px;padding:22px 24px;height:${H}px}
.logo-box{width:140px;height:120px;display:flex;align-items:center;justify-content:center;flex:none}
.logo-box img{width:100%;height:100%;object-fit:contain}
.divider{width:2px;height:120px;background:linear-gradient(180deg,#00E5FF 0%,#00FFA3 100%);border-radius:2px;flex:none}
.info{flex:1}
.name{font-family:'Space Grotesk';font-weight:700;font-size:24px;letter-spacing:-.3px;color:#0A1F44;line-height:1.05}
.role{font-size:10px;color:#5a6878;margin-top:4px;letter-spacing:1.5px;text-transform:uppercase;font-weight:500}
.brand{margin-top:10px;font-family:'Space Grotesk';font-weight:700;font-size:18px;color:#0A1F44}
.brand b{color:#41A2E9}
.contact{margin-top:10px;display:flex;flex-direction:column;gap:5px;font-size:13px;color:#374050}
.contact a{color:#374050;text-decoration:none}
.contact .ic{display:inline-block;width:14px;color:#00B8D4;font-weight:700;margin-right:6px}
</style></head><body>
<div class="sig">
  <div class="logo-box"><img src="${LOGO}"></div>
  <div class="divider"></div>
  <div class="info">
    <div class="name">Ainhoa Sanchis</div>
    <div class="role">Asesoría logística para PYMES</div>
    <div class="brand">Logística<b>PYMES</b></div>
    <div class="contact">
      <div><span class="ic">📞</span>+34 623 751 166</div>
      <div><span class="ic">✉</span><a href="mailto:info@logisticapymes.com">info@logisticapymes.com</a></div>
      <div><span class="ic">🌐</span><a href="https://www.logisticapymes.com">www.logisticapymes.com</a></div>
    </div>
  </div>
</div>
</body></html>`;

(async () => {
  fs.mkdirSync(OUT_DIR, {recursive:true});
  const tmp = path.join(__dirname, '_render-firma.html');
  fs.writeFileSync(tmp, html);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless:'new', args:['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({width:W, height:H, deviceScaleFactor:3});
  await page.goto('file://' + tmp, {waitUntil:'networkidle0'});
  await new Promise(r=>setTimeout(r,800));
  await page.screenshot({path:OUT_PNG, omitBackground:false});
  await browser.close();
  fs.unlinkSync(tmp);
  // guardar HTML standalone para pegar en Gmail/Outlook
  fs.writeFileSync(OUT_HTML, html);
  console.log('OK ->', OUT_PNG, '+', OUT_HTML);
})();
