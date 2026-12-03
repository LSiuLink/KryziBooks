import * as THREE from "three";
import { getPixelPattern, PIXEL_COLORS } from "./pixel-art.js";

const BOOK_WIDTH = 3.5;
const BOOK_HEIGHT = 4.45;
const COVER_DEPTH = 0.15;

function createCoverTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 168;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D is unavailable");

  context.fillStyle = "#21443c";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#18352f";
  context.fillRect(0, 0, 10, canvas.height);
  context.fillStyle = "#d3ae67";
  context.fillRect(12, 8, 2, 152);
  context.strokeStyle = "#d3ae6780";
  context.lineWidth = 1;
  context.strokeRect(19, 12, 99, 140);

  const pixelPattern = getPixelPattern("book"),
    pixelSize = 5,
    artX = Math.floor((canvas.width - pixelPattern[0].length * pixelSize) / 2),
    artY = 30;
  pixelPattern.forEach((row, y) => {
    [...row].forEach((pixel, x) => {
      if (pixel !== "1") return;
      context.fillStyle = (x + y) % 4 === 0 ? "#f1d492" : PIXEL_COLORS.book;
      context.fillRect(
        artX + x * pixelSize,
        artY + y * pixelSize,
        pixelSize,
        pixelSize,
      );
    });
  });
  context.fillStyle = "#eddfb7";
  context.font = "bold 11px monospace";
  context.textAlign = "center";
  context.fillText("KRYZI BOOKS", 70, 137);
  context.fillStyle = "#c9b986";
  context.font = "6px monospace";
  context.fillText("PIXEL WORLDS · VOL 01", 70, 145);
  context.fillStyle = "#e7c374";
  context.fillRect(64, 154, 12, 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  return texture;
}

function createBook(scene) {
  const book = new THREE.Group(),
    pageMaterial = new THREE.MeshStandardMaterial({
      color: 0xdccda7,
      roughness: 0.94,
      metalness: 0,
    }),
    pages = new THREE.Mesh(
      new THREE.BoxGeometry(BOOK_WIDTH - 0.12, BOOK_HEIGHT - 0.12, 0.18),
      pageMaterial,
    );
  pages.position.z = -0.08;
  book.add(pages);

  const pageLines = new THREE.Group(),
    lineMaterial = new THREE.LineBasicMaterial({
      color: 0x7e7053,
      transparent: true,
      opacity: 0.18,
    });
  for (let y = -1.7; y <= 1.7; y += 0.16) {
    const geometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-1.38, y, 0.014),
      new THREE.Vector3(1.38, y, 0.014),
    ]);
    pageLines.add(new THREE.Line(geometry, lineMaterial));
  }
  book.add(pageLines);

  const coverPivot = new THREE.Group(),
    cover = new THREE.Mesh(
      new THREE.BoxGeometry(BOOK_WIDTH, BOOK_HEIGHT, COVER_DEPTH),
      new THREE.MeshStandardMaterial({
        color: 0x204039,
        roughness: 0.7,
        metalness: 0.16,
      }),
    );
  cover.position.set(BOOK_WIDTH / 2, 0, 0.06);
  cover.castShadow = true;
  cover.receiveShadow = true;
  coverPivot.position.x = -BOOK_WIDTH / 2;
  coverPivot.add(cover);

  const coverArt = new THREE.Mesh(
    new THREE.PlaneGeometry(BOOK_WIDTH - 0.36, BOOK_HEIGHT - 0.34),
    new THREE.MeshBasicMaterial({
      map: createCoverTexture(),
      side: THREE.DoubleSide,
    }),
  );
  coverArt.position.set(BOOK_WIDTH / 2, 0, COVER_DEPTH / 2 + 0.002);
  coverPivot.add(coverArt);

  const spine = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, BOOK_HEIGHT, COVER_DEPTH + 0.02),
    new THREE.MeshStandardMaterial({ color: 0x152b28, roughness: 0.62 }),
  );
  spine.position.x = -BOOK_WIDTH / 2 + 0.06;
  coverPivot.add(spine);
  book.add(coverPivot);
  book.position.y = -0.1;
  scene.add(book);
  return { book, coverPivot };
}

function createDust(scene) {
  const points = new Float32Array(72 * 3);
  for (let index = 0; index < 72; index++) {
    points[index * 3] = (Math.random() - 0.5) * 10;
    points[index * 3 + 1] = (Math.random() - 0.5) * 8;
    points[index * 3 + 2] = (Math.random() - 0.5) * 3 - 0.8;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(points, 3));
  const dust = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      color: 0xe4cb92,
      size: 0.025,
      transparent: true,
      opacity: 0.58,
      sizeAttenuation: true,
      depthWrite: false,
    }),
  );
  scene.add(dust);
  return dust;
}

function createBurst(scene) {
  const random = (seed) => {
    const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return value - Math.floor(value);
  };
  return Array.from({ length: 34 }, (_, index) => {
    const material = new THREE.MeshBasicMaterial({
        color: index % 3 === 0 ? 0xe8c375 : 0x9bd8b4,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
      size = 0.025 + random(index + 2) * 0.04,
      pixel = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), material);
    pixel.userData = {
      direction: new THREE.Vector3(
        random(index + 5) * 2 - 1,
        random(index + 17) * 2 - 1,
        random(index + 29) * 2 - 1,
      ).normalize(),
      speed: 0.65 + random(index + 41) * 1.3,
      phase: random(index + 53),
    };
    scene.add(pixel);
    return pixel;
  });
}

