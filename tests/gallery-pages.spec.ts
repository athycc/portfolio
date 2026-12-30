import { test, expect } from "@playwright/test";
import { openPortfolio } from "./open-portfolio";
import { lifePhotos } from "../src/data/desk-photos";

test("home has unboxed readable text and navigates to the separate Work and Life galleries", async ({
  page,
}, info) => {
  test.setTimeout(60000);
  await openPortfolio(page);
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const selector of [
      ".hero-statement",
      ".hero-word",
      ".hero-intro-copy > span",
      ".hero-bio > span",
    ]) {
      await expect(page.locator(selector).first()).toHaveCSS(
        "background-color",
        "rgba(0, 0, 0, 0)",
      );
    }
    await expect(page.locator(".hero-bio")).toHaveCSS(
      "color",
      scheme === "dark" ? "rgb(242, 242, 242)" : "rgb(17, 17, 17)",
    );
  }
  await expect(page.locator(".desk-project")).toHaveCount(0);
  await expect(page.locator(".experience-card")).not.toHaveCount(0);
  await expect(page.locator(".life-home-preview .cluster-photo")).not.toHaveCount(0);
  await expect(page.getByRole("link", { name: "Open photo album", exact: true })).toHaveAttribute(
    "href",
    "/life",
  );
  await page.screenshot({ path: info.outputPath("home-no-text-boxes.png") });
  if (info.project.name === "mobile")
    await page.getByRole("button", { name: "Open navigation", exact: true }).click();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Work", exact: true })
    .click();
  await expect(page).toHaveURL(/\/projects\/?$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Work");
  await expect(page.locator(".project-gallery")).toHaveAttribute(
    "data-gallery-kind",
    info.project.name === "desktop" ? "sequence" : "spatial",
  );
  await expect(page.locator(".desk-project")).toHaveCount(14);
  await expect(page.locator("main")).not.toHaveAttribute("inert", "");
  if (info.project.name === "mobile")
    await page.getByRole("button", { name: "Open navigation", exact: true }).click();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Life", exact: true })
    .click();
  await expect(page).toHaveURL(/\/life\/?$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Life");
  await expect(page.locator(".gallery-life-photo")).toHaveCount(22);
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
});

test("Work gallery retains all projects, scattered scroll depth, filters and detail routes", async ({
  page,
}, info) => {
  test.setTimeout(60000);
  await openPortfolio(page, "/projects");
  const gallery = page.locator(".project-gallery");
  await expect(gallery).toHaveAttribute(
    "data-gallery-kind",
    info.project.name === "desktop" ? "sequence" : "spatial",
  );
  await expect(gallery).toHaveAttribute("data-position", /\d/);
  const geometry = await gallery.evaluate((el) => {
    const stage = el.querySelector<HTMLElement>(".project-gallery-stage")!;
    return {
      top: el.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(stage).top),
      span: (el as HTMLElement).offsetHeight - stage.offsetHeight,
    };
  });
  const point = (index: number) => geometry.top + (geometry.span * index) / 13;
  await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), point(3));
  await expect
    .poll(async () => Math.abs(Number(await gallery.getAttribute("data-position")) - 3))
    .toBeLessThan(0.002);
  const card = gallery.locator('[data-project-id="internhub"] .project-select');
  const size = (await card.boundingBox())!;
  expect(size.width).toBeLessThan(info.project.name === "mobile" ? 230 : 1050);
  await page.screenshot({ path: info.outputPath("work-scattered-gallery.png") });
  await card.click();
  const modal = page.getByRole("dialog", { name: "InternHub", exact: true });
  if (info.project.name === "mobile") {
    await expect(modal).toBeVisible();
    await expect
      .poll(() =>
        modal
          .locator("img")
          .evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0),
      )
      .toBe(true);
    await page.keyboard.press("Escape");
    await expect(modal).not.toBeVisible();
  } else await expect(card).toHaveAttribute("aria-expanded", "true");
  await gallery.getByRole("button", { name: "List", exact: true }).click();
  await expect(gallery).toHaveAttribute("data-gallery-kind", "list");
  const filters = page.getByRole("group", { name: "Filter projects", exact: true });
  await filters.getByRole("button", { name: "Data", exact: true }).click();
  await expect(page.locator(".desk-project")).toHaveCount(2);
  await filters.getByRole("button", { name: "All", exact: true }).click();
  await expect(page.locator(".desk-project")).toHaveCount(14);
  await page
    .getByRole("button", { name: "Explore InternHub and highlight its tools", exact: true })
    .click();
  await page.getByRole("link", { name: "Read project notes", exact: true }).click();
  await expect(page).toHaveURL(/\/projects\/internhub\/?$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("InternHub");
});

