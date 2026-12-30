import { test, expect } from "@playwright/test";
import { openPortfolio } from "./open-portfolio";

test("stacked navigation completes, restores focus and supports history and reduced motion", async ({
  page,
}, info) => {
  test.setTimeout(60000);
  await openPortfolio(page);
  if (info.project.name === "mobile")
    await page.getByRole("button", { name: "Open navigation", exact: true }).click();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Work", exact: true })
    .click();
  await expect(page.locator(".page-curtain-stage")).not.toHaveAttribute("data-phase", "idle");
  await page.screenshot({ path: info.outputPath("stacked-page-transition.png") });
  await expect(page).toHaveURL(/\/projects\/?$/);
  await expect(page.locator(".page-curtain-stage")).toHaveAttribute("data-phase", "idle");
  await expect(page.getByRole("heading", { name: "Work", exact: true })).toBeFocused();
  await expect(page.locator("main")).not.toHaveAttribute("inert", "");
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "What if, into what works.",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  if (info.project.name === "mobile")
    await page.getByRole("button", { name: "Open navigation", exact: true }).click();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Life", exact: true })
    .click();
  await expect(page).toHaveURL(/\/life\/?$/);
  await expect(page.locator(".page-curtain-stage")).toHaveAttribute("data-phase", "idle");
  await expect(page.locator(".project-gallery")).toHaveCount(0);
  await expect(page.locator("#photo-album")).not.toHaveAttribute("open", "");
});

test("nested panels reveal original content and leave no blocking surfaces", async ({
  page,
}, info) => {
  await openPortfolio(page);
  const scene = page.locator(".experience-context");
  await scene.scrollIntoViewIfNeeded();
  const wipe = scene.locator(".scene-wipe");
  await expect(wipe).toHaveClass(/is-revealed/);
  await expect
    .poll(() =>
      wipe
        .locator("i")
        .last()
        .evaluate((el) => Number(getComputedStyle(el).opacity)),
    )
    .toBe(0);
  await expect(wipe).toHaveCSS("pointer-events", "none");
  await expect(scene.getByRole("link", { name: "View résumé", exact: true })).toBeVisible();
  await page.locator(".motion-divider").scrollIntoViewIfNeeded();
  await expect(page.locator(".nested-frame")).toHaveCount(4);
  const before = await page.locator(".nested-frame").first().getAttribute("style");
  await page.mouse.wheel(0, 180);
  await expect
    .poll(() => page.locator(".nested-frame").first().getAttribute("style"))
    .not.toBe(before);
  await page.screenshot({ path: info.outputPath("nested-scroll-panels.png") });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(wipe).toHaveCSS("display", "none");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("photo expansion retains original image, fitted viewer and keyboard dismissal", async ({
  page,
}, info) => {
  await openPortfolio(page, "/life");
  const album = page.getByRole("button", { name: "Open photo album", exact: true });
  await album.click();
  const viewer = page.getByRole("dialog", { name: "Photo viewer", exact: true });
  await expect(viewer).toBeVisible();
  await expect(viewer.locator("figure img")).toHaveAttribute("data-image-transition", "settled");
  expect(
    await viewer
      .locator("figure img")
      .evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0),
  ).toBe(true);
  const original = await viewer.locator("figure img").getAttribute("src");
  await page.keyboard.press("ArrowRight");
  await expect(viewer.locator("figure img")).not.toHaveAttribute("src", original!);
  await page.screenshot({ path: info.outputPath("expanded-original-photo.png") });
  await page.keyboard.press("Escape");
  await expect(viewer).not.toBeVisible();
  await expect(album).toBeFocused();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await album.click();
  await expect(viewer.locator("figure img")).toHaveAttribute("data-image-transition", "still");
  await page.keyboard.press("Escape");
});

test("case study text, image parallax, links and footer keep content and contrast in both themes", async ({
  page,
}, info) => {
  await openPortfolio(page, "/projects/south");
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toContainText("AWS Student Community Day South Summit");
  const image = page.locator(".case-image img");
  await image.scrollIntoViewIfNeeded();
  const before = await image.evaluate((el) =>
    (el as HTMLElement).style.getPropertyValue("--image-drift"),
  );
  await page.mouse.wheel(0, 200);
  await expect
    .poll(() => image.evaluate((el) => (el as HTMLElement).style.getPropertyValue("--image-drift")))
    .not.toBe(before);
  await page.getByRole("heading", { name: "Problem & goal", exact: true }).scrollIntoViewIfNeeded();
  await expect(page.locator(".case-sections>section").first()).toHaveClass(/is-revealed/);
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await expect(page.locator(".case-sections>section").first().locator("p")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
  await page.locator("footer").scrollIntoViewIfNeeded();
  await expect(page.getByRole("link", { name: "notadocath@gmail.com", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Copy email address", exact: true })).toBeEnabled();
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
  await page.screenshot({ path: info.outputPath("motion-case-footer.png") });
});
