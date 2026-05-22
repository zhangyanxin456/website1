import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function initHero() {
  const mask  = document.querySelector('.section-0-warp')
  const label = document.querySelector('.scroll-text-follow')

  if (!mask) return

  // 蓝色遮罩随滚动偏移（最终态: -10vw, -100vh, rotate(-15deg)）
  gsap.to(mask, {
    x: '-10vw',
    y: '-100dvh',
    rotation: -15,
    ease: 'sine.inOut',
    scrollTrigger: {
      trigger: '.section-0',
      start: 'top top',
      end: '300vh top',
      scrub: 5,
    },
  })

  // 鼠标跟随（lerp）— 初始隐藏，mousemove 时显示
  if (!label) return
  label.style.display = 'none'
  let mx = window.innerWidth / 2, my = window.innerHeight / 2
  let cx = mx, cy = my

  window.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY
    label.style.display = 'block'
  })

  gsap.ticker.add(() => {
    cx += (mx - cx) * 0.12
    cy += (my - cy) * 0.12
    gsap.set(label, { x: cx, y: cy, xPercent: -50, yPercent: -50 })
  })
}
