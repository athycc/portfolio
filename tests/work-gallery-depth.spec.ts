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
      .poll(async () => {
        const before = await gallery.getAttribute("data-position");
        await page.evaluate(
          () =>
            new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );
        return before === (await gallery.getAttribute("data-position"));
      })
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
  expect(advanced.z - initial.z).toBeGreaterThan(150);
  expect(Math.abs(advanced.x - initial.x)).toBeGreaterThan(10);
  expect((await card.boundingBox())!.width).toBeGreaterThan(firstWidth * 1.12);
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

test("desktop sequence eases in depth and keeps project tool highlighting", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "Desktop sequence only");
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
