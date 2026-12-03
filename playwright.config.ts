import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir:'./tests',
  testMatch:'**/*.spec.ts',
  use:{baseURL:'http://127.0.0.1:4180', screenshot:'only-on-failure', trace:'retain-on-failure'},
  reporter:'list',
  webServer:{command:'npm run preview',url:'http://127.0.0.1:4180',reuseExistingServer:true},
  projects:[
    {name:'desktop',use:{browserName:'chromium',viewport:{width:1280,height:900}}},
    {name:'mobile',use:{browserName:'chromium',viewport:{width:360,height:800},isMobile:true,hasTouch:true,userAgent:devices['Galaxy A55'].userAgent}},
  ],
});
