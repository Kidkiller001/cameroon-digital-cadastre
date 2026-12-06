import { countries, frame, parcelReveal, parcels, plotHeight, regions, roadLayers, roadVisibility } from './geography.js'

export function createFallback(container) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) return null
  container.append(canvas)
  let width = 1
  let height = 1
  let view
  let framing
  const ratio = Math.min(window.devicePixelRatio || 1, 1.65)

  function point(x, y, z) {
    const scale = height / framing.span
    const dx = x - view.x
    const dz = z - view.z
    const cos = Math.cos(view.orbit)
    const sin = Math.sin(view.orbit)
    return [
      (dx * cos - dz * sin) * scale + width * (.5 + framing.shiftX),
      (dz * cos + dx * sin) * scale * Math.sin(view.tilt) - y * .2 * scale + height * (.5 + framing.shiftY),
    ]
  }

  function trace(ring, y) {
    ring.forEach(([x, z], index) => {
      const [left, top] = point(x, y, z)
      if (index === 0) context.moveTo(left, top)
      else context.lineTo(left, top)
    })
  }

  function polygon(ring, fill, stroke, weight, y = 0) {
    context.beginPath()
    trace(ring, y)
    context.closePath()
    context.fillStyle = fill
    context.strokeStyle = stroke
    context.lineWidth = weight
    context.fill()
    context.stroke()
  }

  return {
    resize(w, h) {
      width = w
      height = h
      canvas.width = width * ratio
      canvas.height = height * ratio
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
    },
    draw(nextView, step) {
      view = nextView
      framing = frame(view, width, height)
      context.fillStyle = '#203a31'
      context.fillRect(0, 0, width, height)
      for (const { name, shapes } of countries) {
        const active = name === 'Cameroon'
        for (const ring of shapes) {
          polygon(ring, active ? '#719361' : '#2e493e', active ? '#aebe83' : '#4c6a5a', active ? 1.2 : 1)
        }
      }
      for (const { shapes, color } of regions) {
        for (const ring of shapes) polygon(ring, color, '#d6dfa1', .85, .09)
      }
      const levels = roadVisibility(view.span)
      roadLayers.forEach(({ roads, weights, height: y }, index) => {
        if (levels[index] <= .01) return
        for (const rank of [0, 1]) {
          context.beginPath()
          for (const [major, line] of roads) {
            if (major === rank) trace(line, y)
          }
          context.globalAlpha = levels[index] * (rank ? 1 : .7)
          context.strokeStyle = rank ? '#e5ddb2' : '#b4c39f'
          context.lineWidth = weights[rank]
          context.stroke()
        }
      })
      parcels.forEach(({ ring, color }, index) => {
        const opacity = parcelReveal(step, index)
        if (!opacity) return
        context.globalAlpha = opacity * .92
        polygon(ring, color, '#f4efc6', 1.5, plotHeight)
      })
      context.globalAlpha = 1
    },
    point,
    destroy: () => canvas.remove(),
  }
}
