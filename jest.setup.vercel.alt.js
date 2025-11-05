// Vercel-optimized Jest setup for React 19 compatibility
// This uses a completely different approach - we patch React at the module level

import "@testing-library/jest-dom";

// Patch React.act BEFORE anything else loads
const React = require("react");

// Only add act if it doesn't exist (React 19 doesn't have it)
if (!React.act) {
  Object.defineProperty(React, "act", {
    configurable: true,
    enumerable: true,
    writable: true,
    value: function act(callback) {
      // For synchronous updates
      const result = callback();

      // Handle promises
      if (result && typeof result.then === "function") {
        return result;
      }

      // Return a resolved promise for consistency
      return Promise.resolve();
    },
  });
}

// Also ensure ReactDOM test utils has act
const ReactDOM = require("react-dom");
if (ReactDOM && !ReactDOM.act) {
  Object.defineProperty(ReactDOM, "act", {
    configurable: true,
    enumerable: true,
    writable: true,
    value: React.act,
  });
}

// Patch the test utils module directly
try {
  const testUtils = require("react-dom/test-utils");
  if (testUtils && !testUtils.act) {
    Object.defineProperty(testUtils, "act", {
      configurable: true,
      enumerable: true,
      writable: true,
      value: React.act,
    });
  }
} catch (e) {
  // Module might not exist, that's okay
}

// Make sure globals are set
if (typeof global !== "undefined") {
  global.IS_REACT_ACT_ENVIRONMENT = true;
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
jest.mock("framer-motion", () => {
  const React = require("react");
  return {
    motion: {
      div: ({ children, ...props }) => React.createElement("div", props, children),
      button: ({ children, ...props }) => React.createElement("button", props, children),
      span: ({ children, ...props }) => React.createElement("span", props, children),
    },
    AnimatePresence: ({ children }) => children,
  };
});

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
