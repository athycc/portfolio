import { test, expect } from "@playwright/test";
import { openPortfolio } from "./open-portfolio";
import { portfolio } from "../src/data/portfolio";

test("approved intro, original media and resting objects remain clear and responsive", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.emulateMedia({ colorScheme: "light" });
  await openPortfolio(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "What if, into what works.",
  );
  await expect(page.locator(".hero-intro-copy")).toContainText("Hi, I’m Cath");
  const mobile = page.viewportSize()!.width < 800;
  if (mobile) await page.getByRole("button", { name: "Open navigation", exact: true }).click();
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await expect(nav.getByRole("link")).toHaveText(["About", "Work", "Life"]);
  if (!mobile) {
    const box = (await nav.boundingBox())!;
    expect(box.y).toBeLessThan(30);
    expect(Math.abs(box.x + box.width / 2 - page.viewportSize()!.width / 2)).toBeLessThan(12);
  } else await page.getByRole("button", { name: "Close navigation", exact: true }).click();
  await expect(page.locator('[data-object="id-card"] img')).toHaveAttribute(
    "src",
    "/desk/id-portrait.webp",
  );
  await expect(page.locator('[data-object="note"] p')).toHaveText(
    "What's meant to be yours would always be yours. Manifest and let the stars align and see what happens.",
  );
  await expect(page.locator(".desk-object:visible")).toHaveCount(
    info.project.name === "desktop" ? 9 : 7,
  );
  const overlap = await page.evaluate(() => {
    const h = document.querySelector("h1")!.getBoundingClientRect();
    return [...document.querySelectorAll(".desk-object")]
      .filter((o) => {
        const r = o.getBoundingClientRect();
        return (
          r.width &&
          r.height &&
          Math.min(h.right, r.right) - Math.max(h.left, r.left) > 4 &&
          Math.min(h.bottom, r.bottom) - Math.max(h.top, r.top) > 4
        );
      })
      .map((o) => o.getAttribute("data-object"));
  });
  expect(overlap).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: info.outputPath("hero.png") });
  expect(errors).toEqual([]);
});

test("desk objects move with keyboard, stay in bounds and open accessible details", async ({
  page,
}) => {
  await openPortfolio(page);
  const object = page.locator('[data-object="laptop"]');
  await object.focus();
  const before = await object.boundingBox();
  await object.press("ArrowRight");
  await expect.poll(async () => (await object.boundingBox())!.x).toBeGreaterThan(before!.x + 5);
  for (let i = 0; i < 30; i++) await object.press("Shift+ArrowLeft");
  expect((await object.boundingBox())!.x).toBeGreaterThanOrEqual(-1);
  await object.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("dialog")).toContainText("Laptop");
  await expect(page.getByRole("dialog").getByRole("img")).toHaveAttribute(
    "src",
    "/desk/cutouts/laptop.webp",
  );
  await expect
    .poll(() =>
      page
        .getByRole("dialog")
        .getByRole("img")
        .evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth > 0),
    )
    .toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(object).toBeFocused();
});

test("pointer drag changes an object position without opening details", async ({ page }, info) => {
  await openPortfolio(page);
  await expect(page.locator(".visit-loader")).toBeHidden();
  const target = page.locator('[data-object="coffee"]');
  await expect(target).toHaveCSS("scale", "1");
  const box = (await target.boundingBox())!;
  if (info.project.name === "mobile") {
    const session = await page.context().newCDPSession(page);
    const x = box.x + box.width / 2,
      y = box.y + box.height / 2;
    await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (let i = 1; i <= 15; i++)
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: x - (100 * i) / 15, y: y + (70 * i) / 15 }],
      });
    await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await session.detach();
  } else {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 - 100, box.y + box.height / 2 + 70, { steps: 15 });
    await page.mouse.up();
  }
  await expect.poll(async () => (await target.boundingBox())!.x).toBeLessThan(box.x - 50);
  await expect(page.getByRole("dialog")).not.toBeVisible();
});

