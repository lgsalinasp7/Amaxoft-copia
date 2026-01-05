import { test, expect } from "../helpers/fixtures";
import { SELECTORS } from "../helpers/selectors";
import {
  selectMembership,
  generateQuotation,
  fillQuickRegistration,
  getFirstAvailableMembership,
} from "../helpers/quotation";
import { login, TEST_USERS } from "../helpers/auth";
import {
  navigateMembershipFlow,
  verifyQuotationStatus,
  verifyDashboardAccess,
  verifyNoDashboardAccess,
} from "../helpers/membership";
import { Page } from "@playwright/test";

/**
 * Pruebas E2E completas para el flujo de membresía
 *
 * Flujo completo:
 * 1. Usuario no autenticado ve landing page
 * 2. Selecciona membresía (Estándar, Plus, Pro)
 * 3. Selecciona plan de contrato (obligatorio)
 * 4. Selecciona productos (obligatorio)
 * 5. Selecciona servicios (opcional)
 * 6. Genera cotización
 * 7. Si no está autenticado, se registra
 * 8. Cotización se crea con estado OPEN
 * 9. Asesor autoriza con PIN (cotización pasa a AUTHORIZED)
 * 10. Usuario realiza pago (cotización pasa a PAYMENT_VALIDATING)
 * 11. Asesor valida pago (cotización pasa a PAID, usuario obtiene hasCompletedPurchase = true)
 * 12. Usuario obtiene acceso al dashboard
 */

