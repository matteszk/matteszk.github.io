/* Bran Valley — Matthew Szklarz */
;(() => {
if (!window.THREE) return
try {
let kidRig,pathArc
const T=THREE,S=new T.Scene(),C=new T.PerspectiveCamera(53,16/9,.12,390),R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:false})
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.domElement.style.display='none'
let seed=874,curr=S,rand=()=>((seed=seed*16807%2147483647)/2147483647)
const {sin,cos,abs,exp,PI}=Math
function tex(w,h,fn){
 let c=document.createElement('canvas');c.width=w;c.height=h;let p=c.getContext('2d');fn(p,w,h)
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t}
function paint(kind){
 return tex(64,64,(p,w,h)=>{
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 let X=x+16,Y=y+8,n=204+rand()*38+7*sin(x*.59+y*.31)+8*cos(x*.38-y*.20)
 if(kind==='grass'||kind==='road')n=162+rand()*78+17*cos(x*.29+sin(y*.4))+18*sin(y*.49+x*.29)+10*sin(y*.78)
 if(kind==='stone'||kind==='tiles'){
 let a=kind==='tiles',k=a?8:16,b=a?8:8,u=(X+Math.floor(Y/b)*k/2)%k,v=Y%b
 n=165+rand()*43+23*sin((X-u)*.43+Y-v)+28*cos(u/k*5)+(u===0||v===7?-75:v===6?40:0)
 if(!a)n+=16*sin(x*.7+y*.33)}
 if(kind==='wood')n=157+rand()*32+sin(y*2+sin(x*.3))*23+(y%8===0?-88:y%8===1?38:0)
 if(kind==='straw')n=160+rand()*51+cos(x*3+y*.19)*42
 p.fillStyle='rgb('+n+','+n+','+n+')';p.fillRect(x,y,1,1)}
 })
}
const maps={},mats={}
function mat(col,kind='plain',r=1,s=1){
 const k=[col,kind,r,s].join()
 if(!mats[k]){let map=maps[kind]||(maps[kind]=paint(kind));map=map.clone();map.repeat.set(r,s);map.needsUpdate=true
 mats[k]=new T.MeshLambertMaterial({map,color:col,side:T.DoubleSide})}
 return mats[k]}
function put(g,m,x,y,z,cast=true){
 let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;curr.add(o);return o}
function group(x,y,z,a,fn){let old=curr;curr=new T.Group();old.add(curr);curr.position.set(x,y,z);curr.rotation.y=a;fn();curr=old}
const box=(x,y,z,w,h,d,m)=>put(new T.BoxGeometry(w,h,d),m,x,y+h/2,z)
const cone=(x,y,z,r,b,h,m,n=8)=>put(new T.CylinderGeometry(b,r,h,n),m,x,y+h/2,z)
function beam(a,b,r,m){const A=new T.Vector3(...a),B=new T.Vector3(...b),D=B.clone().sub(A),Q=A.lerp(B,.5)
 let o=put(new T.BoxGeometry(r,D.length(),r),m,Q.x,Q.y,Q.z);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),D.normalize())}
const fog=0xb193a5
S.fog=new T.Fog(fog,54,228)
S.add(new T.HemisphereLight(0xd5d2ff,0xa07e96, .84))
let sun=new T.DirectionalLight(0xffdab1,.93);sun.position.set(-93,126,81);S.add(sun);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-135,right:135,bottom:-122,top:122,near:.1,far:360});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.setScalar(matchMedia("(max-width: 800px)").matches ? 1024 : 2048);sun.shadow.bias=-.00038;sun.shadow.normalBias=.055
let skyTex=tex(1024,256,(p,w,h)=>{
 const g=p.createLinearGradient(0,23,0,146)
 ;['#282345','#443771','#7963a0','#c6879b','#ffd1a1'].forEach((c,i)=>g.addColorStop(i/4,c));p.fillStyle=g;p.fillRect(0,0,w,h)
 for(let i=0;i<80;i++){let x=rand()*w,y=rand()*60+66
 for(let j=0;j<8;j++){p.fillStyle=j<5?'#ffbd9224':'#75457017';p.beginPath();p.ellipse(x+rand()*60,y+rand()*7,8+rand()*24,rand()*4+.4,0,0,7);p.fill()}}
})
skyTex.wrapT=T.ClampToEdgeWrapping;let sky=put(new T.CylinderGeometry(175,175,640,64,1,true),new T.MeshBasicMaterial({map:skyTex,side:T.BackSide,fog:false}),0,0,0,false)
S.background=new T.Color(0x282345)


const river=z=>52+6*sin(z*.078)+4*sin(.14*z)
const road=x=>x<46?1+1.08*sin((x-41)*.101)*(1-T.MathUtils.smoothstep(x,30,41)):1-29*T.MathUtils.smoothstep(x,64,99)
const ridgeX=112,ridgeZ=408*(42.5/303)
const eased=T.MathUtils.smoothstep
const crest=u=>16+.046*u-.0025*u*u+.065*sin(u*.21+.25)
function knoll(x,z){
 const u=ridgeX-x,v=z-ridgeZ
 const height=crest(u)*(1-eased(abs(u),32,50))
 const drop=v<0?30+4*sin(.128*u+1)+3*cos(.22*u):24+5*cos(.133*u)-3*sin(.21*u)
 const cut=abs(v)/drop
 const profile=Math.max(0,1-cut)
 return height*profile*profile*(1+1.08*cut)
}
function H(x,z){
 const d=Math.hypot(x+7,z+21),r=abs(x-river(z)),q=Math.hypot((x-43)*.76,z+2)
 let village=3.5*Math.max(0,Math.min(1,(23-d)/14))+.4*sin(x*.14)*sin(z*.16)+.015*(14-z)
 let h=village*T.MathUtils.smoothstep(43-x,3,22)*(1-T.MathUtils.smoothstep(z,26,36))
 h+=eased(q,111,148)*(1-eased(q,153,196))*(5.5+1.4*sin(x*.066+z*.054)+1.1*cos(x*.086-z*.125))*T.MathUtils.smoothstep(r,5,20)
 h+=T.MathUtils.smoothstep(x,60,84)*sin(z*.15)*sin(x*.19)*1.6*T.MathUtils.smoothstep(abs(z-road(x)),2,14)
 // A shallow grassy shelf at the inside of the river bend.
 const shore=(1-eased(abs(z-14.5),3.0,7.8))*(1-eased(abs(x-52),3.8,8))
 const landing=-1.059-1.95*(1-eased(r,4.4,7.1))

 const cove=(1-eased(abs(z+73.4),3.9,8.7))*(1-eased(abs(x-51.6),2.86,5.1))
 const bed=-1.30-.59*Math.max(0,x-51.6)-.026*eased(x,51.6,53)
 return mixV(shore*landing+(1-shore)*raw(),bed,cove)
 function raw(){return h*(1-eased(knoll(x,z),0,6))+knoll(x,z)-3.6*(1-T.MathUtils.smoothstep(r,4,9))}
}
function land(w,h,n,l,fn,m,u,v){
 const g=new T.PlaneGeometry(w,h,n,l),p=g.attributes.position
 for(let i=0;i<p.count;i++){let [x,y,z]=fn(p.getX(i),-p.getY(i));p.setXYZ(i,x,y,z)}
 g.computeVertexNormals();return put(g,m,0,0,0,false)}

// Seamless painted textures. The tile covers about 13m; the vertex wash
// varies on a longer scale, independently of the repeating canvas.
let detailSeed=28319
const roll=()=>((detailSeed=detailSeed*16807%2147483647)/2147483647)
const mixV=(a,b,t)=>a+(b-a)*t
function noiseTile(w,h=w){
 const table=Array.from({length:w*h},()=>roll()*2-1)
 return (u,v)=>{
 let x=(u-Math.floor(u))*w,y=(v-Math.floor(v))*h,a=Math.floor(x),b=Math.floor(y)
 const dx=eased(x-a,0,1),dy=eased(y-b,0,1),row=k=>mixV(table[k*w+a],table[k*w+(a+1)%w],dx)
 return mixV(row(b),row((b+1)%h),dy)}
}
function paletteTile(n,pixel){
 const t=tex(n,n,p=>{
  const d=p.createImageData(n,n)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const c=pixel(x/n,y/n)
   d.data.set([c[0],c[1],c[2],c[3]??255],(y*n+x)*4)
  }
  p.putImageData(d,0,0)})
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipMapLinearFilter;return t
}
const n3=noiseTile(4),n7=noiseTile(8),n15=noiseTile(15),n32=noiseTile(30),n56=noiseTile(55)
const fieldMap=paletteTile(128,(x,y)=>{
 const u=x+.035*n7(x,y),v=y+.04*n7(y-.2,x)
 const base=n3(u,v)*.49+.41*n7(u,v)+.28*n15(x,y)+.17*n32(x,y)
 const bright=12*n15(x,y)+12*n32(x,y)+15*n56(x,y)+roll()*20-10
 const tan=eased(base,-.03,.61)
 return [153+base*27+22*tan+bright,174+base*25+9*tan+bright,99+base*24+25*tan+bright*.85]
})
fieldMap.repeat.set(36,31)
const meadow=land(475.2,408,360,303,(x,z)=>[x+45,H(x+45,z),z],mat(0x8b9236,'grass',102,88))
const fieldMat=meadow.material
fieldMat.map=fieldMap
{
 const pos=meadow.geometry.attributes.position,tint=[]
 const large=noiseTile(16),small=noiseTile(43)
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),d=abs(x-river(z)),u=x/330,v=z/330
  const wash=large(u,v)*.63+small(u,v)*.37
  const wet=1-eased(d,8,14),silt=1-eased(d,7.3,9.1),bed=1-eased(d,3,7)
  const olive=[.93+.165*wash-.16*wet,.95+.066*wash-.07*wet,.87+.07*wash]
  tint.push(...olive.map((k,j)=>mixV(k,[.89-.55*bed,.74-.29*bed,1.12-.19*bed][j],silt)))
 }
 meadow.geometry.setAttribute('color',new T.Float32BufferAttribute(tint,3));fieldMat.vertexColors=true
}
const dirtTex=paletteTile(128,(u,v)=>{
 const b=16*n7(u,v)+22*n15(u,v)+12*n32(u,v)+roll()*22-11
 const border=Math.min(u,1-u)+n7(u,v)*.08+n32(u,v)*.04
 return [227+b,206+b,151+b,255*eased(border,.015,.23)]
})
function trackMat(old,length,strength){
 const map=dirtTex.clone()
 map.repeat.set(1,length);map.needsUpdate=true
 return new T.MeshLambertMaterial({map,color:0xb2b7cb,opacity:strength,transparent:true,side:T.DoubleSide,depthWrite:false})
}
// Three folded ridgelines, with several offset spurs on the near side.
// Keep the village and tree seeds stable across the old and new layouts.
for(let i=0;i<144;i++)rand()
const ranges=[]
for(let band=0;band<3;band++){
 const positions=[],colors=[],coords=[],index=[],n=148
 const pigment=[0x4f5267,0x72668b,0xa9859b][band]
 const albedo=new T.Color(pigment)
 for(let i=0;i<=n;i++){
  const a=i*PI*2/n,t=a+.84*band
  const folds=sin(5*t+1.5)+.64*cos(9*t)+.37*sin(16*t+1)+.21*cos(29*t)+.10*sin(42*t)+.13*cos(33*t+sin(t*7))+.08*cos(57*t)
  const notch=1-.72*eased(cos(a-.47),.52,.97)
  const strength=(24+band*17+(5+band*2.5)*folds)*notch
  const scallop=6*sin(7*t)+4*cos(13*t)+3*cos(25*t)
  const pads=[-34,-23,-12,-4,0,7,22,47]
  for(let j=0;j<pads.length;j++){
   const slope=a+sin(t*9+.5*j)*.022+.011*sin(23*t+j*.4)
   const r=pads[j]+scallop+band*42
   const x=45+1.2*(167+r)*sin(slope),z=1.2*(136+r)*cos(slope)
   let y=strength*[-.6,.18,.64,.9,1,.91,.48,-.8][j]
   if(j===0||j===7)y=-5
   positions.push(x,y,z);coords.push(i*.54+sin(.7*j)*.045,y*.049)
   let s=[.51,.73,.84,.94,1,.83,.62,.52][j]*(1+.085*sin(18*t+j*.52)+.067*cos(37*t+.18*j)+.045*cos(t*6))
   colors.push(albedo.r*s,albedo.g*s,albedo.b*s)
   if(i&&j){let k=i*8+j;index.push(k-9,k-1,k,k-9,k,k-8)}
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(index)
 g.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
 const faceTex=tex(48,48,(p,w,h)=>{
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=2*PI*x/w,v=2*PI*y/h
   const q=232+4*sin(u*3+sin(v*3))+5*cos(7*u+4*v)+5*sin(5*v+13*u)+9*sin((x*y+7*x+y*178)*9.712)
   p.fillStyle='rgb('+q+','+q+','+q+')';p.fillRect(x,y,1,1)}})
 const m=new T.MeshBasicMaterial({map:faceTex,vertexColors:true,side:T.DoubleSide})
 ranges.push(m);put(g,m,0,0,0,false)
}

const lane=z=>-9+2.25*sin(z*.132)+6*(1-eased(z,-10,0))
function path(w,h,fn){
 land(w,h,10,Math.ceil(h*2),(u,v)=>{let [x,z]=fn(u+(rand()-.5)*.4,v);return [x,H(x,z)+.097,z]},trackMat(mat(0xa57c58,'road',2,h/3),h/9,.96))}
path(6.2,57,(u,v)=>[lane(v+17.5)+u,v+17.5])
path(5.7,94,(u,v)=>[v-6,road(v-6)+u])
const timber=mat(0x69412c,'wood'),log=mat(0x855135,'wood',1,2),dark=mat(0x352132,'wood'),rock=mat(0x928078,'stone',2,1),slate=mat(0x4c3745,'tiles',3,3),light=mat(0xffdfad),black=mat(0x241929),amber=new T.MeshBasicMaterial({color:0xffc26c}),trim=mat(0xb27746,'wood')
const tiles=[0xb44728,0xa23e26,0x864033,0xb15634,0x663739].map(c=>mat(c,'tiles',3,2))
function roof(x,y,z,w,h,d,m,hip=.64,turn=false){
 let g=new T.BoxGeometry(w,h,d),p=g.attributes.position
 for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setX(i,p.getX(i)*hip);p.setZ(i,p.getZ(i)*.005)}
 g.computeVertexNormals()
 const o=put(g,m,x,y+h/2,z);if(turn)o.rotation.y=PI/2
 box(x,y-.16,z,turn?d:w,.19,turn?w:d,dark)}
function fence(a,b,n){
 let last
 for(let i=0;i<=n;i++){
 let t=i/n,x=a[0]*(1-t)+b[0]*t,z=a[1]*(1-t)+b[1]*t,y=H(x,z)
 box(x,y-.18,z,.2,1.48+rand()*.24,.22,timber).rotation.z=rand()*.13-.065
 if(last)for(let h of [.44,1.02])beam([last.x,last.y+h,last.z],[x,y+h,z],.135,log)
 last={x,y,z}}}
