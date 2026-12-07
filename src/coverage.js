import boundaries from './map/boundaries.json'
import regions from './map/regions.json'
import roadData from './map/regional-roads.json'

const clamp = (n) => Math.max(0, Math.min(1, n))
const phase = (p, a, b) => clamp((p - a) / (b - a))
const smooth = (n) => n * n * (3 - 2 * n)
const mix = (a, b, t) => a + (b - a) * t
const [longitude, latitude] = boundaries.city
const project = ([lon, lat]) => [(lon - longitude) * 111.2 * Math.cos(latitude * Math.PI / 180), (latitude - lat) * 111.2]
// Approximate town anchor from PNDP's Soa report (June 2022), p.15, not a municipal boundary.
const soa = project([11.6, 3 + 59 / 60])
const rings = boundaries.outline.find(({ name }) => name === 'Cameroon').polygons.map((ring) => ring.map(project))
const pathText = (shapes) => shapes.map((ring) => `M${ring.map((point) => point.join(',')).join(' ')}Z`).join('')
const countryText = pathText(rings)
const country = new Path2D(countryText)
const neighbor = new Path2D(pathText(boundaries.outline.filter(({ name }) => name !== 'Cameroon').flatMap(({ polygons }) => polygons.map((ring) => ring.map(project)))))
const regionText = pathText(regions.flatMap(({ rings }) => rings.map((ring) => ring.map(project))))
const regionLines = new Path2D(regionText)
const roads = [new Path2D(), new Path2D()]
roadData.forEach(([rank, coordinates]) => {
  for (let i = 0; i < coordinates.length; i += 2) {
    if (i) roads[rank].lineTo(coordinates[i] * .1, coordinates[i + 1] * .1)
    else roads[rank].moveTo(coordinates[i] * .1, coordinates[i + 1] * .1)
  }
})
const all = rings.flat()
const bounds = [Math.min(...all.map(([x]) => x)), Math.min(...all.map(([,y]) => y)), Math.max(...all.map(([x]) => x)), Math.max(...all.map(([,y]) => y))]
const center = [(bounds[0] + bounds[2]) / 2, (bounds[1] + bounds[3]) / 2]
const nationalSpan = (bounds[3] - bounds[1]) * 1.14

function camera(p) {
  if (p < .31) return { x: soa[0], y: soa[1], span: 14 }
  const regional = { x: soa[0] * .3, y: soa[1] * .3, span: 55 }
  if (p < .57) {
    const t = smooth(phase(p, .31, .54))
    return { x: mix(soa[0], regional.x, t), y: mix(soa[1], regional.y, t), span: 14 * Math.pow(55 / 14, t) }
  }
  const t = smooth(phase(p, .57, .92))
  return { x: mix(regional.x, center[0], t), y: mix(regional.y, center[1], t), span: 55 * Math.pow(nationalSpan / 55, t) }
}

function frame(view, p) {
  const portrait = view.width <= 720
  const top = portrait ? 340 : 70, bottom = view.height - 110
  const anchor = [portrait ? view.width / 2 : view.width * .7, (top + bottom) / 2]
  const cam = camera(p)
  const scale = (bottom - top) / cam.span
  return { ...cam, scale, anchor, x: anchor[0] - cam.x * scale, y: anchor[1] - cam.y * scale }
}

