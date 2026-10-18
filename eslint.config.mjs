import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    // Auto-generated API types.
    'src/lib/api/schema.ts',
    // E2E build output and reports.
    '.next-e2e/**',
    'test-results/**',
    'playwright-report/**',
    'blob-report/**',
  ]),
  // Playwright fixtures use a `use` callback param, which the React Hooks rule
  // misreads as a hook call; it does not apply to Node-side e2e code.
  {
    files: ['e2e/**/*.ts', 'playwright.config.ts'],
    rules: {
      'react-hooks/rules-of-hooks': 'off',
    },
  },
]);

export default eslintConfig;
