// Opens every page at phone and tablet sizes and fails if anything is wider
// than the screen. Needs Chrome and a running site:
//   npm run check:mobile [url]     (default http://localhost:3000)
import { readdirSync } from 'node:fs'
import puppeteer from 'puppeteer-core'

const SITE = process.argv[2] ?? 'http://localhost:3000'
const SIZES = [[320, 568], [390, 844], [768, 1024], [844, 390]]

const routes = readdirSync('pages', { recursive: true })
  .map((file) => file.replaceAll('\\', '/'))
  .filter((file) => /\.jsx?$/.test(file) && !/^(_|api\/|404|500)|\[/.test(file))
  .map((file) => '/' + file.replace(/\.jsx?$/, '').replace(/(^|\/)index$/, ''))

// Runs in the page. Lists the outermost elements past either screen edge.
function findTooWide() {
  const tooWide = (el) => {
    const { left, right, width, height } = el.getBoundingClientRect()
    return width > 1 && height > 0 && (left < -1 || right > innerWidth + 1)
  }
  // Fine if it's inside something that scrolls or crops sideways by design.
  const contained = (el) => {
    for (let box = el.parentElement; box && !box.matches('main, .parent'); box = box.parentElement) {
      if (getComputedStyle(box).overflowX !== 'visible') return true
    }
    return false
  }
  return [...document.querySelectorAll('.parent *')]
    .filter((el) => !el.closest('.os-scrollbar, .os-resize-observer-host, .os-size-auto-observer'))
    .filter((el) => tooWide(el) && !tooWide(el.parentElement) && !contained(el))
    .map((el) => {
      const { left, right } = el.getBoundingClientRect()
      const text = el.textContent.trim().slice(0, 20)
      return `<${el.localName}> "${text}" spans ${Math.round(left)} to ${Math.round(right)}`
    })
}

// One browser per size: only a browser's front tab renders at full speed.
async function checkSize([width, height]) {
  const browser = await puppeteer.launch({ channel: 'chrome' })
  try {
    const [page] = await browser.pages()
    await page.setViewport({ width, height, isMobile: true, hasTouch: true })

    const results = []
    for (const route of routes) {
      const response = await page.goto(new URL(route, SITE).href)
      if (!response.ok()) throw new Error(`${route} returned ${response.status()}`)
      // `next dev` hides the page until its styles load.
      await page.waitForFunction(() => document.querySelector('main')?.getBoundingClientRect().height > 0)
      await page.evaluate(() => document.fonts.ready.then(() => {}))
      results.push({ name: `${route} at ${width}x${height}`, problems: await page.evaluate(findTooWide) })
    }
    return results
  } finally {
    await browser.close()
  }
}

const results = (await Promise.all(SIZES.map(checkSize))).flat()
for (const { name, problems } of results) {
  console.log(`${problems.length ? 'FAIL' : 'ok  '} ${name}`)
  problems.forEach((problem) => console.log(`       ${problem}`))
}
process.exitCode = results.some(({ problems }) => problems.length) ? 1 : 0
