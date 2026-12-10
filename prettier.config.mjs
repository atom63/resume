/**
 * Prettier — the single formatter for this repository.
 *
 * Lint lives in `config/eslint-config` and does not overlap: the presets end
 * with `eslint-config-prettier`, which turns off every layout rule.
 */

/** @type {import("prettier").Config} */
export default {
  singleQuote: true,
  semi: false,
  trailingComma: 'es5',
  printWidth: 100,
  tabWidth: 2,
  useTabs: false,
  arrowParens: 'avoid',
  bracketSpacing: true,
}
