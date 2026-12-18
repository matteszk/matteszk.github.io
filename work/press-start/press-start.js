(() => {
  // Keep controls next to their examples and leave the media usable without JS.
  const player = document.querySelector('#gallop');
  const speed = document.querySelector('.speed');
  const checkbox = speed.querySelector('input');
  function setSpeed() {
    player.defaultPlaybackRate = player.playbackRate = checkbox.checked ? 0.5 : 1;
  }
  checkbox.addEventListener('change', setSpeed);
  player.addEventListener('ratechange', () => {
    checkbox.checked = player.playbackRate === 0.5;
  });
  setSpeed();
  speed.hidden = false;
})();
