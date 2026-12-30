import { test, expect } from "@playwright/test";
import { openPortfolio } from "./open-portfolio";
const articleTitle =
  "Building the Community We Wanted to See: The Story of AWS Student Community Day Mega Manila 2026";
test("writing title and metadata retain their layout and every visible word in both themes", async ({
  page,
}, info) => {
  await openPortfolio(page);
  const writing = page.locator(".desk-writing");
  await writing.scrollIntoViewIfNeeded();
  await page.evaluate(() => scrollBy({ top: 180, behavior: "instant" }));
  const article = writing.getByRole("link");
  await expect(article).toHaveAccessibleName(new RegExp(articleTitle));
  const ink = article.locator("strong .pixel-text-ink");
  await expect
    .poll(async () =>
      ink.evaluateAll((elements) => elements.every((el) => getComputedStyle(el).opacity === "1")),
    )
    .toBe(true);
  expect((await ink.allTextContents()).join(" ")).toBe(articleTitle);
  const metric = await writing.evaluate((el) => {
    const title = el.querySelector<HTMLElement>("strong")!,
      word = title.querySelector<HTMLElement>(".pixel-text-ink")!,
      meta = el.querySelector<HTMLElement>(".writing-meta")!;
    return {
      height: el.getBoundingClientRect().height,
      titleHeight: title.getBoundingClientRect().height,
      font: parseFloat(getComputedStyle(word).fontSize),
      metaFont: parseFloat(getComputedStyle(meta).fontSize),
      margin: getComputedStyle(word).marginTop,
      color: getComputedStyle(word).color,
      titleColor: getComputedStyle(title).color,
    };
  });
  expect(metric.height).toBeLessThan(620);
  expect(metric.titleHeight).toBeGreaterThan(40);
  expect(metric.titleHeight).toBeLessThan(240);
  expect(metric.font).toBeGreaterThanOrEqual(23);
  expect(metric.metaFont).toBe(12);
  expect(metric.margin).toBe("0px");
  expect(metric.color).toBe(metric.titleColor);
  await expect(article.locator(".writing-meta")).toContainText("AWS Builder Center");
  for (const theme of ["dark", "light"] as const) {
    await page.emulateMedia({ colorScheme: theme });
    await expect(ink.first()).toHaveCSS(
      "color",
      theme === "dark" ? "rgb(242, 242, 242)" : "rgb(17, 17, 17)",
    );
    await page.screenshot({ path: info.outputPath("writing-readable-" + theme + ".png") });
  }
  await page.getByText("Community, leadership & volunteering", { exact: true }).click();
  const bullet = page.locator(".volunteer-role li .pixel-copy").first();
  await bullet.scrollIntoViewIfNeeded();
  await expect(bullet).toBeVisible();
  expect(
    await bullet
      .locator(".pixel-text-ink")
      .first()
      .evaluate((el) => Number(getComputedStyle(el).opacity)),
  ).toBeGreaterThanOrEqual(0.9);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test("pixel prose follows scroll, reverses repeatedly and stays readable on touch", async ({
  page,
}, info) => {
  await openPortfolio(page);
  const paragraph = page.locator(".experience-summary").first();
  const word = paragraph.locator(".pixel-text").first();
  async function place(fraction: number) {
    for (let attempt = 0; attempt < 3; attempt++) {
      await paragraph.evaluate(async (el, f) => {
        scrollBy({ top: el.getBoundingClientRect().top - innerHeight * f, behavior: "instant" });
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      }, fraction);
    }
    await expect(word).toHaveAttribute("data-pixel-scroll", "true");
    await expect
      .poll(async () =>
        Math.abs(
          (await paragraph.boundingBox())!.y - (await page.evaluate(() => innerHeight)) * fraction,
        ),
      )
      .toBeLessThan(16);
  }
  const progress = async () => Number(await word.getAttribute("data-pixel-progress"));
  await place(0.8);
  await expect.poll(progress).toBeLessThan(0.55);
  const original = await word.getAttribute("data-original");
  const width = (await word.boundingBox())!.width;
  const first = await progress();
  expect(
    await word.locator(".pixel-text-ink").evaluate((el) => Number(getComputedStyle(el).opacity)),
  ).toBeGreaterThanOrEqual(info.project.name === "mobile" ? 0.97 : 0.9);
  await page.screenshot({ path: info.outputPath("scroll-pixels-partial.png") });
  await page.waitForTimeout(400);
  expect(Math.abs((await progress()) - first)).toBeLessThan(0.02);
  for (let pass = 0; pass < 2; pass++) {
    await place(0.3);
    await expect.poll(progress).toBeGreaterThan(0.98);
    await place(0.8);
    await expect.poll(progress).toBeLessThan(0.55);
  }
  expect(await word.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
  expect(Math.abs((await word.boundingBox())!.width - width)).toBeLessThan(0.5);
  await expect(word.locator(".pixel-text-ink")).toHaveText(original!);
  const before = Number((await word.getAttribute("data-pixel-replay")) || 0);
  if (info.project.name === "mobile") await word.tap();
  else await word.hover();
  await expect
    .poll(async () => Number((await word.getAttribute("data-pixel-replay")) || 0))
    .toBeGreaterThan(before);
  await expect(word.locator(".pixel-text-ink")).toHaveText(original!);
  await place(0.3);
  await expect.poll(progress).toBeGreaterThan(0.98);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(word.locator(".pixel-text-ink")).toHaveCSS("opacity", "1");
  await expect(word.locator(".pixel-text-dots")).toHaveCSS("display", "none");
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
});

test("hero pixels reverse all the way back to the initial scroll position", async ({ page }) => {
  await openPortfolio(page);
  const word = page.locator(".hero-word .pixel-text").first();
  await expect(word).toHaveAttribute("data-pixel-progress", "0.000");
  await page.evaluate(() => scrollTo({ top: innerHeight * 0.35, behavior: "instant" }));
  await expect
    .poll(async () => Number(await word.getAttribute("data-pixel-progress")))
    .toBeGreaterThan(0.5);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect(word).toHaveAttribute("data-pixel-progress", "0.000");
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "What if, into what works.",
  );
});

test("project prose and contact labels use the same legible pixel copy", async ({ page }, info) => {
  await openPortfolio(page, "/projects/south");
  const goal = page.locator(".case-sections>section").first().locator("p");
  await goal.scrollIntoViewIfNeeded();
  await expect(goal.locator(".pixel-copy")).toHaveCount(1);
  expect(
    await goal
      .locator(".pixel-text-ink")
      .first()
      .evaluate((el) => Number(getComputedStyle(el).opacity)),
  ).toBeGreaterThanOrEqual(0.9);
  await page.screenshot({ path: info.outputPath("case-body-readable.png") });
  await openPortfolio(page, "/contact");
  await expect(page.getByLabel("Your name", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Your email", { exact: true })).toBeVisible();
  await expect(page.getByLabel("A little about your idea", { exact: true })).toBeVisible();
  await expect(page.locator(".contact-form .form-note .pixel-copy")).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("mobile tiles follow taps and finger movement while native page scrolling remains available", async ({
  page,
  context,
}, info) => {
  test.skip(info.project.name !== "mobile", "Touch-device interaction check");
  await openPortfolio(page);
  const field = page.locator(".pixel-field-hero");
  await expect(field).toHaveAttribute("data-columns", /\d/);
  const shape = await field.evaluate((el) => {
    const box = el.getBoundingClientRect(),
      data = (el as HTMLElement).dataset;
    return box.width / Number(data.columns) / (box.height / Number(data.rows));
  });
  expect(shape).toBeGreaterThan(0.95);
  expect(shape).toBeLessThan(1.05);
  expect(Number(await field.getAttribute("data-cells"))).toBeLessThanOrEqual(768);
  const box = (await field.boundingBox())!;
  const first = { x: 90, y: Math.min(440, box.y + box.height * 0.4) };
  const second = { x: 270, y: first.y };
  const empty = (point: { x: number; y: number }) =>
    field.evaluate((el, p) => {
      const c = el as HTMLCanvasElement,
        r = c.getBoundingClientRect(),
        scale = c.width / r.width;
      const data = c
        .getContext("2d")!
        .getImageData(
          Math.round((p.x - r.x - 12) * scale),
          Math.round((p.y - r.y - 12) * scale),
          Math.round(24 * scale),
          Math.round(24 * scale),
        ).data;
      let count = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] < 50) count++;
      return count;
    }, point);
  const before = await empty(first);
  await page.touchscreen.tap(first.x, first.y);
  await expect
    .poll(async () => Number(await field.getAttribute("data-displacement")), {
      intervals: [40, 60, 80],
    })
    .toBeGreaterThan(35);
  expect(await empty(first)).toBeGreaterThan(before * 1.5);
  await page.screenshot({ path: info.outputPath("mobile-tiles-tap.png") });
  await expect
    .poll(async () => Number(await field.getAttribute("data-displacement")))
    .toBeLessThan(0.25);
  const client = await context.newCDPSession(page);
  await client.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ ...first, id: 1 }],
  });
  await expect.poll(() => empty(first)).toBeGreaterThan(before * 1.5);
  const secondBefore = await empty(second);
  for (const x of [135, 180, 225, 270])
    await client.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x, y: second.y, id: 1 }],
    });
  await expect.poll(() => empty(second)).toBeGreaterThan(secondBefore * 1.5);
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect
    .poll(async () => Number(await field.getAttribute("data-displacement")))
    .toBeLessThan(0.25);
  const scrollPoint = { x: 180, y: 640 };
  await client.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ ...scrollPoint, id: 1 }],
  });
  for (const y of [600, 540, 480, 400])
    await client.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: 180, y, id: 1 }],
    });
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(50);
  await client.detach();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("share cards use the real website screenshot, stable URLs and complete static metadata", async ({
  page,
  request,
}, info) => {
  for (const path of ["/", "/projects", "/life", "/projects/south"]) {
    const response = await request.get(path);
    expect(response.ok()).toBe(true);
    const html = await response.text();
    expect(html).toContain('property="og:type" content="website"');
    expect(html).toContain('property="og:site_name" content="Catherine Notado"');
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    expect(new URL(canonical!).href).toBe(new URL(path, "https://cathportfolio.vercel.app").href);
    expect(html).toContain('name="twitter:card" content="summary_large_image"');
    expect(html).toContain("https://cathportfolio.vercel.app/og/cath-portfolio-v3.png");
    expect(html).toContain('property="og:image:width" content="1200"');
    expect(html).toContain('property="og:image:height" content="630"');
    expect(html).not.toContain("127.0.0.1:4180/og/");
    expect(html).not.toContain('name="robots" content="noindex');
  }
  const image = await request.get("/og/cath-portfolio-v3.png");
  expect(image.ok()).toBe(true);
  expect(image.headers()["content-type"]).toContain("image/png");
  const bytes = await image.body();
  expect(bytes.readUInt32BE(16)).toBe(1200);
  expect(bytes.readUInt32BE(20)).toBe(630);
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain("Sitemap: https://cathportfolio.vercel.app/sitemap.xml");
  const sitemap = await request.get("/sitemap.xml");
  expect((await sitemap.text()).match(/<url>/g)).toHaveLength(18);
  await page.goto("/");
  const schema = await page.locator('script[type="application/ld+json"]').textContent();
  const person = JSON.parse(schema!)["@graph"].find(
    (node: { "@type": string }) => node["@type"] === "Person",
  );
  expect(person.name).toBe("Catherine Notado");
  expect(person.alternateName).toBe("Cath Notado");
  expect(schema).not.toContain("telephone");
});
