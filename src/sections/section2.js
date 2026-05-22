import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin)

const LINE_H = 64  // px per text line

export function initSection2() {
  const wrap        = document.querySelector('.section-2-wrap')
  const textLeft    = document.querySelector('.section2-text-left')
  const textRight   = document.querySelector('.section2-text-right')
  const expandImg   = document.querySelector('.expand-image')
  const lineTop     = document.querySelector('.section-2-line-top')
  const lineBot     = document.querySelector('.section-2-line-bottom')
  const discoverEl  = document.querySelector('.section-2-text')
  const scrollImgs  = document.querySelectorAll('.scroll-img')        // 桌面 17张
  const scrollTexts = document.querySelectorAll('.scroll-text')       // 桌面 18个
  const mobileImgs  = document.querySelectorAll('.scroll-img-mobile') // 移动 17张
  const mobileTxts  = document.querySelectorAll('.scroll-text-mobile')// 移动 18个
  const mobileCont  = document.querySelector('.scroll-text-mobile-container')
  const cardWrap    = document.querySelector('.list-card-item-wrap')
  const coverMask   = document.querySelector('.cover-mask')
  const wordWraps   = document.querySelectorAll('.section2-text-left .word-wrap, .section2-text-right .word-wrap')

  if (!wrap) return

  // ── 初始化项目名：全部堆在 top:50vh，按 index 偏移 ──────
  // 桌面：绝对定位，相对 .scroll-text-window 上方
  scrollTexts.forEach((el, i) => {
    gsap.set(el, {
      top: `calc(50vh + ${i * LINE_H}px)`,
      opacity: i === 0 ? 1 : 0.3,
    })
  })

  // 移动端：横向，初始各自 x 位置
  mobileTxts.forEach((el, i) => {
    gsap.set(el, { opacity: i === 0 ? 1 : 0.3 })
  })

  // ── 文字初始状态 ────────────────────────────────────────
  gsap.set(wordWraps, { y: 80, opacity: 0 })

  // ── GSAP timeline（跟随滚动） ───────────────────────────
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '.section-2',
      start: 'top top',
      end: 'bottom bottom',
      pin: wrap,
      scrub: 2,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  })

  // Phase 1: 单词从下方飞入（opacity + y）
  tl.to(wordWraps, { y: 0, opacity: 1, stagger: 0.04, ease: 'power2.out', duration: 0.2 }, 0)

  // Phase 1: 中心图 scale(0,0) → scale(1,1)，inset 已经是 0 不需要动
  tl.to(expandImg, { scaleX: 1, scaleY: 1, ease: 'power2.out', duration: 0.3 }, 0)

  // Phase 1: 文字飞出
  tl.to(textLeft,  { x: '-60vw', ease: 'power2.out', duration: 0.25 }, 0.1)
  tl.to(textRight, { x:  '60vw', ease: 'power2.out', duration: 0.25 }, 0.1)

  // Phase 1: 两条白线扩展
  tl.to([lineTop, lineBot], { width: '80vw', ease: 'none', duration: 0.2 }, 0.15)

  // Phase 1: DISCOVER 只动 opacity（宽度保持自然宽）
  tl.to(discoverEl, { opacity: 1, ease: 'none', duration: 0.15 }, 0.15)

  // Phase 2: 17张图曲线飞行
  const TOTAL = scrollImgs.length  // 17

  scrollImgs.forEach((img, i) => {
    const startTime = 0.3 + i * (0.55 / TOTAL)
    const dur = 0.45 / TOTAL

    const path = Array.from({ length: 61 }, (_, k) => {
      const t = k / 60
      return {
        x: Math.sin(t * Math.PI) * 200 - 30,
        y: (t - 0.5) * window.innerHeight,
      }
    })

    const side = i % 2 === 0 ? -1 : 1
    gsap.set(img, {
      x: side * (180 + Math.random() * 120),
      y: -window.innerHeight * 0.4,
      opacity: 0,
    })

    tl.to(img, {
      motionPath: { path, curviness: 1.5 },
      opacity: 1,
      duration: dur,
      ease: 'power1.inOut',
      onStart() {
        // 桌面：滚动文字窗口（所有 text 上移）
        scrollTexts.forEach((t, j) => {
          gsap.to(t, {
            top: `calc(50vh + ${(j - i) * LINE_H}px)`,
            opacity: j === i ? 1 : 0.3,
            duration: 0.4,
            ease: 'power2.out',
          })
        })

        // 移动端：横移 container
        if (mobileCont) {
          gsap.to(mobileCont, {
            x: -i * 216,  // 200px + 16px gap
            duration: 0.4,
            ease: 'power2.out',
          })
        }
        mobileTxts.forEach((t, j) => {
          gsap.to(t, { opacity: j === i ? 1 : 0.3, duration: 0.2 })
        })

        // 切换主图
        if (img.src) expandImg.src = img.src
      },
      onComplete() { gsap.to(img, { opacity: 0, duration: 0.15 }) },
    }, startTime)
  })

  // 移动端图片（从 left 横向飞入）
  mobileImgs.forEach((img, i) => {
    const startTime = 0.3 + i * (0.55 / TOTAL)
    const dur = 0.45 / TOTAL
    gsap.set(img, { left: '-120px', opacity: 0 })

    tl.to(img, {
      left: '50%',
      xPercent: -50,
      opacity: 1,
      duration: dur * 0.6,
      ease: 'power2.out',
      onComplete() { gsap.to(img, { opacity: 0, duration: 0.15 }) },
    }, startTime)
  })

  // Phase 3: 卡片持续向左滚动
  // 原始：同等 cover-mask 进度时桌面卡片在 -374.875px（约一张卡片+gap）
  // 终点 = -(一张卡片宽 + gap)，不把所有卡片滚出屏幕
  const isDesktop = window.innerWidth >= 1024
  const cardW = isDesktop ? 586 : 252
  const gapW  = isDesktop ? 40  : 16
  const endX  = -(cardW + gapW)   // 第二张卡片刚进入视野时停止

  const card6time = 0.3 + 5 * (0.55 / TOTAL)
  // duration 延伸到 timeline 末尾，让卡片缓慢匀速滚动
  const cardDur = 1.0 - card6time

  tl.fromTo(cardWrap,
    { x: window.innerWidth },
    { x: endX, ease: 'none', duration: cardDur },
    card6time
  )

  // Phase 4: cover-mask 翻入归位
  tl.to(coverMask, {
    x: 0, y: 0, rotation: 0,
    ease: 'sine.inOut',
    duration: 0.35,
  }, 0.78)
}