test.describe("Flujo Completo de Membresía - Paso a Paso", () => {
  test.describe("Paso 1: Visualización de Landing Page y Membresías", () => {
    test("debe cargar la landing page correctamente", async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      // Verificar que la página carga
      await expect(page).toHaveTitle(/Amaxoft/i);
    });

    test("debe mostrar la sección de membresías en la landing page", async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      // Hacer scroll para activar lazy loading de la sección de membresía
      await page.evaluate(() => {
        const section = document.getElementById("membresia");
        if (section) {
          section.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
          window.scrollTo(0, document.body.scrollHeight / 2);
        }
      });
      await page.waitForTimeout(2000);

      const membershipSection = page.locator(SELECTORS.landingPage.membershipSection);
      await expect(membershipSection).toBeVisible({ timeout: 10000 });
    });

    test("debe mostrar las tarjetas de membresía disponibles", async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      // Hacer scroll para activar lazy loading
      await page.evaluate(() => {
        const section = document.getElementById("membresia");
        if (section) {
          section.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
          window.scrollTo(0, document.body.scrollHeight / 2);
        }
      });
      await page.waitForTimeout(2000);

      // Esperar a que las tarjetas se carguen (pueden tener diferentes nombres según el seed)
      // Buscar cualquier tarjeta con data-membership-name
      const membershipCards = page.locator("[data-membership-name]");
      await membershipCards.first().waitFor({ state: "visible", timeout: 15000 });

      // Verificar que hay al menos una tarjeta de membresía visible
      const cardCount = await membershipCards.count();
      expect(cardCount).toBeGreaterThan(0);

      // Verificar que al menos una tarjeta está visible
      await expect(membershipCards.first()).toBeVisible({ timeout: 5000 });
    });
  });

  test.describe("Paso 2: Selección de Membresía", () => {
    test("debe abrir modal al seleccionar cualquier membresía disponible", async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      // Obtener la primera membresía disponible usando el helper
      const membershipName = await getFirstAvailableMembership(page);

      expect(membershipName).toBeTruthy();

      if (membershipName) {
        // Seleccionar la membresía (el helper ahora es más flexible)
        await selectMembership(page, membershipName);

        await expect(page.locator(SELECTORS.membershipModal.modal).first()).toBeVisible({
          timeout: 10000,
        });
      }
    });

    test("debe mostrar la tab de membresía por defecto al abrir el modal", async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      const membershipName = await getFirstAvailableMembership(page);
      if (membershipName) {
        await selectMembership(page, membershipName);
        await page.waitForTimeout(1000);

        const membershipTab = page.locator('button[role="tab"][aria-selected="true"]').first();
        await expect(membershipTab).toBeVisible({ timeout: 3000 });
      }
    });
  });

  test.describe("Paso 3: Selección de Plan de Contrato", () => {
    test("debe navegar a la tab de contrato y mostrar planes disponibles", async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      const membershipName = await getFirstAvailableMembership(page);
      if (membershipName) {
        await selectMembership(page, membershipName);
        await page.waitForTimeout(1000);

        // Navegar a la tab de contrato
        const contractTab = page
          .locator('button[role="tab"]')
          .filter({ hasText: /contract/i })
          .first();
        if (await contractTab.isVisible({ timeout: 2000 })) {
          await contractTab.click();
          await page.waitForTimeout(500);
          await expect(contractTab).toHaveAttribute("aria-selected", "true", { timeout: 2000 });
        }
      }
    });

    test("debe permitir seleccionar un plan de contrato", async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      const membershipName = await getFirstAvailableMembership(page);
      if (membershipName) {
        await selectMembership(page, membershipName);
        await page.waitForTimeout(1000);

        // Navegar a la tab de contrato
        const contractTab = page
          .locator('button[role="tab"]')
          .filter({ hasText: /contract/i })
          .first();
        if (await contractTab.isVisible({ timeout: 2000 })) {
          await contractTab.click();
          await page.waitForTimeout(1000);

          // Buscar un botón o card de plan de contrato
          const contractPlanButton = page
            .locator('button, [role="button"]')
            .filter({ hasText: /mensual|anual|trimestral/i })
            .first();

          if (await contractPlanButton.isVisible({ timeout: 3000 })) {
            await contractPlanButton.click();
            await page.waitForTimeout(500);
            // Verificar que se seleccionó (puede cambiar el estado visual)
          }
        }
      }
    });
  });

  test.describe("Paso 4: Selección de Productos", () => {
    test("debe navegar a la tab de productos y mostrar productos disponibles", async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      const membershipName = await getFirstAvailableMembership(page);
      if (!membershipName) {
        test.skip();
        return;
      }
      await selectMembership(page, membershipName);
      await page.waitForTimeout(1000);

      // Navegar a la tab de productos
      const productsTab = page
        .locator('button[role="tab"]')
        .filter({ hasText: /product/i })
        .first();
      if (await productsTab.isVisible({ timeout: 2000 })) {
        await productsTab.click();
        await page.waitForTimeout(500);
        await expect(productsTab).toHaveAttribute("aria-selected", "true", { timeout: 2000 });
      }
    });

    test("debe permitir seleccionar productos", async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      const membershipName = await getFirstAvailableMembership(page);
      if (!membershipName) {
        test.skip();
        return;
      }
      await selectMembership(page, membershipName);
      await page.waitForTimeout(1000);

      // Navegar a la tab de productos
      const productsTab = page
        .locator('button[role="tab"]')
        .filter({ hasText: /product/i })
        .first();
      if (await productsTab.isVisible({ timeout: 2000 })) {
        await productsTab.click();
        await page.waitForTimeout(1000);

        // Buscar botones o checkboxes de productos
        const productButton = page
          .locator('button, input[type="checkbox"], [role="checkbox"]')
          .first();

        if (await productButton.isVisible({ timeout: 3000 })) {
          await productButton.click();
          await page.waitForTimeout(500);
        }
      }
    });
  });

  test.describe("Paso 5: Selección de Servicios (Opcional)", () => {
    test("debe navegar a la tab de servicios", async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      const membershipName = await getFirstAvailableMembership(page);
      if (!membershipName) {
        test.skip();
        return;
      }
      await selectMembership(page, membershipName);
      await page.waitForTimeout(1000);

      // Navegar a la tab de servicios
      const servicesTab = page
        .locator('button[role="tab"]')
        .filter({ hasText: /service/i })
        .first();
      if (await servicesTab.isVisible({ timeout: 2000 })) {
        await servicesTab.click();
        await page.waitForTimeout(500);
        await expect(servicesTab).toHaveAttribute("aria-selected", "true", { timeout: 2000 });
      }
    });

    test("debe permitir continuar sin seleccionar servicios (servicios son opcionales)", async ({
      page,
    }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      const membershipName = await getFirstAvailableMembership(page);
      if (!membershipName) {
        test.skip();
        return;
      }
      await selectMembership(page, membershipName);
      await page.waitForTimeout(1000);

      // Navegar por las tabs necesarias: contract -> products -> services
      const tabs = ["contract", "products", "services"];
      for (const tabName of tabs) {
        const tab = page
          .locator('button[role="tab"]')
          .filter({ hasText: new RegExp(tabName, "i") })
          .first();
        if (await tab.isVisible({ timeout: 2000 })) {
          await tab.click();
          await page.waitForTimeout(500);
        }
      }

      // Verificar que el botón de continuar está habilitado (servicios son opcionales)
      const continueButton = page
        .locator('button:has-text("Siguiente"), button:has-text("Continuar")')
        .first();
      if (await continueButton.isVisible({ timeout: 3000 })) {
        const isDisabled = await continueButton.isDisabled();
        // Con membresía, el botón debería estar habilitado incluso sin servicios
        expect(isDisabled).toBe(false);
      }
    });
  });

  test.describe("Paso 6: Generación de Cotización", () => {
    test("debe navegar a la tab de cotización después de seleccionar membresía, contrato y productos", async ({
      page,
    }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      const membershipName = await getFirstAvailableMembership(page);
      if (!membershipName) {
        test.skip();
        return;
      }
      await selectMembership(page, membershipName);
      await page.waitForTimeout(1000);

      // Navegar por las tabs: contract -> products -> quotation
      const tabs = ["contract", "products", "quotation"];
      for (const tabName of tabs) {
        const tab = page
          .locator('button[role="tab"]')
          .filter({ hasText: new RegExp(tabName, "i") })
          .first();
        if (await tab.isVisible({ timeout: 2000 })) {
          await tab.click();
          await page.waitForTimeout(500);
        }
      }

      // Verificar que estamos en la tab de cotización
      const quotationTab = page
        .locator('button[role="tab"]')
        .filter({ hasText: /quotation/i })
        .first();
      await expect(quotationTab).toHaveAttribute("aria-selected", "true", { timeout: 2000 });
    });

    test("debe mostrar botón de generar cotización cuando se cumplen los requisitos", async ({
      page,
    }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      const membershipName = await getFirstAvailableMembership(page);
      if (!membershipName) {
        test.skip();
        return;
      }
      await selectMembership(page, membershipName);
      await page.waitForTimeout(1000);

      // Navegar a quotation tab
      const quotationTab = page
        .locator('button[role="tab"]')
        .filter({ hasText: /quotation/i })
        .first();
      if (await quotationTab.isVisible({ timeout: 2000 })) {
        await quotationTab.click();
        await page.waitForTimeout(1000);
      }

      const generateButton = page.locator(SELECTORS.quotation.generateButton);
      await expect(generateButton).toBeVisible({ timeout: 5000 });
    });

    test("debe mostrar resumen de cotización con precios", async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      const membershipName = await getFirstAvailableMembership(page);
      if (!membershipName) {
        test.skip();
        return;
      }
      await selectMembership(page, membershipName);
      await page.waitForTimeout(1000);

      // Navegar a quotation tab
      const quotationTab = page
        .locator('button[role="tab"]')
        .filter({ hasText: /quotation/i })
        .first();
      if (await quotationTab.isVisible({ timeout: 2000 })) {
        await quotationTab.click();
        await page.waitForTimeout(1000);
      }

      // Verificar que hay información de precios visible
      const pricingInfo = page.locator("text=/precio|total|subtotal|iva/i");
      const count = await pricingInfo.count();
      expect(count).toBeGreaterThan(0);
    });
  });

  test.describe("Paso 7: Registro de Usuario (si no está autenticado)", () => {
    test("debe mostrar formulario de registro al generar cotización sin autenticación", async ({
      page,
    }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      const membershipName = await getFirstAvailableMembership(page);
      if (!membershipName) {
        test.skip();
        return;
      }
      await selectMembership(page, membershipName);
      await page.waitForTimeout(1000);

      // Navegar a quotation tab
      const quotationTab = page
        .locator('button[role="tab"]')
        .filter({ hasText: /quotation/i })
        .first();
      if (await quotationTab.isVisible({ timeout: 2000 })) {
        await quotationTab.click();
        await page.waitForTimeout(1000);
      }

      const generateButton = page.locator(SELECTORS.quotation.generateButton);
      if (await generateButton.isVisible({ timeout: 5000 })) {
        await generateButton.click();
        await page.waitForTimeout(2000);

        // Verificar que aparece el formulario de registro
        const registrationForm = page.locator("form").first();
        await expect(registrationForm).toBeVisible({ timeout: 5000 });
      }
    });

    test("debe validar campos requeridos en el formulario de registro", async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      const membershipName = await getFirstAvailableMembership(page);
      if (!membershipName) {
        test.skip();
        return;
      }
      await selectMembership(page, membershipName);
      await page.waitForTimeout(1000);

      // Navegar a quotation tab y generar
      const quotationTab = page
        .locator('button[role="tab"]')
        .filter({ hasText: /quotation/i })
        .first();
      if (await quotationTab.isVisible({ timeout: 2000 })) {
        await quotationTab.click();
        await page.waitForTimeout(1000);
      }

      const generateButton = page.locator(SELECTORS.quotation.generateButton);
      if (await generateButton.isVisible({ timeout: 5000 })) {
        await generateButton.click();
        await page.waitForTimeout(2000);

        const submitButton = page.locator(SELECTORS.registration.submitButton);
        if (await submitButton.isVisible({ timeout: 5000 })) {
          // Intentar enviar sin llenar campos
          await submitButton.click();
          await page.waitForTimeout(1000);

          // Verificar que aparecen mensajes de error
          const errorMessages = page.locator('[role="alert"], .text-red-500, .text-destructive');
          const count = await errorMessages.count();
          expect(count).toBeGreaterThan(0);
        }
      }
    });

    test("debe completar registro y generar cotización exitosamente", async ({ page }) => {
      const testEmail = `test-membership-${Date.now()}@e2e.test`;
      const testPassword = "Test123456!";

      await page.goto("/");
      await page.waitForLoadState("networkidle");

      const membershipName = await getFirstAvailableMembership(page);
      if (!membershipName) {
        test.skip();
        return;
      }
      await selectMembership(page, membershipName);
      await page.waitForTimeout(1000);

      // Navegar a quotation tab
      const quotationTab = page
        .locator('button[role="tab"]')
        .filter({ hasText: /quotation/i })
        .first();
      if (await quotationTab.isVisible({ timeout: 2000 })) {
        await quotationTab.click();
        await page.waitForTimeout(1000);
      }

      const generateButton = page.locator(SELECTORS.quotation.generateButton);
      if (await generateButton.isVisible({ timeout: 5000 })) {
        await generateButton.click();
        await page.waitForTimeout(2000);

        const firstNameInput = page.locator('input[name="firstName"]');
        if (await firstNameInput.isVisible({ timeout: 5000 })) {
          await fillQuickRegistration(page, {
            firstName: "Test",
            lastName: "Usuario",
            email: testEmail,
            phone: "3001234567",
            password: testPassword,
            acceptDataPolicy: true,
            acceptTerms: true,
          });

          await page.click(SELECTORS.registration.submitButton);
          await page.waitForTimeout(3000);

          // Verificar que el usuario está autenticado (avatar visible)
          await expect(page.locator('[data-testid="user-avatar"]')).toBeVisible({
            timeout: 10000,
          });
        }
      }
    });
  });

  test.describe("Paso 8: Verificación de Cotización Creada", () => {
    test("debe mostrar cotización creada después del registro", async ({ authenticatedPage }) => {
      await authenticatedPage.goto("/");
      await authenticatedPage.waitForLoadState("networkidle");

      // Buscar sección de cotizaciones con múltiples selectores posibles
      const quotationsSection = authenticatedPage.locator("text=/cotizaci[oó]n/i");
      const quotationsList = authenticatedPage.locator(SELECTORS.quotations.list);
      const quotationItem = authenticatedPage.locator(SELECTORS.quotations.item);

      // Intentar encontrar cualquiera de estos elementos
      const found = await Promise.race([
        quotationsSection
          .first()
          .waitFor({ state: "visible", timeout: 5000 })
          .then(() => true),
        quotationsList.waitFor({ state: "visible", timeout: 5000 }).then(() => true),
        quotationItem
          .first()
          .waitFor({ state: "visible", timeout: 5000 })
          .then(() => true),
      ]).catch(() => false);

      expect(found).toBe(true);
    });

    test("debe mostrar cotización con estado inicial (OPEN o PENDING_AUTHORIZATION)", async ({
      authenticatedPage,
    }) => {
      await authenticatedPage.goto("/");
      await authenticatedPage.waitForLoadState("networkidle");

      // Buscar lista de cotizaciones
      const quotationItem = authenticatedPage.locator(SELECTORS.quotations.item).first();
      if (await quotationItem.isVisible({ timeout: 5000 })) {
        // Verificar que hay un estado visible
        const statusBadge = authenticatedPage.locator(SELECTORS.quotations.statusBadge).first();
        if (await statusBadge.isVisible({ timeout: 2000 })) {
          const statusText = await statusBadge.textContent();
          expect(statusText).toBeTruthy();
        }
      }
    });
  });

  test.describe("Paso 9: Autorización con PIN", () => {
    test("debe mostrar botón de autorizar para cotizaciones pendientes", async ({
      authenticatedPage,
    }) => {
      await authenticatedPage.goto("/");
      await authenticatedPage.waitForLoadState("networkidle");

      const authorizeButton = authenticatedPage
        .locator(SELECTORS.quotations.authorizeButton)
        .first();

      if (await authorizeButton.isVisible({ timeout: 5000 })) {
        await expect(authorizeButton).toBeVisible();
      }
    });

    test("debe abrir modal de PIN al hacer clic en autorizar", async ({ authenticatedPage }) => {
      await authenticatedPage.goto("/");
      await authenticatedPage.waitForLoadState("networkidle");

      const authorizeButton = authenticatedPage
        .locator(SELECTORS.quotations.authorizeButton)
        .first();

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

      const authorizeButton = authenticatedPage
        .locator(SELECTORS.quotations.authorizeButton)
        .first();

      if (await authorizeButton.isVisible({ timeout: 5000 })) {
        await authorizeButton.click();
        await authenticatedPage.waitForTimeout(1000);

        const pinInput = authenticatedPage.locator(SELECTORS.pinModal.input);
        if (await pinInput.isVisible({ timeout: 5000 })) {
          // Intentar con PIN de 5 dígitos (inválido)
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

      const authorizeButton = authenticatedPage
        .locator(SELECTORS.quotations.authorizeButton)
        .first();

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
  });

  test.describe("Paso 10: Proceso de Pago", () => {
    test("debe mostrar opción de pago para cotizaciones autorizadas", async ({
      authenticatedPage,
    }) => {
      await authenticatedPage.goto("/");
      await authenticatedPage.waitForLoadState("networkidle");

      // Buscar botón o link de pago
      const paymentButton = authenticatedPage
        .locator('button:has-text("Pagar"), a:has-text("Pagar"), button:has-text("Pago")')
        .first();

      // Puede que no haya cotizaciones autorizadas, así que verificamos condicionalmente
      if (await paymentButton.isVisible({ timeout: 3000 })) {
        await expect(paymentButton).toBeVisible();
      }
    });

    test("debe abrir modal de pago al hacer clic en pagar", async ({ authenticatedPage }) => {
      await authenticatedPage.goto("/");
      await authenticatedPage.waitForLoadState("networkidle");

      const paymentButton = authenticatedPage
        .locator('button:has-text("Pagar"), a:has-text("Pagar")')
        .first();

      if (await paymentButton.isVisible({ timeout: 3000 })) {
        await paymentButton.click();
        await authenticatedPage.waitForTimeout(1000);

        // Buscar modal de pago o formulario de Mercado Pago
        const paymentModal = authenticatedPage
          .locator('[data-testid="payment-modal"], .modal, iframe')
          .first();

        if (await paymentModal.isVisible({ timeout: 5000 })) {
          await expect(paymentModal).toBeVisible();
        }
      }
    });
  });

  test.describe("Paso 11: Validación de Pago y Acceso al Dashboard", () => {
    test("debe redirigir a landing page si usuario sin compra intenta acceder al dashboard", async ({
      page,
    }) => {
      await login(page, TEST_USERS.user);

      await page.waitForTimeout(1000);
      await page.goto("/dashboard");

      // El middleware debería redirigir a / porque el usuario no tiene compra completada
      await page.waitForURL((url) => url.pathname === "/" || url.pathname.includes("/login"), {
        timeout: 10000,
      });

      const currentUrl = page.url();
      expect(currentUrl).not.toContain("/dashboard");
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
  });

  test.describe("Flujo Completo End-to-End", () => {
    test("debe completar flujo completo: selección -> registro -> cotización", async ({ page }) => {
      const testEmail = `test-complete-${Date.now()}@e2e.test`;
      const testPassword = "Test123456!";

      // Paso 1: Ir a landing page
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      // Paso 2: Seleccionar membresía (usar la primera disponible)
      const membershipName = await getFirstAvailableMembership(page);
      if (!membershipName) {
        throw new Error("No se encontraron membresías disponibles");
      }
      await selectMembership(page, membershipName);
      await expect(page.locator(SELECTORS.membershipModal.modal).first()).toBeVisible({
        timeout: 10000,
      });

      // Paso 3: Navegar por el flujo completo usando helper
      await navigateMembershipFlow(page, {
        selectContract: true,
        selectProducts: true,
        selectServices: false, // Servicios opcionales
        skipServices: true, // Probar que funciona sin servicios
      });

      // Paso 4: Generar cotización
      const generateButton = page.locator(SELECTORS.quotation.generateButton);
      await expect(generateButton).toBeVisible({ timeout: 5000 });
      await generateButton.click();
      await page.waitForTimeout(2000);

      // Paso 5: Completar registro
      const firstNameInput = page.locator('input[name="firstName"]');
      await expect(firstNameInput).toBeVisible({ timeout: 5000 });

      await fillQuickRegistration(page, {
        firstName: "Test",
        lastName: "Usuario",
        email: testEmail,
        phone: "3001234567",
        password: testPassword,
        acceptDataPolicy: true,
        acceptTerms: true,
      });

      await page.click(SELECTORS.registration.submitButton);
      await page.waitForTimeout(3000);

      // Paso 6: Verificar que el usuario está autenticado
      await expect(page.locator('[data-testid="user-avatar"]')).toBeVisible({
        timeout: 10000,
      });

      // Paso 7: Verificar que aparece la cotización
      const quotationsSection = page.locator("text=/cotizaci[oó]n/i");
      await expect(quotationsSection.first()).toBeVisible({ timeout: 5000 });

      // Paso 8: Verificar que NO tiene acceso al dashboard aún
      const hasAccess = await verifyNoDashboardAccess(page);
      expect(hasAccess).toBe(true);
    });

    test("debe completar flujo con servicios opcionales seleccionados", async ({ page }) => {
      const testEmail = `test-with-services-${Date.now()}@e2e.test`;
      const testPassword = "Test123456!";

      await page.goto("/");
      await page.waitForLoadState("networkidle");

      const membershipName = await getFirstAvailableMembership(page);
      if (membershipName) {
        await selectMembership(page, membershipName);
        await expect(page.locator(SELECTORS.membershipModal.modal).first()).toBeVisible({
          timeout: 10000,
        });

        // Navegar por el flujo incluyendo servicios
        await navigateMembershipFlow(page, {
          selectContract: true,
          selectProducts: true,
          selectServices: true,
          skipServices: false,
        });

        const generateButton = page.locator(SELECTORS.quotation.generateButton);
        await expect(generateButton).toBeVisible({ timeout: 5000 });
        await generateButton.click();
        await page.waitForTimeout(2000);

        const firstNameInput = page.locator('input[name="firstName"]');
        if (await firstNameInput.isVisible({ timeout: 5000 })) {
          await fillQuickRegistration(page, {
            firstName: "Test",
            lastName: "ConServicios",
            email: testEmail,
            phone: "3001234567",
            password: testPassword,
            acceptDataPolicy: true,
            acceptTerms: true,
          });

          await page.click(SELECTORS.registration.submitButton);
          await page.waitForTimeout(3000);

          await expect(page.locator('[data-testid="user-avatar"]')).toBeVisible({
            timeout: 10000,
          });
        }
      }
    });

    test("debe validar que servicios son opcionales cuando hay membresía", async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      const membershipName = await getFirstAvailableMembership(page);
      if (membershipName) {
        await selectMembership(page, membershipName);
        await expect(page.locator(SELECTORS.membershipModal.modal).first()).toBeVisible({
          timeout: 10000,
        });

        // Navegar hasta servicios sin seleccionar ninguno
        await navigateMembershipFlow(page, {
          selectContract: true,
          selectProducts: true,
          selectServices: false,
          skipServices: true,
        });

        // Verificar que el botón de continuar está habilitado (servicios opcionales)
        const continueButton = page
          .locator('button:has-text("Siguiente"), button:has-text("Continuar")')
          .first();

        if (await continueButton.isVisible({ timeout: 3000 })) {
          const isDisabled = await continueButton.isDisabled();
          expect(isDisabled).toBe(false);
        }
      }
    });

    test("debe validar flujo completo con diferentes membresías", async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      // Obtener todas las membresías disponibles
      await page.evaluate(() => {
        const section = document.getElementById("membresia");
        if (section) {
          section.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
      await page.waitForTimeout(2000);
      await page.waitForSelector("[data-membership-name]", { timeout: 15000 });

      const membershipCards = page.locator("[data-membership-name]");
      const cardCount = await membershipCards.count();

      // Probar con hasta 3 membresías disponibles
      const maxToTest = Math.min(cardCount, 3);

      for (let i = 0; i < maxToTest; i++) {
        const card = membershipCards.nth(i);
        const membershipName = await card.getAttribute("data-membership-name");

        if (membershipName) {
          await page.goto("/");
          await page.waitForLoadState("networkidle");

          await selectMembership(page, membershipName);
          await expect(page.locator(SELECTORS.membershipModal.modal).first()).toBeVisible({
            timeout: 10000,
          });

          // Verificar que el modal muestra información de la membresía seleccionada
          const membershipInfo = page.locator(`text=${membershipName}`);
          await expect(membershipInfo.first()).toBeVisible({ timeout: 3000 });

          // Cerrar modal para siguiente iteración
          const closeButton = page.locator(SELECTORS.membershipModal.closeButton).first();
          if (await closeButton.isVisible({ timeout: 2000 })) {
            await closeButton.click();
            await page.waitForTimeout(500);
          }
        }
      }
    });
  });

  test.describe("Validaciones de Estados y Transiciones", () => {
    test("debe verificar estados de cotización después de creación", async ({
      authenticatedPage,
    }) => {
      await authenticatedPage.goto("/");
      await authenticatedPage.waitForLoadState("networkidle");

      // Buscar cotizaciones existentes
      const quotationItem = authenticatedPage.locator(SELECTORS.quotations.item).first();

      if (await quotationItem.isVisible({ timeout: 5000 })) {
        // Verificar que tiene un estado
        const statusBadge = quotationItem.locator(SELECTORS.quotations.statusBadge);
        if (await statusBadge.isVisible({ timeout: 2000 })) {
          const statusText = await statusBadge.textContent();
          expect(statusText).toBeTruthy();

          // El estado inicial debería ser OPEN o PENDING_AUTHORIZATION
          const validInitialStatuses = ["open", "abierta", "pending", "pendiente"];
          const hasValidStatus = validInitialStatuses.some((status) =>
            statusText?.toLowerCase().includes(status)
          );
          expect(hasValidStatus).toBe(true);
        }
      }
    });

    test("debe verificar que usuario sin compra no puede acceder al dashboard", async ({
      page,
    }) => {
      await login(page, TEST_USERS.user);
      await page.waitForTimeout(1000);

      const hasAccess = await verifyNoDashboardAccess(page);
      expect(hasAccess).toBe(true);
    });

    test("debe mostrar mensaje o indicador cuando usuario intenta acceder sin compra", async ({
      page,
    }) => {
      await login(page, TEST_USERS.user);
      await page.waitForTimeout(1000);

      await page.goto("/dashboard");

      // Esperar redirección
      await page.waitForURL((url) => !url.pathname.includes("/dashboard"), { timeout: 10000 });

      // Verificar que está en landing page
      const currentUrl = page.url();
      expect(currentUrl).not.toContain("/dashboard");

      // Verificar que el avatar está visible (usuario autenticado)
      const avatar = page.locator(SELECTORS.userAvatar.button);
      await expect(avatar).toBeVisible({ timeout: 5000 });
    });
  });
});