const geranium=new T.MeshBasicMaterial({map:tex(48,16,p=>{for(let j=0;j<170;j++){
 const x=24+22*sin(8.12*j),y=10+4*cos(j*2.52)
 p.fillStyle=['#32421a','#57712a','#707843'][j%3];p.fillRect(x,y,3,4)
 if(j%9===0){p.fillStyle=j%2?'#df532b':'#ffb847';p.beginPath();p.arc(x,y-3,2,0,7);p.fill()}
}}),side:T.DoubleSide,alphaTest:.5})
function windowPane(x,y,z,shutters=true){
 box(x,y,z,1.06,1.55,.12,timber);box(x,y+.11,z+.08,.83,1.3,.06,rand()>.43?amber:black)
 box(x,y+.1,z+.13,.072,1.32,.07,dark);box(x,y+.9,z+.13,.9,.075,.07,dark)
 box(x,y-.08,z+.1,1.27,.13,.27,light)
 if(shutters){
 box(x,y-.19,z+.24,1.03,.23,.34,log)
 const petals=put(new T.PlaneGeometry(1.11,.44),geranium,x,y+.065,z+.36,false)}
 if(shutters)for(let s of [-1,1])box(x+s*.76,y,z,.39,1.51,.13,mat(0x406057,'wood'))}
function home(x,z,a,i,w=7,d=8){
 let y=H(x,z),h=3.75+(i%3)*.22,m=mat([0xffe2ac,0xdf956c,0xfce9cc,0x93b6b1,0xe7b16f][i%5]),r=tiles[i%5]
 group(x,y,z,a,()=>{
 box(0,-2,0,w+.15,2.68,d+.15,rock);box(0,.66,0,w,h-.66,d,m)
 box(0,h-.28,0,w+.26,.23,d+.22,timber)
 box(0,.61,0,w+.27,.15,d+.29,timber)
 const gable=i%3!==0
 if(gable){
 roof(0,h,0,d+.95,3.7,w+1,r,.81,true)
 roof(0,h-.025,0,d+.02,3.2,w-.15,m,1,true)
 for(let s of [-1,1]){
 box(s*.39,h+.66,d/2+.05,.28,.68,.09,dark)
 beam([0,h+3.18,d/2+.1],[s*(w/2-.08),h,d/2+.1],.12,timber)}
 }else roof(0,h,0,w+1.25,3.1,d+1,r,.47)
 box(w*.27,h,0,.84,4.03,.77,rock);box(w*.27,h+3.97,0,1.02,.2,.97,timber)
 for(let s of [-1,1])windowPane(s*w*.292,1.44,d/2+.01,i%3!==2)
 box(0,.45,d/2+.03,1.42,2.66,.19,timber);box(0,.57,d/2+.14,1.09,2.3,.12,mat(0x594034,'wood'))
 box(.38,1.61,d/2+.23,.12,.13,.08,light)
 for(let j=0;j<3;j++)box(0,-.5,d/2+.3+j*.36,1.8,1.1-j*.2,.43,rock)
 for(let s of [-1,1])group(s*w/2,0,0,s*PI/2,()=>{windowPane(-1.7,1.48,0);windowPane(1.7,1.48,0)})
 if(i%2===1){
 box(0,-.32,d/2+.88,w+.3,.89,1.71,log)
 box(0,h-.84,d/2+1,w+.62,.18,2.45,r).rotation.x=.35
 for(let p of [-.48,-.17,.17,.48]){
 box(p*w,.54,d/2+1.59,.19,h-.85,.19,timber)
 for(let s of [-1,1])beam([p*w,h-1.67,d/2+1.59],[p*w+s*.51,h-1.1,d/2+1.59],.1,trim)}
 for(let s of [-1,1])box(s*w*.33,1.35,d/2+1.58,w*.32,.14,.14,timber)}
 })}
function church(x,z){
 group(x,H(x,z),z,-.28,()=>{
 box(0,-2,0,8.6,3,14.5,rock);box(0,1,0,8,5.6,14,log)
 roof(0,4.6,0,16,2,11,slate,.83,true)
 roof(0,6.65,0,15,5.3,9.6,slate,.83,true)
 for(let s of [-1,1]){
 group(s*4,0,0,s*PI/2,()=>{for(let k of [-4,0,4])windowPane(k,1.98,.02,false)})
 box(s*3.94,1,6.94,.4,3.55,.39,timber)}
 const f=5
 box(0,2,f,4.2,11.3,4.1,timber)
 for(let s of [-1,1])box(s*2,7,f+2,.29,6,.32,trim)
 box(0,13,f,5.2,.36,5.2,dark);box(0,13.36,f,4.74,.84,4.74,log)
 box(0,13.9,f,3.65,2.25,3.65,black)
 for(let j=0;j<4;j++)group(0,0,f,PI*j/2,()=>{
 for(let k of [-2,-.66,.66,2])box(k,14,2.1,.22,2.28,.22,trim)
 for(let k of [-1.33,0,1.33]){
 box(k,14.32,1.86,.48,1.18,.13,amber)
 for(let s of [-1,1])beam([k+s*.59,15.5,2.09],[k,16.08,2.09],.17,log)}
 })
 roof(0,16,f,6.1,2.5,6.1,slate,.01)
 cone(0,17.4,f,2.04,.04,9.6,slate,8)
 for(let s of [-1,1])for(let t of [-1,1])cone(s*2.05,16.64,f+t*2.05,.64,.01,2.77,slate,5)
 box(0,26.7,f,.15,2.08,.16,trim);box(0,28,f,1.43,.14,.16,trim)
 box(0,.7,7.1,2.62,3.7,.2,dark);box(0,.73,7.3,2.04,3.42,.12,log)
 for(let i=0;i<5;i++)box(0,-.2,7.55+i*.45,3.6,1.1-.21*i,.57,rock)
 for(let s of [-1,1])box(s*1.63,0,8.84,.28,3.4,.28,timber)
 roof(0,3.51,8.2,4.32,1.66,2.95,slate,.55)
 })}
church(-7,-21)
function well(x,z){
 group(x,H(x,z),z,-.29,()=>{
 cone(0,-.31,0,1.43,1.4,1.34,rock,10);cone(0,1.04,0,1.16,1.16,.03,black,10)
 for(let k of [-1,1])box(k*1.27,.8,0,.22,2.6,.25,log)
 box(0,2.48,0,3.72,.22,.22,timber)
 box(0,1.03,0,.055,1.46,.055,dark);roof(0,3.3,0,3.94,1.64,3.5,tiles[3],.87)
 cone(.62,1.05,.77,.31,.39,.62,log,8)})}
