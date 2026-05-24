import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin)

const LINE_H = 64

/** 项目名轨道：让第 i 项对齐 DISCOVER 中心行（5 行视窗的第 3 行） */
function trackYForIndex(i) {
  return (2 - i) * LINE_H
}

/** 推出文字时图片区域目标宽度（不要铺满整屏） */
function getHeroStagePushWidth(textLeft, textRight) {
  const vw = window.innerWidth
  const textTotal = (textLeft?.offsetWidth ?? 0) + (textRight?.offsetWidth ?? 0)
  const betweenTexts = Math.max(0, vw - textTotal - 24)
  return Math.min(betweenTexts, vw * 0.46, 520)
}

/** 与 push 宽度同步的中间高度（避免先拉高再拉宽） */
function getHeroStagePushHeight(textLeft, textRight) {
  const w = getHeroStagePushWidth(textLeft, textRight)
  const byAspect = w * (window.innerHeight / window.innerWidth)
  return Math.min(byAspect, window.innerHeight * 0.78)
}

/** demo 同款：轨道总宽 - 可视宽 = 横向位移 */
function getCardSliderMetrics() {
  const track = document.querySelector('.list-card-track')
  const viewport = document.querySelector('.list-card-wrap')
  if (!track || !viewport) return { trackW: 0, viewW: 0, delta: 0 }

  const trackW = track.scrollWidth
  const viewW = viewport.offsetWidth
  const delta = Math.max(0, trackW - viewW)
  return { trackW, viewW, delta, startX: window.innerWidth, endX: -delta }
}

/** 为 word-wrap 包一层 inner，配合 overflow:hidden 做自下而上 reveal */
function prepareWordInners(wordWraps) {
  const inners = []
  if (!wordWraps.length) return inners
  wordWraps.forEach((el) => {
    let inner = el.querySelector('.word-inner')
    if (!inner) {
      inner = document.createElement('span')
      inner.className = 'word-inner'
      inner.textContent = el.textContent.trim()
      el.textContent = ''
      el.appendChild(inner)
    }
    inners.push(inner)
  })
  return inners
}

