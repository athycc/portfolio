import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  testMatch: [
    "desk.spec.ts",
    "responsive.spec.ts",
    "refinements.spec.ts",
    "motion-refinements.spec.ts",
    "gallery-pages.spec.ts",
    "sitewide-motion.spec.ts",
    "work-gallery-depth.spec.ts",
    "pixel-copy.spec.ts",
    "seo.spec.ts",
  ],
  use: {
    baseURL: "http://127.0.0.1:4180",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  reporter: "list",
  // CPU-throttled motion journeys must not compete with other test browsers.
  workers: 1,
  webServer: {
    command: "npm run preview",
    url: "http://127.0.0.1:4180",
    reuseExistingServer: true,
  },
  projects: [
    { name: "desktop", use: { browserName: "chromium", viewport: { width: 1280, height: 900 } } },
    {
      name: "tablet",
      testIgnore: "responsive.spec.ts",
      use: { browserName: "chromium", viewport: { width: 768, height: 1024 } },
    },
    {
      name: "mobile",
      testIgnore: "responsive.spec.ts",
      use: {
        browserName: "chromium",
        viewport: { width: 360, height: 800 },
        isMobile: true,
        hasTouch: true,
        userAgent: devices["Galaxy A55"].userAgent,
      },
    },
  ],
});
