import { readdirSync } from 'node:fs'
import { expect, test } from '@playwright/test'

// Every page in pages/, so new ones are covered without editing this file.
const routes = readdirSync('pages', { recursive: true })
  .map((file) => file.replaceAll('\\', '/'))
  .filter((file) => /\.jsx?$/.test(file) && !/^(_|api\/|404|500)|\[/.test(file))
  .map((file) => '/' + file.replace(/\.jsx?$/, '').replace(/(^|\/)index$/, ''))

// Runs in the page. Too-wide content is cut off rather than scrollable, so
// comparing scrollWidth to the screen would miss it.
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
      return `"${el.textContent.trim().slice(0, 20)}" spans ${Math.round(left)} to ${Math.round(right)}`
    })
}

for (const route of routes) {
  test(`${route} fits the screen`, async ({ page }) => {
    await page.goto(route)
    await page.evaluate(() => document.fonts.ready.then(() => {}))
    expect(await page.evaluate(findTooWide)).toEqual([])
  })
}