test("Life gallery preserves all 22 originals, categories, modal focus and still fallback", async ({
  page,
}, info) => {
  test.setTimeout(60000);
  await openPortfolio(page, "/life");
  await page.getByRole("link", { name: "Open photo album", exact: true }).click();
  const gallery = page.locator(".project-gallery");
  await expect(gallery).toHaveAttribute("data-field-ready", "true");
  const viewControls = page.getByRole("group", { name: "Photo presentation" });
  const controlBox = (await viewControls.boundingBox())!;
  const filterBox = (await page.getByRole("group", { name: "Filter photographs" }).boundingBox())!;
  expect(controlBox.y).toBeGreaterThan(filterBox.y + filterBox.height);
  await page.screenshot({ path: info.outputPath("life-scattered-gallery.png") });
  await page
    .getByRole("group", { name: "Photo presentation" })
    .getByRole("button", { name: "List", exact: true })
    .click();
  await expect(page.locator(".gallery-life-photo")).toHaveCount(22);
  const opener = page.locator(".gallery-life-photo").first();
  await opener.click();
  const viewer = page.getByRole("dialog", { name: "Photo viewer", exact: true });
  await expect(viewer).toBeVisible();
  await expect
    .poll(() =>
      viewer
        .locator("img")
        .evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0),
    )
    .toBe(true);
  const image = await viewer.locator("img").getAttribute("src");
  await viewer.getByRole("button", { name: "Next photo", exact: true }).click();
  await expect(viewer.locator("img")).not.toHaveAttribute("src", image!);
  await page.keyboard.press("Escape");
  await expect(viewer).not.toBeVisible();
  await expect(opener).toBeFocused();
  await page
    .getByRole("group", { name: "Filter photographs", exact: true })
    .getByRole("button", { name: "Volunteering", exact: true })
    .click();
  await expect(page.locator(".gallery-life-photo")).toHaveCount(
    lifePhotos.filter((p) => p.theme === "Volunteering").length,
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(gallery).toHaveAttribute("data-gallery-kind", "list");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator(".keyboard-panel")).toHaveCount(0);
});

test("gallery pages fit phone, tablet and desktop and remain readable without scripts", async ({
  page,
  browser,
  baseURL,
}, info) => {
  test.skip(info.project.name !== "mobile", "Viewport and no-script journey");
  test.setTimeout(60000);
  for (const [width, height] of [
    [360, 800],
    [390, 844],
    [768, 1024],
    [1440, 1000],
  ]) {
    await page.setViewportSize({ width, height });
    for (const route of ["/projects", "/life"]) {
      await openPortfolio(page, route);
      if (route === "/life")
        await page.getByRole("link", { name: "Open photo album", exact: true }).click();
      await expect(page.locator(".project-gallery")).toHaveAttribute("data-position", /\d/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await expect
        .poll(async () => (await page.locator(".project-gallery-stage").boundingBox())!.y)
        .toBe(width < 800 ? 64 : 80);
      const stage = (await page.locator(".project-gallery-stage").boundingBox())!;
      if (route === "/projects" && width >= 1024)
        expect(stage.height + stage.y).toBeLessThanOrEqual(height);
      else expect(Math.round(stage.height + stage.y)).toBe(height);
    }
  }
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const plain = await context.newPage();
  for (const route of ["/projects", "/life"]) {
    await plain.goto(baseURL + route);
    await expect(plain.locator(".project-select:visible")).toHaveCount(route === "/life" ? 22 : 14);
  }
  await context.close();
});

test("desktop Work uses one column with the same reversible project scroll sequence", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "Desktop single column");
  await openPortfolio(page, "/projects");
  const gallery = page.locator(".project-gallery");
  await expect(gallery).toHaveAttribute("data-gallery-kind", "sequence");
  await expect(gallery.locator('[data-current="true"] .desk-project')).toHaveCount(1);
  const image = gallery.locator('[data-current="true"] .project-select > img');
  const keyboard = page.locator(".keyboard-panel");
  const imageBox = (await image.boundingBox())!;
  const keyBox = (await keyboard.boundingBox())!;
  const galleryBox = (await gallery.boundingBox())!;
  expect(keyBox.y).toBeGreaterThanOrEqual(galleryBox.y + galleryBox.height);
  expect(Math.abs(keyBox.x + keyBox.width / 2 - (imageBox.x + imageBox.width / 2))).toBeLessThan(3);
  expect(imageBox.width).toBeGreaterThan(700);
  const previous = await gallery.getAttribute("data-current");
  await gallery.getByRole("button", { name: "Next", exact: true }).click();
  await expect(gallery).not.toHaveAttribute("data-current", previous!);
  await expect(gallery.locator('[data-current="true"] .desk-project')).toHaveCount(1);
  await gallery.getByRole("button", { name: "Previous", exact: true }).click();
  await expect(gallery).toHaveAttribute("data-current", previous!);
  await expect(gallery.locator('[data-current="true"] .desk-project')).toHaveCount(1);
  await expect(page.locator(".keyboard-3d")).toHaveCount(1);
  await page.screenshot({ path: info.outputPath("desktop-work-keyboard-sequence.png") });
});

