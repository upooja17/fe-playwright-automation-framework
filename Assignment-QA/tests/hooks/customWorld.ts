import { setWorldConstructor, World, IWorldOptions } from '@cucumber/cucumber';
import { Browser, BrowserContext, Page as PlaywrightPage } from '@playwright/test';

export class CustomWorld extends World {
  browser?: Browser;
  context?: BrowserContext;
  page?: PlaywrightPage;
  secondContext?: BrowserContext;
  secondPage?: PlaywrightPage;
  downloadPath?: string;
  downloadFilename?: string;
  crossBrowserResults?: Record<string, boolean>;
  concurrentDeviceState?: {
    deviceId: string;
    deviceName: string;
    status: string;
    timestamp: string;
  } | null;

  constructor(options: IWorldOptions) {
    super(options);
  }
}

setWorldConstructor(CustomWorld);