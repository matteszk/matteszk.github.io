/* Shaolin Snacker — original raster animation atlas generated from the cabinet hero.
 * Twenty-five individually illustrated poses; every draw uses a complete bitmap frame.
 * Uniform whole-frame scaling and horizontal facing reflection only. No limb geometry.
 */
(() => {
  'use strict';
  const SCALE = 150 / 230;
  // Source bounds were checked against the actual alpha silhouettes, rather than
  // assuming the artist's rows fit an exact grid. Anchors preserve a common ground
  // plane and keep tucked feet above the virtual baseline during a jump.
  const cell = (x,y,right,bottom,originX,baseline) => ({x,y,w:right-x+1,h:bottom-y+1,ax:originX-x,ay:baseline-y});
  const poses = [
    cell(45,15,196,250,120,248), // 0 guard
    cell(302,35,449,250,375,248), // 1 breathing guard
    cell(540,18,693,249,617,248), // 2 ready guard
    cell(796,12,962,250,872,248), // 3 walking stride
    cell(1076,13,1181,250,1128,248), // 4 walking passing
    cell(59,266,176,500,118,498), // 5 walking alternate passing
    cell(294,267,451,500,371,498), // 6 walking alternate stride
    cell(559,265,691,478,617,498), // 7 jumping rise, forward knee up
    cell(814,257,941,438,875,498), // 8 jumping apex, tucked knees
    cell(1061,258,1198,494,1129,498), // 9 falling, rear leg extends
    cell(34,591,190,741,112,740), // 10 planted deep crouch
    cell(286,559,441,741,365,740), // 11 crouch transition
    cell(528,508,700,742,612,740), // 12 punch anticipation
    cell(769,508,989,741,850,740), // 13 extended straight punch
    cell(1037,511,1211,742,1125,740), // 14 punch recovery
    cell(27,831,198,985,99,983), // 15 low kick anticipation
    cell(259,828,485,983,326,983), // 16 low sweeping kick
    cell(544,815,680,983,608,983), // 17 low kick recovery
    cell(794,755,950,957,858,983), // 18 airborne punch anticipation
    cell(1054,758,1234,941,1112,983), // 19 airborne punch extension
    cell(46,1011,190,1235,110,1241), // 20 airborne punch recovery
    cell(267,1030,461,1242,365,1241), // 21 recoiling from hit
    cell(519,1055,684,1242,602,1241), // 22 regaining guard after hit
    cell(722,1080,972,1241,854,1241), // 23 knockdown tumble
    cell(985,1175,1253,1242,1119,1241) // 24 prone knockout
  ];
  const pick=(...indices)=>indices.map(i=>poses[i]);
  // Group counts match the game's animation state machine. Repeated guard poses
  // provide a breathing loop; actual motion frames remain distinct source art.
  const groups={
    idle:pick(0,2,0,2),
    walk:pick(3,4,6,5,3),
    jump:pick(11,7,7,8,9,9,11),
    crouch:pick(10),
    punch:pick(12,13,14),
    kick:pick(15,16,17),
    jumpPunch:pick(18,19,20),
    hurt:pick(21,21,22,22),
    ko:pick(21,23,24)
  };
  const image=new Image();
  let ready=false,failed=false;
  image.onload=()=>{ready=image.naturalWidth===1254&&image.naturalHeight===1254;failed=!ready;};
  image.onerror=()=>{failed=true;};
  image.src='snacker-hero-atlas-v1.png';
  window.SnackerHero={
    get ready(){return ready;},get failed(){return failed;},
    draw(ctx,group,index,x,y,face){
      if(!ready)return false;
      const list=groups[group]||groups.idle;
      const f=list[Math.max(0,Math.min(list.length-1,index|0))];
      ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(face,1);
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(image,f.x,f.y,f.w,f.h,Math.round(-f.ax*SCALE),Math.round(-f.ay*SCALE),Math.round(f.w*SCALE),Math.round(f.h*SCALE));
      ctx.restore();return true;
    },
    frames:groups,
    metrics:{scale:SCALE,standingHeight:150,crouchHeight:96,punchHeight:116,jumpPunchHeight:112,kickHeight:15,reach:82}
  };
})();
