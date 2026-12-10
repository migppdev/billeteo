import { readFile, writeFile } from 'node:fs/promises';
import { transform } from 'esbuild';

const directory = new URL('../node_modules/pdfjs-dist/legacy/build/', import.meta.url);

async function prepare(file, format) {
  const source = await readFile(new URL(file, directory), 'utf8');
  const compiled = await transform(source, {
    format,
    legalComments: 'inline',
    minify: true,
    target: 'chrome74',
  });
  return compiled.code;
}

const [library, worker] = await Promise.all([
  prepare('pdf.min.mjs', 'esm'),
  prepare('pdf.worker.min.mjs', 'iife'),
]);
await writeFile(new URL('../src/pdfAssets.generated.ts', import.meta.url),
  `// Generated from the installed PDF.js distribution.\nexport const library = ${JSON.stringify(library)};\nexport const worker = ${JSON.stringify(worker)};\n`);
