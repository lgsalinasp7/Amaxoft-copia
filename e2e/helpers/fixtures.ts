/* eslint-disable react-hooks/rules-of-hooks */
// Este archivo es para Playwright fixtures, no React hooks
// El parámetro 'use' es parte de la API de Playwright, no un hook de React

import { test as base } from "@playwright/test";
import { Page } from "@playwright/test";
import { login, logout, TEST_USERS, LoginCredentials } from "./auth";

type AuthFixtures = {
  authenticatedPage: Page;
  adminPage: Page;
};

export const test = base.extend<AuthFixtures>({
  authenticatedPage: async ({ page }, use) => {
    await login(page, TEST_USERS.user);
    await use(page);
    await logout(page);
  },

  adminPage: async ({ page }, use) => {
    await login(page, TEST_USERS.admin);
    await use(page);
    await logout(page);
  },
});

export { expect } from "@playwright/test";

