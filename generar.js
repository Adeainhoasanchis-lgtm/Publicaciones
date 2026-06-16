const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, 'posts');
const A = 'file://' + path.join(__dirname, 'assets'); // assets via file://
const LOGO = A + '/favicon.png';

const C = {
  azul: '#0A1F44', grafito: '#0D0D0F', blanco: '#F5F7FA',
  cian: '#00E5FF', verde: '#00FFA3', naranja: '#FF6B2C',
};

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

// overlay para legibilidad sobre la foto
const overlay = (accent) => `<div style="position:absolute;inset:0;z-index:1;background:
  linear-gradient(158deg, rgba(6,13,26,.95) 0%, rgba(6,13,26,.8) 34%, rgba(6,13,26,.42) 60%, rgba(6,13,26,.92) 100%)"></div>
  <div style="position:absolute;inset:0;z-index:1;background:radial-gradient(circle at 18% 22%, ${accent}22, transparent 45%)"></div>`;

const brand = `<div class="brand"><div class="logo"><img src="${LOGO}"></div><div class="name">Logística<b>PYMES</b></div></div>`;

// chip de dato flotante
const chip = (label, value, color) => `<div class="card z" style="display:inline-block;padding:24px 30px;margin-top:40px">
  <div style="font-size:23px;color:#9fb0c4">${label}</div>
  <div class="mono" style="font-size:48px;font-weight:600;color:${color};line-height:1.1">${value}</div></div>`;

