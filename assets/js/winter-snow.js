/* ============================================================================
   WINTER SNOWFALL & FROST ENGINE (Canvas2D)
   ----------------------------------------------------------------------------
   Layered, depth-of-field winter snowfall with soft bokeh orbs, crystalline
   six-point snowflakes, gentle mouse-responsive breeze, and scroll parallax.
   Automatically adapts palette for dark & light themes, pauses in hidden tabs,
   and respects prefers-reduced-motion.
   ============================================================================ */

(function () {
  "use strict";

  const cfg = window.PORTFOLIO_CONFIG || {};
  const winterCfg = cfg.winter || {};
  if (winterCfg.enabled === false) {
    const btn = document.getElementById("winter-toggle-btn");
    if (btn) btn.style.display = "none";
    return;
  }

  const DEFAULTS = {
    density: typeof winterCfg.density === "number" ? winterCfg.density : 95,
    wind: typeof winterCfg.wind === "number" ? winterCfg.wind : 0.35,
    frostGlow: winterCfg.frostGlow !== false,
  };

  const ACCENT_FROST = {
    "violet-amber": "rgba(196, 181, 253, 0.85)",
    "cyan-emerald": "rgba(165, 243, 252, 0.85)",
    "indigo-rose": "rgba(199, 210, 254, 0.85)",
  };

  const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = reducedQuery.matches;
  let snowEnabled = localStorage.getItem("portfolio-winter") !== "off" && !reduced;

  let canvas = null;
  let ctx = null;
  let rafId = 0;
  let lastTime = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let flakes = [];
  let sprites = null;

  // Interactive wind & scroll state
  let pointerX = -9999;
  let pointerY = -9999;
  let pointerVX = 0;
  let lastPointerX = -9999;
  let windCurrent = DEFAULTS.wind;
  let lastScrollY = window.scrollY || 0;
  let scrollImpulse = 0;

  function themePalette() {
    const theme = document.documentElement.getAttribute("data-theme") || "dark";
    const accent = document.documentElement.getAttribute("data-accent") || "violet-amber";
    if (theme === "light") {
      return {
        core: "rgba(255, 255, 255, 0.96)",
        halo: "rgba(224, 242, 254, 0.55)",
        crystal: "rgba(255, 255, 255, 0.92)",
        crystalStroke: "rgba(148, 197, 232, 0.55)",
        tint: "rgba(240, 249, 255, 0.9)",
      };
    }
    return {
      core: "rgba(248, 250, 252, 0.95)",
      halo: "rgba(186, 230, 253, 0.45)",
      crystal: "rgba(224, 242, 254, 0.92)",
      crystalStroke: "rgba(186, 230, 253, 0.72)",
      tint: ACCENT_FROST[accent] || "rgba(186, 230, 253, 0.85)",
    };
  }

  function makeSoftSprite(size, innerColor, outerColor) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const g = c.getContext("2d");
    const half = size / 2;
    const grad = g.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.38, outerColor);
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    return c;
  }

  function makeCrystalSprite(size, strokeColor, coreColor) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const g = c.getContext("2d");
    const half = size / 2;
    const arm = half * 0.78;

    g.translate(half, half);
    g.strokeStyle = strokeColor;
    g.lineCap = "round";
    g.lineWidth = Math.max(1.2, size * 0.045);

    for (let i = 0; i < 6; i++) {
      g.save();
      g.rotate((Math.PI / 3) * i);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -arm);
      // Crystalline side branches
      const b1 = arm * 0.48;
      const b2 = arm * 0.72;
      g.moveTo(0, -b1);
      g.lineTo(-arm * 0.22, -b1 - arm * 0.16);
      g.moveTo(0, -b1);
      g.lineTo(arm * 0.22, -b1 - arm * 0.16);
      g.moveTo(0, -b2);
      g.lineTo(-arm * 0.14, -b2 - arm * 0.11);
      g.moveTo(0, -b2);
      g.lineTo(arm * 0.14, -b2 - arm * 0.11);
      g.stroke();
      g.restore();
    }

    const core = g.createRadialGradient(0, 0, 0, 0, 0, half * 0.32);
    core.addColorStop(0, coreColor);
    core.addColorStop(1, "rgba(255, 255, 255, 0)");
    g.fillStyle = core;
    g.beginPath();
    g.arc(0, 0, half * 0.32, 0, Math.PI * 2);
    g.fill();

    return c;
  }

  function rebuildSprites() {
    const pal = themePalette();
    sprites = {
      soft: makeSoftSprite(48, pal.core, pal.halo),
      tinted: makeSoftSprite(48, pal.core, pal.tint),
      crystal: makeCrystalSprite(64, pal.crystalStroke, pal.crystal),
    };
  }

  function createFlake(randomY) {
    // Depth layers: 0 = distant dust, 1 = mid flakes, 2 = foreground bokeh/crystals
    const r = Math.random();
    const layer = r < 0.45 ? 0 : r < 0.85 ? 1 : 2;
    const isCrystal = layer >= 1 && Math.random() < (layer === 2 ? 0.34 : 0.14);
    const isTinted = !isCrystal && Math.random() < 0.28;

    const baseSize =
      layer === 0
        ? 4 + Math.random() * 5
        : layer === 1
        ? 7 + Math.random() * 8
        : 12 + Math.random() * 14;

    return {
      x: Math.random() * (width || window.innerWidth),
      y: randomY ? Math.random() * (height || window.innerHeight) : -24 - Math.random() * 40,
      layer,
      kind: isCrystal ? "crystal" : isTinted ? "tinted" : "soft",
      size: isCrystal ? baseSize * 1.45 : baseSize,
      vy:
        layer === 0
          ? 18 + Math.random() * 18
          : layer === 1
          ? 32 + Math.random() * 26
          : 48 + Math.random() * 34,
      vxDrift: (Math.random() - 0.5) * 14,
      swayAmp: 10 + Math.random() * (layer === 2 ? 26 : 16),
      swayFreq: 0.6 + Math.random() * 1.2,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * (isCrystal ? 0.9 : 0.2),
      alpha:
        layer === 0
          ? 0.28 + Math.random() * 0.28
          : layer === 1
          ? 0.45 + Math.random() * 0.35
          : 0.52 + Math.random() * 0.34,
      twinkleSpeed: 1.2 + Math.random() * 2.2,
      parallax: layer === 0 ? 0.08 : layer === 1 ? 0.18 : 0.32,
    };
  }

  function targetFlakeCount() {
    const areaRatio = Math.min(1.6, Math.max(0.45, (width * height) / (1440 * 900)));
    return Math.round(DEFAULTS.density * areaRatio);
  }

  function resize() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const desired = targetFlakeCount();
    while (flakes.length < desired) flakes.push(createFlake(true));
    if (flakes.length > desired) flakes.length = desired;
  }

  function step(now) {
    if (!snowEnabled || !ctx) {
      rafId = 0;
      return;
    }

    if (!lastTime) lastTime = now;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    // Ease wind toward baseline + gentle gust wave + pointer velocity
    const gust = Math.sin(now * 0.00035) * 0.22;
    const targetWind = DEFAULTS.wind + gust + pointerVX * 0.015;
    windCurrent += (targetWind - windCurrent) * Math.min(1, dt * 3.5);
    pointerVX *= Math.pow(0.08, dt);

    const scrollDelta = scrollImpulse;
    scrollImpulse *= Math.pow(0.04, dt);

    ctx.clearRect(0, 0, width, height);

    const tSec = now * 0.001;
    const interactRadius = 115;

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      const sway = Math.sin(tSec * f.swayFreq + f.phase) * f.swayAmp;

      f.x += (f.vxDrift + windCurrent * (22 + f.layer * 14) + sway * 0.45) * dt;
      f.y += f.vy * dt - scrollDelta * f.parallax * 0.14;
      f.rot += f.rotSpeed * dt;

      // Subtle cursor repulsion so flakes swirl gracefully around the mouse
      if (pointerX > -1000 && f.layer >= 1) {
        const dx = f.x - pointerX;
        const dy = f.y - pointerY;
        const distSq = dx * dx + dy * dy;
        if (distSq > 1 && distSq < interactRadius * interactRadius) {
          const dist = Math.sqrt(distSq);
          const push = (1 - dist / interactRadius) * 48 * dt;
          f.x += (dx / dist) * push;
          f.y += (dy / dist) * push * 0.55;
        }
      }

      // Wrap horizontally & recycle vertically
      if (f.x < -36) f.x = width + 36;
      else if (f.x > width + 36) f.x = -36;

      if (f.y > height + 36) {
        f.y = -24 - Math.random() * 24;
        f.x = Math.random() * width;
      } else if (f.y < -64) {
        f.y = height + 24;
        f.x = Math.random() * width;
      }

      const twinkle = 0.84 + 0.16 * Math.sin(tSec * f.twinkleSpeed + f.phase);
      const sprite = sprites[f.kind];
      const half = f.size * 0.5;

      ctx.globalAlpha = f.alpha * twinkle;
      if (f.kind === "crystal") {
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.drawImage(sprite, -half, -half, f.size, f.size);
        ctx.restore();
      } else {
        ctx.drawImage(sprite, f.x - half, f.y - half, f.size, f.size);
      }
    }

    ctx.globalAlpha = 1;
    rafId = requestAnimationFrame(step);
  }

  function startLoop() {
    if (rafId || !snowEnabled || document.hidden) return;
    lastTime = 0;
    rafId = requestAnimationFrame(step);
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function onPointerMove(e) {
    if (lastPointerX > -1000) {
      pointerVX = Math.max(-60, Math.min(60, e.clientX - lastPointerX));
    }
    lastPointerX = e.clientX;
    pointerX = e.clientX;
    pointerY = e.clientY;
  }

  function onPointerLeave() {
    pointerX = -9999;
    pointerY = -9999;
    lastPointerX = -9999;
  }

  function onScroll() {
    const sy = window.scrollY || 0;
    const dy = sy - lastScrollY;
    lastScrollY = sy;
    scrollImpulse = Math.max(-90, Math.min(90, scrollImpulse + dy * 0.35));
  }

  function onVisibilityChange() {
    if (document.hidden) stopLoop();
    else startLoop();
  }

  function mount() {
    if (canvas) return;
    canvas = document.createElement("canvas");
    canvas.id = "winter-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) {
      canvas.remove();
      canvas = null;
      return;
    }

    rebuildSprites();
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    startLoop();
  }

  function unmount() {
    stopLoop();
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerleave", onPointerLeave);
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    if (canvas) {
      canvas.remove();
      canvas = null;
      ctx = null;
    }
    flakes = [];
  }

  function applyWinterState(on) {
    snowEnabled = Boolean(on) && !reduced;
    localStorage.setItem("portfolio-winter", snowEnabled ? "on" : "off");
    document.body.classList.toggle("winter-active", snowEnabled);
    document.body.classList.toggle("winter-frost", snowEnabled && DEFAULTS.frostGlow);

    const btn = document.getElementById("winter-toggle-btn");
    if (btn) {
      btn.classList.toggle("active", snowEnabled);
      btn.setAttribute("aria-pressed", String(snowEnabled));
      btn.title = snowEnabled
        ? "Winter snow ON (click to disable)"
        : "Winter snow OFF (click to enable)";
    }

    if (snowEnabled) {
      mount();
    } else {
      unmount();
    }
  }

  const toggleBtn = document.getElementById("winter-toggle-btn");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => applyWinterState(!snowEnabled));
  }

  // Sync snow palette whenever Accent or Theme changes
  const attrObserver = new MutationObserver(() => {
    if (snowEnabled && canvas) {
      rebuildSprites();
    }
  });
  attrObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-accent", "data-theme"],
  });

  if (typeof reducedQuery.addEventListener === "function") {
    reducedQuery.addEventListener("change", (e) => {
      reduced = e.matches;
      if (reduced) applyWinterState(false);
    });
  }

  window.WinterSnow = {
    enable: () => applyWinterState(true),
    disable: () => applyWinterState(false),
    toggle: () => applyWinterState(!snowEnabled),
    isEnabled: () => snowEnabled,
  };

  applyWinterState(snowEnabled);
})();
