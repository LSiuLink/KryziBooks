(() => {
  "use strict";

  try {
    globalThis.KryziApp.mount(document);
  } catch (error) {
    document.getElementById("welcome-screen").hidden = true;
    document.getElementById("splash").hidden = true;
    document.getElementById("app").hidden = true;
    document.getElementById("startup-error").hidden = false;
    console.error("KryziBooks could not start:", error);
  }
})();
