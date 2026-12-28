// node scripts/runtime.mjs          prints the runtime: a fingerprint of everything that is baked into the APK
// node scripts/runtime.mjs --write  also stamps it, the version and the update address into app.json (used by GitHub only)
import fs from 'node:fs';
import { createHash } from 'node:crypto';
const h = createHash('sha256');
for (const f of ['package-lock.json', 'app.json', 'scripts/patch-updates.mjs', 'scripts/patch-widget.mjs', 'assets/icon.png', 'assets/android-icon-foreground.png', 'assets/splash.png', 'assets/notify.png', 'assets/widget-preview.png', 'scripts/runtime.mjs']) h.update(f).update(fs.readFileSync(f));
const runtime = h.digest('hex').slice(0, 12);
if (process.argv.includes('--write')) {
  const a = JSON.parse(fs.readFileSync('app.json', 'utf8')), n = Number(process.env.EXPO_PUBLIC_BUILD);
  a.expo.version = `2.0.${n}`; a.expo.android.versionCode = n; a.expo.runtimeVersion = runtime;
  // The app decides when to look, so nothing is downloaded before someone taps Update.
  a.expo.updates = { url: `${process.env.EXPO_PUBLIC_UPDATES}/${runtime}/manifest.json`, checkAutomatically: 'NEVER', fallbackToCacheTimeout: 0 };
  fs.writeFileSync('app.json', JSON.stringify(a, null, 2));
}
console.log(runtime);
