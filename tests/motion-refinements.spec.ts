import { test, expect } from "@playwright/test";
import { openPortfolio } from "./open-portfolio";

test("complete motion motifs animate, pause, preserve text and fit both themes", async ({
  page,
}, info) => {
  test.setTimeout(45000);
  await openPortfolio(page);
  const field = page.locator(".pixel-field-hero");
  await expect.poll(async () => Number(await field.getAttribute("data-frame"))).toBeGreaterThan(1);
  expect(Number(await field.getAttribute("data-cells"))).toBeLessThanOrEqual(
    info.project.name === "mobile" ? 800 : 2700,
  );
  const original = await field.getAttribute("data-palette");
  await page.getByRole("button", { name: "Toggle light and dark mode", exact: true }).click();
  await expect(field).not.toHaveAttribute("data-palette", original!);
  const word = page.locator('.hero-word .decoded-text[data-original="What"]');
  const width = await word.evaluate((el) => (el as HTMLElement).offsetWidth);
  if (info.project.name === "mobile") await word.tap();
  else await word.hover();
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "What if, into what works.",
  );
  await expect.poll(() => word.textContent(), { intervals: [20, 30, 50] }).toBe("What");
  expect(
    Math.abs((await word.evaluate((el) => (el as HTMLElement).offsetWidth)) - width),
  ).toBeLessThan(1);
  await page.locator(".desk-topbar .ambient-toggle").click();
  await expect(field).toHaveAttribute("data-paused", "true");
  const frames = () =>
    page.evaluate(
      () =>
        new Promise<void>((resolve) => {
          let n = 0;
          const step = () => {
            if (++n >= 10) resolve();
            else requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }),
    );
  await frames();
  const frozen = await field.getAttribute("data-frame");
  await frames();
  expect(await field.getAttribute("data-frame")).toBe(frozen);
  await expect(page.locator(".ribbon-track").first()).toHaveCSS("animation-play-state", "paused");
  await page.locator(".desk-topbar .ambient-toggle").click();
  await page.locator(".motion-divider").scrollIntoViewIfNeeded();
  const reel = page.locator(".motion-photo-reel"),
    photo = await reel.getAttribute("data-photo-id");
  await expect.poll(() => reel.getAttribute("data-photo-id"), { timeout: 6000 }).not.toBe(photo);
  await expect(page.locator(".fold-band")).toHaveCount(7);
  await page.screenshot({ path: info.outputPath("reference-motion-motifs.png") });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(field).toHaveAttribute("data-paused", "true");
  await expect(page.locator(".ribbon-track").first()).toHaveCSS("animation-name", "none");
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
});

test("Life retains its photo cluster and album without the extra photo sequence", async ({
  page,
}, info) => {
  await openPortfolio(page);
  await expect(page.locator(".photo-story")).toHaveCount(0);
  await expect(page.locator(".cluster-photo")).toHaveCount(info.project.name === "mobile" ? 8 : 12);
  await page.getByRole("button", { name: "Open photo album", exact: true }).click();
  const viewer = page.getByRole("dialog", { name: "Photo viewer", exact: true });
  await expect(viewer).toBeVisible();
  await expect(viewer.locator("img")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Open photo album", exact: true })).toBeFocused();
  await page.locator(".life-archive summary").click();
  await expect(page.locator(".gallery-photo")).toHaveCount(22);
  await expect(page.locator(".desk-project")).toHaveCount(14);
});

test("portfolio text remains readable without enhancement scripts", async ({
  browser,
  baseURL,
}, info) => {
  test.skip(info.project.name !== "mobile", "Unenhanced phone fallback");
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  try {
    await page.goto(baseURL!);
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
      "What if, into what works.",
    );
    await expect(page.locator(".hero-word").last()).toHaveCSS("opacity", "1");
    await expect(
      page.getByRole("heading", { name: "Different projects. One curious mind.", exact: true }),
    ).toBeVisible();
    await expect(page.locator(".desk-project")).toHaveCount(14);
    await expect(page.locator(".visit-loader")).toBeHidden();
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
  } finally {
    await context.close();
  }
});

