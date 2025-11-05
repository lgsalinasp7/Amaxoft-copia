const nextJest = require('next/jest')

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files
  dir: './',
})

// Add any custom config to be passed to Jest
const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.vercel.js'],
  testEnvironment: 'jest-environment-jsdom',
  testEnvironmentOptions: {
    customExportConditions: [''],
  },
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.stories.{js,jsx,ts,tsx}',
  ],
  testMatch: [
    '<rootDir>/src/**/__tests__/**/*.{js,jsx,ts,tsx}',
    '<rootDir>/src/**/*.{test,spec}.{js,jsx,ts,tsx}',
  ],
  // Configuración específica para Vercel
  transform: {
    '^.+\\.(js|jsx|ts|tsx)$': ['babel-jest', { presets: ['next/babel'] }],
  },
  transformIgnorePatterns: [
    'node_modules/(?!(.*\\.mjs$|@testing-library|@jest|react|react-dom))',
  ],
  // Configuración adicional para React 19 y Vercel
  globals: {
    'ts-jest': {
      useESM: true,
    },
  },
  // Asegurar que React 19 sea usado correctamente
  resolver: undefined,
  // Configuración para manejar módulos ES
  extensionsToTreatAsEsm: ['.ts', '.tsx'],
  // Configuración específica para Vercel y React 19
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  // Asegurar que los módulos de React se resuelvan correctamente
  moduleDirectories: ['node_modules', '<rootDir>/src'],
  // Configuración para manejar imports de React
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^react$': '<rootDir>/node_modules/react',
    '^react-dom$': '<rootDir>/node_modules/react-dom',
  },
}

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
module.exports = createJestConfig(customJestConfig)
