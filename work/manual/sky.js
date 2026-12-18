// The sky and the pointer share the same coordinates as the 2041 × 770 cover.
;(()=>{
 const scene=document.querySelector('#scene')
 const sky=scene.querySelector('.sky'),disc=scene.querySelector('.moon')
 const daylight=scene.querySelector('.daylight')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const canvas=sky.querySelector('canvas'),ctx=canvas.getContext('2d')
 const W=2041,H=280
 const ready=()=>{if(daylight.naturalWidth)disc.hidden=false}
 daylight.addEventListener('load',ready,{once:true})
 ready()
 bindHeroButton(disc,()=>{
   const day=scene.classList.toggle('sunny')
   if(ctx){
     sky.hidden=day
     if(day)reset()
   }
   disc.title=day?'Switch to moonlight':'Switch to daylight'
   disc.setAttribute('aria-label',disc.title)
   scene.dispatchEvent(new Event('lightchange'))
 })
 if(!ctx)return

 // Trace the trees, ridge, steeple and castle once. The same clipping path
 // trims both the hit area and every trail, even with the phone crop.
 const ridge=[[55,0],[157,66],[207,138],[270,153],[287,162],[433,203],
   [518,218],[610,225],[634,218],[690,235],[811,232],[941,251],[997,238],
   [1088,210],[1121,210],[1134,183],[1142,211],[1280,214],[1360,248],
   [1400,260],[1460,250],[1511,232],[1555,239],[1647,226],[1697,175],
   [1743,147],[1763,158],[1784,111],[1841,84],[1910,34],[1992,0]]
 sky.style.clipPath='polygon('+ridge.map(([x,y])=>100*x/W+'% '+100*y/H+'%').join(',')+')'
 sky.style.height=100*H/770+'%'
 sky.hidden=false
 canvas.width=W;canvas.height=H
 const rand=(a,b)=>a+(b-a)*Math.random()
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
 let wishes=[],frame=0,expiry=0
 function twinkle(x,y,size,alpha){
   ctx.globalAlpha=alpha
   const glow=ctx.createRadialGradient(x,y,1,x,y,size*2.1)
   glow.addColorStop(0,'#fffdd5')
   glow.addColorStop(.24,'#ffe574b3')
   glow.addColorStop(1,'#ffb93c00')
   ctx.fillStyle=glow
   ctx.fillRect(x-3*size,y-3*size,size*6,size*6)
   ctx.fillStyle='#fff8c8'
   ctx.fillRect(x-1.5,y-size,3,2*size)
   ctx.fillRect(x-size*.78,y-1.5,size*1.56,3)
   ctx.fillStyle='#fff'
   ctx.fillRect(x-2.5,y-2.5,5,5)
 }
 // Score a few arcs against the moon and the top of the visible sky.
 // This keeps the bright head legible even when the launch is near the disc.
 function trajectory(x,y,left,right){
   let best,score=-Infinity
   for(let i=0;i<12;i++){
     const dir=x-left<300?1:right-x<300?-1:Math.random()<.5?-1:1
     const dx=dir*Math.min(rand(335,610),(dir>0?right-x:x-left)*.95)
     const crossing=(x-1510)*(x+dx-1510)<0
     const dy=(crossing?rand(45,85):clamp(y+rand(56,149),70,rand(146,195)))-y
     const bow=Math.min(crossing?rand(20,76):rand(12,54),Math.max(0,Math.min(y,y+dy)-12))
     let room=Infinity
     for(let j=1;j<=20;j++){
       const u=j/20,px=x+dx*u,py=y+dy*u-bow*4*u*(1-u)
       room=Math.min(room,Math.hypot(px-1510,py-190)-102,py-8)
     }
     if(room>score){score=room;best={x,y,dx,dy,bow}}
     if(score>0)break
   }
   return best
 }
 function draw(now){
   frame=0
   ctx.clearRect(0,0,W,H)
   wishes=wishes.filter(s=>now-s.start<s.duration)
   if(!wishes.length)sky.classList.remove('wishing')
   for(const s of wishes){
     if(motion.matches){twinkle(s.x,s.y,17*s.scale,1);continue}
     const t=Math.max(0,(now-s.start)/s.duration)
     if(t<.28)twinkle(s.x,s.y,(14-26*t)*s.scale,1-t/.28)
     // The head leaves from the pointer. Short, stepped trails taper in its wake.
     for(let i=38;i>=0;i--){
       const u=t*1.21-i*.0055
       if(u<0||u>1)continue
       const x=s.x+s.dx*u,y=s.y+s.dy*u-s.bow*4*u*(1-u)
       const alpha=(1-i/39)**1.5*Math.min(1,(1-u)*4)
       ctx.globalAlpha=alpha
       ctx.fillStyle=i<15?'#fff9d0':'#ffc968'
       ctx.fillRect(Math.round(x)-2*s.scale,Math.round(y)-s.scale,5*s.scale,(i<14?3:2)*s.scale)
       if(i===0)twinkle(x,y,s.size,alpha)
     }
   }
   ctx.globalAlpha=1
   if(wishes.length&&!motion.matches)frame=requestAnimationFrame(draw)
 }
 function reset(){
   cancelAnimationFrame(frame);clearTimeout(expiry)
   frame=0;wishes=[];ctx.clearRect(0,0,W,H);sky.classList.remove("wishing")
 }
 bindHeroButton(sky,e=>{
   if(sky.hidden)return
   const rect=sky.getBoundingClientRect(),crop=scene.parentElement.getBoundingClientRect()
   const scale=W/rect.width
   // Touch positions are relative to the cropped, oversized sky, not the viewport.
   const accent=clamp(scale*.61,1,2.15)
   const x=e?(e.clientX-rect.left)*scale:W*.625
   const y=e?clamp((e.clientY-rect.top)*H/rect.height,16,H-16):H*.45
   const left=Math.max(256,(crop.left-rect.left)*scale+24)
   const right=Math.min(1710,(crop.right-rect.left)*scale-24)
   const start=performance.now()
   sky.classList.add('wishing')
   wishes.push({...trajectory(x,y,left,right),scale:accent,size:rand(8,14)*accent,duration:rand(850,1150),start})
   if(wishes.length>6)wishes.shift()
   if(!frame)draw(start)
   if(motion.matches){
     clearTimeout(expiry)
     expiry=setTimeout(reset,1150)
   }
 })
 motion.addEventListener('change',reset)
 window.addEventListener('pagehide',reset)
})()