export function createBookScene(
  canvas,
  { reducedMotion = false, windowObject = window } = {},
) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
  } catch {
    return { available: false, open() {}, close() {}, dispose() {} };
  }

  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(33, 1, 0.1, 40),
    ambient = new THREE.HemisphereLight(0xc6d7c7, 0x33281d, 2.15),
    keyLight = new THREE.DirectionalLight(0xffdf9b, 3.4),
    rimLight = new THREE.PointLight(0x8ed5b5, 13, 9, 2),
    { book, coverPivot } = createBook(scene),
    dust = createDust(scene),
    burst = createBurst(scene);
  camera.position.set(0, 0, 10.8);
  camera.lookAt(0, 0, 0);
  keyLight.position.set(-4, 5, 7);
  rimLight.position.set(3, -1.3, 2.5);
  scene.add(ambient, keyLight, rimLight);
  renderer.setPixelRatio(Math.min(windowObject.devicePixelRatio || 1, 1.65));
  renderer.setClearColor(0x101519, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.13;

  const pointer = { x: 0, y: 0 },
    targetPointer = { x: 0, y: 0 },
    clock = new THREE.Clock();
  let targetOpen = 0,
    opening = 0,
    burstStart = -10,
    animationFrame = 0,
    disposed = false;

  function resize() {
    const { innerWidth, innerHeight } = windowObject;
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / Math.max(1, innerHeight);
    camera.position.z = innerWidth < 600 ? 12 : 10.8;
    camera.updateProjectionMatrix();
    render();
  }

  function render() {
    renderer.render(scene, camera);
  }

  function tick() {
    if (disposed || document.hidden) return;
    const delta = Math.min(clock.getDelta(), 0.04),
      elapsed = clock.elapsedTime;
    pointer.x += (targetPointer.x - pointer.x) * Math.min(1, delta * 2.5);
    pointer.y += (targetPointer.y - pointer.y) * Math.min(1, delta * 2.5);
    opening += (targetOpen - opening) * Math.min(1, delta * 4.2);
    if (Math.abs(targetOpen - opening) < 0.002) opening = targetOpen;
    book.rotation.y = pointer.x * 0.11;
    book.rotation.x = -0.08 + pointer.y * 0.055;
    book.position.y = -0.1 + Math.sin(elapsed * 0.5) * 0.055;
    coverPivot.rotation.y = -opening * 1.48;
    rimLight.intensity = 12 + Math.sin(elapsed * 1.3) * 1.6 + opening * 3;
    dust.rotation.y = elapsed * 0.018;

    const burstProgress = Math.min(1, Math.max(0, elapsed - burstStart) / 0.95);
    burst.forEach((pixel) => {
      const { direction, speed, phase } = pixel.userData,
        local = burstProgress < phase * 0.14 ? 0 : burstProgress,
        spread = local * speed,
        fade =
          burstProgress >= 0.76
            ? Math.max(0, 1 - (burstProgress - 0.76) / 0.24)
            : Math.min(1, burstProgress * 7);
      pixel.position.set(
        direction.x * spread,
        direction.y * spread - local * 0.38,
        0.35 + direction.z * spread,
      );
      pixel.rotation.set(
        local * 7 * direction.x,
        local * 6 * direction.y,
        local * 8,
      );
      pixel.material.opacity = fade;
      pixel.scale.setScalar(0.75 + Math.sin(elapsed * 9 + phase * 30) * 0.25);
    });
    render();
    animationFrame = windowObject.requestAnimationFrame(tick);
  }

  function start() {
    if (reducedMotion || animationFrame || disposed || document.hidden) {
      if (reducedMotion) render();
      return;
    }
    clock.start();
    animationFrame = windowObject.requestAnimationFrame(tick);
  }

  function stop() {
    if (animationFrame) windowObject.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
  }

  function updatePointer(event) {
    targetPointer.x =
      (event.clientX / Math.max(1, windowObject.innerWidth) - 0.5) * 2;
    targetPointer.y =
      (event.clientY / Math.max(1, windowObject.innerHeight) - 0.5) * 2;
  }

  function open() {
    targetOpen = 1;
    burstStart = clock.elapsedTime;
    if (reducedMotion) {
      opening = 1;
      coverPivot.rotation.y = -1.48;
      burst.forEach((pixel) => {
        pixel.material.opacity = 0;
      });
      render();
    } else start();
  }

  function close() {
    targetOpen = 0;
    if (reducedMotion) {
      opening = 0;
      coverPivot.rotation.y = 0;
      render();
    }
  }

  function onVisibilityChange() {
    if (document.hidden) stop();
    else start();
  }

  windowObject.addEventListener("resize", resize, { passive: true });
  windowObject.addEventListener("pointermove", updatePointer, {
    passive: true,
  });
  document.addEventListener("visibilitychange", onVisibilityChange);
  resize();
  start();

  return {
    available: true,
    open,
    close,
    dispose() {
      disposed = true;
      stop();
      windowObject.removeEventListener("resize", resize);
      windowObject.removeEventListener("pointermove", updatePointer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      burst.forEach((pixel) => {
        pixel.geometry.dispose();
        pixel.material.dispose();
      });
      renderer.dispose();
    },
  };
}
