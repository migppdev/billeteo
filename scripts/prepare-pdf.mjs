import { readFile, writeFile } from 'node:fs/promises';

const directory = new URL('../node_modules/pdfjs-dist/legacy/build/', import.meta.url);
const [library, worker] = await Promise.all(['pdf.min.mjs', 'pdf.worker.min.mjs'].map(file =>
  readFile(new URL(file, directory), 'utf8')));
await writeFile(new URL('../src/pdfAssets.generated.ts', import.meta.url),
  `// Generated from the installed PDF.js distribution.\nexport const library = ${JSON.stringify(library)};\nexport const worker = ${JSON.stringify(worker)};\n`);
