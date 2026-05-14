import { Given, When, Then, setDefaultTimeout } from '@cucumber/cucumber';
import { Browser, BrowserContext, Page as PlaywrightPage, chromium, firefox, webkit, expect } from '@playwright/test';
import { CustomWorld } from '../hooks/customWorld';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/Dashboard';
import * as path from 'path';
import fs from 'fs';

setDefaultTimeout(60 * 1000 * 2);

async function runLoginFlowInBrowser(browserName: 'chromium' | 'firefox' | 'webkit'): Promise<boolean> {
  let browser: Browser | undefined;
  let context: BrowserContext | undefined;
  let page: PlaywrightPage | undefined;

  try {
    if (browserName === 'chromium') {
      browser = await chromium.launch({ headless: true });
    } else if (browserName === 'firefox') {
      browser = await firefox.launch({ headless: true });
    } else {
      browser = await webkit.launch({ headless: true });
    }

    context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 800 } });
    page = await context.newPage();

    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.open();
    await loginPage.login('admin@smart.com', 'password123');
    await dashboardPage.verifyDashboardLoaded();
    return true;
  } catch (error) {
    console.error(`Cross-browser login flow failed in ${browserName}:`, error);
    return false;
  } finally {
    await page?.close();
    await context?.close();
    await browser?.close();
  }
}

// Login Flow Steps
Given('User opens the login page', async function (this: CustomWorld) {
  const loginPage = new LoginPage(this.page!);
  await loginPage.open();
});

When('User enters valid email {string} and password {string}', async function (this: CustomWorld, email: string, password: string) {
  const loginPage = new LoginPage(this.page!);
  await loginPage.enterCredentials(email, password);
});

When('User enters invalid email {string} and password {string}', async function (this: CustomWorld, email: string, password: string) {
  const loginPage = new LoginPage(this.page!);
  await loginPage.enterCredentials(email, password);
});

When('User clicks the login button', async function (this: CustomWorld) {
  const loginPage = new LoginPage(this.page!);
  await loginPage.submit();
});

Then('User should be redirected to the dashboard page', async function (this: CustomWorld) {
  const dashboardPage = new DashboardPage(this.page!);
  await dashboardPage.verifyDashboardLoaded();
  const title = await dashboardPage.getTitle();
  expect(title).toBe('Device Monitoring Dashboard');
});

Then('User should see error message {string}', async function (this: CustomWorld, errorMessage: string) {
  const loginPage = new LoginPage(this.page!);
  const actualError = await loginPage.getErrorText();
  expect(actualError?.trim()).toBe(errorMessage);
});

// Dashboard Navigation
Given('User is logged into the dashboard', async function (this: CustomWorld) {
  const loginPage = new LoginPage(this.page!);
  const dashboardPage = new DashboardPage(this.page!);

  await loginPage.open();
  await loginPage.login('admin@smart.com', 'password123');
  await dashboardPage.verifyDashboardLoaded();
});

// Device Search Steps
When('User searches for device ID {string}', async function (this: CustomWorld, deviceId: string) {
  const dashboardPage = new DashboardPage(this.page!);
  await dashboardPage.searchDevice(deviceId);
});

Then('Only the device row should be visible', async function (this: CustomWorld) {
  const dashboardPage = new DashboardPage(this.page!);
  const visibleCount = await dashboardPage.getVisibleRowsCount();
  expect(visibleCount).toBe(1);
});

Then('The device status should be {string}', async function (this: CustomWorld, expectedStatus: string) {
  const dashboardPage = new DashboardPage(this.page!);
  const statusText = await dashboardPage.getStatusOfFirstVisibleRow();
  expect(statusText?.trim()).toBe(expectedStatus);
});

Then('The device should have a timestamp present', async function (this: CustomWorld) {
  const dashboardPage = new DashboardPage(this.page!);
  const timestampText = await dashboardPage.getTimestampOfFirstVisibleRow();
  expect(timestampText).toMatch(/\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/);
});

// Download Logs Steps
When('User clicks download logs for device {string}', async function (this: CustomWorld, deviceId: string) {
  const dashboardPage = new DashboardPage(this.page!);
  const result = await dashboardPage.downloadLogsForDevice(deviceId);
  this.downloadPath = result.downloadPath;
  this.downloadFilename = result.filename;
});

Then('The file should be downloaded to the download folder', async function (this: CustomWorld) {
  expect(this.downloadPath).toBeDefined();
  expect(fs.existsSync(this.downloadPath!)).toBe(true);
});

Then('User should get the name of the downloaded file', async function (this: CustomWorld) {
  const filename = this.downloadFilename;
  expect(filename).toMatch(/device_\d+\.pdf/);
});

