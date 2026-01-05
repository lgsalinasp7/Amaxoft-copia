import { Page } from "@playwright/test";
import { SELECTORS } from "./selectors";

/**
 * Helpers específicos para el flujo completo de membresía
 */

/**
 * Navega por todas las tabs necesarias del modal de membresía
 */
export async function navigateMembershipFlow(
  page: Page,
  options: {
    selectContract?: boolean;
    selectProducts?: boolean;
    selectServices?: boolean;
    skipServices?: boolean; // Para probar que servicios son opcionales
  } = {}
) {
  const {
    selectContract = true,
    selectProducts = true,
    selectServices = false,
    skipServices = false,
  } = options;

  // Tab de membresía ya está seleccionada por defecto
  await page.waitForTimeout(1000);

  // Navegar a tab de contrato
  if (selectContract) {
    const contractTab = page
      .locator('button[role="tab"]')
      .filter({ hasText: /contract/i })
      .first();
    if (await contractTab.isVisible({ timeout: 2000 })) {
      await contractTab.click();
      await page.waitForTimeout(500);

      // Seleccionar un plan de contrato si hay opciones
      const contractPlanButton = page
        .locator('button, [role="button"], input[type="radio"]')
        .filter({ hasText: /mensual|anual|trimestral/i })
        .first();

      if (await contractPlanButton.isVisible({ timeout: 3000 })) {
        await contractPlanButton.click();
        await page.waitForTimeout(500);
      }
    }
  }

  // Navegar a tab de productos
  if (selectProducts) {
    const productsTab = page
      .locator('button[role="tab"]')
      .filter({ hasText: /product/i })
      .first();
    if (await productsTab.isVisible({ timeout: 2000 })) {
      await productsTab.click();
      await page.waitForTimeout(1000);

      // Seleccionar al menos un producto
      const productButton = page
        .locator('button, input[type="checkbox"], [role="checkbox"]')
        .first();

      if (await productButton.isVisible({ timeout: 3000 })) {
        await productButton.click();
        await page.waitForTimeout(500);
      }
    }
  }

  // Navegar a tab de servicios (opcional)
  if (selectServices && !skipServices) {
    const servicesTab = page
      .locator('button[role="tab"]')
      .filter({ hasText: /service/i })
      .first();
    if (await servicesTab.isVisible({ timeout: 2000 })) {
      await servicesTab.click();
      await page.waitForTimeout(1000);

      // Seleccionar un servicio
      const serviceButton = page
        .locator('button, input[type="checkbox"], [role="checkbox"]')
        .first();

      if (await serviceButton.isVisible({ timeout: 3000 })) {
        await serviceButton.click();
        await page.waitForTimeout(500);
      }
    }
  }

  // Navegar a tab de cotización
  const quotationTab = page
    .locator('button[role="tab"]')
    .filter({ hasText: /quotation/i })
    .first();
  if (await quotationTab.isVisible({ timeout: 2000 })) {
    await quotationTab.click();
    await page.waitForTimeout(1000);
  }
}

/**
 * Verifica que una cotización tiene un estado específico
 */
export async function verifyQuotationStatus(
  page: Page,
  expectedStatus: string,
  quotationIndex: number = 0
): Promise<boolean> {
  const quotationItem = page.locator(SELECTORS.quotations.item).nth(quotationIndex);

  if (!(await quotationItem.isVisible({ timeout: 5000 }))) {
    return false;
  }

  const statusBadge = quotationItem.locator(SELECTORS.quotations.statusBadge);
  if (await statusBadge.isVisible({ timeout: 2000 })) {
    const statusText = await statusBadge.textContent();
    return statusText?.toLowerCase().includes(expectedStatus.toLowerCase()) || false;
  }

  return false;
}

/**
 * Espera a que una cotización cambie de estado
 */
export async function waitForQuotationStatusChange(
  page: Page,
  fromStatus: string,
  toStatus: string,
  timeout: number = 30000
): Promise<boolean> {
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    const currentStatus = await page
      .locator(SELECTORS.quotations.statusBadge)
      .first()
      .textContent()
      .catch(() => null);

    if (currentStatus?.toLowerCase().includes(toStatus.toLowerCase())) {
      return true;
    }

    await page.waitForTimeout(1000);
  }

  return false;
}

/**
 * Verifica que el usuario tiene acceso al dashboard
 */
export async function verifyDashboardAccess(page: Page): Promise<boolean> {
  try {
    await page.goto("/dashboard");
    await page.waitForURL((url) => url.pathname.includes("/dashboard"), { timeout: 5000 });

    const dashboardContent = page.locator(SELECTORS.dashboard.content);
    return await dashboardContent.isVisible({ timeout: 5000 });
  } catch {
    return false;
  }
}

/**
 * Verifica que el usuario NO tiene acceso al dashboard (debe ser redirigido)
 */
export async function verifyNoDashboardAccess(page: Page): Promise<boolean> {
  try {
    await page.goto("/dashboard");
    await page.waitForURL((url) => !url.pathname.includes("/dashboard"), { timeout: 10000 });

    const currentUrl = page.url();
    return !currentUrl.includes("/dashboard");
  } catch {
    return false;
  }
}
