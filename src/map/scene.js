import {
  AmbientLight, BufferGeometry, Color, DirectionalLight, ExtrudeGeometry, Float32BufferAttribute,
  GridHelper, Group, Line, LineBasicMaterial, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  OrthographicCamera, Scene, Shape, ShapeGeometry, Vector3, WebGLRenderer,
} from 'three'
import { cityRoads, countries, district, districtOutline, parcels } from './geography.js'

function flatShape(ring) {
  const shape = new Shape()
  ring.forEach(([x, z], index) => {
    if (index === 0) shape.moveTo(x, -z)
    else shape.lineTo(x, -z)
  })
  shape.closePath()
  return shape
}

function extruded(ring, height, top, side) {
  const geometry = new ExtrudeGeometry(flatShape(ring), { depth: height, bevelEnabled: false, steps: 1 })
  geometry.rotateX(-Math.PI / 2)
  return new Mesh(geometry, [
    new MeshStandardMaterial({ color: top, roughness: 1 }),
    new MeshStandardMaterial({ color: side, roughness: 1 }),
  ])
}

function outline(ring, height, color) {
  return new Line(
    new BufferGeometry().setFromPoints(ring.map(([x, z]) => new Vector3(x, height, z))),
    new LineBasicMaterial({ color }),
  )
}

const countryDepth = 35

function mapCountries(scene) {
  for (const country of countries) {
    const active = country.name === 'Cameroon'
    for (const ring of country.shapes) {
      const mesh = active
        ? extruded(ring, countryDepth, '#6d915d', '#3b5b42')
        : new Mesh(new ShapeGeometry(flatShape(ring)).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: '#314b40' }))
      mesh.position.y = -countryDepth
      scene.add(mesh, outline(ring, active ? .1 : -.1 - countryDepth, active ? '#d5e6a3' : '#567263'))
    }
  }
}

function roadMesh(major) {
  const positions = []
  const halfWidth = major ? .014 : .005
  const height = major ? .012 : .009
  for (const [style, line] of cityRoads) {
    if (Boolean(style) !== major) continue
    for (let index = 1; index < line.length; index += 1) {
      const [x0, z0] = line[index - 1]
      const [x1, z1] = line[index]
      const length = Math.hypot(x1 - x0, z1 - z0)
      if (!length) continue
      const x = (z1 - z0) / length * halfWidth
      const z = (x0 - x1) / length * halfWidth
      positions.push(
        x0 + x, height, z0 + z, x1 - x, height, z1 - z, x1 + x, height, z1 + z,
        x0 + x, height, z0 + z, x0 - x, height, z0 - z, x1 - x, height, z1 - z,
      )
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  return new Mesh(geometry, new MeshBasicMaterial({ color: major ? '#d9d4a0' : '#94aa80' }))
}

function makeDistrict() {
  const group = new Group()
  group.position.set(district[0], .015, district[1])
  const base = extruded(districtOutline, .012, '#6c7951', '#435443')
  group.add(base)
  const plots = parcels.map(({ ring, center: [x, z], color }) => {
    const localRing = ring.map(([px, pz]) => [px - x, pz - z])
    const mesh = extruded(localRing, .027, color, '#55663d')
    const edge = outline([...localRing, localRing[0]], .028, '#e8e4ba')
    const plot = new Group()
    plot.position.set(x, .012, z)
    plot.add(mesh, edge)
    group.add(plot)
    return plot
  })
  return { group, plots }
}

export function createScene(container) {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false })
  if (!gl) return null
  let renderer
  try {
    renderer = new WebGLRenderer({ canvas, context: gl, antialias: true })
  } catch {
    return null
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  container.append(canvas)
  const scene = new Scene()
  scene.background = new Color('#203a31')
  scene.add(new AmbientLight('#ecf3dc', 2.45))
  const sun = new DirectionalLight('#fff0d4', 2.2)
  sun.position.set(-80, 120, -40)
  scene.add(sun)
  const grid = new GridHelper(4800, 76, '#4b6a61', '#355449')
  grid.position.y = -countryDepth - .5
  scene.add(grid)
  mapCountries(scene)

  const roads = new Group()
  roads.add(roadMesh(false), roadMesh(true))
  scene.add(roads)
  const { group: block, plots } = makeDistrict()
  scene.add(block)
  const camera = new OrthographicCamera(-1, 1, 1, -1, .01, 6000)
  const projected = new Vector3()
  let width = 1
  let height = 1

  return {
    resize(w, h) {
      width = w
      height = h
      renderer.setSize(width, height)
    },
    draw(view, step) {
      const span = view.span * Math.max(1, .95 * height / width)
      const distance = Math.max(.85, span * 1.2)
      const horizontal = Math.cos(view.tilt) * distance
      camera.position.set(
        view.x + Math.sin(view.orbit) * horizontal,
        Math.sin(view.tilt) * distance,
        view.z + Math.cos(view.orbit) * horizontal,
      )
      camera.lookAt(view.x, 0, view.z)
      camera.left = -span * width / height / 2
      camera.right = -camera.left
      camera.top = span / 2
      camera.bottom = -camera.top
      camera.far = distance + span * 4 + 30
      camera.updateProjectionMatrix()
      grid.visible = view.span > 40
      roads.visible = view.span < 84
      block.visible = step > 1.66
      plots.forEach((plot, index) => {
        const rise = Math.max(0, Math.min(1, (step - 1.69 - index * .022) * 9))
        plot.visible = rise > 0
        plot.scale.set(.84 + rise * .16, Math.max(.01, rise), .84 + rise * .16)
      })
      renderer.render(scene, camera)
    },
    point(x, y, z) {
      projected.set(x, y, z).project(camera)
      return [(projected.x / 2 + .5) * width, (.5 - projected.y / 2) * height]
    },
    destroy() {
      scene.traverse((object) => {
        object.geometry?.dispose()
        if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose())
        else object.material?.dispose()
      })
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