well(-16.4,5.65)
// One asymmetric loft per stack. Preserve the valley's seeded layout by
// keeping the brush texture on its own stream of random numbers.
mat(0xe6a942,'straw',3,1)
let brushSeed=918
const rngHay=()=> (brushSeed=brushSeed*16807%2147483647)/2147483647
const driedGrass=tex(96,64,(p,w,h)=>{
 p.fillStyle='#a88747';p.fillRect(0,0,w,h)
 for(let i=0;i<2800;i++){
  const x=rngHay()*w,y=rngHay()*h,l=2+rngHay()*11
  p.strokeStyle=['#5d492c9e','#96783bb7','#d4ae67a0','#ffd98899','#826334bc','#f3c77bac'][i%6]
  p.lineWidth=.5+1.25*rngHay()
  for(const dy of [0,-64]){
   p.beginPath();p.moveTo(x,y+dy);p.quadraticCurveTo(x+sin(x*.24)*2,y+dy+l*.6,x+2.6*sin(x*.25+y*.1)+2*rngHay()-1,y+dy+l);p.stroke()
  }
 }
 const wash=p.createLinearGradient(0,0,0,h)
 wash.addColorStop(0,'#ffe4a578');wash.addColorStop(.44,'#af935616');wash.addColorStop(.78,'#75503445');wash.addColorStop(1,'#2d1e18ab')
 p.fillStyle=wash;p.fillRect(0,0,w,h)
})
const dryMats=[0xe4e6cd,0xc6c5b8,0xc9d4ca].map(color=>new T.MeshLambertMaterial({map:driedGrass,color,side:T.DoubleSide}))
function hay(x,z,h){
 const y=H(x,z),m=dryMats[Math.floor(rngHay()*3)],N=11,v=[],uv=[],idx=[]
 const b=1.02+.42*rngHay(),w=.31+.072*rngHay(),lean=(rngHay()-.5)*.16
 const shape=[[-.12,.90],[.076,1.03],[.23,1],[.47,.84],[.67,.65],[.85,.39],[.94,.24],[1,.035]]
 const a0=rngHay()*5, rings=[]
 for(let j=0;j<shape.length;j++){
  const [height,r]=shape[j],row=[]
  for(let i=0;i<=N;i++){
   const a=(i%N)*2*PI/N+a0+.065*sin(j*3), d=w*r*(1+.125*sin(3*a+j*.71)+.095*cos(5*a-.66*j))
   const px=lean*height+d*cos(a),pz=d*.87*sin(a)+.035*sin(j*.56)
   const py=height+.047*r*sin(4*a+.8*j)+.03*height*sin(a+3)
   row.push([h*px,h*py,h*pz]);v.push(...row[i]);uv.push(i*2/N,Math.max(.015,Math.min(.98,.967-.9*height)))
   const k=j*(N+1)+i
   if(i&&j)idx.push(k-1,k,k-N-1,k-1,k-N-1,k-N-2)
  }
  rings.push(row)
 }
 for(let i=0;i<72;i++){
  const j=1+Math.floor(rngHay()*5),l=Math.floor(rngHay()*N),a=rings[j][l],d=rings[j][l+1],f=rngHay()*.82
  const c=a.map((x,i)=>mixV(x,d[i],f)),q=a.map((x,i)=>mixV(x,d[i],f+.3))
  const b=rings[j-1][l].map((x,k)=>mixV(x,rings[j-1][l+1][k],f+.1))
  const start=v.length/3,ty=1-shape[j][0]
  v.push(...c,...q,b[0]*1.13,b[1]+h*.028,b[2]*1.13);uv.push(.33,ty,.38,ty,.37,ty-.12);idx.push(start,start+1,start+2)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 put(g,m,x,y,z)
 beam([x,y+.68*h,z],[x+lean*h*1.15,y+1.115*h,z-.02*h],.09,timber)
}

const houses=[
 [-23,13,1.62],[6,13,-1.46],[-22,28,1.34],[4,29,-1.74],
 [-25,-12,.10],[7,-12,-.12],[-39,-11,.19],[22,-12,-.09],
 [-38,11,3.05],[20,13,-3.02],[-54,11,2.91],[-54,-11,.11],
 [-29,-27,.64],[15,-31,-.74],[-7,-44,.28],[-46,-29,.32]]
houses.forEach(([x,z,a],i)=>home(x,z,a,i))
function toHouse(x,z,[a,b,theta]){
 const u=x-a,v=z-b
 return [u*cos(theta)-v*sin(theta),u*sin(theta)+v*cos(theta)]
}
function clearance(x,z){
 return Math.min(...houses.map((h,i)=>{
 const [a,b]=toHouse(x,z,h)
 return Math.hypot(Math.max(0,abs(a)-4.2),Math.max(0,-4.6-b,b-(i%2?6.32:5.37)))
 }))
}
const streetDist=(x,z)=>Math.min(x>=-54&&x<101?abs(z-road(x)):100,z>-11&&z<48?abs(x-lane(z)):100)
for(let s of [-1,1]){
 for(let [a,b] of [[6,9],[18,25],[33,38],[-7,-4]]){
 const p=z=>[lane(z)+s*4.24,z];fence(p(a),p(b),Math.ceil((b-a)/2.6))}
 for(const [a,b] of [[-51,-44],[-34,-30],[10,16],[25,29]]){
 const p=x=>[x,road(x)+4*s];fence(p(a),p(b),3)}
}
fence([-16,-13],[-16,-26],5);fence([1,-18],[1,-28],4)
fence([-27,36],[-36,36],4);fence([13,19],[22,19],4)
const stacks=[[-32,20,4.7],[-37,23,3.8],[-40,19,4.9],[14,25,4.5],[19,26,3.8],[25,22,5.4],[31,17,4.3],[-32,-19,4.1],[28,-21,4.5],[-53,-21,5.4],[-15,62,3.8],[-20,67,4.5],[-14,70,5.1],[-4,77,4.2]]
for(const [x,z,h] of stacks)hay(x,z,h)
function clearPlot(x,z,r){
 return clearance(x,z)>r&&streetDist(x,z)>r+2.8&&stacks.every(([a,b,h])=>Math.hypot(x-a,z-b)>r+.45*h)&&!(x>-15&&x<0&&z>-32&&z<-10)
}
function gate(x,z,a){
 group(x,H(x,z),z,a,()=>{
 for(let s of [-1,1]){
 box(s*2,-.6,0,.49,4.46,.47,log)
 for(let y of [.2,2.55,3.31])box(s*2,y,0,.58,.17,.55,trim)
 beam([s*2,2.1,0],[s*.71,3.56,0],.3,timber)}
 box(0,3.35,0,4.8,.56,.49,log)
 roof(0,3.9,0,5.4,.86,1.52,slate,.74)
 for(let k=-2;k<=2;k++)box(k*.72,3.49,.26,.23,.23,.03,trim).rotation.z=.78
 })}

gate(-5.3,-9.25,-.2);gate(30,road(30)+5.7,0)
const shadeMap=tex(32,32,p=>{let g=p.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#261327ba');g.addColorStop(1,'#26132700');p.fillStyle=g;p.fillRect(0,0,32,32)})
const sprites=Array.from({length:8},()=>new T.SpriteMaterial())
function tree(x,z,h,j){
 if(x<46&&z>-57&&z<85&&!clearPlot(x,z,Math.max(1.4,.25*h)))return
 const o=new T.Sprite(sprites[j]);o.scale.set(h,h,1);o.position.set(x,H(x,z)+h*.48,z);S.add(o)
 if(Math.hypot(x+9,z)<49){
 land(h*.68,h*.55,6,6,(u,v)=>[x+u,H(x+u,z+v)+.067,z+v],new T.MeshBasicMaterial({map:shadeMap,transparent:true,depthWrite:false,side:T.DoubleSide}))}}
;[[-16,21,8],[0,22,9],[-32,11,9],[13,9,7],[-31,-10,9],[2,-21,8],[-19,-26,14],[-18,-21,8],[14,-19,11],[3,39,8],[-23,37,13],[29,9,10],[-48,21,11],[12,-9,8],[-57,-9,12],[-47,11,11],[-20,3,8],[36,8,9],[31,-17,11],[2,-37,12]].forEach(([x,z,h],i)=>tree(x,z,h,i%8))
group(117,0,-48,0,()=>{
 curr.scale.setScalar(1.2)
const chalk=mat(0xffe0ba,'plain',3,3),bone=mat(0xe8c9a9,'plain',4,3),ash=mat(0xab9081,'stone',4,3),ledge=mat(0xc19e82,'stone',3,1)
function cliff(x,z,w,d,h,j){
 const n=8,vertices=[],uv=[],idx=[]
 const rings=[[-6,1.45],[h*.31,1.14],[h*.62,1],[h*.87,.82],[h,.67]]
 for(let k=0;k<rings.length;k++)for(let i=0;i<=n;i++){
 const [y,r]=rings[k],a=i*2*PI/n,jag=1+.12*sin(i*2.356+j+k*.78),b=sin(j*8)
 vertices.push(x+w*(r*cos(a)*jag+b*(1-k*.25)*.45),y+(k===4?0:sin(i*PI/2+j)*1.9),z+d*(r*sin(a)*jag+.31*(1-k*.25)))
 uv.push(i*.43,k*.54)
 if(i&&k){let u=k*(n+1)+i;idx.push(u,u-1,u-n-1,u-1,u-n-2,u-n-1)}}
 for(let i=1;i<n-1;i++)idx.push(36,36+i,37+i)
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
 g=g.toNonIndexed();g.computeVertexNormals();put(g,mat([0x655667,0x806c71,0x655e69,0x968083,0x615368][j%5],'rock'),0,0,0)}
maps.rock=tex(64,64,p=>{for(let y=0;y<64;y++)for(let x=0;x<64;x++){
 const q=x+y*.25+2*sin(y*.29+x*.38),v=161+29*cos(q*.39)+31*sin(q*.78)+24*cos(x*.18+y*.4)+rand()*46
 p.fillStyle='rgb('+v+','+v+','+v+')';p.fillRect(x,y,1,1)}})
cliff(0,0,22,16,19,1)
for(let i=0;i<29;i++){
 const a=i*2.4
 cliff(14*cos(a),10*sin(a),3+rand()*4,3+rand()*4,14+rand()*6,i)}
for(let i=0;i<32;i++){
 const a=i*2.4
 cliff(20*cos(a),15*sin(a),2+rand()*3,2+rand()*3,5+rand()*8,i)}
function slit(x,y,z,w,h,lit=false){
 box(x,y,z,w+.22,h+.23,.1,ledge)
 box(x,y+.13,z+.058,w,h,.14,lit?amber:black)
 box(x,y-.02,z+.13,w+.42,.15,.32,bone)
 if(w>.7)box(x,y+.08,z+.162,.084,h,.08,timber)}
function wing(x,z,w,d,y,h,turn,k,base=16){
 group(x,0,z,0,()=>{
 const m=k%2?chalk:bone
 box(0,base,0,w,y-base,d,m)
 box(0,base-4,0,w+.32,5.8,d+.32,ash)
 box(0,y-.51,0,w+.36,.52,d+.36,ledge)
 for(let side=0;side<4;side++){
 const l=side%2?d:w,b=side%2?w:d,n=Math.max(1,Math.floor(l/2.9))
 group(0,0,0,side*PI/2,()=>{
 for(let row=0;y-3.5-row*4>base+1.5;row++)
 for(let i=0;i<n;i++){
 if(row>0&&rand()<.24)continue
 slit(l*((i+.5)/n-.5),y-3.5-row*4,b/2+.03,row?.61:.88,row?1.26:1.84,rand()<.13)}
 for(let i=0;i<n*2;i++)box(l*((i+.5)/(n*2)-.5),y-.91,b/2+.06,.28,.61,.42,timber)
 })}
 const rw=(turn?d:w)+1.55,rd=(turn?w:d)+1.55
 roof(0,y,0,rw,h,rd,tiles[k%4],k===3?.82:.64,turn)
 const a=turn?PI/2:0
 group(0,0,0,a,()=>{
 box(0,y+h-.15,0,rw*(k===3?.83:.66),.26,.31,tiles[1])
 if(w>8)for(let s of [-1,1]){
 box(s*rw*.24,y+h*.4,0,.99,h*.64+1,.98,chalk)
 box(s*rw*.24,y+h+1,0,1.25,.33,1.18,tiles[2])}
 })
 })}
wing(-2,-9,24,7,34,7,false,2)
wing(-12,0,7,17,31,7,true,1)
wing(10,0,8,20,32,7.5,true,3)
wing(4,-5,9,9,42,6.6,true,0,19)
wing(-2,8,22,6,28,5.7,false,1)
wing(12,8,6,7,26,5.7,true,2)
wing(-7,-6,6,7,38,6,true,1)
function turret(x,z,r,y,h){
 cone(x,10,z,r+.41,r+.15,10,mat(0x977e74,"stone",6,3),14)
 cone(x,19,z,r,r,y-19,chalk,14)
 for(let i=0;i<14;i++)group(x,0,z,i*PI/7,()=>{
 if(i%2===0)for(let b=y-3;b>20;b-=4.5)slit(0,b,r-.025,.67,1.58,rand()<.16)
 box(0,y-.86,r,.32,.8,.44,timber)})
 cone(x,y-.42,z,r+.19,r+.36,.54,ledge,14)
 cone(x,y,z,r+1,r+.78,.34,dark,14)
 cone(x,y+.34,z,r+1,r*.69,h*.33,tiles[2],14)
 cone(x,y+.34+h*.33,z,r*.69,.08,h*.67,tiles[0],14)
 box(x,y+h,z,.13,1.66,.13,timber)
 cone(x,y+h+1.55,z,.23,0,.45,trim)}
turret(-12,10,3.77,33,9.25)
turret(13,-9,2.34,35,7)
function gallery(x,z,y,w,n,rot){
 group(x,y,z,rot,()=>{
 box(0,0,0,w,.46,1.94,timber)
 box(0,.45,.62,w,1,.33,log)
 for(let i=0;i<=n;i++){
 const a=(i/n-.5)*w
 box(a,.25,.69,.23,3.46,.24,dark)
 beam([a,-1.14,-.63],[a,.1,.82],.23,timber)
 if(i<n){const b=a+w/n
 for(let s of [a,b])beam([s,2.7,.69],[(a+b)/2,3.53,.69],.23,log)
 }}
 roof(0,3.66,0,w+1,1.45,2.72,tiles[2],.91)
 })}
gallery(-1.6,11.68,23.9,13,7,0)
gallery(14.61,-1,26.6,10,5,PI/2)
gallery(-1,-4.92,25,10,5,0)
gallery(-1,-4.92,29.2,10,5,0)
gallery(-7.91,-.5,24,9.8,5,PI/2)
box(0,18,0,23,2,17,ash)
cone(0,20,0,1.32,1.3,.9,rock,10)
cone(0,20.91,0,1.1,1.1,.04,black,10)
box(9,17.6,11.58,3.42,4.21,.28,ash);box(9,17.66,11.77,2.68,3.78,.14,dark)
for(let i=0;i<18;i++){
 box(9,12-i*.27,12.1+i*.45,3.3,5.7,.53,rock)
 for(let s of [-1,1])box(9+s*1.6,17.6-i*.27,12.1+i*.45,.4,1,.53,ash)}
for(let i=0;i<46;i++){
 const x=9-i*.55,z=20+sin(i*.077)*1.8
 box(x,-4,z,.61,16.8-i*.284,3.4,ash)
 box(x,12.8-i*.284,z,.61,.2,3.51,ledge)
 box(x,12.96-i*.284,z+1.66,.62,.77,.33,rock)}
for(let i=0;i<18;i++){
 const x=-16+1.6*i
 cliff(x,20+sin(i*.22)*2,2+rand()*2,3.7,Math.max(1,(x+16)*.49-.9),i)}

})

// Riverbed stones and two independently scrolling, soft-edged layers.
const streak=noiseTile(5,9),crossFlow=noiseTile(7,4)
const current=paletteTile(64,(u,v)=>{
 const x=u+.052*n7(u,v),y=v+.037*n7(u+.3,v)
 const a=streak(x,y)*.57+n3(x,y)*.34+n15(u,v)*.16
 const b=crossFlow(x,y)*.62+n7(u,v)*.25
 const crest=1-eased(abs(a),.018,.23)
 return [130+98*a,118+94*b,200*crest+55*(1-eased(abs(b),.01,.14))]
})
const flowMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,
 uniforms:{surface:{value:current},time:{value:0},nightfall:{value:0},mist:{value:S.fog.color},nearZ:{value:40},farZ:{value:255}},
 vertexShader:`
 varying vec2 riverUV;
 varying float depthZ;
 void main(){
  riverUV=vec2(uv.x*15.-7.5,position.z);
  vec4 mv=modelViewMatrix*vec4(position,1.);
  depthZ=-mv.z;
  gl_Position=projectionMatrix*mv;
 }`,
 fragmentShader:`
 uniform sampler2D surface;
 uniform float time,nightfall,nearZ,farZ;
 uniform vec3 mist;
 varying vec2 riverUV;
 varying float depthZ;
 void main(){
  vec2 p=riverUV;
  vec3 a=texture2D(surface,p/vec2(9.,11.)+time*vec2(.011,-.084)).rgb;
  vec3 b=texture2D(surface,p.yx/vec2(14.,8.)+time*vec2(-.044,-.014)+.058*a.rg).rgb;
  float bank=smoothstep(3.4,7.2,abs(p.x));
  float sun=1.-.36*(1.-smoothstep(2.25,4.6,abs(p.y-1.)));
  float ripple=a.b*.8+b.b*.45+a.b*b.b*.52;
  vec3 jade=mix(vec3(.072,.31,.29),vec3(.26,.55,.51),.58*a.r+.42*b.g);
  vec3 c=jade+vec3(.178,.19,.155)*ripple+vec3(.07,.08,.04)*bank;
  c*=sun*mix(vec3(1.),vec3(.29,.38,.62),nightfall);
  c=mix(c,mist,smoothstep(nearZ,farZ,depthZ));
  gl_FragColor=vec4(c,clamp(.58-.25*bank+.15*ripple+.09*b.r,.23,.89));
 }`})
const stream=land(15,298,10,460,(u,z)=>[u+river(z),-1.39,z],flowMat)
function setFlow(t){
 const f=flowMat.uniforms
 f.time.value=t;f.nightfall.value=night?1:0;f.nearZ.value=S.fog.near;f.farZ.value=S.fog.far
}
for(let i=0;i<440;i++){
 let z=rand()*212-108,x=river(z)+(i%2?1:-1)*(5.6+rand()*1.8)
 rand()
}
const pebbles=[0x807468,0x605b59,0x98917d,0x635e50,0x4b5756].map(c=>mat(c,'plain'))
for(let i=0;i<225;i++){
 let z=roll()*225-110,x=river(z)+(i%2?1:-1)*(roll()<.45?roll()*5.8:5.7+roll()*1.85)
 for(let k=0,n=1+roll()*5;k<n;k++){
  const a=x+roll()*1.8-.9,b=z+roll()*2-1,h=H(a,b),r=(k===0?.5+roll()*.69:.14+roll()*.4)
  const o=put(new T.DodecahedronGeometry(r,0),pebbles[Math.floor(roll()*5)],a,h-.09,b)
  if(a>48.5&&a<55.5&&b>-79&&b<-67)o.position.y-=1.5; if(a>52.5&&a<56.8&&b>12&&b<18.5)o.position.y-=r*.72; o.rotation.set(0,roll()*6.28,.12*roll());o.scale.set(1.24,.38+roll()*.47,.89)
 }
}
path(5.5,39,(u,v)=>{let x=v+81;return [x,road(x)+u]})
for(let i=0;i<46;i++){
 let x=40.5+.51*i,y=.14+sin(i*PI/45)*1.24
 box(x,y-.33,1,.498,.35,5.8,i%3?log:trim)
 if(i%5===0)for(let s of [-1,1]){
 const z=1+2.68*s
 box(x,-4,z,.35,y+5.58,.35,timber)
 if(i<45){let ny=.14+sin((i+5)*PI/45)*1.24
 for(let a of [-.48,.48,1.24])beam([x,y+a,z],[x+2.55,ny+a,z],.23,timber)
 beam([x,y-2.4,z],[x+2.55,ny-.35,z],.29,log)
 }}}
const stride=.022*252*.715*1.22,radius=30*stride/(2*PI)
land(3.8,2*PI,7,120,(u,v)=>[-8+(radius+u+.28*cos(v*7)+.25*sin(v*3))*sin(v),.09,68+(radius+u+.28*cos(v*7)+.25*sin(v*3))*cos(v)],trackMat(mat(0x96913e,'grass',2,44),18,.61))
for(let i=0;i<1850;i++){
 let x=rand()*342-123,z=rand()*268-135,d=Math.hypot(x+10,z),e=Math.hypot(x-117,z+48)
 if(d<48||e<29||abs(x-river(z))<9||x>0&&x<110&&abs(z-road(x))<6||abs(Math.hypot(x+8,z-68)-radius)<6||x<26&&x>-42&&z>32&&z<98)continue
 if(x>31&&x<100&&z>-33&&z<32&&rand()<.8)continue
 tree(x,z,4+rand()*14,i%6?5+i%3:i%5)}
for(let i=0;i<40;i++)tree(94+rand()*45,-79+rand()*9,9+rand()*13,5+i%3)

// East spur • climb from the bridge, meeting the shoulder below the open crest
const trailPts=[[66,-1],[68,5],[74,11],[81,14],[87,18],[88,23],[84,28],[76,34],[73,41],[74,48],[79,52],[86,55],[94,56.5]]
const trail=new T.CatmullRomCurve3(trailPts.map(([x,z])=>new T.Vector3(x,0,z)))
land(2.75,2,5,128,(u,v)=>{
 const a=.5+.5*v,p=trail.getPoint(a),d=trail.getTangent(a)
 const x=p.x-u*d.z*(1-.86*a*a),z=p.z+u*d.x*(1-.86*a*a)
 return [x,H(x,z)+.12,z]
},trackMat(mat(0x96804d,'road',1,32),9,.92))
for(const o of S.children.slice()){
 if(!o.isSprite)continue
 if(Math.hypot(o.position.x-52.2,o.position.z-14.6)<5.2){S.remove(o);continue}
 const {x,z}=o.position
 if(x>61&&x<163&&z>6&&z<99&&(abs(x-ridgeX)<42&&abs(z-ridgeZ)<31||x<96&&z<53||z>50&&x<147))S.remove(o)
}
for(let i=0;i<88;i++){
 const x=68+rand()*85,z=rand()*73+9
 if((x>76&&z>28&&z<76&&x<149)||trailPts.some(([a,b])=>Math.hypot(a-x,b-z)<6))continue
 if(x<85&&z>38||z>61&&x<144||z>18&&z<35&&x>82&&x<138)continue
 tree(x,z,4+rand()*6,i%6?5+i%3:1)}
// Frame the open crest with layered trees down in the gullies.
for(let i=0;i<400;i++){
 let a=i*.786,r=rand()*18-7
 let x=45+1.2*(140+r)*sin(a),z=1.2*(112+r)*cos(a)
 if(abs(x-river(z))>10&&(z<72||x<36||x>189))tree(x,z,6+rand()*11,5+i%3)
}
for(let i=0;i<260;i++){
 const a=i*2.4
 let x=112+(47+rand()*7)*sin(a),z=56+(31+rand()*11)*cos(a)
 if(x<76&&z<49||x<77&&z>68||x<127&&x>92&&z<33||x>148&&x<155||abs(x-river(z))<9)continue
 tree(x,z,3+rand()*7,i%5?5+i%3:i%4)
}
for(const o of S.children.slice())if(o.isSprite){
 const {x,y,z}=o.position
 if(z>60&&x>74&&x<173&&y+o.scale.y*.5>11+(z-58)*.056)S.remove(o)
}
for(let i=0;i<112;i++){
 const x=74+rand()*86,z=75+rand()*21
 if((x-122)**2+(z-78)**2<50||z<78||cos(x*.2+z*.15)<-.27)continue
 tree(x,z,4+rand()*6,5+i%3)
}
for(let i=0;i<25;i++){
 const x=83+rand()*66,z=34+sin(x*.135)*4+rand()*2
 if(abs(x-112)>19&&x>96)tree(x,z,4+rand()*5,5+i%3)}
for(const [x,z,h] of [[84,46,7],[79,37,8],[69,44,6],[135,34,9],[139,39,7],[114,83,6],[92,81,8]])tree(x,z,h,2)
const lip=land(.39,67,4,125,(u,v)=>{
 const x=ridgeX-v,z=ridgeZ-.16-u
 return [x,H(x,z)+.021,z]
},new T.MeshBasicMaterial({color:0x8299bb,transparent:true,opacity:.37,depthWrite:false,side:T.DoubleSide}),1,1)

// Camera-facing foliage painted at console texture sizes. Different tree
// silhouettes for the valley, the banks and the high forest fringe.
const treeTypes=['beech','beech','beech','alder','alder','spruce','spruce','fir','fir']
const forest=treeTypes.map((kind,j)=>{
 const evergreen=j>=5,fir=kind==='fir',alder=kind==='alder'
 const pal=(evergreen?(fir?'1b2930 233635 2f4940 456048 62784e 90a463 b3ba75':'121f27 182b2c 203836 324c38 4b653f 66824d 909e59'):alder?'24282a 25382b 384f32 4d6939 69894a 899c4f b7bd68':j===1?'271f23 3e3523 5e5026 79662a a28b35 c5a844 edcf6c':'242124 303323 414b23 5a682a 7d8d38 a1ae46 c6cd67').split(' ').map(v=>'#'+v)
 const t=tex(128,128,p=>{
  p.scale(1.28,1.28)
  function twig(x,y,a,b,w,c){
   p.strokeStyle=c;p.lineWidth=w;p.beginPath();p.moveTo(x,y);p.lineTo(a,b);p.stroke()
  }
  function leaf(x,y,r,s,n,ang=0){
   p.fillStyle=pal[Math.min(6,Math.max(0,Math.floor(n)))]
   p.beginPath();p.ellipse(x,y,r,s,ang,0,PI*2);p.fill()
  }
  const stem=evergreen?4:alder?2.6:5.3
  const bark=evergreen?'#49312a':alder?'#453531':'#625449'
  twig(50,101,49,12,stem+1.2,'#302729');twig(49,100,48.5,20,stem-1,bark)
  twig(48,99,48,55,1.25,alder?'#967550':'#9a8d77')
  for(let s of [-1,1])twig(49,93,50+s*stem*1.7,100,stem*.57,bark)
  if(!evergreen){
   const cps=alder?[[30,54,15],[64,58,17],[75,37,13],[18,42,12],[39,31,16],[55,16,14],[63,32,16],[48,51,16]]:[[24,52,18],[70,51,18],[42,53,18],[79,39,16],[21,35,16],[36,23,18],[63,25,20],[50,15,15],[45,37,19]]
   for(const [x,y,r] of cps){
    twig(49,alder?92:77,x,y,alder?2.5:3.1,'#423431')
    twig(48,alder?93:76,x-1,y,1,bark)}
   for(let [x,y,r] of cps){
    x+=roll()*7-3.5;y+=roll()*5-2.5
    for(let k=0;k<55;k++){
     const a=k*2.399,d=Math.sqrt(roll())*r,dx=d*cos(a),dy=d*sin(a)*.78
     const light=(38-y)*.044-.65*(dx+dy)/r+roll()*1.6
     let xx=x+dx,yy=y+dy
     leaf(xx,yy,4,3.3,light+.2)
     for(let h=0;h<16;h++){
      const du=roll()*10-5,dv=roll()*8-4
      leaf(xx+du,yy+dv,roll()*1.8+.68,roll()*1.35+.57,light+1.5+roll()*1.6-dv*.52-du*.21,du*.15)
     }
    }
   }
  }else{
   const rows=fir?14:18
   for(let k=rows;k>=0;k--){
    const y=(fir?4:2)+k*(fir?5.3:4.21)
    for(let s of [-1,1]){
     const w=(2.4+40*Math.pow(k/rows,fir?.71:1.02))*(.72+roll()*.34),lift=roll()*4
     const branch=u=>y+u*(fir?7:13)-lift*u*u-(fir?6:2)*u*u
     twig(49,y,49+s*w,branch(1),1.1,bark)
     for(let l=0;l<2;l++)for(let i=0;i<=w;i+=.95){
      const u=i/w,x=49+s*i,yy=branch(u)+roll()*3-1
      const n=l*1.55+u*1.52+roll()*1.68-s*.47
      leaf(x,yy+(1-l)*2.3,1.2+roll()*1.35,fir?1.6+roll()*2:1.4+roll()*3.9,n,s*(fir?.83:-.28))
      leaf(x+.55*s,yy-1.6,.72,1.7,n+1,s*.55)
     }
    }
   }
  }
 })
 t.wrapS=t.wrapT=T.ClampToEdgeWrapping
 const m=new T.SpriteMaterial({map:t,alphaTest:.42});m.name=kind;return m
})
for(let side of [-1,1])for(let z of [-65,-41,-29,-14,17,32,53,79]){
 let a=z+roll()*5,x=river(a)+side*(9+roll()*1.5)
 if((side===1&&z===17)||(side===-1&&z===17))continue
 for(let i=0;i<2;i++){
  const o=new T.Sprite(sprites[1]),h=5.7+roll()*4.2,xx=x+side*roll()*2,zz=a+roll()*3
  o.scale.set(h,h,1);o.position.set(xx,H(xx,zz)+h*.48,zz);S.add(o)
 }
}
for(const o of S.children.slice()){
 if(!o.isSprite)continue
 const {x,z}=o.position,d=abs(x-river(z)),h=o.scale.y
 if(x<46&&(clearance(x,z)<.45*h||streetDist(x,z)<4.6)||x>94&&x<128&&z>-24&&z<17||x>59&&x<103&&abs(z-road(x))<5.2){S.remove(o);continue}
 const high=eased(Math.hypot((x-43)*.76,z+2),52,119)
 let j=d<14?3+Math.floor(roll()*2):roll()<.73-.58*high?(roll()>.19?(roll()>.5?0:2):1):5+Math.floor(roll()*4)
 if(h<6&&j>4&&high<.3)j=2
 if((Math.hypot(x+8,z-68)<41&&z>73)||x>72&&x<95&&z>-30&&z<-2){S.remove(o);continue}
 o.material=forest[j]
 o.scale.x=h*(j<3?.99:j<5?.79:j<7?.49:.62)
 o.position.y=H(x,z)+h*.49
}
sprites.splice(0,sprites.length,...forest)
for(const q of S.children.slice())if(q.isSprite&&Math.hypot(q.position.x-51.3,q.position.z+73.4)<7.24)S.remove(q)
// Daisies, purple clary and dry meadow grass. One batched upright quad per clump.
const herbs=tex(256,128,p=>{
 const stroke=(x,y,a,b,c,r)=>{p.lineWidth=r;p.strokeStyle=c;p.beginPath();p.moveTo(x,y);p.lineTo(a,b);p.stroke()}
 const patch=(x,y,w,h,c,a)=>{p.fillStyle=c;p.beginPath();p.ellipse(x,y,w,h,a,0,PI*2);p.fill()}
 for(let k=0;k<8;k++){
  p.save();p.translate(k%4*64,k<4?0:64);p.beginPath();p.rect(1,1,62,62);p.clip()
  for(let j=0;j<59;j++){
   const x=roll()*51+6,y=60+roll()*3
   const c=['#4d632a','#65772f','#849343','#a5ad58','#a49f4e'][j%5]
   patch(x,y-roll()*10-3,roll()*1.4+.45,4+roll()*10,c,roll()*1.3-.65)
  }
  for(let j=0;j<5+k%3;j++){
   let x=8+roll()*48,y=10+roll()*32
   stroke(31+(x-31)*.64,62,x,y,'#485a2c',1.55)
   if(k<3){
    for(let a=0;a<6;a++)patch(x+cos(a*1.047)*2.65,y+sin(a*1.047)*1.95,2.64,1.38,a>3?'#fff9da':'#e2dcb9',a*1.047)
    patch(x,y,2.15,1.75,'#dda338',0)
   }else if(k<6){
    for(let a=0;a<6;a++)patch(x+(a%2?1.5:-1.5),y+a*2.35,2.5,1.75,['#cac0fa','#aba1e2','#9881c2','#7960a5'][a%4],a%2?-.4:.4)
   }else patch(x,y,1.1,4,'#c4b261',.17)
  }
  p.restore()
 }
})
const bunches=[],flowerData=[],flowerIndices=[]
function bunch(x,z,h,k){
 if(!clearPlot(x,z,.16)||abs(x-river(z))<8.7||abs(z-ridgeZ)<10&&x>71)return
 const idx=bunches.length/3,y=H(x,z)-.06
 for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
  bunches.push(x,y,z);flowerData.push((a-.5)*h*1.19,b*h,(k%4+.02+a*.96)*.25,(1-Math.floor(k/4)+.02+b*.96)*.5)
 }
 flowerIndices.push(idx,idx+1,idx+2,idx,idx+2,idx+3)
}
for(let i=0;i<510;i++){
 let x=roll()*142-54,z=roll()*116-30
 if(i<72){z=roll()*41-8;x=lane(z)+(i%2?1:-1)*(3+roll()*1.6)}
 if(i>=120&&x<35&&z<30&&(abs(x-lane(z))<3.4||abs(z)<3||abs(z+9)<2.8))continue
 if(x>26&&abs(z-road(x))<4)continue
 let d=Math.hypot(x+8,z-68)
 if(abs(d-radius)<3.1)continue
 const k=roll()<.33?0:roll()<.46?3:6
 for(let j=0;j<2+roll()*4;j++)bunch(x+roll()*1.9-1,z+roll()*1.5-.75,.41+roll()*.51,k+Math.floor(roll()*(k===6?2:3)))
}

