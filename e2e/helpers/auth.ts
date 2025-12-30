import { Page } from "@playwright/test";

export interface LoginCredentials {
  email: string;
  password: string;
}

export const TEST_USERS = {
  admin: {
    email: process.env.E2E_ADMIN_EMAIL || "admin@test.com",
    password: process.env.E2E_ADMIN_PASSWORD || "admin123",
  },
  user: {
    email: process.env.E2E_USER_EMAIL || "user@test.com",
    password: process.env.E2E_USER_PASSWORD || "user123",
  },
} as const;

export async function login(page: Page, credentials: LoginCredentials) {
  await page.goto("/login");
  await page.waitForLoadState("networkidle");

  await page.fill('input[name="email"]', credentials.email);
  await page.fill('input[name="password"]', credentials.password);
  await page.click('button[type="submit"]');

  await page.waitForURL((url) => !url.pathname.includes("/login"), {
    timeout: 10000,
  });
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

