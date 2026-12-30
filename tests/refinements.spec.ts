import { test, expect } from "@playwright/test";
import { openPortfolio } from "./open-portfolio";

test("keyboard setup cancels pending artwork and releases WebGL when leaving its view", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "Desktop-only keyboard lifecycle");
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    const contexts: WebGLRenderingContext[] = [];
    Object.defineProperty(window, "__keyboardContexts", { value: contexts });
    const getContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (this: HTMLCanvasElement, ...args: unknown[]) {
        const context = Reflect.apply(getContext, this, args);
        if (context && String(args[0]).startsWith("webgl")) contexts.push(context);
        return context;
      },
    });
  });
  let releaseArt!: () => void;
  const artworkReady = new Promise<void>((resolve) => {
    releaseArt = resolve;
  });
  await page.route("**/desk/icons/ink/*.svg", async (route) => {
    await artworkReady;
    await route.continue();
  });
  const contextsReleased = () =>
    page.evaluate(() => {
      const contexts = (window as unknown as { __keyboardContexts: WebGLRenderingContext[] })
        .__keyboardContexts;
      return contexts.length > 0 && contexts.every((context) => context.isContextLost());
    });
  try {
    await page.goto("/projects", { waitUntil: "domcontentloaded" });
    await expect(page.locator(".clock-digits")).toHaveText(/\d{2}:\d{2}/);
    await expect(page.locator(".visit-loader")).toBeHidden();
    await expect
      .poll(() =>
        page.evaluate(
          () => (window as unknown as { __keyboardContexts: unknown[] }).__keyboardContexts.length,
        ),
      )
      .toBeGreaterThan(0);
    await page.getByRole("button", { name: "Use text controls", exact: true }).click();
    await expect(page.locator(".keyboard-3d")).toHaveAttribute("data-renderer", "fallback");
    // Cancellation must release the old GPU context even while downloads are blocked.
    await expect.poll(contextsReleased).toBe(true);
    releaseArt();
    await page.getByRole("button", { name: "Use 3D view", exact: true }).click();
    await expect(page.locator(".keyboard-3d")).toHaveAttribute("data-renderer", "webgl", {
      timeout: 25000,
    });
    await expect(page.locator(".keyboard-canvas canvas")).toHaveCount(1);
    await page
      .getByRole("navigation", { name: "Main navigation" })
      .getByRole("link", { name: "About", exact: true })
      .click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
      "What if, into what works.",
    );
    await expect.poll(contextsReleased).toBe(true);
    expect(errors).toEqual([]);
  } finally {
    releaseArt();
  }
});

test("desk identity, supplied volunteering and separate credentials are preserved", async ({
  page,
}, info) => {
  await openPortfolio(page);
  await expect(page.locator('[data-object="id-card"] strong')).toHaveText("Cath");
  await expect(page.locator(".footer-prelude")).toHaveCount(0);
  const resume = page.getByRole("link", { name: "View résumé", exact: true });
  await expect(resume).toHaveAttribute("href", "/resume/catherine-notado.pdf");
  await resume.scrollIntoViewIfNeeded();
  const before = await resume.evaluate((el) => getComputedStyle(el).backgroundColor);
  await resume.hover();
  await expect
    .poll(() => resume.evaluate((el) => getComputedStyle(el).backgroundColor))
    .not.toBe(before);
  await page.getByText("Community, leadership & volunteering", { exact: true }).click();
  await expect(page.locator(".volunteer-role")).toHaveCount(6);
  await expect(page.locator(".volunteer-role").first()).toContainText(
    "Managed technical presentations and handled speaker communications",
  );
  await expect(page.locator(".volunteer-role").first()).toContainText(
    "Organized event schedule and facilitated seamless programming",
  );
  await page.getByText("Education", { exact: true }).click();
  await expect(
    page.getByText("BS Information Technology · 2023–Present", { exact: true }),
  ).toBeVisible();
  await page.getByText("Scholarships", { exact: true }).click();
  await expect(
    page.getByRole("heading", {
      name: "Data Engineering Pilipinas · DataCamp Scholar",
      exact: true,
    }),
  ).toBeVisible();
  await page.getByText("Certifications & credentials", { exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "DataCamp · Certified Data Science Associate", exact: true }),
  ).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page
    .locator(".background-notes")
    .screenshot({ path: info.outputPath("background-details.png") });
});