// Stones, reeds and wildflowers along the quiet bank
for(const [x,z,r] of [[51.32,-68.51,.35],[51.39,-68.86,.16],[51.77,-69.23,.12],[51.12,-69.02,.21],[51.51,-73.54,.24],[51.24,-73.13,.13],[51.71,-73.87,.19],[51.84,-77.87,.38],[51.65,-78.3,.19],[51.39,-78.75,.48],[51.76,-79.25,.25],[53.25,-81.43,.68],[51.6,-70.22,.081],[51.62,-72.6,.094]]){
 const stone=put(new T.DodecahedronGeometry(r,0),pebbles[Math.floor(r*132)%5],x,H(x,z)-.06,z)
 stone.rotation.set(.13,3*z,.16);stone.scale.set(1.28,.69,1)
}
for(const [x,z,r] of [[50.3,-69.02,.48],[49.56,-69.57,.45],[49.81,-72.4,.38],[49.62,-73,.4],[49.55,-73.63,.36],[49.59,-76.29,.35],[50.83,-77.46,.48],[50.24,-78.62,.52],[49.3,-81,.54],[48.1,-71.4,.4]]){
 for(let j=0;j<11;j++)bunch(x+.4*sin(j*4.52),z+.56*cos(j*4.78),r*(1.22+.37*sin(j*2.37)),[7,2,4,7,5,7,5,0,3,6,7][j])
}
for(let j=0;j<14;j++){
 const x=43.4+cos(j*.97)*2.6,z=-66-j*1.47
 if(j%3===2)continue
 const o=new T.Sprite(forest[[0,2,3,4,1,7][j%6]]),h=2.7+2.15*(1+sin(2.4*j))
 o.position.set(x,H(x,z)+h*.476,z);o.scale.set(h*.92,h,1);S.add(o)
}


const herbG=new T.BufferGeometry()
herbG.setAttribute('position',new T.Float32BufferAttribute(bunches,3))
herbG.setAttribute('blade',new T.Float32BufferAttribute(flowerData,4));herbG.setIndex(flowerIndices)
const wildflower=new T.MeshBasicMaterial({map:herbs,alphaTest:.4,side:T.DoubleSide})
wildflower.onBeforeCompile=s=>{
 s.vertexShader='attribute vec4 blade;\n'+s.vertexShader.replace('#include <uv_vertex>','vUv=blade.zw;').replace('#include <project_vertex>', 'vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);mvPosition.xy+=blade.xy;gl_Position=projectionMatrix*mvPosition;')
}
put(herbG,wildflower,0,0,0,false)
lip.visible=false

S.updateMatrixWorld()
const batches=new Map()
S.traverse(o=>{if(o.isMesh&&o.castShadow&&o.geometry.attributes.uv){
 if(!batches.has(o.material))batches.set(o.material,[])
 batches.get(o.material).push(o)}})
for(const [m,items] of batches){
 if(items.length<3)continue
 let data={position:[],normal:[],uv:[]}
 for(let o of items){
 const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld)
 for(let k in data)data[k].push(...g.attributes[k].array)
 o.parent.remove(o)}
 let g=new T.BufferGeometry()
 for(let k in data)g.setAttribute(k,new T.Float32BufferAttribute(data[k],k==='uv'?2:3))
 put(g,m,0,0,0)}
sky.scale.setScalar(2.1);C.far=910
R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true
const pair=new T.Group(),goat=new T.Group();S.add(pair);pair.add(goat)
// The profile, horn, ear, beard and eye share a single articulated
// head frame. The neck joins it to the shoulder in both postures.
function drinkingPose(small,clock,px,py,ang){
 const amount=bowAt(small,clock)
 const arch=sin(PI*amount),beat=(clock-(small?3.44:2.55))*(small?9.33:7.17)
 const breath=.5-.5*cos(beat)
 const pitch=mixV(ang,(small?.831:.796)+.012*sin(beat),amount)
 const vertical=.022*.81*(small?.56:.976)
 const dip=118+((small?.102:.11)+.028-.022*breath)/vertical
 const tip=small?38:41
 const targetY=dip-(tip*sin(pitch)+17*cos(pitch)+5.9*cos(pitch))
 const y=mixV(py,targetY,amount)
 const x=mixV(px,(small?174:177)+.59*sin(beat),amount)+(small?17:12)*arch
 return {amount,x,y,pitch}
}
function throat(tube,coat,young,s,px,py,a){
 const f=young?1:0
 tube([[107,s+10,0,2],[119,s+5-5*f,0,31-8*f,25-7*f],
 [mixV(128+f,137,a),mixV(s-12-5*f,s-3,a),0,29-8*f,22-6*f],
 [mixV(145-6*f,px-19,a),mixV(py+22-f,py-13,a),0,20-2*f,17-2*f],
 [px-3*a,py+8-9*a,0,14,13],[px+4,py+3,0,0]],coat)
}


