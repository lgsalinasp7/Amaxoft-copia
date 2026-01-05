/**
 * Tests unitarios para logger.ts
 * Valida logger centralizado con Pino
 */

import { logger } from "../logger";

describe("Logger", () => {
  let consoleSpy: {
    debug: jest.SpyInstance;
    info: jest.SpyInstance;
    warn: jest.SpyInstance;
    error: jest.SpyInstance;
  };

  beforeEach(() => {
    consoleSpy = {
      debug: jest.spyOn(console, "debug").mockImplementation(),
      info: jest.spyOn(console, "info").mockImplementation(),
      warn: jest.spyOn(console, "warn").mockImplementation(),
      error: jest.spyOn(console, "error").mockImplementation(),
    };
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("debug", () => {
    it("debe loguear mensaje de debug", () => {
      logger.debug("Test debug message");
      expect(consoleSpy.debug).toHaveBeenCalled();
    });

    it("debe loguear contexto de debug", () => {
      logger.debug({ key: "value" }, "Debug message");
      expect(consoleSpy.debug).toHaveBeenCalled();
    });
  });

  describe("info", () => {
    it("debe loguear mensaje de info", () => {
      logger.info("Test info message");
      expect(consoleSpy.info).toHaveBeenCalled();
    });

    it("debe loguear contexto de info", () => {
      logger.info({ key: "value" }, "Info message");
      expect(consoleSpy.info).toHaveBeenCalled();
    });
  });

  describe("warn", () => {
    it("debe loguear mensaje de warning", () => {
      logger.warn("Test warn message");
      expect(consoleSpy.warn).toHaveBeenCalled();
    });

    it("debe loguear contexto de warning", () => {
      logger.warn({ key: "value" }, "Warn message");
      expect(consoleSpy.warn).toHaveBeenCalled();
    });
  });

  describe("error", () => {
    it("debe loguear mensaje de error", () => {
      logger.error("Test error message");
      expect(consoleSpy.error).toHaveBeenCalled();
    });

    it("debe loguear contexto de error", () => {
      logger.error({ key: "value" }, "Error message");
      expect(consoleSpy.error).toHaveBeenCalled();
    });
  });

  describe("child", () => {
    it("debe crear logger hijo con contexto", () => {
      const childLogger = logger.child({ userId: "123" });
      expect(childLogger).toBeDefined();
      expect(typeof childLogger.debug).toBe("function");
      expect(typeof childLogger.info).toBe("function");
      expect(typeof childLogger.warn).toBe("function");
      expect(typeof childLogger.error).toBe("function");
    });
  });
});

