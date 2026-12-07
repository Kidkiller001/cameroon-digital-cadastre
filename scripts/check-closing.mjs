import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const owners = ['Nadia', 'Samuel', 'Amina', 'Joseph']
const server = await createServer({ server: { host: '127.0.0.1' } })
const errors = []
let browser

async function settled(page, state) {
  await page.waitForFunction((state) => document.querySelector('[data-closing]')?.dataset.state === state, state)
}
async function endpoint(page, resolved) {
  await settled(page, resolved ? 'resolved' : 'conflict')
  assert.deepEqual(await page.locator('.resolution-name').allTextContents(), resolved ? owners : ['', '', '', ''])
  assert.equal(await page.locator('.closing-motion').evaluate((node) => node.hidden), true)
  assert.equal(await page.locator('.resolution-drawing').evaluate((node) => getComputedStyle(node).visibility), 'visible')
  assert.equal(await page.locator('#slide-title').count(), 1)
  const plots = await page.locator('.resolution-plot').evaluateAll((nodes, end) => nodes.map((node) =>
    ({ actual: node.getAttribute('points'), expected: node.dataset[end ? 'end' : 'start'] })), resolved)
  for (const plot of plots) assert.equal(plot.actual, plot.expected)
}

try {
  await server.listen()
  browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, reducedMotion: 'no-preference' })
  page.setDefaultTimeout(10000)
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(`${server.resolvedUrls.local[0]}#recommendation`)
  await page.locator('[data-closing]').waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.closing-copy .slide-heading')).opacity === '1')
  await page.evaluate(() => {
    const root = document.querySelector('[data-closing]')
    window.closingSvg = root.querySelector('.resolution-drawing')
    window.closingStats = { mutations: 0, layoutReads: 0, elapsed: 0 }
    for (const key of ['clientWidth', 'clientHeight']) {
      const get = Object.getOwnPropertyDescriptor(Element.prototype, key).get
      Object.defineProperty(root, key, { configurable: true, get() { window.closingStats.layoutReads++; return get.call(this) } })
    }
    window.closingObserver = new MutationObserver((records) => { window.closingStats.mutations += records.length })
    window.closingObserver.observe(window.closingSvg, { attributes: true, childList: true, characterData: true, subtree: true })
    window.addEventListener('keydown', () => {
      const start = performance.now()
      function frame(now) {
        if (root.dataset.state === 'resolved') {
          window.closingStats.elapsed = now - start
          window.closingObserver.disconnect()
        } else requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
    }, { capture: true, once: true })
  })
  await page.keyboard.press('ArrowRight')
  await settled(page, 'writing')
  assert.equal(await page.locator('.closing-motion').evaluate((node) => node.hidden), false)
  assert.equal(await page.evaluate(() => window.closingSvg === document.querySelector('.resolution-drawing')), true)
  await endpoint(page, true)
  await page.waitForFunction(() => window.closingStats.elapsed > 0)
  const stats = await page.evaluate(() => window.closingStats)
  assert.ok(stats.elapsed < 2500, `Closing took ${Math.round(stats.elapsed)} ms`)
  assert.ok(stats.mutations < 120, `Closing wrote ${stats.mutations} SVG mutations`)
  assert.ok(stats.layoutReads <= 2, `Closing read layout ${stats.layoutReads} times`)
  console.log(`Closing: ${Math.round(stats.elapsed)} ms, ${stats.mutations} SVG mutations, ${stats.layoutReads} layout reads`)

  await page.keyboard.press('ArrowLeft')
  await page.waitForFunction(() => document.querySelector('[data-closing]').dataset.moving === 'true')
  await page.keyboard.press('ArrowRight')
  await endpoint(page, true)
  await page.keyboard.press('ArrowLeft')
  await endpoint(page, false)
  await page.keyboard.press('ArrowRight')
  await page.setViewportSize({ width: 1280, height: 720 })
  await endpoint(page, true)
  await page.keyboard.press('ArrowLeft')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await endpoint(page, false)
  await page.keyboard.press('ArrowRight')
  await endpoint(page, true)

  for (const viewport of [{ width: 390, height: 844 }, { width: 320, height: 760 }]) {
    await page.setViewportSize(viewport)
    await page.keyboard.press('ArrowLeft')
    await endpoint(page, false)
    await page.keyboard.press('ArrowRight')
    await endpoint(page, true)
    const visible = await page.locator('.resolution-plot').evaluateAll((nodes) => nodes.every((node) => {
      const rect = node.getBoundingClientRect()
      return rect.left >= 0 && rect.right <= innerWidth && rect.top >= 0 && rect.bottom < innerHeight - 60
    }))
    assert.ok(visible, `A parcel is clipped at ${viewport.width}px`)
  }
  const fallback = await browser.newPage({ reducedMotion: 'no-preference' })
  fallback.on('pageerror', (error) => errors.push(error.message))
  await fallback.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function(type, ...args) { return type === '2d' ? null : original.call(this, type, ...args) }
  })
  await fallback.goto(`${server.resolvedUrls.local[0]}#thank-you`)
  await endpoint(fallback, true)
  assert.deepEqual(errors, [])
  console.log('Passed: continuity, reversal, resize, phone layouts, reduced motion and SVG fallback.')
} finally {
  await browser?.close()
  await server.close()
}