test("all 14 projects connect their real tools to the keyboard and retain case routes", async ({
  page,
  request,
}, info) => {
  test.setTimeout(60000);
  await openPortfolio(page, "/projects");
  await expect(page.locator(".desk-project")).toHaveCount(14);
  if (page.viewportSize()!.width < 800 || page.viewportSize()!.width >= 1024) {
    await page
      .getByRole("group", { name: "Project presentation", exact: true })
      .getByRole("button", { name: "List", exact: true })
      .click();
  }
  const south = page.getByRole("button", {
    name: "Explore AWS Student Community Day South Summit and highlight its tools",
    exact: true,
  });
  await south.click();
  await expect(south).toHaveAttribute("aria-expanded", "true");
  if (page.viewportSize()!.width < 1024) {
    await expect(page.locator(".keyboard-panel")).toHaveCount(0);
    await expect(page.locator("#project-detail-south")).toContainText("Playwright");
    return;
  }
  await page.locator(".keyboard-3d").scrollIntoViewIfNeeded();
  await expect(page.locator(".keyboard-3d")).toHaveAttribute("data-renderer", "webgl", {
    timeout: 20000,
  });
  await expect(page.getByRole("button", { name: "Playwright", exact: true })).toHaveClass(/is-lit/);
  await expect(page.getByRole("button", { name: "React", exact: true })).toHaveClass(/is-lit/);
  await page.getByRole("button", { name: "Power BI", exact: true }).click();
  await expect(page.locator(".skill-feedback")).toContainText("Product Backlog Dashboard");
  await expect(page.locator(".skill-feedback")).toContainText("Financial Dashboard");
  const sound = page.getByRole("button", { name: "Enable keyboard sound" });
  await expect(sound).toHaveAttribute("aria-pressed", "true");
  await sound.click();
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  if (info.project.name === "desktop") {
    for (const p of portfolio.projects)
      expect((await request.get("/projects/" + p.id)).status()).toBe(200);
  }
  await page.locator(".project-keyboard-layout").screenshot({ path: info.outputPath("work.png") });
});

test("project filters remain keyboard accessible and restore the complete collection", async ({
  page,
}) => {
  await openPortfolio(page, "/projects");
  const group = page.getByRole("group", { name: "Filter projects" });
  await group.getByRole("button", { name: "Data", exact: true }).press("Enter");
  await expect(page.locator(".desk-project")).toHaveCount(2);
  await expect(page.locator(".desk-project")).toContainText([
    "Product Backlog Dashboard",
    "Financial Dashboard",
  ]);
  await expect(page.locator(".project-total")).toContainText("2 of 14");
  await group.getByRole("button", { name: "All", exact: true }).click();
  await expect(page.locator(".desk-project")).toHaveCount(14);
});

test("all Drive photos open in a keyboard-operable lightbox with restored focus", async ({
  page,
}, info) => {
  await openPortfolio(page, "/life");
  await page
    .getByRole("group", { name: "Photo presentation" })
    .getByRole("button", { name: "List", exact: true })
    .click();
  await expect(page.locator(".gallery-life-photo")).toHaveCount(22);
  await page
    .getByRole("group", { name: "Filter photographs" })
    .getByRole("button", { name: "Life", exact: true })
    .click();
  await expect(page.locator(".gallery-life-photo")).toHaveCount(5);
  const art = page.locator(".gallery-life-photo").filter({ hasText: "An afternoon with art" });
  await art.click();
  const dialog = page.getByRole("dialog", { name: "Photo viewer" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("figcaption")).toContainText("An afternoon with art");
  await page.keyboard.press("ArrowRight");
  await expect(dialog.locator("figcaption")).toContainText("RTU · Organization acknowledgment");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(art).toBeFocused();
  await openPortfolio(page);
  await page.locator(".life-stage").scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 350);
  await page.screenshot({ path: info.outputPath("life.png") });
});

