const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const A = 'file://' + path.join(__dirname, 'assets');
const LOGO = A + '/favicon.png';
const OUT_DIR = '/Users/ainhoasanchisgomez/claude/publicaciones/posts';

const C = { azul:'#0A1F44', grafito:'#0D0D0F', blanco:'#F5F7FA',
  cian:'#00E5FF', verde:'#00FFA3', naranja:'#FF6B2C' };

const baseCSS = `
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1350px;overflow:hidden}
body{font-family:'Inter',sans-serif;position:relative;background:${C.grafito};color:${C.blanco}}
.photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.grid-bg{position:absolute;inset:0;background-image:linear-gradient(rgba(0,229,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(0,229,255,.05) 1px,transparent 1px);background-size:54px 54px;z-index:2}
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
const overlay = (accent) => `<div style="position:absolute;inset:0;z-index:1;background:
  linear-gradient(158deg, rgba(6,13,26,.95) 0%, rgba(6,13,26,.8) 34%, rgba(6,13,26,.42) 60%, rgba(6,13,26,.92) 100%)"></div>
  <div style="position:absolute;inset:0;z-index:1;background:radial-gradient(circle at 18% 22%, ${accent}22, transparent 45%)"></div>`;
const brand = `<div class="brand"><div class="logo"><img src="${LOGO}"></div><div class="name">Logística<b>PYMES</b></div></div>`;

const chip = (label, value, color) => `<div class="card z" style="display:inline-block;padding:24px 30px;margin-top:40px">
  <div style="font-size:23px;color:#9fb0c4">${label}</div>
  <div class="mono" style="font-size:48px;font-weight:600;color:${color};line-height:1.1">${value}</div></div>`;

function html({photo, accent, tag, title, sub, extra=''}) {
  const body = `
    <img class="photo" src="${A}/${photo}">
    ${overlay(accent)}
    <div class="grid-bg"></div>
    <div class="glow" style="width:560px;height:560px;background:${accent};top:-160px;left:-120px"></div>
    <div class="z" style="position:absolute;top:96px;left:64px"><span class="tag" style="border-color:${accent}77;color:${accent}">${tag}</span></div>
    <div class="z" style="position:absolute;top:200px;left:64px;width:880px">
      <div class="h1" style="font-size:88px">${title}</div>
      <div class="sub">${sub}</div>
    </div>
    ${extra}
    ${brand}`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${baseCSS}</style></head><body>${body}</body></html>`;
}

