import type * as Three from 'three'

type ThreeModule = typeof Three

/*
 * The prototype models ship with flat colours only. This upgrades them at load
 * time with procedural surface detail (carbon weave, solar cells, brushed
 * metal, painted composite), so they read as real hardware rather than toys.
 * Everything is drawn on small canvases: no extra downloads.
 */

function canvasTexture(THREE: ThreeModule, size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void, color = false) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  draw(ctx, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.anisotropy = 8
  if (color) tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** Seeded noise so every visit looks the same. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

/** 2x2 twill weave as a height map: bright where the tow crests. */
function drawWeave(ctx: CanvasRenderingContext2D, s: number) {
  const cells = 16
  const c = s / cells
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const horizontal = ((x + y) >> 1) % 2 === 0
      const g = horizontal ? ctx.createLinearGradient(0, y * c, 0, y * c + c) : ctx.createLinearGradient(x * c, 0, x * c + c, 0)
      g.addColorStop(0, '#202020')
      g.addColorStop(0.5, '#d8d8d8')
      g.addColorStop(1, '#202020')
      ctx.fillStyle = g
      ctx.fillRect(x * c, y * c, c, c)
    }
  }
}

/** Fine speckle, used as bump and roughness breakup on painted parts. */
function drawSpeckle(base: number, spread: number, seed: number) {
  return (ctx: CanvasRenderingContext2D, s: number) => {
    const img = ctx.createImageData(s, s)
    const r = rng(seed)
    for (let i = 0; i < img.data.length; i += 4) {
      const v = base + (r() - 0.5) * spread
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v
      img.data[i + 3] = 255
    }
    ctx.putImageData(img, 0, 0)
  }
}

/** Monocrystalline cells: dark blue squares, chamfered corners, silver busbars. */
function drawSolar(ctx: CanvasRenderingContext2D, s: number) {
  const n = 4
  const c = s / n
  ctx.fillStyle = '#c9ccd2'
  ctx.fillRect(0, 0, s, s)
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const x0 = x * c + 2
      const y0 = y * c + 2
      const w = c - 4
      const k = w * 0.12
      ctx.beginPath()
      ctx.moveTo(x0 + k, y0)
      ctx.lineTo(x0 + w - k, y0)
      ctx.lineTo(x0 + w, y0 + k)
      ctx.lineTo(x0 + w, y0 + w - k)
      ctx.lineTo(x0 + w - k, y0 + w)
      ctx.lineTo(x0 + k, y0 + w)
      ctx.lineTo(x0, y0 + w - k)
      ctx.lineTo(x0, y0 + k)
      ctx.closePath()
      ctx.fillStyle = '#0b1630'
      ctx.fill()
      ctx.strokeStyle = 'rgba(190,200,215,0.55)'
      ctx.lineWidth = 1.2
      for (let b = 1; b <= 3; b++) {
        ctx.beginPath()
        ctx.moveTo(x0 + (w * b) / 4, y0)
        ctx.lineTo(x0 + (w * b) / 4, y0 + w)
        ctx.stroke()
      }
      ctx.strokeStyle = 'rgba(190,200,215,0.12)'
      ctx.lineWidth = 0.5
      for (let f = 1; f < 24; f++) {
        ctx.beginPath()
        ctx.moveTo(x0, y0 + (w * f) / 24)
        ctx.lineTo(x0 + w, y0 + (w * f) / 24)
        ctx.stroke()
      }
    }
  }
}

/** Brushed metal: fine streaks in one direction. */
function drawBrushed(ctx: CanvasRenderingContext2D, s: number) {
  const r = rng(7)
  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, s, s)
  for (let i = 0; i < s * 3; i++) {
    const v = 90 + r() * 90
    ctx.fillStyle = `rgba(${v},${v},${v},0.35)`
    ctx.fillRect(0, r() * s, s, 1)
  }
}

/**
 * Most parts were exported without usable UVs, so textures need coordinates of
 * their own. Box projection in model units (metres) gives every part the same
 * texture scale: each face takes the two axes its normal doesn't point along.
 */
