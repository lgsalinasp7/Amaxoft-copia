import { test, expect } from "@playwright/test";
import { SELECTORS } from "../helpers/selectors";
import { TEST_USERS } from "../helpers/auth";

test.describe("Login", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
  });

  test("debe mostrar el formulario de login", async ({ page }) => {
    await expect(page.locator(SELECTORS.auth.emailInput)).toBeVisible();
    await expect(page.locator(SELECTORS.auth.passwordInput)).toBeVisible();
    await expect(page.locator(SELECTORS.auth.submitButton)).toBeVisible();
  });

  test("debe validar campos requeridos", async ({ page }) => {
    await page.click(SELECTORS.auth.submitButton);
    await expect(page.locator(SELECTORS.auth.errorMessage).first()).toBeVisible();
  });

  test("debe mostrar error con credenciales inválidas", async ({ page }) => {
    await page.fill(SELECTORS.auth.emailInput, "invalid@test.com");
    await page.fill(SELECTORS.auth.passwordInput, "wrongpassword");
    await page.click(SELECTORS.auth.submitButton);

    await expect(page.locator(SELECTORS.auth.errorMessage)).toBeVisible({
      timeout: 5000,
    });
  });

  test("debe hacer login exitoso con credenciales válidas", async ({ page }) => {
    await page.fill(SELECTORS.auth.emailInput, TEST_USERS.user.email);
    await page.fill(SELECTORS.auth.passwordInput, TEST_USERS.user.password);
    await page.click(SELECTORS.auth.submitButton);

    await page.waitForURL((url) => !url.pathname.includes("/login"), {
      timeout: 10000,
    });

    await expect(page).not.toHaveURL(/\/login/);
  });

  test("debe redirigir a dashboard después de login exitoso", async ({ page }) => {
    await page.fill(SELECTORS.auth.emailInput, TEST_USERS.user.email);
    await page.fill(SELECTORS.auth.passwordInput, TEST_USERS.user.password);
    await page.click(SELECTORS.auth.submitButton);

    await page.waitForURL((url) => url.pathname.includes("/dashboard") || url.pathname === "/", {
      timeout: 10000,
    });
  });
});

