import { gsap } from 'gsap'

export function initLoader() {
  return new Promise(resolve => {
    const el = document.getElementById('loader')
    const count = document.getElementById('loader-count')

    // Skip loader if already seen in this session
    if (sessionStorage.getItem('onew-loaded')) {
      gsap.set(el, { display: 'none' })
      resolve()
      return
    }

    let progress = 0
    const target = { val: 0 }

    // Simulate load progress
    const interval = setInterval(() => {
      target.val = Math.min(target.val + Math.random() * 18, 100)
      if (target.val >= 100) {
        target.val = 100
        clearInterval(interval)
        setTimeout(finish, 300)
      }
    }, 80)

    gsap.ticker.add(() => {
      progress += (target.val - progress) * 0.08
      if (count) count.textContent = Math.floor(progress)
    })

    function finish() {
      sessionStorage.setItem('onew-loaded', '1')
      gsap.to(el, {
        opacity: 0,
        duration: 0.6,
        ease: 'power2.inOut',
        onComplete: () => {
          el.style.display = 'none'
          resolve()
        }
      })
    }
  })
}
