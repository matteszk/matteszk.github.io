// Carpathian evening · local portfolio study
;(()=>{
 const $=s=>document.querySelector(s), canvas=$('#herd'), stage=$('#stage'), scene=$('#scene')
 const label=$('#status'),controls=$('.controls'),feed=$('.feed')
 const art=$('.air'),layer=$('.grass'),apple=feed.querySelector('img')
 const T=window.THREE
 if(!T||!window.createValleyBuck)return
 let renderer
 try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})}
 catch{return}
 const {sin,cos,exp,PI,pow}=Math,clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x))
 const smooth=u=>(u=clamp(u),u*u*(3-2*u)),mix=(l,r,u)=>l+(r-l)*u
 const graph=new T.Scene(),cam=new T.OrthographicCamera(-4,4,2.7,-2.7,.1,32)
 cam.position.set(0,.56,9);cam.lookAt(0,0,0);cam.updateMatrixWorld()
 const hemi=new T.HemisphereLight(0xf2d4ff,0xa791c2,.76),lamp=new T.DirectionalLight(0xffd6ad,.96),rim=new T.DirectionalLight(0xf2e3cf,1.56)
 lamp.position.set(-5,3.8,1.1);rim.position.set(.4,3.2,-5.2)
 graph.add(lamp,hemi,rim)
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let time=1.73,last=null,frame=0,visible=true,live=true
 let restingBite=null,action=null,next=0,apples=0,sparkTimer=0,waiting=null
 const focus={x:0,y:0,near:false}
 const hearts=[]
 // Rig coordinates in pair.js are expressed relative to the head pivot.
 // Track the snout and the midpoint between the first two horn rings separately.
 function anchor(point,x,y,pitch,yaw,forward,down){
   const reach=(forward*cos(pitch)-down*sin(pitch))*.022*.715
   point.set(reach*sin(yaw),(118-y-forward*sin(pitch)-down*cos(pitch))*.022*.81,
     (x-98)*.022*.715+reach*cos(yaw))
 }
 function project(point,mesh){
   point.applyMatrix4(mesh.matrixWorld).project(cam)
   point.x=400*(1+point.x)
   point.y=270*(1-point.y)
 }
 const gum=(t,a,b)=>smooth((t-a)/(b-a))
 function animal(small){
   const group=new T.Group(),mesh=new T.Group()
   group.add(mesh);graph.add(group)
   const base=small?[-.79,-2.10,.61]:[1.17,-1.77,0],scale=small?.626:1.125
   const state={small,group,mesh,base,scale,pitch:0,yaw:0,reach:0,mouth:new T.Vector3(),horns:new T.Vector3()}
   mesh.position.y=-1.07
   state.run=window.createValleyBuck(mesh,(_,t,x,y,angle)=>{
     const bow=state.reach,a=angle+state.pitch
     x+=(small?11:8)*bow;y+=(small?12:7)*bow
     anchor(state.mouth,x,y,a,state.yaw,small?38.5:41,17)
     anchor(state.horns,x,y,a,state.yaw,small?-6:-3,small?-10:-6)
     return {x,y,pitch:a,amount:.18*bow}
   },small)
   // A fine amber edge along upward-facing planes ties the meshes to the meadow.
   mesh.children[0].material.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 valleyNormal;\n'+shader.vertexShader.replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\nvalleyNormal=transformedNormal;')
      shader.fragmentShader='varying vec3 valleyNormal;\n'+shader.fragmentShader.replace('#include <envmap_fragment>',
       'vec3 bankNormal=normalize(valleyNormal);\n'+
       'float edge=pow(1.-abs(bankNormal.z),4.)*smoothstep(.25,.98,bankNormal.y-.26*bankNormal.x);\n'+
       'outgoingLight=outgoingLight*vec3(.965,.859,.951)+vec3(.34,.213,.167)*edge;')
   }
   return state
 }
 const herd=[animal(true),animal(false)]
 function pose(o,i,dt){
   const {small,group,mesh,base,scale,run}=o
   const period=small?time*1.12+1.44:time*.88, own=action?.who===i
   const u=own?action.age:-1,catching=own?gum(u,.07,.45)*(1-gum(u,.54,.93)):0
   const chewing=own&&u>.435?sin((u-.435)*(small?28:21))*(1-gum(u,.72,1.24)):0
   const flight=small&&own?clamp((u-.175)/.485):0,high=4*flight*(1-flight)
   const gather=small&&own?Math.max(0,1-Math.abs(u-.136)/.104)+Math.max(0,1-Math.abs(u-.699)/.08):0
   const aim=focus.near&&!motion.matches,preview=aim?clamp((focus.y-(small?521:403))*.00092,-.159,.31):.04*sin(period*.87)
   const glance=aim?clamp((focus.x-(small?1420:1510))*.00054,-.12,.42):.06+.075*cos(period*.77)
   const turn=(1-exp(-dt*7.8))
   o.yaw=mix(o.yaw,own?.031:glance,turn)
   o.pitch=mix(o.pitch,own?(small?-.15:.22)*catching+.1*chewing:preview+(small?.078*cos(1.36*period):0),turn)
   o.reach=catching
   const sy=scale*(small?.954:1.032)*(1-.063*gather)
   group.scale.set(scale*1.05,sy,scale*(small?1.21:1.135))
   group.position.set(base[0]-(small?.17:.032)*high,base[1]+1.07*sy+.345*high,base[2])
   group.rotation.order='YXZ';group.rotation.y=small?-1.15:-1.20
   group.rotation.x=-.098*high
   run({speed:0,stance:small?7.2:7,tuck:high*.93,walk:high*.35,step:flight*1.84+.14,yaw:o.yaw,
     blink:(period%4.95>4.81||own&&u>.455&&u<.59)},period,0)
   mesh.updateWorldMatrix(true,false)
   project(o.mouth,mesh)
   project(o.horns,mesh)
   if(own&&u>=.66&&!action.heart){
     // Release once, after the kid lands. A head turn or another bite
     // shouldn't pull a heart that is already in the air.
     action.heart=true
     hearts.push({x:o.horns.x,y:o.horns.y,born:time,small})
   }
 }
 // All landscape accents use coordinates on the 2041 × 770 background.
 art.width=1361;art.height=513
 const c=art.getContext('2d');c.setTransform(art.width/2041,0,0,art.height/770,0,0)
 layer.width=800;layer.height=540
 const ctx=layer.getContext('2d');ctx.imageSmoothingEnabled=true
 let seed=3844
 function random(){return (seed=seed*16807%2147483647)/2147483647}
 const stars=Array.from({length:35},()=>[720+random()*1310,12+random()*205,random()*7])
   .filter(([x,y])=>x<1665 && y<196 && Math.hypot(x-1510,y-190)>96)
 const lights=[[150,488],[273,639],[517,590],[691,675],[1220,539],[1361,588],[1882,504],[1914,573],[1568,652],[1270,653],[372,450],[815,513],[1165,480],[1950,360],[1816,637],[640,594]]
 function glow(x,y,r,amount){
   c.globalAlpha=amount
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,'#ffed93');g.addColorStop(.19,'#ffbe41ab');g.addColorStop(.57,'#ff992932');g.addColorStop(1,'#ff783000')
   c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.fillStyle='#fff6b3';c.fillRect(x-2,y-2,4,4)
 }
 function air(){
   c.clearRect(0,0,2041,770)
   if(light>=1)return
   c.globalCompositeOperation='lighter'
   for(const [x,y,k] of stars){
     const a=pow(Math.max(0,sin(time*1.22+k)),5)
     if(a<.05)continue
     c.globalAlpha=a*.33*(1-light);c.fillStyle='#faddcf'
     c.fillRect(x,y,3,3);if(k>5){c.fillRect(x-4,y+1,11,1);c.fillRect(x+1,y-4,1,11)}
   }
   for(const [i,[x,y]] of lights.slice(0,7).entries()){
     const t=time*(.54+(i%3)*.12)+i*4.543
     glow(x+31*sin(t)+9*sin(t*1.8),y+19*cos(t*.88)+6*sin(t*2.3),i%2?10:13,(1-light)*(.015+.49*pow(.5+.5*cos(t*2.56),2)))
   }
   c.globalAlpha=1;c.globalCompositeOperation='source-over'
 }
 const heart=['0110110','1111111','1111111','0111110','0011100','0001000']
 const bits=['#b7df43','#79ac24','#fff3b5','#5e9023','#dbf37a']
 function love(x,y,opacity,scale=1){
   ctx.save()
   ctx.globalAlpha=opacity
   ctx.translate(x,y)
   ctx.scale(scale,scale)
   for(let i=0;i<6;i++)for(let j=0;j<7;j++)if(heart[i][j]==='1'){
     ctx.fillStyle=i===0?'#ffad66':i===1&&j===1?'#ffe7a8':i<4?'#fb5134':'#cd260f'
     ctx.fillRect((j-3.5)*4,(i-6)*4,4.2,4.2)
   }
   ctx.restore()
 }
 function overlay(){
   ctx.clearRect(0,0,800,540)
   if(motion.matches){
     if(restingBite!==null){
       const p=herd[restingBite].horns
       love(p.x,p.y-(restingBite?60:34),1)
     }
     return
   }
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
     const size=(o.small?36:43)*smooth(k*7)*(1-smooth((u-.43)/.104))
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
 // Use the same transition for the field, the goats and the night sky.
 let light=0
 const skyTint=new T.Color(0xfff0cb),grassTint=new T.Color(0xa29a65),sunTint=new T.Color(0xffedc4)
 function relight(value){
   hemi.color.set(0xf2d4ff).lerp(skyTint,value)
   hemi.groundColor.set(0xa791c2).lerp(grassTint,value)
   hemi.intensity=.76+.24*value
   lamp.color.set(0xffd6ad).lerp(sunTint,value)
   lamp.intensity=.96+.42*value
   rim.intensity=1.56+.62*value
   light=value
 }
 scene.addEventListener('lightchange',()=>{paint();wake()})
 function paint(dt=0){
   if(!live)return
   const target=scene.classList.contains('sunny')?1:0
   if(light!==target)relight(motion.matches?target:light+clamp(target-light,-dt/1.2,dt/1.2))
   if(!motion.matches){
     time+=dt
     if(action){
       action.age+=dt
       if(action.age>1.49){action=null;if(waiting!==null){const who=waiting;waiting=null;offer(who)}}
     }
   }
   herd.forEach((o,i)=>pose(o,i,dt))
   renderer.render(graph,cam);air();overlay()
 }
 function tick(now){
   frame=0
   if(!live||!visible||document.hidden||motion.matches)return
   const delay=last===null?34:now-last
   if(delay>=(action||hearts.length||focus.near?15:32)){paint(Math.min(.055,.001*delay));last=now}
   wake()
 }
 function wake(){
   if(live&&visible&&!document.hidden&&!frame&&!motion.matches)frame=requestAnimationFrame(tick)
 }
 function sync(){
   if(frame)cancelAnimationFrame(frame)
   frame=0;last=null;wake()
 }
 function resize(){
   const width=Math.min(1440,Math.ceil(stage.clientWidth*Math.min(2,devicePixelRatio)))
   if(!live||!width)return
   renderer.setSize(width,Math.round(width*.675),false)
   paint()
 }
 function offer(who){
   if(!live)return
   if(action&&!motion.matches){waiting=who;return}
   if(!motion.matches)action={who,age:0}
   else restingBite=who
   next=1-who
   label.textContent=(who?'The adult goat':'The kid')+' got an apple. '+(++apples)+(apples===1?' apple.':' apples.')
   if(motion.matches){
     clearTimeout(sparkTimer);overlay()
     sparkTimer=setTimeout(()=>{restingBite=null;overlay()},870)
   }else wake()
 }
 feed.onclick=()=>offer(next)
 $('.stage .kid').onclick=()=>offer(0);$('.stage .buck').onclick=()=>offer(1)
 scene.onpointermove=e=>{
   if(motion.matches||e.pointerType!=='mouse')return
   const bounds=stage.getBoundingClientRect()
   focus.x=1170+800*(e.clientX-bounds.left)/bounds.width;focus.y=155+540*(e.clientY-bounds.top)/bounds.height;focus.near=focus.x>930
 }
 scene.onpointerleave=()=>focus.near=false
 motion.addEventListener('change',()=>{
   clearTimeout(sparkTimer)
   hearts.length=0;restingBite=null;waiting=null;action=null;focus.near=false
   sync();paint()
 })
 document.addEventListener('visibilitychange',sync)
 addEventListener('pagehide',()=>{visible=false;sync()})
 addEventListener('pageshow',()=>{visible=true;sync()})
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(scene)
 new ResizeObserver(resize).observe(stage)
 function activate(v){
   live=v;controls.hidden=!v;stage.classList.toggle('live',v);sync()
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();activate(false);ctx.clearRect(0,0,800,540)})
 canvas.addEventListener('webglcontextrestored',()=>{activate(true);resize()})
 resize();activate(true)
})()
