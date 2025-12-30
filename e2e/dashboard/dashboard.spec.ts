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

  test("debe redirigir a login si no está autenticado", async ({ page }) => {
    await page.goto("/dashboard");
    await page.waitForURL((url) => url.pathname.includes("/login") || url.pathname === "/", {
      timeout: 5000,
    });
  });
});
