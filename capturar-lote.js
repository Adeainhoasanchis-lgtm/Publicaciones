const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const FPS = 25;
const JOBS = [
  {html:'reel-rutas.html',  dir:'frames-rutas',  sec:7},
  {html:'reel-dinero.html', dir:'frames-dinero', sec:7},
  {html:'reel-magia.html',  dir:'frames-magia',  sec:7},
];

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: 'new',
    args: ['--no-sandbox','--force-device-scale-factor=1']
  });
  for (const job of JOBS) {
    const FR = path.join(__dirname, job.dir);
    fs.rmSync(FR, {recursive:true, force:true}); fs.mkdirSync(FR);
    const page = await browser.newPage();
    await page.setViewport({width:1080, height:1920, deviceScaleFactor:1});
    await page.goto('file://' + path.join(__dirname, job.html), {waitUntil:'networkidle0'});
    await new Promise(r=>setTimeout(r,500));
    const TOTAL = FPS*job.sec, holdS=Math.round(FPS*0.5), holdE=Math.round(FPS*0.9);
    let idx=0;
    const shot=async(p)=>{await page.evaluate(pp=>window.setProgress(pp),p);await page.screenshot({path:path.join(FR,String(idx).padStart(4,'0')+'.png')});idx++;};
    for(let i=0;i<holdS;i++) await shot(0);
    for(let f=0;f<TOTAL;f++) await shot(f/(TOTAL-1));
    for(let i=0;i<holdE;i++) await shot(1);
    await page.close();
    console.log(job.html+' -> '+idx+' frames');
  }
  await browser.close();
  console.log('LOTE COMPLETO');
})();
