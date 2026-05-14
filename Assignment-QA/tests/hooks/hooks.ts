import { AfterAll, After, BeforeAll, Before, setDefaultTimeout } from '@cucumber/cucumber';
import { chromium, Browser } from '@playwright/test';
import { CustomWorld } from './customWorld';
import { startServer, stopServer } from '../helper/server';
import path from 'path';

setDefaultTimeout(60 * 1000 * 2);

let browser: Browser;

BeforeAll(async function () {
  console.log('Launch Browser using Playwright and Chromium browser, performed once, before the start of all test scenarios.');
  const appPath = path.resolve(__dirname, '../../app');
  await startServer(appPath, 0);
  browser = await chromium.launch({ headless: false });
});

AfterAll(async function () {
  console.log('Browser closed after all scenarios');
  await browser.close();
  await stopServer();
});

Before(async function (this: CustomWorld) {
  console.log('Before each scenario: Create new context and page');
  this.context = await browser.newContext({ acceptDownloads: true });
  this.page = await this.context.newPage();
  this.browser = browser;
});

After(async function (this: CustomWorld) {
  console.log('After each scenario: Close page and context');
  await this.secondPage?.close();
  await this.secondContext?.close();
  await this.page?.close();
  await this.context?.close();
});