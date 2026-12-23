// Use Node 22+. Copy each original lab, then apply its licensed Cloudflare overlay.
import { cp, mkdir, mkdtemp, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
const root = fileURLToPath(new URL('../', import.meta.url));
const destination = process.argv[2] ? resolve(process.argv[2]) : await mkdtemp(join(tmpdir(), 'ipa-cloudflare-'));
for (const level of ['sd','smp','sma']) {
  const out = join(destination, level);
  // Fail if the directory already exists to prevent stale assets.
  await mkdir(out, { recursive: false });
  await cp(join(root, level), out, { recursive: true });
  await cp(join(root, 'cloudflare', level), out, { recursive: true });
  // Preserve legacy production cover paths as well as /assets paths.
  for (const file of await readdir(join(out, 'assets'))) {
    if (/^cover-.*[.]jpg$/i.test(file)) await cp(join(out, 'assets', file), join(out, file));
  }
  console.log(out);
}
