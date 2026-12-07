import { gsap } from 'gsap'

export function mountParcelResolution(root, reducedMotion, initialStep = 0) {
  const svg = root.querySelector('.resolution-drawing')
  const viewport = root.querySelector('.closing-viewport')
  const cartography = root.querySelector('.closing-cartography')
  const polygons = [...root.querySelectorAll('polygon[data-start]')]
  const plots = [...root.querySelectorAll('.resolution-plot')]
  const corners = [...root.querySelectorAll('.resolution-corner')]
  const identities = [...root.querySelectorAll('.resolution-identity')]
  const boundaries = [...root.querySelectorAll('.resolution-boundary')]
  const names = [...root.querySelectorAll('.resolution-name')]
  const questions = root.querySelectorAll('.resolution-question')
  const labels = root.querySelectorAll('.resolution-label')
  const overlap = root.querySelectorAll('.resolution-overlap')
  const writing = { progress: 0 }
  let target = initialStep

  // Fit the parcel block while the surrounding streets and grid keep filling the viewport.
  const sizeObserver = new ResizeObserver(() => {
    const width = root.clientWidth, height = root.clientHeight
    if (!width || !height) return
    const portrait = width <= 720
    const left = portrait ? 12 : width * .44
    const right = width - (portrait ? 12 : 28)
    const top = portrait ? 340 : height * .1
    const bottom = height - (portrait ? 110 : 105)
    const scale = Math.min((right - left) / 900, (bottom - top) / 780)
    const x = left + ((right - left) - 900 * scale) / 2 - 660 * scale
    const y = top + ((bottom - top) - 780 * scale) / 2 - 95 * scale
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`)
    viewport.setAttribute('transform', `translate(${x} ${y}) scale(${scale})`)
  })
  sizeObserver.observe(root)

  polygons.forEach((polygon) => gsap.set(polygon, { attr: { points: polygon.dataset.start } }))
  plots.forEach((plot, index) => gsap.set(plot, { attr: {
    fill: plot.dataset.initialFill, stroke: plot.dataset.initialStroke, 'stroke-dasharray': index % 2 ? '10 7' : '0',
  } }))
  gsap.set(cartography, { svgOrigin: '1080 480', rotation: -11, scale: 1.13, x: -45, y: 30, opacity: .62 })
  gsap.set(questions, { opacity: 1 })
  gsap.set(labels, { opacity: 0 })
  gsap.set(overlap, { opacity: .55 })
  boundaries.forEach((line) => gsap.set(line, { strokeDasharray: line.getTotalLength(), strokeDashoffset: line.getTotalLength(), opacity: 0 }))
  names.forEach((name) => { name.textContent = '' })

  function update() {
    const time = timeline.time()
    root.dataset.progress = timeline.progress().toFixed(4)
    root.dataset.state = time < .001 ? 'conflict' : timeline.progress() > .9999 ? 'resolved' : time >= 2.2 ? 'writing' : 'resolving'
    names.forEach((name) => { name.textContent = name.dataset.owner.slice(0, Math.floor(name.dataset.owner.length * writing.progress + 1e-6)) })
  }
  const settled = () => { root.dataset.moving = 'false'; update() }
  const timeline = gsap.timeline({ paused: true, onUpdate: update, onComplete: settled, onReverseComplete: settled })
  timeline.to(cartography, { rotation: -4, scale: 1, x: 0, y: 0, opacity: 1, duration: 2.4, ease: 'power2.inOut' }, 0)
  polygons.forEach((polygon) => timeline.to(polygon, { attr: { points: polygon.dataset.end }, duration: 2.15, ease: 'power2.inOut' }, .15))
  plots.forEach((plot) => timeline.to(plot, { attr: { fill: plot.dataset.fill, stroke: plot.dataset.stroke, 'stroke-dasharray': '0 0' }, duration: 1.3 }, .5))
  corners.forEach((corner) => timeline.to(corner, { attr: { cx: corner.dataset.endX, cy: corner.dataset.endY }, duration: 2.15, ease: 'power2.inOut' }, .15))
  identities.forEach((identity) => timeline.to(identity, { attr: { transform: `translate(${identity.dataset.to})` }, duration: 2.15, ease: 'power2.inOut' }, .15))
  timeline.to(overlap, { opacity: 0, duration: 1.1 }, .55)
    .to(questions, { opacity: 0, duration: .45 }, 1.7)
    .to(boundaries, { strokeDashoffset: 0, opacity: 1, duration: .85, stagger: .15, ease: 'power2.out' }, 1.5)
    .to(writing, { progress: 1, duration: 1.15, ease: 'none' }, 2.2)
    .to(labels, { opacity: 1, duration: .45, stagger: .1 }, 3.1)

  function goTo(step) {
    target = step
    root.dataset.step = step
    root.dataset.moving = 'true'
    if (reducedMotion.matches) {
      timeline.pause().progress(step ? 1 : 0)
      settled()
    } else if (step) {
      timeline.play()
      if (timeline.progress() === 1) settled()
    } else {
      timeline.reverse()
      if (timeline.progress() === 0) settled()
    }
  }
  const onPreferenceChange = () => { if (reducedMotion.matches) goTo(target) }
  reducedMotion.addEventListener('change', onPreferenceChange)
  goTo(initialStep)
  update()
  return {
    goTo,
    destroy() {
      timeline.kill()
      sizeObserver.disconnect()
      reducedMotion.removeEventListener('change', onPreferenceChange)
    },
  }
}
