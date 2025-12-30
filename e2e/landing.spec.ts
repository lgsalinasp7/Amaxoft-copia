import { test, expect } from "@playwright/test";
import { SELECTORS } from "./helpers/selectors";

test.describe("Landing Page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("debe cargar la página principal correctamente", async ({ page }) => {
    await expect(page).toHaveTitle(/AMAXOFT/i);
    await expect(page.locator("body")).toBeVisible();
  });

  test("debe mostrar el hero section", async ({ page }) => {
    const hero = page.locator(SELECTORS.landingPage.hero);
    await expect(hero).toBeVisible();
  });

  test("debe tener botón de login visible", async ({ page }) => {
    const loginButton = page.locator(SELECTORS.landingPage.loginButton);
    await expect(loginButton).toBeVisible();
  });

  test("debe navegar a login al hacer clic en el botón", async ({ page }) => {
    const loginButton = page.locator(SELECTORS.landingPage.loginButton);
    await loginButton.click();
    await expect(page).toHaveURL(/\/login/);
  });

  test("debe mostrar sección de membresía", async ({ page }) => {
    const membershipSection = page.locator(SELECTORS.landingPage.membershipSection);
    await expect(membershipSection).toBeVisible();
  });

  test("debe ser responsive en móvil", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator(SELECTORS.landingPage.hero)).toBeVisible();
  });
});

