import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

for (const dir of ['assets', 'data', 'recursos', 'images']) {
  await fs.rm(path.join(rootDir, dir), { recursive: true, force: true });
}
