import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function initSection5() {
  const panel = document.querySelector('.section-5')
  const sec4wrap = document.querySelector('.section-4-wrap')
  if (!panel) return

  // Section 5 从斜下方旋转归位
  gsap.to(panel, {
    x: 0, y: 0, rotation: 0,
    ease: 'power2.inOut',
    scrollTrigger: {
      trigger: '.section-4',
      start: 'top+=150vh top',
      end: 'bottom bottom',
      scrub: 1.5,
    },
  })

  // star 十字线展开
  const lineHs = document.querySelectorAll('.line-h')
  const lineWs = document.querySelectorAll('.line-w')
  ScrollTrigger.create({
    trigger: '.section-5',
    start: 'top 60%',
    once: true,
    onEnter: () => {
      gsap.to(lineHs, { height: '45%', duration: 0.6, ease: 'power2.out', stagger: 0.05 })
      gsap.to(lineWs, { width: '45%', duration: 0.6, ease: 'power2.out', stagger: 0.05 })
    },
  })

  // Section 4 被"推走"效果
  if (sec4wrap) {
    gsap.to(sec4wrap, {
      rotation: -5, x: '-6vw',
      ease: 'power1.inOut',
      scrollTrigger: {
        trigger: '.section-4',
        start: 'top+=200vh top',
        end: 'bottom bottom',
        scrub: 2,
      },
    })
  }
}
