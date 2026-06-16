const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const A = 'file://' + path.join(__dirname, 'assets');
const LOGO = A + '/logo-ia-clean.png';
const OUT_DIR = '/Users/ainhoasanchisgomez/Desktop';
const OUT_PNG = OUT_DIR + '/firma-adrian.png';
const OUT_HTML = OUT_DIR + '/firma-adrian.html';

const W = 720, H = 360;

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;background:#fff;font-family:'Inter',sans-serif;color:#0D0D0F}
.sig{display:flex;gap:22px;padding:24px 26px}
.logo-box{width:90px;height:90px;display:flex;align-items:center;justify-content:center;flex:none}
.logo-box img{width:100%;height:100%;object-fit:contain}
.divider{width:2px;background:linear-gradient(180deg,#3662E2 0%, #1a3aa8 100%);border-radius:2px;flex:none;margin:6px 0}
.info{flex:1}
.name{font-family:'Space Grotesk';font-weight:700;font-size:24px;letter-spacing:-.3px;color:#0A1A40;line-height:1.05}
.role{font-size:10px;color:#5a6878;margin-top:4px;letter-spacing:1.5px;text-transform:uppercase;font-weight:500}
.brand{margin-top:10px;font-family:'Space Grotesk';font-weight:700;font-size:18px;color:#0A1A40;letter-spacing:1px}
.brand b{color:#3662E2}
.contact{margin-top:10px;display:flex;flex-direction:column;gap:5px;font-size:13px;color:#374050}
.contact a{color:#374050;text-decoration:none}
.contact .ic{display:inline-block;width:14px;color:#3662E2;font-weight:700;margin-right:6px}
.legal{margin:0 26px;padding-top:14px;border-top:1px solid #e5e9ee;font-size:9px;color:#7a8794;line-height:1.45;text-align:justify}
.legal b{color:#0A1A40}
</style></head><body>
<div class="sig">
  <div class="logo-box"><img src="${LOGO}"></div>
  <div class="divider"></div>
  <div class="info">
    <div class="name">Adrián Espí</div>
    <div class="role">Inteligencia Artificial para Empresas</div>
    <div class="brand">IA EMPRESAS</div>
    <div class="contact">
      <div><span class="ic">✉</span><a href="mailto:info@ia-empresas.es">info@ia-empresas.es</a></div>
      <div><span class="ic">🌐</span><a href="https://www.ia-empresas.es">www.ia-empresas.es</a></div>
      <div><span class="ic">📍</span>Avda. Textil 54, Ontinyent</div>
    </div>
  </div>
</div>
<div class="legal">
<b>Aviso legal:</b> Este mensaje electrónico contiene información de <b>Jape Solutions Coop. V.</b>, con <b>CIF: F23889439</b> que es privada y confidencial, siendo para el uso exclusivo de la persona(s) entidad/es arriba mencionada/s. Si usted no es el destinatario señalado, le informamos de que cualquier divulgación, copia, distribución o uso de los contenidos está prohibida en virtud de la legislación vigente. Si usted ha recibido este mensaje por error, por favor, notifique inmediatamente el envío erróneo al remitente y borre su contenido lo antes posible. Gracias.
</div>
</body></html>`;

(async () => {
  fs.mkdirSync(OUT_DIR, {recursive:true});
  const tmp = path.join(__dirname, '_render-ia.html');
  fs.writeFileSync(tmp, html);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless:'new', args:['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({width:W, height:H, deviceScaleFactor:3});
  await page.goto('file://' + tmp, {waitUntil:'networkidle0'});
  await new Promise(r=>setTimeout(r,800));
  await page.screenshot({path:OUT_PNG, omitBackground:false});
  await browser.close();
  fs.unlinkSync(tmp);
  fs.writeFileSync(OUT_HTML, html);
  console.log('OK ->', OUT_PNG, '+', OUT_HTML);
})();
