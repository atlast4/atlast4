// ENGINE v3 tool: render many stills from an existing bundle in ONE browser session (no re-bundling per frame).
// usage: node src/engine/tools/stills_bundle.mjs <bundleDir> <outDir> <frames comma> [compId=Video] [scale=1]
//   PROPS='{"post":"cas"}' node ...   -> input props for every still (e.g. the opt-in CAS post chain, A/B exp switches)
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'path'; import fs from 'fs';
const [serveUrl, out, frames, id = 'Video', scale = '1'] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
const browserExecutable = process.env.B, chromiumOptions = {gl: 'swangle'};
const puppeteerInstance = await openBrowser('chrome', {browserExecutable, chromiumOptions});
const inputProps = process.env.PROPS ? JSON.parse(process.env.PROPS) : {};
const opts = {browserExecutable, chromiumOptions, timeoutInMilliseconds: 600000, puppeteerInstance, inputProps};
const composition = await selectComposition({serveUrl, id, ...opts});
for (const f of frames.split(',').map(Number)) {
  const o = path.join(out, `f${String(f).padStart(4, '0')}.png`); if (fs.existsSync(o)) continue;
  const t = Date.now();
  await renderStill({composition, serveUrl, output: o, frame: f, scale: +scale, ...opts});
  console.log('frame', f, ((Date.now() - t) / 1000).toFixed(1) + 's');
}
await puppeteerInstance.close({silent: true}); console.log('DONE');
