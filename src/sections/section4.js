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

const GALLERY_TITLES = [
  '高端网站建设 —— 哈斯自动数控机械',
  '智造驱动 · 数控先锋',
  '可持续制造视觉系统',
  '工业品牌官网重构',
  '精密加工体验设计',
  '产线数字化叙事',
  '全球经销商门户',
  '环保主题视觉延展',
]

const TITLE_LINE_H = 48
const CENTER_SLOT = 2

function getImageStageSize() {
  const vmin = Math.min(window.innerWidth, window.innerHeight)
  return Math.min(vmin * 0.72, 640)
}

function getImageSlotH() {
  return getImageStageSize() * 0.22 + 18
}

function trackYForIndex(i) {
  return (CENTER_SLOT - i) * TITLE_LINE_H
}

function imageTrackYForIndex(i) {
  return (i - CENTER_SLOT) * getImageSlotH()
}

function opacityForDistance(d) {
  if (d === 0) return 1
  if (d === 1) return 0.38
  return 0.14
}

function buildGalleryTracks(titleTrack, imageTrack) {
  titleTrack.replaceChildren()
  imageTrack.replaceChildren()

  GALLERY_IMAGES.forEach((src, i) => {
    const titleEl = document.createElement('span')
    titleEl.className = 's4-title-item'
    titleEl.textContent = GALLERY_TITLES[i] ?? `案例 ${i + 1}`
    titleTrack.appendChild(titleEl)

    const slot = document.createElement('div')
    slot.className = 's4-image-slot'
    const img = document.createElement('img')
    img.src = src
    img.alt = ''
    img.loading = i < 2 ? 'eager' : 'lazy'
    slot.appendChild(img)
    imageTrack.appendChild(slot)
  })
}

export function initSection4() {
  const wrap = document.querySelector('.section-4-wrap')
  const titleTrack = document.querySelector('.s4-title-track')
  const imageTrack = document.querySelector('.s4-image-track')
  if (!wrap || !titleTrack || !imageTrack) return

  buildGalleryTracks(titleTrack, imageTrack)

  const titleItems = titleTrack.querySelectorAll('.s4-title-item')
  const imageSlots = imageTrack.querySelectorAll('.s4-image-slot')
  const mark = document.querySelector('.redbook-mark')
  const lastIndex = Math.max(0, GALLERY_IMAGES.length - 1)

  const introOffset = () => window.innerHeight * 0.42

  gsap.set(titleTrack, { y: trackYForIndex(0) + introOffset() })
  gsap.set(imageTrack, { y: imageTrackYForIndex(0) - introOffset() })

  const syncFromTracks = () => {
    const titleY = gsap.getProperty(titleTrack, 'y')
    const active = gsap.utils.clamp(0, lastIndex, CENTER_SLOT - titleY / TITLE_LINE_H)
    const activeRound = Math.round(active)

    titleItems.forEach((el, j) => {
      const d = Math.abs(j - active)
      el.classList.toggle('is-active', j === activeRound)
      gsap.set(el, { opacity: opacityForDistance(Math.min(3, Math.floor(d + 0.35))) })
    })

    imageSlots.forEach((el, j) => {
      const d = Math.abs(j - active)
      el.classList.toggle('is-active', j === activeRound)
      gsap.set(el, { opacity: opacityForDistance(Math.min(3, Math.floor(d + 0.35))) })
    })

    if (mark) {
      mark.textContent = `${String(activeRound + 1).padStart(2, '0')} / ${String(GALLERY_IMAGES.length).padStart(2, '0')}`
    }
  }

  syncFromTracks()

  // Section entry animation
  ScrollTrigger.create({
    trigger: '.section-4',
    start: 'top 80%',
    once: true,
    onEnter: () => {
      const redbook = document.querySelector('.redbook')
      const desc = document.querySelector('.redbook-desc')
      const followTxt = document.querySelector('.section-4-text')
      if (redbook) gsap.to(redbook, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', delay: 0.3 })
      if (desc) gsap.to(desc, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', delay: 0.5 })
      if (followTxt) gsap.to(followTxt, { opacity: 1, duration: 0.6, delay: 0.4 })
    },
  })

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

  const CAROUSEL_START = 0.06
  const CAROUSEL_INTRO = 0.14
  const CAROUSEL_DUR = 0.72

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '.section-4',
      start: 'top top',
      end: 'bottom bottom',
      pin: wrap,
      scrub: 1,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  })

  tl.eventCallback('onUpdate', syncFromTracks)

  tl.to(
    titleTrack,
    {
      y: () => trackYForIndex(0),
      ease: 'power2.out',
      duration: CAROUSEL_INTRO,
    },
    CAROUSEL_START,
  )

  tl.to(
    imageTrack,
    {
      y: () => imageTrackYForIndex(0),
      ease: 'power2.out',
      duration: CAROUSEL_INTRO,
    },
    CAROUSEL_START,
  )

  tl.to(
    titleTrack,
    {
      y: () => trackYForIndex(lastIndex),
      ease: 'none',
      duration: CAROUSEL_DUR,
    },
    CAROUSEL_START + CAROUSEL_INTRO,
  )

  tl.to(
    imageTrack,
    {
      y: () => imageTrackYForIndex(lastIndex),
      ease: 'none',
      duration: CAROUSEL_DUR,
    },
    CAROUSEL_START + CAROUSEL_INTRO,
  )

  const nudgeCarousel = (delta) => {
    const st = tl.scrollTrigger
    if (!st) return
    const span = st.end - st.start
    const step = span / (lastIndex + 1)
    const target = gsap.utils.clamp(st.start, st.end, st.scroll() + delta * step)
    st.scroll(target)
  }

  document.querySelector('.section-4-left')?.addEventListener('click', () => nudgeCarousel(-1))
  document.querySelector('.section-4-right')?.addEventListener('click', () => nudgeCarousel(1))
  document.getElementById('s4-prev-btn')?.addEventListener('click', () => nudgeCarousel(-1))
  document.getElementById('s4-next-btn')?.addEventListener('click', () => nudgeCarousel(1))

  window.addEventListener('resize', () => {
    syncFromTracks()
    ScrollTrigger.refresh()
  })

  requestAnimationFrame(() => ScrollTrigger.refresh())
}
