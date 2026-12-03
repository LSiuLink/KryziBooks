import { mountBookExperience } from "./book.js";
import "./style.css";

class PageSound {
  constructor() {
    this.context = null;
    this.enabled = false;
  }

  async setEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      this.enabled = false;
      return;
    }
    this.context ??= new AudioContextClass();
    if (this.context.state === "suspended") await this.context.resume();
    this.play("open");
  }

  play(kind) {
    if (!this.enabled || !this.context || this.context.state !== "running")
      return;
    const frequencies = {
        open: [392, 587],
        page: [523, 659],
        close: [330, 440],
      },
      now = this.context.currentTime;
    frequencies[kind].forEach((frequency, index) => {
      const oscillator = this.context.createOscillator(),
        gain = this.context.createGain(),
        start = now + index * 0.055;
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(frequency, start);
      oscillator.frequency.exponentialRampToValueAtTime(
        frequency * 0.72,
        start + 0.24,
      );
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(
        0.035 / (index + 1),
        start + 0.025,
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.3);
      oscillator.connect(gain);
      gain.connect(this.context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.32);
    });
  }
}

const app = document.getElementById("app"),
  reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  sound = new PageSound();
let scene = { available: false, open() {}, close() {}, dispose() {} },
  requestedOpen = false;
app.classList.add("no-webgl");

mountBookExperience({
  document,
  onBookOpen: () => {
    requestedOpen = true;
    if (scene.available) scene.open();
  },
  onBookClose: () => {
    requestedOpen = false;
    if (scene.available) scene.close();
  },
  onChapter: () => {},
  onSoundChange: (enabled) => sound.setEnabled(enabled),
  onSfx: (kind) => sound.play(kind),
  reducedMotion,
});

document.documentElement.classList.add("ready");

async function loadBookScene() {
  if (
    window.location.protocol === "file:" ||
    window.location.protocol === "content:"
  )
    return;
  try {
    const { createBookScene } = await import("./scene.js"),
      nextScene = createBookScene(document.getElementById("book-world"), {
        reducedMotion,
      });
    if (!nextScene.available) return;
    scene = nextScene;
    app.classList.remove("no-webgl");
    if (requestedOpen) scene.open();
  } catch {
    app.classList.add("no-webgl");
  }
}

if ("requestIdleCallback" in window)
  window.requestIdleCallback(loadBookScene, { timeout: 1200 });
else window.setTimeout(loadBookScene, 120);

window.addEventListener("pagehide", () => {
  scene.dispose();
  sound.context?.close();
});
