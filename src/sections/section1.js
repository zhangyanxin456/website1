import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function initSection1() {
  const section = document.getElementById('section-1')
  if (!section) return

  // 初始态：translate(-14vw, 0) rotate(10deg)，随滚动归正
  gsap.set(section, { x: '-14vw', rotation: 10 })

  gsap.to(section, {
    x: 0,
    rotation: 0,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: section,
      start: 'top 90%',
      end: 'top 20%',
      scrub: 1.5,
    },
  })

  // describe-items：从右侧 scrub 进场（不是 once，跟随滚动位置）
  const items = document.querySelectorAll('.describe-item')
  items.forEach((item) => {
    gsap.set(item, { x: 500, opacity: 0 })

    gsap.to(item, {
      x: 0,
      opacity: 1,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: item,
        start: 'top 95%',
        end: 'top 40%',
        scrub: 1,
      },
    })
  })
}
