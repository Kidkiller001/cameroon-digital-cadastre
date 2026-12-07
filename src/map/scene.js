import {
  AmbientLight, BufferGeometry, Color, DirectionalLight, ExtrudeGeometry, Float32BufferAttribute,
  GridHelper, Group, Line, LineBasicMaterial, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  OrthographicCamera, Scene, Shape, ShapeGeometry, Vector3, WebGLRenderer,
} from 'three'
import { frame, limit, localCountries, parcelReveal, parcels, plotHeight, regions, roadLayers, roadVisibility } from './geography.js'
import { createWorld } from './globe.js'

function flatShape(ring) {
  const shape = new Shape()
  ring.forEach(([x, z], index) => {
    if (index === 0) shape.moveTo(x, -z)
    else shape.lineTo(x, -z)
  })
  shape.closePath()
  return shape
}

function shapeMesh(ring, fill, height, opacity = 1) {
  const geometry = new ShapeGeometry(flatShape(ring)).rotateX(-Math.PI / 2)
  const mesh = new Mesh(geometry, new MeshBasicMaterial({
    color: fill, opacity, transparent: opacity !== 1, depthWrite: opacity === 1,
  }))
  mesh.position.y = height
  return mesh
}

function outline(ring, height, color, opacity = 1) {
  return new Line(
    new BufferGeometry().setFromPoints(ring.map(([x, z]) => new Vector3(x, height, z))),
    new LineBasicMaterial({ color, opacity, transparent: opacity !== 1, depthWrite: opacity === 1 }),
  )
}

function mapCountries(scene) {
  const countryDepth = 35
  for (const { name, shapes } of localCountries) {
    for (const ring of shapes) {
      if (name !== 'Cameroon') {
        scene.add(shapeMesh(ring, '#2e493e', -countryDepth), outline(ring, -countryDepth + .1, '#4c6a5a'))
        continue
      }
      const geometry = new ExtrudeGeometry(flatShape(ring), { depth: countryDepth, bevelEnabled: false })
      geometry.rotateX(-Math.PI / 2)
      const mesh = new Mesh(geometry, [
        new MeshBasicMaterial({ color: '#719361' }),
        new MeshStandardMaterial({ color: '#375b48', roughness: 1 }),
      ])
      mesh.position.y = -countryDepth
      scene.add(mesh, outline(ring, .12, '#aebe83'))
    }
  }
  for (const { shapes, color } of regions) {
    for (const ring of shapes) {
      scene.add(shapeMesh(ring, color, .09), outline(ring, .13, '#d6dfa1'))
    }
  }
}

function roadMesh({ roads, widths, height }, rank) {
  const positions = []
  const halfWidth = widths[rank]
  for (const [style, line] of roads) {
    if (style !== rank) continue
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
  return new Mesh(geometry, new MeshBasicMaterial({
    color: rank ? '#e5ddb2' : '#b4c39f', transparent: true, depthWrite: false,
  }))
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
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65))
  container.append(canvas)
  const scene = new Scene()
  scene.background = new Color('#203a31')
  scene.add(new AmbientLight('#ecf3dc', 2.45))
  const sun = new DirectionalLight('#fff0d4', 2.2)
  sun.position.set(-80, 120, -40)
  scene.add(sun)
  const grid = new GridHelper(4800, 76, '#4b6a61', '#355449')
  grid.position.y = -35.5
  scene.add(grid)
  const world = createWorld(scene)
  const localDetails = new Group()
  mapCountries(localDetails)
  localDetails.traverse((object) => {
    const materials = Array.isArray(object.material) ? object.material : object.material ? [object.material] : []
    materials.forEach((material) => { material.transparent = true })
  })
  scene.add(localDetails)

  const layers = roadLayers.map((layer, index) => {
    const group = new Group()
    const minor = roadMesh(layer, 0)
    const major = roadMesh(layer, 1)
    minor.renderOrder = index * 2 + 1
    major.renderOrder = index * 2 + 2
    group.add(minor, major)
    scene.add(group)
    return group
  })

  const plots = parcels.map(({ ring, color }) => {
    const fill = shapeMesh(ring, color, plotHeight, .9)
    const edge = outline(ring, plotHeight + .001, '#f4efc6', .8)
    fill.renderOrder = 8
    edge.renderOrder = 9
    scene.add(fill, edge)
    return { fill, edge }
  })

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
      const { span, shiftX, shiftY } = frame(view, width, height)
      const distance = Math.max(.85, span * 1.15)
      const horizontal = Math.cos(view.tilt) * distance
      camera.position.set(view.x + Math.sin(view.orbit) * horizontal, Math.sin(view.tilt) * distance,
        view.z + Math.cos(view.orbit) * horizontal)
      camera.lookAt(view.x, 0, view.z)
      const breadth = span * width / height
      camera.left = -breadth * (.5 + shiftX)
      camera.right = breadth * (.5 - shiftX)
      camera.top = span * (.5 + shiftY)
      camera.bottom = -span * (.5 - shiftY)
      camera.far = distance + span * 4 + 30
      camera.updateProjectionMatrix()
      world.draw(step)
      const localOpacity = limit((step + .55) / .55)
      localDetails.visible = localOpacity > 0
      localDetails.traverse((object) => {
        const materials = Array.isArray(object.material) ? object.material : object.material ? [object.material] : []
        materials.forEach((material) => { material.opacity = localOpacity })
      })
      grid.visible = step >= -.5 && view.span > 40
      const levels = roadVisibility(view.span)
      layers.forEach((group, index) => {
        group.visible = levels[index] > .01
        group.children[0].material.opacity = levels[index] * .7
        group.children[1].material.opacity = levels[index]
      })
      plots.forEach(({ fill, edge }, index) => {
        const opacity = parcelReveal(step, index)
        fill.visible = edge.visible = opacity > 0
        fill.material.opacity = opacity * .92
        edge.material.opacity = opacity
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
