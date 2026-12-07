// ENGINE v3 tool: render a whole video from a bundle in fixed-size chunks with ONE browser session; resumable (skips existing chunks).
// usage: node src/engine/tools/render_chunks.mjs <bundleDir> <outDir> [chunk=30] [concurrency=2]   (env B = chrome executable)
import {renderMedia, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'path'; import fs from 'fs';
const [serveUrl, out, N = '30', conc = '2'] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
const browserExecutable = process.env.B, chromiumOptions = {gl: 'swangle'};
const puppeteerInstance = await openBrowser('chrome', {browserExecutable, chromiumOptions});
const opts = {browserExecutable, chromiumOptions, timeoutInMilliseconds: 600000, puppeteerInstance};
const composition = await selectComposition({serveUrl, id: 'Video', ...opts});
const T = composition.durationInFrames;
for (let a = 0; a < T; a += +N) {
  const b = Math.min(T - 1, a + +N - 1), o = path.join(out, `c${String(a).padStart(4, '0')}.mp4`);
  if (fs.existsSync(o) && fs.statSync(o).size > 1000) continue;
  const t = Date.now(), tmp = o + '.part.mp4';
  await renderMedia({composition, serveUrl, codec: 'h264', crf: 16, muted: true, frameRange: [a, b], outputLocation: tmp, concurrency: +conc, ...opts});
  fs.renameSync(tmp, o);
  console.log(`chunk ${a}-${b} ${((Date.now() - t) / 1000).toFixed(0)}s ${new Date().toISOString()}`);
}
await puppeteerInstance.close({silent: true}); console.log('ALLDONE', T);
