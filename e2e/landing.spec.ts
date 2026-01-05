import { test, expect } from "@playwright/test";
import { SELECTORS } from "./helpers/selectors";

test.describe("Landing Page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
  });

  test("debe cargar la página principal correctamente", async ({ page }) => {
    await expect(page).toHaveTitle(/AMAXOFT/i);
    await expect(page.locator("body")).toBeVisible();
  });

  test("debe mostrar el hero section", async ({ page }) => {
    const hero = page.locator(SELECTORS.landingPage.hero);
    await expect(hero).toBeVisible({ timeout: 10000 });
  });

  test("debe tener botón de login visible", async ({ page }) => {
    // El botón de login solo aparece si el usuario NO está autenticado
    const loginButton = page.locator(SELECTORS.landingPage.loginButton);
    await expect(loginButton).toBeVisible({ timeout: 5000 });
  });

  test("debe navegar a login al hacer clic en el botón", async ({ page }) => {
    const loginButton = page.locator(SELECTORS.landingPage.loginButton);
    await expect(loginButton).toBeVisible({ timeout: 5000 });
    
    // El botón usa router.push() que es navegación client-side
    // Esperar la navegación después del click
    await Promise.all([
      page.waitForURL(/\/login/, { timeout: 10000 }),
      loginButton.click(),
    ]);
    
    await expect(page).toHaveURL(/\/login/);
  });

  test("debe mostrar sección de membresía", async ({ page }) => {
    // La sección de membresía puede estar lazy-loaded, hacer scroll para activarla
    await page.evaluate(() => {
      window.scrollTo(0, document.body.scrollHeight / 2);
    });
    await page.waitForTimeout(1000);
    
    const membershipSection = page.locator(SELECTORS.landingPage.membershipSection);
    await expect(membershipSection).toBeVisible({ timeout: 10000 });
  });

  test("debe ser responsive en móvil", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForLoadState("networkidle");
    const hero = page.locator(SELECTORS.landingPage.hero);
    await expect(hero).toBeVisible({ timeout: 10000 });
  });
});
