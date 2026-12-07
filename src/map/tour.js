import { gsap } from 'gsap'
import { createFallback } from './fallback.js'
import { cities, countryLabels, parcelReveal, parcels, plotHeight, regions, stops } from './geography.js'
import { createScene } from './scene.js'

const mix = (start, end, amount) => start + (end - start) * amount

function cameraAt(position) {
  const index = Math.max(-2, Math.min(1, Math.floor(position)))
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

export function mountMap(root, reducedMotion, initialStep) {
  const viewport = root.querySelector('.geo-viewport')
  const surface = viewport.querySelector('.geo-surface')
  const labels = viewport.querySelector('.geo-labels')
  const message = viewport.querySelector('.geo-loading')
  const renderer = createScene(surface) || createFallback(surface)
  if (!renderer) {
    message.textContent = 'Map rendering is unavailable in this browser.'
    return
  }

  labels.innerHTML = countryLabels.map(({ name }) => `<span class="country-marker${name === 'Cameroon' ? ' country-focus' : ''}" hidden>${name}</span>`).join('')
    + cities.map(({ name, label }) => `<span class="city-marker ${label}"><i></i><b>${name}</b></span>`).join('')
    + regions.map(({ name }) => `<span class="region-marker">${name}</span>`).join('')
    + parcels.map(() => `<div class="parcel-question" hidden><span>?</span></div>`).join('')
  const cityMarkers = [...labels.querySelectorAll('.city-marker')]
  const countryMarkers = [...labels.querySelectorAll('.country-marker')]
  const regionMarkers = [...labels.querySelectorAll('.region-marker')]
  const plotMarkers = [...labels.querySelectorAll('.parcel-question')]
  const state = { position: initialStep }
  let target = initialStep
  let motion
  let sizeReady = false

  function place(element, [x, z], height) {
    const [left, top] = renderer.point(x, height, z)
    element.style.left = `${left}px`
    element.style.top = `${top}px`
  }

  function render() {
    if (!sizeReady) return
    const { position } = state
    root.dataset.position = position.toFixed(4)
    renderer.draw(cameraAt(position), position)
    countryMarkers.forEach((element, index) => {
      element.hidden = position < -1.25 || position > -.35
      if (!element.hidden) {
        element.style.opacity = Math.min(1, (position + 1.25) * 5, (-.35 - position) * 4)
        place(element, countryLabels[index].center, 0)
      }
    })
    cityMarkers.forEach((element, index) => {
      element.hidden = position < -.2 || (index === 0 ? position > 1.46 : position > .28)
      if (!element.hidden) place(element, cities[index].center, .19)
    })
    regionMarkers.forEach((element, index) => {
      element.hidden = position < -.2 || position > .17
      if (!element.hidden) place(element, regions[index].center, .13)
    })
    plotMarkers.forEach((element, index) => {
      element.hidden = parcelReveal(position, index) < .68
      if (!element.hidden) place(element, parcels[index].center, plotHeight + .002)
    })
  }

  const sizeObserver = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect
    if (!width || !height) return
    renderer.resize(Math.round(width), Math.round(height))
    sizeReady = true
    render()
  })
  sizeObserver.observe(viewport)

  function goTo(index) {
    motion?.kill()
    target = index
    root.dataset.moving = 'true'
    if (reducedMotion.matches) {
      state.position = index
      render()
      root.dataset.moving = 'false'
    } else {
      motion = gsap.to(state, {
        position: index, duration: Math.max(.55, Math.min(4.5, Math.abs(index - state.position) * 2.65)),
        ease: 'power2.inOut', onUpdate: render,
        onComplete: () => { root.dataset.moving = 'false' },
      })
    }
  }

  function onPreferenceChange() {
    if (reducedMotion.matches) goTo(target)
  }

  reducedMotion.addEventListener('change', onPreferenceChange)
  message.hidden = true
  root.dataset.ready = 'true'
  root.dataset.moving = 'false'
  return {
    goTo,
    destroy() {
      motion?.kill()
      sizeObserver.disconnect()
      reducedMotion.removeEventListener('change', onPreferenceChange)
      renderer.destroy()
    },
  }
}
