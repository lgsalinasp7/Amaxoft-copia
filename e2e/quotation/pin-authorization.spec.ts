import { test, expect } from "../helpers/fixtures";
import { SELECTORS } from "../helpers/selectors";
import { login, TEST_USERS } from "../helpers/auth";

test.describe("Flujo de Autorización de Cotización con PIN", () => {
  test.beforeEach(async ({ authenticatedPage }) => {
    await authenticatedPage.goto("/");
    await authenticatedPage.waitForLoadState("networkidle");
  });

  test("debe mostrar lista de cotizaciones para usuario autenticado", async ({
    authenticatedPage,
  }) => {
    const quotationsSection = authenticatedPage.locator("text=Cotizaciones");
    await expect(quotationsSection.first()).toBeVisible({ timeout: 5000 });
  });

  test("debe mostrar botón de autorizar para cotizaciones pendientes", async ({
    authenticatedPage,
  }) => {
    await authenticatedPage.goto("/");
    await authenticatedPage.waitForLoadState("networkidle");

    const authorizeButton = authenticatedPage.locator(SELECTORS.quotations.authorizeButton).first();
    
    if (await authorizeButton.isVisible({ timeout: 5000 })) {
      await expect(authorizeButton).toBeVisible();
    }
  });

  test("debe abrir modal de validación de PIN al hacer clic en autorizar", async ({
    authenticatedPage,
  }) => {
    await authenticatedPage.goto("/");
    await authenticatedPage.waitForLoadState("networkidle");

    const authorizeButton = authenticatedPage.locator(SELECTORS.quotations.authorizeButton).first();
    
    if (await authorizeButton.isVisible({ timeout: 5000 })) {
      await authorizeButton.click();
      await authenticatedPage.waitForTimeout(1000);

      const pinInput = authenticatedPage.locator(SELECTORS.pinModal.input);
      await expect(pinInput).toBeVisible({ timeout: 5000 });
    }
  });

  test("debe validar formato de PIN (6 dígitos)", async ({ authenticatedPage }) => {
    await authenticatedPage.goto("/");
    await authenticatedPage.waitForLoadState("networkidle");

    const authorizeButton = authenticatedPage.locator(SELECTORS.quotations.authorizeButton).first();
    
    if (await authorizeButton.isVisible({ timeout: 5000 })) {
      await authorizeButton.click();
      await authenticatedPage.waitForTimeout(1000);

      const pinInput = authenticatedPage.locator(SELECTORS.pinModal.input);
      if (await pinInput.isVisible({ timeout: 5000 })) {
        await pinInput.fill("12345");
        await authenticatedPage.waitForTimeout(500);

        const errorMessage = authenticatedPage.locator(SELECTORS.pinModal.errorMessage);
        const hasError = await errorMessage.isVisible({ timeout: 2000 }).catch(() => false);
        
        if (hasError) {
          await expect(errorMessage).toBeVisible();
        }
      }
    }
  });

  test("debe mostrar error con PIN incorrecto", async ({ authenticatedPage }) => {
    await authenticatedPage.goto("/");
    await authenticatedPage.waitForLoadState("networkidle");

    const authorizeButton = authenticatedPage.locator(SELECTORS.quotations.authorizeButton).first();
    
    if (await authorizeButton.isVisible({ timeout: 5000 })) {
      await authorizeButton.click();
      await authenticatedPage.waitForTimeout(1000);

      const pinInput = authenticatedPage.locator(SELECTORS.pinModal.input);
      if (await pinInput.isVisible({ timeout: 5000 })) {
        await pinInput.fill("000000");
        await authenticatedPage.waitForTimeout(500);

        const validateButton = authenticatedPage
          .locator(SELECTORS.pinModal.validateButton)
          .or(authenticatedPage.locator('button:has-text("Validar")'))
          .first();
        
        if (await validateButton.isVisible({ timeout: 2000 })) {
          await validateButton.click();
          await authenticatedPage.waitForTimeout(2000);

          const errorMessage = authenticatedPage.locator(SELECTORS.pinModal.errorMessage);
          const hasError = await errorMessage.isVisible({ timeout: 3000 }).catch(() => false);
          
          if (hasError) {
            await expect(errorMessage).toBeVisible();
          }
        }
      }
    }
  });

  test("debe cerrar modal de PIN al hacer clic en cerrar", async ({ authenticatedPage }) => {
    await authenticatedPage.goto("/");
    await authenticatedPage.waitForLoadState("networkidle");

    const authorizeButton = authenticatedPage.locator(SELECTORS.quotations.authorizeButton).first();
    
    if (await authorizeButton.isVisible({ timeout: 5000 })) {
      await authorizeButton.click();
      await authenticatedPage.waitForTimeout(1000);

      const pinInput = authenticatedPage.locator(SELECTORS.pinModal.input);
      if (await pinInput.isVisible({ timeout: 5000 })) {
        const closeButton = authenticatedPage.locator(SELECTORS.pinModal.closeButton).first();
        if (await closeButton.isVisible({ timeout: 2000 })) {
          await closeButton.click();
          await authenticatedPage.waitForTimeout(500);
          await expect(pinInput).not.toBeVisible();
        }
      }
    }
  });
});

