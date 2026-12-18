// Only the two muted feature reels opt in. Native playback remains available.
(() => {
  const player = document.querySelector('.feature video[muted][loop]')
  if (!player) return
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let visible = false
  function sync() {
    if (motion.matches || !visible || document.hidden) {
      player.pause()
    } else {
      player.play().catch(() => {}) // The browser may require a manual start.
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (!motion.matches) sync()
  })
  observer.observe(player)
  motion.addEventListener('change', sync)
  document.addEventListener('visibilitychange', () => {
    if (!motion.matches) sync()
  })
})()
