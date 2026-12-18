// Bran Valley • one continuous overlook and valley. Geometry and textures from the original portfolio.
window.makeVillage=function makeVillage(canvas){
const T=THREE,S=new T.Scene(),C=new T.PerspectiveCamera(50,1,.1,650)
const R=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'low-power'})
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap
// Keep the original valley's terrain and planting sequence.
let seed=1936482894,curr=S,rand=()=>((seed=seed*16807%2147483647)/2147483647)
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
const sky=put(new T.CylinderGeometry(175,175,640,64,1,true),new T.MeshBasicMaterial({side:T.BackSide,fog:false}),0,0,0,false)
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
 return height*profile*profile*(1+1.08*cut)*eased(x,76,114)*.42
}
function H(x,z){
 const d=Math.hypot(x+7,z+21),r=abs(x-river(z)),q=Math.hypot((x-43)*.76,z+2)
 let village=3.5*Math.max(0,Math.min(1,(23-d)/14))+.4*sin(x*.14)*sin(z*.16)+.015*(14-z)
 let h=village*T.MathUtils.smoothstep(43-x,3,22)*(1-T.MathUtils.smoothstep(z,26,36))
 h+=eased(q,111,148)*(1-eased(q,153,196))*(5.5+1.4*sin(x*.066+z*.054)+1.1*cos(x*.086-z*.125))*T.MathUtils.smoothstep(r,5,20)
 h+=T.MathUtils.smoothstep(x,60,84)*sin(z*.15)*sin(x*.19)*.47*T.MathUtils.smoothstep(abs(z-road(x)),2,14)
 // A shallow grassy shelf at the inside of the river bend.
 const shore=(1-eased(abs(z-14.5),3.0,7.8))*(1-eased(abs(x-52),3.8,8))
 const landing=-1.059-1.95*(1-eased(r,4.4,7.1))

 const cove=(1-eased(abs(z+73.4),3.9,8.7))*(1-eased(abs(x-51.6),2.86,5.1))
 const bed=-1.30-.59*Math.max(0,x-51.6)-.026*eased(x,51.6,53)
 // Keep the old valley beyond the houses and raise the meadow at the head of the lane.
 const edge=(1-eased(abs(x+8),19,48))*(1-eased(-z,29,58))*(1-eased(z,90,127))
 const contour=1.55+1.26*eased(z,3,34)+10.75*eased(z,23,77)
   +eased(z,28,45)*(.65*sin(.13*x+.11*z)+.3*cos(.15*x-.1*z))
 const oldHeight=mixV(mixV(shore*landing+(1-shore)*raw(),bed,cove),contour,edge)
 const climb=Math.min(36,Math.max(0,37-x+.43*(z-60)))
 const run=climb<4?climb*climb/8:climb>32?32-(36-climb)**2/8:climb-2
 const field=.07+13.36*run/32+.15*sin(x*.28-z*.11)*eased(climb,2,7)*(1-eased(climb,29,35))
 const slope=eased(z,39,58)*(1-eased(z,92,119))*eased(x,0,9)*(1-eased(x,37,44))
 let shaped=mixV(oldHeight,field,slope)
 const apron=(1-eased(abs(z-60),3.2,5.5))*eased(x,56,61)*(1-eased(x,61,65))
 shaped=mixV(shaped,.07,apron)
  // The rest point and both approaches belong to this meadow.
 const shelf=(1-eased(abs(x-4),3,8))*(1-eased(abs(z-74),3,11))
 return mixV(shaped,13.47+.031*(x-5)+.035*(z-74),shelf)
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
function trackMat(old,length,strength,edge=0){
 const map=dirtTex.clone()
 map.repeat.set(1,length);map.needsUpdate=true
 const m=new T.MeshLambertMaterial({map,color:0xb2b7cb,opacity:strength,transparent:true,side:T.DoubleSide,depthWrite:false})
 if(edge){
   m.onBeforeCompile=shader=>{
     shader.vertexShader='varying float grassEdge;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\ngrassEdge=uv.y;')
     shader.fragmentShader='varying float grassEdge;\n'+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.a*=smoothstep(0.0,'+edge.toFixed(4)+',grassEdge);')
   }
   m.customProgramCacheKey=()=>'edge'+edge
 }
 return m
}
// Three folded ridgelines, with several offset spurs on the near side.
// Keep the village and tree seeds stable across the old and new layouts.
for(let i=0;i<144;i++)rand()
const ranges=[]
for(let band=0;band<3;band++){
 const positions=[],colors=[],coords=[],index=[],n=148
 const pigment=[0x4f5267,0x72668b,0x936f8b][band]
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

const lane=z=>-9+2.25*sin(z*.132)+14*eased(z,43,77)
// Closed lane. Every leg shares a distance coordinate for the camera, feet and roadside.
const vec=(x,z)=>new T.Vector3(x,0,z)
const way=[[5,74],[3.08,70],[2.17,66]]
for(let z=62;z>5;z-=4)way.push([lane(z),z])
way.push([lane(3),3],[-9.7,-1.85],[-9.35,-5.25],[-6,-6.15],[-3.5,-3.05],[.5,.32])
for(const x of [5,12,20,29,38,44,51,58,63])way.push([x,road(x)])
// Below Bran's stair, turn southeast. A second timber crossing closes the circuit.
way.push([70,-1.25],[78,-6.8],[86,-13.2],[94,-15.55],[101,-13.25],[106,-8.45],[107,-2.5],
 [103,4],[93,10.6],[85,16],[81,22],[78.8,29],[74,37],
 // Round the bend upstream so the road and both offset tracks enter between the lanterns.
 [72,46],[69.5,56.85],[64.45,59.8],[56,60],[48,60],[41,60],
 [35,60.35],[31,62],[27,66.5],[23,72.6],[18,76.25],[11,75.85])
const route=new T.CatmullRomCurve3(way.map(v=>vec(...v)),true)
route.arcLengthDivisions=2400
const length=route.getLength()
const at=d=>route.getPointAt(((d%length+length)%length)/length)
const heading=(d,r=.35)=>at(d+r).sub(at(d-r)).normalize()
const offset=(d,u)=>{
 const p=at(d),h=heading(d)
 p.x-=h.z*u;p.z+=h.x*u
 return p
}
function nearest(x,z){
 let best=Infinity,mark=0
 for(let d=0;d<length;d+=.28){
   const p=at(d),value=(x-p.x)**2+(z-p.z)**2
   if(value<best){best=value;mark=d}
 }
 return mark
}
const square=nearest(-9,-5.4),ford=nearest(52,1),keep=nearest(98,-14),upperBridge=nearest(48,60)
const samples=Array.from({length:Math.ceil(length)},(_,i)=>at(i))
function onRoute(x,z,r){
 for(const p of samples)if(abs(p.x-x)<r&&abs(p.z-z)<r&&(p.x-x)**2+(p.z-z)**2<r*r)return true
 return false
}
const newSpan=x=>.18+1.46*sin(PI*(x-37)/24)
function deck(x,z){
 if(abs(z-1)<4.5&&x>40.28&&x<63.7)return .17+1.24*sin(PI*(x-40.5)/22.95)
 if(abs(z-60)<4.5&&x>36.79&&x<61.26)return newSpan(x)+.015
}
function surface(x,z){
 const bridge=deck(x,z)
 if(bridge!=null)return bridge
 const court=(1-eased(z,-.35,.4))*(1-eased(x,-3,0))*(1-eased(abs(x+10),8,11))
 return H(x,z)+.106+.039*court
}
function path(w,h,fn){
 land(w,h,10,Math.ceil(h*2),(u,v)=>{let [x,z]=fn(u+(rand()-.5)*.4,v);return [x,H(x,z)+.097,z]},trackMat(mat(0xa57c58,'road',2,h/3),h/9,.96,h===18?.42:0))}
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
 group(x,H(x,z),z,-.28,()=>{curr.scale.y=.85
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
church(-7.45,-25)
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
const streetDist=(x,z)=>Math.min(x>=-54&&x<101?abs(z-road(x)):100,z>-15&&z<89?abs(x-lane(z)):100)
for(let s of [-1,1]){
 for(let [a,b] of [[6,9],[18,25],[33,38],[-7,-4]]){
 if(a===-7&&s===1){for(let i=0;i<6;i++)rand();continue} const p=z=>[lane(z)+s*4.24,z];fence(p(a),p(b),Math.ceil((b-a)/2.6))}
 for(const [a,b] of [[-51,-44],[-34,-30],[10,16],[25,29]]){
 const p=x=>[x,road(x)+4*s];fence(p(a),p(b),3)}
}
fence([-16,-13],[-16,-26],5);fence([1,-18],[1,-28],4)
fence([-27,36],[-36,36],4);fence([13,19],[22,19],4)
const stacks=[[-32,20,4.7],[-37,23,3.8],[-40,19,4.9],[14,25,4.5],[19,26,3.8],[25,22,5.4],[31,17,4.3],[-32,-19,4.1],[28,-21,4.5],[-53,-21,5.4],[-40,49,3.8],[-45,51,4.5],[-44,46,5.1],[-48,54,4.2]]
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

gate(-2.8,-14.5,-.2);gate(30,road(30)+5.7,0)
const shadeMap=tex(32,32,p=>{let g=p.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#261327ba');g.addColorStop(1,'#26132700');p.fillStyle=g;p.fillRect(0,0,32,32)})
const sprites=Array.from({length:8},()=>new T.SpriteMaterial())
function tree(x,z,h,j){
 if(z<1&&z>-19&&x>-21&&x<1)return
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
 cone(x,-4,z,r+.69,r+.15,24,mat(0x977e74,"stone",6,3),14)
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
 uniforms:{surface:{value:current},time:{value:0},mist:{value:S.fog.color},nearZ:{value:40},farZ:{value:255}},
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
 uniform float time,nearZ,farZ;
 uniform vec3 mist;
 varying vec2 riverUV;
 varying float depthZ;
 void main(){
  vec2 p=riverUV;
  vec3 a=texture2D(surface,p/vec2(9.,11.)+time*vec2(1.,-5.)).rgb;
  vec3 b=texture2D(surface,p.yx/vec2(14.,8.)+time*vec2(-3.,-1.)+.058*a.rg).rgb;
  float bank=smoothstep(3.4,7.2,abs(p.x));
  float sun=1.-.36*(1.-smoothstep(2.25,4.6,abs(p.y-1.)));
  float ripple=a.b*.8+b.b*.45+a.b*b.b*.52;
  vec3 jade=mix(vec3(.072,.31,.29),vec3(.26,.55,.51),.58*a.r+.42*b.g);
  vec3 c=jade+vec3(.178,.19,.155)*ripple+vec3(.07,.08,.04)*bank;
  c*=sun*vec3(.29,.38,.62);
  c=mix(c,mist,smoothstep(nearZ,farZ,depthZ));
  gl_FragColor=vec4(c,clamp(.58-.25*bank+.15*ripple+.09*b.r,.23,.89));
 }`})
const stream=land(15,298,10,460,(u,z)=>[u+river(z),-1.39,z],flowMat)
function setFlow(t){
 const f=flowMat.uniforms
 f.time.value=(t%duration)/duration;f.nearZ.value=S.fog.near;f.farZ.value=S.fog.far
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
path(5.96,18,(u,v)=>[lane(v+55)+u,v+55])
for(let i=0;i<1120;i++){
 let x=rand()*342-123,z=rand()*268-135,d=Math.hypot(x+10,z),e=Math.hypot(x-117,z+48)
 if(d<48||e<29||abs(x-river(z))<9||x>0&&x<110&&abs(z-road(x))<6||abs(Math.hypot(x+8,z-68)-radius)<6||x<26&&x>-42&&z>32&&z<98)continue
 if(x>31&&x<100&&z>-33&&z<32&&rand()<.8)continue
 tree(x,z,4+rand()*14,i%6?5+i%3:i%5)}
for(let i=0;i<40;i++)tree(94+rand()*45,-79+rand()*9,9+rand()*13,5+i%3)

// East spur • climb from the bridge, meeting the shoulder below the open crest
const trailPts=[[66,-1],[68,5],[74,11],[81,14],[87,18],[88,23],[84,28],[76,34],[73,41],[74,48],[79,52],[86,55],[94,56.5]]
const trail=new T.CatmullRomCurve3(trailPts.map(([x,z])=>new T.Vector3(x,0,z)))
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
for(let i=0;i<45;i++){
 const z=35+roll()*51,x=lane(z)+(i%2?1:-1)*(7+roll()*13)
 if(x<lane(z)&&z>59)continue
 tree(x,z,3+roll()*8,i%4===0?0:5+i%4)
}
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
function bunch(x,z,h,k,tuft=false){
 if(z<1&&z>-17&&x>-20&&x<1||!tuft&&onRoute(x,z,2.91))return
 if(!tuft&&!clearPlot(x,z,.16)||abs(x-river(z))<8.7||abs(z-ridgeZ)<10&&x>71)return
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


for(let i=0;i<380;i++){
 const z=roll()*73+3,x=lane(z)+(i%2?1:-1)*(3.2+roll()*5)
 bunch(x,z,.26+roll()*.64,i%8)
}

// An open, cobbled forecourt between the road and the church porch.
const courtTile=tex(128,128,p=>{
  p.fillStyle='#766656';p.fillRect(0,0,128,128)
  let state=19
  const jitter=()=>((state=state*16807%2147483647)/2147483647)
  for(let row=0;row<12;row++)for(let col=0;col<8;col++){
    const lum=Math.floor(47+14*jitter()),hue=27+Math.floor(jitter()*15)
    for(const off of [0,-128]){
      const x=col*16+8*(row%2)+off,y=row*128/12
      p.fillStyle='hsl('+hue+',19%,'+lum+'%)'
      p.beginPath();p.moveTo(x+2,y+.6);p.lineTo(x+14,y+.45);p.lineTo(x+15.6,y+2.5);p.lineTo(x+15.3,y+8.2);p.lineTo(x+13,y+10.2);p.lineTo(x+1,y+9.9);p.lineTo(x+.4,y+2.9);p.fill()
      p.fillStyle='#ffebca50';p.fillRect(x+2,y+.8,11,1)
    }
  }
  const im=p.getImageData(0,0,128,128)
  for(let i=0;i<im.data.length;i+=4){
    const n=jitter()*25-12
    for(let k=0;k<3;k++)im.data[i+k]+=n
  }
  p.putImageData(im,0,0)
})
courtTile.repeat.set(4,3.5)
const courtMat=new T.MeshLambertMaterial({map:courtTile,color:0xf8e5cf,side:T.DoubleSide})
land(18,16,34,32,(u,v)=>{
  const x=-10+u*(1-.24*eased(abs(v),5,8)),z=-7.9+v*(1-.19*eased(abs(u),5,9))
  return [x,H(x,z)+.135,z]
},courtMat)
// Lanterns flank the square and mark the last few bends.
const lit=new T.MeshBasicMaterial({color:0xffdb82}),lanterns=[]
function lampPost(x,z){
 const y=H(x,z)
 group(x,y,z,0,()=>{
   box(0,-.28,0,.16,2.8,.16,timber)
   box(0,.03,0,.42,.53,.42,rock)
   box(0,2.27,0,.57,.11,.57,dark)
   box(0,2.38,0,.38,.57,.38,lit)
   for(const a of [-1,1])for(const b of [-1,1])box(.203*a,2.35,.203*b,.05,.61,.05,log)
   cone(0,2.94,0,.54,.05,.35,slate,4).rotation.y=PI/4
 })
 lanterns.push([x,y+2.66,z])
}
for(const [x,z] of [[-16.3,-10.58],[-4.64,-10.58],[-17,-3.5],[.35,-5.55],[lane(17)-3.48,17],[lane(26)+3.62,26],[lane(37)-3.68,37]])lampPost(x,z)
for(const s of [-1,1]){
 const x=s<0?-18.65:-1.4
 for(const z of (s>0?[-10]:[-10,-5])){
   box(x,H(x,z)+.1,z,1.08,.62,3.5,rock)
   box(x,H(x,z)+.71,z,1.24,.19,3.7,log)
   for(let i=0;i<9;i++)bunch(x+roll()*.62-.31,z+roll()*3-1.5,.9,3)
 }
}
for(const side of [-1,1]){
 for(let z=44;z<=56;z+=4){
   if(z>=60&&side===-1)continue
   fence([lane(z)+side*4.55,z],[lane(z+4)+side*4.55,z+4],2)
 }
}

// Cross the upper channel on a smaller wood and stone bridge.
for(let i=0;i<=48;i++){
 const x=37+i*.5,y=newSpan(x)
 box(x,y-.32,60,.502,.325,5.9,i%4?log:trim)
 if(i%6===0)for(const side of [-1,1]){
   const z=60+side*2.85
   box(x,-4.3,z,.29,5.46+y,.29,timber)
   box(x,y+1.13,z,.36,.1,.36,trim)
   if(i<48){
    const ny=newSpan(x+3)
    for(const dy of [-.57,.39,.99])beam([x,y+dy,z],[x+3,ny+dy,z],dy<0?.37:.16,dy<0?dark:log)
    beam([x,y-.33,z],[x+3,ny-2.3,z],.24,timber)
   }
   if(i%24===0){
     box(x,-4.6,z,1.27,4.38+y,1.01,rock)
     box(x,y+1.23,z,.41,.58,.41,lit)
     roof(x,y+1.8,z,.76,.36,.72,slate,.05)
     lanterns.push([x,y+1.46,z])
   }
 }
}
function countryRoad(a,b,width){
 land(width,2,10,Math.ceil((b-a)*2.6),(u,v)=>{
  const d=mixV(a,b,.5+.5*v),p=offset(d,u+.073*sin(3*d+u))
  return [p.x,H(p.x,p.z)+.096,p.z]
 },trackMat(mat(0xa57c58,'road',3,5),(b-a)/8.8,.97,a>upperBridge?.38:0))
}
countryRoad(ford+11.45,upperBridge-12.7,5.96)
countryRoad(upperBridge+10.78,length-8,5.96)
// Tree cards must leave room for the path and the trailing camera.
for(const o of S.children.slice())if(o.isSprite){
 const {x,z}=o.position
 if(onRoute(x,z,5.5)||x>59&&x<111&&z>-35&&z<10||z>55&&z<87&&x>-5&&x<35)S.remove(o)
}
for(let i=0;i<106;i++){
 const d=ford+17+(length-ford-17)*roll(),side=i%2?1:-1
 const p=offset(d,side*(8+13*roll()))
 if(onRoute(p.x,p.z,7)||abs(p.x-river(p.z))<10||p.z<7&&p.x>58||p.x<46&&p.z<48||p.x<19&&p.z<78)continue
 tree(p.x,p.z,4+roll()*7,i%8)
}
for(const [a,b,s] of [[ford+16,ford+29,1],[keep+17,keep+31,-1],[upperBridge-38,upperBridge-26,1],[upperBridge+12,upperBridge+23,-1],[length-21,length-14,1]]){
 for(let d=a;d<b;d+=3){
  const p=offset(d,s*4.52),q=offset(d+3,s*4.52)
  fence([p.x,p.z],[q.x,q.z],1)
 }
}
for(let i=0;i<480;i++){
 const d=mixV(ford+13,length,roll()),p=offset(d,(i%2?1:-1)*(3.1+roll()*4.6))
 if(!onRoute(p.x,p.z,2.92))bunch(p.x,p.z,.37+roll()*.585,i%8)
}

// Transylvanian troițe. Painted panels beneath shingled gables, wayside crosses and votives.
const leafGold=mat(0xf2c068),oxide=mat(0x873526),bluePaint=mat(0x264365)
const goldWash=new T.MeshBasicMaterial({color:0xffcf79})
// Three tiny gilded panels. Sunburst, wings and crown.
function panelIcon(index){
 const map=tex(64,80,p=>{
  const shape=(c,...a)=>{p.fillStyle=c;p.beginPath();for(let i=0;i<a.length;i+=2)p.lineTo(a[i],a[i+1]);p.closePath();p.fill()}
  const oval=(c,x,y,w,h)=>{p.fillStyle=c;p.beginPath();p.ellipse(x,y,w,h,0,0,PI*2);p.fill()}
  const rect=(c,...a)=>{p.fillStyle=c;p.fillRect(...a)}
  const gold='#f0a936',ink='#1c1021',wine='#8b3034',blue='#18335a',ivory='#fff0ac'
  const star=(x,y,size)=>{p.save();p.translate(x,y);p.scale(size,size)
   shape(ivory,0,-6,1.55,-1.45,5,0,1.5,1.4,0,6,-1.5,1.4,-5,0,-1.55,-1.45);p.restore()}
  function apple(x,y,s){
    p.save();p.translate(x,y);p.scale(s,s)
    shape(ink,-1,-11,-7,-25,-3,-26,2,-14)
    shape(ink,0,-15,2,-23,9,-28,19,-28,15,-19,9,-15)
    shape('#7fae3f',2,-17,6,-23,16,-26,12,-20)
      shape(ink,-21,-5,-18,-14,-10,-18,0,-15,10,-18,18,-14,21,-5,19,6,12,18,6,20,0,18,-7,20,-14,17,-20,5)
      shape('#bf5217',-18,-6,-15,-12,-9,-15,0,-12,10,-15,16,-11,18,-3,14,10,9,17,0,15,-6,17,-12,14,-17,4)
      shape(gold,-18,-5,-15,-12,-9,-15,0,-12,10,-15,15,-11,12,4,5,12,-6,15,-13,10,-17,3)
      shape('#ffdc49',-16,-3,-13,-12,-8,-14,0,-11,9,-14,11,-8,3,4,-9,11,-14,6)
      oval('#fff9cd',-9,-6,4,5);oval(ivory,-4,-10,2,1.5)
    p.restore()
  }
  rect(ink,0,0,64,80);rect(gold,1,1,62,78);rect(ink,4,4,56,72)
  rect([blue,'#76302f','#28505a'][index],5,5,54,70)
  p.save();p.beginPath();p.rect(5,5,54,70);p.clip()
  if(index===0){
    for(let i=0;i<16;i++){
      p.save();p.translate(32,42);p.rotate(i*PI/8);shape('#426087',0,0,-3,45,3,45);p.restore()
    }
    oval(gold,32,42,25,25);oval(wine,32,42,23.5,23.5);oval('#f68e29',32,42,21.5,21.5)
    apple(32,43,1.03);star(12,22,.83);star(51,58,1);star(19,61,.6);star(48,13,.74)
  }else if(index===1){
    // A winged apple beneath an aureole.
    oval('#4d1b36',32,43,24,27);oval('#b65134',32,43,21,24)
    oval('#f18633',32,43,18.5,21.5);oval(wine,32,43,16,19)
    for(const s of [-1,1]){
      p.save();p.translate(32,0);p.scale(s,1)
      shape(ink,7,47,9,34,14,30,19,28,26,19,28,31,24,38,27,35,26,45,22,49,25,48,21,55,14,58)
      shape('#b5959b',9,43,12,34,21,29,25,24,26,31,23,37,17,41,25,38,24,44,18,49,22,49,18,54,12,56)
      shape('#fff5d3',9,42,12,33,20,29,25,23,24,30,20,35)
      shape(ivory,12,46,23,39,22,43,15,48)
      shape('#ffdf9e',13,52,20,49,18,52,14,54)
      p.restore()
    }
    oval(ink,32,17,18,7);oval(gold,32,16,17,6);oval(ivory,32,15,16.5,4.5);oval('#762631',32,16,12.5,2.6)
    apple(32,45,.742)
    star(12,15,.66);star(49,15,.68);star(15,61,.78);star(49,61,.78);star(32,67,.56)
  }else{
    // Crown and laurel above the pass.
    oval('#122b41',32,47,24,25);oval('#338177',32,47,19,20)
    for (const s of [-1,1]){
      p.save();p.translate(32,0);p.scale(s,1)
      shape('#eaaa42',0,70,12,65,19,58,23,43,23,52,19,61,11,68,0,72)
      for(const [x,y,r] of [[8,69,.21],[15,65,.04],[20,59,-.5],[23,52,-.98]]){
        p.save();p.translate(x,y);p.rotate(r);shape('#ffd25c',0,0,3,-2,8,-1,5,1,2,2);p.restore()
      }
      p.restore()
    }
    apple(32,48,.89)
    shape(ink,15,12,24,16,32,7,40,16,49,12,44,27,20,27)
    shape(gold,18,15,25,19,32,9,39,19,46,15,42,25,22,25)
    shape(ivory,19,16,26,20,32,10,31,19,23,22)
    rect('#fad472',21,23,22,2)
    shape('#9b1633',32,16,35,20,32,24,29,20)
    oval(ivory,32,10,2.1,2.1);oval(gold,17,14,2.1,2.1);oval(gold,47,14,2.1,2.1)
    star(12,31,.9);star(53,34,.75);star(32,69,.88)
  }
  p.restore()
  for(const x of [3,61])for(const y of [3,77])oval(ivory,x,y,2.2,2.2)
 })
 map.magFilter=T.NearestFilter;map.minFilter=T.LinearMipMapLinearFilter
 return new T.MeshBasicMaterial({map,side:T.DoubleSide})
}
const shrines=[]
function troita(d,side,type){
 const p=offset(d,side*(type===1?4.62:4.04)),face=at(d-4.8).sub(p)
 const y=H(p.x,p.z)
 const roofY=type===1?3.88:3.26,w=type===1?3.42:2.55
 group(p.x,y,p.z,Math.atan2(face.x,face.z),()=>{
   // Plinth, hand-carved cross and painted end blocks.
   box(0,-.64,0,w-.6,.97,1.1,rock)
   box(0,.33,0,w-.36,.18,1.29,rock)
   box(0,.49,0,.46,roofY-.36,.34,timber)
   box(0,.56,.18,.28,roofY-.44,.038,trim)
   const yc=roofY-.77
   box(0,yc,0,1.98,.33,.35,log)
   box(0,yc+.105,.19,1.93,.073,.033,leafGold)
   for(const s of [-1,1]){
     box(.89*s,yc-.041,0,.246,.42,.41,timber)
     box(.89*s,yc+.062,.225,.15,.15,.055,leafGold).rotation.z=.785
     beam([0,roofY-.72,0],[s*(w/2-.24),roofY+.05,0],.105,trim)
     if(type===1){
       box(s*1.18,.41,0,.2,roofY-.33,.24,log)
       for(const h of [.55,1.04,2.9,3.45])box(s*1.18,h,0,.3,.12,.33,trim)
     }
   }
   const yt=yc-.92
   box(0,yt-.735,.21,1.5,1.77,.18,dark)
   box(0,yt-.705,.31,1.43,1.706,.05,type===1?oxide:bluePaint)
   put(new T.PlaneGeometry(1.298,1.621),panelIcon(type),0,yt+.148,.353,false)
   // Little niche for candles.
   const ledge=yt-.905
   box(0,ledge,.35,1.634,.124,.55,log)
   for(const x of [-.4,-.24,.325]){
    cone(x,ledge+.12,.51,.069,.064,.19,oxide)
    cone(x,ledge+.31,.51,.04,.008,.106,goldWash,5)
   }
   const top=roofY+w*.308
   for(const s of [-1,1]){
     for(let i=0;i<4;i++){
      const dx=(i+.56)*w/8
      const shingle=box(s*dx,top-dx*.616,0,w*.193,.106,1.72,type===2?tiles[3]:slate)
      shingle.rotation.z=-s*.552
     }
     for(const z of [-.81,.81])beam([0,top-.03,z],[s*w*.534,roofY-.077,z],.13,trim)
     beam([s*.96,roofY-.26,0],[s*.96,roofY+.035,0],.16,timber)
   }
   box(0,roofY-.175,0,w*.97,.22,.45,log)
   box(0,top+.029,0,.175,.15,1.85,dark)
   box(0,top+.16,0,.101,.61,.097,leafGold)
   box(0,top+.51,0,.445,.083,.093,leafGold)
   lanterns.push([p.x+sin(curr.rotation.y)*.56,y+ledge+.28,p.z+cos(curr.rotation.y)*.56])
 })
 shrines.push({d,side,x:p.x,z:p.z,y})
 for(let i=0;i<25;i++){
  const a=roll()*PI*2,r=1.18+roll()*.69
  bunch(p.x+cos(a)*r,p.z+sin(a)*r,.4+roll()*.65,i%6)
 }
}
troita(keep+40.5,1,0)
troita(upperBridge-19.8,-1,1)
troita(upperBridge+24.4,1,2)

// Space for the resting pair and for the camera on its return.
for(const tree of S.children.slice()) if(tree.isSprite){
 const {x,z}=tree.position
 if(x>-10&&x<26&&z>60&&z<91)S.remove(tree)
}
for(const [x,z,h,j] of [[-14,69,14,0],[-13,62,8,6],[-9.2,56,6.8,1],[-18,68,12,1],[15.8,70.3,8,1],[16.8,68.6,7,6],[18.4,67.5,6.5,0],[11.8,71.5,4.5,3]]){
 const o=new T.Sprite(sprites[j]);o.scale.set(h,h,1);o.position.set(x,H(x,z)+h*.48,z);S.add(o)
}
for(const [x,z,k] of [[-.7,74,0],[.9,75,1],[2,71.6,3],[8.75,74,0],[8.2,72.6,5],[9,70.5,6],[6.9,68.5,4],[-2,70,4]]){
 for(let j=0;j<5;j++)bunch(x+roll()*.92-.46,z+roll()*.77-.39,.34+.34*roll(),k+(j%2),true)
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

for(const o of S.children.slice()){
 if(!o.isSprite)continue
 const {x,z}=o.position
 if(z>0&&z<86&&abs(lane(z)-x)<5.8||z<2&&z>-18&&x>-22&&x<1)S.remove(o)
}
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
const moonTexture=tex(128,128,(p,w,h)=>{
 p.translate(64,64)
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
// Keep the color data opaque. Very faint premultiplied gradient pixels
// can acquire colored specks when a browser converts a canvas to a texture.
// The halo uses analytic coverage, with no alpha readback or color division.
function moonlight() {
  return new T.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false,
    uniforms: { face: { value: moonTexture }, visibility: { value: 1 } },
    vertexShader: `
      varying vec2 disk;
      void main(){
        disk = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec2 disk;
      uniform sampler2D face;
      uniform float visibility;
      void main(){
        float r = length(disk);
        float edge = max(0.001, 0.5 * fwidth(r));
          float u = clamp((r - 1.0/3.0) * 1.5, 0.0, 1.0);
          float halo = mix(0.60, 0.326, smoothstep(0.0, 0.10, u));
          halo = mix(halo, 0.169, smoothstep(0.10, 0.34, u));
          halo *= 1.0 - smoothstep(0.34, 1.0, u);
          vec3 glow = mix(vec3(.995,.94,.75), vec3(.988,.815,.668), u);
          vec3 surface = texture2D(face, clamp(disk * 1.5 + 0.5, 0.0, 1.0)).rgb;
          float cover = 1.0 - smoothstep(1.0/3.0-edge, 1.0/3.0+edge, r);
        gl_FragColor = vec4(mix(glow, surface, cover), mix(halo, 1.0, cover) * visibility);
      }`,
    extensions: { derivatives: true }
  });
}
const moon=new T.Mesh(new T.PlaneGeometry(296,296),moonlight())
S.add(moon)

moon.lookAt(moonDirection.clone().negate());moon.renderOrder=-2
const hemi=S.children.find(o=>o.isHemisphereLight)

// Integrate time over arc length. Keep a steady gallop past the three roadside shrines.
const inOut=(d,a,b,c,e)=>eased(d,a,b)*(1-eased(d,c,e))
const section=(d,center,r)=>1-eased(abs(d-center),.2*r,r)
const settle=1.32,stepN=Math.ceil(length*6),dx=length/stepN
const times=[0]
for(let i=0;i<stepN;i++){
 const d=(i+.5)*dx
 const speed=8.12-1.92*section(d,length-10,9)-3.89*section(d,square,14)-1.93*section(d,keep,25)
   -1.26*section(d,upperBridge,11.5)-1.2*section(d,18,23)
 // Push off immediately and reach full stride within two metres.
 const ease=Math.sqrt(Math.min(1,.105+.895*d/1.8,(length-d)/8))
 times.push(times[i]+dx/(speed*ease))
}
const duration=times[stepN]+settle
const when=d=>times[Math.round(d/dx)]
function traveled(t){
 if(t<=0)return 0
 if(t>=duration-settle)return length
 let i=0,j=stepN
 while(i+1<j){const k=(i+j)>>1;if(times[k]>t)j=k;else i=k}
 return dx*(i+(t-times[i])/(times[j]-times[i]))
}
const height=surface
const overlook=new T.Vector3(5,height(5,74),74)
const blendAngle=(a,b,k)=>a+Math.atan2(sin(b-a),cos(b-a))*k
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const stage=document.querySelector('#stage')
const scene=document.getElementById('scene')
let bounds,stageBox
const rig=[]
function anchor(point,x,y,pitch,yaw,forward,down){
   const reach=(forward*cos(pitch)-down*sin(pitch))*.022*.715
   point.set(reach*sin(yaw),(118-y-forward*sin(pitch)-down*cos(pitch))*.022*.81,
     (x-98)*.022*.715+reach*cos(yaw))
 }

function project(point,body){
 point.applyMatrix4(body.matrixWorld).project(C)
 point.x=800*((point.x+1)*.5*bounds.width+bounds.left-stageBox.left)/stageBox.width
 point.y=540*((1-point.y)*.5*bounds.height+bounds.top-stageBox.top)/stageBox.height
}
function runner(young){
 const body=new T.Group()
 const size=young?.532:1.036
 const state={small:young,body,pitch:0,yaw:0,reach:0,leap:0,mouth:new T.Vector3(),horns:new T.Vector3()}
 rig[young?0:1]=state
 body.name=young?'Kid':'Buck'
 S.add(body)
 const animate=window.createValleyBuck(body,(_,t,x,y,angle)=>{
   const bow=state.reach,a=angle+state.pitch
   x+=(young?11:8)*bow;y+=(young?12:7)*bow
   anchor(state.mouth,x,y,a,state.yaw,young?38.5:41,17)
   anchor(state.horns,x,y,a,state.yaw,young?-6:-3,young?-10:-6)
   return {x,y,pitch:a,amount:.18*bow}
 },young)
 animate({speed:0,stance:6},0,0)
 const mesh=body.children.find(o=>o.geometry?.attributes.color)
 mesh.frustumCulled=false
 const geo=mesh.geometry,pos=geo.attributes.position
 const saved=new Float32Array(pos.array.length)
 const shade=new T.Mesh(new T.PlaneGeometry(3.48*size,1.94*size,6,4),
  new T.MeshBasicMaterial({map:shadeMap,transparent:true,depthWrite:false,opacity:1,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3}))
 shade.renderOrder=3;S.add(shade)
 const patch=shade.geometry.attributes.position
 const uv=shade.geometry.attributes.uv
 const start=young?new T.Vector3(3.6,0,74.39):new T.Vector3(6.3,0,73.44)
 start.y=height(start.x,start.z)
 const restingYaw=young?-1.58:-1.77
 // Match the departure tangent to each animal's actual standing direction.
 // The correction and its derivative vanish where the arc rejoins the lane.
 const push=new T.Vector3(sin(restingYaw),0,cos(restingYaw))
   .sub(at(.0001).sub(overlook).setY(0).normalize())
 const foot=d=>{
   if(d<=0||d>=length)return start.clone()
   const near=Math.min(d,length-d)
   const side=(young?-.97+.215*sin(d*.48)+.089*sin(d*.92):.92)
   const p=offset(d+(young?-.61+.21*sin(.53*d)+.94*section(d,length-11,11)-.88*section(d,keep+2,13):.38),side)
   if(near<10){
     const track=at(d).sub(overlook).add(start)
     p.lerp(track,1-eased(near,0,10))
   }
   if(d<5)p.addScaledVector(push,d*(1-d/5)**2)
   p.y=height(p.x,p.z)
   return p
 }
 const direction=d=>{
   const h=Math.min(.32,Math.max(.0001,d*.4))
   const v=foot(Math.min(length,d+h)).sub(foot(Math.max(0,d-h)))
   return Math.atan2(v.x,v.z)
 }
 const arrival=direction(length)
 mesh.material.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 valleyNormal;\n'+shader.vertexShader.replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\nvalleyNormal=transformedNormal;')
   shader.fragmentShader='varying vec3 valleyNormal;\n'+shader.fragmentShader.replace('#include <envmap_fragment>',
    'vec3 normalV=normalize(valleyNormal);float edge=pow(1.-abs(normalV.z),4.)*smoothstep(.2,.98,normalV.y-.26*normalV.x);outgoingLight=outgoingLight*vec3(.98,.93,1.)+vec3(.31,.195,.154)*edge;')
 }
 return (t,d,clock,idle)=>{
   const back=t>duration/2
   const remaining=duration-t
   const turn=back?eased(remaining/settle,young?.16:.04,young?.98:.92):eased(t,0,.39)
   const run=back?eased(remaining,settle,settle+1.2):eased(t,0,young?.16:.2)
   const p=foot(d)
   const angle=t===0?restingYaw:back&&turn<1?blendAngle(restingYaw,arrival,turn):direction(d)
   const stride=252*.022*.715*size*(young?.91:1)
   const phase=d/stride+(young?.53:.12)
   const period=young?clock*1.12+1.44:clock*.88
   const weight=sin(PI*turn),rest=1-turn
   const bow=idle?.bow||0,flight=idle?.flight||0,high=4*flight*(1-flight)
   state.reach=bow
   const look=back?.14*sin(PI*eased(remaining/settle,0,.46)):.17*sin(PI*eased(t,0,.36))
   const face=(young?.1:-.08)*sin(d*.34)
   state.yaw=mixV(idle?.yaw||0,face,turn)-look
   state.pitch=(idle?.pitch||0)*rest+weight*.11
   if(run>0)animate({speed:1,yaw:face},t,phase*252*.022)
   if(run<1){
     if(run>0)saved.set(pos.array)
     animate({speed:0,stance:young?7.2:7,yaw:state.yaw,walk:(back?weight*.94+.48*sin(PI*run):.29*sin(PI*run))+high*.35,
       tuck:high*.93,step:high?flight*1.84+.14:back?-turn*PI*(young?5:3)+(d-length)*PI*2/stride:d*PI*2/stride,
       blink:idle?.blink||period%4.95>4.81},period,0)
     if(run>0)for(let i=0;i<saved.length;i++)pos.array[i]=mixV(pos.array[i],saved[i],run)
   }
   const forward=sin(angle),along=cos(angle)
   const rise=(height(p.x+forward*.53,p.z+along*.53)-height(p.x-forward*.53,p.z-along*.53))/1.06
   const sz=size*(young?1.13:1.08),sy=size*(young?.986:1.032)*(1-.063*(idle?.gather||0))
   const incline=.74*Math.atan(clamp(rise,-.54,.54))*run
   for(let i=0;i<pos.count;i++){
     const y=pos.getY(i),z=pos.getZ(i)
     const tilt=mixV((clamp(rise,-.54,.54)-Math.tan(incline))*sz/sy+(1-run)*.132,0,eased(y,.09,.97))
     pos.setY(i,y+z*tilt)
   }
   pos.needsUpdate=true;geo.computeVertexNormals()
   body.position.copy(p)
   body.position.y+=.345*high
   body.position.x-=(young?.17:.032)*high
   body.scale.set(size*1.05,sy,sz)
   body.rotation.set(-incline-.098*high,angle,young?.047*sin(.51*d)*run:0,'YXZ')
   if(!t||t===duration){
     body.updateMatrixWorld(true)
     project(state.mouth,body)
     project(state.horns,body)
   }
  // A constant-size, soft shadow that follows the crown and bends of the lane.
  shade.position.copy(p)
  for(let i=0;i<patch.count;i++){
   const a=(uv.getX(i)-.5)*3.48*size,b=(uv.getY(i)-.5)*1.94*size
   const dx=a*forward+b*along,dz=a*along-b*forward
   patch.setXYZ(i,dx,height(p.x+dx,p.z+dz)-p.y+.031,dz)
  }
  patch.needsUpdate=true
  return p
 }
}
const adult=runner(false),kid=runner(true)
const warmHalo=tex(48,48,p=>{
 const g=p.createRadialGradient(24,24,0,24,24,24)
 g.addColorStop(0,'#fffadf');g.addColorStop(.2,'#ffc56e9a');g.addColorStop(1,'#ffd37b00')
 p.fillStyle=g;p.fillRect(0,0,48,48)
})
const glowMat=new T.SpriteMaterial({map:warmHalo,depthWrite:false,transparent:true,blending:T.AdditiveBlending})
for(const xyz of lanterns){
 const o=new T.Sprite(glowMat);o.position.set(...xyz);o.scale.set(2.2,2.2,1);S.add(o)
}
const fill=new T.DirectionalLight(0xe8d5fa,.64);fill.position.set(26,26,-52);S.add(fill)
sky.renderOrder=-10;sky.material.depthWrite=false
moon.renderOrder=-2
{
 sky.material.map=nightSky
 S.background.set(0x171339)
 hemi.color.set(0xb4adc8)
 hemi.groundColor.set(0x765273)
 hemi.intensity=.76
 sun.color.set(0xffb49b);sun.intensity=.61
 S.fog.color.set(0x92779c)
 S.fog.near=31;S.fog.far=209
 ranges.forEach((m,i)=>m.color.set([0xa192be,0x9b8ab2,0x7e769e][i]))
 for(const m of sprites)m.color.set(0x817895)
 wildflower.color.set(0xc9a7bf)
 fieldMat.color.set(0x697895)
 glowMat.opacity=.93
 R.shadowMap.needsUpdate=true
}
let lensShiftX=0,lensShiftY=0
function resize(){
 bounds=canvas.getBoundingClientRect()
 const sceneRect=scene.getBoundingClientRect()
 const lift=Math.max(0,Math.min(14,45-.135*bounds.height))
 stage.style.marginTop=(-lift)+'px'
 stageBox=stage.getBoundingClientRect()
 lensShiftX=1-2*(place.center*sceneRect.width+sceneRect.left-bounds.left)/bounds.width
 lensShiftY=-2*lift/bounds.height
 const w=bounds.width,h=bounds.height
 if(!w||!h||!sceneRect.width)return
 // Keep one pixel grid across the full hill. Phones crop the view, so
 // render only the visible columns. The camera still uses the CSS aspect.
 const scale=Number(scene.dataset.renderWidth)/sceneRect.width
 const rw=Math.max(1,Math.round(w*scale)),rh=Math.max(1,Math.round(h*scale))
 if(canvas.width!==rw||canvas.height!==rh)R.setSize(rw,rh,false)
 C.aspect=w/h
}
const place={x:1.1,z:80.8,rise:3.11,yaw:-.265,tilt:-.066,fov:56.5,center:.694}
const homeSpan=2*Math.tan(place.fov*PI/360)
const fullWidth=2041/770
const skyward=new T.Vector3((.7398-place.center)*homeSpan*fullWidth,(.5-.219)*homeSpan,-1)
  .applyEuler(new T.Euler(place.tilt,place.yaw,0,'YXZ'))
function show(t,clock=1.73,idle=[]){
 t=clamp(t,0,duration)
 const d=traveled(t),back=t>duration*.5
 const dist=back?length-d:d
 const follow=eased(dist,0,back?23:15)
 const p=dist===0?overlook.clone():at(d)
 // Let the goats get a stride ahead before the camera catches up.
 if(d<8)p.lerp(overlook,.67*(1-eased(d,0,8)))
 p.y=height(p.x,p.z)
 const forward=heading(d-3.4,10.7)
 let az=Math.atan2(forward.x,forward.z)
 const village=section(d,square-9,17)
 const castle=inOut(d,ford+4,keep-21,keep-12,keep+17)
 const bridge=section(d,ford,19)+section(d,upperBridge,18)
 const hill=section(d,30,28)
 const sight=Math.max(...shrines.map(s=>section(d,s.d-4,12)))
 const bend=inOut(d,keep+4,keep+15,keep+19,keep+29)
 az=blendAngle(az,-PI,village*.72)
 az=blendAngle(az,Math.atan2(117-p.x,-48-p.z),castle)
 // Hold the camera over the deck until the rail is behind it, then pan to Bran.
 az=blendAngle(az,PI/2,.8*inOut(d,ford+2,ford+13,ford+19,ford+32))
 // Ease into line with the lanterns before the herd reaches the second span.
 az=blendAngle(az,-PI/2,.62*inOut(d,upperBridge-23,upperBridge-14,upperBridge-10,upperBridge-4))
 az-=.115*section(d,upperBridge,13)

 // Orbit about the path in world space. The camera does not pass through the herd.
 const startAz=Math.atan2(overlook.x-place.x,overlook.z-place.z)
 const bearing=blendAngle(startAz,az,follow)
 const chase=8.26+1.69*hill+.32*village+1.51*bridge+1.6*castle-.53*sight
 const radius=mixV(Math.hypot(overlook.x-place.x,overlook.z-place.z),chase,follow)
 const x=p.x-sin(bearing)*radius,z=p.z-cos(bearing)*radius
 const lift=2.27+hill*1.65+bridge*1.6+2.3*bend-.92*village-.98*castle-.25*sight+section(d,square+4,10)*1.25
 const y=Math.max(p.y+mixV(place.rise,lift,follow),H(x,z)+1.78)
 const field=47+7*bridge+16.8*village+33*castle+4*sight+6*hill
 const bottom=.397+.172*village+.123*castle-.053*bridge
 const pitch=Math.atan2(p.y+.03-y,radius)+Math.atan(bottom*Math.tan(field*PI/360))
 C.position.set(x,y,z)
 C.rotation.set(mixV(place.tilt,pitch,follow),bearing-PI+(place.yaw-startAz+PI)*(1-follow),0,'YXZ')
 C.fov=mixV(place.fov,field,follow)
 C.updateProjectionMatrix()
 // The portrait viewport crops the left of the field. Move the optical center
 // back to the middle as the tracking camera falls into step with the goats.
 C.projectionMatrix.elements[8]=lensShiftX*(1-follow)
 C.projectionMatrix.elements[9]=lensShiftY*(1-follow)
 C.projectionMatrixInverse.copy(C.projectionMatrix).invert()
 C.updateMatrixWorld()
 sky.position.copy(C.position)
 moon.quaternion.copy(C.quaternion)
 moon.position.copy(C.position).addScaledVector(skyward,263)
 moon.scale.setScalar(.664)
 adult(t,d,clock,idle[1]);kid(t,d,clock,idle[0])
 setFlow(t)
 R.render(S,C)
}
resize()
return {show,resize,duration,rig,routeInfo:{length,square:when(square),ford:when(ford),castle:when(keep),bridge:when(upperBridge),shrines:shrines.map(s=>[s,when(s.d)])},dispose(){
 const all=new Set()
 S.traverse(o=>{for(const m of [o.geometry,o.material,o.material?.map])if(m)all.add(m)})
 for(const m of all)m.dispose?.()
 R.dispose()
}}
}
