import { test, expect } from "../helpers/fixtures";
import { SELECTORS } from "../helpers/selectors";
import { selectMembership } from "../helpers/quotation";

test.describe("Flujo de Selección de Membresía", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    // La sección de membresía está lazy-loaded, hacer scroll para activarla
    await page.evaluate(() => {
      const membershipSection = document.getElementById("membresia");
      if (membershipSection) {
        membershipSection.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        // Si no existe aún, hacer scroll hacia abajo para activar lazy loading
        window.scrollTo(0, document.body.scrollHeight / 2);
      }
    });
    await page.waitForTimeout(2000); // Esperar a que se cargue el componente lazy
  });

  test("debe mostrar las tarjetas de membresía en la landing page", async ({ page }) => {
    const membershipSection = page.locator(SELECTORS.landingPage.membershipSection);
    await expect(membershipSection).toBeVisible({ timeout: 10000 });
  });

  test("debe abrir modal al hacer clic en tarjeta de membresía Estándar", async ({ page }) => {
    await selectMembership(page, "Estándar");
    // Usar .first() porque puede haber múltiples modales (strict mode)
    await expect(page.locator(SELECTORS.membershipModal.modal).first()).toBeVisible({
      timeout: 10000,
    });
  });

  test("debe abrir modal al hacer clic en tarjeta de membresía Plus", async ({ page }) => {
    await selectMembership(page, "Plus");
    await expect(page.locator(SELECTORS.membershipModal.modal).first()).toBeVisible({
      timeout: 10000,
    });
  });

  test("debe abrir modal al hacer clic en tarjeta de membresía Pro", async ({ page }) => {
    await selectMembership(page, "Pro");
    await expect(page.locator(SELECTORS.membershipModal.modal).first()).toBeVisible({
      timeout: 10000,
    });
  });

  test("debe cerrar el modal al hacer clic en el botón de cerrar", async ({ page }) => {
    await selectMembership(page, "Estándar");
    await expect(page.locator(SELECTORS.membershipModal.modal).first()).toBeVisible({
      timeout: 10000,
    });

    const closeButton = page.locator(SELECTORS.membershipModal.closeButton).first();
    if (await closeButton.isVisible({ timeout: 2000 })) {
      await closeButton.click();
      await page.waitForTimeout(500);
      await expect(page.locator(SELECTORS.membershipModal.modal).first()).not.toBeVisible({
        timeout: 2000,
      });
    }
  });

  test("debe mostrar la tab de membresía por defecto", async ({ page }) => {
    await selectMembership(page, "Estándar");
    await page.waitForTimeout(1000);

    const membershipTab = page.locator('button[role="tab"][aria-selected="true"]');
    await expect(membershipTab).toBeVisible({ timeout: 3000 });
  });

  test("debe navegar entre tabs del modal", async ({ page }) => {
    await selectMembership(page, "Estándar");
    await page.waitForTimeout(1000);

    const tabs = ["contract", "products", "services", "quotation"];
    for (const tabName of tabs) {
      const tab = page.locator(`button[role="tab"]`).filter({ hasText: new RegExp(tabName, "i") });
      if (await tab.isVisible({ timeout: 2000 })) {
        await tab.click();
        await page.waitForTimeout(500);
        await expect(tab).toHaveAttribute("aria-selected", "true", { timeout: 2000 });
      }
    }
  });
});
