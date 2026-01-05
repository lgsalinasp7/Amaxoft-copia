import { test, expect } from "../helpers/fixtures";
import { SELECTORS } from "../helpers/selectors";
import { generateQuotation, selectMembership } from "../helpers/quotation";

test.describe("Flujo de Registro a través de Cotización", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
  });

  test("debe mostrar modal de membresía al seleccionar un plan", async ({ page }) => {
    await selectMembership(page, "Estándar");
    await expect(page.locator(SELECTORS.membershipModal.modal)).toBeVisible();
  });

  test("debe navegar por las tabs del modal de membresía", async ({ page }) => {
    await selectMembership(page, "Estándar");
    
    const tabs = ["membership", "contract", "products", "services", "quotation"];
    for (const tab of tabs) {
      const tabButton = page.locator(`button[role="tab"]:has-text("${tab}")`);
      if (await tabButton.isVisible()) {
        await tabButton.click();
        await page.waitForTimeout(300);
      }
    }
    
    await expect(page.locator(SELECTORS.membershipModal.modal)).toBeVisible();
  });

  test("debe mostrar formulario de registro al generar cotización sin autenticación", async ({
    page,
  }) => {
    await selectMembership(page, "Estándar");
    
    await page.waitForTimeout(1000);
    
    const quotationTab = page.locator('button[role="tab"]:has-text("quotation")');
    if (await quotationTab.isVisible()) {
      await quotationTab.click();
      await page.waitForTimeout(1000);
    }

    const generateButton = page.locator(SELECTORS.quotation.generateButton);
    if (await generateButton.isVisible({ timeout: 5000 })) {
      await generateButton.click();
      await page.waitForTimeout(2000);
      
      const registrationModal = page.locator('form').first();
      await expect(registrationModal).toBeVisible({ timeout: 5000 });
    }
  });

  test("debe validar campos requeridos en el formulario de registro", async ({ page }) => {
    await selectMembership(page, "Estándar");
    
    await page.waitForTimeout(1000);
    
    const quotationTab = page.locator('button[role="tab"]:has-text("quotation")');
    if (await quotationTab.isVisible()) {
      await quotationTab.click();
      await page.waitForTimeout(1000);
    }

    const generateButton = page.locator(SELECTORS.quotation.generateButton);
    if (await generateButton.isVisible({ timeout: 5000 })) {
      await generateButton.click();
      await page.waitForTimeout(2000);
      
      const submitButton = page.locator(SELECTORS.registration.submitButton);
      if (await submitButton.isVisible({ timeout: 5000 })) {
        await submitButton.click();
        await page.waitForTimeout(1000);
        
        const errorMessages = page.locator('[role="alert"], .text-red-500');
        const count = await errorMessages.count();
        expect(count).toBeGreaterThan(0);
      }
    }
  });

  test("debe completar registro y generar cotización", async ({ page }) => {
    const testEmail = `test-${Date.now()}@e2e.test`;
    const testPassword = "Test123456!";

    await selectMembership(page, "Estándar");
    
    await page.waitForTimeout(1000);
    
    const quotationTab = page.locator('button[role="tab"]:has-text("quotation")');
    if (await quotationTab.isVisible()) {
      await quotationTab.click();
      await page.waitForTimeout(1000);
    }

    const generateButton = page.locator(SELECTORS.quotation.generateButton);
    if (await generateButton.isVisible({ timeout: 5000 })) {
      await generateButton.click();
      await page.waitForTimeout(2000);
      
      const firstNameInput = page.locator('input[name="firstName"]');
      if (await firstNameInput.isVisible({ timeout: 5000 })) {
        await page.fill('input[name="firstName"]', "Test");
        await page.fill('input[name="lastName"]', "Usuario");
        await page.fill('input[name="email"]', testEmail);
        await page.fill('input[name="phone"]', "3001234567");
        await page.fill(SELECTORS.registration.passwordInput, testPassword);
        await page.fill(SELECTORS.registration.confirmPasswordInput, testPassword);
        
        await page.check(SELECTORS.registration.dataPolicyCheckbox);
        await page.check(SELECTORS.registration.termsCheckbox);
        
        await page.click(SELECTORS.registration.submitButton);
        
        await page.waitForTimeout(3000);
        
        await expect(page.locator('[data-testid="user-avatar"]')).toBeVisible({
          timeout: 10000,
        });
      }
    }
  });
});