const posts = [
  {n:'16-tiempo', photo:'oficina.jpg', accent:C.verde,
    tag:'Productividad', title:`Recupera <span style="color:${C.verde}">18 horas</span><br>cada semana`,
    sub:'Las que tu equipo pierde gestionando a mano.',
    extra:`<div class="z" style="position:absolute;left:64px;top:720px">${chip('Tiempo ahorrado / semana','+18h',C.verde)}</div>`},

  {n:'17-tracking', photo:'persona1.jpg', accent:C.cian,
    tag:'Tracking automático', title:`Tu cliente sabe<br>dónde está su<br><span style="color:${C.cian}">pedido</span>`,
    sub:'Sin llamadas. Sin "¿alguien sabe algo?".',
    extra:`<div class="card z" style="position:absolute;left:64px;top:680px;width:560px;padding:28px;border-color:${C.cian}55;background:rgba(0,229,255,.08)">
      <div style="font-size:27px;line-height:1.4">📦 Pedido #4471 — En reparto. Llegada estimada 16:10.</div>
      <div class="mono" style="margin-top:14px;font-size:22px;color:${C.cian}">— SMS automático al cliente</div></div>`},

  {n:'18-integraciones', photo:'datos.jpg', accent:C.cian,
    tag:'Integraciones nativas', title:`ERP, CRM y WMS<br><span style="color:${C.cian}">hablando</span> entre sí`,
    sub:'Adiós a duplicar datos en 3 sitios.',
    extra:`<div class="z" style="position:absolute;left:64px;right:64px;top:700px;display:flex;gap:18px;flex-wrap:wrap">
      ${[['ERP','Holded',C.cian],['CRM','HubSpot',C.verde],['Tienda','Shopify',C.naranja],['Contabilidad','A3',C.cian]].map(([t,v,c])=>`<div class="card" style="flex:1;min-width:200px;padding:22px;text-align:center"><div class="mono" style="font-size:32px;font-weight:600;color:${c}">${v}</div><div style="font-size:21px;color:#9fb0c4;margin-top:4px">${t}</div></div>`).join('')}</div>`},

  {n:'19-facturacion', photo:'laptop.jpg', accent:C.verde,
    tag:'Facturación automática', title:`Cobra antes.<br><span style="color:${C.verde}">Factura</span> sola.`,
    sub:'Cada entrega genera su factura. Sin tocar nada.',
    extra:`<div class="z" style="position:absolute;left:64px;top:700px;display:flex;gap:20px">
      ${[['Facturas / mes','312',C.verde],['Tiempo manual','0h',C.cian],['Errores','0',C.verde]].map(([t,v,c])=>`<div class="card" style="padding:24px 32px;text-align:center"><div class="mono" style="font-size:44px;font-weight:600;color:${c}">${v}</div><div style="font-size:22px;color:#9fb0c4">${t}</div></div>`).join('')}</div>`},

  {n:'20-app-conductor', photo:'trabajador.jpg', accent:C.cian,
    tag:'App del conductor', title:`Tu conductor en<br>la app. Cero <span style="color:${C.cian}">papel</span>.`,
    sub:'Albaranes, firmas y fotos. Todo desde el móvil.',
    extra:`<div class="card z" style="position:absolute;left:64px;top:700px;width:540px;padding:30px">
      <div style="font-size:25px;line-height:1.5">✅ Ruta del día asignada<br>✅ Firma digital del cliente<br>✅ Foto del paquete entregado<br>✅ Sin volver a oficina</div></div>`},

  {n:'21-onboarding', photo:'equipo.jpg', accent:C.verde,
    tag:'Lanzamiento rápido', title:`Funcionando<br>en <span style="color:${C.verde}">7 días</span>`,
    sub:'Migramos tus datos, formamos a tu equipo y arrancas.',
    extra:`<div class="z" style="position:absolute;left:64px;right:64px;top:720px;display:flex;gap:16px">
      ${[['D+1','Setup'],['D+3','Migración'],['D+5','Formación'],['D+7','En vivo']].map(([d,t])=>`<div class="card" style="flex:1;padding:22px;text-align:center"><div class="mono" style="font-size:30px;font-weight:600;color:${C.verde}">${d}</div><div style="font-size:21px;color:#9fb0c4;margin-top:4px">${t}</div></div>`).join('')}</div>`},

  {n:'22-saas', photo:'datos.jpg', accent:C.cian,
    tag:'SaaS en la nube', title:`Sin instalar nada.<br>Desde <span style="color:${C.cian}">cualquier</span> lugar.`,
    sub:'Tu logística funciona estés donde estés. 24/7.',
    extra:`<div class="z" style="position:absolute;left:64px;right:64px;top:720px;display:flex;gap:18px">
      ${[['Uptime','99,9%',C.verde],['Dispositivos','∞',C.cian],['Backup','Auto',C.verde]].map(([t,v,c])=>`<div class="card" style="flex:1;padding:24px;text-align:center"><div class="mono" style="font-size:40px;font-weight:600;color:${c}">${v}</div><div style="font-size:22px;color:#9fb0c4">${t}</div></div>`).join('')}</div>`},

  {n:'23-seguridad', photo:'oficina.jpg', accent:C.naranja,
    tag:'Datos seguros', title:`Tus datos.<br>Tu país. <span style="color:${C.naranja}">Tu</span> control.`,
    sub:'Servidores en Europa. Cumplimiento RGPD.',
    extra:`<div class="card z" style="position:absolute;left:64px;top:720px;padding:28px 34px;border-color:${C.naranja}55">
      <div style="font-size:25px;line-height:1.5">🔒 Encriptación AES-256<br>🇪🇺 Servidores en la UE<br>📋 RGPD + LOPD<br>♻️ Backup diario automático</div></div>`},

  {n:'24-ahorro-coste', photo:'camion.jpg', accent:C.verde,
    tag:'Coste por entrega', title:`Baja un <span style="color:${C.verde}">23%</span><br>tu coste por<br>entrega`,
    sub:'Mismas entregas. Menos kilómetros. Menos gasolina.',
    extra:`<div class="z" style="position:absolute;left:64px;top:720px;display:flex;gap:20px">
      ${[['Antes','3,40 €',C.naranja],['Ahora','2,62 €',C.verde]].map(([t,v,c])=>`<div class="card" style="padding:24px 38px;text-align:center"><div class="mono" style="font-size:48px;font-weight:600;color:${c}">${v}</div><div style="font-size:22px;color:#9fb0c4">${t}</div></div>`).join('')}</div>`},
];

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless:'new', args:['--no-sandbox'] });
  for (const p of posts) {
    const tmp = path.join(__dirname, '_post-tmp.html');
    fs.writeFileSync(tmp, html(p));
    const page = await browser.newPage();
    await page.setViewport({width:1080, height:1350, deviceScaleFactor:2});
    await page.goto('file://' + tmp, {waitUntil:'networkidle0'});
    await new Promise(r=>setTimeout(r,600));
    const out = path.join(OUT_DIR, p.n + '.png');
    await page.screenshot({path: out});
    await page.close();
    console.log('OK ->', p.n);
  }
  await browser.close();
  try { fs.unlinkSync(path.join(__dirname, '_post-tmp.html')); } catch(_){}
  console.log('Total:', posts.length);
})();
