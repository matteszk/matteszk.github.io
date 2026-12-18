// The adult in the title and the work page uses the same mesh, UVs and joints.
// The scene supplies the rest pose (drinking at the river or grazing in the clearing).
window.createValleyBuck = function createValleyBuck(goat, drinkingPose, young=false) {
const T=THREE,{sin,cos,PI,exp}=Math
const mixV = (a,b,t) => a+(b-a)*t
function throat(tube,coat,young,s,px,py,a){
 const f=young?1:0
 tube([[107,s+10,0,2],[119,s+5-5*f,0,31-8*f,25-7*f],
 [mixV(128+f,137,a),mixV(s-12-5*f,s-3,a),0,29-8*f,22-6*f],
 [mixV(145-6*f,px-19,a),mixV(py+22-f,py-13,a),0,20-2*f,17-2*f],
 [px-3*a,py+8-9*a,0,14,13],[px+4,py+3,0,0]],coat)
}

let action, pivot=0
const tau=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t;let headPart=false;
const time=[0,.155,.23,.31,.38,.455,.535,.625,.71,.79,.875,.942,1];
function sample(t,keys){
 let i=time.findIndex(x=>x>t)-1;if(i<0)i=0;
 const f=(t-time[i])/(time[i+1]-time[i]);
 const n=keys.length;
 return keys[i].map((v,j)=>{
 let a=keys[(i+n-1)%n][j],b=keys[(i+1)%n][j],d=keys[(i+2)%n][j];
 return v+.5*f*((b-a)+f*((2*a-5*v+4*b-d)+f*(3*(v-b)+d-a)))})
}
const axis=[[52,55,169,21,.18],[56,58,167,22,.10],[60,60,166,24,.05],[59,60,166,24,.03],[56,58,166,23,0],[54,56,166,22,.04],[49,56,167,25,.1],[45,57,166,27,.16],[46,58,165,25,.21],[48,57,165,23,.22],[50,54,167,20,.21],[51,53,168,19,.20]]
// Intermediate joint and hoof coordinates. During stance horizontal hoof
// speed exactly cancels travel. In swing the carpus and hock fold separately.
const legs=[
 [[62,91,81,118],[42,87,42,118],[33,87,23,118],[24,86,5,116],[21,85,-1,111],[25,83,4,104],[33,82,15,95],[43,80,32,96],[52,82,53,101],[53,84,69,107],[58,86,83,112],[63,89,88,115]],
 [[73,90,97,109],[72,90,91,118],[61,91,72,118],[45,89,52,118],[32,88,34,118],[27,85,18,116],[22,81,10,108],[27,78,17,99],[36,79,32,97],[45,83,52,101],[53,87,71,108],[64,90,89,110]],
 [[144,88,153,112],[144,89,161,118],[133,92,142,118],[125,93,122,118],[116,92,104,118],[108,91,85,117],[112,93,80,102],[126,92,94,99],[139,86,113,105],[146,82,132,110],[149,83,148,108],[147,85,151,109]],
 [[119,99,91,109],[146,88,128,105],[153,85,149,107],[154,82,165,106],[154,84,177,111],[151,86,171,118],[142,90,151,118],[132,91,128,118],[120,91,107,118],[110,90,87,118],[106,93,75,114],[109,97,79,110]]]
function leg(i,t,h,s){
 const front=i>=2,near=i%2===1
 let [a,b,x,y]=sample(t,legs[i]);
 const [start,end,base]=[[0,.28,81],[.155,.437,91],[.155,.44,161],[.455,.816,171]][i]
 if(t>=start&&t<=end){y=118;x=base-(t-start)*252}
 if(rest){x=(front?127:54)+(action.stance == null ? (near?-6:7) : (near?1:-1)*action.stance);y=118;a=x+(front?-3+5*bow:-6);b=91+2*bow}
 if(rest){const slope=(x-94)*.118*(1-(action.tuck||0)); y+=slope;b+=slope*.69}
 if(action.walk || action.tuck){
  const ph=(action.step||0)+PI*((front?1:0)+(near?1:0))
  const stride=action.walk||0, lift=Math.max(0,cos(ph))*stride
  const bend=action.tuck||0
  x+=sin(ph)*14*stride+(front?-9:11)*bend
  y-=8.3*lift+12*bend
  a+=sin(ph)*6*stride+(front?1:-1)*(6*lift+9*bend)
  b-=lift*3+bend*4
 }
 let u=front?128:61,v=front?s:h;
 let j=front?u-10+(a-120)*.32:u+14+(a-57)*.38,k=v+(front?18:17);
 let fx=x-3,fy=y-6
 // Solve the stifle against the hock and keep the pastern within reach.
 const ds=Math.hypot(fx-a,fy-b),ratio=Math.min(1,(front?25:24)/ds);
 a=fx+(a-fx)*ratio;b=fy+(b-fy)*ratio;
 if(!front){
  const D=Math.hypot(a-u,b-v),bend=Math.sqrt(Math.max(0,26.5**2-D*D*.25))
  j=(u+a)*.5+(b-v)/D*bend;k=(v+b)*.5-(a-u)/D*bend
 }else{
  const D=Math.hypot(a-u,b-v),bend=Math.sqrt(Math.max(0,20**2-D*D*.25))
  j=mix(j,(u+a)*.5-(b-v)/D*bend,.53);k=mix(k,(v+b)*.5+(a-u)/D*bend,.53)
 }
 if(rest&&!front){j=mix(j,59+(x-54)*.52,.94-.28*(action.tuck||0));k=mix(k,v+16,.67);a+=.32} const z=near?10:-10,mat=near?coat:dark
 tube([[u-2,v-12,z,0],[u,v-4,z,front?8:11,7],[(u+j)*.5,(v+k)*.5,z,front?8:10,7],[j,k,z,front?8:9,7],[a,b,z,6],[fx,fy,z,5],[x,y-2,z,3]],mat,7)
 tube([[fx-1,fy-1,z,1],[fx+1,fy-1,z,6.3],[x,y-3,z,6.6],[x+3,y-1,z,2]],hoof,6)
}
const coat=[12,11,17,59,54,65],dark=[8,7,12,34,31,40],hoof=[15,13,17,52,41,34],horn=[41,30,25,187,155,101],beard=[9,7,12,34,30,37];
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),sub=(a,b)=>a.map((v,i)=>v-b[i])
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d]
const unit=a=>a.map(x=>x/(Math.hypot(...a)||1))
const eyes=[]
function eye(side,px,py,ang,young){
 const slot=side===1?1:0
 if(!eyes[slot]){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=32
 const c=canvas.getContext('2d')
 c.scale(2,2)
 c.fillStyle='#151017';c.beginPath();c.moveTo(.4,5);c.quadraticCurveTo(6,young?0:2.6,15,3.7);c.lineTo(14,9);c.quadraticCurveTo(7,17,2,10);c.closePath();c.fill()
 c.fillStyle='#090812';c.beginPath();c.ellipse(8,8,6.3,5,0,0,Math.PI*2);c.fill()
 const g=c.createLinearGradient(0,4,0,12);g.addColorStop(0,'#391e12');g.addColorStop(.5,'#bb803d');g.addColorStop(1,'#d5a45e')
 c.fillStyle=g;c.beginPath();c.ellipse(8,8.2,4.8,3.8,0,0,Math.PI*2);c.fill()
 c.fillStyle='#090710';c.beginPath();c.roundRect(5.35,7.12,5.3,1.97,.72);c.fill()
 c.fillStyle='#09070a';c.beginPath();c.moveTo(.5,5);c.quadraticCurveTo(7,young?0:3,15,3);c.lineTo(14,5.6);c.quadraticCurveTo(7,young?3:5.6,2,6);c.fill()
 c.fillStyle='#cfc4af';c.beginPath();c.ellipse(10.1,6.1,.75,1,-.48,0,Math.PI*2);c.fill()
 const tex=new THREE.CanvasTexture(canvas);tex.minFilter=THREE.LinearFilter
 const o=eyes[slot]=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:THREE.DoubleSide}))
 goat.add(o)}
 const o=eyes[slot],u=young?13:13,v=young?6:5
 o.position.set(-side*(young?15.52:11.86)*scale,(118-py-v*Math.cos(ang)-u*Math.sin(ang))*scale*.81,(px-98+u*Math.cos(ang)-v*Math.sin(ang))*scale*.715)
 o.rotation.set(ang,-Math.PI/2+side*.535,0)
 if(action.yaw){
  const x=o.position.x,z=o.position.z-pivot
  o.position.x=x*cos(action.yaw)+z*sin(action.yaw)
  o.position.z=pivot+z*cos(action.yaw)-x*sin(action.yaw)
  o.rotateOnWorldAxis(new T.Vector3(0,1,0),action.yaw)
 }
 o.visible=!action.blink
 o.scale.set(young?.255:.18,young?.248:.19,1);if(rest&&young)o.scale.y*=1-.9*Math.exp(-(((clock-7.68)*15)**2))
}
function youngShape(t){
 const before=sample((t+.93)%1,axis),after=sample((t+.07)%1,axis)
 let [h,s,ax,ay,theta]=rest?[55+.65*sin(clock*3.6),55+.72*sin(clock*3.6),166,21+1.2*sin(clock*3.3),.1+.074*cos(clock*2.8)]:sample(t,axis).map((v,i)=>v*.5+.25*(before[i]+after[i])),m=(h+s)/2,wave=Math.sin(t*tau)
 let px=144+(ax-166)*.75,py=ay-20+wave*3,ang=theta*.7-.13
 bow=0
 if(rest){
  const pose=drinkingPose(true,clock,px,py,ang)
  bow=pose.amount;px=pose.x;py=pose.y;ang=pose.pitch
  s+=bow*5.3;h+=bow*1.3;m=(s+h)*.5
 }
 tube([[39,h+3,0,0],[44,h+1,0,15,12],[55,h,0,22,17],[70,h,0,24,19],[92,m+3,0,29,23],[111,m+2,0,29,22],[126,s,0,25,19],[138,s-4,0,18,14],[146,s-6,0,0]])
 tube([[57,h-5,0,1],[47,h-13,0,8],[38,h-20+wave*4,0,7],[37,h-30+wave*4,0,1]],coat,6)
 if(rest)throat(tube,coat,true,s,px,py,bow);else tube([[107,s+10,0,2],[119,s,0,23,18],[129,s-17,0,21,16],[139,py+21,0,18,15],[px,py+8,0,14,13],[px+4,py+3,0,0]])
 pivot=(px-98)*scale*.715;headPart=true;const profile=(pp,m,n)=>tube(pp.map(([x,y,z,...q])=>[px+x*Math.cos(ang)-y*Math.sin(ang),py+y*Math.cos(ang)+x*Math.sin(ang),z,...q]),m,n)
 profile([[-24,4,0,0],[-18,4,0,17,15],[-6,5,0,22,19],[5,6,0,21,18],[20,11,0,16,12],[30,15,0,11,10],[36,17,0,9,8],[38,17,0,7,7],[40,17,0,0]],'kidFace',8)
 for(const side of [-1,1]){
 const z=side*11
 profile([[-6,-10,z,6],[-9,-19,z*1.1,5],[-14,-26,z*1.22,3],[-18,-29,z*1.31,.6]],horn,7)
 profile([[-11,3,z,3],[-19,1,z*2,9],[-30,-2+wave*6,z*2.7,7],[-41,-6+wave*8+(rest?10*sin(clock*19)*exp(-(((clock-7.84)*4.5)**2)):0),z*3,1]],coat,6)
 eye(side,px,py,ang,true)

 }
 headPart=false;for(let i=0;i<4;i++)leg(i,t,h,s)
}

