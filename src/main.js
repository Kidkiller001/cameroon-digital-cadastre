import '@fontsource-variable/bricolage-grotesque/wght.css'
import '@fontsource-variable/dm-sans/wght.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './style.css'
import './map/style.css'
import { gsap } from 'gsap'
import {
  createIcons, Archive, ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, BookOpenCheck,
  ChartNoAxesCombined, CircleAlert, CircleCheck, ClipboardCheck, ClipboardList, CornerDownLeft,
  CornerDownRight, DatabaseBackup, FileCheck2, Files, FileText, Focus, FolderOpen, FolderX, GitCompare,
  Handshake, Headset, History, Inbox, Landmark, Layers, ListChecks, LockKeyhole, Map, MapPin, Maximize,
  MessageSquareCheck, MessagesSquare, Minimize, PanelsTopLeft, Pause, Play, RotateCcw, ScanLine, ScanSearch, Settings2,
  ShieldCheck, Stamp, UserRound, UsersRound, X,
} from 'lucide'
import { sources } from './content.js'
import { icon, parcelMark } from './graphics.js'
import { casePanel, chapters, slides, targetPanel } from './slides.js'

const icons = {
  Archive, ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, BookOpenCheck,
  ChartNoAxesCombined, CircleAlert, CircleCheck, ClipboardCheck, ClipboardList, CornerDownLeft,
  CornerDownRight, DatabaseBackup, FileCheck2, Files, FileText, Focus, FolderOpen, FolderX, GitCompare,
  Handshake, Headset, History, Inbox, Landmark, Layers, ListChecks, LockKeyhole, Map, MapPin, Maximize,
  MessageSquareCheck, MessagesSquare, Minimize, PanelsTopLeft, Pause, Play, RotateCcw, ScanLine, ScanSearch, Settings2,
  ShieldCheck, Stamp, UserRound, UsersRound, X,
}
const paintIcons = (root) => createIcons({ icons, root })
const pad = (number) => String(number).padStart(2, '0')
const state = { case: 0, scenario: 1 }
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
let active = -1
let slideAnimation
let panelAnimation
let disposeMap

document.querySelector('#app').innerHTML = `<div class="deck">
  <header class="topbar">
    <button class="brand" type="button" data-jump="0" aria-label="Digital cadastre · Go to the first slide">
      <span class="brand-icon">${parcelMark}</span><span><strong>Digital cadastre</strong><small>CAMEROON · SOA CASE STUDY</small></span>
    </button>
    <nav class="chapters" aria-label="Presentation sections">
      ${chapters.map((chapter, index) => `<button class="chapter" type="button" data-chapter="${index}" data-jump="${slides.findIndex((slide) => slide.chapter === index)}">${chapter}</button>`).join('')}
    </nav>
    <div class="top-actions">
      <button class="icon-button" type="button" data-dialog="index" aria-label="All slides" title="All slides">${icon('panels-top-left')}</button>
      <button class="icon-button" type="button" data-dialog="notes" aria-label="Speaker notes and sources" title="Speaker notes and sources">${icon('book-open')}</button>
      <button class="icon-button" type="button" id="fullscreen" aria-label="Enter fullscreen" title="Enter fullscreen">${icon('maximize')}</button>
    </div>
  </header>
  <main class="stage" id="stage" aria-labelledby="slide-title"></main>
  <footer class="deck-footer">
    <div class="progress" aria-hidden="true">${slides.map(() => '<span></span>').join('')}</div>
    <div class="slide-count"><strong id="slide-count"></strong><small id="slide-name"></small></div>
    <div class="slide-controls">
      <span class="keyboard-hint" aria-hidden="true"><kbd>←</kbd><kbd>→</kbd> to navigate</span>
      <button class="icon-button" id="previous" type="button" aria-label="Previous slide" title="Previous slide">${icon('arrow-left')}</button>
      <button class="next-button" id="next" type="button"></button>
    </div>
  </footer>
  <span id="announcement" class="sr-only" aria-live="polite"></span>
  <dialog class="deck-dialog" aria-labelledby="dialog-title">
    <div class="dialog-header"><h2 id="dialog-title"></h2><form method="dialog"><button class="icon-button" aria-label="Close dialog">${icon('x')}</button></form></div>
    <div class="dialog-body"></div>
  </dialog>
</div>`

const stage = document.querySelector('#stage')
const count = document.querySelector('#slide-count')
const slideName = document.querySelector('#slide-name')
const announcement = document.querySelector('#announcement')
const previous = document.querySelector('#previous')
const next = document.querySelector('#next')
const fullscreen = document.querySelector('#fullscreen')
const progress = [...document.querySelectorAll('.progress span')]
const chapterButtons = [...document.querySelectorAll('[data-chapter]')]
const dialog = document.querySelector('dialog')
const dialogBody = dialog.querySelector('.dialog-body')

function animateBars(elements, timeline, position) {
  if (elements.length) {
    timeline.fromTo(elements, { scaleX: 0 }, { scaleX: 1, duration: .48, stagger: .045, ease: 'power2.out', clearProps: 'transform' }, position)
  }
}

