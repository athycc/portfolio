import { test, expect } from "@playwright/test";
import { openPortfolio } from "./open-portfolio";

test("portfolio and raised keys fit common phone, tablet, landscape and desktop widths", async ({
  page,
}, info) => {
  test.setTimeout(120000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openPortfolio(page);
  const financial = page.getByRole("button", {
    name: "Explore Financial Dashboard and highlight its tools",
    exact: true,
  });
  await financial.click();
  await page
    .getByRole("button", { name: "Show project tools for P&L analysis", exact: true })
    .click();
  await expect(page.getByRole("button", { name: "Power BI", exact: true })).toBeFocused();
  await expect(page.locator(".keyboard-3d")).toHaveAttribute("data-renderer", "webgl");
  await expect
    .poll(
      async () =>
        JSON.parse(
          (await page.locator(".keyboard-canvas canvas").getAttribute("data-raised-keys")) || "[]",
        ).find((key: { name: string }) => key.name === "Power BI")?.lift,
    )
    .toBeGreaterThan(0.25);
  for (const [width, height] of [
    [360, 800],
    [390, 844],
    [430, 932],
    [768, 1024],
    [844, 390],
    [1024, 768],
    [1280, 900],
    [1440, 900],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    const menu = page.getByRole("button", { name: "Open navigation", exact: true });
    if (width < 800) await menu.click();
    await page.getByRole("link", { name: "About", exact: true }).click();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      String(width) + "px hero overflow",
    ).toBe(true);
    const overlaps = await page.evaluate(() => {
      const heading = document.querySelector("h1")!.getBoundingClientRect();
      return [...document.querySelectorAll(".desk-object")]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return (
            r.width &&
            r.height &&
            Math.min(heading.right, r.right) - Math.max(heading.left, r.left) > 4 &&
            Math.min(heading.bottom, r.bottom) - Math.max(heading.top, r.top) > 4
          );
        })
        .map((el) => el.getAttribute("data-object"));
    });
    expect(overlaps, String(width) + "px headline overlap").toEqual([]);
    if ([360, 768, 1280].includes(width))
      await page.screenshot({ path: info.outputPath("hero-" + width + ".png") });
    if (width >= 1024) {
      await page.locator(".keyboard-panel").scrollIntoViewIfNeeded();
      await page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      );
      const clipped = await page.locator(".key-hit").evaluateAll((keys) => {
        const stage = document.querySelector(".keyboard-scene")!.getBoundingClientRect();
        return keys
          .filter((key) => {
            const r = key.getBoundingClientRect();
            return (
              r.left < stage.left - 1 ||
              r.right > stage.right + 1 ||
              r.top < stage.top - 1 ||
              r.bottom > stage.bottom + 1
            );
          })
          .map((key) => key.getAttribute("data-key-name"));
      });
      expect(clipped, String(width) + "px keyboard key clipping").toEqual([]);
    } else {
      await expect(page.locator(".keyboard-panel,.keyboard-3d")).toHaveCount(0);
    }
    for (const selector of [".life-stage", ".desk-footer"]) {
      await page.locator(selector).scrollIntoViewIfNeeded();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        String(width) + "px " + selector + " overflow",
      ).toBe(true);
    }
    await page.screenshot({ path: info.outputPath("footer-" + width + ".png") });
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.locator(".keyboard-panel").scrollIntoViewIfNeeded();
  await page
    .locator(".keyboard-panel")
    .screenshot({ path: info.outputPath("shiny-raised-keyboard.png") });
  await page.getByRole("button", { name: "Enlarge keyboard", exact: true }).click();
  await page.screenshot({ path: info.outputPath("shiny-keyboard-enlarged.png") });
});

test("AWS article is published in Writing and the related event notes", async ({
  page,
  request,
}) => {
  await openPortfolio(page);
  const article = page.locator(".desk-writing a");
  await expect(article).toHaveAttribute("href", /3JdBMZVAgxteOstpyWiEaevAtxo/);
  await expect(article).toContainText("Building the Community We Wanted to See");
  await page.goto("/projects/mega");
  await expect(
    page.getByRole("link", { name: "Read my AWS Builder article", exact: true }),
  ).toHaveAttribute("href", /builder.aws.com/);
  expect((await request.get("/projects/capycademy")).status()).toBe(200);
  await page.goto("/projects/capycademy");
  await expect(page.locator(".project-tools")).toContainText("Zustand");
  await expect(page.locator(".project-tools")).toContainText("TanStack Query");
  await expect(page.locator(".project-tools")).toContainText("Python");
});
