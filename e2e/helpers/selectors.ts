export const SELECTORS = {
  // Landing Page
  landingPage: {
    hero: '[data-testid="hero-carousel"]',
    loginButton: '[data-testid="login-button"]',
    registerButton: 'a[href="/register"]',
    membershipSection: '[data-testid="membership-section"]',
    membershipCard: (planName: string) => {
      // Usar data-membership-name que tiene el nombre exacto, más confiable que normalizar
      return `[data-membership-name="${planName}"]`;
    },
  },

  // Auth
  auth: {
    emailInput: 'input[name="email"]',
    passwordInput: 'input[name="password"]',
    submitButton: 'button[type="submit"]',
    errorMessage: '[role="alert"]',
  },

  // Registration Modal
  registration: {
    modal: '[data-testid="quick-registration-modal"]',
    emailInput: 'input[name="email"]',
    passwordInput: '[data-testid="registration-password"]',
    confirmPasswordInput: '[data-testid="registration-confirm-password"]',
    dataPolicyCheckbox: '[data-testid="checkbox-data-policy"]',
    termsCheckbox: '[data-testid="checkbox-terms"]',
    marketingCheckbox: '[data-testid="checkbox-marketing"]',
    submitButton: '[data-testid="submit-registration"]',
    closeButton: 'button[aria-label="Close"]',
  },

  // Membership Modal
  membershipModal: {
    modal: '[data-testid="membership-modal"]',
    closeButton: 'button[aria-label="Close"]',
    tab: (tabName: string) => `button[role="tab"]:has-text("${tabName}")`,
    continueButton: 'button:has-text("Continuar")',
    backButton: 'button:has-text("Atrás")',
  },

  // Quotation Tab
  quotation: {
    generateButton: 'button:has-text("Generar Cotización")',
    summary: '[data-testid="quotation-summary"]',
    pricing: '[data-testid="quotation-pricing"]',
    successMessage: "text=Cotización generada",
  },

  // PIN Modal
  pinModal: {
    modal: '[data-testid="pin-modal"]',
    input: "#pin-input",
    validateButton: 'button:has-text("Validar PIN")',
    closeButton: 'button[aria-label="Close"]',
    errorMessage: '[role="alert"]',
  },

  // Quotations List
  quotations: {
    list: '[data-testid="quotations-list"]',
    item: '[data-testid="quotation-item"]',
    authorizeButton: 'button:has-text("Autorizar")',
    statusBadge: '[data-testid="quotation-status"]',
    payButton: 'button:has-text("Pagar"), a:has-text("Pagar")',
    quotationNumber: '[data-testid="quotation-number"]',
    quotationTotal: '[data-testid="quotation-total"]',
  },

  // Dashboard
  dashboard: {
    sidebar: '[data-testid="dashboard-sidebar"]',
    header: '[data-testid="dashboard-header"]',
    content: '[data-testid="dashboard-content"]',
  },

  // User Avatar
  userAvatar: {
    button: '[data-testid="user-avatar"]',
    menu: '[data-testid="user-menu"]',
    logoutButton: 'button:has-text("Cerrar sesión")',
    dashboardButton: 'a:has-text("Dashboard")',
    paymentButton: 'a:has-text("Pago en Línea")',
  },

  // Payment Modal
  paymentModal: {
    modal: '[data-testid="payment-modal"]',
    mercadoPagoIframe: 'iframe[src*="mercadopago"], iframe[src*="mercadolibre"]',
    closeButton: 'button[aria-label="Close"]',
    successMessage: "text=Pago exitoso, text=Pago recibido",
    errorMessage: '[role="alert"]',
  },
} as const;
