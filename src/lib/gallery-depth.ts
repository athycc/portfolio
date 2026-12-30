/** Original, deterministic camera path: reversing scroll retraces every image. */
const lanes = [-0.18, 0.31, -0.33, 0.16, -0.26, 0.34, -0.04];
const sizes = [0.4, 0.34, 0.38, 0.42, 0.32, 0.4, 0.3];

export function galleryDepthPose(index: number, progress: number, width: number, height: number) {
  const distance = index - progress;
  const z = Math.max(-1800, Math.min(480, 80 - distance * 440));
  const drift = Math.sin(progress * 1.35 + index * 1.3) * 0.2 + Math.sin(progress * 0.55) * 0.12;
  // Images move at independent depths, rather than sharing a flat vertical track.
  const crossing = -Math.sign(lanes[index % lanes.length]) * Math.sin(distance * 0.9) * 0.26;
  const x = (lanes[index % lanes.length] * 0.5 + drift * 0.4 + crossing) * width;
  const y =
    Math.sin(index * 1.7) * height * 0.24 +
    Math.sin(distance * 0.55) * height * 0.12 +
    distance * height * 0.025;
  const opacity = Math.min(
    1,
    Math.max(0, (distance + 1.65) / 0.55),
    Math.max(0, (7 - distance) / 1.5),
  );
  return {
    x,
    y,
    z,
    turn: Math.sin(distance * 0.7) * 16,
    rotation: Math.sin(progress * 1.1 + index) * 4,
    width: Math.min(290, width * sizes[index % sizes.length]),
    opacity,
    visible: opacity > 0 && y > -height * 0.75 && y < height * 0.92,
  };
}
