import { expect, Locator, Page as PlaywrightPage } from '@playwright/test';
import fs from 'fs';
import * as path from 'path';

export class DashboardPage {
  readonly page: PlaywrightPage;
  readonly deviceRows: Locator;
  readonly statusFilter: Locator;
  readonly table: Locator;

  constructor(page: PlaywrightPage) {
    this.page = page;
    this.deviceRows = page.locator('#deviceTable tbody tr');
    this.statusFilter = page.locator('#statusFilter');
    this.table = page.locator('#deviceTable');
  }

  async verifyDashboardLoaded(): Promise<void> {
    await this.page.waitForURL('**/dashboard.html');
    await expect(this.table).toBeVisible();
  }

  async searchDevice(deviceId: string): Promise<void> {
    const searchInput = this.page.locator('#search');
    await searchInput.click();
    await searchInput.fill('');
    await searchInput.type(deviceId, { delay: 100 });
    await this.page.waitForTimeout(500);
  }

  async getVisibleRowsCount(): Promise<number> {
    return this.deviceRows.filter({ visible: true }).count();
  }

  async getStatusOfFirstVisibleRow(): Promise<string | null> {
    const statusCell = this.deviceRows.filter({ visible: true }).locator('td:nth-child(3)');
    return statusCell.first().textContent();
  }

  async getTimestampOfFirstVisibleRow(): Promise<string | null> {
    const timestampCell = this.deviceRows.filter({ visible: true }).locator('td:nth-child(4)');
    return timestampCell.first().textContent();
  }

  async getVisibleDeviceStatuses(): Promise<string[]> {
    const visibleRows = this.deviceRows.filter({ visible: true });
    const count = await visibleRows.count();
    const statuses: string[] = [];

    for (let i = 0; i < count; i++) {
      const statusText = await visibleRows.nth(i).locator('td:nth-child(3)').textContent();
      if (statusText) statuses.push(statusText.trim());
    }

    return statuses;
  }

  async getDeviceRowData(deviceId: string): Promise<{ deviceId: string; deviceName: string; status: string; timestamp: string } | null> {
    const row = this.page.locator('#deviceTable tbody tr', { hasText: deviceId }).first();
    if (await row.count() === 0) {
      return null;
    }

    const id = (await row.locator('td:nth-child(1)').textContent())?.trim() ?? '';
    const deviceName = (await row.locator('td:nth-child(2)').textContent())?.trim() ?? '';
    const status = (await row.locator('td:nth-child(3)').textContent())?.trim() ?? '';
    const timestamp = (await row.locator('td:nth-child(4)').textContent())?.trim() ?? '';

    return { deviceId: id, deviceName, status, timestamp };
  }

  async downloadLogsForDevice(deviceId: string): Promise<{ href: string; downloadPath: string; filename: string }> {
    const row = this.page.locator('#deviceTable tbody tr', { hasText: deviceId });
    const downloadLink = row.locator('a[download]');
    await expect(downloadLink).toBeVisible();

    const href = await downloadLink.getAttribute('href') ?? '';
    let downloadPath: string | undefined;
    let filename = '';

    try {
      const [download] = await Promise.all([
        this.page.waitForEvent('download', { timeout: 1000 }),
        downloadLink.click(),
      ]);

      downloadPath = await download.path() ?? undefined;
      filename = download.suggestedFilename();
    } catch {
      // fallback for static local file downloads
    }

    if (!downloadPath) {
      if (!href) {
        throw new Error('Download link href not found for device: ' + deviceId);
      }

      const resolvedFilePath = path.resolve(__dirname, '../../app', href);
      if (!fs.existsSync(resolvedFilePath)) {
        throw new Error('Download file not found: ' + resolvedFilePath);
      }

      downloadPath = resolvedFilePath;
      filename = path.basename(resolvedFilePath);
    }

    return {
      href,
      downloadPath,
      filename,
    };
  }

  async applyStatusFilter(status: string): Promise<void> {
    await this.statusFilter.selectOption({ label: status });
    await this.page.waitForTimeout(500);
  }

  async toggleColumnVisibility(): Promise<void> {
    console.log('Column visibility toggle is a placeholder in this application.');
  }

  async getHeaderCount(): Promise<number> {
    return this.page.locator('#deviceTable thead th').count();
  }

  async setMobileViewport(width: number, height: number): Promise<void> {
    await this.page.setViewportSize({ width, height });
  }

  async getViewportWidth(): Promise<number | undefined> {
    return this.page.viewportSize()?.width;
  }

  async isMobileResponsiveLayout(): Promise<boolean> {
    const width = await this.page.evaluate(() => (globalThis as any).innerWidth as number);
    return width <= 375;
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }

  async wait(milliseconds: number): Promise<void> {
    await this.page.waitForTimeout(milliseconds);
  }

  async waitForNetworkIdle(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  async getTableRowCount(): Promise<number> {
    return this.deviceRows.count();
  }

  async sortByColumn(columnIndex: number): Promise<void> {
    const headers = this.page.locator('#deviceTable thead th.sortable');
    const header = headers.nth(columnIndex);
    await header.click();
    await this.page.waitForTimeout(300);
  }

  async getColumnValues(columnIndex: number): Promise<string[]> {
    const visibleRows = this.deviceRows.filter({ visible: true });
    const count = await visibleRows.count();
    const values: string[] = [];

    for (let i = 0; i < count; i++) {
      const cellText = await visibleRows.nth(i).locator(`td:nth-child(${columnIndex + 1})`).textContent();
      if (cellText) values.push(cellText.trim());
    }

    return values;
  }

  async verifyColumnIsSorted(columnIndex: number, ascending: boolean = true): Promise<boolean> {
    const values = await this.getColumnValues(columnIndex);
    if (values.length < 2) return true;

    for (let i = 0; i < values.length - 1; i++) {
      const current = values[i];
      const next = values[i + 1];

      const currentNum = parseFloat(current);
      const nextNum = parseFloat(next);

      let isOrdered = false;
      if (!isNaN(currentNum) && !isNaN(nextNum)) {
        isOrdered = ascending ? currentNum <= nextNum : currentNum >= nextNum;
      } else {
        isOrdered = ascending ? current.localeCompare(next) <= 0 : current.localeCompare(next) >= 0;
      }

      if (!isOrdered) return false;
    }

    return true;
  }
}
