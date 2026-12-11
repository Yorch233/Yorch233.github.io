import { rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const generated = fileURLToPath(new URL('../public/slide/hello/', import.meta.url));
const cli = fileURLToPath(new URL('../node_modules/@slidev/cli/bin/slidev.mjs', import.meta.url));

// This directory contains only generated output; remove old hashed assets.
rmSync(generated, { recursive: true, force: true });
execFileSync(process.execPath, [cli, 'build', 'slides/hello.md', '--base', '/slide/hello/', '--out', '../public/slide/hello', '--without-notes'], { cwd: root, stdio: 'inherit' });
