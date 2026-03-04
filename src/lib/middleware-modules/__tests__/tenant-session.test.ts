import { extractTenantSlugFromPath, requiresTenantSession } from "../tenant-session";

describe("tenant-session module", () => {
  describe("extractTenantSlugFromPath", () => {
    it("extracts slug from tenant page path", () => {
      expect(extractTenantSlugFromPath("/tenant/demo/dashboard")).toBe("demo");
    });

    it("extracts slug from tenant api path", () => {
      expect(extractTenantSlugFromPath("/api/tenant/demo/proyectos")).toBe("demo");
    });

    it("returns null for non-tenant path", () => {
      expect(extractTenantSlugFromPath("/api/users")).toBeNull();
    });
  });

  describe("requiresTenantSession", () => {
    it("requires tenant session for api tenant routes", () => {
      expect(requiresTenantSession("/api/tenant/demo/staff")).toBe(true);
    });

    it("does not require tenant session for tenant login page", () => {
      expect(requiresTenantSession("/tenant/demo/login")).toBe(false);
    });
  });
});
