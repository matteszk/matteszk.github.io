/* Shaolin Snacker — single-screen arcade game. Hero sprite credits: SPRITE-CREDITS.txt. */
(() => {
  'use strict';
  const W = 384, H = 288, FLOOR = 243;
  // Contact heights follow the enlarged, 150px fighter atlas.
  const LANES=[FLOOR-17,FLOOR-113,FLOOR-147], BODY_HEIGHT=146, CROUCH_HEIGHT=94, BODY_HALF=26, REACH=90;
  const stageImage=new Image();stageImage.src='warehouse-stage.png';
  const snackImage=new Image();snackImage.src='snack-sprites.png';
  const keys = new Set();
  const C = { ink:'#10121e', navy:'#192b40', shadow:'#26334c', cream:'#f2e6c5', skin:'#deb38c', skinLight:'#f3d3a5', red:'#c63c3b', gold:'#e9bd63' };
  let canvas, ctx, running=false, raf=0, last=0, time=0, elapsed=0, spawnIn=1.6, serial=0, score=0, combo=0, health=100, wave=1, best=0, over=false, shake=0, announce=0, intro=0;
  let snacks=[], particles=[], popups=[], toastyShown=false;
  const player={x:192,z:0,vz:0,face:1,walk:0,attack:null,attackTime:0,cooldown:0,invincible:0,hurt:0,jumpPrep:0,landing:0,koTime:0};
  try {best=Number(localStorage.getItem('shaolinSnackerBest')||0)||0;} catch (_) {}
  const sound=n=>{if(typeof window.playSnackerSound==='function') window.playSnackerSound(n);};
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
  const poly=(pts,c)=>{ctx.fillStyle=c;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(Math.round(p[0]),Math.round(p[1])):ctx.moveTo(Math.round(p[0]),Math.round(p[1])));ctx.closePath();ctx.fill();};
  const line=(x,y,x2,y2,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x+.5,y+.5);ctx.lineTo(x2+.5,y2+.5);ctx.stroke();};
  function label(s,x,y,size=8,color=C.cream,align='left') {ctx.font=`${size}px "Press Start 2P", monospace`;ctx.textAlign=align;ctx.textBaseline='top';ctx.fillStyle='#111523';ctx.fillText(s,x+1,y+1);ctx.fillStyle=color;ctx.fillText(s,x,y);}
  function state(){window.onSnackerState?.({health,score,highScore:best,state:over?'gameover':'playing',wave});}
  function ensure(){canvas=document.getElementById('gameCanvas');if(!canvas){canvas=document.createElement('canvas');canvas.id='gameCanvas';(document.getElementById('ready')||document.body).append(canvas);}canvas.width=W;canvas.height=H;canvas.setAttribute('aria-label','Shaolin Snacker. A and D move and turn, W jumps, J punches, K kicks.');ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;}
  function reset(){keys.clear();time=0;elapsed=0;spawnIn=1.7;serial=0;score=0;combo=0;health=100;wave=1;over=false;shake=0;announce=0;intro=3.2;toastyShown=false;snacks=[];particles=[];popups=[];Object.assign(player,{x:192,z:0,vz:0,face:1,walk:0,attack:null,attackTime:0,cooldown:0,invincible:0,hurt:0,jumpPrep:0,landing:0,koTime:0});state();sound('start');}
  function start(){ensure();reset();if(running)return;running=true;last=0;raf=requestAnimationFrame(frame);}
  function stop(){running=false;cancelAnimationFrame(raf);keys.clear();last=0;try{localStorage.setItem('shaolinSnackerBest',String(best));}catch(_){} }
  function setKey(key,down){key=key.toLowerCase();if(!down){keys.delete(key);return;}if(keys.has(key))return;keys.add(key);if(!running)return;if(over){if(key==='j'||key==='enter'){reset();}return;}if(key==='a')player.face=-1;if(key==='d')player.face=1;if(key==='w'&&player.z===0&&player.vz===0&&player.jumpPrep===0&&player.hurt<=0){player.jumpPrep=.055;}if(key==='j')attack('punch');if(key==='k')attack('kick');}
  function isCrouching(){return keys.has('s')&&player.z===0&&player.vz===0&&player.jumpPrep<=0;}
  function pose(){return isCrouching()?'crouch':player.jumpPrep>0?'anticipation':player.z>0?(player.vz>35?'jump-rise':player.vz< -45?'jump-fall':'jump-apex'):player.landing>0?'landing':player.attack||player.walk?'active':'guard';}
  function attack(kind){if(kind==='punch'&&isCrouching())return;if(player.cooldown>0||player.hurt>0)return;if(kind==='kick'&&player.z>8)return;player.attack=kind;player.attackTime=kind==='punch'?.32:.38;player.cooldown=kind==='punch'?.38:.45;sound(kind);}
  function spawn(){const side=serial%2===0?-1:1;const first=[0,1,0,2,1,0,2,1];const lane=serial<first.length?first[serial]:Math.floor(Math.random()*3);const kinds=['can','chips','can','pretzel','cookie'];snacks.push({x:side<0?-18:W+18,y:LANES[lane],lane,side,kind:kinds[serial%kinds.length],speed:Math.min(108,49+wave*5)+Math.random()*8,age:0,spin:0,warn:.48,dead:false,hue:serial%3});serial++;}
  function burst(x,y,color,count=12){for(let i=0;i<count;i++)particles.push({x,y,vx:(Math.random()-.5)*150,vy:-35-Math.random()*115,life:.3+Math.random()*.35,color,size:Math.random()>.7?3:2});}
  function success(s){s.dead=true;combo++;const value=[100,125,175][s.lane]+Math.min(combo-1,9)*10;score+=value;best=Math.max(best,score);shake=.055;burst(s.x,s.y,s.kind==='can'?'#a6e4e4':C.gold,17);popups.push({x:s.x,y:s.y-16,text:'+'+value,life:.8});sound(s.kind==='can'?'can':'punch');if(combo>1&&combo%5===0)popups.push({x:player.x,y:FLOOR-100,text:combo+' CHAIN',life:1.1});state();}
  function hit(s){s.dead=true;if(player.invincible>0)return;health=Math.max(0,health-20);combo=0;player.invincible=1.15;player.hurt=.26;player.attack=null;shake=.22;player.x=Math.max(74,Math.min(W-74,player.x-s.side*8));burst(player.x,FLOOR-player.z-83,'#e77a66',10);sound('hit');if(health===0){over=true;player.koTime=0;try{localStorage.setItem('shaolinSnackerBest',String(best));}catch(_){} }state();}
  function update(dt){time+=dt;if(!over){elapsed+=dt;if(!toastyShown&&elapsed>=20){toastyShown=true;window.onSnackerToasty?.();}intro=Math.max(0,intro-dt);const nextWave=1+Math.floor(elapsed/24);if(nextWave>wave){wave=nextWave;announce=2;health=Math.min(100,health+5);state();}announce=Math.max(0,announce-dt);player.cooldown=Math.max(0,player.cooldown-dt);player.hurt=Math.max(0,player.hurt-dt);player.invincible=Math.max(0,player.invincible-dt);if(player.attackTime>0){player.attackTime-=dt;if(player.attackTime<=0)player.attack=null;}
    if(isCrouching()&&player.attack==='punch'){player.attack=null;player.attackTime=0;}
    const dx=(keys.has('d')?1:0)-(keys.has('a')?1:0);player.landing=Math.max(0,player.landing-dt);if(dx&&player.hurt===0&&!isCrouching()&&player.jumpPrep<=0&&player.landing<=0){player.face=dx;player.x=Math.max(74,Math.min(W-74,player.x+dx*94*dt));player.walk+=dt*11;}else player.walk=0;
    if(player.jumpPrep>0){player.jumpPrep-=dt;if(player.jumpPrep<=0){player.jumpPrep=0;player.vz=268;}}
    if(player.vz!==0||player.z>0){player.z+=player.vz*dt;player.vz-=810*dt;if(player.z<=0&&player.vz<=0){player.z=0;player.vz=0;player.landing=.085;}}
    spawnIn-=dt;if(spawnIn<=0&&snacks.length<Math.min(4,2+Math.floor(wave/2))){spawn();spawnIn=Math.max(.76,1.7-wave*.10)+Math.random()*.35;}
    for(const s of snacks){s.age+=dt;if(s.warn>0){s.warn-=dt;continue;}s.x-=s.side*s.speed*dt;s.spin+=dt*2;const distance=(s.x-player.x)*player.face;const crouch=isCrouching();let attackY=FLOOR-player.z-(player.z>15?112:116);let correct=false;
      if(player.attack==='punch'&&player.attackTime<.28){correct=(s.lane===1&&player.z<12)||(s.lane===2&&player.z>15);}
      if(player.attack==='kick'&&player.attackTime<.32){attackY=FLOOR-player.z-17;correct=s.lane===0&&player.z<10;}
      if(correct&&distance>10&&distance<REACH&&Math.abs(s.y-attackY)<19){success(s);continue;}
      const head=FLOOR-player.z-(crouch?CROUCH_HEIGHT:BODY_HEIGHT),feet=FLOOR-player.z,itemRadius=s.kind==='can'?18:16;
      if(Math.abs(s.x-player.x)<BODY_HALF&&s.y+itemRadius>head&&s.y-itemRadius<feet){hit(s);continue;}if(s.x<-40||s.x>W+40){s.dead=true;combo=0;}
    }
    snacks=snacks.filter(s=>!s.dead);
  }
  if(over)player.koTime+=dt;
  shake=Math.max(0,shake-dt);particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=280*dt;p.life-=dt;});particles=particles.filter(p=>p.life>0);popups.forEach(p=>{p.life-=dt;p.y-=23*dt;});popups=popups.filter(p=>p.life>0);
  }
  function stageFan(cx,cy,r){
    // Eight-frame stepped motion keeps the loop in the sprite-art idiom.
    const turn=Math.floor(time*10)%16*Math.PI/8;
    const point=(radius,angle)=>[cx+Math.cos(angle)*radius,cy+Math.sin(angle)*radius];
    for(let i=0;i<4;i++){
      const a=turn+i*Math.PI/2;
      poly([point(4,a-.3),point(r*.91,a+.06),point(r*.98,a+.38),point(r*.72,a+.70),point(5,a+.9)],'#344958');
      poly([point(7,a-.08),point(r*.88,a+.12),point(r*.85,a+.26),point(8,a+.4)],'#526472');
    }
    rect(cx-3,cy-3,6,6,'#182c3a');rect(cx-2,cy-2,3,2,'#819293');
    // A fixed safety grate in front makes the rotating blades read as machinery.
    line(cx-r+2,cy,cx+r-2,cy,'#102331',1);line(cx,cy-r+2,cx,cy+r-2,'#102331',1);
  }
  function animatedStage(){
    stageFan(273,77,24);
    const pulse=.72+Math.sin(time*2)*.12;
    ctx.save();ctx.globalAlpha=pulse;
    rect(96,60,16,2,'#ffce85');rect(192,60,16,2,'#ffce85');
    ctx.globalAlpha=.2+Math.sin(time*1.6)*.08;
    rect(281,127,26,62,'#8bc7d5');ctx.restore();
    // Slow drifting vapor from the old cooling pipe, with a six-second repeat.
    for(let i=0;i<3;i++){
      const p=((time*.16+i/3)%1), x=315+Math.sin(p*7+i)*3,y=127-p*33;
      ctx.globalAlpha=(1-p)*.28;
      rect(x,y,4+p*5,2,'#b7cad0');rect(x+2,y-2,4+p*3,2,'#8baebc');
    }
    ctx.globalAlpha=1;
    // Tiny moving sunset glints outside the open shutter.
    for(let i=0;i<6;i++){const phase=(time*.8+i*.61)%3;rect(6+i*9,166+i%3*3,2+Math.floor(phase),1,i%2?'#ffbc6a':'#f48b48');}
  }
  function background(){
    if(stageImage.complete&&stageImage.naturalWidth){ctx.drawImage(stageImage,0,0,W,H);animatedStage();}
    else backgroundFallback();
  }
  function backgroundFallback(){
    rect(0,0,W,H,'#172532');rect(0,39,W,190,'#28414a');
    for(let y=44;y<213;y+=18){rect(0,y,W,1,'#34515a');for(let x=(Math.floor(y/18)%2)*27;x<W;x+=54)rect(x,y,1,18,'#1f3742');}
    // Rear window, structural columns, warm fluorescent fittings.
    rect(125,48,134,91,'#142932');rect(129,51,126,84,'#718e8c');rect(132,54,120,78,'#456a77');
    for(let x=138;x<250;x+=29){rect(x,57,20,68,'#4e7780');rect(x,57,3,68,'#739896');rect(x+3,57,17,3,'#7fa5a1');}
    rect(188,52,5,82,'#152f3c');rect(132,94,120,4,'#233d48');rect(123,136,138,5,'#21313c');
    rect(151,43,80,5,'#080e19');rect(156,44,70,3,'#e4d7ab');
    for(const x of [9,267]){rect(x,62,108,159,'#152d38');rect(x+5,67,98,151,'#1c3441');for(const y of [105,153,201]){rect(x+2,y,104,5,'#496671');rect(x+2,y+5,104,4,'#102332');rect(x+3,y,101,1,'#8da297');}rect(x,62,5,164,'#5c7372');rect(x+103,62,5,164,'#4b6467');
      for(let shelf=0;shelf<3;shelf++){const y=102+shelf*48;for(let n=0;n<7;n++){let xx=x+10+n*13;if(shelf===0){rect(xx,y-23,9,23,n%2?'#b55d4f':'#d6ad66');rect(xx+1,y-20,7,3,'#edcd83');rect(xx+2,y-14,5,6,'#73433e');}else if(shelf===1){rect(xx,y-24,9,24,n%3?'#8eaaa3':'#b5798b');rect(xx,y-25,9,2,'#c8d4be');rect(xx+1,y-18,3,13,'#b2c9bd');rect(xx+1,y-10,7,2,'#4c717d');}else{rect(xx,y-17,11,17,n%2?'#956b4d':'#ad814e');rect(xx,y-17,11,2,'#c3a270');rect(xx+5,y-15,1,15,'#79553e');}}}}
    // A shelf of supplies beneath the window and a small wall clock.
    rect(139,164,104,6,'#70817a');rect(144,170,5,50,'#23333d');rect(235,170,5,50,'#23333d');
    for(let x=146;x<234;x+=28){rect(x,145,23,19,'#b0875a');rect(x+1,145,21,3,'#dbc48a');rect(x+10,145,4,19,'#d1ad75');rect(x+4,153,5,4,'#655440');}
    rect(185,69,13,13,'#e3dbb8');rect(187,71,9,9,'#a6b0a2');rect(191,72,1,5,'#203845');rect(191,76,4,1,'#203845');
    rect(0,221,W,7,'#102231');rect(0,228,W,60,'#324653');rect(0,229,W,2,'#8a9688');
    for(let y=238;y<H;y+=14){rect(0,y,W,1,'#465c64');for(let x=((y-238)/14%2)*28;x<W;x+=56)rect(x,y,1,14,'#253943');}
    // Perspective seams and amber front edge.
    line(0,287,106,231,'#1d303e');line(384,287,278,231,'#1d303e');line(90,287,147,231,'#1d303e');line(294,287,237,231,'#1d303e');rect(0,279,W,9,'#142530');rect(0,279,W,2,'#94784b');
    // Floor stock cases, behind the action plane.
    box(19,206,26,22,'#b18a58');box(40,213,30,15,'#a86e48');box(320,209,32,19,'#bb925f');
  }
  function box(x,y,w,h,c){rect(x,y,w,h,'#15222c');rect(x+1,y+1,w-2,h-2,c);rect(x+2,y+2,w-4,3,'#d6b17a');rect(x+w/2-2,y+1,4,h-2,'#c7a06b');rect(x+4,y+h/2,w/4,3,'#6a5241');}
  function fighter(){
    const crouch=isCrouching(), air=player.z>0;
    let group='idle', frame=Math.floor(time*6)%4;
    if(over){group='ko';frame=Math.min(2,Math.floor((player.koTime||0)/.12));}
    else if(player.hurt>0){group='hurt';frame=player.hurt>.16?0:player.hurt>.08?1:3;}
    else if(player.attack==='punch'){
      group=air?'jumpPunch':'punch';frame=player.attackTime>.27?0:player.attackTime>.06?1:2;
    }else if(player.attack==='kick'){
      group='kick';frame=player.attackTime>.32?0:player.attackTime>.08?1:2;
    }else if(crouch||player.jumpPrep>0||player.landing>0){group='crouch';frame=0;}
    else if(air){group='jump';frame=player.vz>160?1:player.vz>55?2:player.vz> -55?3:player.vz> -160?4:5;}
    else if(player.walk>0){group='walk';frame=Math.floor(player.walk)%5;}
    const shadowScale=Math.max(.63,1-player.z/145);ctx.save();ctx.globalAlpha=Math.max(.16,.36-player.z/220);ctx.translate(player.x,FLOOR);ctx.scale(shadowScale,shadowScale);poly([[-38,3],[-26,-2],[27,-2],[39,3],[24,7],[-23,7]],'#081523');ctx.restore();
    if(player.invincible>0&&!over&&Math.floor(time*14)%2===0)return;
    // Only the complete source frame is mirrored for facing. No body geometry or stretching.
    if(!window.SnackerHero?.draw(ctx,group,frame,player.x,FLOOR-player.z,player.face)){
      label(window.SnackerHero?.failed?'SPRITE LOAD ERROR':'LOADING...',player.x,FLOOR-35,5,'#d6d1bd','center');
    }
  }
  const FOOD_FRAMES={can:[127,105,271,514,20,38],chips:[540,93,466,528,31,36],pretzel:[1057,151,537,451,34,29],cookie:[1652,138,493,454,31,29]};
  function snack(s){if(s.warn>0){const x=s.side<0?8:W-8;label('!',x,s.y-6,10,'#f4d477','center');return;}ctx.save();ctx.translate(Math.round(s.x),Math.round(s.y));const bob=Math.sin(s.age*9)*1;ctx.translate(0,Math.round(bob));
    if(snackImage.complete&&snackImage.naturalWidth){
      const f=FOOD_FRAMES[s.kind];const sway=s.kind==='can'?Math.sin(s.age*4)*.08:Math.sin(s.age*5)*.12;ctx.rotate(sway);
      ctx.drawImage(snackImage,f[0],f[1],f[2],f[3],-f[4]/2,-f[5]/2,f[4],f[5]);ctx.restore();return;
    }
    if(s.kind==='can'){rect(-7,-13,14,26,'#13253a');rect(-6,-12,12,24,'#cfdfd4');rect(-5,-9,10,18,s.hue===1?'#a0c7c4':s.hue===2?'#c4a2b6':'#9eb9d4');rect(-4,-9,2,18,'#e2e6d6');rect(-6,-12,12,2,'#e9ead4');rect(-4,-14,8,2,'#90a9ae');rect(-1,-13,4,1,'#2d5668');rect(-6,10,12,2,'#899da6');poly([[-5,3],[5,-1],[5,3],[-5,7]],'#497991');rect(-2,-5,5,1,'#f4edca');rect(-3,-3,7,1,'#f4edca');rect(-1,7,4,1,'#e9d2a2');}
    if(s.kind==='chips'){poly([[-10,-13],[8,-13],[11,-8],[8,12],[-8,12],[-11,-6]],'#5c303b');poly([[-9,-12],[7,-12],[9,-7],[6,10],[-7,10],[-9,-6]],'#cc654c');rect(-8,-12,15,3,'#f2bf65');rect(-7,9,14,3,'#dda65b');poly([[-5,-6],[4,-8],[7,-1],[0,6],[-6,2]],'#efc26f');rect(-3,-3,4,3,'#b87f39');rect(4,-8,2,11,'#e98b61');}
    if(s.kind==='pretzel'){const pts=[[-7,-9],[1,-12],[8,-8],[9,-1],[5,3],[9,8],[4,12],[-3,7],[-8,11],[-12,7],[-6,1],[-11,-3]];poly(pts,'#73462d');poly(pts.map(p=>[p[0]*.8,p[1]*.8]),'#d79b4d');rect(-5,-6,4,5,'#284451');rect(3,-5,3,5,'#284451');rect(-1,3,3,3,'#284451');rect(-5,-9,2,2,'#ead7a6');rect(5,4,2,2,'#ead7a6');rect(-7,6,2,2,'#ead7a6');}
    if(s.kind==='cookie'){poly([[-5,-11],[5,-11],[11,-5],[11,5],[5,11],[-5,11],[-11,5],[-11,-5]],'#805139');poly([[-5,-9],[5,-9],[9,-5],[9,5],[5,9],[-5,9],[-9,5],[-9,-5]],'#d3a561');rect(-4,-6,3,3,'#6f4c3d');rect(4,-2,3,3,'#6f4c3d');rect(-5,3,3,3,'#6f4c3d');rect(1,5,2,2,'#6f4c3d');rect(-7,-4,2,3,'#edcb81');}
    ctx.restore();
  }
  function hud(){rect(0,0,W,37,'#101a29');rect(0,35,W,2,'#89714d');label('HEALTH',10,7,6,'#ddc992');rect(10,18,112,9,'#0a111d');rect(11,19,110,7,'#553e43');rect(11,19,Math.round(110*health/100),7,health>40?'#d6b648':'#db644b');rect(11,19,Math.round(110*health/100),2,health>40?'#fff0a1':'#ffa079');for(let n=1;n<5;n++)rect(10+n*22,19,1,7,'#30443a');label(String(score).padStart(6,'0'),W-10,8,10,'#f1d18c','right');label('BEST '+String(best).padStart(6,'0'),W-10,24,5,'#9eb5bd','right');label('SHIFT '+String(wave).padStart(2,'0'),10,267,6,'#b9c6bd');if(combo>1)label(combo+' CHAIN',W-10,267,6,'#e5bb70','right');}
  function draw(){ctx.clearRect(0,0,W,H);ctx.save();if(shake>0)ctx.translate(Math.round((Math.random()-.5)*shake*20),Math.round((Math.random()-.5)*shake*16));background();snacks.filter(s=>s.lane===2).forEach(snack);fighter();snacks.filter(s=>s.lane!==2).forEach(snack);particles.forEach(p=>rect(p.x,p.y,p.size,p.size,p.color));popups.forEach(p=>label(p.text,p.x,p.y,6,'#f5df9d','center'));ctx.restore();hud();
    if(intro>0&&!over){ctx.globalAlpha=Math.min(1,intro);rect(29,250,326,16,'#17212ce6');label('A D MOVE   W JUMP   J PUNCH   K KICK',W/2,255,5,'#e6d5ab','center');ctx.globalAlpha=1;}
    if(announce>0&&!over){label('SHIFT '+String(wave).padStart(2,'0'),W/2,99,12,'#efd894','center');}
    if(over){rect(0,39,W,249,'#0b1422a6');label('SHIFT OVER',W/2,110,17,'#edc985','center');label('SCORE '+String(score).padStart(6,'0'),W/2,145,9,'#d5ded1','center');if(Math.floor(time*2)%2===0)label('J TO TRY AGAIN',W/2,180,8,'#b7ccc6','center');}
  }
  function frame(now){if(!running)return;if(document.hidden){last=now;raf=requestAnimationFrame(frame);return;}const dt=last?Math.min((now-last)/1000,.033):0;last=now;update(dt);draw();raf=requestAnimationFrame(frame);}
  window.SnackerGame={start,stop,setKey,getState:()=>({health,score,highScore:best,wave,elapsed,pose:pose(),x:player.x,jumpHeight:player.z,state:over?'gameover':running?'playing':'stopped'})};
})();
