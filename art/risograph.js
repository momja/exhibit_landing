"use strict";

// The page and social card use this same script as a dedicated print worker.
(() => {
  const inWorker = typeof document === "undefined";
  const assistants = !inWorker && document.querySelector(".assistants");

  function applyEdge(frame) {
    const tile = document.createElement("canvas");
    tile.width = frame.width;
    tile.height = frame.height;
    tile.getContext("2d").putImageData(frame, 0, 0);
    assistants.style.setProperty("--ink-edge", `url(${tile.toDataURL()})`);
  }

  if (!inWorker) {
    const canvases = [...document.querySelectorAll(".risograph")];
    // Browsers can restrict workers when opening a local HTML file.
    const worker = location.protocol !== "file:" && window.Worker && new Worker(document.currentScript.src);
    function display(index, frame) {
      const canvas = canvases[index];
      canvas.width = frame.width;
      canvas.height = frame.height;
      canvas.getContext("2d").putImageData(frame, 0, 0);
      canvas.classList.add("printed");
    }
    if (worker) {
      worker.onmessage = ({ data }) => data.edge ? applyEdge(data.frame) : display(data.index, data.frame);
      if (assistants) worker.postMessage({ edge: true });
    }

    // Only print nearby sections. Keep the current print during a resize
    // and request a new one once the layout has settled.
    const pending = new Map();
    const resize = new ResizeObserver(entries => {
      for (const { target, contentRect } of entries) {
        const { width, height } = contentRect;
        clearTimeout(pending.get(target));
        if (!width || !height) continue;
        const scale = Math.min(1.5, Math.sqrt(4_000_000 / (width * height)));
        const w = Math.round(width * scale), h = Math.round(height * scale);
        if (target.width === w && target.height === h) continue;
        const index = canvases.indexOf(target);
        // A negative bottom offset extends the print past its section.
        const bleed = Math.max(0, -parseFloat(getComputedStyle(target).bottom)) * scale;
        const send = () => {
          if (worker) worker.postMessage({ index, width: w, height: h, bleed });
          else display(index, print(w, h, bleed));
        };
        if (target.classList.contains("printed")) pending.set(target, setTimeout(send, 120));
        else send();
      }
    });
    const near = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) resize.observe(entry.target);
        else resize.unobserve(entry.target);
      }
    }, { rootMargin: "300px" });
    for (const canvas of canvases) near.observe(canvas);
    if (worker) return;
  }

  // Each ink has its own angle, grain and repeatable halftone screen.
  // Whole numbers of cycles make the edges of the tile seamless.
  const size = 288;
  let seed = 23;
  function grain() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296 - .5;
  }

  function screen(a, b) {
    const tile = new Uint8ClampedArray(size * size);
    const frequency = 2 * Math.PI / size;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = (a * x + b * y) * frequency;
        const v = (a * y - b * x) * frequency;
        const dot = Math.cos(u + grain() * 1.3) + Math.cos(v + grain() * 1.3);
        tile[y * size + x] = 128 + dot * 40 + grain() * 94;
      }
    }
    return tile;
  }
  const red = screen(53, 14);
  const yellow = screen(38, 39);
  const blue = screen(13, 50);

  // Three bits identify the ink passes at a pixel, including overprints.
  // Leave the paper transparent so dusk uses the very same print.
  const colors = new Uint32Array(new Uint8Array([
    0, 0, 0, 0,       239, 61, 37, 255,    255, 190, 32, 255,   237, 86, 20, 255,
    32, 98, 208, 255, 84, 52, 126, 255,    34, 140, 136, 255,   47, 51, 80, 255
  ]).buffer);

  function smooth(lo, hi, value) {
    const t = Math.max(0, Math.min(1, (value - lo) / (hi - lo)));
    return t * t * (3 - 2 * t);
  }

  // A single strip of the blue screen tiles across both edges of the navy ink.
  function printEdge() {
    const height = 168;
    const frame = new ImageData(size, height);
    for (let y = 0; y < height; y++) {
      const coverage = y / (height - 1);
      const tone = smooth(0, 1, coverage);
      for (let i = y * size; i < (y + 1) * size; i++) {
        const dot = blue[i] < 256 * coverage ? 1 : 0;
        frame.data[i * 4 + 3] = 255 * (.35 * tone + .65 * dot);
      }
    }
    return frame;
  }

  function print(width, height, bleed) {
    const frame = new ImageData(width, height);
    const pixels = new Uint32Array(frame.data.buffer);
    // Sample the gradient once per small block, the dots at full resolution.
    const step = 4;
    for (let x = 0; x < width; x += step) {
      const u = (x + step / 2) / width;
      const warm = 1 - smooth(.04, .53, u);
      const gold = smooth(-.18, .38, u) * (1 - smooth(.52, .93, u));
      const cool = smooth(.43, .92, u);
      const start = .18 * Math.sin(Math.PI * u) + .05 * Math.sin(2 * Math.PI * u);
      const peak = .82 + .12 * Math.sin(Math.PI * u);
      for (let y = 0; y < height; y += step) {
        const t = (y + step / 2) / (height - bleed);
        if (t <= start) continue;
        // Taper the density of the dots themselves so the last ones stay crisp.
        const falloff = bleed ? smooth(0, 2 * bleed, height - y) : 1 - .16 * smooth(.85, 1, t);
        const coverage = 187 * smooth(start, peak, t) * falloff;
        const r = warm * coverage, g = gold * coverage, b = cool * coverage;
        for (let j = y; j < Math.min(y + step, height); j++) {
          let i = (j % size) * size + x % size;
          for (let k = x; k < Math.min(x + step, width); k++, i++) {
            const ink = (red[i] < r ? 1 : 0) | (yellow[i] < g ? 2 : 0) | (blue[i] < b ? 4 : 0);
            pixels[j * width + k] = colors[ink];
          }
        }
      }
    }
    return frame;
  }

  if (inWorker) {
    self.onmessage = ({ data: { index, width, height, bleed, edge } }) => {
      const frame = edge ? printEdge() : print(width, height, bleed);
      self.postMessage({ index, frame, edge }, [frame.data.buffer]);
    };
  } else if (assistants) {
    applyEdge(printEdge());
  }
})();