test("Life stays centered and the requested copy and gallery captions are corrected", async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openPortfolio(page);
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
  await openPortfolio(page);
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
  await openPortfolio(page);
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
  await openPortfolio(page);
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
  test.skip(info.project.name !== "desktop", "Desktop-only keyboard");
  test.setTimeout(60000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openPortfolio(page);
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

test("mobile omits the keyboard and does not request its logo textures", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "Phone layout");
  const textures: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/desk/icons/ink/")) textures.push(request.url());
  });
  await openPortfolio(page);
  await page.locator(".life-stage").scrollIntoViewIfNeeded();
  await expect(page.locator(".keyboard-panel,.keyboard-3d,.keyboard-canvas")).toHaveCount(0);
  expect(textures).toEqual([]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".keyboard-panel")).toHaveCount(0);
});

test("mobile footer particles respond to touch and settle again", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "Touch interaction");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openPortfolio(page);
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
  await openPortfolio(page);
  await expect(page.locator(".visit-loader")).toBeHidden();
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

test("mobile footer assembles automatically and ripples with scrolling", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "Phone behavior");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openPortfolio(page);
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

test("mobile spatial gallery pans, reverses scroll and expands original project images", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "mobile", "Phone spatial gallery");
  test.setTimeout(60000);
  await openPortfolio(page);
  const gallery = page.locator(".project-gallery");
  await expect(gallery).toHaveAttribute("data-gallery-kind", "spatial");
  await expect(gallery.locator(".desk-project")).toHaveCount(14);
  await expect(gallery.locator(".gallery-room")).toHaveCount(0);
  const geometry = await gallery.evaluate((el) => ({
    top:
      el.getBoundingClientRect().top +
      scrollY -
      parseFloat(getComputedStyle(el.querySelector(".project-gallery-stage")!).top),
    span:
      (el as HTMLElement).offsetHeight -
      (el.querySelector(".project-gallery-stage") as HTMLElement).offsetHeight,
  }));
  const point = (step: number) => geometry.top + (geometry.span * step) / 13;
  await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), point(3));
  await expect(gallery.locator(".gallery-position")).toHaveText("4 / 14");
  const card = gallery.locator('[data-project-id="internhub"]');
  const image = card.locator(".project-select img");
  await expect(image).toHaveCSS("object-fit", "contain");
  expect((await image.boundingBox())!.width).toBeGreaterThan(100);
  expect((await image.boundingBox())!.width).toBeLessThan(210);
  const partner = gallery.locator('[data-project-id="south"] .project-select img');
  const leftFrame = (await partner.boundingBox())!,
    rightFrame = (await image.boundingBox())!;
  expect(leftFrame.x + leftFrame.width / 2).toBeLessThan(180);
  expect(rightFrame.x + rightFrame.width / 2).toBeGreaterThan(180);
  expect(
    Math.abs(leftFrame.y + leftFrame.height / 2 - rightFrame.y - rightFrame.height / 2),
  ).toBeLessThan(55);
  const depth = () =>
    card
      .locator("..")
      .evaluate((el) => parseFloat((el as HTMLElement).style.getPropertyValue("--field-z")));
  const field = gallery.locator(".project-gallery-wall");
  const transform = () => card.locator("..").evaluate((el) => getComputedStyle(el).transform);
  const before = await transform();
  await page.screenshot({ path: info.outputPath("mobile-spatial-gallery.png") });
  async function tapImage() {
    const b = (await image.boundingBox())!;
    await page.touchscreen.tap(
      (Math.max(0, b.x) + Math.min(360, b.x + b.width)) / 2,
      b.y + b.height / 2,
    );
  }
  const scroll = await page.evaluate(() => scrollY);
  await tapImage();
  const modal = page.getByRole("dialog", { name: "InternHub", exact: true });
  await expect(modal).toBeVisible();
  await expect(modal.locator("img")).toBeVisible();
  await expect(modal.locator("img")).toHaveCSS("animation-name", "gallery-image-expand");
  const b = (await modal.boundingBox())!;
  expect(Math.abs(b.x + b.width / 2 - 180)).toBeLessThan(2);
  await page.keyboard.press("Escape");
  await expect(modal).not.toBeVisible();
  await expect
    .poll(async () => Math.abs((await page.evaluate(() => scrollY)) - scroll))
    .toBeLessThan(2);
  await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), point(3.4));
  await expect.poll(transform).not.toBe(before);
  await expect
    .poll(async () => Number(await gallery.getAttribute("data-position")))
    .toBeGreaterThan(3.35);
  const receded = await depth();
  await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), point(3));
  await expect
    .poll(async () => Math.abs(Number(await gallery.getAttribute("data-position")) - 3))
    .toBeLessThan(0.002);
  await expect.poll(depth).toBeGreaterThan(receded + 10);
  const session = await page.context().newCDPSession(page);
  await session.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: 100, y: 560 }],
  });
  for (let i = 1; i <= 8; i++) {
    await session.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: 100 + i * 17, y: 560 }],
    });
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));
  }
  await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect
    .poll(() =>
      field.evaluate((el) => parseFloat((el as HTMLElement).style.getPropertyValue("--field-pan"))),
    )
    .toBeGreaterThan(80);
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await page.screenshot({ path: info.outputPath("mobile-spatial-pan.png") });
  const beforeSwipe = await page.evaluate(() => scrollY);
  await session.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: 330, y: 540 }],
  });
  for (let i = 1; i <= 8; i++) {
    await session.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: 330, y: 540 - i * 20 }],
    });
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));
  }
  await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect
    .poll(async () => (await page.evaluate(() => scrollY)) - beforeSwipe)
    .toBeGreaterThan(60);
  await session.detach();
  await gallery.getByRole("button", { name: "List", exact: true }).click();
  await expect(page.locator(".is-gallery-wall")).toHaveCount(0);
  await expect(page.locator(".desk-project")).toHaveCount(14);
  await gallery.getByRole("button", { name: "Gallery", exact: true }).click();
  await expect(gallery).toHaveAttribute("data-gallery-kind", "spatial");
  await page
    .getByRole("group", { name: "Filter projects", exact: true })
    .getByRole("button", { name: "Data", exact: true })
    .click();
  await expect(gallery.locator(".desk-project")).toHaveCount(2);
  await gallery.getByRole("button", { name: "Next", exact: true }).click();
  await expect(gallery.locator(".gallery-position")).toHaveText("2 / 2");
  await expect(page.locator(".keyboard-panel")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".is-gallery-wall")).toHaveCount(0);
  await expect(gallery.getByRole("button", { name: "List", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("phone footer animates after native touch scrolling on a slower device", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "mobile", "Native touch profile");
  test.setTimeout(60000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const session = await page.context().newCDPSession(page);
  await session.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await openPortfolio(page);
  const heading = page.locator(".particle-heading"),
    canvas = heading.locator("canvas");
  await heading.scrollIntoViewIfNeeded();
  await expect(heading).toHaveAttribute("data-ready", "true");
  await expect
    .poll(async () => Number(await canvas.getAttribute("data-entry-count")))
    .toBeGreaterThan(0);
  await expect
    .poll(async () => Number(await canvas.getAttribute("data-displaced")), {
      intervals: [20, 40, 60],
    })
    .toBeGreaterThan(20);
  await expect.poll(() => canvas.getAttribute("data-displaced"), { timeout: 10000 }).toBe("0");
  await session.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: 330, y: 320 }],
  });
  for (let i = 1; i <= 8; i++) {
    await session.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: 330, y: 320 + i * 9 }],
    });
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));
  }
  await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect
    .poll(async () => Number(await canvas.getAttribute("data-displaced")), {
      intervals: [20, 40, 60],
    })
    .toBeGreaterThan(0);
  await expect.poll(() => canvas.getAttribute("data-displaced"), { timeout: 10000 }).toBe("0");
  await page.screenshot({ path: info.outputPath("mobile-footer-touch.png") });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(heading).toHaveAttribute("data-ready", "false");
  await expect(heading.locator(".particle-heading-copy")).toHaveCSS("opacity", "1");
  await session.detach();
});

