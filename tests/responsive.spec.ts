import { test, expect } from "@playwright/test";
import { openPortfolio } from "./open-portfolio";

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
