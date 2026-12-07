import {
  BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group, Line, LineBasicMaterial,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, Shape, ShapeGeometry, SphereGeometry,
} from 'three'
import { countries, earthRadius, globePoint, limit, localCountries, project, unfoldAt } from './geography.js'

// Subdivide the planar triangulation so country fills follow the Earth's curvature.
function subdivide(a, b, c, output, depth = 0) {
  const distance = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1])
  const lengths = [distance(a, b), distance(b, c), distance(c, a)]
  const longest = Math.max(...lengths)
  if (depth >= 14 || longest < 7) {
    output.push(a, b, c)
    return
  }
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
  // Split only the long edge: neighboring triangles then share identical edge points.
  if (longest === lengths[0]) {
    const ab = mid(a, b)
    subdivide(a, ab, c, output, depth + 1)
    subdivide(ab, b, c, output, depth + 1)
  } else if (longest === lengths[1]) {
    const bc = mid(b, c)
    subdivide(a, b, bc, output, depth + 1)
    subdivide(a, bc, c, output, depth + 1)
  } else {
    const ca = mid(c, a)
    subdivide(a, b, ca, output, depth + 1)
    subdivide(ca, b, c, output, depth + 1)
  }
}

function positions(coordinates) {
  const sphere = [], flat = []
  for (const coordinate of coordinates) {
    sphere.push(...globePoint(coordinate))
    const [x, z] = project(coordinate)
    flat.push(x, -36, z)
  }
  return { sphere: new Float32Array(sphere), flat: new Float32Array(flat) }
}

function landGeometry(ring) {
  const shape = new Shape()
  ring.forEach(([lon, lat], index) => index ? shape.lineTo(lon, lat) : shape.moveTo(lon, lat))
  const seed = new ShapeGeometry(shape)
  const points = seed.attributes.position
  const indices = seed.index.array
  const coordinates = []
  for (let index = 0; index < indices.length; index += 3) {
    const triangle = [0, 1, 2].map((offset) => [points.getX(indices[index + offset]), points.getY(indices[index + offset])])
    subdivide(...triangle, coordinates)
  }
  seed.dispose()
  const { sphere, flat } = positions(coordinates)
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(sphere, 3))
  geometry.morphAttributes.position = [new Float32BufferAttribute(flat, 3)]
  return geometry
}

export function createWorld(scene) {
  const group = new Group()
  const shapes = []
  const edges = []
  const baseColor = new Color('#839d70')
  const mutedColor = new Color('#2e493e')
  const localNames = new Set(localCountries.map(({ name }) => name))
  for (const { name, polygons, color } of countries) {
    for (const ring of polygons) {
      const fill = new Mesh(landGeometry(ring), new MeshBasicMaterial({ color: baseColor, side: DoubleSide, transparent: localNames.has(name) }))
      fill.frustumCulled = false
      group.add(fill)
      shapes.push({ fill, name, color: new Color(name === 'Cameroon' ? '#d9e79b' : color) })
      const coordinates = positions(ring)
      const geometry = new BufferGeometry()
      geometry.setAttribute('position', new Float32BufferAttribute(coordinates.sphere.slice(), 3))
      const line = new Line(geometry, new LineBasicMaterial({ color: '#c7d5a5', transparent: true, opacity: .12 }))
      line.frustumCulled = false
      group.add(line)
      edges.push({ line, name, ...coordinates })
    }
  }
  scene.add(group)

  const ocean = new Mesh(new SphereGeometry(earthRadius - 28, 96, 64),
    new MeshStandardMaterial({ color: '#1b3c32', roughness: 1, transparent: true }))
  ocean.position.y = -earthRadius
  scene.add(ocean)
  let lastUnfold = -1
  return {
    draw(position) {
      const unfold = unfoldAt(position)
      const divisions = limit((position + 1.9) * 2.2)
      const local = limit((position + .55) / .55)
      ocean.visible = unfold < .7
      ocean.material.opacity = 1 - limit(unfold / .7)
      for (const { fill, name, color } of shapes) {
        fill.morphTargetInfluences[0] = unfold
        fill.material.color.copy(baseColor).lerp(color, divisions)
        if (name !== 'Cameroon') fill.material.color.lerp(mutedColor, local)
        if (localNames.has(name)) {
          fill.material.opacity = 1 - local
          fill.visible = local < 1
        }
      }
      for (const { line, name, sphere, flat } of edges) {
        if (unfold !== lastUnfold) {
          const attribute = line.geometry.attributes.position
          for (let i = 0; i < sphere.length; i++) attribute.array[i] = sphere[i] + (flat[i] - sphere[i]) * unfold
          attribute.needsUpdate = true
        }
        line.material.opacity = (.12 + divisions * .65) * (1 - local * .65) * (localNames.has(name) ? 1 - local : 1)
      }
      lastUnfold = unfold
    },
  }
}
