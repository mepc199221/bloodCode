// Graba los videos tutoriales y genera la página videos/site/index.html.
// Antes: deploy/start.ps1 y pos/start.ps1 (sin clave de Stripe). Requiere ffmpeg.
// Uso, desde la carpeta del proyecto: node videos/make.js
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('../tests/e2e/node_modules/@playwright/test');
const { videos } = require('./scenes');
const { page: indexPage } = require('./page');
const { spoken } = require('./spoken');

const out = path.join(__dirname, 'site');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'videos-'));
const size = { width: 1280, height: 800 };
const seconds = (file) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' }));

function narrate(video) {
  const items = video.scenes.map((s, i) => ({ text: spoken(s.text), file: path.join(tmp, `${video.id}-${i}.wav`) }));
  const list = path.join(tmp, `${video.id}.json`);
  fs.writeFileSync(list, JSON.stringify(items));
  execFileSync(process.execPath, [path.join(__dirname, 'voice', 'speak.mjs'), list], { stdio: 'inherit' });
  return items.map((i) => i.file);
}

const caption = (page, text) => page.evaluate((t) => {
  document.getElementById('caption')?.remove();
  const box = document.createElement('div');
  box.id = 'caption';
  box.textContent = t;
  box.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);width:min(1000px,90vw);z-index:2147483647;background:rgba(10,18,22,.92);color:#fff;font:600 21px/1.45 "Segoe UI",sans-serif;text-align:center;padding:14px 22px;border-radius:10px;pointer-events:none';
  document.documentElement.appendChild(box);
}, text);

async function record(browser, video) {
  const voices = narrate(video);
  const context = await browser.newContext({ viewport: size, locale: 'es-CL', colorScheme: 'light', recordVideo: { dir: tmp, size } });
  const page = await context.newPage();
  const started = Date.now();
  const state = {};
  const marks = [];
  for (const [i, scene] of video.scenes.entries()) {
    await page.evaluate(() => document.getElementById('caption')?.remove());
    await scene.act(page, state);
    await page.waitForTimeout(400);
    await caption(page, scene.text);
    const at = (Date.now() - started) / 1000;
    marks.push({ at, chapter: scene.chapter, text: scene.text });
    if (i === 1) await page.screenshot({ path: path.join(out, `${video.id}.jpg`), type: 'jpeg', quality: 70 });
    await page.waitForTimeout(seconds(voices[i]) * 1000 + 700);
  }
  const raw = page.video();
  await context.close();
  const webm = path.join(tmp, `${video.id}.webm`);
  await raw.saveAs(webm);

  // Une la imagen con cada frase, en el segundo en que aparece su subtítulo.
  const inputs = voices.flatMap((v) => ['-i', v]);
  const delays = marks.map((m, i) => `[${i + 1}:a]adelay=${Math.round(m.at * 1000)}:all=1[a${i}]`);
  const mix = `${marks.map((_, i) => `[a${i}]`).join('')}amix=inputs=${marks.length}:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[a]`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', webm, ...inputs, '-filter_complex', [...delays, mix].join(';'),
    '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-crf', '28', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '64k',
    '-movflags', '+faststart', path.join(out, `${video.id}.mp4`)], { stdio: 'inherit' });
  const length = seconds(path.join(out, `${video.id}.mp4`));
  console.log(`${video.id}.mp4: ${Math.round(length)} s`);
  return { id: video.id, title: video.title, summary: video.summary, length, marks };
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const done = [];
  try {
    for (const video of videos()) done.push(await record(browser, video));
    fs.writeFileSync(path.join(out, 'index.html'), indexPage(done));
    console.log('Listo: http://127.0.0.1:8081/videos/index.html');
  } finally {
    await browser.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
})();
