/**
 * Tests E2E de Seguridad - Autenticación
 *
 * Valida las protecciones de seguridad implementadas según PLAN_PRODUCCION.md:
 * - Rate Limiting (bloqueo después de 5 intentos)
 * - Validación de credenciales
 * - Manejo de cookies HttpOnly
 * - Logout y limpieza de sesión
 *
 * Siguiendo skill de Playwright:
 * - Usa Page Object Pattern (helpers existentes)
 * - Selectores prioritarios (getByRole, getByLabel)
 * - Tags para categorización
 */

import { test, expect } from "@playwright/test";
import { SELECTORS } from "../helpers/selectors";
import { TEST_USERS, login, logout, isAuthenticated } from "../helpers/auth";

test.describe("Authentication Security", () => {
  test.setTimeout(120000); // Timeout de 2 minutos para cada test

  test.beforeEach(async ({ page }) => {
    await page.goto("/login", { waitUntil: "domcontentloaded", timeout: 120000 });
  });

  test(
    "should login with valid credentials and set HttpOnly cookie",
    { tag: ["@critical", "@e2e", "@auth", "@AUTH-E2E-001"] },
    async ({ page }) => {
      // Usar helper de login existente
      await login(page, TEST_USERS.user);

      // Verificar que redirigió al dashboard
      await expect(page).toHaveURL(/\/dashboard/);

      // Verificar que hay cookie de sesión HttpOnly
      const cookies = await page.context().cookies();
      const accessToken = cookies.find((c) => c.name === "accessToken");
      
      expect(accessToken).toBeDefined();
      expect(accessToken?.httpOnly).toBe(true);
      
      // En producción, la cookie debe ser secure
      if (process.env.NODE_ENV === "production") {
        expect(accessToken?.secure).toBe(true);
      }
    }
  );

  test(
    "should show error for invalid credentials",
    { tag: ["@critical", "@e2e", "@auth", "@AUTH-E2E-002"] },
    async ({ page }) => {
      await page.fill(SELECTORS.auth.emailInput, "invalid@test.com");
      await page.fill(SELECTORS.auth.passwordInput, "wrongPassword");
      await page.click(SELECTORS.auth.submitButton);

      // Esperar respuesta del API
      await page.waitForResponse(
        (response) => response.url().includes("/api/auth/login"),
        { timeout: 30000 }
      );

      // Debe mostrar error genérico (no revelar si email existe)
      await expect(page.locator(SELECTORS.auth.errorMessage)).toBeVisible({
        timeout: 15000,
      });

      // NO debe redirigir
      await expect(page).toHaveURL(/\/login/);
    }
  );

  test(
    "should block after 5 failed attempts (rate limiting)",
    { tag: ["@critical", "@e2e", "@auth", "@security", "@AUTH-E2E-003"] },
    async ({ page }) => {
      // Intentar 6 veces (5 permitidas + 1 bloqueada)
      for (let i = 0; i < 6; i++) {
        await page.fill(SELECTORS.auth.emailInput, TEST_USERS.user.email);
        await page.fill(SELECTORS.auth.passwordInput, "wrongPassword");

        const responsePromise = page.waitForResponse(
          (response) => response.url().includes("/api/auth/login"),
          { timeout: 30000 }
        );

        await page.click(SELECTORS.auth.submitButton);
        const response = await responsePromise;

        // Los primeros 5 deben ser 401 (unauthorized)
        // El 6to debe ser 429 (rate limited)
        if (i < 5) {
          expect(response.status()).toBe(401);
        } else {
          expect(response.status()).toBe(429);
          
          // Debe mostrar mensaje de rate limit
          await expect(page.locator(SELECTORS.auth.errorMessage)).toContainText(
            /demasiados intentos/i,
            { timeout: 5000 }
          );
        }

        // Pequeña pausa entre intentos
        await page.waitForTimeout(500);
      }
    }
  );

  test(
    "should logout and clear session",
    { tag: ["@critical", "@e2e", "@auth", "@AUTH-E2E-004"] },
    async ({ page }) => {
      // Login primero
      await login(page, TEST_USERS.user);
      await expect(page).toHaveURL(/\/dashboard/);

      // Verificar que está autenticado
      expect(await isAuthenticated(page)).toBe(true);

      // Logout usando helper
      await logout(page);

      // Debe redirigir a login o landing
      await expect(page).toHaveURL(/\/(login|$)/);

      // Verificar que cookie fue eliminada
      const cookies = await page.context().cookies();
      const accessToken = cookies.find((c) => c.name === "accessToken");
      expect(accessToken).toBeUndefined();

      // Intentar acceder a dashboard debe redirigir
      await page.goto("/dashboard");
      await expect(page).toHaveURL(/\/login/);
    }
  );

  test(
    "should reject access to protected routes without authentication",
    { tag: ["@critical", "@e2e", "@auth", "@security", "@AUTH-E2E-005"] },
    async ({ page }) => {
      // Intentar acceder directamente a dashboard sin login
      await page.goto("/dashboard");

      // Debe redirigir a login
      await expect(page).toHaveURL(/\/login/);
    }
  );

  test(
    "should validate email format",
    { tag: ["@medium", "@e2e", "@auth", "@validation", "@AUTH-E2E-006"] },
    async ({ page }) => {
      await page.fill(SELECTORS.auth.emailInput, "invalid-email");
      await page.fill(SELECTORS.auth.passwordInput, "password123");
      await page.click(SELECTORS.auth.submitButton);

      // Debe mostrar error de validación (puede ser del formulario o del API)
      await page.waitForTimeout(1000);
      
      // Verificar que no navegó (validación falló)
      await expect(page).toHaveURL(/\/login/);
    }
  );

  test(
    "should validate password is required",
    { tag: ["@medium", "@e2e", "@auth", "@validation", "@AUTH-E2E-007"] },
    async ({ page }) => {
      await page.fill(SELECTORS.auth.emailInput, TEST_USERS.user.email);
      // No llenar password
      await page.click(SELECTORS.auth.submitButton);

      // Debe mostrar error de validación
      await page.waitForTimeout(1000);
      
      // Verificar que no navegó
      await expect(page).toHaveURL(/\/login/);
    }
  );
});
