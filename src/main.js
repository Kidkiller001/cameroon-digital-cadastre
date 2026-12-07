import '@fontsource-variable/bricolage-grotesque/wght.css'
import '@fontsource-variable/dm-sans/wght.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './style.css'
import './map/style.css'
import { gsap } from 'gsap'
import {
  createIcons, Archive, ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, BookOpenCheck,
  ChartNoAxesCombined, CircleAlert, CircleCheck, ClipboardCheck, ClipboardList, CornerDownLeft,
  CornerDownRight, Download, FileCheck2, Files, GitCompare, Handshake, Headset, Inbox, Landmark, Layers,
  ListChecks, Maximize, MessageSquareCheck, MessagesSquare, Minimize, RotateCcw, ScanLine, ScanSearch,
  Settings2, ShieldCheck, Stamp, UserRound, X,
} from 'lucide'
import { sources } from './content.js'
import { icon } from './graphics.js'
import { slides } from './slides.js'
import { mountParcelResolution } from './resolution.js'

const icons = {
  Archive, ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, BookOpenCheck,
  ChartNoAxesCombined, CircleAlert, CircleCheck, ClipboardCheck, ClipboardList, CornerDownLeft,
  CornerDownRight, Download, FileCheck2, Files, GitCompare, Handshake, Headset, Inbox, Landmark, Layers,
  ListChecks, Maximize, MessageSquareCheck, MessagesSquare, Minimize, RotateCcw, ScanLine, ScanSearch,
  Settings2, ShieldCheck, Stamp, UserRound, X,
}
const paintIcons = (root) => createIcons({ icons, root })
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
let active = -1
let slideAnimation
let mapTour
let parcelResolution
let closingCopyAnimation

document.querySelector('#app').innerHTML = `<div class="deck">
  <main class="stage" id="stage" aria-labelledby="slide-title"></main>
  <footer class="deck-footer" aria-label="Presentation controls">
    <div class="deck-tools">
      <span id="slide-count"></span>
      <button class="icon-button" type="button" id="notes" aria-label="Speaker notes and sources" title="Speaker notes and sources">${icon('book-open')}</button>
      <button class="icon-button" type="button" id="export" aria-label="Export presentation" title="Export presentation">${icon('download')}</button>
      <button class="icon-button" type="button" id="fullscreen" aria-label="Enter fullscreen" title="Enter fullscreen">${icon('maximize')}</button>
    </div>
    <div class="slide-controls">
      <button class="icon-button" id="previous" type="button" aria-label="Previous slide" title="Previous slide">${icon('arrow-left')}</button>
      <button class="next-button" id="next" type="button" aria-label="Next slide" title="Next slide"></button>
    </div>
  </footer>
  <dialog class="deck-dialog" aria-labelledby="dialog-title">
    <div class="dialog-header"><h2 id="dialog-title">Speaker notes and sources</h2><form method="dialog"><button class="icon-button" aria-label="Close dialog">${icon('x')}</button></form></div>
    <div class="dialog-body"></div>
  </dialog>
  <div class="sr-only" id="announcement" aria-live="polite"></div>
</div>`

const deck = document.querySelector('.deck')
const stage = document.querySelector('#stage')
const count = document.querySelector('#slide-count')
const announcement = document.querySelector('#announcement')
const previous = document.querySelector('#previous')
const next = document.querySelector('#next')
const fullscreen = document.querySelector('#fullscreen')
const dialog = document.querySelector('dialog')
const dialogBody = dialog.querySelector('.dialog-body')
const dialogTitle = dialog.querySelector('#dialog-title')

function animateSlide(root, direction) {
  slideAnimation?.kill()
  if (reducedMotion.matches) return
  const elements = root.querySelectorAll('[data-reveal]')
  const bars = root.querySelectorAll('.bar-fill')
  const sequence = root.querySelectorAll('.problem-grid > article, .editorial-columns > article, .workflow-step, .evidence-layers > li, .roadmap > li, .case-example, .role-card, .evidence-node')
  slideAnimation = gsap.timeline()
  if (elements.length) {
    slideAnimation.from(elements, { autoAlpha: 0, x: direction * 13, y: 7, duration: .42,
      stagger: .06, ease: 'power2.out', clearProps: 'opacity,visibility,transform' })
  }
  if (sequence.length) {
    slideAnimation.from(sequence, { autoAlpha: 0, y: 18, duration: .5, stagger: .085,
      ease: 'power2.out', clearProps: 'opacity,visibility,transform' }, .18)
  }
  const donut = root.querySelector('.donut')
  if (donut) slideAnimation.from(donut, { scale: .86, rotation: -25, autoAlpha: 0, duration: .8,
    ease: 'power2.out', clearProps: 'opacity,visibility,transform' }, .15)
  if (bars.length) {
    slideAnimation.fromTo(bars, { scaleX: 0 }, { scaleX: 1, duration: .55, stagger: .045,
      ease: 'power2.out', clearProps: 'transform' }, .17)
  }
}

