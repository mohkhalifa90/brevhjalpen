// On-device text recognition (Tesseract, Swedish model). Everything stays in the browser / app.
let workerPromise = null;
let currentProgress = null;
const abs = (p) => new URL(p, document.baseURI).href;

function loadScript(src) {
  return new Promise((ok, fail) => {
    if (window.Tesseract) return ok();
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = () => fail(new Error('script'));
    document.head.appendChild(s);
  });
}

async function getWorker(onProgress) {
  currentProgress = onProgress;
  if (!workerPromise) {
    workerPromise = (async () => {
      await loadScript(abs('vendor/tesseract/tesseract.min.js'));
      const worker = await window.Tesseract.createWorker('swe', 1, {
        workerPath: abs('vendor/tesseract/worker.min.js'),
        corePath: abs('vendor/tesseract/'),
        langPath: abs('vendor/lang'),
        // Android packaging unpacks *.gz assets and drops the extension, so the app ships
        // swe.traineddata while the web version serves the smaller swe.traineddata.gz.
        gzip: !window.Capacitor,
        logger: (m) => currentProgress && currentProgress(m),
      });
      await worker.setParameters({ preserve_interword_spaces: '1', user_defined_dpi: '300' });
      return worker;
    })().catch((e) => { workerPromise = null; throw e; });
  }
  return workerPromise;
}

// Brightness (0–255) and sharpness of the photo, measured before any processing.
// Sharpness = variance of a Laplacian filter on a small greyscale copy: low values mean a blurry photo.
export function measureQuality(d, w, h) {
  const step = Math.max(1, Math.round(Math.max(w, h) / 700));
  const sw = Math.floor(w / step), sh = Math.floor(h / step);
  const g = new Float32Array(sw * sh);
  const hist = new Uint32Array(256);
  let sum = 0;
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
    const i = ((y * step) * w + x * step) * 4;
    const v = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
    g[y * sw + x] = v; sum += v; hist[v | 0]++;
  }
  // The paper is the bright part of the photo: judge light by the 90th percentile, not the mean,
  // so a white letter on a dark table is not called dark.
  let acc = 0, paper = 255;
  for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= sw * sh * 0.9) { paper = v; break; } }
  let n = 0, m = 0, m2 = 0;
  for (let y = 1; y < sh - 1; y++) for (let x = 1; x < sw - 1; x++) {
    const k = y * sw + x;
    const lap = g[k - 1] + g[k + 1] + g[k - sw] + g[k + sw] - 4 * g[k];
    n++; const dlt = lap - m; m += dlt / n; m2 += dlt * (lap - m);
  }
  return { brightness: sum / (sw * sh), paper, sharpness: n > 1 ? m2 / (n - 1) : 0 };
}
// Returns 'dark', 'blurry' or null. Thresholds are loose on purpose: the reader can always continue.
export function qualityProblem(q) {
  if (!q) return null;
  if (q.paper < 95) return 'dark';
  if (q.sharpness < 40) return 'blurry';
  return null;
}

// Scale, convert to greyscale and stretch contrast. Helps a lot with phone photos.
export async function prepareImage(file) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(async () => {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    await img.decode();
    return img;
  });
  const w0 = bmp.width, h0 = bmp.height;
  const scale = Math.min(1, 2400 / Math.max(w0, h0)) * (Math.max(w0, h0) < 1200 ? 1.6 : 1);
  const w = Math.round(w0 * scale), h = Math.round(h0 * scale);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(bmp, 0, 0, w, h);
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  c.quality = measureQuality(d, w, h);
  const hist = new Uint32Array(256);
  for (let i = 0; i < d.length; i += 4) {
    const g = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) | 0;
    d[i] = d[i + 1] = d[i + 2] = g; hist[g]++;
  }
  // 2 % / 98 % percentiles for a robust contrast stretch.
  const total = w * h; let acc = 0, lo = 0, hi = 255;
  for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc > total * 0.02) { lo = v; break; } }
  acc = 0;
  for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc > total * 0.02) { hi = v; break; } }
  const range = Math.max(1, hi - lo);
  for (let i = 0; i < d.length; i += 4) {
    const v = Math.max(0, Math.min(255, ((d[i] - lo) * 255) / range));
    d[i] = d[i + 1] = d[i + 2] = v;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

// Never hang silently: if the engine reports nothing for a while, stop and say so.
function watchdog(ms) {
  let timer, reject;
  const p = new Promise((_, r) => { reject = r; });
  const kick = () => { clearTimeout(timer); timer = setTimeout(() => reject(new Error('timeout')), ms); };
  kick();
  return { p, kick, stop: () => clearTimeout(timer) };
}

export async function recognize(canvas, onProgress) {
  const dog = watchdog(60000);
  const progress = (m) => { dog.kick(); onProgress && onProgress(m); };
  try {
    const worker = await Promise.race([getWorker(progress), dog.p]);
    const { data } = await Promise.race([worker.recognize(canvas), dog.p]);
    return { text: data.text || '', confidence: data.confidence || 0 };
  } catch (e) {
    workerPromise = null;
    throw e;
  } finally { dog.stop(); }
}
