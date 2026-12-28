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
  await expect(sound).toHaveAttribute("aria-pressed", "true");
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

test("3D keycaps remain unobscured in both themes and RGB stays beneath the hovered cap", async ({
  page,
}, info) => {
  test.setTimeout(60000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", "/icon.png");
  const icon = await page.request.get("/icon.png");
  expect(icon.ok()).toBe(true);
  expect(icon.headers()["content-type"]).toContain("image/png");
  await page.locator(".keyboard-panel").scrollIntoViewIfNeeded();
  await expect(page.locator(".keyboard-3d")).toHaveAttribute("data-renderer", "webgl");
  const canvas = page.locator(".keyboard-canvas canvas");
  const key = page.getByRole("button", { name: "TypeScript", exact: true });
  for (const theme of ["light", "dark"]) {
    await page.evaluate((value) => {
      document.documentElement.dataset.theme = value;
    }, theme);
    await key.click();
    const covers = await page.locator(".key-hit").evaluateAll((keys) =>
      keys.map((el) => {
        const style = getComputedStyle(el);
        return {
          background: style.backgroundImage,
          shadow: style.boxShadow,
          color: style.backgroundColor,
        };
      }),
    );
    expect(covers).toHaveLength(36);
    expect(
      covers.every(
        (s) => s.background === "none" && s.shadow === "none" && s.color === "rgba(0, 0, 0, 0)",
      ),
    ).toBe(true);
    if (info.project.name === "desktop") {
      await key.hover();
      await expect(canvas).toHaveAttribute("data-glowing-key", "TypeScript");
      const spill = JSON.parse((await canvas.getAttribute("data-glow-placement")) || "[]");
      expect(spill).toHaveLength(1);
      expect(spill[0].y).toBeLessThan(spill[0].capBottom);
      expect(spill[0].faceEmission).toBe(0);
      await page
        .locator(".keyboard-panel")
        .screenshot({ path: info.outputPath(theme + "-hover-underglow.png") });
      await page.mouse.move(0, 0);
      await key.blur();
      await expect(canvas).toHaveAttribute("data-glowing-key", "");
    }
    await page
      .locator(".keyboard-panel")
      .screenshot({ path: info.outputPath(theme + "-clear-keycaps.png") });
  }
  await page.locator(".life-stage").scrollIntoViewIfNeeded();
  const veil = await page
    .locator(".life-title")
    .evaluate((el) => getComputedStyle(el, "::before").backgroundImage);
  expect(veil).toBe("none");
  await page.screenshot({ path: info.outputPath("life-no-glow.png") });
});

test("mobile keyboard rotates while crossing the phone viewport", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "Phone layout");
  test.setTimeout(60000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const panel = page.locator(".keyboard-3d");
  await panel.scrollIntoViewIfNeeded();
  await expect(panel).toHaveAttribute("data-renderer", "webgl", { timeout: 20000 });
  const range = await panel.evaluate((el) => ({
    top: el.getBoundingClientRect().top + scrollY,
    height: el.clientHeight,
  }));
  const canvas = page.locator(".keyboard-canvas canvas");
  const yaw = async () =>
    JSON.parse((await canvas.getAttribute("data-rotation")) || '{"y":0}').y as number;
  await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), range.top - 500);
  await expect.poll(yaw).toBeLessThan(0);
  const first = await yaw();
  await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), range.top - 40);
  await expect.poll(async () => Math.abs((await yaw()) - first)).toBeGreaterThan(0.1);
  await panel.screenshot({ path: info.outputPath("mobile-rotated-keyboard.png") });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(yaw).toBe(0);
});

test("mobile footer particles respond to touch and settle again", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "Touch interaction");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const heading = page.locator(".particle-heading");
  await heading.scrollIntoViewIfNeeded();
  await expect(heading).toHaveAttribute("data-ready", "true");
  const canvas = heading.locator("canvas");
  await expect.poll(() => canvas.getAttribute("data-displaced")).toBe("0");
  const box = (await heading.boundingBox())!;
  await page.touchscreen.tap(box.x + box.width * 0.35, box.y + box.height * 0.3);
  await expect
    .poll(async () => Number(await canvas.getAttribute("data-displaced")), {
      intervals: [20, 40, 60],
    })
    .toBeGreaterThan(0);
  await expect.poll(() => canvas.getAttribute("data-displaced")).toBe("0");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(heading).toHaveAttribute("data-ready", "false");
});

