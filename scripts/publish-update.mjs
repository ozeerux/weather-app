// node scripts/publish-update.mjs <export folder> <output folder> <runtime>
// Turns "expo export" output into the manifest and files that expo-updates downloads.
import fs from 'node:fs';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
const [dist, out, runtime] = process.argv.slice(2), base = `${process.env.EXPO_PUBLIC_UPDATES}/${runtime}`;
const meta = JSON.parse(fs.readFileSync(path.join(dist, 'metadata.json'), 'utf8')).fileMetadata.android;
const TYPES = { png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg', ttf: 'font/ttf', json: 'application/json' };
fs.mkdirSync(path.join(out, runtime, 'files'), { recursive: true });
const add = (file, ext, contentType) => {
  const data = fs.readFileSync(path.join(dist, file)), sha = createHash('sha256').update(data);
  const hash = sha.copy().digest('base64url'), name = `${sha.digest('hex')}.${ext}`;
  fs.writeFileSync(path.join(out, runtime, 'files', name), data);
  return { hash, key: createHash('md5').update(data).digest('hex'), fileExtension: `.${ext}`, contentType, url: `${base}/files/${name}` };
};
const manifest = {
  id: randomUUID(), createdAt: new Date().toISOString(), runtimeVersion: runtime, metadata: {}, extra: {},
  launchAsset: add(meta.bundle, 'bundle', 'application/javascript'),
  assets: meta.assets.map(a => add(a.path, a.ext, TYPES[a.ext] ?? 'application/octet-stream')),
};
// Drop files that this version no longer uses.
const keep = new Set([manifest.launchAsset, ...manifest.assets].map(a => path.basename(a.url)));
for (const f of fs.readdirSync(path.join(out, runtime, 'files'))) if (!keep.has(f)) fs.rmSync(path.join(out, runtime, 'files', f));
fs.writeFileSync(path.join(out, runtime, 'manifest.json'), JSON.stringify(manifest));
console.log(`${manifest.assets.length + 1} files`);
