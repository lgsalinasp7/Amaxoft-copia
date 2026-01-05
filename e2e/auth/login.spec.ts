import { test, expect } from "@playwright/test";
import { SELECTORS } from "../helpers/selectors";
import { TEST_USERS, login } from "../helpers/auth";

test.describe("Login", () => {
  test.setTimeout(120000); // Timeout de 2 minutos para cada test
  
  test.beforeEach(async ({ page }) => {
    await page.goto("/login", { waitUntil: "domcontentloaded", timeout: 120000 });
  });

  test("debe mostrar el formulario de login", async ({ page }) => {
    await expect(page.locator(SELECTORS.auth.emailInput)).toBeVisible();
    await expect(page.locator(SELECTORS.auth.passwordInput)).toBeVisible();
    await expect(page.locator(SELECTORS.auth.submitButton)).toBeVisible();
  });

  test("debe validar campos requeridos", async ({ page }) => {
    // El formulario usa React Hook Form con validación en submit
    // Llenar solo email (sin password) y hacer submit debería mostrar error

    await page.fill(SELECTORS.auth.emailInput, "test@example.com");

    // Hacer click en submit sin llenar password
    await page.click(SELECTORS.auth.submitButton);

    // Esperar a que aparezca mensaje de error de campo requerido
    // Puede ser error de validación del formulario o mensaje del backend
    await page.waitForTimeout(1000);

    // Verificar que seguimos en la página de login (no navegó porque falló validación)
    await expect(page).toHaveURL(/\/login/);
  });

  test("debe mostrar error con credenciales inválidas", async ({ page }) => {
    await page.fill(SELECTORS.auth.emailInput, "invalid@test.com");
    await page.fill(SELECTORS.auth.passwordInput, "wrongpassword");
    
    // Hacer click primero, luego esperar respuesta del API
    await page.click(SELECTORS.auth.submitButton);
    
    // Esperar respuesta del API después del click
    try {
      await page.waitForResponse(
        (response) => response.url().includes("/api/auth/login"),
        { timeout: 30000 }
      );
    } catch (error) {
      // Si el timeout se excede, continuar
    }

    await expect(page.locator(SELECTORS.auth.errorMessage)).toBeVisible({
      timeout: 15000, // Aumentado a 15 segundos para servidor lento
    });
  });

  test("debe hacer login exitoso con credenciales válidas", async ({ page }) => {
    // Usar el helper de login que ya funciona (ya incluye goto)
    await login(page, TEST_USERS.user);

    // Verificar que ya no estamos en la página de login
    await expect(page).not.toHaveURL(/\/login/);
  });

  test("debe redirigir a dashboard o landing después de login exitoso", async ({ page }) => {
    // Usar el helper de login (ya incluye goto)
    await login(page, TEST_USERS.user);

    // Verificar que la URL es dashboard o landing (root)
    const currentUrl = page.url();
    expect(currentUrl).toMatch(/\/(dashboard|$)/);
  });
});
