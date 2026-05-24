import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function initSection1() {
  const section1 = document.getElementById('section-1')
  if (!section1) return

  // 初始态：translate(-14vw, 0) rotate(10deg)，随滚动归正
  // gsap.set(section, { x: '-15vw', rotation: 10 })

  // gsap.to(section, {
  //   x: 0,
  //   rotation: 0,
  //   ease: 'power2.out',
  //   scrollTrigger: {
  //     trigger: '.section-0',
  //     start: '90% top',
  //     end: 'top 20%',
  //     scrub: 1.5,
  //   },
  // })
  gsap.fromTo(section1,
    { x: '-5vw', y: '10vh', rotation: 5 },
    {
      x: 0,
      y: 0,
      rotation: 0,
      ease: 'sine.in',
      transformOrigin: 'top left',
      scrollTrigger: {
        trigger: '.section-0',      // 以 Hero 为触发基准
        start: '90% top',           // ❌ Hero 滚过 60% 时 section1 才开始动
        end: 'bottom top',             // 再滚动一屏完成进入
        scrub: true,
      }
    }
  )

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
