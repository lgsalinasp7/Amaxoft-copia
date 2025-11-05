import "@testing-library/jest-dom";

// Mock React.act for testing in Vercel environment
// Try multiple import strategies to ensure compatibility
let act;

try {
  // Strategy 1: Import from React 19 (recommended)
  const React = require("react");
  act = React.act;
} catch (error) {
  try {
    // Strategy 2: Import from react-dom/test-utils (fallback)
    const ReactDOMTestUtils = require("react-dom/test-utils");
    act = ReactDOMTestUtils.act;
  } catch (error) {
    // Strategy 3: Create a mock act function
    act = (callback) => {
      if (typeof callback === "function") {
        callback();
      }
      return Promise.resolve();
    };
  }
}

// Make act available globally
global.act = act;

// Ensure React is available globally
if (typeof global.React === "undefined") {
  try {
    global.React = require("react");
  } catch (error) {
    // Create a minimal React mock if import fails
    global.React = {
      act: act,
      createElement: () => null,
      Component: class Component {},
    };
  }
}

// Ensure React.act is available
global.React.act = act;

// Additional fallback: ensure act is available on window object
if (typeof window !== "undefined") {
  window.act = act;
}

// Mock Next.js router
jest.mock("next/router", () => ({
  useRouter() {
    return {
      route: "/",
      pathname: "/",
      query: {},
      asPath: "/",
      push: jest.fn(),
      pop: jest.fn(),
      reload: jest.fn(),
      back: jest.fn(),
      prefetch: jest.fn().mockResolvedValue(undefined),
      beforePopState: jest.fn(),
      events: {
        on: jest.fn(),
        off: jest.fn(),
        emit: jest.fn(),
      },
      isFallback: false,
    };
  },
}));

// Mock Next.js navigation
jest.mock("next/navigation", () => ({
  useRouter() {
    return {
      push: jest.fn(),
      replace: jest.fn(),
      prefetch: jest.fn(),
      back: jest.fn(),
      forward: jest.fn(),
      refresh: jest.fn(),
    };
  },
  useSearchParams() {
    return new URLSearchParams();
  },
  usePathname() {
    return "/";
  },
}));

// Mock Framer Motion
jest.mock("framer-motion", () => ({
  motion: {
    div: ({ children, ...props }) => <div {...props}>{children}</div>,
    button: ({ children, ...props }) => <button {...props}>{children}</button>,
    span: ({ children, ...props }) => <span {...props}>{children}</span>,
  },
  AnimatePresence: ({ children }) => children,
}));

// Global test utilities
global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

global.matchMedia = jest.fn().mockImplementation((query) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: jest.fn(),
  removeListener: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  dispatchEvent: jest.fn(),
}));

// Mock localStorage for Vercel environment
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.localStorage = localStorageMock;

// Mock sessionStorage for Vercel environment
const sessionStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.sessionStorage = sessionStorageMock;
