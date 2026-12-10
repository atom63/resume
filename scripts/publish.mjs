#!/usr/bin/env node
// Publishes every package below whose version is not on npm yet.
//
// `pnpm pack` writes the tarball (it rewrites `workspace:` and `catalog:`
// ranges to real versions); `npm publish` sends it, authenticating with npm
// trusted publishing (GitHub OIDC), which also attaches provenance. No npm
// token is stored anywhere.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

const PACKAGES = ['packages/resume', 'packages/create-resume']
const dryRun = process.argv.includes('--dry-run')

function isPublished(name, version) {
  try {
    execFileSync('npm', ['view', `${name}@${version}`, 'version'], { stdio: 'pipe' })
    return true
  } catch {
    return false
  }
}

let published = 0
for (const dir of PACKAGES) {
  const { name, version } = JSON.parse(readFileSync(path.join(dir, 'package.json'), 'utf8'))
  if (isPublished(name, version)) {
    console.log(`already on npm: ${name}@${version}`)
    continue
  }
  const out = mkdtempSync(path.join(tmpdir(), 'pack-'))
  execFileSync('pnpm', ['pack', '--pack-destination', out], { cwd: dir, stdio: 'inherit' })
  const tarball = path.join(
    out,
    readdirSync(out).find(file => file.endsWith('.tgz'))
  )
  const args = ['publish', tarball, '--access', 'public']
  if (dryRun) args.push('--dry-run')
  console.log(`publishing ${name}@${version}${dryRun ? ' (dry run)' : ''}`)
  execFileSync('npm', args, { stdio: 'inherit' })
  published++
}
console.log(`${published} package(s) ${dryRun ? 'would be ' : ''}published`)
