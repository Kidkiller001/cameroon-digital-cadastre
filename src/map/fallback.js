import { countries, earthRadius, frame, globePoint, limit, parcelReveal, parcels, plotHeight, project, regions, roadLayers, roadVisibility, unfoldAt } from './geography.js'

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
      (dz * cos + dx * sin) * scale * Math.sin(view.tilt) - y * Math.cos(view.tilt) * scale + height * (.5 + framing.shiftY),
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
      const unfold = unfoldAt(step)
      if (unfold < .7) {
        const [left, top] = point(0, -earthRadius, 0)
        context.globalAlpha = 1 - unfold / .7
        context.beginPath()
        context.arc(left, top, earthRadius * height / framing.span, 0, Math.PI * 2)
        context.fillStyle = '#172f28'
        context.fill()
        context.globalAlpha = 1
      }
      for (const { name, polygons, color } of countries) {
        const active = name === 'Cameroon'
        for (const ring of polygons) {
          const vertices = ring.map((coordinate) => {
            const sphere = globePoint(coordinate)
            const [x, z] = project(coordinate)
            return { position: [sphere[0] + (x - sphere[0]) * unfold, sphere[1] + (-35 - sphere[1]) * unfold, sphere[2] + (z - sphere[2]) * unfold],
              visibility: sphere[0] * Math.sin(view.orbit) * Math.cos(view.tilt) + (sphere[1] + earthRadius) * Math.sin(view.tilt) + sphere[2] * Math.cos(view.orbit) * Math.cos(view.tilt) }
          })
          const clipped = []
          for (let i = 0; i < vertices.length; i++) {
            const a = vertices[i], b = vertices[(i + 1) % vertices.length]
            if (unfold >= .8 || a.visibility >= 0) clipped.push(a.position)
            if (unfold < .8 && (a.visibility >= 0) !== (b.visibility >= 0)) {
              const t = a.visibility / (a.visibility - b.visibility)
              clipped.push(a.position.map((value, j) => value + (b.position[j] - value) * t))
            }
          }
          if (clipped.length < 3) continue
          context.beginPath()
          clipped.forEach((vertex, i) => { const p = point(...vertex); i ? context.lineTo(...p) : context.moveTo(...p) })
          context.closePath()
          context.fillStyle = active ? '#b5c882' : step < -.4 ? color : '#2e493e'
          context.strokeStyle = step < -.4 ? '#b7c893' : '#4c6a5a'
          context.lineWidth = .8
          context.fill()
          context.stroke()
        }
      }
      context.globalAlpha = limit((step + .55) / .55)
      for (const { shapes, color } of regions) {
        for (const ring of shapes) polygon(ring, color, '#d6dfa1', .85, .09)
      }
      context.globalAlpha = 1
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
