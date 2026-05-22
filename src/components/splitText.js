import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * 将元素文本按词拆分，并绑定 blur→clear 的 scrub 动画
 */
export function initSplitBlur(selector = '.split-blur') {
  document.querySelectorAll(selector).forEach(el => {
    const text = el.textContent.trim()
    el.textContent = ''
    el.style.overflow = 'hidden'

    const words = text.split(/\s+/).map(w => {
      const span = document.createElement('span')
      span.className = 'word'
      span.textContent = w + ' '
      el.appendChild(span)
      return span
    })

    gsap.fromTo(
      words,
      { opacity: 0.1, filter: 'blur(10px)' },
      {
        opacity: 1,
        filter: 'blur(0px)',
        stagger: 0.05,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          scrub: true,
          start: 'top bottom-=20%',
          end: 'top 45%',
        },
      }
    )
  })
}