function showSlide(index, { updateHash = true, focus = false } = {}) {
  if (!slides[index] || active === index) return
  const direction = index > active ? 1 : -1
  const slide = slides[index]
  active = index
  slideAnimation?.kill()
  panelAnimation?.kill()
  disposeMap?.()
  disposeMap = undefined
  stage.innerHTML = slide.render(state)
  count.textContent = `${pad(index + 1)} / ${pad(slides.length)}`
  slideName.textContent = slide.name
  announcement.textContent = `Slide ${index + 1} of ${slides.length}. ${slide.name}.`
  previous.disabled = index === 0
  next.innerHTML = index === slides.length - 1
    ? `${icon('rotate-ccw')} Restart`
    : `Next ${icon('arrow-right')}`
  chapterButtons.forEach((button, chapter) => {
    if (chapter === slide.chapter) button.setAttribute('aria-current', 'true')
    else button.removeAttribute('aria-current')
  })
  progress.forEach((segment, position) => {
    segment.classList.toggle('is-past', position < index)
    segment.classList.toggle('is-current', position === index)
  })
  if (updateHash) history.pushState(null, '', `#${slide.id}`)
  paintIcons(stage)
  paintIcons(next)
  const map = stage.querySelector('[data-map]')
  if (map) {
    import('./map/tour.js').then(({ mountMap }) => {
      if (map.isConnected) disposeMap = mountMap(map, reducedMotion)
    }).catch(() => {
      if (map.isConnected) map.querySelector('.geo-loading').textContent = 'The map could not be loaded.'
    })
  }
  if (focus) {
    stage.querySelector('h1')?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }
  if (!reducedMotion.matches) {
    slideAnimation = gsap.timeline()
    slideAnimation.from(stage.querySelectorAll('[data-reveal]'), {
      autoAlpha: 0, x: direction * 13, y: 7, duration: .42, stagger: .06, ease: 'power2.out',
      clearProps: 'opacity,visibility,transform',
    })
    animateBars(stage.querySelectorAll('.bar-fill'), slideAnimation, .24)
  }
}

function choose(button) {
  const { choice, value } = button.dataset
  const index = Number(value)
  if (index === state[choice]) return
  state[choice] = index
  button.parentElement.querySelectorAll('button').forEach((option) => {
    option.setAttribute('aria-pressed', String(option === button))
  })
  const isCase = choice === 'case'
  const panel = document.querySelector(isCase ? '#case-panel' : '#target-panel')
  panelAnimation?.kill()
  panel.innerHTML = isCase ? casePanel(index) : targetPanel(index)
  paintIcons(panel)
  if (!reducedMotion.matches) {
    panelAnimation = gsap.timeline()
    panelAnimation.from(panel.children, { opacity: .35, y: 5, duration: .25, stagger: .035, clearProps: 'opacity,transform' })
    animateBars(panel.querySelectorAll('.target-after .bar-fill'), panelAnimation, .04)
  }
}

function openDialog(kind) {
  const isIndex = kind === 'index'
  dialog.querySelector('#dialog-title').textContent = isIndex ? 'All slides' : 'Speaker notes and sources'
  dialogBody.innerHTML = isIndex
    ? `<ol class="index-list">${slides.map(({ name }, index) => `<li><button type="button" data-jump="${index}" ${index === active ? 'aria-current="step"' : ''}><small>${pad(index + 1)}</small>${name}</button></li>`).join('')}</ol>`
    : `<p class="notes-copy">${slides[active].notes}</p>
      <h3 class="source-heading">Research sources</h3>
      <p class="source-note">Based on the ECE final assessment, Digital Cadastre Transformation in Cameroon, 4 December 2026. Pilot targets are the group’s planning estimates.</p>
      <ul class="source-list">${Object.values(sources).map(({ title, url, detail }) => `<li><a href="${url}" target="_blank" rel="noopener">${title}${icon('arrow-up-right')}</a><p>${detail}</p></li>`).join('')}</ul>`
  paintIcons(dialogBody)
  dialog.showModal()
  dialog.scrollTop = 0
}

function syncFullscreen() {
  const entered = Boolean(document.fullscreenElement)
  fullscreen.innerHTML = icon(entered ? 'minimize' : 'maximize')
  fullscreen.title = entered ? 'Exit fullscreen' : 'Enter fullscreen'
  fullscreen.setAttribute('aria-label', fullscreen.title)
  paintIcons(fullscreen)
}

function readHash() {
  const index = slides.findIndex(({ id }) => `#${id}` === location.hash)
  showSlide(Math.max(index, 0), { updateHash: false })
}

document.querySelector('.deck').addEventListener('click', (event) => {
  const button = event.target.closest('button')
  if (!button) return
  if (button.dataset.jump !== undefined) {
    if (dialog.open) dialog.close()
    showSlide(Number(button.dataset.jump), { focus: true })
  } else if (button.dataset.dialog) {
    openDialog(button.dataset.dialog)
  } else if (button.dataset.choice) {
    choose(button)
  }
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
document.addEventListener('fullscreenchange', syncFullscreen)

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

window.addEventListener('hashchange', readHash)
paintIcons(document.querySelector('.deck'))
readHash()