test("mobile navigation stays behind a hamburger while scrolling", async ({ page }) => {
  test.skip(page.viewportSize()!.width >= 800, "Mobile behavior");
  await openPortfolio(page);
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  const open = page.getByRole("button", { name: "Open navigation", exact: true });
  await expect(nav).not.toBeVisible();
  await open.click();
  await expect(nav).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();
  await page.locator(".desk-writing").scrollIntoViewIfNeeded();
  await expect(page.locator(".desk-topbar")).toHaveClass(/is-scrolled/);
  await expect(page.locator(".desk-monogram")).not.toBeVisible();
  await expect(open).toBeVisible();
  await open.click();
  await nav.getByRole("link", { name: "About", exact: true }).click();
  await expect(nav).not.toBeVisible();
});

test("mechanical click sound starts on a key gesture and respects mute", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "Desktop-only keyboard");
  await page.addInitScript(() => {
    (window as Window & { clickSources: number }).clickSources = 0;
    const create = AudioContext.prototype.createBufferSource;
    AudioContext.prototype.createBufferSource = function () {
      (window as Window & { clickSources: number }).clickSources++;
      return create.call(this);
    };
  });
  await openPortfolio(page, "/projects");
  await page.getByRole("button", { name: "Use text controls", exact: true }).click();
  const sound = page.getByRole("button", { name: "Enable keyboard sound", exact: true });
  await expect(sound).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "TypeScript", exact: true }).click();
  await expect
    .poll(() => page.evaluate(() => (window as Window & { clickSources: number }).clickSources))
    .toBeGreaterThan(0);
  const count = await page.evaluate(
    () => (window as Window & { clickSources: number }).clickSources,
  );
  await sound.click();
  await page.getByRole("button", { name: "JavaScript", exact: true }).click();
  expect(
    await page.evaluate(() => (window as Window & { clickSources: number }).clickSources),
  ).toBe(count);
  await sound.click();
  await page.getByRole("button", { name: "Python", exact: true }).click();
  await expect
    .poll(() => page.evaluate(() => (window as Window & { clickSources: number }).clickSources))
    .toBeGreaterThan(count);
});

test("particle footer responds to the cursor, reforms and respects reduced motion", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "Pointer behavior");
  await openPortfolio(page);
  const heading = page.locator(".particle-heading");
  await heading.scrollIntoViewIfNeeded();
  await expect(heading).toHaveAttribute("data-ready", "true");
  const canvas = heading.locator("canvas");
  await expect
    .poll(async () => Number(await canvas.getAttribute("data-particle-count")))
    .toBeGreaterThan(100);
  await page.mouse.move(0, 0);
  await expect.poll(() => canvas.getAttribute("data-displaced")).toBe("0");
  const box = (await heading.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.35, box.y + box.height * 0.25);
  await expect
    .poll(async () => Number(await canvas.getAttribute("data-displaced")))
    .toBeGreaterThan(0);
  await page.mouse.move(0, 0);
  await expect.poll(() => canvas.getAttribute("data-displaced")).toBe("0");
  await page.screenshot({ path: info.outputPath("particle-footer.png") });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(heading).toHaveAttribute("data-ready", "false");
  await expect(heading.locator(".particle-heading-copy")).toHaveCSS("opacity", "1");
});

