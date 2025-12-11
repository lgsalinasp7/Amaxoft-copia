-- Migración para agregar tablas de CIIU y Obligaciones Tributarias
-- Esta migración agrega las nuevas tablas y modifica el modelo Profile

-- 1. Crear tabla ciiu_sections
CREATE TABLE IF NOT EXISTS "ciiu_sections" (
    "id" TEXT NOT NULL,
    "code" VARCHAR(1) NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "nameEs" VARCHAR(200),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(At" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ciiu_sections_pkey" PRIMARY KEY ("id")
);

-- 2. Crear tabla ciiu_codes
CREATE TABLE IF NOT EXISTS "ciiu_codes" (
    "id" TEXT NOT NULL,
    "code" VARCHAR(4) NOT NULL,
    "name" VARCHAR(300) NOT NULL,
    "nameEs" VARCHAR(300),
    "description" TEXT,
    "sectionId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ciiu_codes_pkey" PRIMARY KEY ("id")
);

-- 3. Crear tabla tax_obligations
CREATE TABLE IF NOT EXISTS "tax_obligations" (
    "id" TEXT NOT NULL,
    "code" VARCHAR(10) NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "nameEs" VARCHAR(200),
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "tax_obligations_pkey" PRIMARY KEY ("id")
);

-- 4. Crear tabla de tabla de relación many-to-many entre Profile y TaxObligation
CREATE TABLE IF NOT EXISTS "_ProfileToTaxObligation" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- 5. Agregar columnas nuevas a la tabla profiles
ALTER TABLE "profiles" ADD COLUMN IF NOT EXISTS "businessDevelopmentAreaId" TEXT;
ALTER TABLE "profiles" ADD COLUMN IF NOT EXISTS "ciiuCode1Id" TEXT;
ALTER TABLE "profiles" ADD COLUMN IF NOT EXISTS "ciiuCode2Id" TEXT;

-- 6. Crear índices
CREATE UNIQUE INDEX IF NOT EXISTS "ciiu_sections_code_key" ON "ciiu_sections"("code");
CREATE INDEX IF NOT EXISTS "ciiu_sections_code_idx" ON "ciiu_sections"("code");
CREATE INDEX IF NOT EXISTS "ciiu_sections_isActive_idx" ON "ciiu_sections"("isActive");

CREATE UNIQUE INDEX IF NOT EXISTS "ciiu_codes_sectionId_code_key" ON "ciiu_codes"("sectionId", "code");
CREATE INDEX IF NOT EXISTS "ciiu_codes_sectionId_idx" ON "ciiu_codes"("sectionId");
CREATE INDEX IF NOT EXISTS "ciiu_codes_code_idx" ON "ciiu_codes"("code");
CREATE INDEX IF NOT EXISTS "ciiu_codes_sectionId_isActive_idx" ON "ciiu_codes"("sectionId", "isActive");

CREATE UNIQUE INDEX IF NOT EXISTS "tax_obligations_code_key" ON "tax_obligations"("code");
CREATE INDEX IF NOT EXISTS "tax_obligations_code_idx" ON "tax_obligations"("code");
CREATE INDEX IF NOT EXISTS "tax_obligations_isActive_idx" ON "tax_obligations"("isActive");

CREATE UNIQUE INDEX IF NOT EXISTS "_ProfileToTaxObligation_AB_unique" ON "_ProfileToTaxObligation"("A", "B");
CREATE INDEX IF NOT EXISTS "_ProfileToTaxObligation_B_index" ON "_ProfileToTaxObligation"("B");

CREATE INDEX IF NOT EXISTS "profiles_businessDevelopmentAreaId_idx" ON "profiles"("businessDevelopmentAreaId");
CREATE INDEX IF NOT EXISTS "profiles_ciiuCode1Id_idx" ON "profiles"("ciiuCode1Id");
CREATE INDEX IF NOT EXISTS "profiles_ciiuCode2Id_idx" ON "profiles"("ciiuCode2Id");

-- 7. Agregar foreign keys
ALTER TABLE "ciiu_codes" ADD CONSTRAINT "ciiu_codes_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "ciiu_sections"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_businessDevelopmentAreaId_fkey" FOREIGN KEY ("businessDevelopmentAreaId") REFERENCES "ciiu_sections"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_ciiuCode1Id_fkey" FOREIGN KEY ("ciiuCode1Id") REFERENCES "ciiu_codes"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_ciiuCode2Id_fkey" FOREIGN KEY ("ciiuCode2Id") REFERENCES "ciiu_codes"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "_ProfileToTaxObligation" ADD CONSTRAINT "_ProfileToTaxObligation_A_fkey" FOREIGN KEY ("A") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_ProfileToTaxObligation" ADD CONSTRAINT "_ProfileToTaxObligation_B_fkey" FOREIGN KEY ("B") REFERENCES "tax_obligations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

