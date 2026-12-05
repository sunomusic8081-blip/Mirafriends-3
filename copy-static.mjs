import {copyFile,mkdir} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
for (const f of ['manifest.webmanifest','service-worker.js','asset__pwa-192.png','asset__pwa-512.png','asset__icon.svg','favicon.svg']) {
  try { await copyFile(f,`dist/${f}`); } catch {}
}
