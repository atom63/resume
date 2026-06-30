import { fileURLToPath } from 'node:url'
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
const appRoot = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  resolve: { alias: { '@template': templateSrc } },
  server: { fs: { allow: [appRoot, templateSrc] } },
  plugins: [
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
