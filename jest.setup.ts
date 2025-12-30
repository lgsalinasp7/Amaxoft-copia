import "@testing-library/jest-dom";
import React from "react";
import { TextEncoder, TextDecoder } from "util";

// Polyfills for Node.js environment
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder as typeof global.TextDecoder;

// Mock Next.js router (pages router)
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

// Mock Next.js navigation (app router)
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
  useParams() {
    return {};
  },
  redirect: jest.fn(),
  notFound: jest.fn(),
}));

// Mock Next.js Image component
jest.mock("next/image", () => ({
  __esModule: true,
  default: function MockImage({
    src,
    alt,
    ...props
  }: {
    src: string;
    alt: string;
    [key: string]: unknown;
  }) {
    // eslint-disable-next-line @next/next/no-img-element
    return React.createElement("img", { src, alt, ...props });
  },
}));

// Mock Next.js Link component
jest.mock("next/link", () => ({
  __esModule: true,
  default: function MockLink({
    children,
    href,
    ...props
  }: {
    children: React.ReactNode;
    href: string;
    [key: string]: unknown;
  }) {
    return React.createElement("a", { href, ...props }, children);
  },
}));

// Mock Framer Motion - Filter out motion-specific props
const filterMotionProps = (props: Record<string, unknown>) => {
  const motionProps = [
    "initial",
    "animate",
    "exit",
    "transition",
    "variants",
    "whileHover",
    "whileTap",
    "whileFocus",
    "whileDrag",
    "whileInView",
    "drag",
    "dragConstraints",
    "dragElastic",
    "dragMomentum",
    "dragTransition",
    "dragPropagation",
    "dragControls",
    "dragListener",
    "onDrag",
    "onDragStart",
    "onDragEnd",
    "onDirectionLock",
    "onDragTransitionEnd",
    "layout",
    "layoutId",
    "layoutDependency",
    "onLayoutAnimationStart",
    "onLayoutAnimationComplete",
    "onViewportEnter",
    "onViewportLeave",
    "viewport",
    "style",
  ];

  const filtered: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!motionProps.includes(key)) {
      filtered[key] = value;
    }
  }
  return filtered;
};

const createMotionComponent = (tag: string) => {
  return React.forwardRef(function MockMotionComponent(
    { children, ...props }: { children?: React.ReactNode; [key: string]: unknown },
    ref: React.Ref<HTMLElement>
  ) {
    const filteredProps = filterMotionProps(props);
    return React.createElement(tag, { ...filteredProps, ref }, children);
  });
};

jest.mock("framer-motion", () => ({
  motion: {
    div: createMotionComponent("div"),
    button: createMotionComponent("button"),
    span: createMotionComponent("span"),
    section: createMotionComponent("section"),
    article: createMotionComponent("article"),
    header: createMotionComponent("header"),
    footer: createMotionComponent("footer"),
    nav: createMotionComponent("nav"),
    main: createMotionComponent("main"),
    ul: createMotionComponent("ul"),
    li: createMotionComponent("li"),
    a: createMotionComponent("a"),
    p: createMotionComponent("p"),
    h1: createMotionComponent("h1"),
    h2: createMotionComponent("h2"),
    h3: createMotionComponent("h3"),
    img: createMotionComponent("img"),
    form: createMotionComponent("form"),
    input: createMotionComponent("input"),
    svg: createMotionComponent("svg"),
    path: createMotionComponent("path"),
  },
  AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
  useAnimation: () => ({
    start: jest.fn(),
    stop: jest.fn(),
    set: jest.fn(),
  }),
  useMotionValue: (initial: number) => ({
    get: () => initial,
    set: jest.fn(),
    onChange: jest.fn(),
  }),
  useTransform: () => ({
    get: () => 0,
    set: jest.fn(),
  }),
  useScroll: () => ({
    scrollY: { get: () => 0, onChange: jest.fn() },
    scrollX: { get: () => 0, onChange: jest.fn() },
    scrollYProgress: { get: () => 0, onChange: jest.fn() },
    scrollXProgress: { get: () => 0, onChange: jest.fn() },
  }),
  useInView: () => true,
  useReducedMotion: () => false,
}));

// Mock lucide-react icons
jest.mock("lucide-react", () => {
  return new Proxy(
    {},
    {
      get: (_, prop) => {
        if (prop === "__esModule") return true;
        return function MockIcon(props: { [key: string]: unknown }) {
          return React.createElement("svg", {
            ...props,
            "data-testid": `icon-${String(prop)}`,
          });
        };
      },
    }
  );
});

// Mock sonner toast
jest.mock("sonner", () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
    warning: jest.fn(),
    info: jest.fn(),
    loading: jest.fn(),
    dismiss: jest.fn(),
  },
  Toaster: () => null,
}));

// Global test utilities
global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

global.IntersectionObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
  root: null,
  rootMargin: "",
  thresholds: [],
}));

global.matchMedia = jest.fn().mockImplementation((query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: jest.fn(),
  removeListener: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  dispatchEvent: jest.fn(),
}));

// Mock fetch
global.fetch = jest.fn().mockImplementation(() =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve({}),
    text: () => Promise.resolve(""),
    blob: () => Promise.resolve(new Blob()),
  })
);

// Mock localStorage with actual storage
const createStorageMock = () => {
  let store: Record<string, string> = {};
  return {
    getItem: jest.fn((key: string) => store[key] || null),
    setItem: jest.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: jest.fn((key: string) => {
      delete store[key];
    }),
    clear: jest.fn(() => {
      store = {};
    }),
    get length() {
      return Object.keys(store).length;
    },
    key: jest.fn((index: number) => Object.keys(store)[index] || null),
  };
};

const localStorageMock = createStorageMock();
Object.defineProperty(window, "localStorage", { value: localStorageMock });

// Mock sessionStorage with actual storage
const sessionStorageMock = createStorageMock();
Object.defineProperty(window, "sessionStorage", { value: sessionStorageMock });

// Suppress console errors in tests (optional - can be removed if you want to see errors)
const originalError = console.error;
beforeAll(() => {
  console.error = (...args: unknown[]) => {
    // Suppress specific React 19 warnings that are expected
    const message = args[0];
    if (
      typeof message === "string" &&
      (message.includes("Warning: ReactDOM.render") ||
        message.includes("Warning: An update to") ||
        message.includes("act(...)"))
    ) {
      return;
    }
    originalError.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
});

// Clear mocks and storage between tests
afterEach(() => {
  jest.clearAllMocks();
  localStorageMock.clear();
  sessionStorageMock.clear();
});