const moveBuck=(()=>{const tau=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t;let headPart=false;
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
 if(rest){x=(front?127:54)+(near?-6:7);y=118;a=x+(front?-3+5*bow:-6);b=91+2*bow}
 const ink=near?'#201e27':'#110f1a',light=near?'#322d38':'#1a1721';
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
 const z=near?10:-10,mat=near?coat:dark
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
 o.scale.set(young?.24:.17,young?.23:.167,1);if(rest&&young)o.scale.y*=1-.9*Math.exp(-(((clock-7.68)*15)**2))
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
 const profile=(pp,m,n)=>tube(pp.map(([x,y,z,...q])=>[px+x*Math.cos(ang)-y*Math.sin(ang),py+y*Math.cos(ang)+x*Math.sin(ang),z,...q]),m,n)
 profile([[-19,5,0,0],[-14,5,0,12,11],[-4,6,0,17,15],[5,7,0,17,14],[21,11,0,13,9],[32,15,0,10,8],[39,17,0,8,7],[41,17,0,6,6],[43,17,0,0]],'buckFace',8)
 profile([[15,8,0,5],[16,16,0,7.2,5.8],[16,23,0,6.6,5],[13+wave+7*bow,31,0,4.8],[9+wave*2+15*bow,39-3*bow,0,0]],beard,5)
 for(const side of [-1,1]){
 const z=side*8
 profile([[-3,-6,z,5.6],[-6,-16,z*1.23,5.1],[-13,-23,z*1.47,4.6],[-23,-24,z*1.72,3.5],[-35,-20,z*1.98,2.6],[-44,-18,z*2.22,1.65],[-51,-20,z*2.45,.2]],horn,7)
 profile([[-7,3,z,2],[-16,6,z*2,7],[-29,10+wave*3,z*2.6,5],[-36,11+wave*4,z*3,0]],coat,5)
 eye(side,px,py,ang,false)
 }
 for(let i=0;i<4;i++)leg(i,t,h,s)
}
function youngShape(t){
 const before=sample((t+.93)%1,axis),after=sample((t+.07)%1,axis)
 const [h,s,ax,ay,theta]=rest?[55+.65*sin(clock*3.6),55+.72*sin(clock*3.6),166,21+1.2*sin(clock*3.3),.1+.074*cos(clock*2.8)]:sample(t,axis).map((v,i)=>v*.5+.25*(before[i]+after[i])),m=(h+s)/2,wave=Math.sin(t*tau)
 const px=144+(ax-166)*.75,py=ay-20+wave*3,ang=theta*.7-.13
 tube([[39,h+3,0,0],[44,h+1,0,15,12],[55,h,0,22,17],[70,h,0,24,19],[92,m+3,0,29,23],[111,m+2,0,29,22],[126,s,0,25,19],[138,s-4,0,18,14],[146,s-6,0,0]])
 tube([[57,h-5,0,1],[47,h-13,0,8],[38,h-20+wave*4,0,7],[37,h-30+wave*4,0,1]],coat,6)
 tube([[107,s+10,0,2],[119,s,0,23,18],[129,s-17,0,21,16],[139,py+21,0,18,15],[px,py+8,0,14,13],[px+4,py+3,0,0]])
 const profile=(pp,m,n)=>tube(pp.map(([x,y,z,...q])=>[px+x*Math.cos(ang)-y*Math.sin(ang),py+y*Math.cos(ang)+x*Math.sin(ang),z,...q]),m,n)
 profile([[-24,4,0,0],[-18,4,0,17,15],[-6,5,0,22,19],[5,6,0,21,18],[20,11,0,16,12],[30,15,0,11,10],[36,17,0,9,8],[38,17,0,7,7],[40,17,0,0]],'kidFace',8)
 for(const side of [-1,1]){
 const z=side*11
 profile([[-6,-10,z,6],[-9,-19,z*1.1,5],[-14,-26,z*1.22,3],[-18,-29,z*1.31,.6]],horn,7)
 profile([[-11,3,z,3],[-19,1,z*2,9],[-30,-2+wave*6,z*2.7,7],[-41,-6+wave*8+(rest?10*sin(clock*19)*exp(-(((clock-7.84)*4.5)**2)):0),z*3,1]],coat,6)
 eye(side,px,py,ang,true)

 }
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
goat.children.slice().forEach(o=>goat.remove(o))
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
 const xx=-Z*scale,yy=(118-Y)*scale*.81,zz=(X-98)*scale*.715
 if(initialized)pos.setXYZ(vertices,xx,yy,zz)
 else{
 ringPositions.push(xx,yy,zz)
 if(!skin.userData.coords)skin.userData.coords=[]
 const rad=i===8?0:i===7?24:29
 skin.userData.coords.push(...(snout&&i>=0?[(32+rad*Math.sin(a))/64,1-(32+rad*Math.cos(a))/64]:[.02,.98]))
 const aged=mat===coat||mat===beard||mat===dark
 furUV.push(...(typeof mat==="string"?(i>=0?[(32+(i===8?0:i===7?24:28)*Math.sin(a))*40/8192,1-(32+(i===8?0:i===7?24:28)*Math.cos(a))*40/8192]:[.009,.991]):mat===horn?[.93,.08+.125*i]:aged?[.06+(X-5)*.00385,.94-(Y+28)*.006]:[.02,.98]))
 const face=points[0][0]>164&&mat===dark
 const faded=mat===coat&&points[0][0]>134&&X>172
 const grizzled=mat===coat&&points[0][0]===138
 const tint=mat==="buckFace"||mat==="kidFace"?(i<4?[.21,.20,.239]:i===4?[.27,.25,.29]:[.4,.38,.40]):grizzled?[.293,.285,.319]:face?(i>1?[.16,.15,.16]:[.32,.31,.33]):faded?[.47,.463,.46]:mat===beard?[.21,.20,.23]:mat===coat?[.272,.263,.295]:mat===dark?[.105,.087,.14]:mat===hoof?[.16,.125,.102]:mat===horn?[1,.973,.825]:mat===beard?[.094,.088,.113]:mat[0]===2?[1.6,1.5,1.3]:[.79,.47,.16]
 const k=mat===horn?[.48,.83,.94,.85,.68,.54,.42][i]:(mat===coat?1.07:1)+.07*Math.sin(2.4*i+j*.5)
 ringColors.push(...tint.map(q=>q*k))
 if(i){const u=vertices,l=start+i*n+(j+1)%n;if(points[i-1][3])faces.push(u-n,u,l-n);if(r)faces.push(l-n,u,l)}
 }
 vertices++
 }
 }
}
let grazing=false,rest=false,clock=0,bow=0
function animateBuck(sh,t,dist){
 vertices=0;clock=t;rest=sh.speed===0;grazing=sh.gait==='graze'
 goatShape(rest?((t*.31%1+1)%1):dist/(scale*252)%1)
 if(!initialized){
 pos=new THREE.Float32BufferAttribute(ringPositions,3).setUsage(THREE.DynamicDrawUsage)
 geometry.setAttribute('position',pos);geometry.setAttribute('color',new THREE.Float32BufferAttribute(ringColors,3));geometry.setAttribute("uv",new THREE.Float32BufferAttribute(furUV,2));if(!geometry.attributes.uv)geometry.setAttribute("uv",new THREE.Float32BufferAttribute(skin.userData.coords,2));geometry.setIndex(faces)
 initialized=true
 }
 pos.needsUpdate=true;geometry.computeVertexNormals()
}
return animateBuck

})();
const kid=new THREE.Group();pair.add(kid);
const runKid=(()=>{const tau=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t;let headPart=false;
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
 if(rest){x=(front?127:54)+(near?-6:7);y=118;a=x+(front?-3+5*bow:-6);b=91+2*bow}
 const ink=near?'#201e27':'#110f1a',light=near?'#322d38':'#1a1721';
 let u=front?128:61,v=front?s:h;
 const gait=kidRig
 const span=rest?1:gait.meters/(.732*.715*.022*252)
 x=u+(x-u)*span;a=u+(a-u)*span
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
 const z=near?10:-10,mat=near?coat:dark
 const middle=(start+end)*.5
 const off=(u-98+(base-u-(middle-start)*252)*span)*scale*.715*.732
 const target=rest?new T.Vector3(-z*scale,0,(x-98)*scale*.715):gait.plant(middle,off,z*scale*.85)
 const gap=Math.abs(t-middle)-.5*(end-start)
 const weight=1-THREE.MathUtils.smoothstep(gap,0,.115)
 const corrX=(98+target.z/(scale*.715)-x)*weight
 const corrZ=(-target.x/scale-z)*weight
 const corrY=-target.y/(scale*.81)
 const footZ=z+corrZ
 const footY=y+corrY
 x+=corrX;fx+=corrX;fy+=corrY;a+=corrX*.64;b+=corrY*.65
 tube([[u-2,v-12,z,0],[u,v-4,z,front?8:11,7],[(u+j)*.5,(v+k)*.5,z,front?8:10,7],[j,k,z,front?8:9,7],[a,b,z+corrZ*.65,6],[fx,fy,footZ,5],[x,footY-2,footZ,3]],mat,7)
 tube([[fx-1,fy-1,footZ,1],[fx+1,fy-1,footZ,6.3],[x,footY-3,footZ,6.6],[x+3,footY-1,footZ,2]],hoof,6)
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
 kid.add(o)}
 const o=eyes[slot],u=young?13:13,v=young?6:5
 o.position.set(-side*(young?15.52:11.86)*scale,(118-py-v*Math.cos(ang)-u*Math.sin(ang))*scale*.81,(px-98+u*Math.cos(ang)-v*Math.sin(ang))*scale*.715)
 o.rotation.set(ang,-Math.PI/2+side*.535,0)
 o.scale.set(young?.24:.17,young?.23:.167,1);if(rest&&young)o.scale.y*=1-.9*Math.exp(-(((clock-7.68)*15)**2))
}
function goatShape(t){
 const [h,s,ax,ay,theta]=sample(t,axis),m=(h+s)/2,wave=Math.sin(t*tau)
 const px=160+(ax-166)*.75,py=ay-10+wave,ang=theta*.7-.13
 tube([[39,h+3,0,0],[44,h+1,0,15,12],[55,h,0,22,17],[70,h,0,24,19],[92,m+5,0,24,19],[111,m+2,0,26,22],[126,s,0,29,23],[138,s-4,0,18,14],[146,s-6,0,0]])
 tube([[57,h-5,0,1],[47,h-13,0,8],[38,h-20+wave*4,0,7],[37,h-30+wave*4,0,1]],coat,6)
 tube([[107,s+10,0,2],[119,s+5,0,31,25],[128,s-12,0,29,22],[145,py+22,0,20,17],[px,py+8,0,14,13],[px+4,py+3,0,0]])
 for(let side of [-1,1]){
 const q=side*13
 tube([[138,s-21,q,1],[135,s-13,q,10,7],[134,s+1,q,11,7],[128,s+15+wave*2,q,7,5],[121,s+27+wave*2,q,1.3]],coat,5)
 tube([[58,h-9,q,1],[57,h,q,10,7],[54,h+11,q,8,6],[47,h+19+wave*2,q,3]],coat,5)
 }
 const profile=(pp,m,n)=>tube(pp.map(([x,y,z,...q])=>[px+x*Math.cos(ang)-y*Math.sin(ang),py+y*Math.cos(ang)+x*Math.sin(ang),z,...q]),m,n)
 profile([[-19,5,0,0],[-14,5,0,12,11],[-4,6,0,17,15],[5,7,0,17,14],[21,11,0,13,9],[32,15,0,10,8],[39,17,0,8,7],[41,17,0,6,6],[43,17,0,0]],'buckFace',8)
 profile([[15,8,0,5],[16,16,0,7.2,5.8],[16,23,0,6.6,5],[13+wave,31,0,4.8],[9+wave*2,39,0,0]],beard,5)
 for(const side of [-1,1]){
 const z=side*8
 profile([[-3,-6,z,5.6],[-6,-16,z*1.23,5.1],[-13,-23,z*1.47,4.6],[-23,-24,z*1.72,3.5],[-35,-20,z*1.98,2.6],[-44,-18,z*2.22,1.65],[-51,-20,z*2.45,.2]],horn,7)
 profile([[-7,3,z,2],[-16,6,z*2,7],[-29,10+wave*3,z*2.6,5],[-36,11+wave*4,z*3,0]],coat,5)
 eye(side,px,py,ang,false)
 }
 for(let i=0;i<4;i++)leg(i,t,h,s)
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
 const profile=(pp,m,n)=>tube(pp.map(([x,y,z,...q])=>[px+x*Math.cos(ang)-y*Math.sin(ang),py+y*Math.cos(ang)+x*Math.sin(ang),z,...q]),m,n)
 profile([[-24,4,0,0],[-18,4,0,17,15],[-6,5,0,22,19],[5,6,0,21,18],[20,11,0,16,12],[30,15,0,11,10],[36,17,0,9,8],[38,17,0,7,7],[40,17,0,0]],'kidFace',8)
 for(const side of [-1,1]){
 const z=side*11
 profile([[-6,-10,z,6],[-9,-19,z*1.1,5],[-14,-26,z*1.22,3],[-18,-29,z*1.31,.6]],horn,7)
 profile([[-11,3,z,3],[-19,1,z*2,9],[-30,-2+wave*6,z*2.7,7],[-41,-6+wave*8+(rest?10*sin(clock*19)*exp(-(((clock-7.84)*4.5)**2)):0),z*3,1]],coat,6)
 eye(side,px,py,ang,true)

 }
 for(let i=0;i<4;i++)leg(i,t,h,s)
}
// Capra ring mesh. Keep the original rig's longitudinal, vertical and lateral axes.
const scale=.022, ringPositions=[],ringColors=[],faces=[]
let vertices=0,initialized=false,geometry=new THREE.BufferGeometry(),pos
const skin=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})
const buck=new THREE.Mesh(geometry,skin)
buck.frustumCulled=false
kid.children.slice().forEach(o=>kid.remove(o))
kid.add(buck)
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
 const xx=-Z*scale,yy=(118-Y)*scale*.81,zz=(X-98)*scale*.715
 if(initialized)pos.setXYZ(vertices,xx,yy,zz)
 else{
 ringPositions.push(xx,yy,zz)
 if(!skin.userData.coords)skin.userData.coords=[]
 const rad=i===8?0:i===7?24:29
 skin.userData.coords.push(...(snout&&i>=0?[(32+rad*Math.sin(a))/64,1-(32+rad*Math.cos(a))/64]:[.02,.98]))
 const tint=mat==="kidFace"?(i<4?[.252,.215,.264]:i===4?[.285,.255,.295]:[.36,.32,.36]):mat===coat?[.252,.215,.264]:mat===dark?[.105,.087,.14]:mat===hoof?[.16,.125,.102]:mat===horn?[1,.973,.825]:mat===beard?[.094,.088,.113]:mat[0]===2?[1.6,1.5,1.3]:[.79,.47,.16]
 const k=mat===horn?[.48,.83,.94,.85,.68,.54,.42][i]:(mat===coat?1.07:1)+.07*Math.sin(2.4*i+j*.5)
 ringColors.push(...tint.map(q=>q*k))
 if(i){const u=vertices,l=start+i*n+(j+1)%n;if(points[i-1][3])faces.push(u-n,u,l-n);if(r)faces.push(l-n,u,l)}
 }
 vertices++
 }
 }
}
let grazing=false,rest=false,clock=0,bow=0
function animateBuck(sh,t,dist){
 vertices=0;clock=t;rest=sh.speed===0;grazing=sh.gait==='graze'
 youngShape(rest?((t*.31%1+1)%1):dist/(scale*252)%1)
 if(!initialized){
 pos=new THREE.Float32BufferAttribute(ringPositions,3).setUsage(THREE.DynamicDrawUsage)
 geometry.setAttribute('position',pos);geometry.setAttribute('color',new THREE.Float32BufferAttribute(ringColors,3));if(!geometry.attributes.uv)geometry.setAttribute("uv",new THREE.Float32BufferAttribute(skin.userData.coords,2));geometry.setIndex(faces)
 initialized=true
 }
 pos.needsUpdate=true;geometry.computeVertexNormals()
}
return animateBuck

})();

