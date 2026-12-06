import boundaries from './boundaries.json'
import regionData from './regions.json'
import regionalRoadData from './regional-roads.json'
import cityRoadData from './yaounde-roads.json'
import districtData from './district.json'

const [longitude, latitude] = boundaries.city
const kmPerDegree = 111.2
const localLongitude = kmPerDegree * Math.cos(latitude * Math.PI / 180)

function project([lon, lat]) {
  return [(lon - longitude) * localLongitude, (latitude - lat) * kmPerDegree]
}

export const countries = boundaries.outline.map(({ name, polygons }) => ({
  name,
  shapes: polygons.map((ring) => ring.map(project)),
}))

const regionColors = ['#7a9a62', '#899364', '#81995e', '#769376', '#8ca573',
  '#648765', '#8e9d72', '#5f876d', '#87a177', '#6d9467']

export const regions = regionData.map(({ name, center, rings }, index) => ({
  name, center: project(center), shapes: rings.map((ring) => ring.map(project)), color: regionColors[index],
}))

export const cities = [
  { name: 'Yaoundé', center: [0, 0], label: 'major' },
  { name: 'Douala', center: project([9.708045, 4.062356]), label: 'major to-left' },
  { name: 'Bafoussam', center: project([10.409948, 5.490426]), label: 'minor to-left' },
  { name: 'Garoua', center: project([13.390025, 9.300012]), label: 'minor' },
  { name: 'Maroua', center: project([14.324696, 10.595566]), label: 'minor' },
]

function unpackRoads(roads, unit) {
  return roads.map(([major, coordinates]) => {
    const line = []
    for (let index = 0; index < coordinates.length; index += 2) {
      line.push([coordinates[index] * unit, coordinates[index + 1] * unit])
    }
    return [major, line]
  })
}

export const roadLayers = [
  { roads: unpackRoads(regionalRoadData, .1), widths: [.28, .52], weights: [.7, 1.3], height: .16 },
  { roads: unpackRoads(cityRoadData, .001), widths: [.005, .012], weights: [.7, 1.3], height: .20 },
  { roads: unpackRoads(districtData.roads, .001), widths: [.002, .0045], weights: [1.5, 2.8], height: .24 },
]

export const district = districtData.center
export const plotHeight = .245
const parcelColors = ['#e1d29a', '#b9c68a', '#d2ab77', '#a8bd98', '#d3bf81', '#b9c68a']
export const parcels = districtData.parcels.map((plot, index) => ({ ...plot, color: parcelColors[index] }))

export const stops = [
  { span: 1370, x: 34, z: -442, tilt: .98, orbit: -.17 },
  { span: 10.2, x: 0, z: 0, tilt: 1.16, orbit: .035 },
  { span: .8, x: district[0], z: district[1], tilt: 1.05, orbit: -.14 },
]

export function frame(view, width, height) {
  const portrait = width <= 720 && height > width
  const aspect = width / height
  const span = view.span * Math.max(1, .67 / aspect)
  return { span, shiftX: portrait ? 0 : .145, shiftY: portrait ? .08 : .008 }
}

const limit = (amount) => Math.min(1, Math.max(0, amount))

export function roadVisibility(span) {
  return [
    limit((900 - span) / 370) * limit((span - 12) / 40) * .75,
    limit((43 - span) / 28) * limit((span - 1.3) / 2.4) * .92,
    limit((4.8 - span) / 3.2) * .88,
  ]
}

export function parcelReveal(position, index) {
  return limit((position - 1.73 - index * .022) * 12)
}