test("theme follows system, persists a choice, and contact stays private", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await openPortfolio(page);
  await expect
    .poll(() => page.locator("body").evaluate((e) => getComputedStyle(e).backgroundColor))
    .toBe("rgb(10, 10, 10)");
  await page.getByRole("button", { name: "Toggle light and dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
  await expect(page.locator('.desk-footer a[href^="mailto:"]')).toHaveAttribute(
    "href",
    "mailto:notadocath@gmail.com",
  );
});

test("footer keeps its head still while only the pupils follow the cursor", async ({
  page,
}, info) => {
  await openPortfolio(page);
  await page.locator(".footer-avatar").scrollIntoViewIfNeeded();
  await expect(page.locator(".avatar-head")).toBeVisible();
  await expect
    .poll(() => page.locator(".footer-avatar").evaluate((e) => getComputedStyle(e).transform))
    .toBe("none");
  const bodyBefore = await page.locator(".avatar-body").boundingBox();
  const headBefore = await page.locator(".avatar-head").boundingBox();
  if (info.project.name === "desktop") {
    await page.mouse.move(20, 100, { steps: 5 });

    await expect
      .poll(() =>
        page
          .locator(".avatar-pupil")
          .first()
          .evaluate((e) => getComputedStyle(e).transform),
      )
      .not.toBe("none");
    const bodyAfter = await page.locator(".avatar-body").boundingBox();
    expect(bodyAfter).toEqual(bodyBefore);
    expect(await page.locator(".avatar-head").boundingBox()).toEqual(headBefore);
  }
  await page.screenshot({ path: info.outputPath("footer.png") });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect
    .poll(() => page.locator(".avatar-head").evaluate((e) => getComputedStyle(e).animationName))
    .toBe("none");
  await expect(page.locator(".life-scroll")).toHaveClass(/is-still/);
  await page.locator(".life-stage").scrollIntoViewIfNeeded();
  await expect(page.locator(".cluster-photo").first()).toBeVisible();
});

test("contact form validates input and opens a draft without sending", async ({
  page,
  request,
}) => {
  await page.goto("/contact");
  const form = page.locator("form");
  await form.getByRole("button", { name: "Open email draft" }).click();
  expect(
    await form
      .locator('input[name="name"]')
      .evaluate((e: HTMLInputElement) => e.validity.valueMissing),
  ).toBe(true);
  await page.getByLabel("Your name").fill("Portfolio QA");
  await page.getByLabel("Your email").fill("qa@example.com");
  await page.getByLabel("A little about your idea").fill("A local verification draft.");
  await form.getByRole("button", { name: "Open email draft" }).click();
  await expect(page.locator(".form-status")).toContainText("Your email draft is ready");
  const draft = await page
    .getByRole("link", { name: "Open prepared email draft again" })
    .getAttribute("href");
  expect(draft).toContain("mailto:notadocath@gmail.com");
  expect(decodeURIComponent(draft!)).toContain("Portfolio enquiry from Portfolio QA");
  expect(decodeURIComponent(draft!)).toContain("qa@example.com");
  expect(decodeURIComponent(draft!)).toContain("A local verification draft.");
  expect((await request.get("/resume/catherine-notado.pdf")).headers()["content-type"]).toContain(
    "application/pdf",
  );
  expect((await request.get("/og/cath-desk.png")).status()).toBe(200);
  expect((await request.get("/GENAI.jpg")).status()).toBe(404);
});

test("real 3D keycaps load technology artwork and keep the keyboard inside the page", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "Desktop-only keyboard");
  await openPortfolio(page, "/projects");
  await page
    .getByRole("group", { name: "Project presentation", exact: true })
    .getByRole("button", { name: "List", exact: true })
    .click();
  await page
    .getByRole("button", {
      name: "Explore AWS Student Community Day South Summit and highlight its tools",
      exact: true,
    })
    .click();
  test.setTimeout(90000); // Software WebGL uploads, enlarged-view checks and screenshots share this budget.
  const keyboard = page.locator(".keyboard-panel");
  await keyboard.scrollIntoViewIfNeeded();
  await expect(
    page.getByRole("button", { name: "TypeScript", exact: true }).locator("img"),
  ).toHaveAttribute("src", "/desk/icons/ink/typescript.svg");
  await expect(
    page.getByRole("button", { name: "React", exact: true }).locator("img"),
  ).toHaveAttribute("src", "/desk/icons/ink/react.svg");
  await expect(
    page.getByRole("button", { name: "Python", exact: true }).locator("img"),
  ).toHaveAttribute("src", "/desk/icons/ink/python.svg");
  await expect
    .poll(() =>
      keyboard
        .locator(".key-hit img")
        .evaluateAll((images) =>
          images.every(
            (image) =>
              (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0,
          ),
        ),
    )
    .toBe(true);
  await expect(page.locator(".keyboard-3d")).toHaveAttribute("data-renderer", "webgl");
  const canvas = page.locator(".keyboard-canvas canvas");
  await expect(canvas).toBeVisible();
  expect(await canvas.getAttribute("data-draw-calls")).not.toBe("0");
  await page.getByRole("button", { name: "Enlarge keyboard", exact: true }).click();
  await page.screenshot({ path: info.outputPath("keyboard-enlarged.png") });
  const capBox = (await page
    .getByRole("button", { name: "TypeScript", exact: true })
    .boundingBox())!;
  await page.mouse.move(capBox.x + capBox.width / 2, capBox.y + capBox.height / 2);
  await page.mouse.down();
  await expect
    .poll(async () => Number(await canvas.getAttribute("data-travel")), { intervals: [20, 30, 40] })
    .toBeLessThan(-0.02);
  await page.mouse.up();
  await expect(page.getByRole("button", { name: "TypeScript", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("button", { name: "TypeScript", exact: true }).press("ArrowRight");
  await expect(page.getByRole("button", { name: "JavaScript", exact: true })).toBeFocused();
  await expect(page.getByRole("dialog", { name: "Enlarged technology keyboard" })).toBeVisible();
  await page.screenshot({ path: info.outputPath("keyboard-enlarged.png") });
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Enlarge keyboard", exact: true })).toBeFocused();
  await page.getByRole("button", { name: "Use text controls", exact: true }).click();
  await expect(page.locator(".keyboard-3d")).toHaveAttribute("data-renderer", "fallback");
  await page.getByRole("button", { name: "Power BI", exact: true }).click();
  await expect(page.locator(".skill-feedback")).toContainText("Financial Dashboard");
  await page.getByRole("button", { name: "Use 3D view", exact: true }).click();
  await expect(page.locator(".keyboard-3d")).toHaveAttribute("data-renderer", "webgl");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  if (info.project.name === "mobile") {
    await page.getByRole("button", { name: "Python", exact: true }).tap();
    await expect(page.getByRole("button", { name: "Python", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  }
  await keyboard.screenshot({ path: info.outputPath("keyboard.png") });
});

test("experience follows scroll and the context stays pinned on desktop", async ({
  page,
}, info) => {
  await openPortfolio(page);
  await expect(page.locator(".work-timeline img")).toHaveCount(0);
  await expect(
    page.locator(".hero-scroll,.experience-scroll-note,.cluster-hint,.section-kicker"),
  ).toHaveCount(0);
  expect(await page.locator("body").innerText()).not.toMatch(/[↗↖↓→←↑✳☼◐⌨]/);
  const step = page.locator(".experience-step").first();
  await step.scrollIntoViewIfNeeded();
  const before = await page
    .locator(".experience-card")
    .first()
    .evaluate((e) => getComputedStyle(e).transform);
  await page.mouse.wheel(0, 260);
  await expect
    .poll(() =>
      page
        .locator(".experience-card")
        .first()
        .evaluate((e) => getComputedStyle(e).transform),
    )
    .not.toBe(before);
  if (info.project.name === "desktop")
    expect(
      await page.locator(".experience-context").evaluate((e) => getComputedStyle(e).position),
    ).toBe("sticky");
  await page.screenshot({ path: info.outputPath("experience.png") });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect
    .poll(() =>
      page
        .locator(".experience-card")
        .first()
        .evaluate((e) => getComputedStyle(e).transform),
    )
    .toBe("none");
});

test("Life photo cloud follows scroll in both directions and opens real photos", async ({
  page,
}, info) => {
  await openPortfolio(page);
  const range = await page.locator(".life-scroll").evaluate((e) => ({
    top: e.getBoundingClientRect().top + scrollY,
    travel: e.clientHeight - innerHeight,
  }));
  const first = page.locator(".cluster-photo").first();
  await page
    .getByRole("button", { name: "Open photo album", exact: true })
    .evaluate((el) => (el as HTMLElement).focus({ preventScroll: true }));
  await page.evaluate(
    (y) => scrollTo({ top: y, behavior: "instant" }),
    range.top + range.travel * 0.2,
  );
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  );
  const position = () =>
    first.evaluate((e) => {
      const m = new DOMMatrix(getComputedStyle(e).transform);
      return { x: m.m41, y: m.m42 };
    });
  const before = await position();
  const distance = async () => {
    const now = await position();
    return Math.hypot(now.x - before.x, now.y - before.y);
  };
  await page.evaluate(
    (y) => scrollTo({ top: y, behavior: "instant" }),
    range.top + range.travel * 0.7,
  );
  await expect.poll(distance).toBeGreaterThan(40);
  await page.evaluate(
    (y) => scrollTo({ top: y, behavior: "instant" }),
    range.top + range.travel * 0.2,
  );
  // Native focus/scroll settles on integer pixels; compare the actual position within one small rounding tolerance.
  await expect.poll(distance).toBeLessThan(4);
  await page.screenshot({ path: info.outputPath("life-cloud.png") });
  await first.focus();
  await expect(page.locator(".life-focus-preview")).toBeVisible();
  await first.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Photo viewer" });
  await expect(dialog).toBeVisible();
  await expect
    .poll(() =>
      dialog
        .locator("figure img")
        .evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth > 0),
    )
    .toBe(true);
  await page.keyboard.press("Escape");
  await expect(first).toBeFocused();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".life-scroll")).toHaveClass(/is-still/);
  const still = await first.evaluate((e) => getComputedStyle(e).transform);
  await page.mouse.wheel(0, 200);
  await expect.poll(() => first.evaluate((e) => getComputedStyle(e).transform)).toBe(still);
});

test("unsupported WebGL keeps every technology and project connection usable", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "Desktop-only keyboard");
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type: string, ...args: unknown[]) {
      if (type === "webgl2") return null;
      return original.call(this, type as "2d", ...(args as []));
    } as typeof original;
  });
  await openPortfolio(page, "/projects");
  await page.locator(".keyboard-panel").scrollIntoViewIfNeeded();
  await expect(page.locator(".keyboard-3d")).toHaveAttribute("data-renderer", "fallback");
  await expect(page.locator(".keyboard-fallback-note")).toBeVisible();
  await expect(page.locator(".key-hit")).toHaveCount(36);
  await page.getByRole("button", { name: "Power BI", exact: true }).click();
  await expect(page.locator(".skill-feedback")).toContainText("Product Backlog Dashboard");
  await expect(page.locator(".skill-feedback")).toContainText("Financial Dashboard");
});

