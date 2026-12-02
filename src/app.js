(() => {
  "use strict";

  function mount(doc, { splashMs = 4800 } = {}) {
    const {
      TOPICS,
      DRAG_THRESHOLD,
      wrapIndex,
      startDrag,
      moveDrag,
      finishDrag,
      topicFromHash,
    } = globalThis.KryziWheel;
    const { icon } = globalThis.KryziIcons;
    const win = doc.defaultView;
    const get = (id) => {
      const element = doc.getElementById(id);
      if (!element) throw new Error(`Missing application element: ${id}`);
      return element;
    };
    const app = get("app");
    const splash = get("splash");
    const home = get("home-screen");
    const topicScreen = get("topic-screen");
    const wheel = get("wheel");
    const preview = get("preview");
    const reducedMotion = win.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let selected = 0;
    let gesture = null;
    let suppressClick = false;
    let ready = false;
    let destroyed = false;
    const removers = [];
    const timers = new Set();

    function listen(target, event, handler) {
      target.addEventListener(event, handler);
      removers.push(() => target.removeEventListener(event, handler));
    }

    function later(callback, delay) {
      const timer = win.setTimeout(() => {
        timers.delete(timer);
        if (!destroyed) callback();
      }, delay);
      timers.add(timer);
    }

    function animate(element, className) {
      if (reducedMotion) return;
      element.classList.remove(className);
      // Restart only when a snapped selection or screen changes, never on pointermove.
      void element.offsetWidth;
      element.classList.add(className);
    }

    function announce(message) {
      get("selection-status").textContent = message;
    }

    const buttons = TOPICS.map((topic, index) => {
      const button = doc.createElement("button");
      button.type = "button";
      button.className = "fan-item";
      button.dataset.index = String(index);
      button.setAttribute(
        "aria-label",
        `${topic.label}${topic.available ? " — khám phá" : " — sắp ra mắt"}`,
      );
      button.setAttribute("aria-disabled", String(!topic.available));
      // icon() accepts only static paths; labels are inserted through textContent.
      button.innerHTML = icon(topic.icon);
      const label = doc.createElement("span");
      label.textContent = topic.label;
      button.append(label);
      get("fan-items").append(button);
      return button;
    });

    const dots = TOPICS.map(() => {
      const dot = doc.createElement("span");
      get("topic-dots").append(dot);
      return dot;
    });

    doc.querySelectorAll("[data-icon]").forEach((element) => {
      element.innerHTML = icon(element.dataset.icon);
    });

    function positionItems(offset) {
      const width = wheel.getBoundingClientRect().width || 342;
      buttons.forEach((button, index) => {
        const relative =
          ((index - offset + TOPICS.length * 100 + TOPICS.length / 2) %
            TOPICS.length) -
          TOPICS.length / 2;
        const angle = (relative * 34 * Math.PI) / 180;
        const visible = Math.abs(relative) < 2.65;
        button.style.setProperty("--x", `${Math.sin(angle) * width * 0.39}px`);
        button.style.setProperty("--y", `${-Math.cos(angle) * width * 0.39}px`);
        button.style.setProperty("--tilt", `${relative * 12}deg`);
        button.style.setProperty("--visibility", visible ? "1" : "0");
        button.style.visibility = visible ? "visible" : "hidden";
        button.tabIndex = visible ? 0 : -1;
        button.setAttribute("aria-hidden", String(!visible));
      });
    }

    function updateSelection(index, { animatePreview = false } = {}) {
      selected = wrapIndex(index);
      const topic = TOPICS[selected];
      app.style.setProperty("--accent", topic.accent);
      get("selected-name").textContent = topic.label;
      get("selected-kicker").textContent = topic.subtitle;
      get("selected-description").textContent = topic.description;
      get("explore-text").textContent = topic.available
        ? "Khám phá ngay"
        : "Sắp ra mắt";
      get("fan-position").textContent =
        `${String(selected + 1).padStart(2, "0")} / 07`;
      preview.setAttribute(
        "aria-label",
        `${topic.available ? "Khám phá" : "Xem thông tin"} ${topic.label}`,
      );
      buttons.forEach((button, i) => {
        button.classList.toggle("is-selected", i === selected);
        if (i === selected) button.setAttribute("aria-current", "true");
        else button.removeAttribute("aria-current");
        dots[i].classList.toggle("is-selected", i === selected);
      });
      announce(
        `${topic.label}, ${selected + 1} trên ${TOPICS.length}${topic.available ? "" : ", sắp ra mắt"}`,
      );
      if (animatePreview) animate(preview, "preview-changing");
    }

    function browse(delta) {
      if (!ready || destroyed || home.hidden) return;
      updateSelection(selected + delta, { animatePreview: true });
      positionItems(selected);
    }

    function cancelActiveGesture() {
      const current = gesture;
      gesture = null;
      wheel.classList.remove("is-dragging");
      if (!current) return;
      suppressClick = true;
      if (current.surface.hasPointerCapture?.(current.pointerId)) {
        current.surface.releasePointerCapture(current.pointerId);
      }
    }

    function showRoute(focus = true) {
      if (!ready || destroyed) return;
      cancelActiveGesture();
      const topic = topicFromHash(win.location.hash);
      home.hidden = Boolean(topic);
      topicScreen.hidden = !topic;
      if (topic) {
        updateSelection(TOPICS.indexOf(topic));
        get("topic-title").textContent = topic.label;
        get("topic-kicker").textContent = topic.subtitle;
        get("topic-description").textContent = topic.description;
        get("topic-emblem").innerHTML = icon(topic.icon);
        doc.title = `${topic.label} · KryziBooks`;
        animate(topicScreen, "screen-enter");
        if (focus) get("topic-title").focus({ preventScroll: true });
      } else {
        doc.title = "KryziBooks · Bạn muốn gì?";
        positionItems(selected);
        animate(home, "screen-enter");
        if (focus) wheel.focus({ preventScroll: true });
      }
      win.scrollTo({ top: 0, behavior: "instant" });
    }

    function openTopic(index = selected) {
      if (!ready || destroyed || home.hidden) return;
      const topic = TOPICS[wrapIndex(index)];
      if (!topic.available) {
        updateSelection(index, { animatePreview: true });
        positionItems(selected);
        announce(
          "Coming soon — chủ đề mới sắp ra mắt. Bạn hãy chọn một chủ đề khác.",
        );
        return;
      }
      // Only IDs from the local topic allowlist can reach history or rendered text.
      win.history.pushState(null, "", `#${topic.id}`);
      showRoute();
    }

    function finishIntro() {
      if (ready || destroyed) return;
      ready = true;
      splash.hidden = true;
      app.hidden = false;
      showRoute(false);
      const heading = get(topicScreen.hidden ? "home-title" : "topic-title");
      heading.focus({ preventScroll: true });
    }

    function consumeClick(event) {
      if (suppressClick && event.detail !== 0) {
        suppressClick = false;
        event.preventDefault();
        event.stopPropagation();
        return true;
      }
      return false;
    }

    function beginGesture(event, surface, browseOnly) {
      if (
        !ready ||
        destroyed ||
        gesture ||
        event.button !== 0 ||
        event.isPrimary === false ||
        home.hidden
      )
        return;
      suppressClick = false;
      gesture = {
        pointerId: event.pointerId,
        surface,
        browseOnly,
        captured: false,
        drag: startDrag(selected, event.clientX),
      };
    }

    function moveGesture(event) {
      if (!gesture || gesture.pointerId !== event.pointerId) return;
      const drag = moveDrag(gesture.drag, event.clientX);
      gesture = { ...gesture, drag };
      if (drag.maxDistance < DRAG_THRESHOLD) return;
      // Capturing the parent on pointerdown would steal a tile's plain click.
      if (!gesture.captured) {
        gesture.surface.setPointerCapture?.(event.pointerId);
        gesture = { ...gesture, captured: true };
      }
      wheel.classList.add("is-dragging");
      const next = wrapIndex(drag.offset);
      if (selected !== next) updateSelection(next);
      positionItems(drag.offset);
    }

    function endGesture(event, cancelled = false) {
      if (!gesture || gesture.pointerId !== event.pointerId) return;
      const current = gesture;
      gesture = null;
      const drag = moveDrag(current.drag, event.clientX);
      const result = finishDrag(drag, cancelled);
      suppressClick = drag.maxDistance >= DRAG_THRESHOLD || cancelled;
      wheel.classList.remove("is-dragging");
      if (current.surface.hasPointerCapture?.(event.pointerId)) {
        current.surface.releasePointerCapture(event.pointerId);
      }
      updateSelection(result.index, { animatePreview: !cancelled });
      positionItems(result.index);
      if (result.shouldOpen && !current.browseOnly) openTopic(result.index);
    }

    listen(wheel, "pointerdown", (event) => beginGesture(event, wheel, false));
    listen(preview, "pointerdown", (event) =>
      beginGesture(event, preview, true),
    );
    listen(win, "pointermove", moveGesture);
    listen(win, "pointerup", (event) => endGesture(event));
    listen(win, "pointercancel", (event) => endGesture(event, true));
    [wheel, preview].forEach((surface) => {
      listen(surface, "lostpointercapture", (event) => {
        // Touch implicitly captures the pressed child first. Transferring that
        // capture to this surface is expected; only this surface losing it cancels.
        if (event.target === surface) endGesture(event, true);
      });
    });
    listen(wheel, "click", (event) => {
      if (consumeClick(event)) return;
      const target = event.target.closest(".fan-item");
      if (target) openTopic(Number(target.dataset.index));
    });
    listen(preview, "click", (event) => {
      if (!consumeClick(event)) openTopic();
    });
    listen(get("next"), "click", () => browse(1));
    listen(get("previous"), "click", () => browse(-1));
    listen(wheel, "keydown", (event) => {
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        browse(event.key === "ArrowRight" ? 1 : -1);
        wheel.focus({ preventScroll: true });
      } else if (
        (event.key === "Enter" || event.key === " ") &&
        event.target === wheel
      ) {
        event.preventDefault();
        openTopic();
      }
    });
    listen(get("back"), "click", () => {
      win.history.pushState(null, "", "#home");
      showRoute();
    });
    listen(get("skip-intro"), "click", finishIntro);
    listen(win, "hashchange", () => showRoute());
    listen(win, "popstate", () => showRoute());
    listen(win, "resize", () => positionItems(selected));
    updateSelection(0);
    later(finishIntro, reducedMotion ? 0 : splashMs);

    return Object.freeze({
      destroy() {
        destroyed = true;
        cancelActiveGesture();
        timers.forEach((timer) => win.clearTimeout(timer));
        removers.forEach((remove) => remove());
        buttons.forEach((button) => button.remove());
        dots.forEach((dot) => dot.remove());
      },
    });
  }

  globalThis.KryziApp = Object.freeze({ mount });
})();
