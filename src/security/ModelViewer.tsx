import { useEffect, useRef, useState } from 'react'

type Props = {
  /** URL of a .glb file, e.g. /models/overwatch.glb */
  src: string
  poster: string
  posterAlt: string
  label: string
  /** Starting camera angle around the model, in degrees. */
  azimuth?: number
  /** Starting camera height, in degrees above the horizon. */
  elevation?: number
  /** Camera distance as a multiple of the model's footprint. */
  distance?: number
  rimColor?: string
}

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

/**
 * Shows a still render first. When the viewer scrolls near the screen (and
 * WebGL is available) it loads three.js and the model, then lets visitors
 * drag to rotate. If anything fails, the still render stays.
 */
export function ModelViewer({
  src,
  poster,
  posterAlt,
  label,
  azimuth = 35,
  elevation = 20,
  distance = 1.9,
  rimColor = '#D74E1B',
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState(false)

  useEffect(() => {
    const host = hostRef.current
    if (!host || !hasWebGL()) return

    let disposed = false
    let cleanup: (() => void) | undefined

    async function mount(el: HTMLDivElement) {
      const [THREE, { GLTFLoader }, { OrbitControls }, { RoomEnvironment }] = await Promise.all([
        import('three'),
        import('three/addons/loaders/GLTFLoader.js'),
        import('three/addons/controls/OrbitControls.js'),
        import('three/addons/environments/RoomEnvironment.js'),
      ])
      if (disposed) return

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
      const canvas = document.createElement('canvas')
      canvas.setAttribute('role', 'img')
      canvas.setAttribute('aria-label', label)
      el.appendChild(canvas)

      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.1

      const scene = new THREE.Scene()
      const pmrem = new THREE.PMREMGenerator(renderer)
      const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
      scene.environment = envMap
      const key = new THREE.DirectionalLight(0xffffff, 2.4)
      key.position.set(4, 7, 3)
      scene.add(key)
      const rim = new THREE.DirectionalLight(rimColor, 1.6)
      rim.position.set(-6, 1, -5)
      scene.add(rim)

      const camera = new THREE.PerspectiveCamera(26, 1, 0.01, 500)
      const controls = new OrbitControls(camera, canvas)
      controls.enableDamping = true
      controls.enablePan = false
      controls.enableZoom = false // keep page scrolling natural
      controls.autoRotate = !reduce.matches
      controls.autoRotateSpeed = 0.8
      const onMotionPref = () => {
        controls.autoRotate = !reduce.matches
      }
      reduce.addEventListener('change', onMotionPref)

      const resize = () => {
        const w = el.clientWidth
        const h = el.clientHeight
        renderer.setSize(w, h, false)
        camera.aspect = w / Math.max(h, 1)
        camera.updateProjectionMatrix()
      }
      const ro = new ResizeObserver(resize)
      ro.observe(el)
      resize()

      let visible = true
      const vis = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
      })
      vis.observe(el)

      let frame = 0
      const tick = () => {
        frame = requestAnimationFrame(tick)
        if (!visible) return
        controls.update()
        renderer.render(scene, camera)
      }

      cleanup = () => {
        cancelAnimationFrame(frame)
        ro.disconnect()
        vis.disconnect()
        reduce.removeEventListener('change', onMotionPref)
        controls.dispose()
        envMap.dispose()
        pmrem.dispose()
        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh) obj.geometry.dispose()
        })
        renderer.dispose()
        canvas.remove()
      }

      new GLTFLoader().load(
        src,
        (gltf) => {
          if (disposed) return
          const model = gltf.scene
          scene.add(model)
          const box = new THREE.Box3().setFromObject(model)
          const center = box.getCenter(new THREE.Vector3())
          const size = box.getSize(new THREE.Vector3())
          const dist = Math.max(size.x, size.z) * distance
          const az = THREE.MathUtils.degToRad(azimuth)
          const el2 = THREE.MathUtils.degToRad(elevation)
          camera.position.set(
            center.x + dist * Math.cos(el2) * Math.sin(az),
            center.y + dist * Math.sin(el2),
            center.z + dist * Math.cos(el2) * Math.cos(az),
          )
          controls.target.copy(center)
          controls.minPolarAngle = 0.25
          controls.maxPolarAngle = Math.PI / 2 + 0.15
          controls.update()
          setLive(true)
          tick()
        },
        undefined,
        () => {
          // Keep the still render if the model can't load.
          cleanup?.()
          cleanup = undefined
        },
      )
    }

    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          near.disconnect()
          mount(host).catch(() => cleanup?.())
        }
      },
      { rootMargin: '200px' },
    )
    near.observe(host)

    return () => {
      disposed = true
      near.disconnect()
      cleanup?.()
    }
  }, [src, label, azimuth, elevation, distance, rimColor])

  return (
    <div ref={hostRef} className={`viewer${live ? ' live' : ''}`}>
      <img className="poster" src={poster} alt={posterAlt} loading="lazy" />
      <span className="hint" aria-hidden="true">
        Drag to rotate
      </span>
    </div>
  )
}