test("technology keys filter projects and project tools reveal their matching keys", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "Desktop-only keyboard");
  await openPortfolio(page, "/projects");
  await page
    .getByRole("group", { name: "Project presentation", exact: true })
    .getByRole("button", { name: "List", exact: true })
    .click();
  await page
    .getByRole("button", {
      name: "Explore AWS Student Community Day South Summit and highlight its tools",
      exact: true,
    })
    .click();
  await page.getByRole("button", { name: "Filter projects using TypeScript", exact: true }).click();
  const ts = page.getByRole("button", { name: "TypeScript", exact: true });
  await expect(ts).toBeFocused();
  await expect(ts).toHaveAttribute("aria-pressed", "true");
  const expected = portfolio.projects
    .filter((p) => p.tech.includes("TypeScript"))
    .map((p) => p.id)
    .sort();
  const actual = (
    await page
      .locator(".desk-project")
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-project-id")))
  ).sort();
  expect(actual).toEqual(expected);
  await expect(page.locator(".keyboard-category-legend")).toHaveCount(0);
  await page.getByRole("button", { name: "Clear technology filter", exact: true }).click();
  await expect(page.locator(".desk-project")).toHaveCount(14);
});
test("Life photos revolve while idle and pause for keyboard interaction", async ({ page }) => {
  await openPortfolio(page);
  await page.locator(".life-stage").scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  const first = page.locator(".cluster-photo").first();
  const before = await first.evaluate((e) => getComputedStyle(e).transform);
  await expect.poll(() => first.evaluate((e) => getComputedStyle(e).transform)).not.toBe(before);
  await page.getByRole("button", { name: "Open photo album", exact: true }).focus();
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  );
  const paused = await first.evaluate((e) => getComputedStyle(e).transform);
  await page.waitForTimeout(150);
  expect(await first.evaluate((e) => getComputedStyle(e).transform)).toBe(paused);
});