test("gallery scroll advances depth and lateral position, reverses, and keeps images clickable", async ({
  page,
}, info) => {
  test.setTimeout(60000);
  for (const route of ["/projects", "/life"]) {
    if (route === "/projects" && info.project.name === "desktop") continue;
    await openPortfolio(page, route);
    if (route === "/life")
      await page.getByRole("link", { name: "Open photo album", exact: true }).click();
    const gallery = page.locator(".project-gallery");
    await expect(gallery).toHaveAttribute("data-field-ready", "true");
    const geometry = await gallery.evaluate((el) => {
      const stage = el.querySelector<HTMLElement>(".project-gallery-stage")!;
      return {
        top: scrollY + el.getBoundingClientRect().top - parseFloat(getComputedStyle(stage).top),
        span: (el as HTMLElement).offsetHeight - stage.offsetHeight,
        count: el.querySelectorAll(".project-gallery-slot").length,
      };
    });
    async function at(position: number) {
      await page.evaluate(
        (y) => scrollTo({ top: y, behavior: "instant" }),
        geometry.top + (geometry.span * position) / (geometry.count - 1),
      );
      await expect
        .poll(async () => Math.abs(Number(await gallery.getAttribute("data-position")) - position))
        .toBeLessThan(0.003);
    }
    const card = gallery.locator(".project-gallery-slot").nth(3);
    const pose = () =>
      card.evaluate((el) => ({
        x: parseFloat((el as HTMLElement).style.getPropertyValue("--field-x")),
        z: parseFloat((el as HTMLElement).style.getPropertyValue("--field-z")),
      }));
    await at(3);
    const start = await pose();
    const startBox = (await card.boundingBox())!;
    await at(3.55);
    const forward = await pose();
    expect(forward.z - start.z).toBeGreaterThan(135);
    expect(Math.abs(forward.x - start.x)).toBeGreaterThan(info.project.name === "mobile" ? 8 : 20);
    expect((await card.boundingBox())!.width).toBeGreaterThan(startBox.width * 1.12);
    await page.screenshot({
      path: info.outputPath(
        route === "/life" ? "life-forward-gallery.png" : "work-forward-gallery.png",
      ),
    });
    await at(3);
    const reversed = await pose();
    expect(Math.abs(reversed.z - start.z)).toBeLessThan(1);
    expect(Math.abs(reversed.x - start.x)).toBeLessThan(1);
    await card.locator("button").first().click();
    await expect(page.locator("dialog[open]")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog[open]")).toHaveCount(0);
  }
});

test("Life retains its circular animation on desktop and touch, with a still reduced-motion fallback", async ({
  page,
}, info) => {
  await openPortfolio(page, "/life");
  const orbit = page.locator(".life-gallery-intro .life-scroll");
  await orbit.scrollIntoViewIfNeeded();
  const photo = orbit.locator(".cluster-photo").first();
  await expect(photo).toBeVisible();
  const start = await photo.getAttribute("style");
  await expect.poll(() => photo.getAttribute("style")).not.toBe(start);
  await page.mouse.wheel(0, 350);
  await expect.poll(() => photo.getAttribute("style")).not.toBe(start);
  await page.screenshot({ path: info.outputPath("life-circular-animation.png") });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(orbit).toHaveClass(/is-still/);
  const still = await photo.getAttribute("style");
  await page.mouse.wheel(0, -150);
  await expect(photo).toHaveAttribute("style", still!);
});
