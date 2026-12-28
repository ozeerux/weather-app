// Joins v2/page.html, engine.js, home.js and the fonts into one page for the app (src/v2/homeHtml.ts).
// node scripts/build-home.mjs [file.html] also writes it as a page for the browser preview.
import fs from 'node:fs';
const t = f => fs.readFileSync(`v2/${f}`, 'utf8'), b = f => fs.readFileSync(`v2/${f}`).toString('base64');
const face = (n, w, f) => `@font-face{font-family:${n};${w}src:url(data:font/woff2;base64,${b(f)}) format('woff2')}`;
// "studio" adds the full 3D fur renderer (v2/engine.js). It only makes the pictures; phones never run it.
const studio = process.argv[3] === 'studio';
const pics = Object.fromEntries(fs.readdirSync('v2/pics').map(f => [f.replace('.webp', ''), `data:image/webp;base64,${b(`pics/${f}`)}`]));
const html = t('page.html')
  .replace('/*FONTS*/', () => face("'Bagel Fat One'", '', 'bagel-fat-one-latin-400-normal.woff2') + '\n' + face('Gabarito', 'font-weight:400 900;', 'gabarito-latin-wght-normal.woff2'))
  .replace('/*ENGINE*/', () => (studio ? t('engine.js') : '') + t('puppet.js')).replace('/*SOUND*/', () => t('sound.js')).replace('/*LOGIC*/', () => t('logic.js')).replace('/*HOME*/', () => t('home.js'))
  .replace(/\/\*EYES\*\/\{.*?\]\}/, () => fs.existsSync('v2/eyes.json') ? t('eyes.json') : '{face:[.33,.22,.23,0],sky:[.33,.15,.24,0]}').replace('/*PICS*/{}', () => JSON.stringify(pics)).replace(/\{\{(\w+)\}\}/g, (_, k) => pics[k] ?? '');
fs.mkdirSync('src/v2', { recursive: true });
if (!studio) { // his pictures, one small file each, so the app reads only the ones it needs
  const names = fs.readdirSync('v2/fur').filter(f => !f.includes('.map.')).map(f => f.replace('.webp', '')), url = f => JSON.stringify('data:image/webp;base64,' + b(`fur/${f}.webp`));
  fs.mkdirSync('src/v2/fur', { recursive: true });
  for (const n of names) fs.writeFileSync(`src/v2/fur/${n}.ts`, `export default [${url(n)}, ${url(n + '.map')}];\n`);
  fs.writeFileSync('src/v2/fur/index.ts', '// Made by scripts/build-home.mjs.\nexport const FUR: Record<string, () => string[]> = {\n' + names.map(n => `  ${n}: () => require('./${n}').default,`).join('\n') + '\n};\n');
}
if (!studio) { // the widget's twelve pictures for every weather
  const n = fs.readdirSync('assets/v2/loop').sort();
  fs.writeFileSync('src/v2/frames.ts', '// Made by scripts/build-home.mjs.\nexport const FRAMES: Record<string, number[]> = {\n' + [...new Set(n.map(f => f.replace(/_\d+\.webp$/, '')))].map(k => `  ${k}: [${n.filter(f => f.startsWith(k + '_')).map(f => `require('../../assets/v2/loop/${f}')`).join(', ')}],`).join('\n') + '\n};\n');
}
if (!studio) fs.writeFileSync('src/v2/homeHtml.ts', '// Made by scripts/build-home.mjs. Edit the files in v2/ instead.\nexport const HOME = ' + JSON.stringify(html) + ';\n');
if (process.argv[2]) fs.writeFileSync(process.argv[2], html);
