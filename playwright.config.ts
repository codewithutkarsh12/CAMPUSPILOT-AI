import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'tests/e2e',workers:1,webServer:{command:'npm start -- --hostname 127.0.0.1',url:'http://127.0.0.1:3000',reuseExistingServer:false,timeout:30000},use:{baseURL:'http://127.0.0.1:3000',browserName:'chromium',launchOptions:{args:['--no-sandbox']}}});