function goatShape(t){
 let [h,s,ax,ay,theta]=rest?[54+.78*sin(clock*2.8),55+.8*sin(clock*2.8),166,22+1.25*sin(clock*2.3),.12+.06*cos(clock*2.1)]:sample(t,axis),m=(h+s)/2,wave=Math.sin(t*tau)
 let px=160+(ax-166)*.75,py=ay-10+wave,ang=theta*.7-.13
 bow=0
 if(rest){
  const pose=drinkingPose(false,clock,px,py,ang)
  bow=pose.amount;px=pose.x;py=pose.y;ang=pose.pitch
  s+=bow*5.3;h+=bow*1.3;m=(s+h)*.5
 }
 tube([[39,h+3,0,0],[44,h+1,0,15,12],[55,h,0,22,17],[70,h,0,24,19],[92,m+5,0,24,19],[111,m+2,0,26,22],[126,s,0,29,23],[138,s-4,0,18,14],[146,s-6,0,0]])
 tube([[57,h-5,0,1],[47,h-13,0,8],[38,h-20+wave*4,0,7],[37,h-30+wave*4,0,1]],coat,6)
 if(rest)throat(tube,coat,false,s,px,py,bow);else tube([[107,s+10,0,2],[119,s+5,0,31,25],[128,s-12,0,29,22],[145,py+22,0,20,17],[px,py+8,0,14,13],[px+4,py+3,0,0]])
 for(let side of [-1,1]){
 const q=side*13
 tube([[138,s-21,q,1],[135,s-13,q,10,7],[134,s+1,q,11,7],[128,s+15+wave*2,q,7,5],[121,s+27+wave*2,q,1.3]],coat,5)
 tube([[58,h-9,q,1],[57,h,q,10,7],[54,h+11,q,8,6],[47,h+19+wave*2,q,3]],coat,5)
 }
 pivot=(px-98)*scale*.715;headPart=true
 const profile=(pp,m,n)=>tube(pp.map(([x,y,z,...q])=>[px+x*Math.cos(ang)-y*Math.sin(ang),py+y*Math.cos(ang)+x*Math.sin(ang),z,...q]),m,n)
 profile([[-19,5,0,0],[-14,5,0,12,11],[-4,6,0,17,15],[5,7,0,17,14],[21,11,0,13,9],[32,15,0,10,8],[39,17,0,8,7],[41,17,0,6,6],[43,17,0,0]],'buckFace',8)
 profile([[15,8,0,5],[16,16,0,7.2,5.8],[16,23,0,6.6,5],[13+wave+7*bow,31,0,4.8],[9+wave*2+15*bow,39-3*bow,0,0]],beard,5)
 for(const side of [-1,1]){
 const z=side*8
 profile([[-3,-6,z,5.6],[-6,-16,z*1.23,5.1],[-13,-23,z*1.47,4.6],[-23,-24,z*1.72,3.5],[-35,-20,z*1.98,2.6],[-44,-18,z*2.22,1.65],[-51,-20,z*2.45,.2]],horn,7)
 profile([[-7,3,z,2],[-16,6,z*2,7],[-29,10+wave*3,z*2.6,5],[-36,11+wave*4,z*3,0]],coat,5)
 eye(side,px,py,ang,false)
 }
 headPart=false
 for(let i=0;i<4;i++)leg(i,t,h,s)
}
// Capra ring mesh. Keep the original rig's longitudinal, vertical and lateral axes.
const scale=.022, ringPositions=[],ringColors=[],faces=[]
let vertices=0,initialized=false,geometry=new THREE.BufferGeometry(),pos
const furUV=[],canvasF=document.createElement('canvas');canvasF.width=canvasF.height=128
 const fur=canvasF.getContext('2d')
 let seedF=197,rf=()=>((seedF=seedF*16807%2147483647)/2147483647)
 fur.fillStyle='#aaa6aa';fur.fillRect(0,0,128,128)
 for(let i=0;i<1900;i++){
 const x=rf()*135,y=rf()*140-16,d=3+rf()*10
 fur.strokeStyle=rf()<.44?'rgba(255,248,232,.26)':'rgba(40,40,47,.245)'
 fur.lineWidth=.52+rf()*.7;fur.beginPath();fur.moveTo(x,y);fur.quadraticCurveTo(x-d*.15,y+d*.55,x-d*.56,y+d);fur.stroke()
 }
 fur.fillStyle='#ffffff';fur.fillRect(0,0,6,6)
 for(let i=0;i<64;i++){
 const k=195+Math.floor(24*Math.sin(i*1.7)+rf()*34)
 fur.fillStyle='rgb('+k+','+k+','+k+')';fur.fillRect(110,i*2,18,2)
 }
 const furMap=new THREE.CanvasTexture(canvasF);furMap.minFilter=THREE.LinearFilter
 const skin=new THREE.MeshLambertMaterial({map:furMap,vertexColors:true,side:THREE.DoubleSide})
