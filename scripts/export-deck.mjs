import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { PDFDocument } from 'pdf-lib'
import { chromium } from 'playwright'
import pptxgen from 'pptxgenjs'
import { createServer } from 'vite'

const output = new URL('../public/exports/', import.meta.url)
const title = 'Digital Cadastre Transformation in Cameroon'
const filename = 'cameroon-digital-cadastre'
const viewport = { width: 1600, height: 900 }
const wide = { x: 0, y: 0, w: 40 / 3, h: 7.5 }
const PDF = await PDFDocument.create()
PDF.setTitle(title)
const deck = new pptxgen()
deck.layout = 'LAYOUT_WIDE'
deck.title = title

const server = await createServer({ server: { host: '127.0.0.1' } })
let browser
try {
  await server.listen()
  browser = await chromium.launch({
    executablePath: process.env.CADASTRE_CHROMIUM_PATH,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  })
  const page = await browser.newPage({ viewport, reducedMotion: 'reduce' })
  await page.goto(server.resolvedUrls.local[0])
  await page.locator('#slide-title').waitFor()
  await page.emulateMedia({ media: 'screen' })

  const total = Number((await page.locator('#slide-count').innerText()).split('/')[1])
  for (let index = 0; index < total; index++) {
    const slideSources = await page.locator('.slide-sources a').evaluateAll((links) =>
      links.map((link) => `${link.textContent.trim()}: ${link.href}`))
    await page.locator('#notes').click()
    const notes = await page.locator('.notes-copy').textContent()
    await page.keyboard.press('Escape')

    const footer = page.locator('.deck-footer')
    await footer.evaluate((element) => { element.style.visibility = 'hidden' })
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map((image) => image.decode()))
    })
    if (await page.locator('[data-closing][data-step="2"]').count()) {
      await page.waitForFunction(() => document.querySelector('[data-closing]')?.dataset.coverageReady === 'true')
    }

    const map = page.locator('[data-map]')
    const onMap = await map.count()
    if (onMap) await map.locator('canvas').waitFor()
    const screenshot = await page.screenshot({ type: 'jpeg', quality: 94 })
    const slide = deck.addSlide()
    slide.addImage({ data: `image/jpeg;base64,${screenshot.toString('base64')}`, ...wide,
      altText: await page.locator('#slide-title').innerText() })
    slide.addNotes(slideSources.length ? `${notes}\n\nSources\n${slideSources.join('\n')}` : notes)

    if (onMap) {
      // Preserve the canvas as a print-safe image while retaining live map labels in the PDF.
      const surface = map.locator('.geo-surface')
      const mapImage = await surface.screenshot({ type: 'jpeg', quality: 94 })
      await surface.evaluate(async (element, data) => {
        const image = new Image()
        image.className = 'export-map-image'
        image.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'
        image.src = data
        await image.decode()
        element.append(image)
      }, `data:image/jpeg;base64,${mapImage.toString('base64')}`)
    }
    const slidePdf = await PDFDocument.load(await page.pdf({
      width: `${viewport.width}px`, height: `${viewport.height}px`, printBackground: true,
    }))
    if (slidePdf.getPageCount() !== 1) throw new Error(`Slide ${index + 1} spilled onto another page.`)
    const [pdfPage] = await PDF.copyPages(slidePdf, [0])
    PDF.addPage(pdfPage)

    if (onMap) await map.locator('.export-map-image').evaluate((element) => element.remove())
    await footer.evaluate((element) => { element.style.visibility = '' })
    console.log(`Rendered ${index + 1}/${total}`)
    if (index + 1 < total) await page.keyboard.press('ArrowRight')
  }

  await mkdir(output, { recursive: true })
  await writeFile(new URL(`${filename}.pdf`, output), await PDF.save())
  await deck.writeFile({ fileName: fileURLToPath(new URL(`${filename}.pptx`, output)), compression: true })
} finally {
  await browser?.close()
  await server.close()
}
