import { Page } from "@playwright/test";
import { SELECTORS } from "./selectors";

export interface QuotationTestData {
  membershipPlan: string;
  contractPlan?: string;
  products?: string[];
  services?: string[];
}

/**
 * Obtiene el nombre de la primera membresía disponible
 */
export async function getFirstAvailableMembership(page: Page): Promise<string | null> {
  // Asegurarse de que la página está cargada
  await page.waitForLoadState("networkidle", { timeout: 30000 }).catch(() => {});
  
  // Asegurarse de que la sección de membresía esté visible
  const membershipSection = page.locator(SELECTORS.landingPage.membershipSection);
  let isVisible = await membershipSection.isVisible({ timeout: 2000 }).catch(() => false);
  
  if (!isVisible) {
    // Intentar hacer scroll para activar lazy loading
    await page.evaluate(() => {
      const section = document.getElementById("membresia");
      if (section) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        window.scrollTo(0, document.body.scrollHeight / 2);
      }
    });
    await page.waitForTimeout(3000);
    
    // Esperar a que la sección sea visible con múltiples intentos
    for (let i = 0; i < 3; i++) {
      isVisible = await membershipSection.isVisible({ timeout: 5000 }).catch(() => false);
      if (isVisible) break;
      await page.waitForTimeout(2000);
    }
    
    if (!isVisible) {
      // Si aún no es visible, intentar buscar directamente las tarjetas
      const cards = page.locator('[data-membership-name]');
      const cardCount = await cards.count();
      if (cardCount > 0) {
        const firstCard = cards.first();
        return await firstCard.getAttribute("data-membership-name");
      }
      return null;
    }
  }

  // Esperar a que las tarjetas se carguen con múltiples intentos
  let cardCount = 0;
  for (let i = 0; i < 5; i++) {
    try {
      await page.waitForSelector('[data-membership-name]', { timeout: 5000 });
      const cards = page.locator('[data-membership-name]');
      cardCount = await cards.count();
      if (cardCount > 0) break;
    } catch {
      await page.waitForTimeout(2000);
    }
  }
  
  if (cardCount === 0) {
    return null;
  }

  await page.waitForTimeout(1000);
  const firstCard = page.locator('[data-membership-name]').first();
  return await firstCard.getAttribute("data-membership-name");
}

/**
 * Selecciona una membresía en la landing page
 */
export async function selectMembership(page: Page, planName: string) {
  // Asegurarse de que la página está cargada
  await page.waitForLoadState("networkidle", { timeout: 30000 }).catch(() => {});
  
  // Asegurarse de que la sección de membresía esté visible (puede estar lazy-loaded)
  const membershipSection = page.locator(SELECTORS.landingPage.membershipSection);
  let isVisible = await membershipSection.isVisible({ timeout: 2000 }).catch(() => false);
  
  if (!isVisible) {
    // Hacer scroll para activar lazy loading
    await page.evaluate(() => {
      const section = document.getElementById("membresia");
      if (section) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        window.scrollTo(0, document.body.scrollHeight / 2);
      }
    });
    await page.waitForTimeout(3000);
    
    // Esperar con múltiples intentos
    for (let i = 0; i < 3; i++) {
      isVisible = await membershipSection.isVisible({ timeout: 5000 }).catch(() => false);
      if (isVisible) break;
      await page.waitForTimeout(2000);
    }
  }

  // Esperar a que las tarjetas de membresía se carguen (pueden venir de API)
  // Esperar a que al menos una tarjeta esté presente con múltiples intentos
  let cardFound = false;
  for (let i = 0; i < 5; i++) {
    try {
      await page.waitForSelector('[data-membership-name]', { timeout: 5000 });
      const cards = page.locator('[data-membership-name]');
      const count = await cards.count();
      if (count > 0) {
        cardFound = true;
        break;
      }
    } catch {
      await page.waitForTimeout(2000);
    }
  }
  
  if (!cardFound) {
    throw new Error("No se encontraron tarjetas de membresía después de múltiples intentos");
  }
  
  await page.waitForTimeout(1000); // Dar tiempo adicional para que todas las tarjetas se rendericen

  // Intentar encontrar la tarjeta con el nombre exacto o similar
  const membershipCard = page.locator(SELECTORS.landingPage.membershipCard(planName));
  const cardExists = await membershipCard.count() > 0;

  if (!cardExists) {
    // Si no existe con el nombre exacto, buscar por nombre parcial (case insensitive)
    const allCards = page.locator('[data-membership-name]');
    const cardCount = await allCards.count();
    
    for (let i = 0; i < cardCount; i++) {
      const card = allCards.nth(i);
      const cardName = await card.getAttribute("data-membership-name");
      if (cardName && cardName.toLowerCase().includes(planName.toLowerCase())) {
        await card.waitFor({ state: "visible", timeout: 15000 });
        await card.scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);
        await card.click();
        await page.waitForSelector(SELECTORS.membershipModal.modal, { timeout: 15000 });
        return;
      }
    }
    
    // Si no se encuentra ninguna coincidencia, usar la primera disponible
    const firstCard = allCards.first();
    await firstCard.waitFor({ state: "visible", timeout: 15000 });
    await firstCard.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await firstCard.click();
    await page.waitForSelector(SELECTORS.membershipModal.modal, { timeout: 15000 });
    return;
  }

  await membershipCard.waitFor({ state: "visible", timeout: 15000 });
  await membershipCard.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500); // Pequeña pausa para asegurar que el elemento está listo
  await membershipCard.click();
  await page.waitForSelector(SELECTORS.membershipModal.modal, { timeout: 15000 });
}

