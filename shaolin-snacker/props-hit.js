/* Native, projected link hit regions for the CSS-3D cartons.
   The visible planes stay in-world; this avoids inconsistent 3D hit testing. */
(() => {
  'use strict';
  const arcade=document.getElementById('arcade');
  const crates=[...document.querySelectorAll('.world-crate')];
  if(!arcade||!crates.length)return;
  const layer=document.createElement('nav');
  layer.className='props-hit-layer';
  layer.setAttribute('aria-label','Matthew’s portfolio links');
  document.body.append(layer);
  const entries=crates.map(crate=>{
    const link=document.createElement('a');
    link.className='props-hit-link';
    for(const attr of ['href','target','rel','aria-label']){
      const value=crate.getAttribute(attr);if(value)link.setAttribute(attr,value);
    }
    link.title=crate.getAttribute('aria-label')||'';
    const text=document.createElement('span');text.textContent=link.title;link.append(text);
    layer.append(link);
    crate.tabIndex=-1;
    crate.setAttribute('aria-hidden','true');
    const probes=Array.from({length:8},(_,i)=>{
      const probe=document.createElement('i');
      probe.className='crate-hit-probe';probe.setAttribute('aria-hidden','true');
      crate.append(probe);return {element:probe,index:i};
    });
    const highlight=on=>crate.classList.toggle('crate-targeted',on);
    link.addEventListener('pointerenter',()=>highlight(true));
    link.addEventListener('pointerleave',()=>highlight(false));
    link.addEventListener('focus',()=>highlight(true));
    link.addEventListener('blur',()=>highlight(false));
    return {crate,link,probes};
  });
  // Andrew's monotone chain: the projected cuboid's silhouette is convex.
  function hull(points){
    const pts=points.sort((a,b)=>a.x-b.x||a.y-b.y);
    const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
    const lower=[],upper=[];
    for(const p of pts){while(lower.length>1&&cross(lower.at(-2),lower.at(-1),p)<=0)lower.pop();lower.push(p);}
    for(const p of [...pts].reverse()){while(upper.length>1&&cross(upper.at(-2),upper.at(-1),p)<=0)upper.pop();upper.push(p);}
    lower.pop();upper.pop();return lower.concat(upper);
  }
  function sizeProbes(){
    for(const {crate,probes} of entries){
      const css=getComputedStyle(crate),w=parseFloat(css.width),h=parseFloat(css.height),d=parseFloat(css.getPropertyValue('--d'));
      for(const {element,index:i} of probes)element.style.transform=`translate3d(${i&1?w:0}px,${i&2?h:0}px,${i&4?-d:0}px)`;
    }
  }
  let raf=0,animateUntil=0;
  function update(now){
    raf=0;
    const playing=arcade.classList.contains('playing');
    layer.hidden=playing;
    for(const entry of entries){
      const {crate,link,probes}=entry;
      link.tabIndex=playing?-1:0;
      if(playing){crate.classList.remove('crate-targeted');continue;}
      const polygon=hull(probes.map(({element})=>{
        const r=element.getBoundingClientRect();return {x:r.left,y:r.top};
      }));
      link.style.clipPath=`polygon(${polygon.map(p=>`${p.x.toFixed(2)}px ${p.y.toFixed(2)}px`).join(',')})`;
    }
    if(now<animateUntil)raf=requestAnimationFrame(update);
  }
  function refresh(){
    sizeProbes();animateUntil=performance.now()+1650;
    if(!raf)raf=requestAnimationFrame(update);
  }
  new MutationObserver(refresh).observe(arcade,{attributes:true,attributeFilter:['class']});
  window.addEventListener('resize',refresh);
  window.addEventListener('pageshow',refresh);
  document.querySelector('.camera')?.addEventListener('transitionrun',refresh);
  document.querySelector('.machine-space')?.addEventListener('transitionrun',refresh);
  refresh();
})();
