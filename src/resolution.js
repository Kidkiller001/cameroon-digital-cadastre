import { gsap } from 'gsap'

const duration = 1.58
const ease = gsap.parseEase('power2.inOut')
const phase = (p, start, end) => Math.max(0, Math.min(1, (p - start) / (end - start)))
const mix = (a, b, p) => a + (b - a) * p
const points = (value) => value.split(' ').map((point) => point.split(',').map(Number))
const displayFont = '"Bricolage Grotesque Variable", sans-serif'
const monoFont = '"IBM Plex Mono", monospace'

function camera(p) {
  const t = ease(phase(p, 0, .63))
  const angle = mix(-11, -4, t) * Math.PI / 180
  const scale = mix(1.13, 1, t)
  const a = scale * Math.cos(angle), b = scale * Math.sin(angle), c = -b, d = a
  return { matrix: [a, b, c, d, 1080 - 45 * (1 - t) - a * 1080 - c * 480,
    480 + 30 * (1 - t) - b * 1080 - d * 480], opacity: mix(.62, 1, t) }
}

export function mountParcelResolution(root, reducedMotion, initialStep = 0) {
  const surfaces = root.querySelectorAll('.closing-map svg')
  const viewports = root.querySelectorAll('.closing-viewport')
  const svg = root.querySelector('.resolution-drawing')
  const cartography = root.querySelector('.closing-cartography')
  const canvas = root.querySelector('.closing-motion')
  const context = canvas.getContext('2d')
  const plots = [...root.querySelectorAll('.resolution-plot')].map((node, index) => ({
    node, index, start: points(node.dataset.start), end: points(node.dataset.end),
    fill: node.dataset.fill, stroke: node.dataset.stroke,
    initialFill: node.dataset.initialFill, initialStroke: node.dataset.initialStroke,
    fillColor: gsap.utils.interpolate(node.dataset.initialFill, node.dataset.fill),
    strokeColor: gsap.utils.interpolate(node.dataset.initialStroke, node.dataset.stroke),
  }))
  const identities = [...root.querySelectorAll('.resolution-identity')].map((node) => ({
    anchor: node.getAttribute('transform').match(/[-\d.]+/g).map(Number),
    name: node.querySelector('.resolution-name'), label: node.querySelector('.resolution-label'),
    question: node.querySelector('.resolution-question'), owner: node.querySelector('.resolution-name').dataset.owner,
  }))
  const overlaps = [...root.querySelectorAll('.resolution-overlap')].map((node) => ({
    node, shape: new Path2D(`M${node.getAttribute('points')}Z`),
    clip: new Path2D(`M${root.querySelector(node.getAttribute('clip-path').slice(4, -1)).firstElementChild.getAttribute('points')}Z`),
  }))
  const boundaries = [...root.querySelectorAll('.resolution-boundary')].map((node) => ({
    node, path: new Path2D(node.getAttribute('d')), length: node.getTotalLength(),
  }))
  const state = { progress: 0 }
  const expansion = { progress: 0 }
  let target = initialStep, moving = false, destroyed = false
  let coverage, coverageLoading, coverageMotion, coverageActive = false, lastCoveragePaint = 0
  let view = { x: 0, y: 0, scale: 1, ratio: 1, width: 0, height: 0 }

  function diagnostics() {
    const p = state.progress
    const progress = p.toFixed(1)
    const status = p < .0001 ? 'conflict' : p > .9999 ? 'resolved' : p >= .52 ? 'writing' : 'resolving'
    if (root.dataset.progress !== progress) root.dataset.progress = progress
    if (root.dataset.state !== status) root.dataset.state = status
  }

  function snapshot(p) {
    const pose = camera(p)
    cartography.setAttribute('transform', `matrix(${pose.matrix.join(' ')})`)
    cartography.setAttribute('opacity', pose.opacity)
    plots.forEach((plot) => {
      plot.node.setAttribute('points', plot.node.dataset[p ? 'end' : 'start'])
      plot.node.setAttribute('fill', p ? plot.fill : plot.initialFill)
      plot.node.setAttribute('stroke', p ? plot.stroke : plot.initialStroke)
      plot.node.setAttribute('stroke-dasharray', !p && plot.index % 2 ? '10 7' : '0')
    })
    overlaps.forEach(({ node }) => { node.style.opacity = p ? '0' : '.55'; node.style.visibility = p ? 'hidden' : 'visible' })
    boundaries.forEach(({ node, length }) => {
      node.style.strokeDasharray = length
      node.style.strokeDashoffset = p ? 0 : length
      node.style.opacity = p ? 1 : 0
    })
    identities.forEach(({ name, question, label, owner }) => {
      const text = p ? owner : ''
      if (name.textContent !== text) name.textContent = text
      question.style.opacity = p ? 0 : 1
      label.style.opacity = p ? 1 : 0
    })
    svg.style.visibility = ''
    canvas.hidden = true
    moving = false
    root.dataset.moving = 'false'
    diagnostics()
  }

  function paintParcels(opacity = 1) {
    const p = state.progress, pose = camera(p)
    pose.opacity *= opacity
    const morph = ease(phase(p, .05, .6)), color = phase(p, .08, .4)
    context.translate(view.x, view.y)
    context.scale(view.scale, view.scale)
    context.transform(...pose.matrix)
    const trace = (ring) => { context.beginPath(); ring.forEach(([x, y], i) => i ? context.lineTo(x, y) : context.moveTo(x, y)); context.closePath() }
    plots.forEach((plot) => {
      const ring = plot.start.map((point, i) => point.map((n, j) => mix(n, plot.end[i][j], morph)))
      trace(ring)
      context.fillStyle = plot.fillColor(color)
      context.globalAlpha = pose.opacity * .24
      context.fill()
      context.globalAlpha = pose.opacity
      context.lineWidth = 3
      context.strokeStyle = plot.strokeColor(color)
      context.setLineDash(plot.index % 2 && color < .99 ? [10 * (1 - color), 7 * (1 - color)] : [])
      context.stroke()
      context.setLineDash([])
      context.fillStyle = plot.stroke
      ring.forEach(([x,y]) => { context.beginPath(); context.arc(x,y,5,0,Math.PI*2); context.fill() })
    })
    const hatch = 1 - phase(p, 0, .13)
    if (hatch) overlaps.forEach(({ shape, clip }) => {
      context.save(); context.clip(shape); context.clip(clip)
      context.globalAlpha = pose.opacity * .55 * hatch
      context.strokeStyle = '#efb287'; context.lineWidth = 4; context.beginPath()
      for (let x = -200; x < 2000; x += 17) { context.moveTo(x, -100); context.lineTo(x - 750, 1000) }
      context.stroke(); context.restore()
    })
    const border = phase(p, .41, .69)
    context.strokeStyle = '#e9f3bc'; context.lineWidth = 4
    boundaries.forEach(({ path, length }) => {
      context.globalAlpha = pose.opacity * border
      context.setLineDash([length]); context.lineDashOffset = length * (1 - border); context.stroke(path)
    })
    context.setLineDash([]); context.lineDashOffset = 0
    context.textAlign = 'center'
    identities.forEach(({ anchor: [x,y], owner, label }) => {
      context.globalAlpha = pose.opacity * (1 - phase(p, .38, .5))
      context.fillStyle = '#fff0db'; context.font = `650 58px ${displayFont}`
      if ('letterSpacing' in context) context.letterSpacing = '0px'
      context.fillText('?', x, y + 10)
      const text = owner.slice(0, Math.floor(owner.length * phase(p, .52, .84) + 1e-6))
      context.globalAlpha = pose.opacity
      context.fillStyle = '#f2f6df'; context.font = `700 40px ${displayFont}`
      if ('letterSpacing' in context) context.letterSpacing = '-1.4px'
      context.fillText(text, x, y)
      context.globalAlpha = pose.opacity * phase(p, .79, 1)
      context.fillStyle = '#c6d9bb'; context.font = `500 13px ${monoFont}`
      if ('letterSpacing' in context) context.letterSpacing = '0px'
      context.fillText(label.textContent, x, y + 31)
    })
  }

  function draw() {
    if (!context || !moving || destroyed) return
    if (coverageActive && expansion.progress > 0 && expansion.progress < 1) {
      const now = performance.now()
      if (now - lastCoveragePaint < 1000 / 30) return
      lastCoveragePaint = now
    }
    context.setTransform(view.ratio, 0, 0, view.ratio, 0, 0)
    // Read size only in ResizeObserver, never after animation writes in this frame.
    context.clearRect(0, 0, view.width, view.height)
    if (coverageActive && coverage) coverage.draw(context, view, expansion.progress, paintParcels)
    else { paintParcels(); diagnostics() }
  }

  const timeline = gsap.timeline({ paused: true, onUpdate: draw,
    onComplete: () => snapshot(1), onReverseComplete: () => snapshot(0) })
    .to(state, { progress: 1, duration, ease: 'none' })

  function goTo(step) {
    target = step
    root.dataset.step = step
    if (step === 2) {
      timeline.pause().progress(1, true)
      snapshot(1)
      if (!coverageLoading) coverageLoading = import('./coverage.js').then(({ createCoverage }) => {
        if (destroyed) return
        coverage = createCoverage(root)
        root.dataset.coverageReady = 'true'
      })
      coverageLoading.then(() => { if (!destroyed && target === 2 && coverage) startCoverage() })
      return
    }
    if (coverageActive) {
      if (reducedMotion.matches || !context || expansion.progress === 0) finishCoverageBack()
      else { moving = true; root.dataset.moving = 'true'; canvas.hidden = false; coverage.hide(); coverageMotion.timeScale(9).reverse() }
      return
    }
    if (reducedMotion.matches || !context || state.progress === step) {
      timeline.pause().progress(step, true)
      snapshot(step)
      return
    }
    moving = true
    root.dataset.moving = 'true'
    draw()
    canvas.hidden = false
    svg.style.visibility = 'hidden'
    if (step) timeline.play()
    else timeline.reverse()
  }

  function finishCoverageBack() {
    coverageMotion?.pause().progress(0, true)
    expansion.progress = 0
    coverageActive = false
    coverage?.hide()
    timeline.pause().progress(target ? 1 : 0, true)
    snapshot(target ? 1 : 0)
  }

  function finishCoverage() {
    coverage.snapshot(view)
    canvas.hidden = true
    moving = false
    root.dataset.moving = 'false'
  }

  function startCoverage() {
    if (!coverageMotion) coverageMotion = gsap.timeline({ paused: true, onUpdate: draw,
      onComplete: finishCoverage, onReverseComplete: finishCoverageBack })
      .to(expansion, { progress: 1, duration: 11, ease: 'none' })
    coverageActive = true
    coverage.hide()
    svg.style.visibility = 'hidden'
    if (reducedMotion.matches || !context) {
      coverageMotion.pause().progress(1, true)
      finishCoverage()
    } else {
      moving = true
      root.dataset.moving = 'true'
      canvas.hidden = false
      lastCoveragePaint = 0
      draw()
      coverageMotion.timeScale(1).play()
      if (expansion.progress === 1) finishCoverage()
    }
  }

  const sizeObserver = new ResizeObserver(() => {
    const width = root.clientWidth, height = root.clientHeight
    if (!width || !height) return
    const portrait = width <= 720
    const left = portrait ? 12 : width * .44, right = width - (portrait ? 12 : 28)
    const top = portrait ? 340 : height * .1, bottom = height - (portrait ? 110 : 105)
    const scale = Math.min((right - left) / 900, (bottom - top) / 780)
    view = { x: left + (right - left - 900 * scale) / 2 - 660 * scale,
      y: top + (bottom - top - 780 * scale) / 2 - 95 * scale, scale, ratio: Math.min(devicePixelRatio || 1, 1.5), width, height }
    surfaces.forEach((surface) => surface.setAttribute('viewBox', `0 0 ${width} ${height}`))
    viewports.forEach((viewport) => viewport.setAttribute('transform', `translate(${view.x} ${view.y}) scale(${scale})`))
    canvas.width = Math.round(width * view.ratio); canvas.height = Math.round(height * view.ratio)
    if (coverageActive && expansion.progress === 1 && !moving) coverage.snapshot(view)
    else draw()
  })
  sizeObserver.observe(root)
  const onPreferenceChange = () => { if (reducedMotion.matches) goTo(target) }
  reducedMotion.addEventListener('change', onPreferenceChange)
  document.fonts.ready.then(() => { if (!destroyed) draw() })
  snapshot(0)
  goTo(initialStep)
  return {
    goTo,
    destroy() {
      destroyed = true
      timeline.kill()
      coverageMotion?.kill()
      sizeObserver.disconnect()
      reducedMotion.removeEventListener('change', onPreferenceChange)
    },
  }
}
