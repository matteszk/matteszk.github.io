// Drive the existing scene from the current hero pose.
;(()=>{
 const $=s=>document.querySelector(s),hero=$('.hero'),scene=$('#scene'),profile=$('.profile')
 const start=$('.follow'),panel=$('.journey'),canvas=$('#valley'),engine=scene.valley
 const back=$('.return'),time=$('.time'),announce=$('.trip-status')
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),small=matchMedia('(max-width:800px)')
 if(!engine)return
 let mode='hill',elapsed=0,last=0,frame=0
 const active=()=>mode==='run'||mode==='pause'||mode==='home'
 // Match the lettering to the turn on the hill, including pause and replay.
 function profileFade(){
   const u=profile.inert?Math.min(1,elapsed/1.05,(engine.duration-elapsed)/1.05):0
   const opacity=String(1-u*u*(3-2*u))
   if(hero.style.getPropertyValue('--profile-opacity')!==opacity)
     hero.style.setProperty('--profile-opacity',opacity)
 }
 function update(){
   const open=active()
   panel.inert=!open
   profile.inert=open&&!small.matches&&mode!=='home'
   profileFade()
   scene.inert=open
   $('.controls').inert=open
   hero.classList.toggle('touring',open)
   scene.classList.toggle('at-rest',mode==='home')
   panel.classList.toggle('paused',mode==='pause')
   panel.classList.toggle('arrived',mode==='home')
   back.querySelector('span').textContent=mode==='home'?'Done':'Back to the hill'
   time.querySelector('span').textContent=mode==='home'?'Replay':mode==='pause'?'Resume':'Pause'
   start.hidden=motion.matches||!$('#stage').classList.contains('live')
 }
 function draw(now){
   frame=0
   if(mode!=='run')return
   if(motion.matches){leave();return}
   if(last)elapsed=Math.min(engine.duration,elapsed+Math.max(0,Math.min(.085,(now-last)/1000)))
   last=now
   profileFade()
   engine.show(elapsed)
   if(elapsed>=engine.duration){
     mode='home';update()
     announce.textContent='The goats are back on the hill above the village.'
   }else frame=requestAnimationFrame(draw)
 }
 function run(){
   last=performance.now();mode='run';update()
   frame=requestAnimationFrame(draw)
 }
 function pause(){
   if(mode!=='run')return
   cancelAnimationFrame(frame);frame=0;mode='pause';update()
 }
 function leave(){
   const focus=panel.contains(document.activeElement)
   cancelAnimationFrame(frame);frame=0;mode='hill'
   announce.textContent='';update()
   scene.dispatchEvent(new Event('journeychange'))
   if(focus)(start.hidden?$('.contents a'):start).focus({preventScroll:true})
 }
 start.addEventListener('click',()=>{
   if(mode!=='hill'||motion.matches)return
   elapsed=0
   announce.textContent='Following both goats through the village, past Bran Castle and back up the hill.'
   run()
   scene.dispatchEvent(new Event('journeychange'))
   engine.show(0)
   time.focus({preventScroll:true})
 })
 back.addEventListener('click',leave)
 time.addEventListener('click',()=>{
   if(motion.matches||!active())return
   if(mode==='run')pause()
   else{
     if(mode==='home'){elapsed=0;announce.textContent='Following the goats again.'}
     run()
   }
 })
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mode!=='hill')leave()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 window.addEventListener('pagehide',leave)
 motion.addEventListener('change',e=>{if(e.matches)leave();else update()})
 small.addEventListener('change',update)
 new ResizeObserver(()=>{
   if(!active())return
   if(motion.matches){leave();return}
   engine.resize();engine.show(elapsed)
 }).observe(canvas)
 new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)pause()}).observe(hero)
 new MutationObserver(()=>{if(!$('#stage').classList.contains('live'))leave();else update()}).observe($('#stage'),{attributes:true,attributeFilter:['class']})
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();leave()})
 update()
})()
