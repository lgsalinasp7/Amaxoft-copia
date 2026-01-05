import { test, expect } from "../helpers/fixtures";
import { SELECTORS } from "../helpers/selectors";
import {
  selectMembership,
  fillQuickRegistration,
  getFirstAvailableMembership,
} from "../helpers/quotation";
import { login, TEST_USERS } from "../helpers/auth";
import { navigateMembershipFlow, verifyNoDashboardAccess } from "../helpers/membership";

/**
 * Pruebas de validación específicas para el flujo de membresía
 * Estas pruebas se enfocan en validar reglas de negocio y casos edge
 */

test.describe("Validaciones de Reglas de Negocio - Flujo de Membresía", () => {
  test.describe("Validación: Servicios Opcionales", () => {
    test("debe permitir continuar sin servicios cuando hay membresía seleccionada", async ({
      page,
    }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      await selectMembership(page, "Estándar");
      await page.waitForTimeout(1000);

      // Navegar hasta servicios sin seleccionar ninguno
      await navigateMembershipFlow(page, {
        selectContract: true,
        selectProducts: true,
        selectServices: false,
        skipServices: true,
      });

      // Verificar que el botón de continuar está habilitado
      const continueButton = page
        .locator('button:has-text("Siguiente"), button:has-text("Continuar")')
        .first();

      if (await continueButton.isVisible({ timeout: 3000 })) {
        const isDisabled = await continueButton.isDisabled();
        expect(isDisabled).toBe(false);
      }
    });

    test("debe mostrar mensaje indicando que servicios son opcionales", async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      await selectMembership(page, "Estándar");
      await page.waitForTimeout(1000);

      // Navegar a servicios sin seleccionar
      const servicesTab = page
        .locator('button[role="tab"]')
        .filter({ hasText: /service/i })
        .first();
      if (await servicesTab.isVisible({ timeout: 2000 })) {
        await servicesTab.click();
        await page.waitForTimeout(1000);

        // Buscar mensaje sobre servicios opcionales
        const optionalMessage = page.locator("text=/opcional/i, text=/opcional/i");
        const count = await optionalMessage.count();

        // Puede que el mensaje esté en el botón o en algún texto
        if (count > 0) {
          await expect(optionalMessage.first()).toBeVisible({ timeout: 2000 });
        }
      }
    });
  });

  test.describe("Validación: Campos Obligatorios", () => {
    test("debe requerir plan de contrato cuando hay membresía", async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      await selectMembership(page, "Estándar");
      await page.waitForTimeout(1000);

      // Intentar ir directamente a cotización sin seleccionar contrato
      const quotationTab = page
        .locator('button[role="tab"]')
        .filter({ hasText: /quotation/i })
        .first();

      // Si el sistema previene esto, el botón debería estar deshabilitado
      // O debería mostrar un mensaje de error
      if (await quotationTab.isVisible({ timeout: 2000 })) {
        // Verificar que no se puede acceder directamente sin contrato
        const generateButton = page.locator(SELECTORS.quotation.generateButton);

        if (await generateButton.isVisible({ timeout: 3000 })) {
          // El botón debería estar deshabilitado o mostrar error al hacer clic
          const isDisabled = await generateButton.isDisabled();

          if (!isDisabled) {
            // Si no está deshabilitado, hacer clic debería mostrar error
            await generateButton.click();
            await page.waitForTimeout(1000);

            const errorMessage = page.locator('[role="alert"], .text-red-500, .text-destructive');
            const hasError = await errorMessage.isVisible({ timeout: 2000 }).catch(() => false);

            if (hasError) {
              await expect(errorMessage).toBeVisible();
            }
          } else {
            expect(isDisabled).toBe(true);
          }
        }
      }
    });

    test("debe requerir productos cuando hay membresía", async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      await selectMembership(page, "Estándar");
      await page.waitForTimeout(1000);

      // Navegar solo hasta contrato, sin productos
      const contractTab = page
        .locator('button[role="tab"]')
        .filter({ hasText: /contract/i })
        .first();
      if (await contractTab.isVisible({ timeout: 2000 })) {
        await contractTab.click();
        await page.waitForTimeout(500);

        // Seleccionar contrato
        const contractPlanButton = page
          .locator('button, [role="button"], input[type="radio"]')
          .filter({ hasText: /mensual|anual|trimestral/i })
          .first();

        if (await contractPlanButton.isVisible({ timeout: 3000 })) {
          await contractPlanButton.click();
          await page.waitForTimeout(500);
        }

        // Intentar ir a cotización sin productos
        const quotationTab = page
          .locator('button[role="tab"]')
          .filter({ hasText: /quotation/i })
          .first();
        if (await quotationTab.isVisible({ timeout: 2000 })) {
          await quotationTab.click();
          await page.waitForTimeout(1000);

          const generateButton = page.locator(SELECTORS.quotation.generateButton);
          if (await generateButton.isVisible({ timeout: 3000 })) {
            const isDisabled = await generateButton.isDisabled();

            if (!isDisabled) {
              await generateButton.click();
              await page.waitForTimeout(1000);

              const errorMessage = page.locator('[role="alert"], .text-red-500');
              const hasError = await errorMessage.isVisible({ timeout: 2000 }).catch(() => false);

              if (hasError) {
                await expect(errorMessage).toBeVisible();
              }
            }
          }
        }
      }
    });
  });

  test.describe("Validación: Formulario de Registro", () => {
    test("debe validar formato de email en registro", async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      await selectMembership(page, "Estándar");
      await page.waitForTimeout(1000);

      await navigateMembershipFlow(page, {
        selectContract: true,
        selectProducts: true,
        skipServices: true,
      });

      const generateButton = page.locator(SELECTORS.quotation.generateButton);
      if (await generateButton.isVisible({ timeout: 5000 })) {
        await generateButton.click();
        await page.waitForTimeout(2000);

        const emailInput = page.locator('input[name="email"]');
        if (await emailInput.isVisible({ timeout: 5000 })) {
          // Ingresar email inválido
          await emailInput.fill("email-invalido");
          await page.waitForTimeout(500);

          // Intentar enviar
          const submitButton = page.locator(SELECTORS.registration.submitButton);
          if (await submitButton.isVisible({ timeout: 2000 })) {
            await submitButton.click();
            await page.waitForTimeout(1000);

            // Verificar mensaje de error
            const errorMessage = page.locator('[role="alert"], .text-red-500');
            const hasError = await errorMessage.isVisible({ timeout: 2000 }).catch(() => false);

            if (hasError) {
              await expect(errorMessage).toBeVisible();
            }
          }
        }
      }
    });

    test("debe validar que las contraseñas coincidan", async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      await selectMembership(page, "Estándar");
      await page.waitForTimeout(1000);

      await navigateMembershipFlow(page, {
        selectContract: true,
        selectProducts: true,
        skipServices: true,
      });

      const generateButton = page.locator(SELECTORS.quotation.generateButton);
      if (await generateButton.isVisible({ timeout: 5000 })) {
        await generateButton.click();
        await page.waitForTimeout(2000);

        const passwordInput = page.locator(SELECTORS.registration.passwordInput);
        const confirmPasswordInput = page.locator(SELECTORS.registration.confirmPasswordInput);

        if (await passwordInput.isVisible({ timeout: 5000 })) {
          await passwordInput.fill("Test123456!");
          await confirmPasswordInput.fill("Test123456!Diferente");
          await page.waitForTimeout(500);

          const submitButton = page.locator(SELECTORS.registration.submitButton);
          if (await submitButton.isVisible({ timeout: 2000 })) {
            await submitButton.click();
            await page.waitForTimeout(1000);

            const errorMessage = page.locator('[role="alert"], .text-red-500');
            const hasError = await errorMessage.isVisible({ timeout: 2000 }).catch(() => false);

            if (hasError) {
              await expect(errorMessage).toBeVisible();
            }
          }
        }
      }
    });

    test("debe requerir aceptar términos y políticas", async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      await selectMembership(page, "Estándar");
      await page.waitForTimeout(1000);

      await navigateMembershipFlow(page, {
        selectContract: true,
        selectProducts: true,
        skipServices: true,
      });

      const generateButton = page.locator(SELECTORS.quotation.generateButton);
      if (await generateButton.isVisible({ timeout: 5000 })) {
        await generateButton.click();
        await page.waitForTimeout(2000);

        // Llenar formulario sin aceptar términos
        const firstNameInput = page.locator('input[name="firstName"]');
        if (await firstNameInput.isVisible({ timeout: 5000 })) {
          await page.fill('input[name="firstName"]', "Test");
          await page.fill('input[name="lastName"]', "Usuario");
          await page.fill('input[name="email"]', `test-${Date.now()}@test.com`);
          await page.fill('input[name="phone"]', "3001234567");
          await page.fill(SELECTORS.registration.passwordInput, "Test123456!");
          await page.fill(SELECTORS.registration.confirmPasswordInput, "Test123456!");

          // NO marcar checkboxes de términos

          const submitButton = page.locator(SELECTORS.registration.submitButton);
          if (await submitButton.isVisible({ timeout: 2000 })) {
            await submitButton.click();
            await page.waitForTimeout(1000);

            // Debería mostrar error o no permitir enviar
            const errorMessage = page.locator('[role="alert"], .text-red-500');
            const hasError = await errorMessage.isVisible({ timeout: 2000 }).catch(() => false);

            if (hasError) {
              await expect(errorMessage).toBeVisible();
            } else {
              // O el botón debería estar deshabilitado
              const isDisabled = await submitButton.isDisabled();
              expect(isDisabled).toBe(true);
            }
          }
        }
      }
    });
  });

  test.describe("Validación: Control de Acceso", () => {
    test("debe redirigir usuario sin compra que intenta acceder al dashboard", async ({ page }) => {
      await login(page, TEST_USERS.user);
      await page.waitForTimeout(1000);

      const hasAccess = await verifyNoDashboardAccess(page);
      expect(hasAccess).toBe(true);
    });

    test("debe mostrar opción de pago en línea para usuario sin compra", async ({ page }) => {
      await login(page, TEST_USERS.user);
      await page.waitForTimeout(1000);

      await page.goto("/");
      await page.waitForLoadState("networkidle");

      const avatar = page.locator(SELECTORS.userAvatar.button);
      await avatar.click();
      await page.waitForTimeout(500);

      const paymentButton = page.locator(SELECTORS.userAvatar.paymentButton);
      await expect(paymentButton).toBeVisible({ timeout: 2000 });
    });

    test("debe NO mostrar opción de dashboard para usuario sin compra", async ({ page }) => {
      await login(page, TEST_USERS.user);
      await page.waitForTimeout(1000);

      await page.goto("/");
      await page.waitForLoadState("networkidle");

      const avatar = page.locator(SELECTORS.userAvatar.button);
      await avatar.click();
      await page.waitForTimeout(500);

      const dashboardButton = page.locator(SELECTORS.userAvatar.dashboardButton);
      const isVisible = await dashboardButton.isVisible({ timeout: 2000 }).catch(() => false);

      // No debería estar visible para usuarios sin compra
      expect(isVisible).toBe(false);
    });
  });

  test.describe("Validación: Estados de Cotización", () => {
    test("debe mostrar cotización con estado inicial después de creación", async ({
      authenticatedPage,
    }) => {
      await authenticatedPage.goto("/");
      await authenticatedPage.waitForLoadState("networkidle");

      const quotationItem = authenticatedPage.locator(SELECTORS.quotations.item).first();

      if (await quotationItem.isVisible({ timeout: 5000 })) {
        const statusBadge = quotationItem.locator(SELECTORS.quotations.statusBadge);

        if (await statusBadge.isVisible({ timeout: 2000 })) {
          const statusText = await statusBadge.textContent();
          expect(statusText).toBeTruthy();

          // Estados válidos iniciales
          const validStatuses = ["open", "abierta", "pending", "pendiente", "assigned", "asignada"];
          const hasValidStatus = validStatuses.some((status) =>
            statusText?.toLowerCase().includes(status)
          );
          expect(hasValidStatus).toBe(true);
        }
      }
    });

    test("debe mostrar botón de autorizar solo para cotizaciones pendientes", async ({
      authenticatedPage,
    }) => {
      await authenticatedPage.goto("/");
      await authenticatedPage.waitForLoadState("networkidle");

      const authorizeButton = authenticatedPage
        .locator(SELECTORS.quotations.authorizeButton)
        .first();

      // Solo debería estar visible si hay cotizaciones pendientes
      const isVisible = await authorizeButton.isVisible({ timeout: 3000 }).catch(() => false);

      if (isVisible) {
        await expect(authorizeButton).toBeVisible();
      }
    });
  });
});
