import { test, expect } from "@playwright/test";

test("Life stays centered and the requested copy and gallery captions are corrected", async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".desk-hint,.object-id i,.clock-face")).toHaveCount(0);
  await expect(page.locator(".clock-digits")).toHaveCSS("font-weight", "700");
  await page.locator(".life-stage").scrollIntoViewIfNeeded();
  const centered = () =>
    page.locator(".life-title h2").evaluate((el) => {
      const r = el.getBoundingClientRect(),
        s = el.closest(".life-stage")!.getBoundingClientRect();
      return Math.max(
        Math.abs(r.x + r.width / 2 - s.x - s.width / 2),
        Math.abs(r.y + r.height / 2 - s.y - s.height / 2),
      );
    });
  await expect.poll(centered).toBeLessThan(2);
  await page.screenshot({ path: info.outputPath("centered-life.png") });
  await page.locator(".life-archive summary").click();
  await expect(
    page.getByRole("button", {
      name: "Open photo: AWS Student User Group · Marketing Director",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", {
      name: "Open photo: Speaker · She Who Builds the Cloud",
      exact: true,
    }),
  ).toBeVisible();
});

test("intro responds to hover and page layers follow reversible scroll parallax", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "Pointer behavior");
  await page.goto("/");
  const word = page.locator(".hero-word-mask").first();
  await expect(word.locator(".hero-word")).toHaveCSS("opacity", "1");
  await word.hover();
  await expect
    .poll(() => word.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42))
    .toBeLessThan(-2);
  await page.mouse.move(0, 0);
  await expect
    .poll(() => word.evaluate((el) => Math.abs(new DOMMatrix(getComputedStyle(el).transform).m42)))
    .toBeLessThan(0.2);
  const title = page.locator(".section-heading");
  await title.scrollIntoViewIfNeeded();
  const before = await title.evaluate((el) => el.style.getPropertyValue("--parallax-y"));
  await page.mouse.wheel(0, 220);
  await expect
    .poll(() => title.evaluate((el) => el.style.getPropertyValue("--parallax-y")))
    .not.toBe(before);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".scroll-parallax")).toHaveCount(0);
});

test("hover clicks play after audio activation and stop when muted", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "Pointer behavior");
  await page.addInitScript(() => {
    (window as Window & { hoverClicks: number }).hoverClicks = 0;
    const create = AudioContext.prototype.createBufferSource;
    AudioContext.prototype.createBufferSource = function () {
      (window as Window & { hoverClicks: number }).hoverClicks++;
      return create.call(this);
    };
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Use text controls", exact: true }).click();
  const sound = page.getByRole("button", { name: "Enable keyboard sound", exact: true });
  await expect(sound).toHaveText("Sound on");
  const before = await page.evaluate(
    () => (window as Window & { hoverClicks: number }).hoverClicks,
  );
  await page.getByRole("button", { name: "TypeScript", exact: true }).hover();
  await expect
    .poll(() => page.evaluate(() => (window as Window & { hoverClicks: number }).hoverClicks))
    .toBeGreaterThan(before);
  await sound.click();
  const muted = await page.evaluate(() => (window as Window & { hoverClicks: number }).hoverClicks);
  await page.getByRole("button", { name: "Python", exact: true }).hover();
  expect(await page.evaluate(() => (window as Window & { hoverClicks: number }).hoverClicks)).toBe(
    muted,
  );
});

test("real keyboard rotates with scroll and keeps its projected controls usable", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "3D pointer behavior");
  test.setTimeout(60000);
  await page.goto("/");
  await page.locator(".keyboard-panel").scrollIntoViewIfNeeded();
  await expect(page.locator(".keyboard-3d")).toHaveAttribute("data-renderer", "webgl");
  await page.mouse.move(0, 0);
  const canvas = page.locator(".keyboard-canvas canvas");
  const range = await page.locator(".project-keyboard-layout").evaluate((el) => ({
    top: el.getBoundingClientRect().top + scrollY,
    travel: Math.max(1, el.clientHeight - innerHeight),
  }));
  await page.evaluate(
    (y) => scrollTo({ top: y, behavior: "instant" }),
    range.top + range.travel * 0.15,
  );
  const rotation = () =>
    canvas.evaluate(
      (el) => JSON.parse((el as HTMLCanvasElement).dataset.rotation || '{"y":0}').y as number,
    );
  await expect.poll(rotation).toBeLessThan(-0.07);
  const first = await rotation();
  await page.evaluate(
    (y) => scrollTo({ top: y, behavior: "instant" }),
    range.top + range.travel * 0.75,
  );
  await expect.poll(async () => Math.abs((await rotation()) - first)).toBeGreaterThan(0.1);
  await page.getByRole("button", { name: "TypeScript", exact: true }).click();
  await expect(page.getByRole("button", { name: "TypeScript", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page
    .locator(".keyboard-panel")
    .screenshot({ path: info.outputPath("scroll-rotated-keyboard.png") });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(rotation).toBe(0);
});