const blob=new T.MeshBasicMaterial({map:shadeMap,transparent:true,depthWrite:false})
function shade(w,h){let s=new T.Mesh(new T.PlaneGeometry(w,h),blob);s.rotation.x=-PI/2;pair.add(s);return s}
const adultShade=shade(2.64,1.16),kidShade=shade(1.6,.88)
function animals(lt){
 const sh={speed:1},phase=(lt/.8)%6
 moveBuck(sh,lt,phase*.022*252)
 goat.scale.set(1.18,1.22,1.22);goat.position.set(1,0,-.8);goat.rotation.y=PI/2
 const track=u=>{
 const a=u*Math.PI/3
 return {x:u*stride-1.23+.26*Math.sin(a)+.095*Math.sin(3*a-.6),
 z:1.07+.48*Math.sin(2*a+.12)+.25*Math.sin(3*a-1.15)+.11*Math.cos(5*a+.1)}
}
const N=720
if(!pathArc){
 const ar=[0]
 for(let i=1;i<=N;i++){
 const p=track((i-1)*6/N),q=track(i*6/N)
 ar.push(ar[i-1]+Math.hypot(q.x-p.x,q.z-p.z))
 }
 pathArc=ar
}
const ar=pathArc,meters=ar[N]/14,idxArc=phase*N/6,lo=Math.floor(idxArc)
const childStep=.39+(ar[lo]+(idxArc-lo)*(ar[lo+1]-ar[lo]))/meters
const pose=u=>{
 const p=track(u),a=track(u-.01),b=track(u+.01)
 const vx=(b.x-a.x)*50,vz=(b.z-a.z)*50
 const lateral=22500*((b.z+a.z-2*p.z)*vx-(b.x+a.x-2*p.x)*vz)/Math.hypot(vx,vz)
 return {...p,yaw:Math.atan2(vx,vz),bank:.128*Math.tanh(lateral/5.6)}
}
const at=pose(phase),bank=pose(phase+.057).bank
kid.scale.set(.85,.70,.732)
kid.position.set(at.x-stride*phase,0,at.z)
kid.rotation.set(0,at.yaw,bank,'YXZ')
kidRig={meters,childStep,bank,plant(mid,offset,side){
 const fraction=(Math.floor(childStep)+mid-.39)/14,lap=Math.floor(fraction),d=(fraction-lap)*ar[N]
 let l=0,r=N
 while(r-l>1){let m=(r+l)>>1;if(ar[m]<d)l=m;else r=m}
 const center=pose(6*(lap+(l+(d-ar[l])/(ar[r]-ar[l]))/N))
 const dx=center.x-at.x+offset*Math.sin(center.yaw)-side*Math.cos(center.yaw)
 const dz=center.z-at.z+offset*Math.cos(center.yaw)+side*Math.sin(center.yaw)
 return new THREE.Vector3(dx,0,dz).applyQuaternion(kid.quaternion.clone().invert()).divide(kid.scale)
}}
runKid(sh,lt,childStep*.022*252)


 adultShade.position.set(1,.02,-.8);kidShade.position.set(kid.position.x,.02,kid.position.z)
 const a=lt*PI/15
 pair.position.set(-8+radius*sin(a),.096,68+radius*cos(a));pair.rotation.y=a
}

// Twilight painted on the sky drum. Make the moon an angular disc fixed to
// a world bearing, so it stays in place when the camera leaves its dolly.
const nightSky=tex(2048,512,(p,w,h)=>{
 const grad=p.createLinearGradient(0,126,0,270)
 ;['#141334','#252052','#493775','#83568b','#dda28e'].forEach((v,i)=>grad.addColorStop(i*.25,v))
 p.fillStyle=grad;p.fillRect(0,0,w,h)
 for(let i=0;i<430;i++){
  let x=rand()*w,y=rand()*194+49
  p.fillStyle='rgba(250,226,195,'+(.22+rand()*.54)+')'
  p.fillRect(x,y,rand()*1.65+1,.62)}
 for(let i=0;i<93;i++){
  const x=rand()*w,y=rand()*91+163
  for(let j=0;j<12;j++){
   p.fillStyle=j<6?'#e3adc40c':'#36286113'
   p.beginPath()
   p.ellipse(x+rand()*94,y+rand()*6,9+rand()*36,rand()*2.7+.5,.008*sin(x),0,PI*2);p.fill()}}
 const bits=p.getImageData(0,0,w,h)
 for(let i=0;i<bits.data.length;i+=4){
  const d=rand()*5-2.5
  for(let k=0;k<3;k++)bits.data[i+k]+=d}
 p.putImageData(bits,0,0)
})
nightSky.wrapT=T.ClampToEdgeWrapping
const moonTexture=tex(384,384,(p,w,h)=>{
 p.translate(192,192)
 const glow=p.createRadialGradient(0,0,64,0,0,191)
 ;[[0,'#ffe8ae9a'],[.1,'#fff4c953'],[.34,'#ffdd912b'],[1,'#ffcfb400']].forEach(([a,v])=>glow.addColorStop(a,v))
 p.fillStyle=glow;p.fillRect(-192,-192,384,384)
 p.beginPath();p.arc(0,0,64,0,PI*2);p.clip()
 const g=p.createLinearGradient(10,-64,-12,64)
 g.addColorStop(0,'#fffee4');g.addColorStop(.7,'#fff1bd');g.addColorStop(1,'#edbf9b')
 p.fillStyle=g;p.fillRect(-64,-64,128,128)
 for(const [x,y,r] of [[-32,-20,15],[-7,-39,7],[30,12,12],[-40,14,5],[39,-3,4],[-54,-9,3],[-29,-41,3]]){
  const d=p.createRadialGradient(x,y,0,x,y,r*1.1)
  d.addColorStop(0,'#c6977364');d.addColorStop(.7,'#dbb58261');d.addColorStop(1,'#d6b79500')
  p.fillStyle=d;p.fillRect(x-2*r,y-2*r,4*r,4*r)
  p.beginPath();p.arc(x,y,r*.88,.16,2.85);p.strokeStyle='#fffee39d';p.lineWidth=1.6;p.stroke()
 }
 for(let i=0;i<1300;i++){
  p.fillStyle=rand()<.5?'#fcfac915':'#bb87500b';p.fillRect(rand()*128-64,rand()*128-64,2,2)}
})
moonTexture.wrapS=moonTexture.wrapT=T.ClampToEdgeWrapping
const moonDirection=new T.Vector3(-.359,.418,1).normalize()
const moon=put(new T.PlaneGeometry(296,296),new T.MeshBasicMaterial({map:moonTexture,transparent:true,fog:false,depthWrite:false}),0,0,0,false)
moon.lookAt(moonDirection.clone().negate());moon.renderOrder=-2
const hemi=S.children.find(o=>o.isHemisphereLight)
let night=false,cinema=false,onRidge=false
const tintNight=[0x5d5886,0x585181,0x55547a]
function lighting(value){
 night=value
 sky.material.map=value?nightSky:skyTex
 S.background.set(value?0x141334:0x282345)
 S.fog.color.set(value?0x926c9f:fog)
 sun.color.set(value?0x6163c4:0xffdab1);sun.intensity=value?.28:.93
 hemi.color.set(value?0x969cf7:0xd5d2ff);hemi.groundColor.set(value?0x493b67:0xa07e96);hemi.intensity=value?.34:.84
 ranges.forEach((m,i)=>m.color.set(value?tintNight[i]:0xffffff))
 mats[[0x8b9236,'grass',102,88].join()].color.set(value?0x7566ac:0xb6b5b0)
 wildflower.color.set(value?0x534f74:0xffffff);sprites.forEach(m=>m.color.set(value?0x43405c:0xffffff))
 moon.visible=lip.visible=value


}
const span=62
const returnPath=new T.CurvePath()
function bend(...points){returnPath.add(new T.CubicBezierCurve3(...points.map(([x,z])=>new T.Vector3(x,0,z))))}
bend([81,ridgeZ],[75,ridgeZ],[70,66],[82,71])
bend([82,71],[94,76],[134,80],[145,70])
bend([145,70],[152.7,63],[148,ridgeZ],[143,ridgeZ])
// Keep billboard foliage outside the return lane as well as the visible crest.
const returnSamples=returnPath.getSpacedPoints(140)
for(const o of S.children.slice()){
 if(o.isSprite&&o.position.z>50&&returnSamples.some(v=>Math.hypot(v.x-o.position.x,v.z-o.position.z)<2+o.scale.x*.4))S.remove(o)
}
const lengthRatio=1+returnPath.getLength()/span
function onTrack(t){
 if(t>=0&&t<=1){
  const u=t*span-span/2
  return new T.Vector3(ridgeX-u,crest(u),ridgeZ)
 }
 const at=returnPath.getPoint((t>1?t-1:t+lengthRatio-1)/(lengthRatio-1))
 at.y=H(at.x,at.z)
 return at
}
let elapsed=0
// Original title lettering.
const wordmark=(()=>{
const canvas=document.createElement('canvas')
canvas.width=2080;canvas.height=1000
const p=canvas.getContext('2d',{willReadFrequently:true})
p.scale(2,2);p.lineJoin='round'
function gradient(x,y,u,v,pal){
 const g=p.createLinearGradient(x,y,u,v)
 pal.split(' ').forEach((c,i,a)=>g.addColorStop(i/(a.length-1),'#'+c));return g
}
const steel=gradient(-172,-125,158,125,'243045 95abc8 f0f9fc 617693 21304b 0b1428 607ca2 d2deed 3a4865')
const gold=gradient(-122,-85,52,122,'825228 fdc35c fff5ac ce7931 723b20 ffc361')
const blue=gradient(-70,-126,97,156,'080738 372ab3 160f87 09094d 070f36')
function draw(s,c,b,w){
 let q=typeof s==='string'?new Path2D(s):s
 p.fillStyle=c;p.fill(q,'evenodd')
 if(b){p.strokeStyle=b;p.lineWidth=w||1;p.stroke(q)}
}
function poly(a,c,b,w){draw('M'+a.join(' ')+'Z',c,b,w)}
function disc(x,y,r,c,col,line){const q=new Path2D;q.arc(x,y,r,0,7);draw(q,c,col,line)}
function gem(x,y,s){
 p.save();p.translate(x,y);p.scale(s,s)
 poly([-12,0,0,-19,13,0,0,18],gold,'#2c1937',2)
 poly([0,0,-12,0,0,-19],'#fff8b0')
 poly([0,0,13,0,0,18],'#985020')
 p.restore()
}
function star(x,y,r){
 p.save();p.translate(x,y)
 for(let k=0;k<8;k++){
  const h=k%2?.62*r:r
  poly([0,0,-.16*r,-.31*r,0,-h,.16*r,-.31*r],k%2?'#ffce58':'#ffed9c','#713535',.75)
  poly([0,0,.16*r,-.31*r,0,-h],'#c57c37')
  p.rotate(Math.PI/4)
 }
 p.restore()
}
star(272,357,33)
const chars={
 S:[141,'M133 0 L127 59 Q88 2 55 22 Q25 44 85 72 C188 115 132 210 58 199 Q36 196 16 191 L2 201 6 136 Q45 197 91 171 Q120 152 65 127 C-35 82 4 -11 77 2 L117 9Z'],
 Z:[141,'M15 0 H143 L48 178 H93 L142 139 130 200 H-2 L92 21 H49 L1 56Z'],
 K:[145,'M1 0 H66 L49 16 V93 L108 16 93 0 H149 L127 18 78 82 133 184 151 200 H82 L94 184 53 110 49 115 49 184 65 200 H0 L15 184 V16Z'],
 L:[113,'M0 0 H69 L51 16 V180 H77 L113 128 108 200 H0 L16 184 V16Z'],
 A:[148,'M43 0 H87 L136 183 152 200 H83 L97 183 88 151 H37 L28 183 44 200 H-3 L12 183 57 16Z M63 41 L39 131 H86Z'],
 R:[142,'M0 0 H68 C145 -4 153 88 89 103 L131 185 148 200 H94 L50 108 V184 L65 200 H0 L15 184 V16Z M50 17 V91 C110 97 110 13 50 17Z']
}
function initial(letter,x,y,w,h,tilt=0){
 const [cw,d]=chars[letter],f=w/cw
 p.save();p.translate(x,y);p.transform(f,0,tilt,h/200,0,0)
 const q=new Path2D(d)
 p.shadowColor='#000000db';p.shadowBlur=13;p.shadowOffsetY=10
 draw(q,'#510012','#290414',6)
 p.shadowColor='transparent'
 p.save();p.translate(3,5);draw(q,'#580010','#3d0010',4);p.restore()
 draw(q,gradient(30,0,58,200,'ff1140 f50924 e90013 cf000b b60009 9a0008'),'#690015',2)
 p.save();p.clip(q,'evenodd')
 for(const [a,b,col] of [[-5,-5,'#700016'],[5,5,'#ff90a3']]){
  p.save();p.translate(a,b)
  const edge=new Path2D();edge.rect(-90,-90,360,400);edge.addPath(q)
  draw(edge,a<0?gradient(0,0,0,200,'bf0028 820517 71000d 5e000b'):gradient(6,0,121,181,'ff3962 ffe9f1 ff79a2 ff3c66 ffe3ec'))
  p.restore()
 }
 p.strokeStyle='#ff62754f';p.lineWidth=1.4;p.stroke(q)
 if(letter==='Z'&&h>228){
  poly([111,25,90,78,82,84], '#ff9bae')
  poly([66,117,42,170,57,126],'#66041d')
  poly([65,100,79,92,74,104,63,110],'#5c0015')
  poly([63,110,74,104,70,110],'#ff8c98')
 }
 p.restore();p.restore()
}
function row(str,x,y,w,h){
 const width=Array.from(str).reduce((s,c)=>s+chars[c][0],0)
 for(let c of str){
   const z=chars[c][0]*w/width
   initial(c,x,y,z,h);x+=z
 }
}
function top(x,y,w,size,fill){
 p.save();p.font='bold '+size+'px "Times New Roman",serif'
 p.letterSpacing='4px'
 p.translate(x,y);p.scale(w/p.measureText('MATTHEW').width,1)
 p.shadowColor='#07020e';p.shadowBlur=8;p.shadowOffsetY=4
 p.lineWidth=2.6;p.strokeStyle='#18071a';p.strokeText('MATTHEW',0,0)
 p.fillStyle=fill;p.shadowColor='transparent';p.fillText('MATTHEW',0,0);p.restore()
}

 initial('S',31,165,133,191)
 row('KLARZ',352,165,641,191)
 initial('Z',125,109,257,298,-.04)
 top(454,150,519,68,'#ffdf9d')
return canvas
})()

