// Builds the static version of the website for Cloudflare Pages into ./out.
// A failed Sanity request stops the build, so the last good version stays online.
import {spawnSync} from 'node:child_process'
import {existsSync, readdirSync, rmSync, statSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'

const OUT = 'out'
const MAX_FILES = 20_000 // Cloudflare Pages, Free plan
const MAX_BYTES = 25 * 1024 * 1024

rmSync(OUT, {recursive: true, force: true})
const build = spawnSync(process.execPath, ['node_modules/next/dist/bin/next', 'build'], {
  stdio: 'inherit',
  env: {...process.env, STATIC_EXPORT: '1'},
})
if (build.status !== 0) process.exit(build.status ?? 1)

// The same rules as redirects() and headers() in next.config.ts, which a static export ignores.
writeFileSync(join(OUT, '_redirects'), `/experience /about#experience 301
/blog /articles 301
/blog/:slug /articles/:slug 301
/studio/* /studio 200
`)
writeFileSync(join(OUT, '_headers'), `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN

/_next/static/*
  Cache-Control: public, max-age=31536000, immutable

https://:project.pages.dev/*
  X-Robots-Tag: noindex

https://:version.:project.pages.dev/*
  X-Robots-Tag: noindex
`)

const files = readdirSync(OUT, {recursive: true})
  .map((name) => join(OUT, String(name)))
  .filter((path) => statSync(path).isFile())
const tooLarge = files.filter((path) => statSync(path).size > MAX_BYTES)
const missing = ['index.html', '404.html', 'services.html', 'contact.html', 'sitemap.xml', 'robots.txt']
  .filter((name) => !existsSync(join(OUT, name)))
if (files.length > MAX_FILES || tooLarge.length || missing.length) {
  console.error('Not suitable for Cloudflare Pages.', {files: files.length, tooLarge, missing})
  process.exit(1)
}
console.log(`Cloudflare build ready in ./${OUT}: ${files.length} files.`)
