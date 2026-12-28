// node scripts/latest.mjs <output folder> <runtime> [apk address]
// Writes latest.json, the note every installed app reads. The APK address is kept from last time unless a new one is given.
import fs from 'node:fs';
import path from 'node:path';
const [out, runtime, apk] = process.argv.slice(2), file = path.join(out, 'latest.json'), build = Number(process.env.EXPO_PUBLIC_BUILD);
const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(file, JSON.stringify({ build, version: `2.0.${build}`, runtime, apk: apk ?? old.apk, notes: JSON.parse(fs.readFileSync('release/whats-new.json', 'utf8')) }, null, 2));