/** 第三屏露出约 1/4 时逐词入场；向上/向下滚动均跟随进度正反向播放 */
function initWordScrollEntrance(wordWraps, triggerEl) {
  if (!wordWraps.length || !triggerEl) return

  const inners = prepareWordInners(wordWraps)
  const count = inners.length
  const staggerEach = 1
  const wordDur = 0.7
  const totalDur = wordDur + staggerEach * Math.max(0, count - 1)

  gsap.fromTo(
    inners,
    { yPercent: 160, opacity: 0 },
    {
      yPercent: 0,
      opacity: 1,
      duration: totalDur,
      stagger: staggerEach,
      ease: 'back.out(1.7)',
      scrollTrigger: {
        trigger: triggerEl,
        start: 'top 70%',
        end: () => `+=${Math.round(window.innerHeight * 0.35)}`,
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    },
  )
}

/** /01 从屏幕右侧进入，滚完 5 张停在 endX */
function addCardScrollToTimeline(tl, position, duration = 0.38) {
  const track = document.querySelector('.list-card-track')
  if (!track) return

  const metrics = () => getCardSliderMetrics()
  gsap.set(track, { x: metrics().startX })

  tl.fromTo(
    track,
    { x: () => metrics().startX },
    { x: () => metrics().endX, ease: 'none', duration },
    position,
  )
}

export function initSection2() {
  const wrap        = document.querySelector('.section-2-wrap')
  const textLeft    = document.querySelector('.section2-text-left')
  const textRight   = document.querySelector('.section2-text-right')
  const expandImg   = document.querySelector('.expand-image')
  const imageStage  = document.querySelector('.expand-image-stage')
  const heroRow     = document.querySelector('.s2-hero-row')
  const lineTop     = document.querySelector('.section-2-line-top')
  const lineBot     = document.querySelector('.section-2-line-bottom')
  const discoverEl  = document.querySelector('.section-2-text')
  const scrollImgs  = document.querySelectorAll('.scroll-img')
  const scrollTexts = document.querySelectorAll('.scroll-text')
  const textTrack   = document.querySelector('.scroll-text-track')
  const textRail    = document.querySelector('.scroll-text-rail')
  const previewWrap = document.querySelector('.scroll-preview-wrap')
  const previewImg  = document.querySelector('.scroll-preview')
  const mobileImgs  = document.querySelectorAll('.scroll-img-mobile')
  const mobileTxts  = document.querySelectorAll('.scroll-text-mobile')
  const mobileCont  = document.querySelector('.scroll-text-mobile-container')
  const cardWrap    = document.querySelector('.list-card-item-wrap')
  const coverMask   = document.querySelector('.cover-mask')
  const wordWraps   = document.querySelectorAll('.section2-text-left .word-wrap, .section2-text-right .word-wrap')
  const section2    = document.querySelector('.section-2')

  if (!wrap || !section2 || !cardWrap || !imageStage || !expandImg || !heroRow) return
  if (!textTrack || !textRail || !previewWrap || !previewImg) return

  // 入场 / 退场主图：与 scroll-img-1、HTML 默认一致
  const HERO_IMG_SRC =
    scrollImgs[0]?.currentSrc ||
    scrollImgs[0]?.src ||
    expandImg.getAttribute('src') ||
    ''

  const setHeroExpandImage = () => {
    if (HERO_IMG_SRC && expandImg.src !== HERO_IMG_SRC) expandImg.src = HERO_IMG_SRC
  }

  // ── 初始化 ───────────────────────────────────────────
  gsap.set(section2, { backgroundColor: '#F3F3F3' })

  scrollTexts.forEach((el, i) => {
    el.classList.toggle('is-active', i === 0)
    gsap.set(el, { opacity: i === 0 ? 1 : 0.3, color: '#000' })
  })

  gsap.set(textTrack, { y: trackYForIndex(0) + window.innerHeight * 0.52 })
  gsap.set(textRail, { opacity: 0 })
  gsap.set(previewWrap, { y: -window.innerHeight * 0.45, opacity: 0 })

  mobileTxts.forEach((el, i) => {
    gsap.set(el, { opacity: i === 0 ? 0.3 : 0, color: '#000' })
  })

  gsap.set(textLeft,  { x: 0, opacity: 1 })
  gsap.set(textRight, { x: 0, opacity: 1 })
  gsap.set(imageStage, { width: 0, height: 0 })
  gsap.set(expandImg, { scaleX: 0, scaleY: 0 })
  setHeroExpandImage()
  gsap.set([lineTop, lineBot], { width: 0 })
  gsap.set(discoverEl, { opacity: 0 })

  initWordScrollEntrance(wordWraps, section2)

  // ── 主时间轴（pin section-2）──────────────────────────
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '.section-2',
      start: 'top top',
      end: 'bottom bottom',
      pin: wrap,
      scrub: 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  })

  // Phase 1: 撑开到适中宽度 + 图片 scale，文字保持可见
  const PUSH_DUR = 0.26
  const EXPAND_DUR = 0.18
  const pushEase = 'power2.out'

  tl.to(imageStage, {
    width: () => getHeroStagePushWidth(textLeft, textRight),
    height: () => getHeroStagePushHeight(textLeft, textRight),
    ease: pushEase,
    duration: PUSH_DUR,
  }, 0)

  tl.to(expandImg, {
    scaleX: 1,
    scaleY: 1,
    ease: pushEase,
    duration: PUSH_DUR,
  }, 0)

  // Phase 2: 宽高同时铺满视口，文字被挤出两侧
  tl.to(imageStage, {
    width: () => window.innerWidth,
    height: () => window.innerHeight,
    ease: 'power2.inOut',
    duration: EXPAND_DUR,
  }, PUSH_DUR)

  tl.to([textLeft, textRight], {
    opacity: 0,
    duration: 0.03,
    ease: 'none',
  }, PUSH_DUR + EXPAND_DUR - 0.03)

  const FLY_AWAY = PUSH_DUR + EXPAND_DUR

  // Phase 3: 背景变蓝，项目名变白，线条 / DISCOVER 出现
  tl.to(section2, {
    backgroundColor: '#0000CD',
    duration: 0.08,
    ease: 'power2.inOut'
  }, FLY_AWAY + 0.04)

  tl.to(scrollTexts, {
    color: '#fff',
    duration: 0.06,
  }, FLY_AWAY + 0.06)

  tl.to([textRail, previewWrap], {
    opacity: 1,
    duration: 0.06,
  }, FLY_AWAY + 0.08)

  tl.to([lineTop, lineBot], {
    width: '80vw',
    ease: 'none',
    duration: 0.06
  }, FLY_AWAY + 0.08)

  tl.to(discoverEl, {
    opacity: 1,
    ease: 'none',
    duration: 0.04
  }, FLY_AWAY + 0.08)

  // Phase 4: 钟表式轮播 — 文字自下而上、预览图自上而下，在 DISCOVER 线对齐
  const SHOWCASE_START = FLY_AWAY + 0.10
  const SHOWCASE_INTRO = 0.14
  const SHOWCASE_DUR = 0.42
  const lastIndex = Math.max(0, scrollTexts.length - 1)

  const syncShowcase = () => {
    const time = tl.time()
    if (time < SHOWCASE_START) {
      setHeroExpandImage()
      return
    }
    if (time > SHOWCASE_START + SHOWCASE_INTRO + SHOWCASE_DUR) return

    let i = 0
    if (time >= SHOWCASE_START + SHOWCASE_INTRO) {
      const local = (time - SHOWCASE_START - SHOWCASE_INTRO) / SHOWCASE_DUR
      i = Math.min(lastIndex, Math.max(0, Math.floor(local * scrollTexts.length)))
    }

    const src = scrollImgs[i]?.src
    if (src) {
      if (expandImg.src !== src) expandImg.src = src
      if (previewImg.src !== src) previewImg.src = src
    }
    scrollTexts.forEach((el, j) => {
      const active = j === i
      el.classList.toggle('is-active', active)
      gsap.set(el, { opacity: active ? 1 : 0.3 })
    })
    if (mobileCont) gsap.set(mobileCont, { x: -i * 216 })
    mobileTxts.forEach((t, j) => gsap.set(t, { opacity: j === i ? 1 : 0.3 }))
  }

  const syncExpandImageToTimeline = () => {
    const time = tl.time()
    if (time < SHOWCASE_START) setHeroExpandImage()
    else syncShowcase()
  }

  tl.eventCallback('onUpdate', syncExpandImageToTimeline)

  tl.to(
    textTrack,
    {
      y: () => trackYForIndex(0),
      ease: 'power2.out',
      duration: SHOWCASE_INTRO,
    },
    SHOWCASE_START,
  )

  tl.to(
    previewWrap,
    {
      y: 0,
      ease: 'power2.out',
      duration: SHOWCASE_INTRO,
    },
    SHOWCASE_START,
  )

  tl.to(
    textTrack,
    {
      y: () => trackYForIndex(lastIndex),
      ease: 'none',
      duration: SHOWCASE_DUR,
    },
    SHOWCASE_START + SHOWCASE_INTRO,
  )

  // 移动端图片
  mobileImgs.forEach((img, i) => {
    const startTime = SHOWCASE_START + SHOWCASE_INTRO + i * (SHOWCASE_DUR / scrollImgs.length)
    const dur = (SHOWCASE_DUR / scrollImgs.length) * 0.8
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

  // Phase 6: 揭开 cover-mask，露出 Trust / 卡片区
  const REVEAL = SHOWCASE_START + SHOWCASE_INTRO + SHOWCASE_DUR * 0.88
  tl.to(coverMask, {
    x: 0, y: 0, rotation: 0,
    ease: 'sine.inOut',
    duration: 0.2,
  }, REVEAL)

  // Phase 7: 5 张卡横向滚完（demo: delta = trackWidth - viewportWidth）
  const CARD_START = REVEAL + 0.12
  addCardScrollToTimeline(tl, CARD_START, 0.36)

  requestAnimationFrame(() => ScrollTrigger.refresh())

  window.addEventListener('resize', () => ScrollTrigger.refresh())
}