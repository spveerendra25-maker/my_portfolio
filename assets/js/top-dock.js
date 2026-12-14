/* ============================================================================
   SABLE DOCK SPRING CONTROLLER
   Exact vanilla JS port of ThreeUI's `topDockController.ts`
   Configured for Sable Dock parameters:
     proximity: 122, spring: 0.19, damping: 0.70,
     widthGrowth: 17, heightGrowth: 16, drop: 3.5, lockTrack: true
   ============================================================================ */

(function () {
  "use strict";

  const SABLE_OPTIONS = {
    proximity: 122,
    spring: 0.19,
    damping: 0.7,
    widthGrowth: 17,
    heightGrowth: 16,
    drop: 3.5,
    axis: "x",
    distribute: false,
    lockTrack: true,
  };

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function createTopDockController(root, getOptions) {
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const precisionQuery = window.matchMedia("(hover:hover) and (pointer:fine)");
    const items = Array.from(root.querySelectorAll("[data-dock-item]")).map((element) => ({
      element,
      baseWidth: 0,
      baseHeight: 0,
      value: 0,
      velocity: 0,
      target: 0,
    }));

    if (!items.length) return () => {};

    let enabled = false;
    let pointerActive = false;
    let dirty = false;
    let frame = 0;

    // Match responsive drawer breakpoint (<= 768px disables dock spring)
    const canAnimate = () =>
      !reducedQuery.matches &&
      root.clientWidth > 0 &&
      window.innerWidth > 768 &&
      precisionQuery.matches;

    const measure = () => {
      enabled = canAnimate();
      if (getOptions().lockTrack) root.style.width = "";

      for (const state of items) {
        state.element.style.width = "";
        state.element.style.height = "";
        state.element.style.transform = "";
        state.element.dataset.dockNear = "false";
      }

      for (const state of items) {
        const rect = state.element.getBoundingClientRect();
        state.baseWidth = rect.width;
        state.baseHeight = rect.height;
        state.value = 0;
        state.velocity = 0;
        state.target = 0;
      }

      pointerActive = false;
      dirty = false;

      if (enabled && getOptions().lockTrack) {
        root.style.width = `${root.getBoundingClientRect().width.toFixed(2)}px`;
      }
      root.dataset.dockState = enabled ? "idle" : "static";
      root.dataset.dockMax = "0.00";
    };

    const setTargets = (clientX) => {
      if (!enabled) return;
      const options = getOptions();
      const rects = items.map((state) => state.element.getBoundingClientRect());

      for (let index = 0; index < items.length; index += 1) {
        const rect = rects[index];
        const center = rect.left + rect.width * 0.5;
        const proximity = clamp(
          1 - Math.abs(clientX - center) / Math.max(1, options.proximity),
          0,
          1
        );
        const influence = proximity * proximity * (3 - 2 * proximity);
        items[index].target = influence;
        items[index].element.dataset.dockNear = influence > 0.08 ? "true" : "false";
      }

      pointerActive = true;
      dirty = true;
      root.dataset.dockState = "active";
    };

    const focusItem = (item) => {
      if (!enabled) return;
      const index = items.findIndex((state) => state.element === item);
      if (index < 0) return;

      items.forEach((state, itemIndex) => {
        state.target = itemIndex === index ? 1 : Math.abs(itemIndex - index) === 1 ? 0.24 : 0;
        state.element.dataset.dockNear = state.target > 0.08 ? "true" : "false";
      });

      pointerActive = false;
      dirty = true;
      root.dataset.dockState = "focus";
    };

    const reset = () => {
      pointerActive = false;
      dirty = true;
      items.forEach((state) => {
        state.target = 0;
        state.element.dataset.dockNear = "false";
      });
    };

    const applyLayout = () => {
      const options = getOptions();
      for (const state of items) {
        const value = clamp(state.value, 0, 1.08);
        const extraWidth = Math.min(options.widthGrowth, state.baseWidth * 0.26);
        const extraHeight = options.heightGrowth;
        state.element.style.width = `${(state.baseWidth + extraWidth * value).toFixed(2)}px`;
        state.element.style.height = `${(state.baseHeight + extraHeight * value).toFixed(2)}px`;
        state.element.style.transform = `translateY(${(value * options.drop).toFixed(2)}px)`;
      }
    };

    const draw = () => {
      if (enabled && dirty) {
        const options = getOptions();
        let moving = false;
        let maxValue = 0;

        for (const state of items) {
          state.velocity += (state.target - state.value) * options.spring;
          state.velocity *= options.damping;
          state.value += state.velocity;

          if (Math.abs(state.target - state.value) < 0.001 && Math.abs(state.velocity) < 0.001) {
            state.value = state.target;
            state.velocity = 0;
          } else {
            moving = true;
          }
          maxValue = Math.max(maxValue, clamp(state.value, 0, 1.08));
        }

        applyLayout();
        root.dataset.dockMax = maxValue.toFixed(2);
        if (!moving) {
          dirty = false;
          if (items.every((state) => state.target === 0)) {
            root.dataset.dockState = "idle";
          }
        }
      }
      frame = requestAnimationFrame(draw);
    };

    const onPointerMove = (event) => setTargets(event.clientX);
    const onWindowPointerMove = (event) => {
      if (!pointerActive) return;
      const rootRect = root.getBoundingClientRect();
      const itemRects = items.map((state) => state.element.getBoundingClientRect());
      const bottom = Math.max(rootRect.bottom, ...itemRects.map((rect) => rect.bottom));
      const outside =
        event.clientX < rootRect.left ||
        event.clientX > rootRect.right ||
        event.clientY < rootRect.top ||
        event.clientY > bottom;
      if (outside) reset();
    };

    const onFocusIn = (event) => {
      const item = event.target && event.target.closest("[data-dock-item]");
      if (item) focusItem(item);
    };
    const onFocusOut = () =>
      requestAnimationFrame(() => {
        if (!root.contains(document.activeElement)) reset();
      });
    const onClick = () => reset();

    let released = false;
    const remeasure = () => {
      if (!released) measure();
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(remeasure);
    }

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(root.parentElement || root);
    root.addEventListener("pointermove", onPointerMove);
    root.addEventListener("pointerleave", reset);
    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("focusout", onFocusOut);
    root.addEventListener("click", onClick);
    window.addEventListener("pointermove", onWindowPointerMove, { passive: true });
    reducedQuery.addEventListener("change", measure);
    precisionQuery.addEventListener("change", measure);

    measure();
    frame = requestAnimationFrame(draw);

    return () => {
      released = true;
      root.style.width = "";
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerleave", reset);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
      root.removeEventListener("click", onClick);
      window.removeEventListener("pointermove", onWindowPointerMove);
      reducedQuery.removeEventListener("change", measure);
      precisionQuery.removeEventListener("change", measure);
    };
  }

  const dockNav = document.getElementById("nav-menu");
  if (dockNav) {
    createTopDockController(dockNav, () => SABLE_OPTIONS);
  }
})();
