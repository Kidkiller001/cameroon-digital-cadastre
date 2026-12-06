import { cityRoads, countries, district, districtOutline, parcels } from './geography.js'

export function createFallback(container) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) return null
  container.append(canvas)

  let width = 1
  let height = 1
  let view
  const ratio = Math.min(window.devicePixelRatio || 1, 1.75)
  const point = (x, y, z) => {
    const scale = height / (view.span * Math.max(1, .95 * height / width))
    return [(x - view.x) * scale + width / 2, (z - view.z - y * .5) * scale + height / 2]
  }

  function path(ring, fill, stroke, weight, y = 0, offset = [0, 0]) {
    context.beginPath()
    ring.forEach(([x, z], index) => {
      const screen = point(x + offset[0], y, z + offset[1])
      if (index === 0) context.moveTo(...screen)
      else context.lineTo(...screen)
    })
    if (fill) {
      context.closePath()
      context.fillStyle = fill
      context.fill()
    }
    context.strokeStyle = stroke
    context.lineWidth = weight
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
      context.fillStyle = '#203a31'
      context.fillRect(0, 0, width, height)
      for (const { name, shapes } of countries) {
        const active = name === 'Cameroon'
        for (const ring of shapes) {
          path(ring, active ? '#668857' : '#314b40', active ? '#ceda9f' : '#557063', active ? 1.4 : 1)
        }
      }
      if (view.span < 84) {
        for (const [major, line] of cityRoads) {
          path(line, null, major ? '#d9d4a0' : '#91a782', major ? 1.3 : .65)
        }
      }
      if (step > 1.66) {
        path(districtOutline, '#6c7951', '#516444', 2, .015, district)
        parcels.forEach(({ ring, color }, index) => {
          if (step > 1.71 + index * .027) path(ring, color, '#e8e4ba', 1, .041, district)
        })
      }
    },
    point,
    destroy: () => canvas.remove(),
  }
}
