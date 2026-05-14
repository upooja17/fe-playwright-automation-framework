import { Page as PlaywrightPage } from '@playwright/test';
import { LoginPage } from './LoginPage';
import { DashboardPage } from './Dashboard';

export class Page {
  readonly loginPage: LoginPage;
  readonly dashboardPage: DashboardPage;

  constructor(page: PlaywrightPage) {
    this.loginPage = new LoginPage(page);
    this.dashboardPage = new DashboardPage(page);
  }
}
