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
    try {
      // Agregar pequeño delay para evitar rate limiting
      await page.waitForTimeout(500);
      await login(page, TEST_USERS.user, 3);
      // Esperar a que la autenticación se complete
      await page.waitForTimeout(1000);
      await use(page);
    } finally {
      // Intentar logout solo si está autenticado
      try {
        await logout(page);
        // Pequeño delay después del logout
        await page.waitForTimeout(500);
      } catch (error) {
        // Ignorar errores de logout
      }
    }
  },

  adminPage: async ({ page }, use) => {
    try {
      // Agregar pequeño delay para evitar rate limiting
      await page.waitForTimeout(500);
      await login(page, TEST_USERS.admin, 3);
      // Esperar a que la autenticación se complete
      await page.waitForTimeout(1000);
      await use(page);
    } finally {
      // Intentar logout solo si está autenticado
      try {
        await logout(page);
        // Pequeño delay después del logout
        await page.waitForTimeout(500);
      } catch (error) {
        // Ignorar errores de logout
      }
    }
  },
});

export { expect } from "@playwright/test";