export function createCoverage(root) {
  const svg = root.querySelector('.coverage-drawing')
  svg.innerHTML = `<rect width="100%" height="100%" fill="#20372b"/>
    <g class="coverage-geography"><path d="${pathText(boundaries.outline.filter(({ name }) => name !== 'Cameroon').flatMap(({ polygons }) => polygons.map((ring) => ring.map(project))))}" fill="#294639"/>
      <path class="coverage-country" d="${countryText}" fill="#86aa71" stroke="#d5e8b3" stroke-width="1.5" vector-effect="non-scaling-stroke"/>
      <path d="${regionText}" fill="none" stroke="#d2e0ae" stroke-width=".8" vector-effect="non-scaling-stroke"/>
    </g><g class="coverage-pins" fill="#edf5d5" font-family="DM Sans Variable,sans-serif" font-size="15" font-weight="600">
      <path class="coverage-pin-lines" fill="none" stroke="#d9efa4" stroke-width="1"/>
      <circle class="coverage-soa-dot" r="3" fill="#d9efa4"/><text class="coverage-soa-label">Soa</text>
      <circle class="coverage-yaounde-dot" r="3"/><text class="coverage-yaounde-label">Yaoundé</text>
    </g>`
  let lastStage, lastList
  function stage(p) {
    const name = p < .33 ? 'soa' : p < .59 ? 'yaounde' : 'cameroon'
    const list = root.querySelector('.coverage-stages')
    if (name !== lastStage || list !== lastList) {
      root.dataset.coverageStage = name
      root.querySelectorAll('.coverage-step').forEach((node) => {
        if (node.dataset.place === name) node.setAttribute('aria-current', 'step')
        else node.removeAttribute('aria-current')
      })
      lastStage = name
      lastList = list
    }
    const state = p === 1 ? 'coverage-complete' : `coverage-${name}`
    if (root.dataset.state !== state) root.dataset.state = state
  }
  function pins(view, p) {
    const map = frame(view, p)
    return { map, soa: [map.x + soa[0] * map.scale, map.y + soa[1] * map.scale], yaounde: [map.x, map.y] }
  }
  return {
    draw(ctx, view, p, paintParcels) {
      stage(p)
      const { map, soa: s, yaounde: y } = pins(view, p)
      const reveal = smooth(phase(p, .015, .16))
      ctx.globalAlpha = reveal
      ctx.fillStyle = '#20372b'; ctx.fillRect(0, 0, view.width, view.height)
      ctx.save(); ctx.translate(map.x, map.y); ctx.scale(map.scale, map.scale)
      ctx.fillStyle = '#294639'; ctx.fill(neighbor)
      ctx.fillStyle = '#3a5943'; ctx.fill(country)
      ctx.save(); ctx.clip(country)
      const radius = p < .33 ? mix(.1, 3.2, smooth(phase(p, .1, .31)))
        : p < .59 ? mix(3.2, 22, smooth(phase(p, .33, .57)))
          : mix(22, 1600, smooth(phase(p, .59, .99)))
      ctx.beginPath(); ctx.arc(soa[0], soa[1], radius, 0, Math.PI * 2)
      ctx.fillStyle = '#86aa71'; ctx.fill()
      // Suggested local service coverage, not surveyed or administrative boundaries.
      if (map.span < 150) {
        const grid = Math.min(3, map.span / 12)
        ctx.beginPath()
        for (let x = -50; x <= 60; x += grid) { ctx.moveTo(x, -60); ctx.lineTo(x, 60) }
        for (let z = -60; z <= 60; z += grid) { ctx.moveTo(-50, z); ctx.lineTo(60, z) }
        ctx.strokeStyle = '#cee2b247'; ctx.lineWidth = .55 / map.scale; ctx.stroke()
      }
      ctx.restore()
      if (map.span < 900) {
        roads.forEach((road, i) => { ctx.strokeStyle = i ? '#e5ddb28c' : '#a9bd9270'; ctx.lineWidth = (i ? 1.1 : .65) / map.scale; ctx.stroke(road) })
      }
      ctx.strokeStyle = '#cadba6'; ctx.lineWidth = 1.2 / map.scale; ctx.stroke(country)
      if (map.span > 120) { ctx.strokeStyle = '#d2e0ae'; ctx.lineWidth = .65 / map.scale; ctx.stroke(regionLines) }
      ctx.restore()
      const zoom = smooth(phase(p, 0, .15))
      if (p < .18) {
        const origin = [view.x + 1080 * view.scale, view.y + 480 * view.scale]
        ctx.save()
        ctx.translate(mix(origin[0], s[0], zoom), mix(origin[1], s[1], zoom))
        ctx.scale(mix(1, .012, zoom), mix(1, .012, zoom))
        ctx.translate(-origin[0], -origin[1])
        // A separate opacity multiplier preserves the parcel renderer's own alpha settings.
        paintParcels(1 - phase(p, .12, .18))
        ctx.restore()
      }
      ctx.globalAlpha = reveal
      ctx.font = '600 15px "DM Sans Variable", sans-serif'; ctx.textAlign = 'left'
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'
      function pin(position, label, dx, dy) {
        if (position[0] < 12 || position[0] > view.width - 12 || position[1] < 80 || position[1] > view.height - 75) return
        ctx.fillStyle = '#e9f4c8'; ctx.beginPath(); ctx.arc(...position, 4, 0, Math.PI * 2); ctx.fill()
        ctx.strokeStyle = '#d9efa4'; ctx.lineWidth = 1
        ctx.beginPath(); ctx.moveTo(...position); ctx.lineTo(position[0] + dx, position[1] + dy); ctx.stroke()
        ctx.strokeStyle = '#20372b'; ctx.lineWidth = 4
        ctx.strokeText(label, position[0] + dx + 4, position[1] + dy + 4)
        ctx.fillText(label, position[0] + dx + 4, position[1] + dy + 4)
      }
      pin(s, 'Soa', 14, -25)
      if (p > .32) pin(y, 'Yaoundé', map.span > 200 ? -84 : 14, 25)
    },
    snapshot(view) {
      stage(1)
      const { map, soa: s, yaounde: y } = pins(view, 1)
      svg.setAttribute('viewBox', `0 0 ${view.width} ${view.height}`)
      svg.querySelector('.coverage-geography').setAttribute('transform', `translate(${map.x} ${map.y}) scale(${map.scale})`)
      for (const [prefix, point, dx, dy] of [['soa',s,14,-25],['yaounde',y,-84,25]]) {
        const dot = svg.querySelector(`.coverage-${prefix}-dot`), text = svg.querySelector(`.coverage-${prefix}-label`)
        dot.setAttribute('cx', point[0]); dot.setAttribute('cy', point[1])
        text.setAttribute('x', point[0] + dx + 4); text.setAttribute('y', point[1] + dy + 4)
      }
      svg.querySelector('.coverage-pin-lines').setAttribute('d', `M${s}l14,-25M${y}l-84,25`)
      svg.removeAttribute('hidden')
    },
    hide() { svg.setAttribute('hidden', '') },
  }
}
