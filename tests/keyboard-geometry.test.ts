import { test } from "node:test";
import assert from "node:assert/strict";
import { keycapGeometry } from "../src/components/keyboard-3d/geometry.ts";

test("keycaps have tapered sidewalls, bevel rings and a concave top", () => {
  const geometry = keycapGeometry();
  const points = geometry.getAttribute("position");
  const ringExtent = (ring: number) =>
    Math.max(...Array.from({ length: 40 }, (_, i) => Math.abs(points.getX(ring * 40 + i))));
  assert.ok(ringExtent(2) > ringExtent(4), "sidewalls must taper toward the top");
  assert.ok(
    points.getY(5 * 40) > points.getY(points.count - 1),
    "the center must be below the rolled top edge",
  );
  assert.ok(
    points.getY(3 * 40) < points.getY(4 * 40),
    "a bevel must connect the sidewalls to the dish",
  );
  assert.ok(geometry.index!.count > 1500, "the key must contain a curved solid mesh, not a plane");
  assert.equal(geometry.groups.length, 2, "wall and printed top materials stay separate");
  assert.ok(Array.from(points.array).every(Number.isFinite));
  geometry.dispose();
});

test("spacebar preserves the cap height, bevel and depth instead of stretching them", () => {
  const key = keycapGeometry(),
    space = keycapGeometry(5.4);
  key.computeBoundingBox();
  space.computeBoundingBox();
  assert.equal(key.boundingBox!.max.y, space.boundingBox!.max.y);
  assert.equal(key.boundingBox!.max.z, space.boundingBox!.max.z);
  assert.ok(space.boundingBox!.max.x > key.boundingBox!.max.x + 2);
  key.dispose();
  space.dispose();
});
