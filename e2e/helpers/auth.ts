import { Page } from "@playwright/test";
import { SELECTORS } from "./selectors";

export interface LoginCredentials {
  email: string;
  password: string;
}

export const TEST_USERS = {
  admin: {
    email: process.env.E2E_ADMIN_EMAIL || "admin@amaxoft.com",
    password: process.env.E2E_ADMIN_PASSWORD || "password123",
  },
  user: {
    email: process.env.E2E_USER_EMAIL || "visitante@amaxoft.com",
    password: process.env.E2E_USER_PASSWORD || "password123",
  },
} as const;

export async function login(page: Page, credentials: LoginCredentials, retries = 3) {
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      await page.goto("/login");
      await page.waitForLoadState("domcontentloaded");

      // Llenar los campos de email y password
      await page.fill('input[name="email"]', credentials.email);
      await page.fill('input[name="password"]', credentials.password);

      // Esperar respuesta del API después del click (puede tardar si el servidor está lento)
      const responsePromise = page.waitForResponse(
        (response) => response.url().includes("/api/auth/login"),
        { timeout: 60000 }
      );

      // Hacer click en el botón de submit (React Hook Form se encargará del submit)
      await page.click('button[type="submit"]');

      // Esperar la respuesta del API
      const response = await responsePromise;
      
      // Manejar rate limiting
      if (response.status() === 429) {
        const responseBody = await response.json().catch(() => ({}));
        const retryAfter = (responseBody as any)?.retryAfter || 1800; // Default 30 minutos
        
        if (attempt < retries - 1) {
          // Esperar un poco antes de reintentar (mínimo 2 segundos)
          const waitTime = Math.min(retryAfter * 1000, 5000);
          await page.waitForTimeout(waitTime);
          continue;
        } else {
          throw new Error(`Login API rate limited after ${retries} attempts. Retry after ${retryAfter}s`);
        }
      }
      
      // Verificar que la respuesta sea exitosa
      if (response.status() !== 200) {
        const responseBody = await response.json().catch(() => ({}));
        throw new Error(`Login API failed with status ${response.status()}: ${JSON.stringify(responseBody)}`);
      }
      
      // Si llegamos aquí, el login fue exitoso
      break;
    } catch (error: any) {
      if (attempt === retries - 1) {
        throw error;
      }
      // Esperar un poco antes de reintentar
      await page.waitForTimeout(2000);
    }
  }

  // Esperar a que aparezca el toast de éxito o verificar errores
  const toastSuccess = page.locator('text=¡Bienvenido de nuevo!');
  const errorMessage = page.locator(SELECTORS.auth.errorMessage);
  
  // Esperar toast de éxito o error
  await Promise.race([
    toastSuccess.waitFor({ timeout: 15000 }).catch(() => null),
    errorMessage.waitFor({ timeout: 15000 }).catch(() => null),
  ]);

  // Verificar que no hay errores de login
  const hasError = await errorMessage.isVisible({ timeout: 3000 }).catch(() => false);
  
  if (hasError) {
    const errorText = await errorMessage.textContent();
    // Solo lanzar error si hay texto de error real (no elementos vacíos)
    if (errorText && errorText.trim().length > 0) {
      throw new Error(`Login failed: ${errorText}`);
    }
  }

  // El componente usa setTimeout de 1 segundo + checkAuth antes de redirigir
  // Usar waitForURL que es más robusto que waitForFunction
  try {
    await page.waitForURL(
      (url) => !url.pathname.includes("/login"),
      {
        timeout: 60000,
        waitUntil: "domcontentloaded",
      }
    );
  } catch (error) {
    // Si waitForURL falla, verificar si el avatar aparece (indicador de login exitoso)
    const avatar = page.locator('[data-testid="user-avatar"]');
    const avatarVisible = await avatar.isVisible({ timeout: 15000 }).catch(() => false);
    
    const currentUrl = page.url();
    
    if (currentUrl.includes("/login") && !avatarVisible) {
      throw new Error(`Login navigation failed: Still on login page after timeout. Current URL: ${currentUrl}`);
    }
    // Si no estamos en /login o el avatar es visible, considerar éxito
  }
}

export async function logout(page: Page) {
  const avatarButton = page.locator('[data-testid="user-avatar"]');
  if (await avatarButton.isVisible()) {
    await avatarButton.click();
    const logoutButton = page.locator('button:has-text("Cerrar sesión")');
    await logoutButton.click();
    await page.waitForURL((url) => url.pathname === "/");
  }
}

export async function isAuthenticated(page: Page): Promise<boolean> {
  const avatar = page.locator('[data-testid="user-avatar"]');
  return await avatar.isVisible().catch(() => false);
}
