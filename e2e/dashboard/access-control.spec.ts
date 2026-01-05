import { test, expect } from "../helpers/fixtures";
import { SELECTORS } from "../helpers/selectors";
import { login, TEST_USERS } from "../helpers/auth";

test.describe("Control de Acceso al Dashboard", () => {
  test("debe redirigir a landing page si usuario sin compra intenta acceder al dashboard", async ({
    page,
  }) => {
    await login(page, TEST_USERS.user);
    
    // Esperar a que el login se complete y el usuario esté autenticado
    await page.waitForTimeout(1000);
    
    await page.goto("/dashboard");
    
    // El middleware debería redirigir a / porque el usuario no tiene compra completada
    await page.waitForURL(
      (url) => url.pathname === "/" || url.pathname.includes("/login"),
      { timeout: 10000 }
    );
    
    const currentUrl = page.url();
    expect(currentUrl).not.toContain("/dashboard");
  });

  test("debe mostrar avatar de usuario autenticado en landing page", async ({ page }) => {
    await login(page, TEST_USERS.user);
    
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    
    const avatar = page.locator(SELECTORS.userAvatar.button);
    await expect(avatar).toBeVisible({ timeout: 5000 });
  });

  test("debe mostrar opción de pago en línea para usuario sin compra", async ({ page }) => {
    await login(page, TEST_USERS.user);
    
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    
    const avatar = page.locator(SELECTORS.userAvatar.button);
    await avatar.click();
    
    await page.waitForTimeout(500);
    
    const paymentButton = page.locator(SELECTORS.userAvatar.paymentButton);
    await expect(paymentButton).toBeVisible({ timeout: 2000 });
  });

  test("debe permitir cerrar sesión desde el avatar", async ({ page }) => {
    await login(page, TEST_USERS.user);
    
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    
    const avatar = page.locator(SELECTORS.userAvatar.button);
    await avatar.click();
    
    await page.waitForTimeout(500);
    
    const logoutButton = page.locator(SELECTORS.userAvatar.logoutButton);
    await logoutButton.click();
    
    await page.waitForURL((url) => url.pathname === "/", { timeout: 5000 });
    
    await expect(page.locator(SELECTORS.userAvatar.button)).not.toBeVisible();
  });
});

