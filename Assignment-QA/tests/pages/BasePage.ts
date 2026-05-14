import { Page as PlaywrightPage } from '@playwright/test';

export abstract class BasePage {
  protected readonly page: PlaywrightPage;

  constructor(page: PlaywrightPage) {
    this.page = page;
  }
}