function showSlide(index, { updateHash = true, focus = false } = {}) {
  const slide = slides[index]
  if (!slide || active === index) return
  const direction = index > active ? 1 : -1
  const isMap = slide.mapStep !== undefined
  const sharedMap = isMap && slides[active]?.mapStep !== undefined
  const isClosing = slide.closingStep !== undefined
  const sharedClosing = isClosing && slides[active]?.closingStep !== undefined
  if (!sharedClosing) {
    parcelResolution?.destroy()
    parcelResolution = undefined
    closingCopyAnimation?.kill()
    closingCopyAnimation = undefined
  }
  active = index
  stage.dataset.slide = slide.id
  deck.classList.toggle('on-dark', isMap || isClosing)

  if (!sharedMap && !sharedClosing) {
    mapTour?.destroy()
    mapTour = undefined
    stage.innerHTML = slide.render()
    paintIcons(stage)
  }

  let animated = stage
  if (isMap) {
    const map = stage.querySelector('[data-map]')
    const copy = map.querySelector('.geo-copy')
    copy.innerHTML = slide.mapCopy()
    map.dataset.step = slide.mapStep
    animated = copy
    if (sharedMap) {
      mapTour?.goTo(slide.mapStep)
    } else {
      import('./map/tour.js').then(({ mountMap }) => {
        if (map.isConnected) mapTour = mountMap(map, reducedMotion, slides[active].mapStep)
      }).catch(() => {
        if (map.isConnected) map.querySelector('.geo-loading').textContent = 'The map could not be loaded.'
      })
    }
  }

  if (isClosing) {
    const scene = stage.querySelector('[data-closing]')
    const copy = scene.querySelector('.closing-copy')
    if (sharedClosing && !reducedMotion.matches) {
      slideAnimation?.kill()
      closingCopyAnimation?.kill()
      const outgoing = copy.lastElementChild
      copy.querySelectorAll('[aria-hidden="true"]').forEach((child) => child.remove())
      outgoing.setAttribute('aria-hidden', 'true')
      outgoing.querySelector('h1')?.removeAttribute('id')
      copy.insertAdjacentHTML('beforeend', slide.closingCopy())
      closingCopyAnimation = gsap.timeline()
        .to(outgoing, { autoAlpha: 0, y: -12, duration: .2, onComplete: () => outgoing.remove() }, 0)
        .fromTo(copy.lastElementChild, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .4,
          ease: 'power2.out', clearProps: 'opacity,visibility,transform' }, .1)
    } else {
      closingCopyAnimation?.kill()
      copy.innerHTML = slide.closingCopy()
    }
    animated = copy
    scene.querySelector('.closing-caption').innerHTML = slide.closingCaption || 'Illustrative parcels and fictional owners'
    if (sharedClosing) parcelResolution.goTo(slide.closingStep)
    else parcelResolution = mountParcelResolution(scene, reducedMotion, slide.closingStep)
  }

  count.textContent = `${index + 1} / ${slides.length}`
  announcement.textContent = `Slide ${index + 1} of ${slides.length}. ${slide.name}.`
  previous.disabled = index === 0
  const last = index === slides.length - 1
  next.innerHTML = icon(last ? 'rotate-ccw' : 'arrow-right')
  next.title = last ? 'Restart presentation' : 'Next slide'
  next.setAttribute('aria-label', next.title)
  paintIcons(next)
  if (updateHash) history.pushState(null, '', `#${slide.id}`)
  if (focus) {
    stage.querySelector('h1')?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }
  if (!sharedClosing) animateSlide(animated, direction)
}

reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) slideAnimation?.progress(1)
  if (reducedMotion.matches) closingCopyAnimation?.progress(1)
})

document.querySelector('#notes').addEventListener('click', () => {
  dialogTitle.textContent = 'Speaker notes and sources'
  dialogBody.innerHTML = `<p class="notes-copy">${slides[active].notes}</p>
    <h3 class="source-heading">Research sources</h3>
    <ul class="source-list">${Object.values(sources).map(({ title, url, detail }) => `<li><a href="${url}" target="_blank" rel="noopener">${title}${icon('arrow-up-right')}</a><p>${detail}</p></li>`).join('')}</ul>`
  paintIcons(dialogBody)
  dialog.showModal()
  dialog.scrollTop = 0
})

document.querySelector('#export').addEventListener('click', () => {
  dialogTitle.textContent = 'Export presentation'
  const filename = 'cameroon-digital-cadastre'
  dialogBody.innerHTML = `<div class="export-links">
    <a href="./exports/${filename}.pdf" download><strong>PDF</strong><small>All ${slides.length} slides</small></a>
    <a href="./exports/${filename}.pptx" download><strong>PowerPoint (.pptx)</strong><small>Slide images with speaker notes</small></a>
  </div>`
  dialog.showModal()
  dialog.scrollTop = 0
})

previous.addEventListener('click', () => showSlide(active - 1, { focus: true }))
next.addEventListener('click', () => showSlide((active + 1) % slides.length, { focus: true }))
fullscreen.hidden = !document.fullscreenEnabled
fullscreen.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    announcement.textContent = 'Fullscreen is unavailable in this browser window.'
  }
})
document.addEventListener('fullscreenchange', () => {
  const entered = Boolean(document.fullscreenElement)
  fullscreen.innerHTML = icon(entered ? 'minimize' : 'maximize')
  fullscreen.title = entered ? 'Exit fullscreen' : 'Enter fullscreen'
  fullscreen.setAttribute('aria-label', fullscreen.title)
  paintIcons(fullscreen)
})

document.addEventListener('keydown', (event) => {
  if (dialog.open || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  const onControl = Boolean(event.target.closest('button, a, input, select, textarea'))
  const key = event.code === 'Space' && !onControl ? 'PageDown' : event.key
  const destination = {
    ArrowRight: active + 1, PageDown: active + 1, ArrowLeft: active - 1, PageUp: active - 1,
    Home: 0, End: slides.length - 1,
  }[key]
  if (typeof destination !== 'number') return
  event.preventDefault()
  showSlide(destination, { focus: true })
})

function readHash() {
  const index = slides.findIndex(({ id }) => `#${id}` === location.hash)
  showSlide(Math.max(index, 0), { updateHash: false })
}

window.addEventListener('hashchange', readHash)
paintIcons(deck)
readHash()
