import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

type Kind = 'fw' | 'lela'

const WHITE = '#f4f5f2'
const YELLOW = '#f2d600'
const BLUE = '#2f3f9e'
const RED = '#e3361c'
const BLACK = '#17141c'

function tex(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const cv = document.createElement('canvas')
  cv.width = w; cv.height = h
  const c = cv.getContext('2d')!
  draw(c, w, h)
  const t = new THREE.CanvasTexture(cv)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}
const poly = (c: CanvasRenderingContext2D, pts: number[][], fill: string) => {
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = fill; c.fill()
}
function word(c: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string, outline?: string) {
  c.save(); c.translate(x, y); c.font = `700 ${size}px Sora, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'
  if (outline) { c.lineWidth = size * 0.12; c.strokeStyle = outline; c.strokeText(text, 0, 0) }
  c.fillStyle = color; c.fillText(text, 0, 0); c.restore()
}
function star(c: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) {
  poly(c, [[x, y - r], [x + r * .28, y - r * .28], [x + r, y], [x + r * .28, y + r * .28], [x, y + r], [x - r * .28, y + r * .28], [x - r, y], [x - r * .28, y - r * .28]], fill)
}

/* Wing textures: canvas X = span (tip to tip), canvas Y = chord (top = leading edge) */
function fwWingTex() {
  return tex(2048, 256, (c, w, h) => {
    c.fillStyle = WHITE; c.fillRect(0, 0, w, h)
    poly(c, [[w * .40, 0], [w * .60, 0], [w * .60, h * .55], [w * .93, h * .42], [w * .60, h], [w * .40, h], [w * .07, h * .42], [w * .40, h * .55]], YELLOW)
    c.fillStyle = BLUE; c.fillRect(0, h * .86, w, h * .14)
    c.fillStyle = BLUE; c.fillRect(0, 0, w * .012, h); c.fillRect(w * .988, 0, w * .012, h)
    word(c, 'ESPYRO', w * .30, h * .70, 54, WHITE, '#e7a400')
    word(c, 'ESPYRO', w * .70, h * .70, 54, WHITE, '#e7a400')
    star(c, w * .06, h * .45, 34, BLUE); star(c, w * .94, h * .45, 34, BLUE)
  })
}
function lelaWingTex() {
  return tex(2048, 256, (c, w, h) => {
    c.fillStyle = WHITE; c.fillRect(0, 0, w, h)
    const flame = (side: 1 | -1) => {
      const X = (f: number) => (side === 1 ? w * f : w * (1 - f))
      // black feathers at the tip, red flames just inboard, raked back from the leading edge
      for (let i = 0; i < 4; i++) {
        const a = .02 + i * .035
        poly(c, [[X(a), h * .06], [X(a + .09), h * .16], [X(a + .04), h * .34], [X(a + .12), h * .48]], BLACK)
      }
      for (let i = 0; i < 4; i++) {
        const a = .14 + i * .03
        poly(c, [[X(a), h * .08], [X(a + .09), h * .20], [X(a + .045), h * .36], [X(a + .11), h * .50]], RED)
      }
    }
    flame(1); flame(-1)
    word(c, 'ESPYRO', w * .70, h * .72, 50, WHITE, BLACK)
  })
}
function fwStabTex() {
  return tex(512, 128, (c, w, h) => {
    poly(c, [[0, 0], [w, 0], [w, h], [0, h]], YELLOW)
    poly(c, [[w * .5, 0], [w, 0], [w, h]], BLUE)
    poly(c, [[0, 0], [w * .5, 0], [0, h]], BLUE)
  })
}
function finTex(kind: Kind) {
  return tex(256, 256, (c, w, h) => {
    c.fillStyle = WHITE; c.fillRect(0, 0, w, h)
    if (kind === 'fw') { c.fillStyle = '#d8212b'; c.fillRect(w * .62, h * .25, w * .14, h * .45); c.fillStyle = '#ffffff'; c.fillRect(w * .48, h * .25, w * .14, h * .45); c.strokeStyle = '#c9ced6'; c.lineWidth = 2; c.strokeRect(w * .48, h * .25, w * .28, h * .45) }
    else { for (let i = 0; i < 5; i++) poly(c, [[w * (.15 + i * .1), h * .1], [w * (.35 + i * .1), h * .45], [w * (.2 + i * .1), h * .75]], i % 2 ? BLACK : RED) }
  })
}

function wing(span: number, chord: number, thick: number, map: THREE.Texture, both = false) {
  // box with chordwise segments, reshaped into a symmetric airfoil (thick near the leading edge, thin at the trailing edge)
  const g = new THREE.BoxGeometry(span, thick, chord, 1, 1, 16)
  const pos = g.attributes.position
  for (let k = 0; k < pos.count; k++) {
    const xc = (pos.getZ(k) + chord / 2) / chord // 0 = leading edge, 1 = trailing edge
    const t = 5 * (0.2969 * Math.sqrt(xc) - 0.126 * xc - 0.3516 * xc * xc + 0.2843 * xc ** 3 - 0.1015 * xc ** 4) / 0.5
    pos.setY(k, Math.sign(pos.getY(k)) * (thick / 2) * Math.max(.12, t))
  }
  g.computeVertexNormals()
  const side = new THREE.MeshStandardMaterial({ color: WHITE, roughness: .55 })
  const top = new THREE.MeshStandardMaterial({ map, roughness: .5 })
  const m = new THREE.Mesh(g, [side, side, top, both ? top : side, side, side])
  m.rotation.y = -Math.PI / 2 // span along world z, leading edge facing +x (the nose)
  return m
}
function fin(height: number, chord: number, thick: number, map: THREE.Texture, cant: number, side: 1 | -1 = 1) {
  // a wing half standing up from its root, leaning `cant` radians from vertical toward the given side
  const holder = new THREE.Group()
  const w = wing(height, chord, thick, map, true)
  w.position.z = side * height / 2
  holder.add(w)
  holder.rotation.x = -side * (Math.PI / 2 - cant)
  return holder
}
function lathe(profile: [number, number][], color: string) {
  // profile: [x along body, radius]; built around y then rotated so the body runs along x
  const pts = profile.map(([x, r]) => new THREE.Vector2(Math.max(r, .001), x))
  const g = new THREE.LatheGeometry(pts, 40)
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: .45 }))
  m.rotation.z = -Math.PI / 2
  return m
}
function prop(radius: number, color = BLACK) {
  const g = new THREE.Group()
  const bladeMat = new THREE.MeshStandardMaterial({ color, roughness: .6 })
  for (const s of [1, -1]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(.012, radius, .04), bladeMat)
    b.position.y = (s * radius) / 2; b.rotation.x = s * .25
    g.add(b)
  }
  return g
}

function buildFW() {
  const g = new THREE.Group()
  const body = lathe([[ .78, .0 ], [ .77, .07 ], [ .70, .09 ], [ .40, .10 ], [ .05, .095 ], [ -.30, .07 ], [ -.75, .04 ], [ -.80, .0 ]], WHITE)
  g.add(body)
  const nose = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .015, 32), new THREE.MeshStandardMaterial({ color: '#e7a400', roughness: .4 }))
  nose.rotation.z = Math.PI / 2; nose.position.x = .775; g.add(nose)
  const p = prop(.34); p.position.x = .80; p.name = 'prop'; g.add(p)
  const w = wing(2.3, .30, .035, fwWingTex()); w.position.set(.22, .11, 0); g.add(w)
  const vfin = fin(.26, .22, .03, finTex('fw'), 0); vfin.position.set(-.68, .05, 0); g.add(vfin)
  const stab = wing(.62, .14, .02, fwStabTex()); stab.position.set(-.68, .32, 0); g.add(stab)
  return g
}
function buildLELA() {
  const g = new THREE.Group()
  const body = lathe([[ .95, .0 ], [ .88, .035 ], [ .75, .065 ], [ .45, .08 ], [ .15, .075 ], [ -.20, .045 ], [ -.80, .028 ], [ -.84, .03 ]], WHITE)
  g.add(body)
  const nose = lathe([[ .95, .0 ], [ .90, .03 ], [ .86, .045 ], [ .855, .0 ]], BLACK); g.add(nose)
  const cam = new THREE.Mesh(new THREE.BoxGeometry(.06, .03, .05), new THREE.MeshStandardMaterial({ color: '#1f7a55', roughness: .5 }))
  cam.position.set(.40, .09, 0); g.add(cam)
  const w = wing(2.9, .26, .03, lelaWingTex()); w.position.set(.12, .085, 0); g.add(w)
  const tipMat = new THREE.MeshStandardMaterial({ color: WHITE, roughness: .5 })
  for (const s of [1, -1]) {
    const tip = new THREE.Mesh(new THREE.BoxGeometry(.12, .08, .012), tipMat)
    tip.position.set(.12, .115, s * 1.455); tip.rotation.x = s * -.35; g.add(tip)
  }
  for (const z of [.025, -.025]) {
    const ant = new THREE.Mesh(new THREE.BoxGeometry(.012, .14, .03), new THREE.MeshStandardMaterial({ color: BLACK }))
    ant.position.set(-.12, .17, z); ant.rotation.z = .15; g.add(ant)
  }
  const vtex = tex(256, 64, (c, w, h) => { c.fillStyle = WHITE; c.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) poly(c, [[w * (.55 + i * .1), 0], [w * (.72 + i * .1), h * .45], [w * (.6 + i * .1), h]], i % 2 ? BLACK : RED) })
  for (const sd of [1, -1] as const) { const v = fin(.36, .15, .022, vtex, .70, sd); v.position.set(-.72, .03, 0); g.add(v) }
  const motor = lathe([[ -.84, .03 ], [ -.88, .035 ], [ -.93, .03 ], [ -.95, .0 ]], BLACK); g.add(motor)
  const p = prop(.28); p.position.set(-.955, 0, 0); p.name = 'prop'; g.add(p)
  return g
}

export default function Aircraft3D({ kind, className = '' }: { kind: Kind; className?: string }) {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = host.current
    if (!el) return
    let renderer: THREE.WebGLRenderer
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }) } catch { return }
    renderer.setPixelRatio(Math.min(2, devicePixelRatio))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    el.appendChild(renderer.domElement)
    renderer.domElement.style.touchAction = 'pan-y'
    const scene = new THREE.Scene()
    scene.add(new THREE.HemisphereLight('#ffffff', '#8aa0b8', 1.6))
    const sun = new THREE.DirectionalLight('#ffffff', 2.2); sun.position.set(2, 4, 3); scene.add(sun)
    const plane = kind === 'fw' ? buildFW() : buildLELA()
    scene.add(plane)
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.25, 48), new THREE.MeshBasicMaterial({ color: '#16497b', transparent: true, opacity: .08 }))
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = -.35; shadow.scale.set(1, .55, 1); scene.add(shadow)
    const camera = new THREE.PerspectiveCamera(32, 1, .1, 50)
    camera.position.set(2.6, 1.6, 3.0)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableZoom = false; controls.enablePan = false; controls.enableDamping = true
    controls.target.set(0, .05, 0)
    controls.minPolarAngle = .35; controls.maxPolarAngle = 1.45
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    controls.autoRotate = !reduce; controls.autoRotateSpeed = 1.2
    const propNode = plane.getObjectByName('prop')
    const size = () => {
      const w = el.clientWidth, h = el.clientHeight
      renderer.setSize(w, h, false); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%'
      camera.aspect = w / Math.max(1, h)
      camera.position.setLength(w / h < 1.2 ? 3.9 : 3.0)
      camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(size); ro.observe(el); size()
    let visible = false, raf = 0
    const loop = () => {
      if (!visible) return
      controls.update()
      if (propNode && !reduce) propNode.rotation.x += .5
      renderer.render(scene, camera)
      raf = requestAnimationFrame(loop)
    }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(raf); if (visible) loop() })
    io.observe(el)
    renderer.render(scene, camera)
    return () => {
      io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); controls.dispose()
      scene.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose(); const mat = m.material; (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach(x => { (x as THREE.MeshStandardMaterial).map?.dispose(); x.dispose() }) })
      renderer.dispose(); renderer.domElement.remove()
    }
  }, [kind])
  return <div ref={host} className={`absolute inset-0 cursor-grab active:cursor-grabbing ${className}`} aria-hidden="true" />
}
