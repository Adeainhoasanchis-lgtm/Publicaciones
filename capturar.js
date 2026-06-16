const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const FPS = 25, DUR = 9;                // 9s
const TOTAL = FPS * DUR;                // 225 frames
const FRAMES = path.join(__dirname, 'frames');

(async () => {
  fs.rmSync(FRAMES, {recursive:true, force:true});
  fs.mkdirSync(FRAMES);
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: 'new',
    args: ['--no-sandbox','--force-device-scale-factor=1']
  });
  const page = await browser.newPage();
  await page.setViewport({width:1080, height:1920, deviceScaleFactor:1});
  await page.goto('file://' + path.join(__dirname,'reel.html'), {waitUntil:'networkidle0'});
  await new Promise(r=>setTimeout(r,600)); // fuentes/imagenes

  // mantener primer y ultimo frame un poco (hold)
  const holdStart = Math.round(FPS*0.6), holdEnd = Math.round(FPS*1.0);
  let idx = 0;
  const shot = async (p) => {
    await page.evaluate(pp => window.setProgress(pp), p);
    await page.screenshot({path: path.join(FRAMES, String(idx).padStart(4,'0')+'.png')});
    idx++;
  };
  for (let i=0;i<holdStart;i++) await shot(0);
  for (let f=0; f<TOTAL; f++) await shot(f/(TOTAL-1));
  for (let i=0;i<holdEnd;i++) await shot(1);

  await browser.close();
  console.log('Frames capturados: '+idx);
})();
