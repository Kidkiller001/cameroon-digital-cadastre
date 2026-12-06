import { gsap } from 'gsap'
import { createFallback } from './fallback.js'
import { district, parcels, stops } from './geography.js'
import { createScene } from './scene.js'

const mix = (start, end, amount) => start + (end - start) * amount

function cameraAt(position) {
  const index = Math.min(1, Math.floor(position))
  const fraction = position - index
  const start = stops[index]
  const end = stops[index + 1]
  const span = Math.exp(mix(Math.log(start.span), Math.log(end.span), fraction))
  const framing = (start.span - span) / (start.span - end.span)
  return {
    x: mix(start.x, end.x, framing),
    z: mix(start.z, end.z, framing),
    tilt: mix(start.tilt, end.tilt, fraction),
    orbit: mix(start.orbit, end.orbit, fraction),
    span,
  }
}

export function mountMap(root, reducedMotion) {
  const viewport = root.querySelector('.geo-viewport')
  const surface = viewport.querySelector('.geo-surface')
  const fallbackMessage = root.querySelector('.geo-loading')
  const controls = [...root.querySelectorAll('[data-map-step]')]
  const markers = [...root.querySelectorAll('.parcel-question')]
  const anchor = root.querySelector('.city-marker')
  const title = root.querySelector('.ownership-heading')
  const caption = root.querySelector('.geo-caption')
  const announcement = root.querySelector('.geo-announcement')
  const play = root.querySelector('.geo-play')
  const state = { position: 0 }
  let renderer = createScene(surface)
  let motion
  let activeStage = -1
  let automatic = false
  let paused = false
  if (!renderer) renderer = createFallback(surface)
  if (!renderer) {
    fallbackMessage.textContent = 'Map rendering is unavailable in this browser.'
    return () => {}
  }

  fallbackMessage.hidden = true
  root.dataset.ready = 'true'
  controls.forEach((button) => { button.disabled = false })
  play.disabled = false
  play.hidden = reducedMotion.matches

  function place(element, x, y, z) {
    const [left, top] = renderer.point(x, y, z)
    element.style.left = `${left}px`
    element.style.top = `${top}px`
  }

  function render() {
    const { position } = state
    const view = cameraAt(position)
    renderer.draw(view, position)
    place(anchor, 0, position < .9 ? 0 : .018, 0)
    anchor.hidden = position > 1.56
    anchor.classList.toggle('city-marker-close', position > .9)
    const stage = position >= 1.83 ? 2 : position >= .86 ? 1 : 0
    markers.forEach((marker, index) => {
      const [x, z] = parcels[index].center
      marker.hidden = position < 1.83 + index * .022
      if (!marker.hidden) place(marker, x + district[0], .067, z + district[1])
    })
    if (activeStage !== stage) {
      activeStage = stage
      root.dataset.mapStage = String(stage)
      caption.textContent = stops[stage].caption
      controls.forEach((button, index) => button.setAttribute('aria-pressed', String(index === stage)))
      title.setAttribute('aria-hidden', String(stage !== 2))
      announcement.textContent = stage === 2 ? 'Who owns what? Six fictional parcels have unverified claims.' : stops[stage].caption
    }
  }

  function resize() {
    const { width, height } = viewport.getBoundingClientRect()
    if (!width || !height) return
    renderer.resize(Math.round(width), Math.round(height))
    render()
  }

  function playLabel(label) {
    play.setAttribute('aria-label', label)
    play.title = label
    root.dataset.playState = label === 'Pause map tour' ? 'playing' : label === 'Resume map tour' ? 'paused' : 'idle'
  }

  function stopMotion() {
    motion?.kill()
    motion = undefined
    automatic = false
    paused = false
    playLabel('Replay map tour')
  }

  function jump(index) {
    stopMotion()
    if (reducedMotion.matches) {
      state.position = index
      render()
    } else {
      motion = gsap.to(state, {
        position: index, duration: Math.max(.45, Math.abs(index - state.position) * 1.45),
        ease: 'power2.inOut', onUpdate: render,
      })
    }
  }

  function runTour() {
    stopMotion()
    state.position = 0
    render()
    automatic = true
    playLabel('Pause map tour')
    motion = gsap.timeline({ onUpdate: render, onComplete: stopMotion })
      .to(state, { position: 1, duration: 2.8, ease: 'power2.inOut' }, .8)
      .to(state, { position: 2, duration: 2.5, ease: 'power2.inOut' }, 4.5)
  }

  function onClick(event) {
    const button = event.target.closest('button')
    if (!button) return
    if (button.dataset.mapStep !== undefined) {
      jump(Number(button.dataset.mapStep))
      return
    }
    if (button !== play) return
    if (!automatic) runTour()
    else if (paused) {
      paused = false
      motion.resume()
      playLabel('Pause map tour')
    } else {
      paused = true
      motion.pause()
      playLabel('Resume map tour')
    }
  }

  function onPreferenceChange() {
    stopMotion()
    play.hidden = reducedMotion.matches
    if (reducedMotion.matches) jump(Math.round(state.position))
  }

  const sizeObserver = new ResizeObserver(resize)
  sizeObserver.observe(viewport)
  root.addEventListener('click', onClick)
  reducedMotion.addEventListener('change', onPreferenceChange)
  resize()
  if (!reducedMotion.matches) runTour()

  return () => {
    stopMotion()
    sizeObserver.disconnect()
    root.removeEventListener('click', onClick)
    reducedMotion.removeEventListener('change', onPreferenceChange)
    renderer.destroy()
  }
}