test("mobile headline responds to a real touch press without needing hover", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "mobile", "Touch interaction");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const word = page.locator(".hero-word-mask").first();
  await word.scrollIntoViewIfNeeded();
  await expect(word.locator(".hero-word")).toHaveCSS("opacity", "1");
  const box = (await word.boundingBox())!;
  const session = await page.context().newCDPSession(page);
  await session.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }],
  });
  await expect
    .poll(() => word.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42))
    .toBeLessThan(-2);
  await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await session.detach();
  await expect
    .poll(() => word.evaluate((el) => Math.abs(new DOMMatrix(getComputedStyle(el).transform).m42)))
    .toBeLessThan(0.2);
});

test("mobile keyboard loading preserves the scroll geometry", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "Phone loading layout");
  test.setTimeout(60000);
  let release!: () => void;
  const blocked = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/desk/icons/ink/**", async (route) => {
    await blocked;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const keyboard = page.locator(".keyboard-3d");
  await keyboard.scrollIntoViewIfNeeded();
  await expect(keyboard).toHaveAttribute("data-renderer", "loading");
  const dimensions = () =>
    page.evaluate(() => ({
      height: document.querySelector(".keyboard-scene")!.getBoundingClientRect().height,
      lifeTop: document.querySelector(".life-scroll")!.getBoundingClientRect().top + scrollY,
    }));
  const before = await dimensions();
  release();
  await expect(keyboard).toHaveAttribute("data-renderer", "webgl", { timeout: 20000 });
  const after = await dimensions();
  expect(Math.abs(after.height - before.height)).toBeLessThan(2);
  expect(Math.abs(after.lifeTop - before.lifeTop)).toBeLessThan(2);
});

test("mobile footer assembles automatically and ripples with scrolling", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "Phone behavior");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const heading = page.locator(".particle-heading"),
    canvas = heading.locator("canvas");
  await heading.scrollIntoViewIfNeeded();
  await expect(heading).toHaveAttribute("data-ready", "true");
  await expect
    .poll(async () => Number(await canvas.getAttribute("data-entry-count")))
    .toBeGreaterThan(0);
  await expect
    .poll(async () => Number(await canvas.getAttribute("data-displaced")), {
      intervals: [20, 30, 50],
    })
    .toBeGreaterThan(20);
  await expect.poll(() => canvas.getAttribute("data-displaced")).toBe("0");
  await page.mouse.wheel(0, -90);
  await expect
    .poll(async () => Number(await canvas.getAttribute("data-displaced")), {
      intervals: [20, 30, 50],
    })
    .toBeGreaterThan(0);
  await expect.poll(() => canvas.getAttribute("data-displaced")).toBe("0");
  const lines = await heading.evaluate(
    (el) => el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight),
  );
  expect(lines).toBeLessThan(2.2);
  await page.screenshot({ path: info.outputPath("mobile-footer.png") });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(heading).toHaveAttribute("data-ready", "false");
});

test("mobile project prints turn with scroll while filters and tools remain usable", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "mobile", "Phone gallery");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator(".project-gallery-slot")).toHaveCount(14);
  const slot = page.locator(".project-gallery-slot").nth(1),
    card = slot.locator(".desk-project");
  await slot.scrollIntoViewIfNeeded();
  await expect(slot).toHaveCSS("perspective", "950px");
  const before = await card.evaluate((el) => el.style.getPropertyValue("--gallery-turn"));
  await page.mouse.wheel(0, 220);
  await expect
    .poll(() => card.evaluate((el) => el.style.getPropertyValue("--gallery-turn")))
    .not.toBe(before);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: info.outputPath("mobile-project-gallery.png") });
  await page
    .getByRole("group", { name: "Filter projects", exact: true })
    .getByRole("button", { name: "Data", exact: true })
    .click();
  await page
    .getByRole("button", {
      name: "Explore Financial Dashboard and highlight its tools",
      exact: true,
    })
    .click();
  await expect(page.locator(".desk-project.is-selected")).toContainText("Power BI");
  await page
    .getByRole("button", { name: "Show project tools for P&L analysis", exact: true })
    .click();
  await expect(page.getByRole("button", { name: "Power BI", exact: true })).toBeFocused();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".project-gallery-slot .desk-project").first()).toHaveCSS(
    "transform",
    "none",
  );
});
