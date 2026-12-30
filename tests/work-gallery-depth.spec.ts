import { test, expect } from "@playwright/test";
import { openPortfolio } from "./open-portfolio";

test("Work adds a reversible depth field while keeping its original presentations", async ({
  page,
}, info) => {
  test.setTimeout(60000);
  await openPortfolio(page, "/projects");
  const gallery = page.locator(".project-gallery");
  const desktop = info.project.name === "desktop";
  await expect(gallery).toHaveAttribute("data-position", /\d/);
  await expect(gallery).toHaveAttribute("data-gallery-kind", desktop ? "sequence" : "spatial");
  if (desktop) {
    const image = await gallery.locator('[data-current="true"] img').boundingBox();
    const keyboard = await page.locator(".keyboard-panel").boundingBox();
    expect(keyboard!.x).toBeGreaterThan(image!.x + image!.width);
    await gallery.getByRole("button", { name: "Gallery", exact: true }).click();
    await expect.poll(async () => Number(await gallery.getAttribute("data-position"))).toBe(0);
  }
  await expect(gallery).toHaveAttribute("data-field-ready", "true");
  await page.evaluate(() => document.fonts.ready);
  await gallery.evaluate((el) =>
    Promise.all(
      el
        .getAnimations({ subtree: true })
        .filter((a) => a.effect?.getTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => {})),
    ),
  );
  const geometry = await gallery.evaluate((el) => {
    const stage = el.querySelector<HTMLElement>(".project-gallery-stage")!;
    return {
      top: scrollY + el.getBoundingClientRect().top - parseFloat(getComputedStyle(stage).top),
      span: (el as HTMLElement).offsetHeight - stage.offsetHeight,
    };
  });
  async function at(position: number) {
    await page.evaluate(
      (y) => scrollTo({ top: y, behavior: "instant" }),
      geometry.top + (geometry.span * position) / 13,
    );
    await expect
      .poll(async () => Math.abs(Number(await gallery.getAttribute("data-position")) - position))
      .toBeLessThan(0.025);
    // Let the damped camera settle before comparing forward/reverse poses.
    await expect
      .poll(
        async () => {
          const before = await gallery.getAttribute("data-position");
          await page.evaluate(
            () =>
              new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
          );
          return before === (await gallery.getAttribute("data-position"));
        },
        { timeout: 15000 },
      )
      .toBe(true);
  }
  const card = gallery.locator(".project-gallery-slot").nth(3);
  const pose = () =>
    card.evaluate((el) => {
      const style = (el as HTMLElement).style;
      return {
        x: parseFloat(style.getPropertyValue("--field-x")),
        z: parseFloat(style.getPropertyValue("--field-z")),
      };
    });
  await at(3);
  const initial = await pose();
  const firstWidth = (await card.boundingBox())!.width;
  expect(await gallery.locator('[data-visible="true"]').count()).toBeGreaterThanOrEqual(4);
  await at(3.55);
  const advanced = await pose();
  expect(advanced.z - initial.z).toBeGreaterThan(225);
  expect(Math.abs(advanced.x - initial.x)).toBeGreaterThan(30);
  expect((await card.boundingBox())!.width).toBeGreaterThan(firstWidth * 1.25);
  await page.screenshot({ path: info.outputPath("work-depth-forward.png") });
  await at(3);
  const back = await pose();
  expect(Math.abs(back.z - initial.z)).toBeLessThan(1);
  expect(Math.abs(back.x - initial.x)).toBeLessThan(1);
  await card.locator(".project-select").click();
  const modal = page.getByRole("dialog", { name: "InternHub", exact: true });
  await expect(modal).toBeVisible();
  await expect(modal.locator("img")).toHaveAttribute("data-image-transition", "settled");
  expect(
    await modal
      .locator("img")
      .evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0),
  ).toBe(true);
  const y = await page.evaluate(() => scrollY);
  await page.screenshot({ path: info.outputPath("work-image-expanded.png") });
  await page.keyboard.press("Escape");
  await expect(modal).toHaveAttribute("data-closing", "true");
  await expect(modal).not.toBeVisible();
  await expect(card.locator(".project-select")).toBeFocused();
  expect(Math.abs((await page.evaluate(() => scrollY)) - y)).toBeLessThan(2);
  await gallery.getByRole("button", { name: "List", exact: true }).click();
  await expect(gallery).toHaveAttribute("data-gallery-kind", "list");
  await expect(gallery.locator(".project-select:visible")).toHaveCount(14);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(gallery).toHaveAttribute("data-gallery-kind", "list");
  await expect(gallery.locator(".project-gallery-slot[inert]")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("About album link opens Life's photo list and preserves its circular stage", async ({
  page,
}, info) => {
  await openPortfolio(page);
  await page.getByRole("link", { name: "Open photo album", exact: true }).click();
  await expect(page).toHaveURL(/\/life#photo-album$/);
  const album = page.locator("#photo-album");
  await expect(album).toHaveAttribute("open", "");
  await expect(page.locator(".page-curtain-stage")).toHaveAttribute("data-phase", "idle");
  await expect(album.locator(".gallery-photo")).toHaveCount(22);
  const top = await album.boundingBox();
  expect(top!.y).toBeGreaterThanOrEqual(0);
  expect(top!.y).toBeLessThan(180);
  await expect(page.locator(".life-gallery-intro .cluster-photo")).not.toHaveCount(0);
  await album.locator(".gallery-photo").first().click();
  await expect(page.getByRole("dialog", { name: "Photo viewer", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await page.screenshot({ path: info.outputPath("life-album-list.png") });
});

test("keyboard renders crisp legends and readable hover names", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "Desktop-only keyboard");
  test.setTimeout(60000);
  await openPortfolio(page, "/projects");
  await expect(page.locator(".keyboard-3d")).toHaveAttribute("data-renderer", "webgl", {
    timeout: 20000,
  });
  const ratio = await page
    .locator(".keyboard-canvas canvas")
    .evaluate((el: HTMLCanvasElement) => el.width / el.getBoundingClientRect().width);
  expect(ratio).toBeGreaterThanOrEqual(1.45);
  const key = page.getByRole("button", { name: "TypeScript", exact: true });
  await key.hover();
  await expect(page.locator(".keyboard-key-caption")).toHaveText("TypeScript");
  await expect(page.locator(".keyboard-key-caption")).toHaveCSS("font-size", "15px");
  await page
    .locator(".keyboard-panel")
    .screenshot({ path: info.outputPath("keyboard-crisp-labels.png") });
  await key.focus();
  await page.keyboard.press("Enter");
  await expect(key).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".keyboard-canvas canvas")).toHaveAttribute(
    "data-glowing-key",
    "TypeScript",
  );
});

test("desktop sequence eases in depth and keeps project tool highlighting", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "Desktop sequence only");
  test.setTimeout(60000);
  await openPortfolio(page, "/projects");
  const gallery = page.locator(".project-gallery");
  await expect(gallery).toHaveAttribute("data-position", /\d/);
  await page.evaluate(() => document.fonts.ready);
  await gallery.evaluate((el) =>
    Promise.all(
      el
        .getAnimations({ subtree: true })
        .filter((a) => a.effect?.getTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => {})),
    ),
  );
  const geometry = await gallery.evaluate((el) => {
    const stage = el.querySelector<HTMLElement>(".project-gallery-stage")!;
    return {
      top: scrollY + el.getBoundingClientRect().top - parseFloat(getComputedStyle(stage).top),
      span: (el as HTMLElement).offsetHeight - stage.offsetHeight,
    };
  });
  await page.evaluate(
    (y) => scrollTo({ top: y, behavior: "instant" }),
    geometry.top + (geometry.span * 2.35) / 13,
  );
  await expect
    .poll(async () => Math.abs(Number(await gallery.getAttribute("data-position")) - 2.35))
    .toBeLessThan(0.025);
  const current = gallery.locator('[data-current="true"]');
  expect(
    await current.evaluate((el) =>
      parseFloat((el as HTMLElement).style.getPropertyValue("--project-depth")),
    ),
  ).toBeLessThan(-40);
  await page.screenshot({ path: info.outputPath("sequence-depth-handoff.png") });
  await gallery.getByRole("button", { name: "Gallery", exact: true }).click();
  await expect
    .poll(async () => Math.abs(Number(await gallery.getAttribute("data-position")) - 2))
    .toBeLessThan(0.025);
  await expect(page.locator(".keyboard-panel")).toBeVisible();
  await gallery.getByRole("button", { name: "Scroll", exact: true }).click();
  await expect(gallery).toHaveAttribute("data-current", "south");
  await expect(gallery.locator('[data-current="true"] .desk-project')).toHaveCount(1);
});

