import { test, expect } from "@playwright/test";
import { siteTitle, siteUrl } from "../src/lib/seo";
import { deskProjects, deskWriting } from "../src/data/desk-content";

test("full-name identity and profile facts remain visible without JavaScript", async ({
  browser,
  baseURL,
}, info) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport:
      info.project.name === "mobile" ? { width: 360, height: 800 } : { width: 1280, height: 900 },
  });
  try {
    const page = await context.newPage();
    await page.goto(baseURL! + "/");
    await expect(page).toHaveTitle(siteTitle);
    const identity = page.getByText("Catherine Notado · Quezon City, Philippines", { exact: true });
    await expect(identity).toBeVisible();
    expect((await identity.boundingBox())!.y).toBeLessThan(page.viewportSize()!.height);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator(".hero-intro-copy")).toContainText(
      "Hi, I’m Cath. I connect the dots",
    );
    await expect(page.locator(".hero-disciplines")).toContainText("Data Analytics");
    await page.screenshot({ path: info.outputPath("identity-nojs.png") });
    await page.getByText("Education", { exact: true }).click();
    await expect(
      page.getByText("BS Information Technology · 2023–Present", { exact: true }),
    ).toBeVisible();
    const schema = JSON.parse(
      (await page.locator('script[type="application/ld+json"]').textContent())!,
    );
    const nodes = schema["@graph"] as Record<string, any>[];
    const person = nodes.find((node) => node["@type"] === "Person")!;
    const profile = nodes.find((node) => node["@type"] === "ProfilePage")!;
    const website = nodes.find((node) => node["@type"] === "WebSite")!;
    expect(person.name).toBe("Catherine Notado");
    expect(person.alternateName).toBe("Cath Notado");
    expect(profile.mainEntity["@id"]).toBe(person["@id"]);
    expect(profile.isPartOf["@id"]).toBe(website["@id"]);
    expect(website.publisher["@id"]).toBe(person["@id"]);
    expect(person.image).toBe(siteUrl + "/desk/photos/catherine-notado-aws-closing-remarks.jpg");
    await page.getByText("Community, leadership & volunteering", { exact: true }).click();
    const preferredPhoto = page.locator(".person-photo img");
    await preferredPhoto.scrollIntoViewIfNeeded();
    await expect(preferredPhoto).toBeVisible();
    await expect
      .poll(() =>
        preferredPhoto.evaluate(
          (image: HTMLImageElement) => image.complete && image.naturalWidth === 1080,
        ),
      )
      .toBe(true);
    expect(new URL((await preferredPhoto.getAttribute("src"))!, siteUrl).href).toBe(person.image);
    await expect(page.locator(".person-photo a")).toHaveAttribute("href", /883611668165649/);
    expect(person.affiliation.name).toBe("Rizal Technological University");
    expect(person.address).toEqual({
      "@type": "PostalAddress",
      addressLocality: "Quezon City",
      addressCountry: "PH",
    });
    expect(person.knowsAbout).toEqual([
      "Business Technology",
      "Data Analytics",
      "AI & Automation",
      "Software Development",
    ]);
    expect(person.sameAs).toEqual([
      "https://github.com/athycc",
      "https://www.linkedin.com/in/catherine-notado-679a29246/",
    ]);
    expect(person).not.toHaveProperty("alumniOf");
    expect(person).not.toHaveProperty("telephone");
    const article = nodes.find((node) => node["@type"] === "Article")!;
    expect(profile.mentions).toEqual([{ "@id": article["@id"] }]);
    expect(article.author["@id"]).toBe(person["@id"]);
    expect(article.url).toBe(deskWriting[0].url);
    const writingLink = page.locator(".desk-writing > a");
    await expect(writingLink).toHaveCount(1);
    await expect(writingLink).toHaveAttribute("href", article.url);
    await expect(writingLink).toContainText(article.headline);
    await page.getByText("Certifications & credentials", { exact: true }).click();
    expect(person.hasCredential).toHaveLength(3);
    for (const credential of person.hasCredential) {
      await expect(page.locator(".credential-list h3").getByText(credential.name, { exact: true }))
        .toBeVisible();
      expect(credential.name).not.toMatch(/training|courses|Lecture/i);
    }
  } finally {
    await context.close();
  }
});

