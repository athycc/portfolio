import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { keyboardGroups, skillMatches } from "@/data/desk-content";
import { keyboardKeys, keyInk, type KeyDefinition } from "./model";
import { keycapGeometry } from "./geometry";

export type KeyboardState = { tools: readonly string[]; skill: string; reduced: boolean };
export type KeyboardEngine = {
  update: (state: KeyboardState) => void;
  press: (name: string, held?: boolean) => void;
  release: (name: string) => void;
  hover: (name: string) => void;
  destroy: () => void;
};
type Cap = {
  definition: KeyDefinition;
  group: THREE.Group;
  materials: THREE.MeshPhysicalMaterial[];
  underglow: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  velocity: number;
  until: number;
  raised: boolean;
};

function printedTexture(text: string, background: string, icon?: HTMLImageElement, wide = false) {
  const canvas = document.createElement("canvas");
  canvas.width = wide ? 2048 : 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(2, 2);
  const printWidth = wide ? 1024 : 256;
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, printWidth, 256);
  ctx.fillStyle = keyInk(background);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (icon) {
    const ratio = icon.naturalWidth / icon.naturalHeight;
    const w = ratio >= 1 ? 132 : 132 * ratio,
      h = ratio >= 1 ? 132 / ratio : 132;
    ctx.drawImage(icon, (256 - w) / 2, 18 + (144 - h) / 2, w, h);
  } else if (!wide && text !== "esc") {
    ctx.font = "bold 80px Arial";
    ctx.fillText(
      text
        .split(" ")
        .map((v) => v[0])
        .slice(0, 3)
        .join(""),
      128,
      99,
    );
  }
  ctx.font = wide ? "700 44px Courier New" : text === "esc" ? "bold 49px Arial" : "700 46px Arial";
  const words = text.split(" "),
    lines: string[] = [];
  for (const word of words) {
    const last = lines.length - 1;
    if (last >= 0 && ctx.measureText(lines[last] + " " + word).width < 220)
      lines[last] += " " + word;
    else lines.push(word);
  }
  if (wide || text === "esc") ctx.fillText(text, printWidth / 2, 128);
  else {
    ctx.font =
      lines.length > 2 ? "700 32px Arial" : lines.length > 1 ? "700 38px Arial" : "700 46px Arial";
    lines.forEach((line, i) =>
      ctx.fillText(
        line,
        128,
        lines.length > 2 ? 170 + i * 34 : lines.length > 1 ? 186 + i * 38 : 205,
        224,
      ),
    );
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function loadLogo(icon: string, signal: AbortSignal) {
  return new Promise<HTMLImageElement | undefined>((resolve) => {
    const image = new Image();
    const finish = () => {
      image.onload = image.onerror = null;
      signal.removeEventListener("abort", abort);
      resolve(image.naturalWidth ? image : undefined);
    };
    const abort = () => {
      image.removeAttribute("src");
      finish();
    };
    image.onload = image.onerror = finish;
    signal.addEventListener("abort", abort, { once: true });
    if (signal.aborted) abort();
    else image.src = "/desk/icons/ink/" + icon + ".svg";
  });
}

function underglowTexture(width = 1) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round((256 * (width + 0.24)) / 1.24);
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.strokeStyle = "white";
  ctx.lineWidth = 4;
  ctx.shadowColor = "white";
  ctx.shadowBlur = 20;
  ctx.beginPath();
  ctx.roundRect(20, 20, canvas.width - 40, 216, 28);
  ctx.stroke();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function pbtGrain() {
  const size = 64,
    pixels = new Uint8Array(size * size);
  // Deterministic, very fine molded-plastic grain. No external textures or environment downloads.
  let seed = 31;
  for (let i = 0; i < pixels.length; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    pixels[i] = 120 + (seed % 16);
  }
  const texture = new THREE.DataTexture(pixels, size, size, THREE.RedFormat);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(7, 7);
  texture.needsUpdate = true;
  return texture;
}

function keyboardLighting(scene: THREE.Scene) {
  scene.add(new THREE.HemisphereLight("#eef3ff", "#15191e", 0.45));
  const key = new THREE.DirectionalLight("#f6f8ff", 1.4);
  key.position.set(-5, 12, 7);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(1024);
  key.shadow.camera.left = -10;
  key.shadow.camera.right = 10;
  key.shadow.camera.top = 11;
  key.shadow.camera.bottom = -11;
  key.shadow.normalBias = 0.025;
  key.shadow.bias = -0.00015;
  key.shadow.radius = 5;
  scene.add(key);
  const fill = new THREE.DirectionalLight("#b9cfff", 0.3);
  fill.position.set(7, 6, -6);
  scene.add(fill);
  return key;
}

export async function createKeyboardScene(
  host: HTMLElement,
  onFailure: () => void,
  signal: AbortSignal,
): Promise<KeyboardEngine> {
  signal.throwIfAborted();
  const mount = host.querySelector<HTMLElement>(".keyboard-canvas")!;
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  // Supersample 1x desktop displays too: small printed legends need actual pixels.
  renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio, 1.5), 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.6;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  const scene = new THREE.Scene(),
    board = new THREE.Group();
  scene.add(board);
  const camera = new THREE.OrthographicCamera(-7, 7, 6, -6, 0.1, 80);
  camera.position.set(2.4, 16, 12.8);
  camera.lookAt(0, 0, 0);
  const keyLight = keyboardLighting(scene);
  const environmentRoom = new RoomEnvironment();
  const environmentGenerator = new THREE.PMREMGenerator(renderer);
  // Broad studio reflections do not need the default 256px cubemap. Keep the
  // printed key textures at full resolution while reducing environment work.
  const environmentMap = environmentGenerator.fromScene(environmentRoom, 0.04, 0.1, 100, {
    size: 128,
  });
  scene.environment = environmentMap.texture;
  environmentRoom.dispose();
  environmentGenerator.dispose();
  const grain = pbtGrain();
  const resources: (THREE.BufferGeometry | THREE.Material | THREE.Texture)[] = [grain];
  function disposeResources() {
    resources.forEach((resource) => resource.dispose());
    keyLight.shadow.map?.dispose();
    environmentMap.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }
  function box(
    width: number,
    height: number,
    depth: number,
    radius: number,
    color: string,
    y: number,
    metalness = 0,
  ) {
    const geometry = new RoundedBoxGeometry(width, height, depth, 3, radius);
    const material = new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.y = y;
    mesh.castShadow = mesh.receiveShadow = true;
    board.add(mesh);
    resources.push(geometry, material);
    return mesh;
  }
  // A lower shell, narrow manufacturing seam, upper enclosure and recessed mounting plate.
  box(10.4, 0.46, 8.1, 0.2, "#141619", 0);
  box(10.35, 0.035, 8.05, 0.015, "#0C0E11", 0.24);
  box(10.38, 0.2, 8.08, 0.095, "#141619", 0.35);
  box(9.4, 0.075, 6.9, 0.035, "#434E54", 0.48, 0.08);
  // USB port and an understated model badge on the physical front edge.
  const port = box(0.7, 0.15, 0.08, 0.035, "#243D4D", 0.03, 0.4);
  port.position.z = 4.055;
  port.position.x = 3.8;
  const badgeTexture = printedTexture("CN / CURIOUS KEYS", "#141619", undefined, true);
  const badgeMaterial = new THREE.MeshStandardMaterial({ map: badgeTexture, roughness: 0.8 });
  const badgeGeometry = new THREE.PlaneGeometry(3.3, 0.39);
  const badge = new THREE.Mesh(badgeGeometry, badgeMaterial);
  badge.position.set(-1.9, 0.07, 4.057);
  board.add(badge);
  resources.push(badgeTexture, badgeMaterial, badgeGeometry);
  // Shared switch housings are visible below the caps through the plate gaps.
  const switchGeometry = new RoundedBoxGeometry(0.71, 0.23, 0.71, 1, 0.035);
  const switchMaterial = new THREE.MeshStandardMaterial({ color: "#242A2F", roughness: 0.73 });
  const switches = new THREE.InstancedMesh(switchGeometry, switchMaterial, keyboardKeys.length);
  const matrix = new THREE.Matrix4();
  keyboardKeys.forEach((d, i) => {
    matrix.makeTranslation(d.x, 0.61, d.z);
    switches.setMatrixAt(i, matrix);
  });
  switches.castShadow = switches.receiveShadow = true;
  board.add(switches);
  resources.push(switchGeometry, switchMaterial);
  const logoNames = [...new Set(keyboardKeys.flatMap((d) => (d.icon ? [d.icon] : [])))];
  const images = new Map(
    await Promise.all(logoNames.map(async (name) => [name, await loadLogo(name, signal)] as const)),
  );
  if (signal.aborted) {
    disposeResources();
    signal.throwIfAborted();
  }
  const squareGeometry = keycapGeometry(),
    spaceGeometry = keycapGeometry(5.4);
  resources.push(squareGeometry, spaceGeometry);
  const squareGlow = underglowTexture(),
    spaceGlow = underglowTexture(5.4);
  const squareGlowGeometry = new THREE.PlaneGeometry(1.24, 1.24),
    spaceGlowGeometry = new THREE.PlaneGeometry(5.64, 1.24);
  resources.push(squareGlow, spaceGlow, squareGlowGeometry, spaceGlowGeometry);
  const caps: Cap[] = keyboardKeys.map((definition) => {
    const texture = printedTexture(
      definition.name === "Reset selected project"
        ? "esc"
        : definition.action
          ? definition.label
          : definition.name,
      definition.color,
      images.get(definition.icon || ""),
      definition.width > 1,
    );
    const side = new THREE.MeshPhysicalMaterial({
      color: definition.color,
      roughness: 0.3,
      clearcoat: 0.65,
      clearcoatRoughness: 0.18,
      envMapIntensity: 0.25,
      bumpMap: grain,
      bumpScale: 0.004,
    });
    const top = new THREE.MeshPhysicalMaterial({
      map: texture,
      roughness: 0.5,
      clearcoat: 0.16,
      clearcoatRoughness: 0.35,
      envMapIntensity: 0.1,
      bumpMap: grain,
      bumpScale: 0.001,
    });
    const mesh = new THREE.Mesh(definition.width > 1 ? spaceGeometry : squareGeometry, [side, top]);
    mesh.castShadow = mesh.receiveShadow = true;
    const group = new THREE.Group();
    group.position.set(definition.x, 0.64, definition.z);
    group.add(mesh);
    board.add(group);
    // The LED spill sits on the switch plate, below the cap, and never lights its printed face.
    const glowMaterial = new THREE.MeshBasicMaterial({
      map: definition.width > 1 ? spaceGlow : squareGlow,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const underglow = new THREE.Mesh(
      definition.width > 1 ? spaceGlowGeometry : squareGlowGeometry,
      glowMaterial,
    );
    underglow.rotation.x = -Math.PI / 2;
    underglow.position.set(definition.x, 0.535, definition.z);
    underglow.visible = false;
    board.add(underglow);
    resources.push(texture, side, top, glowMaterial);
    return {
      definition,
      group,
      materials: [side, top],
      underglow,
      velocity: 0,
      until: 0,
      raised: false,
    };
  });
  // Labels are printed onto the enclosure's top surface, not floating in screen space.
  const labelGeometry = new THREE.PlaneGeometry(1.8, 0.22);
  resources.push(labelGeometry);
  keyboardGroups.forEach((category, index) => {
    const texture = printedTexture(category.name.toUpperCase(), "#141619", undefined, true);
    const material = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.85 });
    const label = new THREE.Mesh(labelGeometry, material);
    label.rotation.set(-Math.PI / 2, 0, 0);
    label.position.set(-3.9 + index * 1.95, 0.458, -3.68);
    board.add(label);
    resources.push(texture, material);
  });
  const floorGeometry = new THREE.PlaneGeometry(40, 40),
    floorMaterial = new THREE.ShadowMaterial({ opacity: 0.24 });
  const floor = new THREE.Mesh(floorGeometry, floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.24;
  floor.receiveShadow = true;
  scene.add(floor);
  resources.push(floorGeometry, floorMaterial);
  // Let supported drivers compile material programs in parallel before the
  // first visible draw, rather than blocking a scroll frame on shader setup.
  try {
    await renderer.compileAsync(scene, camera);
    signal.throwIfAborted();
  } catch (error) {
    disposeResources();
    throw error;
  }
  mount.appendChild(canvas);
  let state: KeyboardState = { tools: [], skill: "", reduced: false };
  let hovered = "",
    frame = 0,
    destroyed = false,
    visible = true,
    previous = performance.now();
  let targetX = 0,
    targetY = 0;
  let scrollYaw = 0,
    scrollPitch = 0,
    scrollRoll = 0,
    scrollLift = 0,
    scrollFrame = 0;
  const projected = new THREE.Vector3(),
    controlCorner = new THREE.Vector3();
  const controls = new Map(
    [...host.querySelectorAll<HTMLButtonElement>("[data-key-name]")].map((b) => [
      b.dataset.keyName!,
      b,
    ]),
  );
  function positionControls() {
    board.updateMatrixWorld(true);
    const width = mount.clientWidth,
      height = mount.clientHeight;
    for (const cap of caps) {
      const button = controls.get(cap.definition.name);
      if (!button) continue;
      projected.set(0, 0.6, 0).applyMatrix4(cap.group.matrixWorld).project(camera);
      button.style.left = ((projected.x + 1) * width) / 2 + "px";
      button.style.top = ((1 - projected.y) * height) / 2 + "px";
      let minX = Infinity,
        maxX = -Infinity,
        minY = Infinity,
        maxY = -Infinity;
      for (const x of [-0.42 * cap.definition.width, 0.42 * cap.definition.width])
        for (const z of [-0.42, 0.42]) {
          controlCorner.set(x, 0.6, z).applyMatrix4(cap.group.matrixWorld).project(camera);
          minX = Math.min(minX, controlCorner.x);
          maxX = Math.max(maxX, controlCorner.x);
          minY = Math.min(minY, controlCorner.y);
          maxY = Math.max(maxY, controlCorner.y);
        }
      button.style.width = Math.max(18, (maxX - minX) * width * 0.46) + "px";
      button.style.height = Math.max(24, (maxY - minY) * height * 0.44) + "px";
    }
  }
  function render(now: number) {
    frame = 0;
    if (destroyed || !visible) return;
    const dt = Math.min((now - previous) / 1000, 0.25);
    previous = now;
    let moving = false,
      shadowsChanged = false;
    for (const cap of caps) {
      const active = hovered === cap.definition.name;
      cap.underglow.visible = active;
      cap.underglow.material.color.setHSL(state.reduced ? 0.56 : (now / 4200) % 1, 0.9, 0.55);
      if (active && !state.reduced) moving = true;
      const down = now < cap.until;
      const lift = cap.raised ? 0.32 : 0;
      const target = down ? -0.16 : lift + (hovered === cap.definition.name ? 0.13 : 0);
      const current = cap.group.position.y - 0.64;
      // Integrate in small stable steps, consuming elapsed time even on a slow GPU.
      // Discarding long frames made key motion linger and kept shadows rendering.
      let next = current;
      const steps = Math.max(1, Math.ceil(dt * 90)),
        step = dt / steps;
      for (let i = 0; i < steps; i++) {
        cap.velocity += ((target - next) * 330 - cap.velocity * 24) * step;
        next += cap.velocity * step;
      }
      if (state.reduced) {
        next = target;
        cap.velocity = 0;
      }
      if (Math.abs(next - current) > 0.00001) shadowsChanged = true;
      cap.group.position.y = 0.64 + next;
      const tilt = !state.reduced && hovered === cap.definition.name && !down ? -0.09 : 0;
      cap.group.rotation.x = THREE.MathUtils.damp(cap.group.rotation.x, tilt, 16, dt);
      if (Math.abs(cap.group.rotation.x - tilt) > 0.0005) {
        moving = true;
        shadowsChanged = true;
      }
      if (Math.abs(next - target) > 0.0004 || Math.abs(cap.velocity) > 0.003 || down) moving = true;
    }
    const rx = state.reduced ? 0 : targetY + scrollPitch,
      ry = state.reduced ? 0 : scrollYaw,
      rz = state.reduced ? 0 : targetX + scrollRoll;
    board.rotation.x = THREE.MathUtils.damp(board.rotation.x, rx, 12, dt);
    board.rotation.y = THREE.MathUtils.damp(board.rotation.y, ry, 12, dt);
    board.rotation.z = THREE.MathUtils.damp(board.rotation.z, rz, 12, dt);
    if (
      Math.abs(board.rotation.x - rx) +
        Math.abs(board.rotation.y - ry) +
        Math.abs(board.rotation.z - rz) >
      0.0001
    )
      moving = true;
    const lift = state.reduced ? 0 : scrollLift;
    board.position.y = THREE.MathUtils.damp(board.position.y, lift, 12, dt);
    if (Math.abs(board.position.y - lift) > 0.0001) moving = true;
    if (
      moving &&
      (Math.abs(board.rotation.x - rx) +
        Math.abs(board.rotation.y - ry) +
        Math.abs(board.rotation.z - rz) >
        0.0001 ||
        Math.abs(board.position.y - lift) > 0.0001)
    )
      shadowsChanged = true;
    renderer.shadowMap.needsUpdate ||= shadowsChanged;
    renderer.render(scene, camera);
    positionControls();
    canvas.dataset.glowingKey = caps
      .filter((cap) => cap.underglow.visible)
      .map((cap) => cap.definition.name)
      .join(",");
    canvas.dataset.glowPlacement = JSON.stringify(
      caps
        .filter((cap) => cap.underglow.visible)
        .map((cap) => ({
          name: cap.definition.name,
          y: cap.underglow.position.y,
          capBottom: cap.group.position.y + 0.01,
          faceEmission: cap.materials[1].emissive.getHex(),
        })),
    );
    canvas.dataset.drawCalls = String(renderer.info.render.calls);
    canvas.dataset.rotation = JSON.stringify({
      x: board.rotation.x,
      y: board.rotation.y,
      z: board.rotation.z,
    });
    canvas.dataset.raisedKeys = JSON.stringify(
      caps
        .filter((c) => c.raised)
        .map((c) => ({
          name: c.definition.name,
          lift: Number((c.group.position.y - 0.64).toFixed(3)),
        })),
    );

    const pressed = caps.find((c) => c.until > now);
    canvas.dataset.pressed = pressed?.definition.name || "";
    canvas.dataset.travel = pressed ? (pressed.group.position.y - 0.64).toFixed(4) : "0";
    if (moving) invalidate();
  }
  function invalidate() {
    if (!frame && visible && !destroyed) frame = requestAnimationFrame(render);
  }
  function resize() {
    const width = mount.clientWidth,
      height = mount.clientHeight;
    if (!width || !height) return;
    const aspect = width / height,
      viewWidth = Math.max(11, 7.4 * aspect),
      viewHeight = viewWidth / aspect;
    camera.left = -viewWidth / 2;
    camera.right = viewWidth / 2;
    camera.top = viewHeight / 2;
    camera.bottom = -viewHeight / 2;
    camera.zoom = 1;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    board.updateMatrixWorld(true);
    // Fit the manufactured body over the full motion range, including lifted keys.
    // Always fill the available scene; the previous fit could only shrink the model.
    const pose = new THREE.Matrix4(),
      rotation = new THREE.Quaternion();
    let extent = 0;
    for (const yaw of [-0.55, 0, 0.55])
      for (const pitch of [-0.23, 0.23])
        for (const roll of [-0.085, 0.085]) {
          rotation.setFromEuler(new THREE.Euler(pitch, yaw, roll));
          pose.compose(new THREE.Vector3(0, 0.13, 0), rotation, new THREE.Vector3(1, 1, 1));
          for (const x of [-5.3, 5.3])
            for (const y of [-0.25, 1.9])
              for (const z of [-4.2, 4.2]) {
                projected.set(x, y, z).applyMatrix4(pose).project(camera);
                extent = Math.max(extent, Math.abs(projected.x), Math.abs(projected.y));
              }
        }
    camera.zoom = 0.94 / Math.max(0.01, extent);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    renderer.shadowMap.needsUpdate = true;
    canvas.dataset.renderRatio = String(renderer.getPixelRatio());
    canvas.dataset.printResolution = "512";
    invalidate();
  }
  function scrollPose() {
    scrollFrame = 0;
    const layoutElement = host.closest<HTMLElement>(".project-keyboard-layout");
    const singleColumn = layoutElement?.dataset.layout === "single-column";
    const layout = layoutElement?.getBoundingClientRect();
    if (!layout) return;
    const keyboardBox = host.getBoundingClientRect();
    const progress = THREE.MathUtils.clamp(
      singleColumn
        ? (innerHeight * 0.8 - keyboardBox.top) / Math.max(1, innerHeight + keyboardBox.height)
        : (innerHeight * 0.3 - layout.top) / Math.max(1, layout.height - innerHeight),
      0,
      1,
    );
    const sequence = host
      .closest(".project-keyboard-layout")
      ?.querySelector<HTMLElement>(".is-project-sequence");
    let step = progress;
    if (sequence && !singleColumn) {
      const stage = sequence.querySelector<HTMLElement>(".project-gallery-stage")!;
      step =
        THREE.MathUtils.clamp(
          (parseFloat(getComputedStyle(stage).top) - sequence.getBoundingClientRect().top) /
            Math.max(1, sequence.offsetHeight - stage.offsetHeight),
          0,
          1,
        ) * Math.max(1, Number(sequence.style.getPropertyValue("--print-count")) - 1);
    }
    const wave = Math.sin(step * Math.PI * 2);
    scrollYaw = (progress - 0.5) * 0.85 + wave * 0.12;
    scrollPitch = (progress - 0.5) * 0.28 + wave * 0.07;
    scrollRoll = Math.sin(step * Math.PI) * 0.06;
    scrollLift = wave * 0.13;
    invalidate();
  }
  const onScroll = () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(scrollPose);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  scrollPose();
  function move(event: PointerEvent) {
    if (state.reduced || event.pointerType !== "mouse") return;
    const rect = mount.getBoundingClientRect();
    targetX = ((event.clientX - rect.left - rect.width / 2) / rect.width) * -0.045;
    targetY = ((event.clientY - rect.top - rect.height / 2) / rect.height) * 0.035;
    invalidate();
  }
  function leave() {
    targetX = targetY = 0;
    hovered = "";
    invalidate();
  }
  function contextLost() {
    if (!destroyed) onFailure();
  }
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerleave", leave);
  canvas.addEventListener("webglcontextlost", contextLost);
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(mount);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      previous = performance.now();
      invalidate();
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  });
  intersection.observe(host);
  resize();
  return {
    update(next) {
      state = next;
      renderer.shadowMap.needsUpdate = true;
      if (next.reduced) {
        targetX = targetY = 0;
        board.rotation.set(0, 0, 0);
      }
      for (const cap of caps) {
        const used =
          skillMatches(cap.definition.name, next.tools) || next.skill === cap.definition.name;
        cap.raised = used;
      }
      invalidate();
    },
    press(name, held = false) {
      const cap = caps.find((c) => c.definition.name === name);
      if (cap) {
        cap.until = held ? Infinity : performance.now() + (state.reduced ? 80 : 170);
        invalidate();
      }
    },
    release(name) {
      const cap = caps.find((c) => c.definition.name === name);
      if (cap) {
        cap.until = performance.now() + 60;
        invalidate();
      }
    },
    hover(name) {
      hovered = name;
      invalidate();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      cancelAnimationFrame(frame);
      cancelAnimationFrame(scrollFrame);
      window.removeEventListener("scroll", onScroll);
      resizeObserver.disconnect();
      intersection.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("webglcontextlost", contextLost);
      disposeResources();
    },
  };
}