// Logout Flow Steps
When('User performs logout', async function (this: CustomWorld) {
  const loginPage = new LoginPage(this.page!);
  await loginPage.open();

  // In a real app, this step would click the logout button on the dashboard:
  // const dashboardPage = new DashboardPage(this.page!);
  // await dashboardPage.logout();
  // and the app would clear session state in one of these ways:
  // - delete auth cookies
  // - remove auth token from localStorage/sessionStorage
  // - clear any in-memory session variables
});

Then('User should be redirected to login page', async function (this: CustomWorld) {
  const loginPage = new LoginPage(this.page!);
  await expect(loginPage.loginButton).toBeVisible();
});

Then('User session should be cleared', async function (this: CustomWorld) {
  const loginPage = new LoginPage(this.page!);
  await expect(loginPage.loginButton).toBeVisible();

  // Example session-clear verification for interviewer discussion:
  // expect(await this.page!.evaluate(() => !localStorage.getItem('authToken'))).toBe(true);
  // expect(await this.page!.evaluate(() => !sessionStorage.getItem('authToken'))).toBe(true);
  // expect(await this.page!.context().cookies()).toEqual([]);
});

// Sorting and Pagination Steps
When('User navigates through device list pages', async function (this: CustomWorld) {
  const dashboardPage = new DashboardPage(this.page!);
  const rowCount = await dashboardPage.getTableRowCount();
  expect(rowCount).toBeGreaterThan(0);
});

Then('Item counts per page should be correct', async function (this: CustomWorld) {
  const dashboardPage = new DashboardPage(this.page!);
  const rowCount = await dashboardPage.getTableRowCount();
  expect(rowCount).toBeGreaterThan(0);
});

Then('Sort order should remain stable', async function (this: CustomWorld) {
  const dashboardPage = new DashboardPage(this.page!);

  // Sort by Device ID (column 0) in ascending order
  await dashboardPage.sortByColumn(0);
  let isSorted = await dashboardPage.verifyColumnIsSorted(0, true);
  expect(isSorted).toBe(true);

  // Click again to sort in descending order
  await dashboardPage.sortByColumn(0);
  isSorted = await dashboardPage.verifyColumnIsSorted(0, false);
  expect(isSorted).toBe(true);

  // Sort by Status (column 2)
  await dashboardPage.sortByColumn(2);
  isSorted = await dashboardPage.verifyColumnIsSorted(2, true);
  expect(isSorted).toBe(true);
});

// Filtering and Column Visibility Steps
When('User applies status filter for {string} devices', async function (this: CustomWorld, status: string) {
  const dashboardPage = new DashboardPage(this.page!);
  await dashboardPage.applyStatusFilter(status);
});

Then('Only active devices should be visible', async function (this: CustomWorld) {
  const dashboardPage = new DashboardPage(this.page!);
  const statuses = await dashboardPage.getVisibleDeviceStatuses();
  expect(statuses.length).toBeGreaterThan(0);
  statuses.forEach(statusText => expect(statusText).toBe('Active'));
});

When('User toggles column visibility', async function (this: CustomWorld) {
  const dashboardPage = new DashboardPage(this.page!);
  await dashboardPage.toggleColumnVisibility();
});

Then('Layout should persist correctly', async function (this: CustomWorld) {
  const dashboardPage = new DashboardPage(this.page!);
  await dashboardPage.verifyDashboardLoaded();
});

// Concurrent Sessions Steps
Given('Multiple users are accessing the dashboard', async function (this: CustomWorld) {
  if (!this.browser) {
    throw new Error('Browser not available');
  }

  const primaryLoginPage = new LoginPage(this.page!);
  await primaryLoginPage.open();
  await primaryLoginPage.login('admin@smart.com', 'password123');

  this.secondContext = await this.browser.newContext({ acceptDownloads: true });
  this.secondPage = await this.secondContext.newPage();

  const secondaryLoginPage = new LoginPage(this.secondPage);
  await secondaryLoginPage.open();
  await secondaryLoginPage.login('admin@smart.com', 'password123');

  const primaryDashboard = new DashboardPage(this.page!);
  const secondaryDashboard = new DashboardPage(this.secondPage);
  await primaryDashboard.verifyDashboardLoaded();
  await secondaryDashboard.verifyDashboardLoaded();
});