test("completed gallery unfolds into all projects and reverses without losing its desktop pairing", async ({
  page,
}, info) => {
  test.setTimeout(60000);
  await openPortfolio(page, "/projects");
  const gallery = page.locator(".project-gallery");
  const kind = info.project.name === "desktop" ? "sequence" : "spatial";
  await expect(gallery).toHaveAttribute("data-gallery-kind", kind);
  await expect(gallery).toHaveAttribute("data-finale-boundary", /\d/);
  const boundary = await gallery.evaluate((el) => ({
    top: scrollY + el.getBoundingClientRect().top,
    end: Number((el as HTMLElement).dataset.finaleBoundary),
    inset: Number((el as HTMLElement).dataset.finaleInset),
  }));
  await page.evaluate(
    (y) => scrollTo({ top: y, behavior: "instant" }),
    boundary.top - boundary.inset + boundary.end + 2,
  );
  await expect(gallery).toHaveAttribute("data-gallery-finale", "list");
  await expect(gallery).toHaveAttribute("data-gallery-kind", "list");
  await expect(gallery.locator(".project-select:visible")).toHaveCount(14);
  await expect(gallery.locator(".project-gallery-slot[inert]")).toHaveCount(0);
  await expect(gallery.locator(".project-gallery-slot[aria-hidden=true]")).toHaveCount(0);
  const first = gallery.locator(".project-select").first();
  await expect.poll(async () => (await first.boundingBox())!.y).toBeGreaterThan(40);
  expect((await first.boundingBox())!.y).toBeLessThan(400);
  const atEnd = await page.evaluate(() => scrollY);
  expect(Math.abs(atEnd - (boundary.top - boundary.inset + boundary.end + 2))).toBeLessThan(3);
  if (info.project.name === "desktop") {
    const keyboard = await page.locator(".keyboard-panel").boundingBox();
    expect(keyboard!.x).toBeGreaterThan(
      (await first.boundingBox())!.x + (await first.boundingBox())!.width,
    );
  } else await expect(page.locator(".keyboard-panel")).toHaveCount(0);
  if (info.project.name === "mobile") await first.tap();
  else await first.click();
  await expect(first).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".project-detail").first()).toBeVisible();
  if (info.project.name === "mobile") await first.tap();
  else await first.click();
  await page.screenshot({ path: info.outputPath("gallery-finale-list.png") });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.evaluate(
    (y) => scrollTo({ top: y, behavior: "instant" }),
    boundary.top - boundary.inset + boundary.end - 100,
  );
  await expect(gallery).toHaveAttribute("data-gallery-kind", kind);
  await expect(gallery).toHaveAttribute("data-gallery-finale", "gallery");
  await expect(gallery.locator(".project-select")).toHaveCount(14);
  // Both the manual list and the motion-free presentation remain available.
  await gallery.getByRole("button", { name: "List", exact: true }).click();
  await expect(gallery).toHaveAttribute("data-gallery-kind", "list");
  await expect(gallery).not.toHaveClass(/is-gallery-overview/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(gallery.locator(".project-select:visible")).toHaveCount(14);
});

