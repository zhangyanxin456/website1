import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin)
console.log(ScrambleTextPlugin)
export function initHero() {
  const headerMenu = document.querySelector('.header-nav-menu')
  const headerItems = document.querySelectorAll('.header-nav-item')
  const section = document.querySelector('.section-0')
  const mask    = document.querySelector('.section-0-warp')
  const label   = document.querySelector('.scroll-text-follow')
  if (!mask) return
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '.section-0',
      start: 'top top',
      end: '+=100%',
      scrub: true,
      invalidateOnRefresh: true,
    },
  })
  tl.fromTo(
    mask,
    { x: 0, y: 0, rotation: 0 },
    {
      x: '-100vw',
      y: '-100dvh',
      rotation: -35,
      ease: 'sine.inOut',
      transformOrigin: 'bottom left',
      duration: 1,
    },
  )

  if (headerMenu) {
    const nav = headerMenu.closest('.header-nav')
    const getMenuTravelX = () => {
      if (!nav) return 0
      const navRect = nav.getBoundingClientRect()
      const menuRect = headerMenu.getBoundingClientRect()
      return navRect.right - menuRect.right
    }

    gsap.set(headerMenu, { x: 0 })
    // 略晚于首项开始消失，与 stagger 波浪同步滑到右侧
    tl.to(headerMenu, {
      x: getMenuTravelX,
      ease: 'power2.inOut',
      duration: 0.09,
    }, 0.012)
    headerMenu.addEventListener('mouseenter', () => {
      gsap.to(headerMenu, {
        duration: 0.8,
        scrambleText: {
          text: 'Menu',
          chars: 'upperAndLowerCase',
        },
      })
    })
  }
  
  if (headerItems.length > 0) {
    tl.to(headerItems, {
      y: '-100%',
      opacity: 0,
      ease: 'power3.in',
      duration: 0.025,
      stagger: {
        each: 0.018,
        from: 'start',
      },
    }, 0)
  }
  headerItems.forEach(item => {
    const originalText = item.textContent
    
    item.addEventListener('mouseenter', () => {
      gsap.to(item, {
        duration: 0.8,
        scrambleText: {
          text: originalText,
          chars: 'upperAndLowerCase',
        },
      })
    })
  })
  if (!section || !label) return

  const centerLabel = (clientX, clientY) => ({
    x: clientX - label.offsetWidth / 2,
    y: clientY - label.offsetHeight / 2,
  })

  const xTo = gsap.quickTo(label, 'x', { duration: 0.12, ease: 'power2.out' })
  const yTo = gsap.quickTo(label, 'y', { duration: 0.12, ease: 'power2.out' })

  gsap.set(label, { ...centerLabel(window.innerWidth / 2, window.innerHeight / 2), opacity: 0 })

  const onMove = (e) => {
    const { x, y } = centerLabel(e.clientX, e.clientY)
    xTo(x)
    yTo(y)
    gsap.to(label, { opacity: 1, duration: 0.3, overwrite: 'auto' })
  }

  const onLeave = () => {
    gsap.to(label, { opacity: 0, duration: 0.3 })
  }

  section.addEventListener('mousemove', onMove)
  section.addEventListener('mouseleave', onLeave)
}
