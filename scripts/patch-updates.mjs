// Runs after npm install. expo-updates insists on an "expo-protocol-version" response header, which GitHub's file
// hosting cannot send. This makes a missing header mean the current protocol. It stops the install if Expo changes that code.
import fs from 'node:fs';
const file = 'node_modules/expo-updates/android/src/main/java/expo/modules/updates/manifest/UpdateFactory.kt';
const from = 'when (val expoProtocolVersion = responseHeaderData.protocolVersion) {', to = 'when (val expoProtocolVersion = responseHeaderData.protocolVersion ?: 1) {';
let s = fs.readFileSync(file, 'utf8');
if (!s.includes(to)) {
  if (!s.includes(from)) throw new Error('expo-updates changed: check scripts/patch-updates.mjs');
  // The old null branch can no longer be reached, so it goes too (Kotlin would warn about it).
  s = s.replace(from, to).replace(/\n\s*\/\/ TODO\(wschurman\)[^\n]*\n[^\n]*\n\s*null -> \{\n[^\n]*\n\s*\}/, '');
  fs.writeFileSync(file, s);
}
