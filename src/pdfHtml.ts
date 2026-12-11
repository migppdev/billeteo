import { library, worker } from './pdfAssets.generated';

const literal = (text: string) => JSON.stringify(text).replace(/</g, '\\u003c');
export function pdfHtml(file: string) {
  return `<!doctype html>
<html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' blob:; worker-src blob:; style-src 'unsafe-inline'; font-src data: blob:; img-src data: blob:">
<title>Billete en PDF</title>
<style>
*{box-sizing:border-box}body{margin:0;height:100vh;display:flex;flex-direction:column;overflow:hidden;background:#f0f3f6;color:#15263b;font:16px system-ui}
#bar{flex:none;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;padding:8px;background:#fff;border-bottom:1px solid #e1e7e6}
button{color:#15263b;font:600 14px system-ui;background:#fff;border:1px solid #d5dfe6;border-radius:8px;min-height:44px;padding:0 10px}button:disabled{opacity:.42}
#paper{flex:1;min-height:0;overflow:auto;padding:8px;touch-action:none}
#page-box{position:relative;margin:0 auto;background:#fff;box-shadow:0 2px 6px #0001;overflow:hidden}canvas{position:absolute;display:block;transform-origin:top left}
p{text-align:center;padding:0 14px}
</style>
<body><div id="bar" hidden style="display:none">
<button id="previous" type="button" aria-label="Página anterior">‹</button><span id="page" aria-live="polite"></span><button id="next" type="button" aria-label="Página siguiente">›</button>
<button id="minus" type="button" aria-label="Reducir zoom">−</button><button id="plus" type="button" aria-label="Aumentar zoom">+</button><span id="zoom" aria-live="polite"></span>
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
    const toolbar = document.querySelector('#bar');
    const pageNumber = document.querySelector('#page');
    const zoomLabel = document.querySelector('#zoom');
    const pageBox = document.createElement('div');
    pageBox.id = 'page-box';
    pageBox.setAttribute('role', 'img');
    const maxZoom = 8;
    const overscan = 128;
    const pixelBudget = 8_000_000;
    let number = 1;
    let zoom = 1;
    let page;
    let displayScale = 1;
    let width = 0;
    let height = 0;
    let frame = 0;
    let pending;
    let painted;
    let displayed;
    let touchGesture;

    function visibleArea() {
      const area = paper.getBoundingClientRect();
      const bounds = pageBox.getBoundingClientRect();
      return {
        left: Math.max(0, Math.floor(area.left - bounds.left)),
        top: Math.max(0, Math.floor(area.top - bounds.top)),
        right: Math.min(width, Math.ceil(area.left + paper.clientWidth - bounds.left)),
        bottom: Math.min(height, Math.ceil(area.top + paper.clientHeight - bounds.top)),
      };
    }

    function contains(region, visible) {
      return region && region.left <= visible.left && region.top <= visible.top &&
        region.right >= visible.right && region.bottom >= visible.bottom;
    }

    function renderVisible() {
      frame = 0;
      if (!page) return;
      const visible = visibleArea();
      if (visible.right <= visible.left || visible.bottom <= visible.top ||
        contains(pending?.region, visible) || contains(painted, visible)) return;

      pending?.task.cancel();
      const region = {
        left: Math.max(0, visible.left - overscan),
        top: Math.max(0, visible.top - overscan),
        right: Math.min(width, visible.right + overscan),
        bottom: Math.min(height, visible.bottom + overscan),
      };
      const boxWidth = region.right - region.left;
      const boxHeight = region.bottom - region.top;
      // Render the visible area at screen resolution, without allocating a canvas for the whole zoomed page.
      const ratio = Math.min(window.devicePixelRatio || 1, Math.sqrt(pixelBudget / (boxWidth * boxHeight)));
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(boxWidth * ratio);
      canvas.height = Math.ceil(boxHeight * ratio);
      canvas.style.left = region.left + 'px';
      canvas.style.top = region.top + 'px';
      canvas.style.width = boxWidth + 'px';
      canvas.style.height = boxHeight + 'px';
      canvas.setAttribute('aria-hidden', 'true');
      const task = page.render({
        canvas,
        viewport: page.getViewport({ scale: displayScale * ratio }),
        transform: [1, 0, 0, 1, -region.left * ratio, -region.top * ratio],
      });
      const request = { task, region };
      pending = request;
      task.promise.then(() => {
        if (pending !== request) return;
        pending = undefined;
        painted = region;
        displayed = { canvas, region, scale: displayScale };
        pageBox.replaceChildren(canvas);
        scheduleRender();
      }).catch(() => {
        if (pending !== request) return;
        pending = undefined;
        showError();
      });
    }

    function scheduleRender() {
      if (!frame) frame = requestAnimationFrame(renderVisible);
    }

    function moveAnchor(anchor) {
      const bounds = pageBox.getBoundingClientRect();
      paper.scrollLeft += bounds.left + anchor.x * displayScale - anchor.screenX;
      paper.scrollTop += bounds.top + anchor.y * displayScale - anchor.screenY;
    }

    function layout(anchor) {
      if (!page) return;
      const original = page.getViewport({ scale: 1 });
      displayScale = Math.max(1, paper.clientWidth - 16) * zoom / original.width;
      const viewport = page.getViewport({ scale: displayScale });
      width = Math.ceil(viewport.width);
      height = Math.ceil(viewport.height);
      pageBox.style.width = width + 'px';
      pageBox.style.height = height + 'px';
      pending?.task.cancel();
      pending = undefined;
      painted = undefined;
      if (displayed) {
        // Keep a preview under the fingers until the sharp render arrives.
        const factor = displayScale / displayed.scale;
        displayed.canvas.style.left = displayed.region.left * factor + 'px';
        displayed.canvas.style.top = displayed.region.top * factor + 'px';
        displayed.canvas.style.transform = 'scale(' + factor + ')';
      }
      if (anchor) moveAnchor(anchor);
      scheduleRender();
    }

    function showError() {
      page = undefined;
      pending?.task.cancel();
      pending = undefined;
      paper.innerHTML = '<p role="alert">No se pudo mostrar el PDF. Usa el botón de compartir o descargar para abrir el original.</p>';
    }

    async function openPage(target) {
      number = target;
      page = undefined;
      pending?.task.cancel();
      pending = undefined;
      displayed = undefined;
      touchGesture = undefined;
      pageBox.replaceChildren();
      previous.disabled = number <= 1;
      next.disabled = number >= pdf.numPages;
      pageNumber.textContent = number + ' / ' + pdf.numPages;
      const loaded = await pdf.getPage(target);
      if (number !== target) return;
      page = loaded;
      pageBox.setAttribute('aria-label', 'Página ' + number + ' de ' + pdf.numPages);
      paper.replaceChildren(pageBox);
      paper.scrollTo(0, 0);
      layout();
    }

    function pointOnPage(screenX, screenY) {
      const bounds = pageBox.getBoundingClientRect();
      return { x: (screenX - bounds.left) / displayScale, y: (screenY - bounds.top) / displayScale, screenX, screenY };
    }

    function centerPoint() {
      const bounds = paper.getBoundingClientRect();
      return pointOnPage(bounds.left + paper.clientWidth / 2, bounds.top + paper.clientHeight / 2);
    }

    function setZoom(value, anchor) {
      if (!page) return;
      const nextZoom = Math.max(1, Math.min(maxZoom, value));
      if (nextZoom !== zoom) {
        zoom = nextZoom;
        layout(anchor);
      }
      plus.disabled = zoom >= maxZoom;
      minus.disabled = zoom <= 1;
      zoomLabel.textContent = Math.round(zoom * 100) + ' %';
    }

    function pinchGeometry(touches) {
      const [a, b] = touches;
      return {
        distance: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
        screenX: (a.clientX + b.clientX) / 2,
        screenY: (a.clientY + b.clientY) / 2,
      };
    }

    function resetTouch(event) {
      touchGesture = undefined;
      if (!page) return;

      if (event.touches.length === 1) {
        const [finger] = event.touches;
        touchGesture = { kind: 'pan', x: finger.clientX, y: finger.clientY };
      } else if (event.touches.length === 2) {
        const { distance, screenX, screenY } = pinchGeometry(event.touches);
        if (distance) {
          touchGesture = { kind: 'pinch', distance, zoom, anchor: pointOnPage(screenX, screenY) };
        }
      }
    }

    // Own both the pan and the pinch so Android cannot take over a drag before the second finger lands.
    paper.addEventListener('touchstart', resetTouch, { passive: true });
    paper.addEventListener('touchend', resetTouch, { passive: true });
    paper.addEventListener('touchcancel', () => { touchGesture = undefined; });
    paper.addEventListener('touchmove', event => {
      if (!touchGesture || !page) return;
      if (event.cancelable) event.preventDefault();

      if (touchGesture.kind === 'pan' && event.touches.length === 1) {
        const [finger] = event.touches;
        paper.scrollLeft += touchGesture.x - finger.clientX;
        paper.scrollTop += touchGesture.y - finger.clientY;
        touchGesture = { kind: 'pan', x: finger.clientX, y: finger.clientY };
      } else if (touchGesture.kind === 'pinch' && event.touches.length === 2) {
        const { distance, screenX, screenY } = pinchGeometry(event.touches);
        const anchor = { ...touchGesture.anchor, screenX, screenY };
        const before = zoom;
        setZoom(touchGesture.zoom * distance / touchGesture.distance, anchor);
        if (before === zoom) moveAnchor(anchor);
      }
    }, { passive: false });
    paper.addEventListener('scroll', scheduleRender, { passive: true });

    previous.onclick = () => { if (number > 1) openPage(number - 1).catch(showError); };
    next.onclick = () => { if (number < pdf.numPages) openPage(number + 1).catch(showError); };
    plus.onclick = () => setZoom(zoom * 1.5, centerPoint());
    minus.onclick = () => setZoom(zoom / 1.5, centerPoint());
    toolbar.hidden = false;
    toolbar.style.display = 'flex';
    await openPage(1);
    setZoom(1);
    window.addEventListener('resize', () => layout(centerPoint()));
  } catch {
    paper.innerHTML = '<p role="alert">No se pudo mostrar el PDF. Usa el botón de compartir o descargar para abrir el original.</p>';
  }
}
void openPdf();
</script></body></html>`;
}
