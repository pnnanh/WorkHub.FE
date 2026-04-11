import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

// Patterns that identify deep internal imports from another feature module.
// Cross-feature imports must use the module's public barrel (e.g. ../../users/hooks
// not ../../users/hooks/useSpecificHook or @/modules/users/hooks/useSpecificHook).
const crossModuleInternalPatterns = [
  // Relative deep imports: ../../<other-module>/<layer>/<file>
  '../../*/api/**',
  '../../*/hooks/**',
  '../../*/components/**',
  '../../*/types/**',
  '../../*/pages/**',
  '../../*/validators/**',
  // Absolute alias deep imports: @/modules/<module>/<layer>/<file>
  '@/modules/*/api/**',
  '@/modules/*/hooks/**',
  '@/modules/*/components/**',
  '@/modules/*/types/**',
  '@/modules/*/pages/**',
  '@/modules/*/validators/**',
]

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    rules: {
      // Enforce module boundary: do not import internal files from another feature module.
      // Use the public barrel instead: e.g. '../../users/hooks' not '../../users/hooks/useUsers'.
      'no-restricted-imports': [
        'warn',
        {
          patterns: crossModuleInternalPatterns.map((pattern) => ({
            group: [pattern],
            message:
              "Cross-feature internal import detected. Use the module's public barrel (e.g. '../../users/hooks') instead of importing internal files directly.",
          })),
        },
      ],
    },
  },
])
