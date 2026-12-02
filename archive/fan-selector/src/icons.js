(() => {
  "use strict";

  // All paths are original static artwork; no remote icon/font dependency.
  const paths = Object.freeze({
    spark:
      '<path d="m24 5 4.7 13.3L42 23l-13.3 4.7L24 41l-4.7-13.3L6 23l13.3-4.7L24 5Z"/><path d="m38 5 1.4 4.6L44 11l-4.6 1.4L38 17l-1.4-4.6L32 11l4.6-1.4L38 5Z"/>',
    code: '<path d="m16 13-11 11 11 11m16-22 11 11-11 11M28 7l-8 34"/>',
    game: '<path d="M15 15h18c5 0 8 5 10 15 2 9-3 11-8 6l-4-4H17l-4 4c-5 5-10 3-8-6 2-10 5-15 10-15Z"/><path d="M15 21v9m-4.5-4.5h9"/><circle cx="32" cy="22" r="1.6"/><circle cx="37" cy="27" r="1.6"/>',
    book: '<path d="M24 12C17 7 10 7 5 10v27c6-3 12-2 19 3 7-5 13-6 19-3V10c-5-3-12-3-19 2Zm0 0v28M10 17c3-1 6 0 9 2m10 0c3-2 6-3 9-2"/>',
    music:
      '<path d="M20 33V12l21-5v21M20 19l21-5"/><ellipse cx="13" cy="35" rx="7" ry="5"/><ellipse cx="34" cy="30" rx="7" ry="5"/>',
    food: '<path d="M8 19a16 16 0 0 0 32 0H8Zm-2 0h36M16 42h16M17 11c-4-4 4-5 0-9m9 9c-4-4 4-5 0-9m9 9c-4-4 4-5 0-9"/>',
    plus: '<path d="M24 13v22M13 24h22"/><circle cx="24" cy="24" r="19" stroke-dasharray="3 6"/>',
    arrow: '<path d="M10 24h28M27 13l11 11-11 11"/>',
    chevron: '<path d="m19 13 11 11-11 11"/>',
    orbit:
      '<ellipse cx="24" cy="24" rx="20" ry="8" transform="rotate(-35 24 24)"/><circle cx="24" cy="24" r="10"/><circle cx="39" cy="12" r="3"/>',
  });

  function icon(name) {
    const content = paths[name];
    if (!content) throw new RangeError("Unknown icon");
    return `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${content}</svg>`;
  }

  globalThis.KryziIcons = Object.freeze({ icon });
})();