// A low-resolution glow field cut from the actual lettering. The lit rim stays
// in register; two softly scrolling noise layers carry the wisps upward.

const ember=(()=>{
 const w=224,h=130,c=document.createElement('canvas');c.width=w;c.height=h
 const g=c.getContext('2d',{willReadFrequently:true}),img=g.createImageData(w,h),rgba=img.data
 g.drawImage(wordmark,26.5,31,171,82.2)
 const alpha=g.getImageData(0,0,w,h).data
 const silhouette=Float32Array.from({length:w*h},(_,i)=>eased(alpha[i*4+3],116,220))
 function spread(src,n){
  const a=new Float32Array(w*h),b=new Float32Array(w*h)
  for(let pass=0;pass<n;pass++){
   for(let k=w+1;k<w*(h-1)-1;k++)a[k]=.25*(src[k-1]+src[k+1]+2*src[k])
   for(let k=w+1;k<w*(h-1)-1;k++)b[k]=.25*(a[k-w]+a[k+w]+2*a[k])
   src=b
  }
  return b
 }
 const thin=spread(silhouette,4),body=spread(silhouette,23),bloom=spread(silhouette,116)
 const up=new Float32Array(w*h)
 for(let k=w*(h-1)-1;k>=0;k--)up[k]=Math.max(body[k],up[k+w]*.904)
 const indices=[]
 for(let k=3*w;k<(h-4)*w;k++)if(up[k]+bloom[k]>.018&&silhouette[k]<1)indices.push(k)
 let seed=8317
 const values=Float32Array.from({length:4096},()=>((seed=seed*16807%2147483647)/1073741824)-1)
 function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y)
  let f=x-i,r=y-j
  f=f*f*(3-2*f);r=r*r*(3-2*r)
  const a=(j&63)*64,b=((j+1)&63)*64,v=i&63,u=(i+1)&63
  return (1-r)*(values[a+v]*(1-f)+values[a+u]*f)+r*(values[b+v]*(1-f)+values[b+u]*f)
 }
 function paint(t){
  const s=t*64/(musicLength*.086)
  for(const k of indices){
   const x=k%w,y=(k/w)|0
   const wave=noise(x*.126,(y+s)*.086)
   const fold=noise(x*.26+.55*wave,y*.155+s*.086*3)
   const wisp=.68*wave+.32*fold
   const bright=thin[k]*1.33+body[k]*.58
   const core=Math.min(1,bright*(1.17+.22*fold)+.26*up[k])
   const heat=up[k]*(.86+wisp*.98)
   const flame=eased(heat,.105,.52)
   const a=Math.min(.98,bright*.85+.24*bloom[k]+flame*.76)
   const j=k*4
   rgba[j]=255;rgba[j+1]=112+121*core+26*flame;rgba[j+2]=37+149*core+9*flame;rgba[j+3]=a*255
  }
  g.putImageData(img,0,0)
  return c
 }
 return paint
})()
const logoCtx = document.getElementById('brand').getContext('2d')
function titlePaint(t) {
 if (document.body.classList.contains('clean')) return
 logoCtx.clearRect(0,0,448,260)
 logoCtx.drawImage(ember(t),0,0,448,260)
 logoCtx.drawImage(wordmark,53,62,342,164.4)
}
const cv=R.domElement,out=document.querySelector('#movie'),ctx=out.getContext('2d')
R.setSize(720,405);R.setClearColor(0x110d21)
const scenes=['Moon','Meadow','Village','Bridge','Bran','Nightfall']
const times=[0,8.55,15.55,22.55,29.55,36.55,56.75]
const musicLength=54.2, runtime=times.at(-1), rejoin=runtime-musicLength
let shot=-1
function cam(x,y,z,a,b,c,f=53){C.position.set(x,y,z);C.lookAt(a,b,c);C.fov=f}
function deck(x,z){
 if(x>=40.25&&x<=63.7&&abs(z-1)<2.95)return .16+1.24*sin((x-40.5)*PI/22.95)
 return H(x,z)+.105
}

// Rebuild the pose each frame, then solve only the lower limbs against the
// local slope. A small fraction of the rise passes into the spine.
function settle(o,shadow,x,z,dx,dz,surface){
 const h=surface(x,z)
 const k=Math.atan2(surface(x+dx*.74,z+dz*.74)-surface(x-dx*.74,z-dz*.74),1.48)
 const pitch=.053*Math.tanh(k*4.65)
 const g=o.children[0].geometry,a=g.attributes.position
 for(let v=0;v<a.count;v++){
  const y=a.getY(v),w=eased(y,.10,1.13)
  const follow=(1-w)*Math.tan(k)+w*pitch
  a.setY(v,y+a.getZ(v)*follow*o.scale.z/o.scale.y)
 }
 a.needsUpdate=true;g.computeVertexNormals()
 o.position.y=h;shadow.position.y=h+.022
 const yaw=o.rotation.y-PI/2
 shadow.rotation.set(-PI/2,yaw,k,'YZX')
}
function stepRoad(x,z,dx,dz){
 pair.position.set(x,0,z);pair.rotation.set(0,Math.atan2(-dz,dx),0)
 pair.updateMatrixWorld(true)
 for(const [o,shadow] of [[goat,adultShade],[kid,kidShade]]){
  const p=pair.localToWorld(o.position.clone())
  settle(o,shadow,p.x,p.z,dx,dz,deck)
 }
}
function moonlit(u){
 const a=31-62*u
 pair.rotation.set(0,0,0);pair.position.set(ridgeX-a,0,ridgeZ)
 goat.position.set(0,0,0);goat.rotation.y=PI/2
 adultShade.position.set(0,.02,0)
 settle(goat,adultShade,ridgeX-a,ridgeZ,1,0,x=>crest(ridgeX-x)+.028)
 const x=ridgeX-.375*a,y=crest(a)-6.69
 cam(x,y,ridgeZ-29,x,y+29*.436,ridgeZ,36)
}

const descent=9.0
const takeLength=()=>descent+8.2
function bowAt(small,t){
 // Local cycles keep the animal animation independent of the light.
 if(small) return eased(t,1.68,3.44)*(1-eased(t,6.69,7.83))
   +eased(t,9.24,10.84)*(1-eased(t,14.39,15.58))
   +eased(t,18.19,19.9)
 return eased(t,.68,2.55)*(1-.147*(eased(t,4.32,4.69)-eased(t,4.78,5.165)))
   *(1-eased(t,8.59,10.12)+eased(t,11.29,13.22))*(1-eased(t,18.5,20.18))
}
function submerged(small,t){return eased(bowAt(small,t),.945,.999)}
let hand=62
const toss=()=>((hand=hand*16807%2147483647)/2147483647)


// Very small rings at actual lip contact. Each ripple stays behind and
// moves downstream after the goat lifts its head.
const ringsAtWater=new T.Group()
S.add(ringsAtWater)
const ringMap=tex(64,64,(p)=>{
 for(let i=0;i<5;i++){
  p.strokeStyle=['#2c5c6188','#fffad9da','#ffffddc7','#c7f4e891','#47757688'][i]
  p.lineWidth=i===1?3.34:2.35
  p.beginPath()
  for(let j=0;j<=70;j++){
   const a=2*PI*j/70,r=25+i+.63*sin(a*3)+.85*cos(5*a)
   p.lineTo(32+r*cos(a),32+r*sin(a))
  }
  p.stroke()
 }
})
function wavelet(){
 const q=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:ringMap,transparent:true,depthWrite:false,side:T.DoubleSide}))
 q.renderOrder=4;q.rotation.x=-PI/2;ringsAtWater.add(q);return q
}
function puddleShadow(){
 const q=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:shadeMap,transparent:true,depthWrite:false,color:0x30223d}))
 q.rotation.x=-PI/2;q.material.opacity=.74;q.renderOrder=2;ringsAtWater.add(q);return q
}
const sips=[{o:goat,x:50.86,z:-75.76,yaw:1.59,shade:adultShade,begin:2.5,period:.88,finish:8.55,reach:1.62},
 {o:kid,x:51.27,z:-71.28,yaw:1.69,shade:kidShade,begin:3.38,period:.674,finish:6.76,reach:1.13}].map(q=>({...q,contactShade:puddleShadow(),muzzleShade:puddleShadow(),ripples:[wavelet(),wavelet()]}))
function stillBank(u,t){
 const sh={speed:0}
 moveBuck(sh,t,0);runKid(sh,t,0)
 pair.position.set(0,0,0);pair.rotation.set(0,0,0)
 for(const {o,x,z,yaw,shade,begin,period,finish,reach,contactShade,muzzleShade,ripples} of sips){
  const h=o===kid?-1.288:-1.28
  o.position.set(x,h,z);o.rotation.set(0,yaw,0)
  shade.position.set(x,h+.012,z);shade.rotation.set(-PI/2,yaw-PI/2,0,'YXZ')
  shade.scale.set(1.02,1.24,1)
  contactShade.position.set(x-.06,-1.285,z);contactShade.scale.set(reach*1.73,reach*.915,1)
  muzzleShade.position.set(x+(o===kid?.77:1.4),-1.377,z+cos(yaw)*(o===kid?.77:1.4));muzzleShade.scale.set(reach*.62,reach*.69,1);muzzleShade.material.opacity=.41*submerged(o===kid,t)
  const step=(t-begin)/period
  ripples.forEach((r,k)=>{
   const pulse=Math.floor((step-k)/2)*2+k,birth=begin+pulse*period
   const a=(t-birth)/(period*2)
   r.visible=pulse>=0&&bowAt(o===kid,birth)>.982
   if(r.visible){
    const child=o===kid,sz=reach*(.13+1.2*a)
    const contact=(child?.5856:.976)*.022*.715*(child?83.8:91.3)
    r.position.set(x+sin(yaw)*contact,-1.375,z+cos(yaw)*contact+.12*a)
    r.scale.set(sz,sz*(1+.2*a),1)
    r.material.opacity=1.36*(1-a)**.68*eased(a,0,.083)
   }
  })
 }
 const s=eased(u,0,.806),tilt=eased(u,.04,.91)
 const a=1.91+.61*tilt,r=16.5-7.22*s-.37*tilt
 const x=51.49,z=-73.58
 const height=17.9*(1-s)**1.2+.22-.69*tilt
 const pitch=Math.atan2(height+.79,r)-.157-.034*tilt
 cam(x+r*sin(a),height,z-r*cos(a),x,height-r*Math.tan(pitch),z,50-5*tilt)
}