test("header appears only at scroll idle and the keyboard footer stays removed", async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openPortfolio(page);
  const header = page.locator(".desk-topbar");
  await expect(header).toHaveCSS("visibility", "visible");
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollbarWidth)).toBe(
    "none",
  );
  for (let step = 0; step < 4; step++) {
    await page.mouse.wheel(0, 160);
    await expect(header).toHaveClass(/is-scrolling/);
    await expect(header).toHaveCSS("visibility", "hidden");
  }
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(300);
  await expect(header).not.toHaveClass(/is-scrolling/);
  await expect(header).toHaveCSS("visibility", "visible");
  if (info.project.name === "mobile") {
    await page.getByRole("button", { name: "Open navigation", exact: true }).click();
    await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
    await page.keyboard.press("Escape");
  }
  await expect(page.locator(".keyboard-bottom,.keyboard-feedback")).toHaveCount(0);
  if (page.viewportSize()!.width < 1024) {
    await expect(page.locator(".keyboard-panel")).toHaveCount(0);
    return;
  }
  await openPortfolio(page, "/projects");
  const status = await page.locator(".skill-feedback").evaluate((el) => {
    const rect = el.closest(".sr-only")!.getBoundingClientRect();
    return { width: rect.width, height: rect.height };
  });
  expect(status.width).toBeLessThanOrEqual(1);
  expect(status.height).toBeLessThanOrEqual(1);
  await page.getByRole("button", { name: "Use text controls", exact: true }).click();
  await expect(page.locator(".keyboard-sound-toggle svg")).toHaveCount(1);
  await page
    .locator(".keyboard-panel")
    .screenshot({ path: info.outputPath("clean-keyboard-controls.png") });
});

test("Life album is centered with a fitted photo and reachable controls", async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openPortfolio(page, "/life");
  const original = await page.evaluate(() => document.documentElement.style.overflow);
  const sizes =
    info.project.name === "desktop"
      ? [
          { width: 1280, height: 900 },
          { width: 844, height: 390 },
          { width: 360, height: 480 },
        ]
      : [page.viewportSize()!];
  for (const size of sizes) {
    await page.setViewportSize(size);
    const opener = page.getByRole("button", { name: "Open photo album", exact: true });
    await opener.click();
    const viewer = page.getByRole("dialog", { name: "Photo viewer", exact: true });
    await expect(viewer).toBeVisible();
    await expect
      .poll(() =>
        viewer
          .locator("figure img")
          .evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0),
      )
      .toBe(true);
    const fit = () =>
      viewer.evaluate((el) => {
        const r = el.getBoundingClientRect();
        const controls = el.querySelector(".lightbox-controls")!.getBoundingClientRect();
        return {
          center: Math.max(
            Math.abs(r.x + r.width / 2 - innerWidth / 2),
            Math.abs(r.y + r.height / 2 - innerHeight / 2),
          ),
          overflow: el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1,
          controlsVisible: controls.bottom <= r.bottom && controls.top >= r.top,
        };
      });
    await expect.poll(async () => (await fit()).center).toBeLessThan(2);
    expect((await fit()).overflow).toBe(false);
    expect((await fit()).controlsVisible).toBe(true);
    const initialCaption = (await viewer.locator("figcaption").textContent())!;
    await page.getByRole("button", { name: "Next photo", exact: true }).click();
    await expect(viewer.locator("figcaption")).not.toHaveText(initialCaption);
    await page.getByRole("button", { name: "Previous photo", exact: true }).click();
    await expect(viewer.locator("figcaption")).toHaveText(initialCaption);
    await expect
      .poll(() => page.evaluate(() => document.documentElement.style.overflow))
      .toBe("hidden");
    await page.screenshot({
      path: info.outputPath("centered-life-album-" + size.width + "x" + size.height + ".png"),
    });
    await page.keyboard.press("Escape");
    await expect(viewer).not.toBeVisible();
    await expect(opener).toBeFocused();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.style.overflow))
      .toBe(original);
  }
});
