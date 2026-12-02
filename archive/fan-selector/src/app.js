(() => {
  "use strict";

  function mount(doc, { splashMs = 4800 } = {}) {
    const {
      TOPICS,
      DRAG_THRESHOLD,
      wrapIndex,
      startDrag,
      moveDrag,
      railProgress,
      startRailDrag,
      moveRailDrag,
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
    const welcome = get("welcome-screen");
    const splash = get("splash");
    const home = get("home-screen");
    const topicScreen = get("topic-screen");
    const wheel = get("wheel");
    const preview = get("preview");
    const track = get("rotation-track");
    const handle = get("rotation-handle");
    const reducedMotion = win.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let selected = 0;
    let gesture = null;
    let suppressClick = false;
    let ready = false;
    let introStarted = false;
    let destroyed = false;
    const removers = [];
    const timers = new Set();

    welcome.hidden = false;
    splash.hidden = true;
    app.hidden = true;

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

    function railTravel() {
      const inset = parseFloat(win.getComputedStyle(track).paddingLeft) || 4;
      return Math.max(
        0,
        track.getBoundingClientRect().width -
          handle.getBoundingClientRect().width -
          inset * 2,
      );
    }

    function positionItems(offset) {
      const bounds = wheel.getBoundingClientRect();
      const width = bounds.width || 342;
      const tileHeight =
        Math.max(...buttons.map((button) => button.offsetHeight)) || 82;
      const radius = Math.max(
        0,
        Math.min(
          width * 0.39,
          (bounds.height || width / 1.55) - tileHeight / 2 - 12,
        ),
      );
      wheel.dataset.offset = String(offset);
      // The fan can wrap; the bounded rail must follow that wrapped endpoint.
      const handleOffset =
        offset < 0 || offset > TOPICS.length - 1 ? wrapIndex(offset) : offset;
      track.style.setProperty(
        "--handle-x",
        `${railProgress(handleOffset) * railTravel()}px`,
      );
      buttons.forEach((button, index) => {
        const relative =
          ((index - offset + TOPICS.length * 100 + TOPICS.length / 2) %
            TOPICS.length) -
          TOPICS.length / 2;
        const angle = (relative * 34 * Math.PI) / 180;
        const visible = Math.abs(relative) < 2.65;
        button.style.setProperty("--x", `${Math.sin(angle) * radius}px`);
        button.style.setProperty("--y", `${-Math.cos(angle) * radius}px`);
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
      handle.setAttribute("aria-valuenow", String(selected));
      handle.setAttribute(
        "aria-valuetext",
        `${topic.label}, ${selected + 1} trên ${TOPICS.length}`,
      );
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
      cancelActiveGesture();
      updateSelection(selected + delta, { animatePreview: true });
      positionItems(selected);
    }

    function cancelActiveGesture() {
      const current = gesture;
      gesture = null;
      wheel.classList.remove("is-dragging");
      track.classList.remove("is-dragging");
      if (!current) return;
      updateSelection(current.drag.startIndex);
      positionItems(current.drag.startIndex);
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
      if (!introStarted || ready || destroyed) return;
      ready = true;
      timers.forEach((timer) => win.clearTimeout(timer));
      timers.clear();
      splash.hidden = true;
      app.hidden = false;
      animate(app, "screen-enter");
      showRoute(false);
      const heading = get(topicScreen.hidden ? "home-title" : "topic-title");
      heading.focus({ preventScroll: true });
    }

    function startIntro() {
      if (introStarted || destroyed) return;
      introStarted = true;
      welcome.hidden = true;
      splash.hidden = false;
      get("skip-intro").focus({ preventScroll: true });
      later(finishIntro, reducedMotion ? 0 : splashMs);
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

    function beginGesture(event, surface, browseOnly, rail = false) {
      if (
        !ready ||
        destroyed ||
        gesture ||
        event.button !== 0 ||
        event.isPrimary === false ||
        home.hidden
      )
        return;
      const travel = rail ? railTravel() : 0;
      if (rail && travel <= 0) return;
      suppressClick = false;
      gesture = {
        pointerId: event.pointerId,
        surface,
        browseOnly,
        rail,
        captured: false,
        drag: rail
          ? startRailDrag(selected, event.clientX, travel)
          : startDrag(selected, event.clientX),
      };
      if (rail) {
        surface.setPointerCapture?.(event.pointerId);
        gesture = { ...gesture, captured: true };
      }
    }

    function movedGesture(current, x) {
      return current.rail
        ? moveRailDrag(current.drag, x)
        : moveDrag(current.drag, x);
    }

    function moveGesture(event) {
      if (!gesture || gesture.pointerId !== event.pointerId) return;
      const drag = movedGesture(gesture, event.clientX);
      gesture = { ...gesture, drag };
      if (drag.maxDistance < (gesture.rail ? 1 : DRAG_THRESHOLD)) return;
      // Capturing the parent on pointerdown would steal a tile's plain click.
      if (!gesture.captured) {
        gesture.surface.setPointerCapture?.(event.pointerId);
        gesture = { ...gesture, captured: true };
      }
      wheel.classList.add("is-dragging");
      track.classList.add("is-dragging");
      const next = wrapIndex(drag.offset);
      if (selected !== next) updateSelection(next);
      positionItems(drag.offset);
    }

    function endGesture(event, cancelled = false) {
      if (!gesture || gesture.pointerId !== event.pointerId) return;
      const current = gesture;
      gesture = null;
      const drag = movedGesture(current, event.clientX);
      const result = finishDrag(drag, cancelled);
      suppressClick =
        !current.rail && (drag.maxDistance >= DRAG_THRESHOLD || cancelled);
      wheel.classList.remove("is-dragging");
      track.classList.remove("is-dragging");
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
    listen(handle, "pointerdown", (event) =>
      beginGesture(event, handle, true, true),
    );
    listen(win, "pointermove", moveGesture);
    listen(win, "pointerup", (event) => endGesture(event));
    listen(win, "pointercancel", (event) => endGesture(event, true));
    [wheel, preview, handle].forEach((surface) => {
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
    listen(handle, "keydown", (event) => {
      if (!ready || destroyed || home.hidden) return;
      const deltas = {
        ArrowRight: 1,
        ArrowLeft: -1,
        ArrowUp: 1,
        ArrowDown: -1,
      };
      let next;
      if (Object.hasOwn(deltas, event.key)) next = selected + deltas[event.key];
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = TOPICS.length - 1;
      else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        const displayed = selected;
        cancelActiveGesture();
        openTopic(displayed);
        return;
      } else return;
      event.preventDefault();
      cancelActiveGesture();
      updateSelection(Math.max(0, Math.min(TOPICS.length - 1, next)), {
        animatePreview: true,
      });
      positionItems(selected);
    });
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
    listen(get("start-intro"), "click", startIntro);
    listen(win, "hashchange", () => showRoute());
    listen(win, "popstate", () => showRoute());
    listen(win, "blur", cancelActiveGesture);
    listen(doc, "visibilitychange", () => {
      if (doc.hidden) cancelActiveGesture();
    });
    listen(win, "resize", () => {
      cancelActiveGesture();
      positionItems(selected);
    });
    updateSelection(0);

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