test("canonical sitemap pages remain indexable with complete production metadata", async ({
  page,
  request,
}, info) => {
  test.skip(info.project.name !== "desktop", "One static-export inventory");
  await page.goto("about:blank");
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  const urls = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => match[1],
  );
  expect(urls).toHaveLength(18);
  expect(new Set(urls).size).toBe(18);
  for (const url of urls) {
    expect(new URL(url).origin).toBe(siteUrl);
    expect(new URL(url).hash).toBe("");
    const response = await request.get(new URL(url).pathname);
    expect(response.status(), url).toBe(200);
    expect(response.headers()["x-robots-tag"] || "").not.toMatch(
      /noindex|nofollow|nosnippet|max-snippet\s*:\s*0/i,
    );
    const html = await response.text();
    expect(html, url).not.toContain("https://github.com/athycc/internhub-frontend");
    if (url.endsWith("/internhub")) expect(html).toContain("https://internhub-portal.vercel.app/");
    const metadata = await page.evaluate((html) => {
      const doc = new DOMParser().parseFromString(html, "text/html");
      const meta = (name: string) =>
        doc.querySelector<HTMLMetaElement>(`meta[name="${name}"],meta[property="${name}"]`)
          ?.content;
      return {
        title: doc.title,
        h1: doc.querySelectorAll("h1").length,
        description: meta("description"),
        robots: meta("robots"),
        canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute("href"),
        ogUrl: meta("og:url"),
        ogImage: meta("og:image"),
        twitterImage: meta("twitter:image"),
        visibleRole: doc.querySelector(".case-role")?.textContent,
        structured: [...doc.querySelectorAll('script[type="application/ld+json"]')].map(
          (script) => JSON.parse(script.textContent!),
        ),
      };
    }, html);
    expect(metadata.h1, url).toBe(1);
    expect(metadata.title, url).toContain("Catherine");
    expect(metadata.description, url).toBeTruthy();
    expect(metadata.robots, url).toBe("index, follow");
    expect(new URL(metadata.canonical!).href, url).toBe(new URL(url).href);
    expect(new URL(metadata.ogUrl!).href, url).toBe(new URL(url).href);
    expect(metadata.ogImage, url).toBe(siteUrl + "/og/cath-portfolio-v3.png");
    expect(metadata.twitterImage, url).toBe(metadata.ogImage);
    if (new URL(url).pathname === "/projects") {
      const collection = metadata.structured.find((data) => data["@type"] === "CollectionPage");
      expect(collection.mainEntity.numberOfItems).toBe(14);
      expect(collection.mainEntity.itemListElement.map((entry: any) => entry.item.url)).toEqual(
        deskProjects.map((project) => siteUrl + "/projects/" + project.id),
      );
    }
    const project = deskProjects.find((entry) => url === siteUrl + "/projects/" + entry.id);
    if (project) {
      const work = metadata.structured.find((data) => data["@type"] === "CreativeWork");
      expect(work.name).toBe(project.title);
      expect(work.creditText).toBe("My role: " + project.role);
      expect(work.contributor.name).toBe("Catherine Notado");
      expect(work).not.toHaveProperty("author");
      expect(work.keywords).toEqual(project.tech);
      // The external website and the exact role also remain in the readable page.
      expect(metadata.visibleRole).toContain(project.role);
      if (project.url) {
        expect(work.mainEntityOfPage.relatedLink).toBe(project.url);
        expect(html).toContain('href="' + project.url + '"');
      }
    }
  }
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain("User-Agent: *\nAllow: /");
  expect(await robots.text()).toContain("Sitemap: " + siteUrl + "/sitemap.xml");
  const excluded = await request.get("/prototype/scroll-companion");
  expect(await excluded.text()).toContain('name="robots" content="noindex, nofollow"');
  const image = await request.get("/og/cath-portfolio-v3.png");
  expect(image.ok()).toBe(true);
  expect(image.headers()["content-type"]).toContain("image/png");
  const bytes = await image.body();
  expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1200, 630]);
});

test("fallback technology labels meet normal-text contrast", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "Keyboard is desktop only");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/projects");
  await page.getByRole("button", { name: "Use text controls", exact: true }).click();
  await expect(page.locator(".keyboard-3d")).toHaveAttribute("data-renderer", "fallback");
  const keys = await page.locator(".key-hit").evaluateAll((buttons) =>
    buttons.map((button) => {
      const label = button.querySelector(".key-short")!;
      return {
        name: button.getAttribute("aria-label"),
        ink: getComputedStyle(label).color,
        cap: getComputedStyle(button).backgroundColor,
      };
    }),
  );
  expect(keys).toHaveLength(36);
  const luminance = (rgb: string) => {
    const [r, g, b] = rgb
      .match(/[\d.]+/g)!
      .slice(0, 3)
      .map(Number)
      .map((n) => {
        const channel = n / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      });
    return r * 0.2126 + g * 0.7152 + b * 0.0722;
  };
  for (const key of keys) {
    const a = luminance(key.ink),
      b = luminance(key.cap);
    expect((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), key.name!).toBeGreaterThanOrEqual(
      4.5,
    );
  }
});
