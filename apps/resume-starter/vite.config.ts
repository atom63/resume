import { fileURLToPath } from 'node:url'
import { mdxRawPlugin } from '@atom63/resume/vite'
import mdx from '@mdx-js/rollup'
import react from '@vitejs/plugin-react'
import remarkFrontmatter from 'remark-frontmatter'
import remarkGfm from 'remark-gfm'
import remarkMdxFrontmatter from 'remark-mdx-frontmatter'
import { defineConfig } from 'vite'

// The create-resume template's `src/` is the single source of truth — this
// harness renders its ACTUAL resume.mdx / cv.mdx / index.css (aliased to
// `@template`) against the workspace @atom63/resume, so edits to the template
// content, its token overrides, or the package styles hot-reload here.
const templateSrc = fileURLToPath(
  new URL('../../packages/create-resume/templates/resume/src', import.meta.url),
)
const resumePkgSrc = fileURLToPath(new URL('../../packages/resume/src', import.meta.url))
const resumeEntry = fileURLToPath(new URL('../../packages/resume/src/index.ts', import.meta.url))
const appRoot = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  resolve: {
    alias: [
      { find: '@template', replacement: templateSrc },
      // Render the package from SOURCE so component (.tsx) edits hot-reload too.
      // Exact match only ($-anchored) so subpaths like `@atom63/resume/styles`
      // still resolve via the package exports (already source CSS).
      { find: /^@atom63\/resume$/, replacement: resumeEntry },
    ],
  },
  server: { fs: { allow: [appRoot, templateSrc, resumePkgSrc] } },
  plugins: [
    mdxRawPlugin(),
    {
      enforce: 'pre',
      ...mdx({
        remarkPlugins: [remarkFrontmatter, remarkMdxFrontmatter, remarkGfm],
        providerImportSource: '@mdx-js/react',
      }),
    },
    react({ include: /\.(mdx|tsx|jsx)$/ }),
  ],
})
