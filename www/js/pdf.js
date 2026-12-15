// Reading PDF letters (for example from Kivra or an e-service) on the phone.
// Pages with real text are read directly, which is instant and exact; scanned pages are turned into
// pictures and read by the same on-device text recognition as photos. Nothing is uploaded.
let lib = null;
async function pdfjs() {
  if (lib) return lib;
  lib = await import('../vendor/pdfjs/pdf.min.mjs');
  lib.GlobalWorkerOptions.workerSrc = new URL('../vendor/pdfjs/pdf.worker.min.mjs', import.meta.url).href;
  return lib;
}

export const isPdf = (file) => file && (file.type === 'application/pdf' || /\.pdf$/i.test(file.name || ''));

// Rebuild lines from the positioned text pieces of a page.
function pageText(content) {
  let out = '', lastY = null;
  for (const it of content.items) {
    if (!('str' in it)) continue;
    const y = Math.round(it.transform[5]);
    if (lastY !== null && Math.abs(y - lastY) > 2 && !out.endsWith('\n')) out += '\n';
    out += it.str;
    if (it.hasEOL) out += '\n';
    lastY = y;
  }
  return out.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

/**
 * Opens a PDF and returns its pages: { text } for pages with text, { canvas } for scanned pages.
 * At most maxPages pages are read (official letters are short).
 */
export async function readPdf(file, { maxPages = 12, onPage } = {}) {
  const { getDocument } = await pdfjs();
  const data = new Uint8Array(await file.arrayBuffer());
  const task = getDocument({ data, wasmUrl: new URL('../vendor/pdfjs/wasm/', import.meta.url).href, isEvalSupported: false });
  const doc = await task.promise;
  const n = Math.min(doc.numPages, maxPages);
  const pages = [];
  for (let i = 1; i <= n; i++) {
    onPage?.(i, n);
    const page = await doc.getPage(i);
    const text = pageText(await page.getTextContent());
    if (text.replace(/\s/g, '').length >= 40) { pages.push({ text }); continue; }
    // A scanned page: render it at about 1800 px wide for text recognition.
    const vp1 = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: Math.min(3, 1800 / vp1.width) });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width); canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, canvas, viewport }).promise;
    pages.push({ canvas, blank: isBlank(ctx, canvas) });
  }
  const total = doc.numPages;
  await task.destroy();
  return { pages: pages.filter((p) => !p.blank), total };
}

// Empty back sides of scanned letters are skipped.
function isBlank(ctx, c) {
  const step = 8, d = ctx.getImageData(0, 0, c.width, c.height).data;
  let dark = 0, n = 0;
  for (let i = 0; i < d.length; i += 4 * step) { n++; if (d[i] < 140) dark++; }
  return dark / n < 0.002;
}
