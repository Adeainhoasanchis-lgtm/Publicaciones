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
  {n:'25-devoluciones', photo:'estanterias.jpg', accent:C.naranja,
    tag:'Logística inversa', title:`Las devoluciones<br>también <span style="color:${C.naranja}">cuestan</span>`,
    sub:'Gestiónalas en automático y deja de perder margen.',
    extra:`<div class="z" style="position:absolute;left:64px;top:720px;display:flex;gap:20px">
      ${[['Coste devolución','−40%',C.verde],['Tiempo gestión','−65%',C.cian]].map(([t,v,c])=>`<div class="card" style="padding:24px 38px;text-align:center"><div class="mono" style="font-size:48px;font-weight:600;color:${c}">${v}</div><div style="font-size:22px;color:#9fb0c4">${t}</div></div>`).join('')}</div>`},

  {n:'26-picking', photo:'almacen2.jpg', accent:C.cian,
    tag:'Picking optimizado', title:`Preparar pedidos<br>en la <span style="color:${C.cian}">mitad</span><br>de tiempo`,
    sub:'Rutas de picking que tu equipo no tiene que pensar.',
    extra:`<div class="z" style="position:absolute;left:64px;top:760px">${chip('Líneas / hora','+120%',C.cian)}</div>`},

  {n:'27-roi', photo:'datos.jpg', accent:C.verde,
    tag:'Retorno de inversión', title:`Se paga solo<br>en <span style="color:${C.verde}">3 meses</span>`,
    sub:'Lo que ahorras supera lo que cuesta. Desde el día 1.',
    extra:`<div class="card z" style="position:absolute;left:64px;top:680px;padding:36px 44px">
      <div class="mono" style="font-size:150px;font-weight:600;color:${C.verde};line-height:1;text-shadow:0 0 50px rgba(0,255,163,.4)">x4</div>
      <div style="font-size:30px;color:#9fb0c4;letter-spacing:2px">RETORNO EN 12 MESES</div></div>`},

  {n:'28-inventario-cero', photo:'almacen1.jpg', accent:C.naranja,
    tag:'Inventario exacto', title:`Cero descuadres<br>de <span style="color:${C.naranja}">stock</span>`,
    sub:'Sabes qué tienes, dónde está y cuánto queda. Siempre.',
    extra:`<div class="z" style="position:absolute;left:64px;top:720px;display:flex;gap:20px">
      ${[['Precisión','99,7%',C.verde],['Roturas stock','−80%',C.cian]].map(([t,v,c])=>`<div class="card" style="padding:24px 38px;text-align:center"><div class="mono" style="font-size:48px;font-weight:600;color:${c}">${v}</div><div style="font-size:22px;color:#9fb0c4">${t}</div></div>`).join('')}</div>`},

  {n:'29-carga', photo:'camion2.jpg', accent:C.cian,
    tag:'Optimización de carga', title:`Llena cada<br>camión al <span style="color:${C.cian}">máximo</span>`,
    sub:'Menos viajes a medias. Más entregas por ruta.',
    extra:`<div class="z" style="position:absolute;left:64px;top:760px;display:flex;gap:20px">
      ${[['Ocupación','94%',C.verde],['Viajes / semana','−18%',C.cian]].map(([t,v,c])=>`<div class="card" style="padding:24px 38px;text-align:center"><div class="mono" style="font-size:48px;font-weight:600;color:${c}">${v}</div><div style="font-size:22px;color:#9fb0c4">${t}</div></div>`).join('')}</div>`},

  {n:'30-co2', photo:'camion.jpg', accent:C.verde,
    tag:'Sostenibilidad', title:`Menos km.<br>Menos <span style="color:${C.verde}">CO₂</span>.`,
    sub:'Optimizar rutas también es ser más sostenible.',
    extra:`<div class="z" style="position:absolute;left:64px;top:760px">${chip('Emisiones / mes','−2,1 t CO₂',C.verde)}</div>`},

  {n:'31-soporte', photo:'equipo.jpg', accent:C.cian,
    tag:'Soporte real', title:`Hablas con<br>personas, no con<br><span style="color:${C.cian}">bots</span>`,
    sub:'Soporte en español y a tu lado cuando lo necesitas.',
    extra:`<div class="card z" style="position:absolute;left:64px;top:740px;padding:28px 34px;width:560px">
      <div style="font-size:25px;line-height:1.5">💬 Soporte en español<br>⚡ Respuesta media &lt; 2h<br>👤 Tu gestor asignado<br>🤝 Acompañamiento real</div></div>`},

  {n:'32-prueba', photo:'op2.jpg', accent:C.naranja,
    tag:'Empieza hoy', title:`Pruébalo <span style="color:${C.naranja}">gratis</span>.<br>Sin tarjeta.`,
    sub:'Monta tu logística en una demo y juzga tú mismo.',
    extra:`<div class="card z" style="position:absolute;left:64px;top:720px;padding:30px 40px;border-color:${C.naranja}66;background:rgba(255,107,44,.12)">
      <div style="font-family:'Space Grotesk';font-weight:700;font-size:32px;color:${C.naranja}">14 días gratis</div>
      <div class="mono" style="font-size:28px;margin-top:14px;color:#fff">www.logisticapymes.com</div>
      <div class="mono" style="font-size:24px;margin-top:8px;color:${C.verde}">+34 623 751 166</div></div>`},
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
