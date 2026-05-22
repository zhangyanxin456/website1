import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const GALLERY_IMAGES = [
  'https://static.onew.design/1774511274055_onew.webp',
  'https://static.onew.design/1774511298627_onew.webp',
  'https://static.onew.design/1774511321921_onew.webp',
  'https://static.onew.design/1774511341886_onew.webp',
  'https://static.onew.design/1774511361326_onew.webp',
  'https://static.onew.design/1774511370427_onew.webp',
  'https://static.onew.design/1774511378735_onew.webp',
  'https://static.onew.design/1774511386799_onew.webp',
]

export function initSection4() {
  const canvas = document.getElementById('fan-canvas')
  if (!canvas) return

  const ctx = canvas.getContext('2d')
  let currentIdx = 0
  let fanAngle = 0
  let targetFan = Math.PI * 2
  const images = []
  let animating = true

  function resize() {
    canvas.width  = window.innerWidth
    canvas.height = window.innerHeight
  }
  resize()
  window.addEventListener('resize', resize)

  // Preload
  GALLERY_IMAGES.forEach((src, i) => {
    const img = new Image()
    img.src = src
    images[i] = img
  })

  // Click left/right to navigate
  document.querySelector('.section-4-left')?.addEventListener('click', () => {
    currentIdx = (currentIdx - 1 + GALLERY_IMAGES.length) % GALLERY_IMAGES.length
    fanAngle = 0
    targetFan = Math.PI * 2
    updateRedbookText()
  })
  document.querySelector('.section-4-right')?.addEventListener('click', () => {
    currentIdx = (currentIdx + 1) % GALLERY_IMAGES.length
    fanAngle = 0
    targetFan = Math.PI * 2
    updateRedbookText()
  })

  function updateRedbookText() {
    const mark = document.querySelector('.redbook-mark')
    if (mark) mark.textContent = `${currentIdx + 1} / ${GALLERY_IMAGES.length}`
  }

  // Section entry animation
  ScrollTrigger.create({
    trigger: '.section-4',
    start: 'top 80%',
    once: true,
    onEnter: () => {
      const redbook = document.querySelector('.redbook')
      const desc    = document.querySelector('.redbook-desc')
      const followTxt = document.querySelector('.section-4-text')
      if (redbook) gsap.to(redbook, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', delay: 0.3 })
      if (desc)    gsap.to(desc,    { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', delay: 0.5 })
      if (followTxt) gsap.to(followTxt, { opacity: 1, duration: 0.6, delay: 0.4 })
    },
  })

  // Lines
  const lineTop = document.querySelector('.section-4-line-top')
  const lineBot = document.querySelector('.section-4-line-bottom')
  if (lineTop && lineBot) {
    gsap.fromTo([lineTop, lineBot], { width: 0 }, {
      width: '70vw',
      ease: 'power2.out',
      scrollTrigger: {
        trigger: '.section-4',
        start: 'top 70%',
        end: 'top 20%',
        scrub: 1,
      },
    })
  }

  // Draw loop
  function draw() {
    if (!animating) return
    const W = canvas.width, H = canvas.height
    ctx.clearRect(0, 0, W, H)

    const img = images[currentIdx]
    if (img?.complete && img.naturalWidth) {
      fanAngle += (targetFan - fanAngle) * 0.06

      const cx = W / 2, cy = H / 2
      const r = Math.min(W, H) * 0.44

      ctx.save()
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + fanAngle, false)
      ctx.closePath()
      ctx.clip()

      // fit image
      const asp = img.naturalWidth / img.naturalHeight
      let dw = r * 2.2, dh = dw / asp
      if (dh < r * 2.2) { dh = r * 2.2; dw = dh * asp }
      ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh)
      ctx.restore()

      // border
      ctx.beginPath()
      ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + fanAngle, false)
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'
      ctx.lineWidth = 1
      ctx.stroke()
    }

    requestAnimationFrame(draw)
  }
  draw()
}