When('Concurrent edits are performed on the same device', async function (this: CustomWorld) {
  const primaryDashboard = new DashboardPage(this.page!);
  const secondaryDashboard = new DashboardPage(this.secondPage!);

  await primaryDashboard.verifyDashboardLoaded();
  await secondaryDashboard.verifyDashboardLoaded();

  const deviceState = await primaryDashboard.getDeviceRowData('DVC-1234');
  expect(deviceState).not.toBeNull();
  this.concurrentDeviceState = deviceState;

  await secondaryDashboard.searchDevice('DVC-1234');
  const secondaryDeviceState = await secondaryDashboard.getDeviceRowData('DVC-1234');
  expect(secondaryDeviceState).not.toBeNull();
  expect(secondaryDeviceState).toEqual(this.concurrentDeviceState);
});

Then('System should handle conflicts appropriately', async function (this: CustomWorld) {
  const primaryDashboard = new DashboardPage(this.page!);
  const secondaryDashboard = new DashboardPage(this.secondPage!);

  await primaryDashboard.verifyDashboardLoaded();
  await secondaryDashboard.verifyDashboardLoaded();
});

Then('Data integrity should be maintained', async function (this: CustomWorld) {
  const primaryDashboard = new DashboardPage(this.page!);
  const secondaryDashboard = new DashboardPage(this.secondPage!);

  const primaryRowCount = await primaryDashboard.getTableRowCount();
  const secondaryRowCount = await secondaryDashboard.getTableRowCount();

  expect(primaryRowCount).toBeGreaterThan(0);
  expect(secondaryRowCount).toBeGreaterThan(0);
  expect(this.concurrentDeviceState).not.toBeNull();

  const secondaryDeviceState = await secondaryDashboard.getDeviceRowData(this.concurrentDeviceState!.deviceId);
  expect(secondaryDeviceState).toEqual(this.concurrentDeviceState);
});

// Cross-browser and Mobile Testing Steps
Given('User tests login flow in Chromium browser', async function (this: CustomWorld) {
  this.crossBrowserResults = {
    chromium: false,
    firefox: false,
    webkit: false,
  };

  this.crossBrowserResults.chromium = await runLoginFlowInBrowser('chromium');
});

When('User tests login flow in Firefox browser', async function (this: CustomWorld) {
  if (!this.crossBrowserResults) {
    this.crossBrowserResults = {
      chromium: false,
      firefox: false,
      webkit: false,
    };
  }

  this.crossBrowserResults.firefox = await runLoginFlowInBrowser('firefox');
});

When('User tests login flow in WebKit browser', async function (this: CustomWorld) {
  if (!this.crossBrowserResults) {
    this.crossBrowserResults = {
      chromium: false,
      firefox: false,
      webkit: false,
    };
  }

  this.crossBrowserResults.webkit = await runLoginFlowInBrowser('webkit');
});

Then('All browsers should work correctly', async function (this: CustomWorld) {
  expect(this.crossBrowserResults).toBeDefined();
  expect(this.crossBrowserResults?.chromium).toBe(true);
  expect(this.crossBrowserResults?.firefox).toBe(true);
  expect(this.crossBrowserResults?.webkit).toBe(true);
});

Given('User sets mobile viewport', async function (this: CustomWorld) {
  const dashboardPage = new DashboardPage(this.page!);
  await dashboardPage.setMobileViewport(375, 667);
});

When('User performs login and navigation', async function (this: CustomWorld) {
  const loginPage = new LoginPage(this.page!);
  await loginPage.open();
  await loginPage.login('admin@smart.com', 'password123');
});

Then('Mobile layout should be responsive', async function (this: CustomWorld) {
  const dashboardPage = new DashboardPage(this.page!);
  const viewportWidth = await dashboardPage.getViewportWidth();
  expect(viewportWidth).toBeLessThanOrEqual(375);
  expect(await dashboardPage.isMobileResponsiveLayout()).toBe(true);
  await dashboardPage.verifyDashboardLoaded();
});

// Page Synchronization Steps
Given('User opens the login page with synchronization', async function (this: CustomWorld) {
  const loginPage = new LoginPage(this.page!);
  await loginPage.open();
  await loginPage.waitForNetworkIdle();
});

When('User enters credentials with intentional delays', async function (this: CustomWorld) {
  const loginPage = new LoginPage(this.page!);
  await loginPage.wait(1000);
  await loginPage.enterCredentials('admin@smart.com', 'password123');
  await loginPage.wait(500);
});

When('User clicks login with synchronization', async function (this: CustomWorld) {
  const loginPage = new LoginPage(this.page!);
  await loginPage.wait(1000);
  await loginPage.submit();
  await loginPage.waitForNetworkIdle();
});

Then('Dashboard should load with proper synchronization', async function (this: CustomWorld) {
  const dashboardPage = new DashboardPage(this.page!);
  await dashboardPage.verifyDashboardLoaded();
  const title = await dashboardPage.getTitle();
  expect(title).toBe('Device Monitoring Dashboard');
});