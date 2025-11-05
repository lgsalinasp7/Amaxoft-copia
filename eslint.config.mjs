import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
      // Ignorar utilidades y scripts Node (CommonJS con require)
      "scripts/**",
      "jest.config.js",
      "jest.config.vercel.js",
      "jest.config.vercel.alt.js",
      "jest.setup.js",
      "jest.setup.vercel.js",
      "jest.setup.vercel.alt.js",
      // Archivos de configuración y temporales
      "coverage/**",
      "temp/**",
      "backup-original-images/**",
      "export-tailwind-design-system/**",
      // Archivos de prueba y scripts
      "*.test.js",
      "*.test.ts",
      "*.spec.js",
      "*.spec.ts",
      "test-*.js",
      "test-*.mjs",
      "create-test-user.js",
      "debug-*.js",
      // Otros
      "*.config.tsbuildinfo",
      "nul",
    ],
  },
  {
    rules: {
      "@typescript-eslint/no-unused-vars": "off",
      "@typescript-eslint/no-explicit-any": "off",
      "@next/next/no-img-element": "off",
      "@typescript-eslint/no-require-imports": "off",
    },
  },
];

export default eslintConfig;
