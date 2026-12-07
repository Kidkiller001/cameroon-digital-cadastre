import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const server = await createServer({ server: { host: '127.0.0.1' } })
const errors = []
let browser
async function state(page, expected) {
  await page.waitForFunction((expected) => document.querySelector('[data-closing]')?.dataset.state === expected, expected)
}
async function complete(page) {
  await state(page, 'coverage-complete')
  assert.equal(await page.locator('#slide-count').innerText(), '26 / 26')
  assert.equal(await page.locator('.coverage-step[aria-current="step"]').getAttribute('data-place'), 'cameroon')
  assert.equal(await page.locator('.coverage-drawing').getAttribute('hidden'), null)
  assert.equal(await page.locator('.closing-motion').evaluate((node) => node.hidden), true)
}

try {
  await server.listen()
  browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, reducedMotion: 'no-preference' })
  page.setDefaultTimeout(18000)
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(`${server.resolvedUrls.local[0]}#thank-you`)
  await state(page, 'resolved')
  await page.evaluate(() => {
    window.parcelScene = document.querySelector('[data-closing]')
    window.coverageStages = []
    window.coverageObserver = new MutationObserver(() => {
      const current = window.parcelScene.dataset.coverageStage
      if (current && !window.coverageStages.includes(current)) window.coverageStages.push(current)
    })
    window.coverageObserver.observe(window.parcelScene, { attributes: true, attributeFilter: ['data-coverage-stage'] })
  })
  await page.keyboard.press('ArrowRight')
  await page.waitForFunction(() => document.querySelector('[data-closing]')?.dataset.coverageReady === 'true')
  assert.equal(await page.evaluate(() => window.parcelScene === document.querySelector('[data-closing]')), true)
  await complete(page)
  assert.deepEqual(await page.evaluate(() => window.coverageStages), ['soa', 'yaounde', 'cameroon'])
  await page.keyboard.press('ArrowLeft')
  await state(page, 'resolved')
  assert.deepEqual(await page.locator('.resolution-name').allTextContents(), ['Nadia', 'Samuel', 'Amina', 'Joseph'])
  assert.equal(await page.locator('.resolution-drawing').evaluate((node) => getComputedStyle(node).visibility), 'visible')

  // Interrupt the expansion and verify that changing motion preferences reaches the correct endpoint.
  await page.keyboard.press('ArrowRight')
  await state(page, 'coverage-soa')
  await page.keyboard.press('ArrowLeft')
  await state(page, 'resolved')
  await page.keyboard.press('ArrowRight')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await complete(page)

  for (const viewport of [{ width: 1280, height: 720 }, { width: 900, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 760 }]) {
    await page.setViewportSize(viewport)
    await page.keyboard.press('ArrowLeft')
    await state(page, 'resolved')
    await page.keyboard.press('ArrowRight')
    await complete(page)
    // Let ResizeObserver fit the geographic endpoint before measuring its bounds.
    await page.waitForFunction(() => document.querySelector('.coverage-drawing')?.viewBox.baseVal.width === innerWidth)
    const visible = await page.locator('.coverage-country').evaluate((node) => {
      const rect = node.getBoundingClientRect()
      return rect.left >= 0 && rect.right <= innerWidth && rect.top >= 0 && rect.bottom < Math.max(innerHeight, 760) - 70
    })
    assert.ok(visible, `Cameroon is clipped at ${viewport.width}px`)
    assert.equal(await page.locator('#slide-title').count(), 1)
  }
  const fallback = await browser.newPage({ reducedMotion: 'no-preference' })
  fallback.setDefaultTimeout(10000)
  fallback.on('pageerror', (error) => errors.push(error.message))
  await fallback.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function(type, ...args) { return type === '2d' ? null : original.call(this, type, ...args) }
  })
  await fallback.goto(`${server.resolvedUrls.local[0]}#questions`)
  await complete(fallback)
  assert.deepEqual(errors, [])
  console.log('Passed: Soa–Yaoundé–Cameroon sequence, shared-scene continuity, return, interruption, reduced motion, responsive geography and SVG fallback.')
} finally {
  await browser?.close()
  await server.close()
}
