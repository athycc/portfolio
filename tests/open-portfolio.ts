import { expect, type Page } from "@playwright/test";

export async function openPortfolio(page: Page) {
  await page.goto("/");
  // A coordinate gesture must target the desk, after hydration and its skippable intro.
  await expect(page.locator(".clock-digits")).toHaveText(/\d{2}:\d{2}/);
  await expect(page.locator(".visit-loader")).toHaveCount(0);
}
