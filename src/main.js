import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'

import { initLoader }   from './sections/loader.js'
import { initHero }     from './sections/hero.js'
import { initSection1 } from './sections/section1.js'
import { initSection2 } from './sections/section2.js'
import { initSection4 } from './sections/section4.js'
import { initSection5 } from './sections/section5.js'
import { initSplitBlur } from './components/splitText.js'
import { initGlobe }    from './components/globe.js'

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin)

async function main() {
  // 1. Loader
  await initLoader()

  // 2. Lenis 平滑滚动
  const lenis = new Lenis({
    duration: 1.2,
    easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  })

  // 把 Lenis 的 raf 接入 GSAP ticker，确保 ScrollTrigger 同步
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(time => lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)

  // 3. 各 Section 初始化
  initHero()
  initSection1()
  initSection2()
  initSection4()
  initSection5()
  initSplitBlur()
  initGlobe()

  // 4. Header 主题切换（根据 data-header-theme）
  initHeaderTheme()
}

function initHeaderTheme() {
  const header = document.getElementById('main-header')
  if (!header) return

  document.querySelectorAll('[data-header-theme]').forEach(section => {
    ScrollTrigger.create({
      trigger: section,
      start: 'top 60px',
      end: 'bottom 60px',
      onEnter:      () => setHeaderTheme(section.dataset.headerTheme),
      onEnterBack:  () => setHeaderTheme(section.dataset.headerTheme),
    })
  })

  function setHeaderTheme(theme) {
    header.dataset.theme = theme
    const color = theme === 'black' ? '#000' : '#fff'
    gsap.to(header, { color, duration: 0.3 })
  }
}

main()
