(() => {
  const TOTAL_SOURCE_FRAMES = 300;
  const KEYFRAMES = [];
  for (let n = 1; n <= TOTAL_SOURCE_FRAMES; n++) {
    if (n % 5 !== 2) {
      KEYFRAMES.push(n);
    }
  }

  const FRAME_COUNT = KEYFRAMES.length;
  const FRAME_DIR = "images";
  const FRAME_PREFIX = "ezgif-frame-";
  const FRAME_EXT = ".jpg";
  const DAMPING = 8.5;

  const canvas = document.getElementById("frame-canvas");
  const ctx = canvas.getContext("2d", { alpha: false });

  const compCanvas = document.createElement("canvas");
  const compCtx = compCanvas.getContext("2d");

  const frames = new Array(FRAME_COUNT);
  const loaded = new Array(FRAME_COUNT).fill(false);

  let targetFrame = 0;
  let currentFrame = 0;
  let lastDrawnFrame = -1;
  let lastDrawnDpr = 0;
  let needsRedraw = true;
  let lastTime = performance.now();

  let viewportW = 0;
  let viewportH = 0;
  let dpr = 1;

  function frameSrc(keyframeIndex) {
    const num = String(KEYFRAMES[keyframeIndex]).padStart(3, "0");
    return `${FRAME_DIR}/${FRAME_PREFIX}${num}${FRAME_EXT}`;
  }

  function smootherstep(t) {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewportW = window.innerWidth;
    viewportH = window.innerHeight;

    canvas.width = Math.round(viewportW * dpr);
    canvas.height = Math.round(viewportH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    needsRedraw = true;
  }

  function getScrollProgress() {
    const doc = document.documentElement;
    const scrollTop = window.scrollY || doc.scrollTop || document.body.scrollTop || 0;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    return Math.min(1, Math.max(0, scrollTop / maxScroll));
  }

  function updateTargetFromScroll() {
    targetFrame = getScrollProgress() * (FRAME_COUNT - 1);
  }

  function getNearestLoadedIndex(index) {
    if (loaded[index]) return index;
    for (let offset = 1; offset < FRAME_COUNT; offset++) {
      if (index - offset >= 0 && loaded[index - offset]) return index - offset;
      if (index + offset < FRAME_COUNT && loaded[index + offset]) return index + offset;
    }
    return -1;
  }

  function composeBlendedFrame(imgA, imgB, blendAlpha) {
    const w = imgA.naturalWidth;
    const h = imgA.naturalHeight;
    if (compCanvas.width !== w || compCanvas.height !== h) {
      compCanvas.width = w;
      compCanvas.height = h;
      compCtx.imageSmoothingEnabled = true;
      compCtx.imageSmoothingQuality = "high";
    }

    compCtx.globalCompositeOperation = "source-over";
    compCtx.clearRect(0, 0, w, h);
    compCtx.globalAlpha = 1;
    compCtx.drawImage(imgA, 0, 0, w, h);

    if (imgB && blendAlpha > 0.002) {
      compCtx.globalAlpha = blendAlpha;
      compCtx.drawImage(imgB, 0, 0, w, h);
    }

    compCtx.globalAlpha = 1;
    compCtx.globalCompositeOperation = "destination-in";
    const edgeGrad = compCtx.createLinearGradient(0, 0, w, 0);
    edgeGrad.addColorStop(0, "rgba(0,0,0,0)");
    edgeGrad.addColorStop(0.03, "rgba(0,0,0,1)");
    edgeGrad.addColorStop(0.97, "rgba(0,0,0,1)");
    edgeGrad.addColorStop(1, "rgba(0,0,0,0)");
    compCtx.fillStyle = edgeGrad;
    compCtx.fillRect(0, 0, w, h);

    compCtx.globalCompositeOperation = "source-over";
  }

  function renderFrame(frameValue) {
    const clamped = Math.min(FRAME_COUNT - 1, Math.max(0, frameValue));
    const baseIdx = Math.floor(clamped);
    const nextIdx = Math.min(FRAME_COUNT - 1, baseIdx + 1);
    const rawFrac = clamped - baseIdx;
    const blend = smootherstep(rawFrac);

    const imgAIdx = getNearestLoadedIndex(baseIdx);
    if (imgAIdx === -1) return;

    const imgA = frames[imgAIdx];
    const imgB =
      nextIdx !== baseIdx && imgAIdx === baseIdx && loaded[nextIdx]
        ? frames[nextIdx]
        : null;

    composeBlendedFrame(imgA, imgB, blend);

    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, viewportW, viewportH);

    const progress = clamped / (FRAME_COUNT - 1);
    const microScale = 1 + progress * 0.025;

    const imgRatio = compCanvas.width / compCanvas.height;
    const viewRatio = viewportW / viewportH;

    let drawW;
    let drawH;
    if (viewRatio > imgRatio) {
      drawH = viewportH * microScale;
      drawW = drawH * imgRatio;
    } else {
      drawW = viewportW * microScale;
      drawH = drawW / imgRatio;
    }

    const x = (viewportW - drawW) * 0.5;
    const y = (viewportH - drawH) * 0.5;

    ctx.drawImage(compCanvas, x, y, drawW, drawH);

    lastDrawnFrame = frameValue;
    lastDrawnDpr = dpr;
    needsRedraw = false;
  }

  function preloadFrames() {
    let settledCount = 0;
    // Tell effects.js how many frames are done (used by the loader)
    function reportProgress() {
      settledCount++;
      window.dispatchEvent(new CustomEvent("frameprogress", {
        detail: { done: settledCount, total: order.length }
      }));
    }

    // Coarse pass first (every 8th, then 4th, 2nd, rest) so scrolling works early.
    // With data saver on, only every 4th frame is downloaded.
    const saveData = navigator.connection && navigator.connection.saveData;
    const order = [];
    const queued = new Set();
    (saveData ? [8, 4] : [8, 4, 2, 1]).forEach((step) => {
      for (let i = 0; i < FRAME_COUNT; i += step) {
        if (!queued.has(i)) {
          queued.add(i);
          order.push(i);
        }
      }
    });

    order.forEach((i) => {
      const img = new Image();
      img.decoding = "async";
      frames[i] = img;

      const markReady = () => {
        loaded[i] = true;
        if (i === 0 || Math.abs(currentFrame - i) < 1.5) {
          needsRedraw = true;
        }
        reportProgress();
      };

      img.onload = () => {
        if (typeof img.decode === "function") {
          img.decode().then(markReady).catch(markReady);
        } else {
          markReady();
        }
      };

      // A failed frame still counts as done so the loader never hangs
      img.onerror = reportProgress;

      img.src = frameSrc(i);
    });
  }

  function tick(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    updateTargetFromScroll();

    const diff = targetFrame - currentFrame;
    if (Math.abs(diff) > 0.0003) {
      const factor = 1 - Math.exp(-DAMPING * dt);
      currentFrame += diff * factor;
    } else if (currentFrame !== targetFrame) {
      currentFrame = targetFrame;
    }

    if (
      needsRedraw ||
      Math.abs(currentFrame - lastDrawnFrame) > 0.0003 ||
      dpr !== lastDrawnDpr
    ) {
      renderFrame(currentFrame);
    }

    requestAnimationFrame(tick);
  }

  window.addEventListener("scroll", updateTargetFromScroll, { passive: true });
  window.addEventListener("resize", () => {
    resizeCanvas();
    updateTargetFromScroll();
  });
  window.addEventListener("pageshow", () => {
    updateTargetFromScroll();
    currentFrame = targetFrame;
    needsRedraw = true;
  });

  resizeCanvas();
  updateTargetFromScroll();
  currentFrame = targetFrame;
  preloadFrames();
  requestAnimationFrame(tick);
})();