// plantilla estándar
function post({n, photo, accent, tag, title, sub, extra=''}) {
  const body = `
    <img class="photo" src="${A}/${photo}">
    ${overlay(accent)}
    <div class="grid-bg"></div>
    <div class="glow" style="width:560px;height:560px;background:${accent};top:-160px;left:-120px"></div>
    <div class="z" style="position:absolute;top:96px;left:64px"><span class="tag" style="border-color:${accent}77;color:${accent}">${tag}</span></div>
    <div class="z" style="position:absolute;top:200px;left:64px;width:880px">
      <div class="h1" style="font-size:90px">${title}</div>
      <div class="sub">${sub}</div>
    </div>
    ${extra}
    ${brand}`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${baseCSS}</style></head><body>${body}</body></html>`;
}

const posts = [];

posts.push({n:'01-pierde-dinero', photo:'datos.jpg', accent:C.naranja,
  tag:'Coste oculto', title:`Tu logística<br>pierde dinero<br><span style="color:${C.naranja}">cada día</span>`,
  sub:'Y ni siquiera sabes cuánto.',
  extra:`<div class="z" style="position:absolute;left:64px;top:680px">${chip('Fuga estimada / mes','-4.870€',C.naranja)}</div>
         <div class="z" style="position:absolute;left:420px;top:680px">${chip('Recuperable con IA','+4.870€',C.verde)}</div>`});

posts.push({n:'02-adios-excel', photo:'camion.jpg', accent:C.cian,
  tag:'Optimización de rutas', title:`Deja de gestionar<br>rutas con <span style="color:${C.cian}">Excel</span>`,
  sub:'Estás en 2026, no en 2006.',
  extra:`<div class="z" style="position:absolute;left:64px;top:560px">${chip('Km de más','−31%',C.verde)}</div>`});

posts.push({n:'03-almacen-solo', photo:'almacen1.jpg', accent:C.verde,
  tag:'Control de stock', title:`Tu almacén<br>debería<br>funcionar <span style="color:${C.verde}">solo</span>`,
  sub:'Stock en tiempo real, sin contar a mano.',
  extra:`<div class="z" style="position:absolute;right:80px;top:640px">${chip('Stock vivo','1.284 uds',C.verde)}</div>`});

posts.push({n:'04-menos-llamadas', photo:'oficina.jpg', accent:C.verde,
  tag:'Automatización sin código', title:`Menos llamadas.<br><span style="color:${C.verde}">Más auto-<br>matización.</span>`,
  sub:'Tu equipo deja de apagar fuegos.',
  extra:`<div class="z" style="position:absolute;left:64px;top:720px">${chip('Tareas automáticas','4 flujos',C.verde)}</div>`});

posts.push({n:'05-ia-flotas', photo:'trabajador2.jpg', accent:C.cian,
  tag:'IA + Gestión de flota', title:`La IA ya está<br>optimizando<br><span style="color:${C.cian}">flotas</span>`,
  sub:'¿La tuya o la de tu competencia?',
  extra:`<div class="z" style="position:absolute;left:64px;top:640px">${chip('Flota en ruta','24/26',C.cian)}</div>`});

posts.push({n:'06-alerta-error', photo:'persona3.jpg', accent:C.naranja,
  tag:'Alertas inteligentes', title:`El error costó<br><span style="color:${C.naranja}">4.200 €</span>.<br>Lo vio nadie.`,
  sub:'Las alertas IA sí lo habrían visto.',
  extra:`<div class="card z" style="position:absolute;left:64px;top:660px;width:520px;padding:30px;border-color:${C.naranja}66;background:rgba(255,107,44,.12)">
    <div style="font-family:'Space Grotesk';font-weight:700;font-size:28px;color:${C.naranja}">⚠ Alerta IA</div>
    <div style="font-size:25px;margin-top:14px;line-height:1.4">Albarán #4471 duplicado. Posible sobrecoste.</div>
    <div class="mono" style="margin-top:14px;font-size:22px;color:${C.verde}">→ Bloqueado a tiempo</div></div>`});

posts.push({n:'07-un-panel', photo:'laptop.jpg', accent:C.cian,
  tag:'CRM + ERP + Logística', title:`Un solo panel.<br>Toda tu <span style="color:${C.cian}">operación</span>.`,
  sub:'CRM, ERP y logística hablando el mismo idioma.',
  extra:`<div class="z" style="position:absolute;left:64px;right:64px;top:700px;display:flex;gap:20px">
    ${[['Entregas','98,4%',C.verde],['Flota','24/26',C.cian],['Incidencias','2',C.naranja]].map(([t,v,c])=>`<div class="card" style="flex:1;padding:24px;text-align:center"><div class="mono" style="font-size:44px;font-weight:600;color:${c}">${v}</div><div style="font-size:22px;color:#9fb0c4">${t}</div></div>`).join('')}</div>`});

posts.push({n:'08-antes-despues', photo:'estanterias.jpg', accent:C.cian,
  tag:'Transformación digital', title:`Antes y después<br>de <span style="color:${C.cian}">digitalizar</span>`,
  sub:'Mismo equipo. Misma flota. Otros resultados.',
  extra:`<div class="z" style="position:absolute;left:64px;right:64px;top:700px;display:flex;gap:24px">
    <div class="card" style="flex:1;padding:28px"><div style="font-family:'Space Grotesk';font-weight:700;font-size:26px;color:#8aa">Antes</div>
      <div style="font-size:25px;line-height:1.8;color:#9fb0c4;margin-top:10px">✗ Excel y papeles<br>✗ Stock descuadrado<br>✗ Cero visibilidad</div></div>
    <div class="card" style="flex:1;padding:28px;border-color:${C.verde}55"><div style="font-family:'Space Grotesk';font-weight:700;font-size:26px;color:${C.verde}">Después</div>
      <div style="font-size:25px;line-height:1.8;margin-top:10px">✓ Rutas con IA<br>✓ Stock en vivo<br>✓ Control total</div></div></div>`});

posts.push({n:'09-kpis', photo:'datos.jpg', accent:C.verde,
  tag:'Datos en tiempo real', title:`Tus KPIs,<br>en tiempo real`,
  sub:'Decisiones con datos, no con intuición.',
  extra:`<div class="card z" style="position:absolute;left:64px;top:640px;padding:36px 44px">
    <div class="mono" style="font-size:150px;font-weight:600;color:${C.verde};line-height:1;text-shadow:0 0 50px rgba(0,255,163,.4)">98,4%</div>
    <div style="font-size:30px;color:#9fb0c4;letter-spacing:2px">ENTREGAS A TIEMPO</div></div>`});

posts.push({n:'10-mantenimiento', photo:'camion.jpg', accent:C.cian,
  tag:'Mantenimiento predictivo', title:`El camión que<br>avisa <span style="color:${C.cian}">antes</span><br>de averiarse`,
  sub:'Menos paradas. Más flota disponible.',
  extra:`<div class="card z" style="position:absolute;left:64px;top:680px;width:480px;padding:30px;border-color:${C.naranja}55;background:rgba(255,107,44,.1)">
    <div style="font-family:'Space Grotesk';font-weight:700;font-size:26px;color:${C.naranja}">Predicción IA</div>
    <div class="mono" style="font-size:46px;color:#fff;margin-top:8px">Revisión en 1.200 km</div></div>`});

posts.push({n:'11-5-senales', photo:'estanterias.jpg', accent:C.cian,
  tag:'Checklist', title:`5 señales de que tu<br>logística necesita <span style="color:${C.cian}">IA</span>`,
  sub:'Si reconoces 3, es urgente.',
  extra:`<div class="z" style="position:absolute;left:64px;right:64px;top:480px">
    ${['Planificas rutas en Excel','No sabes tu coste por ruta','Tu stock nunca cuadra','Clientes preguntando "¿dónde está mi pedido?"','Tu equipo apagando fuegos'].map((t,i)=>`<div class="card" style="display:flex;gap:20px;align-items:center;padding:20px 26px;margin-bottom:15px"><span style="font-family:'Space Grotesk';font-weight:700;font-size:32px;color:${C.cian};min-width:46px">0${i+1}</span><span style="font-size:29px">${t}</span></div>`).join('')}</div>`});

posts.push({n:'12-donde-pedido', photo:'persona1.jpg', accent:C.cian,
  tag:'Seguimiento automático', title:`"¿Dónde está<br>mi pedido?"`,
  sub:'La pregunta que te roba horas. Automatízala.',
  extra:`<div class="card z" style="position:absolute;left:64px;top:600px;width:560px;padding:28px;border-color:${C.verde}55;background:rgba(0,255,163,.1)">
    <div style="font-size:27px;line-height:1.4">Tu pedido sale a las 14:30. Entrega estimada 16:10 🚚</div>
    <div class="mono" style="margin-top:14px;font-size:22px;color:${C.verde}">— Respuesta automática</div></div>`});

posts.push({n:'13-escala', photo:'persona2.jpg', accent:C.verde,
  tag:'Escalabilidad', title:`Escala sin<br>contratar<br>más gente`,
  sub:'El software hace el trabajo que no escala.',
  extra:`<div class="z" style="position:absolute;left:64px;top:700px;display:flex;gap:20px">
    ${[['Pedidos','+200%',C.verde],['Personal','=',C.cian]].map(([t,v,c])=>`<div class="card" style="padding:24px 40px;text-align:center"><div class="mono" style="font-size:50px;font-weight:600;color:${c}">${v}</div><div style="font-size:22px;color:#9fb0c4">${t}</div></div>`).join('')}</div>`});

posts.push({n:'14-flujo', photo:'camion2.jpg', accent:C.cian,
  tag:'Automatización end-to-end', title:`Del pedido a la<br>entrega: <span style="color:${C.cian}">automático</span>`,
  sub:'El flujo completo, sin tocar nada a mano.',
  extra:`<div class="z" style="position:absolute;left:50px;right:50px;top:760px">
    <div style="position:absolute;top:37px;left:80px;right:80px;height:2px;background:linear-gradient(90deg,${C.cian},${C.verde})"></div>
    <div style="display:flex">${[['📥','Pedido'],['📦','Stock'],['🗺️','Ruta'],['🚚','Flota'],['✅','Entrega'],['🧾','Factura']].map(([e,t])=>`<div style="flex:1;text-align:center"><div style="width:74px;height:74px;margin:0 auto;border-radius:18px;display:flex;align-items:center;justify-content:center;font-size:34px;background:rgba(0,229,255,.15);border:1px solid ${C.cian};box-shadow:0 0 22px rgba(0,229,255,.4)">${e}</div><div style="font-size:22px;margin-top:12px;color:#cfe;text-shadow:0 1px 6px #000">${t}</div></div>`).join('')}</div></div>`});

posts.push({n:'15-futuro', photo:'trabajador2.jpg', accent:C.cian,
  tag:'El futuro, hoy', title:`El futuro de la<br>logística PYME<br><span style="color:${C.cian}">ya está aquí</span>`,
  sub:'La tecnología de las multinacionales, a tu medida.',
  extra:`<div class="card z" style="position:absolute;left:64px;right:64px;top:780px;padding:30px;display:flex;justify-content:space-around">
    ${[['IA','on',C.verde],['Rutas','98%',C.cian],['Flota','24',C.verde],['Stock','OK',C.cian]].map(([t,v,c])=>`<div style="text-align:center"><div class="mono" style="font-size:42px;color:${c}">${v}</div><div style="font-size:21px;color:#9fb0c4">${t}</div></div>`).join('')}</div>`});

posts.forEach(p=>fs.writeFileSync(path.join(OUT,p.n+'.html'),post(p)));
console.log('Generados '+posts.length+' HTML con fotos');