test("desk photo popup is centered, accurately captioned and has no nested scrollbars", async ({
  page,
}, info) => {
  await openPortfolio(page);
  const originalOverflow = await page.evaluate(() => document.documentElement.style.overflow);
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
    const photo = page.locator('[data-object="community"]');
    await photo.press("Enter");
    const dialog = page.getByRole("dialog", { name: "School acknowledgment", exact: true });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(
      "Rizal Technological University’s acknowledgment of AWS Student Builder Group Alpha.",
    );
    await expect
      .poll(() =>
        dialog
          .locator("figure img")
          .evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0),
      )
      .toBe(true);
    await expect
      .poll(() =>
        dialog.evaluate((element) => {
          const r = element.getBoundingClientRect();
          return Math.max(
            Math.abs(r.left + r.width / 2 - innerWidth / 2),
            Math.abs(r.top + r.height / 2 - innerHeight / 2),
          );
        }),
      )
      .toBeLessThan(2);
    expect(
      await dialog.evaluate(
        (element) =>
          element.scrollHeight <= element.clientHeight + 1 &&
          element.scrollWidth <= element.clientWidth + 1,
      ),
    ).toBe(true);
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe("hidden");
    await page.screenshot({
      path: info.outputPath("centered-recognition-" + size.width + "x" + size.height + ".png"),
    });
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(photo).toBeFocused();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.style.overflow))
      .toBe(originalOverflow);
  }
});
