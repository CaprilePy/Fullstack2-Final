// Configuración de Jest (pruebas unitarias del frontend)
module.exports = {
  testEnvironment: 'jsdom', // simula el navegador
  testMatch: ['<rootDir>/tests/**/*.test.js?(x)'], // dónde están las pruebas
  setupFilesAfterEnv: ['@testing-library/jest-dom'], // matchers como toBeInTheDocument
  moduleNameMapper: { '^\\./config\\.js$': '<rootDir>/tests/config.mock.cjs' }, // reemplaza import.meta
  // Babel convierte JSX y módulos ES para que Jest los ejecute
  transform: { '\\.[jt]sx?$': ['babel-jest', { babelrc: false, configFile: false,
    presets: [['@babel/preset-env', { targets: { node: 'current' } }], ['@babel/preset-react', { runtime: 'automatic' }]] }] },
};