/**
 * Navega por las tabs del modal de membresía
 */
export async function navigateMembershipTabs(
  page: Page,
  tabs: ("membership" | "contract" | "products" | "services" | "quotation")[]
) {
  for (const tab of tabs) {
    const tabButton = page.locator(`button[role="tab"]:has-text("${tab}")`);
    if (await tabButton.isVisible()) {
      await tabButton.click();
      await page.waitForTimeout(500);
    }
  }
}

/**
 * Completa el formulario de registro rápido
 */
export async function fillQuickRegistration(
  page: Page,
  data: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    password: string;
    acceptDataPolicy?: boolean;
    acceptTerms?: boolean;
    acceptMarketing?: boolean;
  }
) {
  await page.fill('input[name="firstName"]', data.firstName);
  await page.fill('input[name="lastName"]', data.lastName);
  await page.fill('input[name="email"]', data.email);
  await page.fill('input[name="phone"]', data.phone);
  await page.fill(SELECTORS.registration.passwordInput, data.password);
  await page.fill(SELECTORS.registration.confirmPasswordInput, data.password);

  if (data.acceptDataPolicy !== false) {
    await page.check(SELECTORS.registration.dataPolicyCheckbox);
  }
  if (data.acceptTerms !== false) {
    await page.check(SELECTORS.registration.termsCheckbox);
  }
  if (data.acceptMarketing) {
    await page.check(SELECTORS.registration.marketingCheckbox);
  }
}

/**
 * Genera una cotización completa desde la landing page
 */
export async function generateQuotation(
  page: Page,
  quotationData: QuotationTestData & {
    userData?: {
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
      password: string;
    };
  }
) {
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  await selectMembership(page, quotationData.membershipPlan);

  if (quotationData.contractPlan) {
    await navigateMembershipTabs(page, ["contract"]);
    await page.waitForTimeout(500);
  }

  if (quotationData.products && quotationData.products.length > 0) {
    await navigateMembershipTabs(page, ["products"]);
    await page.waitForTimeout(500);
  }

  await navigateMembershipTabs(page, ["services", "quotation"]);

  const generateButton = page.locator(SELECTORS.quotation.generateButton);
  await generateButton.click();

  if (quotationData.userData) {
    await page.waitForTimeout(1000);
    await fillQuickRegistration(page, quotationData.userData);
    await page.click(SELECTORS.registration.submitButton);
    await page.waitForTimeout(2000);
  }
}