function boxProjectUVs(THREE: ThreeModule, geometry: Three.BufferGeometry) {
  const pos = geometry.getAttribute('position')
  const nrm = geometry.getAttribute('normal')
  if (!pos || !nrm) return
  const uv = new Float32Array(pos.count * 2)
  for (let i = 0; i < pos.count; i++) {
    const ax = Math.abs(nrm.getX(i))
    const ay = Math.abs(nrm.getY(i))
    const az = Math.abs(nrm.getZ(i))
    let u: number
    let v: number
    if (ay >= ax && ay >= az) {
      u = pos.getX(i)
      v = pos.getZ(i)
    } else if (ax >= az) {
      u = pos.getZ(i)
      v = pos.getY(i)
    } else {
      u = pos.getX(i)
      v = pos.getY(i)
    }
    uv[i * 2] = u
    uv[i * 2 + 1] = v
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
}

type Finish = {
  match: RegExp
  build: (base: Three.MeshStandardMaterial) => Three.MeshPhysicalMaterial
}

export function enhanceDroneMaterials(THREE: ThreeModule, model: Three.Object3D) {
  const weave = canvasTexture(THREE, 256, drawWeave)
  weave.repeat.set(40, 40) // 25 mm weave tile
  const speckle = canvasTexture(THREE, 256, drawSpeckle(150, 60, 3))
  speckle.repeat.set(8, 8)
  const fineSpeckle = canvasTexture(THREE, 128, drawSpeckle(128, 40, 11))
  fineSpeckle.repeat.set(30, 30)
  const solar = canvasTexture(THREE, 512, drawSolar, true)
  solar.repeat.set(2, 2) // 125 mm cells
  const brushed = canvasTexture(THREE, 256, drawBrushed)
  brushed.repeat.set(12, 12)

  const physical = (base: Three.MeshStandardMaterial, extra: Three.MeshPhysicalMaterialParameters) =>
    new THREE.MeshPhysicalMaterial({
      name: base.name,
      color: base.color,
      metalness: base.metalness,
      roughness: base.roughness,
      opacity: base.opacity,
      transparent: base.transparent,
      side: base.side,
      ...extra,
    })

  const finishes: Finish[] = [
    {
      // Carbon fibre: woven bump under a glossy resin clear coat.
      match: /carbon/i,
      build: (b) =>
        physical(b, {
          color: new THREE.Color(0x0b0c0e),
          metalness: 0.15,
          roughness: 0.45,
          roughnessMap: weave,
          bumpMap: weave,
          bumpScale: 0.35,
          clearcoat: 1,
          clearcoatRoughness: 0.12,
        }),
    },
    {
      // Solar cells: patterned cells under a glass laminate. Sits on the wing
      // surface, so it is pulled forward in depth to stop flicker.
      match: /solar/i,
      build: (b) =>
        physical(b, {
          color: new THREE.Color(0xffffff),
          map: solar,
          metalness: 0.35,
          roughness: 0.35,
          clearcoat: 1,
          clearcoatRoughness: 0.04,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        }),
    },
    {
      // Printed ASA shell: dark, matte, slightly grainy. No clear coat.
      match: /shell/i,
      build: (b) =>
        physical(b, {
          color: new THREE.Color(0x1a1c1f),
          metalness: 0,
          roughness: 0.75,
          roughnessMap: speckle,
          bumpMap: fineSpeckle,
          bumpScale: 0.25,
        }),
    },
    {
      // Painted composite skin: satin paint with fine orange-peel texture.
      match: /composite/i,
      build: (b) =>
        physical(b, {
          roughness: 0.55,
          roughnessMap: speckle,
          bumpMap: fineSpeckle,
          bumpScale: 0.15,
          clearcoat: 0.35,
          clearcoatRoughness: 0.35,
        }),
    },
    {
      match: /motor|alu/i,
      build: (base) =>
        physical(base, {
          color: base.color.clone().multiplyScalar(0.7),
          metalness: 0.9,
          roughness: 0.38,
          roughnessMap: brushed,
          bumpMap: brushed,
          bumpScale: 0.1,
        }),
    },
    {
      match: /polycarbonate|optics/i,
      build: (b) =>
        physical(b, {
          roughness: 0.03,
          metalness: 0.1,
          clearcoat: 1,
          clearcoatRoughness: 0.02,
          ior: 1.58,
          specularIntensity: 1,
        }),
    },
    {
      match: /prop/i,
      build: (b) =>
        physical(b, {
          color: new THREE.Color(0x0e0f11),
          roughness: 0.5,
          roughnessMap: fineSpeckle,
          clearcoat: 0.15,
          clearcoatRoughness: 0.4,
        }),
    },
    {
      // Battery packs and payload: printed shrink-wrap / moulded plastic.
      match: /battery|lipo|payload/i,
      build: (b) =>
        physical(b, {
          color: b.color.clone().multiplyScalar(0.4),
          roughness: 0.7,
          roughnessMap: speckle,
          bumpMap: fineSpeckle,
          bumpScale: 0.2,
        }),
    },
  ]

  const cache = new Map<Three.Material, Three.Material>()
  const projected = new Set<Three.BufferGeometry>()
  model.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return
    if (!projected.has(obj.geometry)) {
      projected.add(obj.geometry)
      boxProjectUVs(THREE, obj.geometry)
    }
    obj.castShadow = true
    obj.receiveShadow = true
    const base = obj.material as Three.MeshStandardMaterial
    if (!cache.has(base)) {
      const finish = finishes.find((f) => f.match.test(base.name))
      cache.set(base, finish ? finish.build(base) : base)
    }
    obj.material = cache.get(base)!
  })

  return () => {
    for (const t of [weave, speckle, fineSpeckle, solar, brushed]) t.dispose()
    for (const m of cache.values()) m.dispose()
  }
}