test("gallery wall controls and frames fit short phones and retain the desktop list", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "mobile", "Responsive phone journey");
  test.setTimeout(60000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openPortfolio(page);
  for (const [width, height] of [
    [390, 844],
    [360, 480],
    [430, 932],
    [768, 1024],
    [844, 390],
    [1280, 900],
  ]) {
    await page.setViewportSize({ width, height });
    const gallery = page.locator(".project-gallery");
    if (width < 800) {
      await expect(gallery).toHaveClass(/is-gallery-wall/);
      const top = await gallery.evaluate(
        (el) =>
          el.getBoundingClientRect().top +
          scrollY -
          parseFloat(getComputedStyle(el.querySelector(".project-gallery-stage")!).top),
      );
      await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), top);
      const stage = (await gallery.locator(".project-gallery-stage").boundingBox())!;
      const camera = (await gallery.locator(".project-gallery-camera").boundingBox())!;
      expect(Math.abs(stage.y)).toBeLessThan(2);
      expect(stage.height).toBe(height);
      expect(camera.height).toBe(height);
      expect(stage.width).toBe(width);
      await expect(gallery.locator(".gallery-caption")).toHaveCount(0);
      const controls = (await gallery.locator(".gallery-navigation").boundingBox())!;
      expect(controls.x).toBeGreaterThanOrEqual(0);
      expect(controls.x + controls.width).toBeLessThanOrEqual(width);
      expect(controls.y + controls.height).toBeLessThanOrEqual(height);
      const image = (await gallery.locator(".project-select img").first().boundingBox())!;
      expect(image.y).toBeGreaterThanOrEqual(0);
      expect(image.y + image.height).toBeLessThan(height);
      if (width === 390)
        await page.screenshot({ path: info.outputPath("fullscreen-walking-gallery.png") });
      await page.touchscreen.tap(
        (Math.max(0, image.x) + Math.min(width, image.x + image.width)) / 2,
        image.y + image.height / 2,
      );
      const modal = page.getByRole("dialog", { name: "SCD Mega Manila", exact: true });
      await expect(modal).toBeVisible();
      expect((await modal.boundingBox())!.height).toBeLessThanOrEqual(height);
      await page.keyboard.press("Escape");
      await expect(modal).not.toBeVisible();
    } else {
      await expect(page.locator(".is-gallery-wall")).toHaveCount(0);
      await expect(page.locator(".desk-project")).toHaveCount(14);
      if (width >= 1024) await expect(gallery).toHaveAttribute("data-gallery-kind", "sequence");
    }
    await expect(page.locator(".keyboard-panel")).toHaveCount(width < 1024 ? 0 : 1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});

