import boundaries from './boundaries.json'
import roads from './yaounde-roads.json'

export const [longitude, latitude] = boundaries.city
const kmPerDegree = 111.2
const localLongitude = kmPerDegree * Math.cos(latitude * Math.PI / 180)

export function project([lon, lat]) {
  return [(lon - longitude) * localLongitude, (latitude - lat) * kmPerDegree]
}

export const countries = boundaries.outline.map(({ name, polygons }) => ({
  name,
  shapes: polygons.map((ring) => ring.map(project)),
}))

export const cityRoads = roads.map(([major, line]) => [major, line.map(project)])

export const district = [0.26, 0.39]
export const districtOutline = [[-.34, -.22], [.32, -.27], [.36, .22], [-.3, .27]]
const rows = [
  [[-.31, -.19], [-.11, -.205], [.108, -.221], [.29, -.236]],
  [[-.298, .01], [-.09, -.005], [.119, -.022], [.306, -.035]],
  [[-.285, .23], [-.08, .214], [.13, .199], [.323, .18]],
]
const parcelColors = ['#a7b575', '#c4c792', '#d2ab77', '#a8bd98', '#c0a76e', '#b9c68a']

export const parcels = parcelColors.map((color, index) => {
  const row = Math.floor(index / 3)
  const column = index % 3
  const corners = [rows[row][column], rows[row][column + 1], rows[row + 1][column + 1], rows[row + 1][column]]
  const center = corners.reduce(([x, z], [px, pz]) => [x + px / 4, z + pz / 4], [0, 0])
  return {
    id: `P-0${index + 1}`,
    color,
    center,
    ring: corners.map(([x, z]) => [x + (center[0] - x) * .07, z + (center[1] - z) * .07]),
  }
})

export const stops = [
  { label: 'Cameroon', caption: 'Cameroon', span: 1370, x: 34, z: -442, tilt: .99, orbit: -.17 },
  { label: 'Yaoundé', caption: 'Yaoundé · 3.87°N, 11.51°E', span: 9.6, x: 0, z: 0, tilt: 1.12, orbit: .04 },
  { label: 'Parcels', caption: 'Illustrative parcels', span: .97, x: district[0], z: district[1], tilt: .94, orbit: -.21 },
]
