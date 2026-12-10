import { library, worker } from './pdfAssets.generated';

const literal = (text: string) => JSON.stringify(text).replace(/</g, '\\u003c');
export function pdfHtml(file: string) {
  return `<!doctype html>
<html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' blob:; worker-src blob:; style-src 'unsafe-inline'; font-src data: blob:; img-src data: blob:">
<title>Billete en PDF</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f0f3f6;color:#15263b;font:16px system-ui}
#bar{position:sticky;top:0;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;padding:8px;background:#fff;border-bottom:1px solid #e1e7e6}
button{color:#15263b;font:600 14px system-ui;background:#fff;border:1px solid #d5dfe6;border-radius:8px;min-height:44px;padding:0 10px}button:disabled{opacity:.42}
#paper{overflow:auto;padding:8px;min-height:220px}canvas{display:block;margin:auto;background:#fff;box-shadow:0 2px 6px #0001}
p{text-align:center;padding:0 14px}
</style>
<body><div id="bar" hidden style="display:none">
<button id="previous" type="button" aria-label="Página anterior">‹</button><span id="page" aria-live="polite"></span><button id="next" type="button" aria-label="Página siguiente">›</button>
<button id="minus" type="button" aria-label="Reducir zoom">−</button><button id="plus" type="button" aria-label="Aumentar zoom">+</button>
</div><div id="paper"><p role="status">Abriendo PDF…</p></div>
<script type="module">
const paper = document.querySelector('#paper');
async function openPdf() {
  try {
    const script = code => URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
    const pdfjs = await import(script(${literal(library)}));
    const workerUrl = script(${literal(worker)});
    const port = new Worker(workerUrl);
    const workerError = new Promise((_, reject) => port.addEventListener('error', reject, { once: true }));
    pdfjs.GlobalWorkerOptions.workerPort = port;
    const bytes = Uint8Array.from(atob(${literal(file)}), char => char.charCodeAt(0));
    const task = pdfjs.getDocument({ data: bytes, isEvalSupported: false, useWasm: false });
    const pdf = await Promise.race([task.promise, workerError]);
    const previous = document.querySelector('#previous');
    const next = document.querySelector('#next');
    const plus = document.querySelector('#plus');
    const minus = document.querySelector('#minus');
    let number = 1;
    let zoom = 1;
    let generation = 0;
    async function renderPage() {
      const current = ++generation;
      previous.disabled = number <= 1;
      next.disabled = number >= pdf.numPages;
      plus.disabled = zoom >= 2.5;
      minus.disabled = zoom <= 1;
      document.querySelector('#page').textContent = number + ' / ' + pdf.numPages;
      const page = await pdf.getPage(number);
      const original = page.getViewport({ scale: 1 });
      const display = Math.max(220, paper.clientWidth - 16) * zoom;
      const ratio = Math.min(3, Math.max(1.75, devicePixelRatio));
      const scale = Math.min(display * ratio / original.width, 4200 / Math.max(original.height, original.width));
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      canvas.style.width = display + 'px';
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', 'Página ' + number + ' de ' + pdf.numPages);
      await page.render({ canvas, viewport }).promise;
      if (current === generation) {
        paper.textContent = '';
        paper.appendChild(canvas);
      }
    }
    function showError() {
      paper.innerHTML = '<p role="alert">No se pudo mostrar el PDF. Usa el botón de compartir o descargar para abrir el original.</p>';
    }
    previous.onclick = () => { if (number > 1) { number--; renderPage().catch(showError); } };
    next.onclick = () => { if (number < pdf.numPages) { number++; renderPage().catch(showError); } };
    plus.onclick = () => { zoom = Math.min(2.5, zoom + .5); renderPage().catch(showError); };
    minus.onclick = () => { zoom = Math.max(1, zoom - .5); renderPage().catch(showError); };
    await renderPage();
    document.querySelector('#bar').style.display = 'flex';
    window.addEventListener('resize', () => renderPage().catch(showError));
  } catch {
    paper.innerHTML = '<p role="alert">No se pudo mostrar el PDF. Usa el botón de compartir o descargar para abrir el original.</p>';
  }
}
void openPdf();
</script></body></html>`;
}