test("curtain transitions connect project pages and home sections without blocking navigation", async ({
  page,
}, info) => {
  test.setTimeout(60000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/projects");
  const curtain = page.locator(".page-curtain-stage");
  await page.locator('a[href="/projects/mega"]').first().click();
  await expect(curtain).toHaveAttribute("data-phase", /cover|covered|reveal/);
  await expect(page).toHaveURL(/\/projects\/mega$/);
  await expect(curtain).toHaveAttribute("data-phase", "idle");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("SCD Mega Manila");
  await page.goBack();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(curtain).toHaveAttribute("data-phase", "idle");
  if (info.project.name === "mobile") {
    await page.getByRole("button", { name: "Open navigation", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "Close navigation", exact: true }),
    ).toHaveAttribute("aria-expanded", "true");
  }
  await page.getByRole("link", { name: "Work", exact: true }).click();
  await expect(curtain).toHaveAttribute("data-phase", /cover|covered|reveal/);
  await expect(page).toHaveURL(/\/#work$/);
  await expect(curtain).toHaveAttribute("data-phase", "idle");
  await expect(page.locator("#work .section-heading")).toHaveClass(/is-revealed/);
  if (info.project.name === "mobile") {
    await page.getByRole("button", { name: "Open navigation", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "Close navigation", exact: true }),
    ).toHaveAttribute("aria-expanded", "true");
  }
  await page.getByRole("link", { name: "Life", exact: true }).click();
  await expect(curtain).toHaveAttribute("data-phase", /cover|reveal/);
  await expect(page).toHaveURL(/\/#life$/);
  await expect(curtain).toHaveAttribute("data-phase", "idle");
  expect(
    await page
      .locator("#life")
      .evaluate((el) =>
        Math.abs(
          el.getBoundingClientRect().top -
            parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop),
        ),
      ),
  ).toBeLessThan(3);
  await page.screenshot({ path: info.outputPath("section-transition-destination.png") });
  await page.emulateMedia({ reducedMotion: "reduce" });
  if (info.project.name === "mobile") {
    await page.getByRole("button", { name: "Open navigation", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "Close navigation", exact: true }),
    ).toHaveAttribute("aria-expanded", "true");
  }
  await page.getByRole("link", { name: "About", exact: true }).click();
  await expect(page).toHaveURL(/\/#about$/);
  await expect(curtain).toHaveAttribute("data-phase", "idle");
  await expect(curtain).not.toBeVisible();
});

