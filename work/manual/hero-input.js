// Buttons keep native mouse, keyboard and assistive-tech clicks. A touch can
// complete without a compatibility click, or produce one later (as a mouse).
function bindHeroButton(button, press, drag){
  let start=null, ignoreUntil=0
  function clear(){
    if(start?.moving)drag?.clear()
    start=null
  }
  button.addEventListener('pointerdown',e=>{
    if(button.disabled||!e.isPrimary||e.button!==0)return
    clear()
    ignoreUntil=0
    const draggable=drag?.accept(e)
    if(e.pointerType==='mouse'&&!draggable)return
    start={id:e.pointerId,x:e.clientX,y:e.clientY,draggable,moving:false}
    if(draggable)button.setPointerCapture(e.pointerId)
  })
  button.addEventListener('pointermove',e=>{
    if(start?.id!==e.pointerId)return
    if(Math.hypot(start.x-e.clientX,start.y-e.clientY)>9)start.moving=true
    if(start.moving&&start.draggable)drag.move(e)
  })
  button.addEventListener('pointerup',e=>{
    if(start?.id!==e.pointerId)return
    const {moving,draggable}=start
    clear()
    if(e.pointerType==='mouse'&&!moving)return
    ignoreUntil=performance.now()+800
    if(!moving)press(e)
    else if(draggable)drag.drop(e)
  })
  const cancel=e=>{if(start?.id===e.pointerId)clear()}
  button.addEventListener('pointercancel',cancel)
  button.addEventListener('lostpointercapture',cancel)
  window.addEventListener('pagehide',clear)
  button.addEventListener('click',e=>{
    if(button.disabled||(e.detail&&performance.now()<ignoreUntil))return
    press(e.detail?e:null)
  })
  return clear
}

;(()=>{
  const hero=document.querySelector('.hero'),stage=hero.querySelector('.stage')
  const targets=[stage.querySelector('.kid'),stage.querySelector('.buck')]
  const feed=hero.querySelector('.feed'),apple=feed.querySelector('img')
  const label=hero.querySelector('#status'),controls=hero.querySelector('.controls')
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  let next=0,count=0,expiry=0,ghost
  function give(who){
    if(motion.matches)return
    next=1-who
    label.textContent=(who?'The adult goat':'The kid')+' got an apple. '+(++count)+(count===1?' apple.':' apples.')
    if(stage.classList.contains('live')){
      stage.dispatchEvent(new CustomEvent('feed',{detail:who}))
    }else{
      // The illustrated fallback is still interactive if WebGL is unavailable.
      stage.dataset.fed=who?'buck':'kid'
      clearTimeout(expiry)
      expiry=setTimeout(()=>delete stage.dataset.fed,1150)
    }
  }
  const lift=e=>e.pointerType==='touch'?28:0
  function targetAt(e){
    const hit=document.elementFromPoint(e.clientX,e.clientY)
    if(targets.includes(hit))return targets.indexOf(hit)
    // The carried apple sits just above a fingertip. Accept either position.
    const fruit=document.elementFromPoint(e.clientX,e.clientY-lift(e))
    if(targets.includes(fruit))return targets.indexOf(fruit)
    // Allow a fingertip just outside a head or hoof, but never snap to a
    // distant goat when the user releases over the meadow.
    let best=-1,distance=Infinity
    targets.forEach((target,i)=>{
      const r=target.getBoundingClientRect()
      const dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2
      if(Math.abs(dx)>r.width/2+10||Math.abs(dy)>r.height/2+10)return
      const d=Math.hypot(dx,dy)
      if(d<distance){distance=d;best=i}
    })
    return best
  }
  targets.forEach((button,i)=>bindHeroButton(button,()=>give(i)))
  const cancelDrag=bindHeroButton(feed,()=>give(next),{
    accept:e=>e.target===apple||e.pointerType==='mouse',
    move(e){
      if(!ghost){
        ghost=apple.cloneNode()
        ghost.className='held-apple'
        hero.append(ghost)
      }
      const r=hero.getBoundingClientRect()
      ghost.style.left=(e.clientX-r.left)+'px'
      ghost.style.top=(e.clientY-r.top-lift(e))+'px'
    },
    clear(){ghost?.remove();ghost=null},
    drop(e){
      const who=targetAt(e)
      if(who!==-1)give(who)
    }
  })
  function syncFeeding(){
    const reduced=motion.matches
    controls.hidden=label.hidden=reduced
    stage.classList.toggle('interactive',!reduced)
    for(const button of [feed,...targets])button.disabled=button.hidden=reduced
    if(reduced){
      cancelDrag()
      clearTimeout(expiry)
      delete stage.dataset.fed
      label.textContent=''
    }
  }
  motion.addEventListener('change',syncFeeding)
  syncFeeding()
})()
