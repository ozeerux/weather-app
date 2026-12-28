// Joins v2/page.html, engine.js, home.js and the fonts into one page for the app (src/v2/homeHtml.ts).
// node scripts/build-home.mjs [file.html] also writes it as a page for the browser preview.
import fs from 'node:fs';
const t = f => fs.readFileSync(`v2/${f}`, 'utf8'), b = f => fs.readFileSync(`v2/${f}`).toString('base64');
const face = (n, w, f) => `@font-face{font-family:${n};${w}src:url(data:font/woff2;base64,${b(f)}) format('woff2')}`;
const pics = Object.fromEntries(fs.readdirSync('v2/pics').map(f => [f.replace('.webp', ''), `data:image/webp;base64,${b(`pics/${f}`)}`]));
const html = t('page.html')
  .replace('/*FONTS*/', () => face("'Bagel Fat One'", '', 'bagel-fat-one-latin-400-normal.woff2') + '\n' + face('Gabarito', 'font-weight:400 900;', 'gabarito-latin-wght-normal.woff2'))
  .replace('/*ENGINE*/', () => t('engine.js')).replace('/*SOUND*/', () => t('sound.js')).replace('/*LOGIC*/', () => t('logic.js')).replace('/*HOME*/', () => t('home.js'))
  .replace('/*PICS*/{}', () => JSON.stringify(pics)).replace(/\{\{(\w+)\}\}/g, (_, k) => pics[k] ?? '');
fs.mkdirSync('src/v2', { recursive: true });
fs.writeFileSync('src/v2/homeHtml.ts', '// Made by scripts/build-home.mjs. Edit the files in v2/ instead.\nexport const HOME = ' + JSON.stringify(html) + ';\n');
if (process.argv[2]) fs.writeFileSync(process.argv[2], html);
