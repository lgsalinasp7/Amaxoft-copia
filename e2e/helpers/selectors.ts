export const SELECTORS = {
  // Landing Page
  landingPage: {
    hero: '[data-testid="landing-hero"]',
    loginButton: 'a[href="/login"]',
    registerButton: 'a[href="/register"]',
    membershipSection: '[data-testid="membership-section"]',
  },

  // Auth
  auth: {
    emailInput: 'input[name="email"]',
    passwordInput: 'input[name="password"]',
    submitButton: 'button[type="submit"]',
    errorMessage: '[role="alert"]',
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
  },
} as const;
