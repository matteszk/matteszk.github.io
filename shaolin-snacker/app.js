const $ = s => document.querySelector(s);
const arcade = $('#arcade'), pressed = new Set();
let started = false, coinInserting = false, coinTimer = 0;
function resize(){
 const scale=Math.min((innerHeight-54)/1020,(innerWidth-32)/850,1.05);
 document.documentElement.style.setProperty('--machine-scale',Math.max(.28,scale));
}
resize();window.addEventListener('resize',resize);
function start(){
 if(started||coinInserting)return;
 started=true;hideToasty();$('#gameStatus').textContent='';arcade.classList.add('playing');$('#attract').hidden=true;$('#ready').hidden=false;$('#exit').hidden=false;
 $('#exit').focus({preventScroll:true});window.SnackerGame.start();
}
function exit(){
 started=false;hideToasty();$('#gameStatus').textContent='';window.SnackerGame.stop();arcade.classList.remove('playing');$('#attract').hidden=false;$('#ready').hidden=true;$('#exit').hidden=true;
 pressed.clear();render();$('#start').focus({preventScroll:true});
}
function render(){
 const x=Number(pressed.has('d'))-Number(pressed.has('a')),y=Number(pressed.has('s'))-Number(pressed.has('w'));
 $('#pivot').style.transform=`rotateX(${-y*23}deg) rotateY(${x*22}deg)`;
 $('#ball').style.transform=`translate(-50%,-50%) translateZ(36px) rotateY(${-x*22}deg) rotateX(${y*23}deg) rotateX(-43deg) rotateY(calc(-1 * var(--control-camera-y)))`;
 document.querySelectorAll('[data-input]').forEach(el=>el.classList.toggle('down',pressed.has(el.dataset.input)));
}
function setKey(key,down){
 if(!'wasdjk'.includes(key)||key.length!==1)return;
 if(down&&pressed.has(key))return;
 down?pressed.add(key):pressed.delete(key);render();if(started)window.SnackerGame.setKey(key,down);
}
function releaseAll(){for(const key of pressed)window.SnackerGame?.setKey(key,false);pressed.clear();render();}
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;const key=e.key.toLowerCase();
 if(e.target instanceof Element&&e.target.closest('a[href]'))return;
 if(key==='escape'&&coinInserting){e.preventDefault();cancelCoinInsert();return;}
 if(e.target instanceof Element&&e.target.closest('#coinInsert')&&(key==='enter'||key===' '))return;
 if(key==='escape'&&started){e.preventDefault();exit();return;}
 if(key==='enter'){e.preventDefault();if(!started)start();else window.SnackerGame.setKey('enter',true);return;}
 if('wasdjk'.includes(key)&&key.length===1){e.preventDefault();setKey(key,true);}
});
window.addEventListener('keyup',e=>setKey(e.key.toLowerCase(),false));
window.addEventListener('blur',releaseAll);
document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseAll();});
$('#start').addEventListener('click',start);$('#exit').addEventListener('click',exit);
$('#cabinet').addEventListener('click',()=>{if(!started)start();});
document.querySelectorAll('[data-input]').forEach(el=>{
 el.addEventListener('pointerdown',e=>{e.preventDefault();if(!started)start();el.setPointerCapture(e.pointerId);setKey(el.dataset.input,true);});
 for(const name of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(name,()=>setKey(el.dataset.input,false));
 el.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();setKey(el.dataset.input,true);}});
 el.addEventListener('keyup',e=>{if(e.key===' '){e.preventDefault();setKey(el.dataset.input,false);}});
});
const stick=$('.joystick-zone');
function stickInput(e){const r=stick.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;setKey('a',x<-.18);setKey('d',x>.18);setKey('w',y<-.18);setKey('s',y>.22);}
stick.addEventListener('pointerdown',e=>{e.preventDefault();if(!started)start();stick.setPointerCapture(e.pointerId);stickInput(e);});
stick.addEventListener('pointermove',e=>{if(stick.hasPointerCapture(e.pointerId))stickInput(e);});
for(const name of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(name,()=>['w','a','s','d'].forEach(k=>setKey(k,false)));
window.onSnackerState=({state,score,health})=>{if(state==='gameover')$('#gameStatus').textContent=`Game over. Score ${score}. Press J to play again.`;};

let toastyTimer=0;
function hideToasty(){clearTimeout(toastyTimer);const pop=$('#toasty');pop.hidden=true;pop.classList.remove('show');}
window.onSnackerToasty=()=>{
 const portrait=$('#toastyPortrait');
 if(!portrait.currentSrc||!portrait.complete||!portrait.naturalWidth)return;
 const pop=$('#toasty');pop.hidden=false;pop.classList.remove('show');void pop.offsetWidth;pop.classList.add('show');
 $('#gameStatus').textContent='Toasty!';toastyTimer=setTimeout(hideToasty,1900);
};

// A quarter follows the left mechanism's physical slot before the camera moves.
const coinInsert=$('#coinInsert'),coinMechanism=coinInsert.closest('.coin-mechanism');
function cancelCoinInsert(){
 clearTimeout(coinTimer);coinInserting=false;coinMechanism.classList.remove('inserting');coinInsert.disabled=false;
}
coinInsert.addEventListener('click',event=>{
 event.preventDefault();event.stopPropagation();
 if(started||coinInserting)return;
 coinInserting=true;coinInsert.disabled=true;coinMechanism.classList.add('inserting');
 const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?220:1000;
 coinTimer=setTimeout(()=>{cancelCoinInsert();start();},duration);
});