const buck=new THREE.Mesh(geometry,skin)
buck.frustumCulled=false

goat.add(buck)
function tube(points,mat=coat,n=8){
 n=typeof mat==="string"?8:mat===beard?6:mat===horn||mat===hoof?4:n<=7?4:6;const snout=typeof mat==='string'
if(snout&&!skin.userData.done){
 const cv=document.createElement('canvas');cv.width=cv.height=64
 const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,64,64)
 const g=c.createLinearGradient(0,5,0,60);g.addColorStop(0,'#dfdfdf');g.addColorStop(.45,'#fafafa');g.addColorStop(.7,'#cecccd');g.addColorStop(1,'#848184')
 c.fillStyle=g;c.fillRect(4,4,56,56)
 for(const d of [-1,1]){
 c.save();c.translate(32,30);c.scale(d,1);c.fillStyle='#171419';c.beginPath();c.moveTo(4,5);c.bezierCurveTo(12,2,14,-10,20,-10);c.bezierCurveTo(23,-5,18,4,4,5);c.fill()
 c.strokeStyle='#5a5354';c.lineWidth=1.8;c.beginPath();c.moveTo(0,4);c.lineTo(0,14);c.lineTo(16,10);c.stroke();c.restore()}
 skin.userData.done=true
 if(skin.map){skin.map.image.getContext('2d').drawImage(cv,0,0,40,40);skin.map.needsUpdate=true}
 else{skin.map=new THREE.CanvasTexture(cv);skin.map.minFilter=THREE.LinearFilter;skin.needsUpdate=true}
}
const start=vertices
 for(let i=0;i<points.length;i++){
 const [x,y,z,r,s=r]=points[i]
 const t=unit(sub(points[Math.min(i+1,points.length-1)].slice(0,3),points[Math.max(i-1,0)]))
 const v=unit(cross([0,0,1],t)),w=cross(t,v)
 for(let j=0;j<n;j++){
 const a=tau*j/n,b=Math.cos(a)*r,d=Math.sin(a)*s
 let X=x+b*v[0]+d*w[0],Y=y+b*v[1]+d*w[1],Z=z+b*v[2]+d*w[2]
 let xx=-Z*scale,yy=(118-Y)*scale*.81,zz=(X-98)*scale*.715
 if(headPart && action.yaw) {
  const x=xx,z=zz-pivot
  xx=x*cos(action.yaw)+z*sin(action.yaw)
  zz=pivot+z*cos(action.yaw)-x*sin(action.yaw)
 }
 if(initialized)pos.setXYZ(vertices,xx,yy,zz)
 else{
 ringPositions.push(xx,yy,zz)
 const aged=mat===coat||mat===beard||mat===dark
 furUV.push(...(typeof mat==="string"?(i>=0?[(32+(i===8?0:i===7?24:28)*Math.sin(a))*40/8192,1-(32+(i===8?0:i===7?24:28)*Math.cos(a))*40/8192]:[.009,.991]):mat===horn?[.93,.08+.125*i]:aged?[.06+(X-5)*.00385,.94-(Y+28)*.006]:[.02,.98]))
 const face=points[0][0]>164&&mat===dark
 const faded=mat===coat&&points[0][0]>134&&X>172
 const grizzled=mat===coat&&points[0][0]===138
 const tint=mat==="kidFace"?(i<4?[.252,.215,.264]:i===4?[.285,.255,.295]:[.36,.32,.36]):mat==="buckFace"?(i<4?[.21,.20,.239]:i===4?[.27,.25,.29]:[.4,.38,.40]):grizzled?[.293,.285,.319]:face?(i>1?[.16,.15,.16]:[.32,.31,.33]):faded?[.47,.463,.46]:mat===beard?[.21,.20,.23]:mat===coat?[.272,.263,.295]:mat===dark?[.105,.087,.14]:mat===hoof?[.16,.125,.102]:mat===horn?[1,.973,.825]:mat===beard?[.094,.088,.113]:mat[0]===2?[1.6,1.5,1.3]:[.79,.47,.16]
 const k=mat===horn?[.48,.83,.94,.85,.68,.54,.42][i]:(mat===coat?1.07:1)+.07*Math.sin(2.4*i+j*.5)
 ringColors.push(...tint.map(q=>q*k))
 if(i){const u=vertices,l=start+i*n+(j+1)%n;if(points[i-1][3])faces.push(u-n,u,l-n);if(r)faces.push(l-n,u,l)}
 }
 vertices++
 }
 }
}
let rest=false,clock=0,bow=0
function animateBuck(sh,t,dist){
 action=sh;vertices=0;clock=t;rest=sh.speed===0
 const shape=young?youngShape:goatShape; shape(rest?((t*.31%1+1)%1):dist/(scale*252)%1)
 if(!initialized){
 pos=new THREE.Float32BufferAttribute(ringPositions,3).setUsage(THREE.DynamicDrawUsage)
 geometry.setAttribute('position',pos);geometry.setAttribute('color',new THREE.Float32BufferAttribute(ringColors,3));geometry.setAttribute("uv",new THREE.Float32BufferAttribute(furUV,2));
 geometry.setIndex(faces)
 initialized=true
 }
 pos.needsUpdate=true;geometry.computeVertexNormals()
}
return animateBuck
}
