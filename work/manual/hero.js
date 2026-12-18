// Both idle interaction and the tour render the same terrain, camera and goat rigs.
;(()=>{
 const $=s=>document.querySelector(s),canvas=$('#valley'),stage=$('#stage'),scene=$('#scene')
 const feed=$('.feed'),art=$('.air'),layer=$('.grass'),apple=feed.querySelector('img')
 let engine
 try{engine=window.makeVillage(canvas)}catch(error){
   scene.classList.add('unavailable')
   console.error('Unable to open the valley',error)
   return
 }
 const {sin,cos,exp,PI,pow}=Math,clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x))
 const smooth=u=>(u=clamp(u),u*u*(3-2*u)),mix=(l,r,u)=>l+(r-l)*u
 const gum=(t,a,b)=>smooth((t-a)/(b-a))
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let reduced=motion.matches,touring=false
 const herd=engine.rig
 const poses=[{yaw:0,pitch:0},{yaw:0,pitch:0}]
 let time=1.73,last=null,frame=0,visible=true,live=true
 let action=null,accent=1,waiting=null
 const focus={x:0,y:0,near:false}
 const hearts=[]
 function pose(o,i,dt){
   const small=o.small
   const period=small?time*1.12+1.44:time*.88, own=action?.who===i
   const u=own?action.age:-1,catching=own?gum(u,.07,.45)*(1-gum(u,.54,.93)):0
   const chewing=own&&u>.435?sin((u-.435)*(small?28:21))*(1-gum(u,.72,1.24)):0
   const flight=small&&own?clamp((u-.175)/.485):0,high=4*flight*(1-flight)
   const gather=small&&own?Math.max(0,1-Math.abs(u-.136)/.104)+Math.max(0,1-Math.abs(u-.699)/.08):0
   const aim=focus.near&&!reduced,preview=aim?clamp((focus.y-(small?521:403))*.00092,-.159,.31):.04*sin(period*.87)
   const glance=aim?clamp((focus.x-(small?1420:1510))*.00054,-.12,.42):.06+.075*cos(period*.77)
   const turn=(1-exp(-dt*7.8))
   o.yaw=mix(o.yaw,own?.031:glance,turn)
   o.pitch=mix(o.pitch,own?(small?-.15:.22)*catching+.1*chewing:preview+(small?.078*cos(1.36*period):0),turn)
   o.reach=catching
   o.bow=catching;o.flight=flight;o.gather=gather
   o.blink=own&&u>.455&&u<.59
 }
 const c=art.getContext('2d'),ctx=layer.getContext('2d')
 // Match the WebGL pixel grid. Keep the original drawing and hit coordinates.
 function sizeEffects(){
   const width=Number(scene.dataset.renderWidth)
   art.width=width;art.height=Math.round(width*770/2041)
   c.setTransform(art.width/2041,0,0,art.height/770,0,0)
   layer.width=Math.round(width*.3332);layer.height=Math.round(art.height*.5961)
   ctx.setTransform(layer.width/800,0,0,layer.height/540,0,0)
   ctx.imageSmoothingEnabled=false
 }
 sizeEffects()
 let seed=3844
 function random(){return (seed=seed*16807%2147483647)/2147483647}
 const stars=Array.from({length:35},()=>[720+random()*1310,12+random()*205,random()*7])
   .filter(([x,y])=>x<1665 && y<196 && Math.hypot(x-1510,y-169)>96)
 const lights=[[150,488],[273,639],[517,590],[691,675],[1220,539],[1361,588],[1882,504],[1914,573],[1568,652],[1270,653],[372,450],[815,513],[1165,480],[1950,360],[1816,637],[640,594]]
 function glow(x,y,r,amount){
   c.globalAlpha=amount
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,'#ffed93');g.addColorStop(.19,'#ffbe41ab');g.addColorStop(.57,'#ff992932');g.addColorStop(1,'#ff783000')
   c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.fillStyle='#fff6b3';c.fillRect(x-2,y-2,4,4)
 }
 function air(){
   c.clearRect(0,0,2041,770)
   if(reduced)return
   c.globalCompositeOperation='lighter'
   for(const [x,y,k] of stars){
     const a=pow(Math.max(0,sin(time*1.22+k)),5)
     if(a<.05)continue
     c.globalAlpha=a*.33;c.fillStyle='#faddcf'
     c.fillRect(x,y,3,3);if(k>5){c.fillRect(x-4,y+1,11,1);c.fillRect(x+1,y-4,1,11)}
   }
   for(const [i,[x,y]] of lights.slice(0,7).entries()){
     const t=time*(.54+(i%3)*.12)+i*4.543
     glow(x+31*sin(t)+9*sin(t*1.8),y+19*cos(t*.88)+6*sin(t*2.3),i%2?10:13,(.015+.49*pow(.5+.5*cos(t*2.56),2)))
   }
   c.globalAlpha=1;c.globalCompositeOperation='source-over'
 }
 const heart=['0110110','1111111','1111111','0111110','0011100','0001000']
 const bits=['#b7df43','#79ac24','#fff3b5','#5e9023','#dbf37a']
 function love(x,y,opacity,scale=1){
   ctx.save()
   ctx.globalAlpha=opacity
   ctx.translate(x,y)
   ctx.scale(scale*accent,scale*accent)
   for(let i=0;i<6;i++)for(let j=0;j<7;j++)if(heart[i][j]==='1'){
     ctx.fillStyle=i===0?'#ffad66':i===1&&j===1?'#ffe7a8':i<4?'#fb5134':'#cd260f'
     ctx.fillRect((j-3.5)*4,(i-6)*4,4.2,4.2)
   }
   ctx.restore()
 }
 function overlay(){
   ctx.clearRect(0,0,800,540)
   if(reduced)return
   if(action)bite()
   for(let i=hearts.length-1;i>=0;i--){
     const h=hearts[i],t=(time-h.born)/1.95
     if(t>=1){hearts.splice(i,1);continue}
     // A little lift off the horns, then a slower bob and a sideways drift.
     const lift=110*t+17*sin(PI*t)+4*sin(4*PI*t)
     const drift=-(h.small?22:28)*t-16*sin((h.small?2.4:2.1)*PI*t)*sin(PI*t)
     love(h.x+drift,h.y-lift,gum(t,0,.06)*(1-gum(t,.68,1)),.4+.65*gum(t,0,.14))
   }
 }
 function bite(){
   const o=herd[action.who],u=action.age,x=o.mouth.x-5,y=o.mouth.y+3
   const k=clamp(u/.446)
   if(u<.535){
     const size=(o.small?36:43)*accent*smooth(k*7)*(1-smooth((u-.43)/.104))
     ctx.save()
     ctx.translate(mix(x-118,x,k),mix(y+77,y,k)-79*4*k*(1-k))
     ctx.rotate(-.62+1.1*k)
     if(apple.naturalWidth&&size>0)ctx.drawImage(apple,-size/2,-size/2,size,size)
     ctx.restore()
     action.meal=[x,y]
   }
   const s=(u-.452)/.486
   if(s>0&&s<1){
     const [sx,sy]=action.meal||[x,y]
     for(let i=0;i<10;i++){
       ctx.fillStyle=bits[i%5]
       const z=6*(1-s)
       ctx.fillRect(sx+(i*17%13-9)*10*s,sy-(42+(i*7%10)*12)*s+144*s*s,z,z)
     }
   }
 }

 function drawAt(t){
   engine.show(t,time,poses)
 }
 scene.valley={duration:engine.duration,show:drawAt,resize:engine.resize}
 scene.addEventListener('journeychange',()=>{
   touring=scene.inert
   if(touring){
     action=waiting=null;hearts.length=0;focus.near=false
     poses.forEach(o=>{o.bow=o.flight=o.gather=0;o.blink=false})
     ctx.clearRect(0,0,800,540)
   }
   sync()
   if(!touring)paint()
 })
 function paint(dt=0){
   if(!live||touring)return
   if(!reduced){
     time+=dt
     if(action){
       action.age+=dt
       if(action.age>1.49){action=null;if(waiting!==null){const who=waiting;waiting=null;offer(who)}}
     }
   }
   poses.forEach((o,i)=>{o.small=i===0;pose(o,i,dt)})
   drawAt(0)
   if(action&&action.age>=.66&&!action.heart){
     const o=herd[action.who]
     action.heart=true
     hearts.push({x:o.horns.x,y:o.horns.y,born:time,small:o.small})
   }
   air();overlay()
 }
 function tick(now){
   frame=0
   if(touring||!live||!visible||document.hidden||reduced)return
   const delay=last===null?34:now-last
   if(delay>=(action||hearts.length||focus.near?20:44)){paint(Math.min(.055,.001*delay));last=now}
   wake()
 }
 function wake(){
   if(!touring&&live&&visible&&!document.hidden&&!frame&&!reduced)frame=requestAnimationFrame(tick)
 }
 function sync(){
   if(frame)cancelAnimationFrame(frame)
   frame=0;last=null;wake()
 }
 function resize(){
   // Keep tiny sprites visible when the 800-unit stage shrinks to a phone.
   accent=clamp(400/stage.clientWidth,1,2)
   if(!live||touring)return
   engine.resize()
   paint()
 }
 function offer(who){
   if(!live||reduced)return
   if(action){waiting=who;return}
   action={who,age:0}
   wake()
 }
 stage.addEventListener('feed',e=>offer(e.detail))
 scene.onpointermove=e=>{
   if(reduced||e.pointerType!=='mouse')return
   const bounds=stage.getBoundingClientRect()
   focus.x=1170+800*(e.clientX-bounds.left)/bounds.width;focus.y=155+540*(e.clientY-bounds.top)/bounds.height;focus.near=focus.x>930
 }
 scene.onpointerleave=()=>focus.near=false
 motion.addEventListener('change',e=>{
   reduced=e.matches
   hearts.length=0;waiting=null;action=null;focus.near=false
   sync();paint()
 })
 document.addEventListener('visibilitychange',sync)
 addEventListener('pagehide',()=>{visible=false;sync()})
 addEventListener('pageshow',()=>{visible=true;sync()})
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(scene)
 new ResizeObserver(resize).observe(canvas)
 function activate(v){
   live=v;scene.classList.toggle('unavailable',!v);stage.classList.toggle('live',v);sync()
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();activate(false);ctx.clearRect(0,0,800,540)})
 canvas.addEventListener('webglcontextrestored',()=>{activate(true);resize()})
 resize();activate(true)
})()