// Reflect the rig and backdrop from a second camera below the water plane.
const daylightFlow=flowMat.clone()
daylightFlow.uniforms=Object.assign({},flowMat.uniforms)
const mirrorCamera=C.clone(),mirrorRT=new T.WebGLRenderTarget(512,288,{depthBuffer:true})
mirrorCamera.layers.set(2)
animals(0)
for(const object of [goat,kid,sky,moon,sun,hemi,...S.children.filter(q=>q.isSprite&&q.position.distanceTo(new T.Vector3(51,0,-73))>31)])object.traverse(q=>q.layers.enable(2))
const mirrorUniforms={lookingGlass:{value:mirrorRT.texture},strength:{value:.46},seconds:{value:0},contacts:{value:new T.Vector2(0,0)}}
Object.assign(flowMat.uniforms,mirrorUniforms)
flowMat.vertexShader='varying vec2 planeXZ;\n'+flowMat.vertexShader.replace('riverUV=vec2','planeXZ=position.xz;riverUV=vec2')
flowMat.fragmentShader='varying vec2 planeXZ;uniform sampler2D lookingGlass;uniform float strength,seconds;uniform vec2 contacts;\n'+flowMat.fragmentShader.replace(/gl_FragColor=vec4\(c,clamp.*;/,`
 vec2 q=gl_FragCoord.xy/vec2(720.,405.);
 vec2 uv=vec2(q.x,1.-q.y);
 vec2 drift=vec2(.0029*(b.r-.45),.009*(a.g-.54)+.002*sin(p.y*16.+time*3.));
 float ring=0.;
 float shine=0.;
 for(int i=0;i<2;i++){
  vec2 site=i==0?vec2(52.26,-75.79):vec2(52.04,-71.37);
  float dist=length(planeXZ-site);
  float onset=i==0?2.5:3.4;
  float phase=seconds-onset;
  float weight=smoothstep(0.,.12,phase)*(1.-smoothstep(1.2,2.4,dist))*(i==0?contacts.x:contacts.y);
  ring+=sin(dist*19.-phase*17.)*weight*.023*smoothstep(dist-.19,dist+.08,phase*2.25);
 }
 uv+=drift*1.86+vec2(.25,1.)*ring;
 vec3 surfaceColor=texture2D(lookingGlass,clamp(uv,.002,.998)).rgb;
 float darkness=1.-smoothstep(.18,.36,dot(surfaceColor,vec3(.299,.587,.114)));
 float focus=0.;
 float blend=clamp(strength+darkness*(.13+.05*focus),0.,.95);
 vec3 reflected=mix(surfaceColor*vec3(.68,.835,.88)+vec3(.026,.063,.072), min(vec3(1.),surfaceColor*1.15+vec3(.019,.022,.03)),darkness);

 {float gleam=smoothstep(.55,.91,surfaceColor.r)*smoothstep(.48,.78,surfaceColor.g);blend+=.38*gleam;reflected*=vec3(1.+.44*gleam,1.+.17*gleam,1.);}vec3 result=mix(c,reflected,blend)+vec3(.58,.83,.85)*shine;
 result+=vec3(.072,.09,.097)*ripple*(1.-.54*darkness);
 gl_FragColor=vec4(result,clamp(.74+.16*focus+.11*darkness-.04*bank+.085*ripple,.61,.99));
`)
function mirror(t){
 const mc=mirrorCamera
 mc.fov=C.fov;mc.near=C.near;mc.far=C.far;mc.aspect=C.aspect;mc.updateProjectionMatrix()
 mc.position.copy(C.position);mc.position.y=-2.78-C.position.y
 const dir=C.getWorldDirection(new T.Vector3());dir.y*=-1
 mc.lookAt(dir.add(mc.position))
 sky.position.copy(mc.position)
 mirrorUniforms.strength.value=.52
 mirrorUniforms.seconds.value=t;mirrorUniforms.contacts.value.set(submerged(false,t),submerged(true,t))
 R.setRenderTarget(mirrorRT);R.render(S,mc);R.setRenderTarget(null)
 sky.position.copy(C.position)
}


const emberDisk=tex(128,128,p=>{
 const g=p.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#fff5a4');g.addColorStop(.225,'#ffe18e');g.addColorStop(.24,'#ffae6077');g.addColorStop(.58,'#ff903639');g.addColorStop(1,'#ff9e3100')
 p.fillStyle=g;p.fillRect(0,0,128,128)
})
const sunDisc=new T.Mesh(new T.PlaneGeometry(94,94),new T.MeshBasicMaterial({map:emberDisk,transparent:true,depthWrite:false,fog:false}))
sunDisc.renderOrder=-2;sunDisc.layers.enable(2);S.add(sunDisc)
const stars={value:0}
sky.material.onBeforeCompile=shader=>{
 shader.uniforms.duskAmount=stars
 shader.uniforms.duskMap={value:nightSky}
 shader.fragmentShader='uniform float duskAmount;uniform sampler2D duskMap;\n'+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(duskMap,vUv).rgb,duskAmount);')
}
const fireflies=new T.Group();S.add(fireflies)
const shine=tex(32,32,p=>{
 const g=p.createRadialGradient(16,16,1,16,16,16)
 g.addColorStop(0,'#ffffdb');g.addColorStop(.19,'#fff8b5ee');g.addColorStop(.28,'#ffe97488');g.addColorStop(1,'#ffd26800')
 p.fillStyle=g;p.fillRect(0,0,32,32)
})
for(let i=0;i<53;i++){
 const b=new T.Sprite(new T.SpriteMaterial({map:shine,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 b.userData={x:43+13*toss(),z:-85+16*toss(),y:-1.12+3.8*toss(),s:.10+.26*toss(),u:6.28*toss()}
 b.renderOrder=5;fireflies.add(b)
}
const eveningTint=(m,day,end,a)=>m.set(day).lerp(new T.Color(end),a)
function sundown(t){
 let a=eased(t,.23,descent+4.32)
 const orange=sin(a*PI)
 stars.value=a;fireflies.visible=true
 sun.intensity=.93-.69*a;hemi.intensity=.84-.36*a
 eveningTint(sun.color,0xffdab1,0x827ccc,a);sun.color.lerp(new T.Color(0xff913e),.89*orange)
 eveningTint(hemi.color,0xd5d2ff,0x7b73c1,a)
 eveningTint(hemi.groundColor,0xa07e96,0x473566,a)
 eveningTint(S.fog.color,fog,0x736092,a)
 ranges.forEach((m,i)=>eveningTint(m.color,0xffffff,[0x655192,0x60507c,0x564769][i],a))
 sprites.forEach(m=>eveningTint(m.color,0xffffff,0x414176,a))
 eveningTint(wildflower.color,0xffffff,0x73659b,a)
 eveningTint(fieldMat.color,0xb6b5b0,0xc4b5d6,a)
 moon.visible=true;moon.material.opacity=eased(t,descent-.66,descent+2.88)
 fireflies.children.forEach((o,i)=>{
  const {x,y,z,s,u}=o.userData
  const flash=(.5+.5*sin(t*(2.3+.27*(i%6))+i*2.54))**2
  o.position.set(x+.4*sin(t*.91+u)+.1*sin(t*2+i),y+.39*sin(t*1.3+i),z+.45*cos(t*1.5+u))
  o.scale.setScalar(s*(.84+.19*flash))
  o.material.opacity=(.1+.85*flash)*eased(a,.32,.8)
 })
}
function skyBody(t){
 const d=C.getWorldDirection(new T.Vector3()),right=new T.Vector3().crossVectors(d,C.up).normalize()
 const st=eased(t,descent-.6,descent+4.85)
 // Use the ridge camera's projection throughout the dissolve. Hold horizontal
 // position as the moon rises, then match its size in both camera views.
 const hf=Math.tan(C.fov*PI/360),k=.436,scaleN=Math.tan(PI/10)
 const endX=.359*Math.hypot(1,k)/(1+.418*k)/scaleN
 const endY=(.418-k)/(1+.418*k)/scaleN
 const v=new T.Vector3(endX*hf,(endY-.435*(1-st))*hf,-1).normalize().applyQuaternion(C.quaternion)
 sunDisc.visible=t<descent+.62
 sunDisc.material.opacity=1-eased(t,descent*.76,descent+.6)
 const sunset=C.getWorldDirection(new T.Vector3()).setY(0).normalize().addScaledVector(right,.589-.027*t/descent)
 sunset.y=.228-.17*(t/descent)
 sunDisc.position.copy(C.position).addScaledVector(sunset.normalize(),227);sunDisc.quaternion.copy(C.quaternion)
 moon.position.copy(C.position).addScaledVector(v,242)
 moon.quaternion.copy(C.quaternion)
 const projected = 242*hf*v.dot(C.getWorldDirection(new T.Vector3()))
 const target = 274*scaleN*moonDirection.dot(new T.Vector3(0,.436,1).normalize())
 moon.scale.setScalar(projected / target * dissolveSize(t))
}
function dissolveSize(t) {
 return .384 + .616*eased(t,takeLength()-2.28,takeLength())
}

const mountains=[],treeline=[]
for(const tr of S.children){
 if(ranges.includes(tr.material)){mountains.push([tr,tr.scale.y]);tr.layers.enable(2)}
 if(tr.isSprite&&tr.position.z<-80&&tr.position.z>-144&&tr.position.x>41&&tr.position.x<74&&tr.scale.y>8)treeline.push([tr,tr.visible])
}
function changeLocation(dusk){
 for(const [o,y] of mountains)o.scale.y=dusk?.34:y
 for(const [o,v] of treeline)o.visible=dusk?false:v
 stream.material=dusk?flowMat:daylightFlow
 sunDisc.visible=fireflies.visible=ringsAtWater.visible=dusk
 moon.material.opacity=1;moon.scale.setScalar(1);stars.value=0
 pair.visible=adultShade.visible=goat.visible=true
}
function renderDusk(t){
 const fadeAt=takeLength()-2.28
 const u=Math.max(0,t)/takeLength()
 lighting(false)
 moon.material.opacity=1;moon.scale.setScalar(1)
 ringsAtWater.visible=true
 goat.visible=kid.visible=adultShade.visible=kidShade.visible=true
 goat.rotation.set(0,0,0);kid.rotation.set(0,0,0)
 animals(0)
 for(const o of [goat,kid])o.scale.multiplyScalar(.8)
 stillBank(u,t)
 const pan=eased(u,.03,1-1.843/takeLength())
 cam(57.88-.89*pan,.62-.79*pan,-66.69+1.04*pan,51.53+1.74*pan,-.21+.13*pan,-74.37,47+pan)
 if(t<0){
  const k=1-eased(t,-3,0)
  const angle=2.45-.50*k,r=9.99+5.84*k
  const h=.62+12.35*k,tx=51.53-.25*k,tz=-74.37+.84*k
  const x=mixV(57.88,tx+r*sin(angle),k),z=mixV(-66.69,tz-r*cos(angle),k)
  cam(x,h,z,tx,-.21-.11*k,tz,47+5*k)
 }
 C.fov+=5.9
 C.rotateX(.178+.019*eased(t,5.2,9))
 C.rotateY(-.072+.027*pan)
 sundown(t)
 C.updateProjectionMatrix();sky.position.copy(C.position)
 skyBody(Math.max(0,t))
 S.fog.near=11;S.fog.far=90
 setFlow(t)
 flowMat.uniforms.nightfall.value=stars.value
 mirror(t)
 R.render(S,C)
 ctx.globalAlpha=1;ctx.drawImage(cv,0,0)
 if(t>fadeAt){
  const f=eased(t,fadeAt,fadeAt+1.42)
  lighting(true);stars.value=1;fireflies.visible=false;sunDisc.visible=false
  ringsAtWater.visible=false
  kid.visible=adultShade.visible=kidShade.visible=false
  moon.scale.setScalar(dissolveSize(t));moon.material.opacity=1
  const v=(.35+(t-fadeAt)*(rejoin-.35)/2.28)/8.55
  animals(v*span/stride);goat.scale.multiplyScalar(.8)
  moonlit(v);C.updateProjectionMatrix();sky.position.copy(C.position)
  moon.quaternion.copy(C.quaternion);moon.position.copy(C.position).addScaledVector(moonDirection,274)
  S.fog.near=44;S.fog.far=188
  R.render(S,C)
  ctx.globalAlpha=f;ctx.drawImage(cv,0,0);ctx.globalAlpha=1
 }
}


function frame(t){
 const i=times.findIndex(n=>n>t)-1
 const dt=t-times[i],d=times[i+1]-times[i],u=dt/d
 if(i!==shot){changeLocation(i===5);out.style.objectPosition='';out.classList.toggle('ridge',i===0);shot=i;lighting(i===0)}
 if(i===5){
  renderDusk(dt-3)
  if(dt<.31){ctx.fillStyle="#0c0915";ctx.globalAlpha=1-eased(dt,0,.31);ctx.fillRect(0,0,720,405);ctx.globalAlpha=1}
  titlePaint(t);return
 }
 adultShade.scale.setScalar(1);kidShade.scale.setScalar(1);ringsAtWater.visible=false;cinema=i===0;kid.visible=kidShade.visible=i===1||i===2||i===3||i===5;pair.visible=i!==4
 pair.rotation.set(0,0,0);goat.rotation.set(0,0,0);kid.rotation.set(0,0,0)
 for(const s of [adultShade,kidShade])s.rotation.set(-PI/2,0,0)
 const gait=[u*span/stride,24.75+dt*1.5,dt*1.46,dt*1.49,0,0][i]
 animals(gait)
 for(const o of [goat,kid])o.scale.multiplyScalar(.8)
 for(const o of [goat,kid,adultShade,kidShade])o.position.multiplyScalar(.8)
 if(i===0)moonlit(u)

 else if(i===1){
  pair.updateMatrixWorld(true);const offset=pair.localToWorld(new T.Vector3(7.5-12*u,1.88+1.4*u,10.85+2.55*u))
  const target=pair.localToWorld(new T.Vector3(.25,3.87,0))
  cam(...offset.toArray(),...target.toArray(),52)
 }else if(i===2){
  const z=44-49.4*u,x=lane(z),dir=Math.atan((lane(z-.2)-lane(z+.2))/.4)
  stepRoad(x,z,sin(dir),-cos(dir))
  const a=lane(z+14)
  cam(a+2.5-4*u,4.1+6.9*u*u,z+14,x,3.88+1.4*u,z-2,56)
 }else if(i===3){
  const x=26.7+50.5*u,z=road(x),dir=Math.atan((road(x+.3)-road(x-.3))/.6)
  stepRoad(x,z,cos(dir),sin(dir))
  cam(56-6*u,6.1+1.45*cos(PI*u),14.8+4.75*u,52+6*(u-.5),-1+7.45*eased(u,.02,.43),1,58)
 }else if(i===4){
  const a=-.91+1.48*u,r=63-10*u
  cam(117+r*sin(a),11+38*u,-48+r*cos(a),117,30.5,-48,54)
 }
 C.updateProjectionMatrix();moon.quaternion.copy(C.quaternion);sky.position.copy(C.position);moon.position.copy(C.position).addScaledVector(moonDirection,274)
 S.fog.near=night?44:45+C.position.y*.81;S.fog.far=night?188:268+C.position.y*1.2
 setFlow(t);R.render(S,C)
 ctx.fillStyle='#0c0915';ctx.fillRect(0,0,720,405)
 ctx.globalAlpha=eased(i===0?d-dt:Math.min(dt,d-dt),0,.31)
 ctx.drawImage(cv,0,0,720,405);ctx.globalAlpha=1
 titlePaint(t)
}
// The visual loop rejoins the ridge 2.55 seconds into the shot.
// The 54.2-second score starts at frame zero and stays in phase on repeat.
const byId = id => document.getElementById(id)
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const pause = byId('pause'), sound = byId('snd'), logo = byId('logo')
const music = new Audio()
music.preload = 'none'
music.loop = true
let audible = false, loaded = false, failed = false, raf = 0, previous = 0
let shownShot = -1
let position = motion.matches ? 2.35 : 0
let playing = !motion.matches

function syncMusic() {
  sound.textContent = audible ? 'Sound: on' : 'Sound: off'
  sound.setAttribute('aria-pressed', String(audible))
  if (!playing || !audible || document.hidden || failed) {
    music.pause()
    return
  }
  if (!loaded) {
    loaded = true
    music.src = '/intro/moon-over-bran.mp3'
  }
  music.currentTime = position % musicLength
  music.play().catch(error => {
    if (error.name !== 'AbortError') {
      audible = false
      syncMusic()
    }
  })
}
function stopRendering() {
  cancelAnimationFrame(raf)
  previous = 0
  music.pause()
}
function fallback(error) {
  failed = true
  stopRendering()
  document.body.classList.remove('ready','running','clean')
  byId('tools').hidden = byId('scenes').hidden = true
  console.warn('Showing the still title screen.', error)
}
function draw() {
  try {
    frame(position)
    if (shot !== shownShot) {
      shownShot = shot
      byId('status').textContent = (shot+1) + ' / ' + scenes[shot]
    }
    // Pan the portrait crop during sunset, before the moon appears.
    if (shot === 5) out.style.objectPosition = (50 + 37 * eased(position-times[5],6,11.2)) + '% 50%'
  } catch (error) { fallback(error) }
}
function tick(now) {
  if (!playing || failed || document.hidden) return
  if (!previous) previous = now
  if (now - previous >= 39) {
    position += (now - previous)/1000
    previous = now
    if (position >= runtime) position = rejoin + (position - runtime) % musicLength
    draw()
  }
  if (!failed) raf = requestAnimationFrame(tick)
}
function resume() {
  stopRendering()
  if (failed) return
  pause.textContent = playing ? 'Pause' : 'Play'
  document.body.classList.toggle('running',playing)
  if (document.hidden) return
  syncMusic()
  if (playing) raf = requestAnimationFrame(tick)
}
function jump(index) {
  const i = (index + scenes.length) % scenes.length
  position = playing ? times[i] + .32 : (times[i] + times[i+1])*.5
  draw()
  resume()
}
function toggleLogo() {
  const hidden = document.body.classList.toggle('clean')
  logo.setAttribute('aria-pressed', String(!hidden))
  if (!hidden) titlePaint(position)
}
function route() {
  byId('scenes').hidden = failed || location.hash !== '#dev'
}
function init() {
  draw()
  if (failed) return
  document.body.classList.add('ready')
  byId('tools').hidden = false
  pause.onclick = () => { playing = !playing; resume() }
  sound.onclick = () => {
    audible = !audible
    if (audible && !playing) { playing = true; resume() }
    else syncMusic()
  }
  byId('prev').onclick = () => jump(shot-1)
  byId('next').onclick = () => jump(shot+1)
  logo.onclick = toggleLogo
  addEventListener('keydown', event => {
    if (failed || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return
    if (event.key === 'ArrowLeft') jump(shot-1)
    if (event.key === 'ArrowRight') jump(shot+1)
    if (/^[1-6]$/.test(event.key)) jump(Number(event.key)-1)
    if (event.key.toLowerCase() === 'l') toggleLogo()
  })
  addEventListener('hashchange', route)
  document.addEventListener('visibilitychange',resume)
  addEventListener('pagehide',stopRendering)
  addEventListener('pageshow', e => { if(e.persisted) resume() })
  motion.addEventListener?.('change', e => { if(e.matches) { playing = false; resume() } })
  cv.addEventListener('webglcontextlost',fallback)
  route()
  resume()
}
init()

} catch (error) { console.warn("Intro unavailable.",error) }
})()
