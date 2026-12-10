import { react } from '@atom63/eslint-config/react'

/*
 * @atom63/resume — MDX resume/CV document engine: paginated print-ready renderer,
 * React viewer/editor components, and a Vite plugin. React preset with type-aware
 * linting (the package has its own tsconfig.json).
 *
 * `test/` (vitest setup) sits outside `tsconfig.json`'s `include: ["src"]` — rootDir
 * is `src`, so it must NOT be added there. `test/tsconfig.json` gives the project
 * service something to resolve those files against.
 */
export default react({ tsconfigRootDir: import.meta.dirname })
