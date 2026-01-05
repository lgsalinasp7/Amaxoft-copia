import { test, expect } from "./helpers/fixtures";
import { SELECTORS } from "../helpers/selectors";

test.describe("Dashboard", () => {
  test("debe cargar el dashboard para usuario autenticado", async ({ authenticatedPage }) => {
    await authenticatedPage.goto("/dashboard");
    await expect(authenticatedPage).toHaveURL(/\/dashboard/);
  });

  test("debe mostrar sidebar del dashboard", async ({ authenticatedPage }) => {
    await authenticatedPage.goto("/dashboard");
    const sidebar = authenticatedPage.locator(SELECTORS.dashboard.sidebar);
    await expect(sidebar).toBeVisible({ timeout: 5000 });
  });

  test("debe mostrar header del dashboard", async ({ authenticatedPage }) => {
    await authenticatedPage.goto("/dashboard");
    const header = authenticatedPage.locator(SELECTORS.dashboard.header);
    await expect(header).toBeVisible({ timeout: 5000 });
  });

  test("debe redirigir a login o landing si no está autenticado", async ({ page }) => {
    await page.goto("/dashboard");
    // El middleware puede redirigir a /login o a / dependiendo de la configuración
    await page.waitForURL(
      (url) => url.pathname.includes("/login") || url.pathname === "/",
      { timeout: 10000 }
    );
    const currentUrl = page.url();
    expect(currentUrl).toMatch(/\/(login|$)/);
  });
});