test("gallery project notes transition closes the dialog and restores page scrolling", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "mobile", "Gallery dialog navigation");
  test.setTimeout(60000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openPortfolio(page);
  const gallery = page.locator(".is-gallery-wall");
  await expect(gallery).toBeVisible();
  const start = await gallery.evaluate(
    (el) =>
      el.getBoundingClientRect().top +
      scrollY -
      parseFloat(getComputedStyle(el.querySelector(".project-gallery-stage")!).top),
  );
  await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), start);
  const image = (await gallery.locator(".project-select img").first().boundingBox())!;
  await page.touchscreen.tap(
    (Math.max(0, image.x) + Math.min(360, image.x + image.width)) / 2,
    image.y + image.height / 2,
  );
  const dialog = page.getByRole("dialog", { name: "SCD Mega Manila", exact: true });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("link", { name: "Read project notes", exact: true }).click();
  await expect(page).toHaveURL(/\/projects\/mega$/);
  await expect(page.locator(".page-curtain-stage")).toHaveAttribute("data-phase", "idle");
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("SCD Mega Manila");
  await page.goBack();
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
});

test("desktop scroll sequence shows one project beside a larger moving keyboard", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "Desktop scroll sequence");
  test.setTimeout(180000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openPortfolio(page);
  const sequence = page.locator(".is-project-sequence");
  await expect(sequence).toHaveAttribute("data-gallery-kind", "sequence");
  await expect(sequence.locator(".desk-project")).toHaveCount(14);
  const range = await sequence.evaluate((el) => {
    const stage = el.querySelector<HTMLElement>(".project-gallery-stage")!;
    return {
      top: el.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(stage).top),
      span: (el as HTMLElement).offsetHeight - stage.offsetHeight,
    };
  });
  const point = (step: number) => range.top + (range.span * step) / 13;
  await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), point(0));
  await expect(sequence).toHaveAttribute("data-current", "mega");
  const canvas = page.locator(".keyboard-canvas canvas");
  await expect(page.locator(".keyboard-3d")).toHaveAttribute("data-renderer", "webgl", {
    timeout: 20000,
  });
  await page.mouse.move(0, 0);
  expect((await canvas.boundingBox())!.width).toBeGreaterThan(580);
  const yaw = async () => JSON.parse((await canvas.getAttribute("data-rotation"))!).y as number;
  const inkWidth = await page.locator(".key-hit").evaluateAll((keys) => {
    const boxes = keys.map((k) => k.getBoundingClientRect());
    return Math.max(...boxes.map((b) => b.right)) - Math.min(...boxes.map((b) => b.left));
  });
  expect(inkWidth).toBeGreaterThan(420); // Balanced with the larger project image; keys remain over 50px wide.
  const first = await yaw();
  const image = sequence.locator(
    '.project-gallery-slot[data-current="true"] .project-select > img',
  );
  expect((await image.boundingBox())!.width).toBeGreaterThan(450);
  expect((await image.boundingBox())!.height).toBeGreaterThan(250);
  await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), point(0.5));
  await expect(sequence.locator('[data-exposed="true"]')).toHaveCount(2);
  await expect(sequence.locator(".project-gallery-slot:not([inert])")).toHaveCount(1);
  const opacity = await sequence
    .locator('[data-exposed="true"]')
    .evaluateAll((slots) => slots.map((el) => Number(getComputedStyle(el).opacity)));
  expect(opacity.every((value) => value > 0.4 && value < 0.6)).toBe(true);
  await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), point(0.25));
  await expect.poll(async () => Math.abs((await yaw()) - first)).toBeGreaterThan(0.09);
  await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), point(2));
  await expect(sequence).toHaveAttribute("data-current", "south");
  await expect(sequence.locator(".desk-project:visible")).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Playwright", exact: true })).toHaveClass(/is-lit/);
  const open = sequence.locator('[data-project-id="south"] .project-select');
  await open.click();
  await expect(sequence.locator("#project-detail-south")).toBeVisible();
  await expect(sequence.locator("#project-detail-south")).toContainText("Playwright");
  await page.screenshot({ path: info.outputPath("desktop-project-sequence.png") });
  await page.getByRole("button", { name: "Filter projects using TypeScript", exact: true }).click();
  await expect(page.getByRole("button", { name: "TypeScript", exact: true })).toBeFocused();
  await expect(page.locator(".technology-filter")).toContainText("TypeScript");
  await page.getByRole("button", { name: "Clear technology filter", exact: true }).click();
  await expect(sequence.locator(".desk-project")).toHaveCount(14);
  for (const step of [0, 0.25, 0.75, 5, 13]) {
    await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), point(step));
    await expect
      .poll(async () => Math.abs(Number(await sequence.getAttribute("data-position")) - step))
      .toBeLessThan(0.01);
    await expect(sequence.locator(".desk-project:visible")).toHaveCount(1);
    await expect
      .poll(
        async () => {
          return canvas.evaluate((el) => {
            const r = el.getBoundingClientRect();
            return [...document.querySelectorAll<HTMLElement>(".key-hit")].filter((k) => {
              const b = k.getBoundingClientRect();
              return (
                b.left < r.left - 1 ||
                b.right > r.right + 1 ||
                b.top < r.top - 1 ||
                b.bottom > r.bottom + 1
              );
            }).length;
          });
        },
        { timeout: 15000 },
      )
      .toBe(0);
  }
  await expect(sequence).toHaveAttribute("data-current", "robotics");
  await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), point(0));
  await expect(sequence).toHaveAttribute("data-current", "mega");
  await page.mouse.move(0, 0);
  await page.mouse.wheel(0, 675);
  await expect(sequence).toHaveAttribute("data-current", "community");
  await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), point(0));
  await expect(sequence).toHaveAttribute("data-current", "mega");
  await sequence.getByRole("button", { name: "Next", exact: true }).click();
  await expect(sequence).toHaveAttribute("data-current", "community");
  await sequence.getByRole("button", { name: "Previous", exact: true }).click();
  await expect(sequence).toHaveAttribute("data-current", "mega");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".is-project-sequence")).toHaveCount(0);
  await expect(page.locator(".desk-project:visible")).toHaveCount(14);
  await expect.poll(yaw).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