test("tiles physically open around the pointer and pixel text resolves legibly", async ({
  page,
}, info) => {
  test.setTimeout(45000);
  await openPortfolio(page);
  const field = page.locator(".pixel-field-hero");
  await expect(field).toHaveAttribute("data-displaced", "0");
  const word = page.locator('.hero-word .decoded-text[data-original="What"]');
  await expect(word).toHaveAttribute("data-pixel-scroll", "true");
  await expect(word.locator(".pixel-text-ink")).toHaveCSS("animation-name", "none");
  expect(
    await word.locator(".pixel-text-ink").evaluate((el) => Number(getComputedStyle(el).opacity)),
  ).toBeGreaterThanOrEqual(0.74);
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "What if, into what works.",
  );
  expect(await page.locator(".hero-intro-copy .pixel-text").count()).toBeGreaterThan(12);
  const original = await word.locator(".pixel-text-ink").innerText();
  if (info.project.name === "desktop") {
    const box = (await field.boundingBox())!;
    const x = box.x + box.width * 0.52,
      y = box.y + box.height * 0.4;
    const transparent = () =>
      field.evaluate(
        (el, point) => {
          const canvas = el as HTMLCanvasElement,
            rect = canvas.getBoundingClientRect();
          const scale = canvas.width / rect.width;
          const pixels = canvas
            .getContext("2d")!
            .getImageData(
              Math.round(point.x * scale),
              Math.round(point.y * scale),
              Math.round(90 * scale),
              Math.round(90 * scale),
            ).data;
          let empty = 0;
          for (let i = 3; i < pixels.length; i += 4) if (pixels[i] < 50) empty++;
          return empty;
        },
        { x: x - box.x - 45, y: y - box.y - 45 },
      );
    const before = await transparent();
    await page.mouse.move(x, y);
    await expect
      .poll(async () => Number(await field.getAttribute("data-displacement")))
      .toBeGreaterThan(45);
    expect(await transparent()).toBeGreaterThan(before * 1.4);
    await page.screenshot({ path: info.outputPath("tiles-pointer-opening.png") });
    await page.mouse.move(0, 0);
    await expect
      .poll(async () => Number(await field.getAttribute("data-displacement")))
      .toBeLessThan(0.2);
    await word.hover();
    await expect
      .poll(async () => Number((await word.getAttribute("data-pixel-replay")) || 0))
      .toBeGreaterThan(0);
  } else await word.tap();
  await expect(word.locator(".pixel-text-ink")).toHaveText(original);
  await page.locator(".life-intro").scrollIntoViewIfNeeded();
  await expect(page.locator(".life-paragraph .pixel-text").first()).toHaveAttribute(
    "data-pixel-scroll",
    "true",
  );
  await page.screenshot({ path: info.outputPath("pixel-copy-life.png") });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(field).toHaveAttribute("data-paused", "true");
  await expect(word.locator(".pixel-text-window")).toHaveCSS("display", "none");
  await expect(word.locator(".pixel-text-ink")).toHaveCSS("opacity", "1");
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
});
