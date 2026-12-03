
// Vector characters drawn live every frame (MaryMarii's own designs): bendy arms with 2-bone IK,
// head tilt with follow-through, springy ears, blinking, squash & stretch.
let X=null;const W=1080,H=1350,INK='#2B1D16';let LW=12;
function KS_use(ctx){X=ctx;}
const IM={};
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2, back=t=>{const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
const smooth=(a,b,t)=>a+(b-a)*ease(cl(t)), mix=(a,b,k)=>a+(b-a)*k;
const S=H/297, OX=(W-210*S)/2;
function page(n,dim=.28){X.fillStyle='#e9e4dc';X.fillRect(0,0,W,H);X.drawImage(IM['pg-'+n],OX,0,210*S,H);
  const g=X.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(20,20,30,${dim})`);g.addColorStop(1,`rgba(20,20,30,${dim+.15})`);X.fillStyle=g;X.fillRect(0,0,W,H);}
function scanIntro(t){if(t>1)return;X.save();X.strokeStyle=`rgba(255,255,255,${1-t})`;X.lineWidth=8;const p=40+30*t;X.strokeRect(OX+p,p,210*S-2*p,H-2*p);X.restore();}
function bubble(text,y,a,size=64,col='#2B1D16'){if(a<=0)return;X.save();X.globalAlpha=cl(a);X.font=`800 ${size}px DejaVu Sans, sans-serif`;
  const w=X.measureText(text).width+80,h=size+46,x=(W-w)/2;X.fillStyle='#fff';X.strokeStyle=col;X.lineWidth=6;X.beginPath();X.roundRect(x,y,w,h,h/2);X.fill();X.stroke();
  X.fillStyle=col;X.textAlign='center';X.textBaseline='middle';X.fillText(text,W/2,y+h/2+3);X.restore();}
function shadow(cx,y,w,a=.25){X.save();X.fillStyle=`rgba(0,0,0,${a})`;X.beginPath();X.ellipse(cx,y,Math.max(w,.1),Math.max(w*.16,.1),0,0,7);X.fill();X.restore();}

// ---------- drawing helpers (local units, ~1000 tall character, feet at y=0)
function ell(cx,cy,rx,ry,rot=0){const p=new Path2D();p.ellipse(cx,cy,rx,ry,rot,0,Math.PI*2);return p;}
function shape(p,fill,lw=LW){X.fillStyle=fill;X.fill(p);X.lineWidth=lw;X.strokeStyle=INK;X.lineJoin='round';X.stroke(p);}
function heartPath(r){const p=new Path2D();p.moveTo(0,r*.95);p.bezierCurveTo(-r*1.9,-r*.2,-r*1.05,-r*1.55,0,-r*.62);p.bezierCurveTo(r*1.05,-r*1.55,r*1.9,-r*.2,0,r*.95);p.closePath();return p;}
function drawHeart(x,y,r,rot=0){r=Math.max(r,.5);X.save();X.translate(x,y);X.rotate(rot);shape(heartPath(r),'#E05A5F',LW*.9);
  X.fillStyle='rgba(255,255,255,.55)';X.beginPath();X.ellipse(-r*.55,-r*.6,r*.22,r*.13,-.6,0,7);X.fill();X.restore();}
function ik(S,T,a,b,side){ // 2-bone IK; elbow bends outward
  let dx=T[0]-S[0],dy=T[1]-S[1],d=Math.hypot(dx,dy);const dm=Math.min(d,a+b-1);if(d>dm){dx*=dm/d;dy*=dm/d;d=dm}
  const ang=Math.atan2(dy,dx),cosA=cl((a*a+d*d-b*b)/(2*a*d),-1,1),A=Math.acos(cosA);
  const e1=[S[0]+a*Math.cos(ang+A),S[1]+a*Math.sin(ang+A)],e2=[S[0]+a*Math.cos(ang-A),S[1]+a*Math.sin(ang-A)];
  const E=(e1[0]*side>e2[0]*side)?e1:e2; return [E,[S[0]+dx,S[1]+dy]];}
function arm(ch,S,T,side,bodyClip){
  const [E,P]=ik(S,T,ch.upper,ch.lower,side), w=ch.armW, LC=ch.limb||ch.col;
  X.lineCap='round';X.lineJoin='round';
  const path=new Path2D();path.moveTo(...S);path.quadraticCurveTo(E[0],E[1],(E[0]+P[0])/2,(E[1]+P[1])/2);path.lineTo(...P);
  X.strokeStyle=INK;X.lineWidth=w+LW*2;X.stroke(path);X.strokeStyle=LC;X.lineWidth=w;X.stroke(path);
  // shoulder: hide the outline inside the body so the arm grows out of it
  X.save();X.clip(bodyClip);X.fillStyle=LC;X.beginPath();X.arc(S[0],S[1],w*.5+LW+2,0,7);X.fill();X.restore();
  // paw with two finger lines
  const fa=Math.atan2(P[1]-E[1],P[0]-E[0]);
  if(ch.wing){X.save();X.translate(...P);X.rotate(fa);const p=new Path2D();p.moveTo(-ch.paw*.9,-ch.paw*.6);p.quadraticCurveTo(ch.paw*.6,-ch.paw*.9,ch.paw*1.5,0);p.lineTo(ch.paw*.9,ch.paw*.25);p.lineTo(ch.paw*1.1,ch.paw*.5);p.lineTo(ch.paw*.4,ch.paw*.6);p.lineTo(ch.paw*.5,ch.paw*.85);p.quadraticCurveTo(-ch.paw*.6,ch.paw*.8,-ch.paw*.9,-ch.paw*.6);p.closePath();shape(p,LC);X.restore();return;}
  if(ch.flipper){shape(ell(P[0],P[1],ch.paw*1.15,ch.paw*.62,fa),LC);return;}
  if(ch.claw){X.save();X.translate(...P);X.rotate(fa);const o=(Math.sin(((ch._t||0))*6)+1)*.12;
    for(const sg of[-1,1]){X.save();X.rotate(sg*(.32+o));shape(ell(ch.paw*.9,0,ch.paw*1.05,ch.paw*.5),LC);X.restore();}shape(ell(0,0,ch.paw*.7,ch.paw*.7),LC);X.restore();return;}
  shape(ell(P[0],P[1],ch.paw,ch.paw*.92,fa),LC);
  X.save();X.translate(...P);X.rotate(fa);X.strokeStyle=INK;X.lineWidth=LW*.55;X.lineCap='round';
  for(const o of[-.32,.32]){X.beginPath();X.moveTo(ch.paw*.25,o*ch.paw);X.lineTo(ch.paw*.95,o*ch.paw*.9);X.stroke();}X.restore();}
function eyes(ch,st){const b=st.blink;for(const s of[-1,1]){const ex=s*ch.eyeX,ey=ch.eyeY;if(ch.eyeRing){X.fillStyle=ch.ringCol||'#fff';X.beginPath();X.ellipse(ex+st.look*10,ey,ch.eyeR*1.45,ch.eyeR*1.5,0,0,7);X.fill();}X.save();X.translate(ex+st.look*10,ey);X.scale(1,b);
  X.fillStyle=INK;X.beginPath();X.ellipse(0,0,ch.eyeR,ch.eyeR*1.08,0,0,7);X.fill();X.fillStyle='#fff';X.beginPath();X.ellipse(ch.eyeR*.32,-ch.eyeR*.38,ch.eyeR*.36,ch.eyeR*.3,0,0,7);X.fill();X.restore();
  X.strokeStyle=INK;X.lineWidth=LW*.6;X.lineCap='round';X.beginPath();const by=ey-ch.eyeR*2.3-st.brow*10,sd=-(st.sad||0)*18*s;X.moveTo(ex-26,by+8+sd);X.quadraticCurveTo(ex,by-8,ex+26,by+8-sd);X.stroke();}}
function face(ch,st){const ny=ch.noseY;
  if(ch.muzzle)shape(ell(0,ny+28,ch.muzzle[0],ch.muzzle[1]),ch.light,LW*.7);
  if(ch.patches){for(const s of[-1,1])shape(ell(s*ch.eyeX,ch.eyeY+6,50,62,s*.5),ch.patches,LW*.7);}
  if(ch.mask){const p=new Path2D();p.moveTo(-200,-40);p.quadraticCurveTo(-120,-90,0,-30);p.quadraticCurveTo(120,-90,200,-40);p.quadraticCurveTo(170,50,90,40);p.quadraticCurveTo(0,10,-90,40);p.quadraticCurveTo(-170,50,-200,-40);shape(p,ch.mask,LW*.7);}
  eyes(ch,st);
  if(ch.nose=='beak'){const by=ny-10,bl=ch.beakL||70;const p=new Path2D();p.moveTo(-44,by-16);p.quadraticCurveTo(0,by-34,44,by-16);p.quadraticCurveTo(14,by+bl*.6,0,by+bl);p.quadraticCurveTo(-14,by+bl*.6,-44,by-16);shape(p,ch.beak||'#F5A33B',LW*.8);
    if(ch.beakTip){X.save();X.clip(p);X.fillStyle=INK;X.fillRect(-60,by+bl*.6,120,80);X.restore();}
    X.fillStyle='rgba(246,160,170,.85)';for(const s of[-1,1]){X.beginPath();X.ellipse(s*ch.cheekX,ny+14,34,20,0,0,7);X.fill();}return;}
  if(ch.nose=='trunk'){const sw=Math.sin((st.t||0)*2)*25*(1-(st.trunkUp||0))+(st.trunk||0);X.save();X.translate(0,ny-40);X.rotate(-(st.trunkUp||0)*2.3);X.translate(0,-(ny-40));const p=new Path2D();p.moveTo(-42,ny-50);p.bezierCurveTo(-46,ny+60,-30+sw*.5,ny+150,-10+sw,ny+190);p.lineTo(40+sw,ny+178);p.bezierCurveTo(30+sw*.5,ny+130,42,ny+60,42,ny-50);p.closePath();shape(p,ch.col,LW*.9);
    X.strokeStyle=INK;X.lineWidth=LW*.45;X.lineCap='round';for(const k of[.35,.55,.75]){X.beginPath();X.moveTo(-36+sw*k*.5,ny-50+k*230);X.lineTo(30+sw*k*.6,ny-55+k*225);X.stroke();}X.restore();
    X.lineWidth=LW*.7;const m=ny+30;for(const s of[-1,1]){X.beginPath();X.moveTo(s*60,m);X.quadraticCurveTo(s*80,m+26,s*104,m+4);X.stroke();}
    X.fillStyle='rgba(246,160,170,.85)';for(const s of[-1,1]){X.beginPath();X.ellipse(s*ch.cheekX,ny+14,34,20,0,0,7);X.fill();}return;}
  if(ch.nose=='hook'){const by=ny-25;const p=new Path2D();p.moveTo(-26,by);p.quadraticCurveTo(0,by-16,26,by);p.quadraticCurveTo(26,by+42,4,by+62);p.quadraticCurveTo(-8,by+50,-6,by+34);p.quadraticCurveTo(-24,by+22,-26,by);p.closePath();shape(p,'#D9963B',LW*.7);
    X.fillStyle='rgba(246,160,170,.85)';for(const s of[-1,1]){X.beginPath();X.ellipse(s*ch.cheekX,ny+30,28,17,0,0,7);X.fill();}return;}
  if(ch.nose=='nostrils'){X.fillStyle=INK;for(const s of[-1,1]){X.beginPath();X.ellipse(s*16,ny,8,11,s*.3,0,7);X.fill();}X.strokeStyle=INK;X.lineWidth=LW*.7;X.lineCap='round';const w=70+st.smile*10;X.beginPath();X.moveTo(-w,ny+45);X.quadraticCurveTo(0,ny+95+st.smile*25,w,ny+45);X.stroke();
    X.fillStyle='rgba(246,160,170,.85)';for(const s of[-1,1]){X.beginPath();X.ellipse(s*ch.cheekX,ny+30,30,18,0,0,7);X.fill();}return;}
  if(ch.nose=='frog'){X.fillStyle=INK;for(const s of[-1,1]){X.beginPath();X.ellipse(s*22,ny-10,7,5,0,0,7);X.fill();}X.strokeStyle=INK;X.lineWidth=LW*.7;X.lineCap='round';const w=120+st.smile*10;X.beginPath();X.moveTo(-w,ny+10);X.quadraticCurveTo(0,ny+70+st.smile*30,w,ny+10);X.stroke();
    X.fillStyle='rgba(246,160,170,.85)';for(const s of[-1,1]){X.beginPath();X.ellipse(s*ch.cheekX,ny+14,34,20,0,0,7);X.fill();}return;}
  if(ch.nose=='pig'){shape(ell(0,ny+6,62,44),'#F6A9B5',LW*.8);X.fillStyle=INK;for(const s of[-1,1]){X.beginPath();X.ellipse(s*20,ny+6,9,15,0,0,7);X.fill();}}
  else{const k=ch.nose=='big'?1.7:1;X.save();X.translate(0,ny);X.scale(k,k);X.translate(0,-ny);
  X.fillStyle=INK;X.beginPath();X.moveTo(-32,ny-14);X.quadraticCurveTo(0,ny-26,32,ny-14);X.quadraticCurveTo(20,ny+18,0,ny+20);X.quadraticCurveTo(-20,ny+18,-32,ny-14);X.fill();
  X.fillStyle='#fff';X.beginPath();X.ellipse(-10,ny-10,9,5,0,0,7);X.fill();X.restore();}
  X.strokeStyle=INK;X.lineWidth=LW*.7;X.lineCap='round';const m=ny+48+(ch.nose=='pig'?22:ch.nose=='big'?14:0),w=34+st.smile*8;if(ch.nose!='pig'){X.beginPath();X.moveTo(0,ny+20);X.lineTo(0,m-8);X.stroke();}
  if((st.sad||0)>.5){X.beginPath();X.moveTo(-w*.8,m+14);X.quadraticCurveTo(0,m-14,w*.8,m+14);X.stroke();}
  else{X.beginPath();X.moveTo(-w,m-6);X.quadraticCurveTo(-w/2,m+22+st.smile*14,0,m-6);X.quadraticCurveTo(w/2,m+22+st.smile*14,w,m-6);X.stroke();}
  if(st.tear){X.fillStyle='rgba(120,190,240,'+st.tear+')';const ty=ch.eyeY+40+((st.t*60)%40);X.beginPath();X.moveTo(-ch.eyeX-10,ty-14);X.quadraticCurveTo(-ch.eyeX+4,ty+6,-ch.eyeX-10,ty+10);X.quadraticCurveTo(-ch.eyeX-24,ty+6,-ch.eyeX-10,ty-14);X.fill();}
  X.fillStyle='rgba(246,160,170,.85)';for(const s of[-1,1]){X.beginPath();X.ellipse(s*ch.cheekX,ny+14,34,20,0,0,7);X.fill();}
  if(ch.whiskers){X.lineWidth=LW*.5;for(const s of[-1,1])for(const d of[-12,16]){X.beginPath();X.moveTo(s*170,ny+8+d);X.lineTo(s*265,ny+d*1.8);X.stroke();}}}

// ---------- characters
const BEAR={col:'#B07A52',light:'#F0D6B5',upper:118,lower:112,armW:88,paw:50,eyeX:88,eyeY:-15,eyeR:28,noseY:58,cheekX:142,
  headY:-610,headRX:238,headRY:205,shoulder:[132,-395],ears:'round'};
const CAT={col:'#F4A24C',light:'#FBE7CF',upper:115,lower:110,armW:84,paw:48,eyeX:92,eyeY:-10,eyeR:29,noseY:52,cheekX:150,
  headY:-610,headRX:252,headRY:200,shoulder:[132,-395],ears:'cat',whiskers:1,tail:1};
const BUNNY={col:'#F7F3EE',light:'#FFFFFF',inner:'#F6B3B8',upper:110,lower:105,armW:80,paw:46,eyeX:82,eyeY:-5,eyeR:27,noseY:52,cheekX:132,
  headY:-600,headRX:215,headRY:190,shoulder:[128,-390],ears:'bunny'};
const DOG={tail:'dog',col:'#E8C08A',light:'#FFF3E0',ear:'#8A5A3B',upper:115,lower:110,armW:84,paw:48,eyeX:88,eyeY:-15,eyeR:28,noseY:58,cheekX:150,headY:-610,headRX:235,headRY:205,shoulder:[132,-395],ears:'floppy',muzzle:[95,70]};
const MOUSE={col:'#B9BDC6',light:'#F2F0F2',upper:108,lower:104,armW:78,paw:44,eyeX:82,eyeY:-5,eyeR:27,noseY:48,cheekX:140,headY:-600,headRX:215,headRY:190,shoulder:[128,-390],ears:'mouse'};
const FOX={col:'#EE8A3C',light:'#FFF6EC',belly:'#FFF6EC',feetCol:'#3B2A22',limb:'#EE8A3C',upper:115,lower:110,armW:82,paw:46,eyeX:90,eyeY:-15,eyeR:27,noseY:60,cheekX:150,headY:-610,headRX:240,headRY:195,shoulder:[132,-395],ears:'fox',muzzle:[130,78],tail:'fox'};
const KOALA={col:'#A9AEB8',light:'#E9E7EA',upper:115,lower:110,armW:86,paw:48,eyeX:95,eyeY:-20,eyeR:26,noseY:45,cheekX:160,headY:-610,headRX:240,headRY:200,shoulder:[132,-395],ears:'koala',nose:'big'};
const LAMB={col:'#FFFFFF',light:'#FFF8EE',faceLight:null,limb:'#6B5A54',feetCol:'#6B5A54',ear:'#F3E4D6',wool:'#FFFFFF',upper:110,lower:105,armW:78,paw:44,eyeX:85,eyeY:0,eyeR:27,noseY:55,cheekX:140,headY:-600,headRX:205,headRY:185,shoulder:[128,-390],ears:'lamb'};
const PANDA={col:'#FFFFFF',light:'#FFFFFF',belly:'#FFFFFF',limb:'#2E2A2B',ear:'#2E2A2B',patches:'#2E2A2B',eyeRing:1,upper:118,lower:112,armW:88,paw:50,eyeX:90,eyeY:-15,eyeR:22,noseY:58,cheekX:155,headY:-610,headRX:240,headRY:205,shoulder:[132,-395],ears:'small'};
const LION={col:'#F2B84B',light:'#FFF1CF',mane:'#C9762E',upper:115,lower:110,armW:84,paw:48,eyeX:88,eyeY:-15,eyeR:27,noseY:58,cheekX:140,headY:-610,headRX:205,headRY:185,shoulder:[132,-395],ears:'small',muzzle:[95,65]};
const PIG={col:'#F7B9C3',light:'#FDE0E5',upper:112,lower:106,armW:84,paw:46,eyeX:95,eyeY:-25,eyeR:26,noseY:45,cheekX:160,headY:-605,headRX:230,headRY:195,shoulder:[132,-395],ears:'pig',nose:'pig'};
const RACCOON={col:'#9A9AA6',light:'#E8E6EA',limb:'#5A5A66',mask:'#3A3840',eyeRing:1,upper:115,lower:110,armW:84,paw:48,eyeX:88,eyeY:-15,eyeR:25,noseY:60,cheekX:150,headY:-610,headRX:240,headRY:200,shoulder:[132,-395],ears:'raccoon',muzzle:[100,65],tail:'raccoon'};
// state: x,y (feet, px), s (scale), lean, sq (squash: >1 taller), headTilt, earLag, blink, look, smile, brow, paws:[[x,y],[x,y]] local targets, feet:[lift,lift], held:fn
function drawChar(ch,st){
  X.save();X.translate(st.x,st.y);X.rotate(st.lean||0);X.scale(st.s/(st.sq||1)**.5,st.s*(st.sq||1));
  const lift=st.feet||[0,0];
  const LC=ch.limb||ch.col;
  if(ch.tail=='fox'||ch.tail=='raccoon'){const sw=Math.sin(st.t*2.6)*30;X.save();X.translate(120,-170);X.rotate(-.5+sw/300);const p=ell(110,-60,150,70,-.5);shape(p,ch.col);
    if(ch.tail=='fox'){X.save();X.clip(p);X.fillStyle='#fff';X.fill(ell(240,-130,80,80));X.restore();X.stroke(p);}
    else{X.save();X.clip(p);for(const x of[40,130,220]){X.beginPath();X.moveTo(x,-200);X.lineTo(x+40,80);X.strokeStyle=INK;X.lineWidth=40+LW*1.6;X.stroke();X.strokeStyle=ch.limb||INK;X.lineWidth=40;X.stroke();}X.restore();X.lineWidth=LW;X.strokeStyle=INK;X.stroke(p);}X.restore();}
  if(ch.tail=='dog'){const wag=Math.sin(st.t*(st.wag?18:3))*(st.wag?.5:.15);X.save();X.translate(150,-200);X.rotate(-.9+wag);const p=new Path2D();p.moveTo(-20,10);p.quadraticCurveTo(60,-60,120,-40);p.quadraticCurveTo(70,10,10,40);p.closePath();shape(p,ch.col);X.restore();}
  if(ch.tail=='monkey'){const sw=Math.sin(st.t*2.4)*30;const p=new Path2D();p.moveTo(110,-140);p.bezierCurveTo(320,-140,330,-330,250+sw*.4,-400);p.bezierCurveTo(190,-450,160,-380,215,-350);
    X.lineCap='round';X.strokeStyle=INK;X.lineWidth=46+LW*2;X.stroke(p);X.strokeStyle=ch.col;X.lineWidth=46;X.stroke(p);}
  if(ch.tail===1){const sw=Math.sin(st.t*3)*40;const p=new Path2D();p.moveTo(100,-130);p.bezierCurveTo(300,-120,330+sw*.3,-300,270+sw,-430);
    X.lineCap='round';X.strokeStyle=INK;X.lineWidth=72+LW*2;X.stroke(p);X.strokeStyle=ch.col;X.lineWidth=72;X.stroke(p);
    X.save();X.translate(270+sw,-430);shape(ell(0,0,38,40),ch.light);X.restore();}
  const sit=st.sit||0;
  if(sit>.01)for(const s of[-1,1]){X.save();X.globalAlpha=cl(sit*1.5);X.translate(s*150,-55);X.rotate(s*-.35);shape(ell(0,0,80,100),LC);shape(ell(0,18,42,50),ch.inner||ch.light,LW*.7);
    for(const d of[-30,0,30])shape(ell(d,-48+Math.abs(d)*.25,13,17),ch.inner||ch.light,LW*.5);X.restore();}
  X.translate(0,sit*95);
  if(sit<.99)for(const s of[-1,1]){const l=lift[s<0?0:1];X.save();X.globalAlpha=1-sit;const ox=(st.footOut||[0,0])[s<0?0:1]*s;if(!ch.onePiece)shape(ell(s*92+ox*.6,-95-l*.5,72,90),LC);shape(ell(s*98+ox,-48-l,82,52),ch.feetCol||LC);
    X.strokeStyle=INK;X.lineWidth=LW*.5;X.lineCap='round';for(const d of[-22,22]){X.beginPath();X.moveTo(s*98+d+ox,-14-l);X.lineTo(s*98+d+ox,-34-l);X.stroke();}X.restore();}
  if(st.legDeco)st.legDeco();
  if(ch.shell){X.save();X.translate(0,-275);const sh=ell(0,10,262,250);shape(sh,ch.shell);X.save();X.clip(sh);X.strokeStyle=INK;X.lineWidth=LW*.6;
    for(const a of[-1,1]){X.beginPath();X.moveTo(a*200,-200);X.lineTo(a*230,10);X.lineTo(a*200,220);X.stroke();X.beginPath();X.moveTo(a*230,10);X.lineTo(a*270,10);X.stroke();}X.restore();X.restore();}
  if(ch.neck){const n=ch.neck;X.save();const p=new Path2D();p.moveTo(-70,-400);p.lineTo(-62,ch.headY+60);p.lineTo(62,ch.headY+60);p.lineTo(70,-400);p.closePath();shape(p,ch.col);
    X.clip(p);for(const [x,y] of[[-30,-470],[35,-560],[-25,-650]])shape(ell(x,y,30,24),ch.spot,LW*.6);X.restore();}
  const body=ch.onePiece?ell(0,-400,225,405):ell(0,-265,182,210);shape(body,ch.col);X.fillStyle=ch.belly||ch.light;X.fill(ch.onePiece?ell(0,-240,150,200):ell(0,-235,112,128));
  if(ch.spots){X.save();X.clip(ell(0,-265,182-LW*.5,210-LW*.5));for(const [x,y,r] of [[-130,-380,30],[135,-330,34],[-150,-180,28],[150,-150,30]])shape(ell(x,y,r*1.2,r),ch.spot,LW*.6);X.restore();}
  if(ch.chevrons){X.strokeStyle=INK;X.lineWidth=LW*.5;X.lineCap='round';for(const [x,y] of (ch.onePiece?[[-50,-300],[50,-300],[0,-240],[-55,-180],[55,-180],[0,-120]]:[[-40,-290],[40,-290],[0,-230],[-45,-170],[45,-170]])){X.beginPath();X.moveTo(x-18,y-8);X.quadraticCurveTo(x,y+10,x+18,y-8);X.stroke();}}
  const clip=ch.onePiece?ell(0,-400,225-LW,405-LW):ell(0,-265,182-LW,210-LW);
  if(st.held)st.held();
  const sh=ch.shoulder, pw=st.paws||[[-205,-190],[205,-190]];
  arm(ch,[-sh[0],sh[1]],pw[0],-1,clip);arm(ch,[sh[0],sh[1]],pw[1],1,clip);
  if(st.afterArms)st.afterArms();
  // head group
  X.save();X.translate(0,-420);X.rotate(st.headTilt||0);X.translate(0,420);X.translate(0,ch.headY);
  const lag=st.earLag||0;
  if(ch.mane){const n=16;X.save();X.rotate(lag*.05);const p=new Path2D();for(let i=0;i<=n*2;i++){const an=i/(n*2)*Math.PI*2,r=i%2?ch.headRX+70:ch.headRX+30;const x=Math.cos(an)*r*1.05,y=Math.sin(an)*r*.95;i?p.lineTo(x,y):p.moveTo(x,y);}
    p.closePath();X.lineJoin='round';shape(p,ch.mane);X.restore();}
  if(ch.ears=='mouse')for(const s of[-1,1]){X.save();X.translate(s*185,-140);X.rotate(s*lag*.3);shape(ell(0,0,115,110),ch.col);X.fillStyle='#F6B3B8';X.fill(ell(0,6,70,66));X.restore();}
  if(ch.ears=='koala')for(const s of[-1,1]){X.save();X.translate(s*215,-90);X.rotate(s*lag*.3);const p=new Path2D();for(let i=0;i<=20;i++){const an=i/20*Math.PI*2,r=i%2?105:118;i?p.lineTo(Math.cos(an)*r,Math.sin(an)*r):p.moveTo(r,0)}p.closePath();shape(p,ch.col);X.fillStyle='#F3E9E1';X.fill(ell(0,0,62,62));X.restore();}
  if(ch.ears=='fox')for(const s of[-1,1]){X.save();X.translate(s*150,-130);X.rotate(s*(lag*.25+.12));const p=new Path2D();p.moveTo(-s*80,40);p.quadraticCurveTo(s*10,-200,s*45,-250);p.quadraticCurveTo(s*100,-90,s*110,40);p.closePath();shape(p,ch.col);
    X.save();X.clip(p);X.fillStyle=INK;X.fill(ell(s*45,-235,60,50));X.restore();X.restore();}
  if(ch.ears=='pig')for(const s of[-1,1]){X.save();X.translate(s*165,-140);X.rotate(s*(lag*.25+.75));X.scale(s*.85,.85);const p=new Path2D();p.moveTo(-60,20);p.quadraticCurveTo(-10,-120,40,-110);p.quadraticCurveTo(70,-40,60,30);p.closePath();shape(p,ch.col);X.restore();}
  if(ch.ears=='lamb')for(const s of[-1,1]){X.save();X.translate(s*215,-40);X.rotate(s*(.35+lag*.3));shape(ell(s*40,0,90,42),ch.ear||ch.col);X.fillStyle='#F6B3B8';X.fill(ell(s*45,0,55,20));X.restore();}
  if(ch.ears=='small')for(const s of[-1,1]){X.save();X.translate(s*170,-150);X.rotate(s*lag*.3);shape(ell(0,0,70,70),ch.ear||ch.col);X.restore();}
  if(ch.ears=='raccoon')for(const s of[-1,1]){X.save();X.translate(s*160,-150);X.rotate(s*(lag*.25+.1));const p=new Path2D();p.moveTo(-s*80,30);p.quadraticCurveTo(-s*10,-130,s*30,-150);p.quadraticCurveTo(s*90,-90,s*95,30);p.closePath();shape(p,ch.col);X.fillStyle='#F3E9E1';X.fill(ell(s*15,-30,32,55));X.restore();}
  if(ch.ears=='round')for(const s of[-1,1]){X.save();X.translate(s*172,-165);X.rotate(s*lag*.3);shape(ell(0,0,78,78),ch.col);shape(ell(0,8,40,40),ch.light,LW*.7);X.restore();}
  if(ch.ears=='cat')for(const s of[-1,1]){X.save();X.translate(s*160,-120);X.rotate(s*(lag*.25+.05));const p=new Path2D();p.moveTo(-s*90,30);p.quadraticCurveTo(s*20,-190,s*55,-215);p.quadraticCurveTo(s*95,-90,s*100,30);p.closePath();shape(p,ch.col);
    const q=new Path2D();q.moveTo(-s*40,10);q.quadraticCurveTo(s*25,-130,s*48,-150);q.quadraticCurveTo(s*70,-70,s*65,10);q.closePath();X.fillStyle='#F6B3B8';X.fill(q);X.restore();}
  if(ch.ears=='bunny')for(const s of[-1,1]){X.save();X.translate(s*78,-150);X.rotate(s*(.12+lag*.5));shape(ell(0,-175,62,185),ch.col);X.fillStyle=ch.inner;X.fill(ell(0,-165,30,135));X.restore();}
  if(ch.ears=='frog')for(const s of[-1,1]){X.save();X.translate(s*ch.eyeX,ch.eyeY);X.rotate(s*lag*.15);shape(ell(0,0,78,72),ch.col);X.fillStyle='#fff';X.fill(ell(0,4,52,50));X.restore();}
  if(ch.ears=='stalks')for(const s of[-1,1]){X.save();X.translate(s*70,-ch.headRY+20);X.rotate(s*(.15+lag*.4));const p=new Path2D();p.moveTo(-16,0);p.lineTo(-14,-110);p.lineTo(14,-110);p.lineTo(16,0);p.closePath();shape(p,ch.col);shape(ell(0,-135,46,44),'#fff');X.restore();}
  if(ch.ears=='elephant')for(const s of[-1,1]){const rx=ch.headRX;X.save();X.translate(s*(rx-60),-10);X.rotate(s*(lag*.3+Math.sin((st.t||0)*2.2)*.04));X.translate(-s*(rx-60),10);
    const p=new Path2D();p.moveTo(s*(rx-90),-140);p.bezierCurveTo(s*(rx+40),-215,s*(rx+175),-130,s*(rx+165),20);p.bezierCurveTo(s*(rx+155),150,s*(rx+60),210,s*(rx-10),185);p.quadraticCurveTo(s*(rx-70),160,s*(rx-90),100);p.closePath();shape(p,ch.col);
    const q=new Path2D();q.moveTo(s*(rx-30),-110);q.bezierCurveTo(s*(rx+50),-160,s*(rx+130),-95,s*(rx+125),20);q.bezierCurveTo(s*(rx+118),120,s*(rx+55),160,s*(rx),140);q.quadraticCurveTo(s*(rx-30),110,s*(rx-30),60);q.closePath();X.fillStyle='#F6C3CC';X.fill(q);X.restore();}
  if(ch.ears=='owltuft')for(const s of[-1,1]){X.save();X.translate(s*(ch.headRX-70),-ch.headRY+55);X.rotate(s*(.55+lag*.3));const p=new Path2D();p.moveTo(-55,25);p.lineTo(-40,-55);p.lineTo(-18,-20);p.lineTo(0,-85);p.lineTo(18,-20);p.lineTo(40,-60);p.lineTo(55,25);p.closePath();X.lineJoin='round';shape(p,ch.col);X.restore();}
  if(ch.ears=='tufts')for(const s of[-1,1]){X.save();X.translate(s*130,-ch.headRY+40);X.rotate(s*(.35+lag*.3));const p=new Path2D();p.moveTo(-50,30);p.quadraticCurveTo(-10,-120,20,-140);p.quadraticCurveTo(55,-40,55,30);p.closePath();shape(p,ch.col);X.restore();}
  if(ch.ears=='giraffe'){for(const s of[-1,1]){X.save();X.translate(s*70,-ch.headRY+30);X.rotate(s*(.12+lag*.2));const p=new Path2D();p.moveTo(-17,10);p.lineTo(-15,-120);p.lineTo(15,-120);p.lineTo(17,10);p.closePath();shape(p,ch.col);shape(ell(0,-130,32,30),ch.spot);X.restore();}
    for(const s of[-1,1]){X.save();X.translate(s*(ch.headRX-20),-60);X.rotate(s*(1.2+lag*.3));shape(ell(0,-50,40,75),ch.col);X.fillStyle='#F6C3CC';X.fill(ell(0,-50,18,45));X.restore();}}
  if(ch.ears=='monkey')for(const s of[-1,1]){X.save();X.translate(s*(ch.headRX+10),-10);X.rotate(s*lag*.3);shape(ell(0,0,70,78),ch.col);X.fillStyle=ch.light;X.fill(ell(0,4,40,48));X.restore();}
  if(ch.ears=='penguin'||ch.ears=='flamingo'){} 
  if(ch.tuft){X.save();X.rotate(lag*.3);X.lineCap='round';for(const d of[-22,0,22]){const p=new Path2D();p.moveTo(d*.4,-ch.headRY+10);p.quadraticCurveTo(d*1.6,-ch.headRY-50,d*2.4,-ch.headRY-70);X.strokeStyle=INK;X.lineWidth=22+LW*1.4;X.stroke(p);X.strokeStyle=ch.tuft;X.lineWidth=22;X.stroke(p);}X.restore();}
  if(!ch.onePiece)shape(ell(0,0,ch.headRX,ch.headRY),ch.col);
  if(ch.mask2=='monkey'){X.fillStyle=ch.light;for(const e of[ell(-68,-10,82,84),ell(68,-10,82,84),ell(0,78,128,82)])X.fill(e);
    X.save();X.strokeStyle=INK;X.lineWidth=LW*.55;const u=new Path2D();u.addPath(ell(-68,-10,82,84));X.restore();}
  if(ch.mask2=='owl'){X.fillStyle=ch.light;const d=new Path2D();d.moveTo(0,-95);d.bezierCurveTo(-60,-150,-185,-130,-185,-10);d.bezierCurveTo(-185,95,-90,150,0,175);d.bezierCurveTo(90,150,185,95,185,-10);d.bezierCurveTo(185,-130,60,-150,0,-95);d.closePath();shape(d,ch.light,LW*.6);}
  if(ch.mask2=='penguin'){X.fillStyle='#fff';for(const e of[ell(-62,-5,92,98),ell(62,-5,92,98),ell(0,90,118,110)])X.fill(e);}
  if(ch.spots){X.save();X.clip(ell(0,0,ch.headRX-LW*.5,ch.headRY-LW*.5));for(const [x,y,r] of [[-150,-110,34],[160,-90,30],[-185,60,28],[175,70,26]])shape(ell(x,y,r*1.2,r),ch.spot,LW*.6);X.restore();}
  if(ch.wool)woolPuffs(0,-ch.headRY+30,170,70,ch.wool,1);
  if(ch.ears=='floppy')for(const s of[-1,1]){ // ear folds over the top of the head and hangs down the side
    const rx=ch.headRX,ry=ch.headRY,p=new Path2D(),A0=Math.acos(125/rx),A1=Math.acos(222/rx);
    X.save();X.translate(s*175,-150);X.rotate(s*lag*.35);X.translate(-s*175,150);
    for(let i=0;i<=12;i++){const an=A0+(A1-A0)*i/12,x=s*Math.cos(an)*rx*1.02,y=-Math.sin(an)*ry*1.02;i?p.lineTo(x,y):p.moveTo(x,y);}
    p.bezierCurveTo(s*(rx+50),-40,s*(rx+55),100,s*(rx+15),165);p.quadraticCurveTo(s*(rx-20),195,s*(rx-50),150);
    p.bezierCurveTo(s*(rx-62),70,s*(rx-62),-40,s*(rx-80),-110);p.quadraticCurveTo(s*150,-165,s*125,-Math.sin(A0)*ry*1.02);p.closePath();
    shape(p,ch.ear||ch.col);X.restore();}
  if(ch.faceLight)X.fillStyle=ch.faceLight,X.fill(ell(0,40,ch.headRX*.78,ch.headRY*.7));
  if(ch.whiskers){X.strokeStyle=INK;X.lineWidth=LW*.7;X.lineCap='round';for(const x of[-50,0,50]){X.beginPath();X.moveTo(x,-185+Math.abs(x)*.3);X.lineTo(x,-135+Math.abs(x)*.3);X.stroke();}}
  face(ch,st);X.restore();X.restore();}
function woolPuffs(cx,cy,rx,ry,col,top){const n=top?7:14;for(let i=0;i<n;i++){const an=top?Math.PI+i/(n-1)*Math.PI:i/n*Math.PI*2,x=cx+Math.cos(an)*rx*(top?1:.95),y=cy+Math.sin(an)*ry*(top?1:.95);shape(ell(x,y,top?56:52,top?50:46),col,LW*.8);}
  if(top)X.fillStyle=col,X.fill(ell(cx,cy+15,rx*.95,ry*.9));}
const blinkAt=(t,o=0)=>{const p=((t+o)%3.3);return p<.14?Math.max(.08,Math.abs(p-.07)/.07):1};
function toLocal(st,wx,wy){const dx=wx-st.x,dy=wy-st.y,c=Math.cos(-(st.lean||0)),s=Math.sin(-(st.lean||0));const sq=st.sq||1;
  return[(dx*c-dy*s)/(st.s/sq**.5),(dx*s+dy*c)/(st.s*sq)];}
function toWorld(st,lx,ly){const sq=st.sq||1,x=lx*st.s/sq**.5,y=ly*st.s*sq,c=Math.cos(st.lean||0),s=Math.sin(st.lean||0);return[st.x+x*c-y*s,st.y+x*s+y*c];}

// ---------- 1. Bunny hop (9 s)
function hopY(h){const ph=h-Math.floor(h);return Math.sin(Math.PI*cl((ph-.18)/.72))*150*(ph>.18&&ph<.9);}
function bunny(t){page(1);scanIntro(t);
  const e=back(cl((t-.6)/.9)), base=1000, h=t-1.8, hopping=h>0&&h<5;
  let y=0,sq=1,arms=0,feet=[0,0],num=0;
  if(hopping){const ph=h-Math.floor(h);num=Math.floor(h)+1;y=hopY(h);
    if(ph<.18){const k=Math.sin(Math.PI*ph/.18);sq=1-.14*k;arms=-.6*k}                 // crouch, arms back
    else if(ph<.9){const k=(ph-.18)/.72;sq=1+.1*Math.sin(Math.PI*k)*(k<.5?1:.4);arms=Math.sin(Math.PI*k);feet=[40*Math.sin(Math.PI*k),40*Math.sin(Math.PI*k)]}
    else{const k=Math.sin(Math.PI*(ph-.9)/.1);sq=1-.12*k}}
  const v=(hopY(h)-hopY(h-.04))/.04; // vertical speed -> ears lag
  const s=.56*e, wave=t>7.2?ease(cl((t-7.2)/.4)):0;
  const breathe=Math.sin(t*2.4)*.012;
  const st={t,x:W/2,y:base-y,s,sq:sq+breathe,headTilt:Math.sin(t*1.7)*.05+(hopping?0:0)+wave*Math.sin(t*3)*.08,earLag:cl(-v/900,-.5,.5)+Math.sin(t*2)*.04,
    blink:blinkAt(t),look:Math.sin(t*.7)*.5,smile:hopping?1:.4,brow:hopping?1:0,feet,
    paws:[[-200-arms*60,-200-arms*230],[wave?260+Math.sin(t*10)*35:200+arms*60, wave?-560+Math.cos(t*10)*25:-200-arms*230]]};
  shadow(W/2,base+6,190*e*(1-y/600),.3); drawChar(BUNNY,st);
  if(num){const ph=h-Math.floor(h);X.save();X.globalAlpha=cl(1.6-ph*1.6);X.font='900 210px DejaVu Sans, sans-serif';X.textAlign='center';X.fillStyle='#fff';X.strokeStyle='#3E9B6A';X.lineWidth=14;
    X.strokeText(num,W-200,620-ph*60);X.fillText(num,W-200,620-ph*60);X.restore();}
  bubble('Hop like a bunny!',90,cl((t-1)/.4)-cl((t-6.8)/.3),58,'#3E9B6A');
  bubble('Your turn: 5 big hops!',90,cl((t-7.1)/.4),58,'#3E9B6A');
}
// ---------- 2. Sharing bear (11 s)
function bear(t){page(2);scanIntro(t);
  const e=Math.max(.002,back(cl((t-.6)/.9))), base=1000, s=.5;
  // cat walks in 1.6-3.4
  const wk=cl((t-1.6)/1.8), catX=mix(W+260,W/2+230,ease(wk))-10*ease(cl((t-5.1)/.5)), walking=wk>0&&wk<1, stepP=(t-1.6)*5.2;
  const bob=walking?Math.abs(Math.sin(stepP*Math.PI/2))*18:0;
  const catFeet=walking?[Math.max(0,Math.sin(stepP*Math.PI/2))*45,Math.max(0,-Math.sin(stepP*Math.PI/2))*45]:[0,0];
  const bw=cl((t-4.4)/1.0), bWalking=bw>0&&bw<1, bStep=(t-4.4)*5.2;
  const bearX=mix(W/2,W/2-230,ease(cl((t-1.4)/.9)))+55*ease(bw);
  const bBob=bWalking?Math.abs(Math.sin(bStep*Math.PI/2))*14:0, bFeet=bWalking?[Math.max(0,Math.sin(bStep*Math.PI/2))*40,Math.max(0,-Math.sin(bStep*Math.PI/2))*40]:[0,0];
  // phases: hello 3.4-4.6, give 4.6-6.2, happy 6.2+
  const hello=cl((t-3.4)/.3)*(1-cl((t-4.3)/.3)), give=ease(cl((t-5.2)/.6)), taken=t>6.0, happy=cl((t-6.7)/.3);
  const hop=t>6.8?Math.max(0,Math.sin((t-6.8)*Math.PI*1.8))*40:0, hop2=t>6.8?Math.max(0,Math.sin((t-6.8)*Math.PI*1.8-1))*40:0;
  const bst={t,x:bearX,y:base-hop-bBob,feet:bFeet,s:s*e,lean:give*.06*(1-happy)+(bWalking?Math.sin(bStep*Math.PI)*.03:0)+Math.sin(t*1.3)*.01,sq:1+Math.sin(t*2.3)*.012-(hop?0:0),headTilt:.06*Math.sin(t*1.1)+hello*.12+give*.1*(1-happy)-happy*.08*Math.sin(t*4),
    earLag:Math.sin(t*2.1)*.06,blink:blinkAt(t,1),look:t>2?1:Math.sin(t)*.5,smile:.5+happy*.5,brow:happy};
  const cst={t,x:catX,y:base-bob-hop2,s:s*cl(wk*3),lean:(walking?-.04:0)-give*.06*(1-happy)+(walking?Math.sin(stepP*Math.PI)*.03:0),sq:1+Math.sin(t*2.6)*.012,
    headTilt:-.08*Math.sin(t*1.3)-hello*.15+happy*.08*Math.sin(t*4+1),earLag:walking?Math.sin(stepP*Math.PI)*.2:Math.sin(t*2)*.05,blink:blinkAt(t,2),look:-1,smile:.4+hello*.4+happy*.6,brow:hello+happy,feet:catFeet};
  // heart: held at bear chest -> carried to the middle -> cat pulls it to its chest
  const chestB=toWorld(bst,0,-300), chestC=toWorld(cst,0,-290), mid=[(chestB[0]+chestC[0])/2,mix(chestB[1],chestC[1],.5)-40];
  const k2=ease(cl((t-6.0)/.6)); let hp=give<1?[mix(chestB[0],mid[0],give),mix(chestB[1],mid[1],give)-Math.sin(Math.PI*give)*40]:[mix(mid[0],chestC[0],k2),mix(mid[1],chestC[1],k2)];
  const hr=95*s*e*(1+.06*Math.sin(t*6)*happy);
  // paws hold the heart's sides while it is theirs
  const side=(st,sx)=>toLocal(st,hp[0]+sx*hr*1.25,hp[1]+hr*.1);
  const swing=(st,ph,amp)=>[[-205+Math.sin(ph)*amp,-190],[205+Math.sin(ph)*amp,-190]];
  bst.paws=!taken?[side(bst,-1),side(bst,1)]:(happy?[[-265,-470-Math.sin(t*9)*40],[265,-470-Math.cos(t*9)*40]]:[[-205,-190],[205,-190]]);
  const cHello=[[ -205+Math.sin(stepP*Math.PI/2)*50*walking,-190],[265+Math.sin(t*11)*30*hello, mix(-190,-520,hello)+Math.cos(t*11)*20*hello]];
  cst.paws=t>5.9?[side(cst,-1),side(cst,1)]:(walking?[[-205-Math.sin(stepP*Math.PI/2)*55,-190],[205+Math.sin(stepP*Math.PI/2)*55,-190]]:(hello>0?[[-205,-190],cHello[1]]:[[-205,-190],[205,-190]]));
  if(t>5.5&&t<5.9){const k=ease((t-5.5)/.4);const a=[[-205,-190],[205,-190]],b=[side(cst,-1),side(cst,1)];cst.paws=[[mix(a[0][0],b[0][0],k),mix(a[0][1],b[0][1],k)],[mix(a[1][0],b[1][0],k),mix(a[1][1],b[1][1],k)]];}
  if(taken&&!happy){const k=ease(cl((t-6.0)/.4));bst.paws=[[mix(side(bst,-1)[0],-205,k),mix(side(bst,-1)[1],-190,k)],[mix(side(bst,1)[0],205,k),mix(side(bst,1)[1],-190,k)]];}
  // floating hearts behind
  if(happy>0)for(let i=0;i<7;i++){const p=((t-6.2)*.45+i/7)%1;X.save();X.globalAlpha=(1-p)*happy;drawHeart(W/2+Math.sin(i*2.3+t)*420,base-200-p*700,22+i%3*7,Math.sin(i+t)*.4);X.restore();}
  shadow(bearX,base+6,165*e); shadow(catX,base+6,160*cl(wk*3));
  const heartDraw=()=>{X.save();X.setTransform(1,0,0,1,0,0);drawHeart(hp[0],hp[1],hr,Math.sin(Math.PI*give)*.2);X.restore();};
  const inHand=t<5.2, passing=t>=5.2&&t<6.6;
  bst.held=inHand?heartDraw:null; cst.held=t>=6.6?heartDraw:null;
  drawChar(BEAR,bst); drawChar(CAT,cst); if(passing)heartDraw();
  bubble('Sharing is caring!',90,cl((t-6.6)/.4)-cl((t-8.9)/.3),60,'#D9577A');
  bubble('What will YOU share today?',90,cl((t-9.2)/.4),54,'#D9577A');
}
// ---------- props (local coords)
function star(x,y,r,rot=0){const p=new Path2D();for(let i=0;i<10;i++){const an=-Math.PI/2+i*Math.PI/5+rot,rr=i%2?r*.48:r;const px=x+Math.cos(an)*rr,py=y+Math.sin(an)*rr;i?p.lineTo(px,py):p.moveTo(px,py)}p.closePath();X.lineJoin='round';shape(p,'#FFD84D');}
const PROPS={
 heart:{paws:[[-112,-262],[112,-262]],draw:()=>drawHeart(0,-282,86)},
 balloon:{paws:[[-205,-190],[175,-420]],front:(t=0)=>{const bx=290+Math.sin(t*1.5)*15,by=-1080;X.strokeStyle=INK;X.lineWidth=5;X.beginPath();X.moveTo(175,-420);X.quadraticCurveTo(240,-700,bx,by+120);X.stroke();
   shape(ell(bx,by,105,125),'#6FB7E8');X.fillStyle='rgba(255,255,255,.6)';X.fill(ell(bx-40,by-50,22,32,-.4));shape(new Path2D(`M${bx-16},${by+122} L${bx+16},${by+122} L${bx},${by+140} Z`),'#6FB7E8',LW*.6);}},
 plaster:{paws:[[-205,-190],[205,-430]],front:(t=0)=>{X.save();X.translate(215,-540);X.rotate(-.5);const p=new Path2D();p.roundRect(-95,-36,190,72,36);shape(p,'#F6CFA8');const q=new Path2D();q.roundRect(-34,-30,68,60,10);shape(q,'#FBE5CF',LW*.6);
   X.fillStyle=INK;for(const[dx,dy]of[[-62,-10],[-62,12],[62,-10],[62,12]]){X.beginPath();X.arc(dx,dy,5,0,7);X.fill();}X.restore();}},
 flower:{paws:[[-205,-190],[165,-330]],front:()=>{X.lineCap='round';const sp=new Path2D('M175,-310 Q160,-450 200,-560');X.strokeStyle=INK;X.lineWidth=16+LW*1.4;X.stroke(sp);X.strokeStyle='#4E9A57';X.lineWidth=16;X.stroke(sp);
   shape(ell(150,-450,40,18,-.6),'#7CC47F',LW*.6);for(let i=0;i<6;i++){const an=i/6*Math.PI*2;shape(ell(200+Math.cos(an)*42,-600+Math.sin(an)*42,34,34),'#F48FB1',LW*.7);}shape(ell(200,-600,30,30),'#FFD84D',LW*.7);}},
 card:{paws:[[-150,-300],[150,-300]],draw:()=>{const p=new Path2D();p.roundRect(-160,-420,320,220,16);shape(p,'#FFFFFF');X.strokeStyle=INK;X.lineWidth=LW*.7;X.beginPath();X.moveTo(-160,-410);X.lineTo(0,-300);X.lineTo(160,-410);X.stroke();drawHeart(0,-300,30);}},
 ball:{paws:[[-122,-245],[122,-245]],draw:()=>{const r=100,cy=-250,p=ell(0,cy,r,r);shape(p,'#EF6F6C');X.save();X.clip(p);X.fillStyle='#FFFFFF';X.fillRect(-r,cy-20,2*r,40);X.strokeStyle=INK;X.lineWidth=LW*.6;X.strokeRect(-r-5,cy-20,2*r+10,40);X.restore();
   shape(ell(0,cy,30,30),'#6FB7E8',LW*.6);X.lineWidth=LW;X.strokeStyle=INK;X.stroke(p);}},
 book:{paws:[[-180,-310],[180,-310]],draw:()=>{const L=new Path2D('M0,-250 Q-90,-290 -190,-260 L-190,-410 Q-90,-440 0,-400 Z'),R=new Path2D('M0,-250 Q90,-290 190,-260 L190,-410 Q90,-440 0,-400 Z');shape(L,'#FFFFFF');shape(R,'#FFFFFF');
   X.strokeStyle=INK;X.lineWidth=LW*.45;for(const s of[-1,1])for(let i=0;i<3;i++){X.beginPath();X.moveTo(s*30,-370+i*35);X.lineTo(s*150,-380+i*35);X.stroke();}const c=new Path2D('M-200,-245 Q-90,-275 0,-235 Q90,-275 200,-245 L200,-225 Q90,-255 0,-215 Q-90,-255 -200,-225 Z');shape(c,'#7CB8E8',LW*.7);}},
pot:{paws:[[-135,-225],[135,-225]],draw:()=>{X.save();X.translate(0,35);const p=new Path2D('M-120,-300 L120,-300 L95,-160 L-95,-160 Z');shape(p,'#D98B5F');const r=new Path2D();r.roundRect(-135,-330,270,45,12);shape(r,'#E79E72');
   X.strokeStyle='#4E9A57';X.lineWidth=14;X.lineCap='round';X.beginPath();X.moveTo(0,-330);X.lineTo(0,-420);X.stroke();shape(ell(-50,-430,55,26,-.5),'#7CC47F',LW*.7);shape(ell(50,-450,55,26,.5),'#7CC47F',LW*.7);X.restore();}},
 hug:{paws:[[-320,-520],[320,-520]],draw:()=>{}},
 star:{paws:[[-205,-190],[220,-560]],front:(t=0)=>{X.strokeStyle='#8A5A3B';X.lineWidth=14;X.lineCap='round';X.beginPath();X.moveTo(230,-560);X.lineTo(270,-760);X.stroke();star(280,-830,85,Math.sin(t*3)*.15);}},
 box:{paws:[[-170,-230],[170,-230]],draw:()=>{shape(ell(-50,-350,45,45),'#EF6F6C',LW*.7);const b=new Path2D();b.roundRect(20,-420,90,90,10);shape(b,'#6FB7E8',LW*.7);const p=new Path2D();p.roundRect(-170,-330,340,170,14);shape(p,'#FFD27A');
   X.strokeStyle=INK;X.lineWidth=LW*.5;X.beginPath();X.moveTo(-170,-300);X.lineTo(170,-300);X.stroke();star(0,-235,38);}},
 selfhug:{paws:[[-85,-282],[85,-282]],draw:()=>drawHeart(0,-282,62),front:(t=0)=>{drawHeart(260,-1000+Math.sin(t*2)*15,45,.2);drawHeart(-250,-900+Math.cos(t*2)*15,32,-.2);}}
};
const KIND=[['Sharing',BEAR,'heart'],['Taking turns',BUNNY,'balloon'],['Helping a friend',DOG,'plaster'],['Saying sorry',CAT,'flower'],
 ['Saying thank you',MOUSE,'card'],['Inviting to play',FOX,'ball'],['Listening',KOALA,'book'],['Being gentle',LAMB,'pot'],
 ['Asking before a hug',PANDA,'hug'],['Cheering friends on',LION,'star'],['Helping at home',PIG,'box'],['Being kind to yourself',RACCOON,'selfhug']];
function lineup(t){X.fillStyle='#FFF9F3';X.fillRect(0,0,W,H);X.fillStyle=INK;X.font='800 46px DejaVu Sans, sans-serif';X.textAlign='center';X.fillText('Kindness & Friendship: the 12 friends',W/2,70);
  KIND.forEach(([label,ch,prop],i)=>{const c=i%4,r=Math.floor(i/4),cx=135+c*270,by=130+(r+1)*405-55;const P=PROPS[prop];
    const st={t:t+i,x:cx,y:by,s:.27,headTilt:Math.sin(t*1.2+i)*.05,earLag:0,blink:blinkAt(t,i*.7),look:0,smile:.6,brow:0,paws:P.paws,held:P.draw?()=>P.draw(t):null};
    if(prop=='hug')st.smile=1;
    X.save();shadow(cx,by+4,62,.15);drawChar(ch,st);
    if(P.front){X.save();X.translate(cx,by);X.scale(.27,.27);P.front(t);X.restore();}X.restore();
    X.fillStyle=INK;X.font=`700 ${label.length>19?19:22}px DejaVu Sans, sans-serif`;X.textAlign='center';X.fillText(label,cx,by+40);});}
function plasterAt(x,y,rot,k){X.save();X.translate(x,y);X.rotate(rot);X.scale(k,k);const p=new Path2D();p.roundRect(-95,-36,190,72,36);shape(p,'#F6CFA8');const q=new Path2D();q.roundRect(-34,-30,68,60,10);shape(q,'#FBE5CF',LW*.6);
  X.fillStyle=INK;for(const[dx,dy]of[[-62,-10],[-62,12],[62,-10],[62,12]]){X.beginPath();X.arc(dx,dy,5,0,7);X.fill();}X.restore();}
function sparkle(x,y,r,a){if(a<=0)return;X.save();X.globalAlpha=a;X.fillStyle='#FFD84D';X.strokeStyle=INK;X.lineWidth=3;X.translate(x,y);X.beginPath();for(let i=0;i<8;i++){const rr=i%2?r*.38:r,an=i*Math.PI/4;X.lineTo(Math.cos(an)*rr,Math.sin(an)*rr)}X.closePath();X.fill();X.stroke();X.restore();}
function paper(){X.fillStyle='#e9e4dc';X.fillRect(0,0,W,H);X.fillStyle='#FFFDF8';X.fillRect(OX,0,210*S,H);
  X.fillStyle='rgba(0,0,0,.05)';for(let i=0;i<40;i++){const x=OX+((i*137)%955),y=(i*211)%H;X.beginPath();X.arc(x,y,3,0,7);X.fill();}
  const g=X.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(20,20,30,.18)');g.addColorStop(1,'rgba(20,20,30,.3)');X.fillStyle=g;X.fillRect(0,0,W,H);}
function talk(text,x,y,a,col='#2B1D16',size=44){if(a<=0)return;X.save();X.globalAlpha=cl(a);X.font=`800 ${size}px DejaVu Sans, sans-serif`;const w=X.measureText(text).width+56,h=size+34;
  X.fillStyle='#fff';X.strokeStyle=col;X.lineWidth=5;X.beginPath();X.roundRect(x-w/2,y-h,w,h,h/2);X.moveTo(x-14,y);X.lineTo(x,y+26);X.lineTo(x+14,y);X.fill();X.stroke();
  X.fillStyle='#fff';X.fillRect(x-12,y-6,24,8);X.fillStyle=col;X.textAlign='center';X.textBaseline='middle';X.fillText(text,x,y-h/2+2);X.restore();}
// ---------- 3. Dog helps a friend (12 s)
function dog(t){paper();scanIntro(t);
  const base=1060,s=.52,e=Math.max(.002,back(cl((t-.5)/.9)));
  // bunny runs in, trips, sits
  const rn=cl((t-1.0)/1.0), running=rn>0&&rn<1, rp=(t-1.0)*7;
  let bx=mix(W+250,W/2+210,ease(rn)), trip=cl((t-2.0)/.35), fall=cl((t-2.35)/.25), stand=ease(cl((t-7.0)/.6));
  const sit=(fall>0?1:0)*(1-stand);
  const bunnyLean=trip<1?-.35*Math.sin(Math.PI*trip*.5)*(trip>0):0, fallBounce=fall>0&&fall<1?-Math.sin(Math.PI*fall)*40:0;
  const bst={t,x:bx,y:base-(running?Math.abs(Math.sin(rp*Math.PI/2))*30:0)+fallBounce,s,lean:bunnyLean*(1-fall)+(running?-.06:0),sit,
    headTilt:(t>2.5&&t<5.6)?.12+Math.sin(t*2)*.04:Math.sin(t*1.5)*.05,earLag:running?Math.sin(rp*Math.PI)*.3:(fall>0&&fall<1?.6:Math.sin(t*2)*.05),blink:blinkAt(t,1),look:-1,
    smile:t>5.6?1:.3,sad:(t>2.5&&t<5.6)?1:0,tear:(t>2.6&&t<5.4)?.9:0,brow:t>5.6?1:0,feet:running?[Math.max(0,Math.sin(rp*Math.PI/2))*50,Math.max(0,-Math.sin(rp*Math.PI/2))*50]:[0,0]};
  const knee=[-150,-75]; // left leg while sitting (local, before sit offset)
  // dog
  const wk=cl((t-3.4)/1.1), walking=wk>0&&wk<1, wp=(t-3.4)*5.2;
  const dx=mix(W/2-250,W/2-130,ease(wk));
  const crouch=ease(cl((t-4.5)/.4))*(1-ease(cl((t-5.6)/.4)));
  const dst={t,x:dx,y:base-(walking?Math.abs(Math.sin(wp*Math.PI/2))*14:0),s:s*e,lean:crouch*.15+(walking?Math.sin(wp*Math.PI)*.03:0),sq:1-crouch*.12+Math.sin(t*2.3)*.012,
    headTilt:(t>2.4&&t<3.4)?.18:crouch*.15+Math.sin(t*1.2)*.05,earLag:walking?Math.sin(wp*Math.PI)*.25:(t>2.4&&t<2.8?-.5:Math.sin(t*2)*.06),blink:blinkAt(t),look:t>2.3?1:0,
    smile:t>5.6?1:.5,brow:(t>2.4&&t<5.4)?-.6:(t>5.6?1:0),wag:t>6.0,feet:walking?[Math.max(0,Math.sin(wp*Math.PI/2))*40,Math.max(0,-Math.sin(wp*Math.PI/2))*40]:[0,0]};
  // where the knee is in the world
  const kneeW=toWorld({...bst,sq:1},knee[0],knee[1]+95*0); 
  const kw=[bst.x+knee[0]*s, bst.y+(knee[1])*s];
  const plasterIn=cl((t-3.0)/.3), stuck=t>5.35;
  // dog paws
  const restR=[205,-190], holdR=[190,-420];
  let pr=restR;
  if(t>3.0&&t<4.5)pr=walking?[205+Math.sin(wp*Math.PI/2)*30,-380]:holdR;
  if(t>=4.5&&t<5.6){const k=ease(cl((t-4.5)/.6));const tgt=toLocal(dst,kw[0],kw[1]-10);pr=[mix(holdR[0],tgt[0],k),mix(holdR[1],tgt[1],k)];}
  // help up: dog holds bunny's paw
  const reach=ease(cl((t-6.2)/.5))*(1-ease(cl((t-7.8)/.4)));
  let bpL=(t>2.6&&t<4.4)?[knee[0]+40,knee[1]-95]:[-205,-190], bpR=[205,-190];
  if(reach>0){const mid=[(dx+bx)/2,base-300*s];pr=[mix(restR[0],toLocal(dst,mid[0]-18,mid[1])[0],reach),mix(restR[1],toLocal(dst,mid[0]-18,mid[1])[1],reach)];
    const bl=toLocal(bst,mid[0]+18,mid[1]);bpL=[mix(-205,bl[0],reach),mix(-190,bl[1],reach)];}
  const party=t>8.0, ph=party?Math.max(0,Math.sin((t-8)*Math.PI*1.8))*40:0, ph2=party?Math.max(0,Math.sin((t-8)*Math.PI*1.8-1))*40:0;
  if(party){pr=[260,-470-Math.sin(t*9)*30];bpL=[-260,-470-Math.cos(t*9)*30];bpR=[260,-470-Math.sin(t*9+1)*30];dst.y-=ph;bst.y-=ph2;}
  dst.paws=[[-205,-190],pr]; bst.paws=[bpL,bpR];
  // plaster: in the dog's paw, then on the knee
  const pawW=toWorld(dst,pr[0],pr[1]);
  bst.legDeco=stuck?()=>{plasterAt(mix(-92,-150,sit),mix(-110,-75,sit)-95*sit,-.5,.62);}:null;
  shadow(dx,base+6,160*e); shadow(bx,base+6,170*cl(rn*3));
  drawChar(DOG,dst); drawChar(BUNNY,bst);
  if(!stuck&&plasterIn>0){plasterAt(pawW[0]+8,pawW[1]-34*s,-.4,.62*s*plasterIn*1.6);sparkle(pawW[0]+40,pawW[1]-60,26,(1-Math.abs(t-3.2)/.25));}
  if(stuck)for(let i=0;i<5;i++)sparkle(kw[0]+Math.cos(i*1.3)*70,kw[1]-20+Math.sin(i*1.7)*50,18,1-cl((t-5.35)/.8));
  talk('Ouch!',bx+150,base-640*s,cl((t-2.5)/.2)-cl((t-3.6)/.2),'#D9577A');
  talk('Can I help?',dx-40,base-900*s,cl((t-3.5)/.2)-cl((t-4.6)/.2),'#3E7FC4');
  talk('Thank you!',bx+120,base-760*s,cl((t-5.8)/.2)-cl((t-7.0)/.2),'#3E9B6A');
  bubble('Helping a friend feels good!',BANNER_Y+20,cl((t-7.9)/.4)-cl((t-10.0)/.3),52,'#3E7FC4');
  bubble('Who can YOU help today?',BANNER_Y+20,cl((t-10.2)/.4),56,'#3E7FC4');
}
// ---------- static page renders: layer 'char' (animal + held prop), 'front' (props in front/outside), 'all'
window.pagePose=function(i,layer,size=2400,lw=10){const [label,ch0,prop]=KIND[i],P=PROPS[prop];const ch={...ch0};if(layer!='all')for(const k of['limb','patches','mask','feetCol','ear'])if(ch[k]&&/^#[0-6]/.test(ch[k]))ch[k]='#D8D8D8';const cv=document.createElement('canvas');cv.width=cv.height=size;
  const X0=X,L0=LW;X=cv.getContext('2d');LW=lw;const k=size/1500,ox=size/2,oy=size*.93;
  const st={t:0,x:ox,y:oy,s:k,headTilt:0,earLag:0,blink:1,look:0,smile:.6,brow:0,paws:P.paws,held:(layer!='front'&&P.draw)?()=>P.draw(0):null};
  if(prop=='hug')st.smile=1;
  if(layer!='front')drawChar(ch,st);
  if(layer!='char'&&P.front){X.save();X.translate(ox,oy);X.scale(k,k);P.front(0);X.restore();}
  const url=cv.toDataURL('image/png');X=X0;LW=L0;return url;};
window.SCENES={dog:[dog,12.5],lineup:[lineup,6],bunny:[bunny,9],bear:[bear,11.5]};

// =====================================================================================
// Kindness stories: one short scene per page. Hero = the animal on the page (in the
// child's colours when colours are given), friend = a second animal that walks in.
// draw(t) paints one frame on a transparent 1080x1350 canvas (feet line ~1060).
// =====================================================================================
const PROP_C={heart:[0,-282],card:[0,-310],ball:[0,-250],book:[0,-330],pot:[0,-255],flower:[190,-470],balloon:[240,-760],star:[260,-760],box:[0,-260]};
function drawFront(st,P,t){if(!P||!P.front)return;X.save();X.translate(st.x,st.y);X.rotate(st.lean||0);const sq=st.sq||1;X.scale(st.s/sq**.5,st.s*sq);P.front(t);X.restore();}
function drawPropAt(name,wx,wy,s,t,rot=0){const P=PROPS[name],c=PROP_C[name]||[0,-280];X.save();X.translate(wx,wy);X.rotate(rot);X.scale(s,s);X.translate(-c[0],-c[1]);if(P.draw)P.draw(t);if(P.front)P.front(t);X.restore();}
function walkCycle(t,t0,dur,x0,x1){const k=cl((t-t0)/dur),w=k>0&&k<1,ph=(t-t0)*5.2;return{x:mix(x0,x1,ease(k)),walking:w,bob:w?Math.abs(Math.sin(ph*Math.PI/2))*16:0,
  feet:w?[Math.max(0,Math.sin(ph*Math.PI/2))*42,Math.max(0,-Math.sin(ph*Math.PI/2))*42]:[0,0],swing:w?Math.sin(ph*Math.PI/2):0,lean:w?Math.sin(ph*Math.PI)*.03:0,ear:w?Math.sin(ph*Math.PI)*.22:0,k};}
const REST=[[-205,-190],[205,-190]];
function lerpPaws(a,b,k){return a.map((p,i)=>[mix(p[0],b[i][0],k),mix(p[1],b[i][1],k)]);}
function hopAt(t,t0,amp=40,f=1.8,ph=0){return t>t0?Math.max(0,Math.sin((t-t0)*Math.PI*f+ph))*amp:0;}
function floaters(t,t0,kind,cx,base,a=1){if(t<t0)return;for(let i=0;i<7;i++){const p=((t-t0)*.45+i/7)%1;X.save();X.globalAlpha=(1-p)*a;
  const x=cx+Math.sin(i*2.3+t)*400,y=base-150-p*680;if(kind=='star')star(x,y,22+i%3*8,t+i);else drawHeart(x,y,22+i%3*7,Math.sin(i+t)*.4);X.restore();}}
function idleSt(ch,x,base,s,t,o={}){return Object.assign({t,x,y:base,s,sq:1+Math.sin(t*2.3+(o.ph||0))*.012,headTilt:Math.sin(t*1.2+(o.ph||0))*.05,earLag:Math.sin(t*2+(o.ph||0))*.05,
  blink:blinkAt(t,o.ph||0),look:0,smile:.6,brow:0,paws:REST},o);}
function withColors(ch,c){if(!c)return ch;const o={...ch};if(c.main){o.col=c.main;if(!/^#[0-6]/.test(ch.limb||'#f'))delete o.limb;o.light=c.light||o.light;if(ch.ears=='floppy')o.ear=c.dark||o.ear;}return o;}
function lighten(hex,k){const n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255,f=v=>Math.round(v+(255-v)*k);return '#'+[f(r),f(g),f(b)].map(v=>v.toString(16).padStart(2,'0')).join('');}
function darken(hex,k){const n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255,f=v=>Math.round(v*(1-k));return '#'+[f(r),f(g),f(b)].map(v=>v.toString(16).padStart(2,'0')).join('');}

const STORY={
 share:{hero:'BEAR',prop:'heart',friend:'CAT',beat:'give',fx:'heart',lines:['Sharing is caring!','What will YOU share today?'],say:['For you!','Thank you!']},
 turns:{hero:'BUNNY',prop:'balloon',friend:'MOUSE',beat:'turns',fx:'star',lines:['Taking turns is fun!','What can you take turns with?'],say:['Your turn!','Now your turn!']},
 help:{hero:'DOG',prop:'plaster',friend:'BUNNY',beat:'help',fx:'heart',lines:['Helping a friend feels good!','Who can YOU help today?']},
 sorry:{hero:'CAT',prop:'flower',friend:'DOG',beat:'sorry',fx:'heart',lines:['Saying sorry makes it better.','How can you say sorry?'],say:['I\'m sorry.','That\'s OK!']},
 thanks:{hero:'MOUSE',prop:'card',friend:'BEAR',beat:'give',fx:'heart',lines:['Thank you makes hearts happy!','Who would you like to thank?'],say:['Thank you!','Aww, thanks!']},
 play:{hero:'FOX',prop:'ball',friend:'PANDA',beat:'play',fx:'star',lines:['Come and play with us!','Who could you invite to play?'],say:['Want to play?','Yes!']},
 listen:{hero:'KOALA',prop:'book',friend:'BUNNY',beat:'listen',fx:'heart',lines:['Good friends listen.','Who will you listen to today?'],say:['Guess what!','Tell me more!']},
 gentle:{hero:'LAMB',prop:'pot',friend:null,beat:'grow',fx:'star',lines:['Gentle hands help things grow.','What needs your gentle hands?']},
 hug:{hero:'PANDA',prop:'hug',friend:'CAT',beat:'hug',fx:'heart',lines:['Ask first, then hug!','How do you ask for a hug?'],say:['Can I have a hug?','Yes!']},
 cheer:{hero:'LION',prop:'star',friend:'BUNNY',beat:'cheer',fx:'star',lines:['Cheering helps friends try again!','Who can you cheer on?'],say:['You can do it!','I did it!']},
 home:{hero:'PIG',prop:'box',friend:null,beat:'tidy',fx:'star',lines:['Helping at home is kind too!','How can you help at home?'],say:['All tidy!']},
 me:{hero:'RACCOON',prop:'selfhug',friend:null,beat:'self',fx:'heart',lines:['Be kind to yourself, too.','What do you like about you?'],say:['I am doing my best!','I like me!']},
};
const CHS={BEAR,CAT,BUNNY,DOG,MOUSE,FOX,KOALA,LAMB,PANDA,LION,PIG,RACCOON};

function kindFrame(key,t,colors){
  const S0=STORY[key];if(S0.beat=='help'&&typeof dogStory=='function')return dogStory(t,colors);
  const base=1060,s=.5,e=Math.max(.002,back(cl((t-.4)/.9))),P=PROPS[S0.prop],hero=withColors(CHS[S0.hero],colors),fr=S0.friend?CHS[S0.friend]:null;
  const solo=!fr, hx0=S0.beat=='grow'?W/2-120:S0.beat=='cheer'?W/2-300:solo?W/2:W/2-210;
  const fw=walkCycle(t,1.2,1.6,W+260,S0.beat=='cheer'?W/2+320:W/2+215);
  const H={...idleSt(hero,hx0,base,s*e,t,{look:solo?0:(t>1.3?1:0)}),paws:P.paws,feet:[0,0]};
  const F=fr?{...idleSt(fr,fw.x,base-fw.bob,s*cl(fw.k*3),t,{ph:2,look:-1}),feet:fw.feet,lean:fw.lean-(fw.walking?.04:0),earLag:fw.ear}:null;
  if(F&&fw.walking)F.paws=[[-205-fw.swing*50,-190],[205+fw.swing*50,-190]];
  let heroHolds=true,friendHolds=false,flying=null,fx0=99,party=99,say=[],extra=null;
  const wave=(st,a,side=1)=>{st.paws=[st.paws[0],[side*(265+Math.sin(t*11)*28),-500+Math.cos(t*11)*20]];};
  // ---------------------------------------------------------------- beats
  const B=S0.beat;
  if(B=='give'||B=='sorry'||B=='turns'){
    if(B=='sorry'){ // friend arrives sad
      F.sad=t<5.6?1:0;F.tear=t>2.6&&t<5.4?.8:0;F.smile=t<5.6?.2:1;F.headTilt=t<5.6?-.12:F.headTilt;}
    const hw=walkCycle(t,3.0,.8,hx0,hx0+70);H.x=hw.x;H.y-=hw.bob;H.feet=hw.feet;
    if(t>2.6&&t<3.2&&B!='sorry')wave(F,1,-1);
    const g=ease(cl((t-4.0)/.8));
    if(t>=4.0&&t<4.8){heroHolds=false;flying=g;}
    if(t>=4.8){heroHolds=false;friendHolds=true;}
    say=[[S0.say[0],H,3.4,4.6],[S0.say[1],F,5.0,6.2]];
    if(B=='turns'){ // friend plays with it, then gives it back
      if(t>=6.8&&t<7.6){friendHolds=false;flying=1-ease(cl((t-6.8)/.8));}
      if(t>=7.6){friendHolds=false;heroHolds=true;}
      if(t>5.0&&t<6.8&&F){F.y-=hopAt(t,5.0,30,2.2);}
      say=[[S0.say[0],H,3.4,4.6],['Wheee!',F,5.2,6.3],[S0.say[1],F,6.6,7.7]];party=8.0;fx0=8.0;
    } else {party=6.4;fx0=6.2;}
  }
  if(B=='play'){ // friend alone & shy, fox invites, then they toss the ball
    F.headTilt=t<4.6?-.1:F.headTilt;F.smile=t<4.6?.3:1;
    say=[[S0.say[0],H,3.0,4.3],[S0.say[1],F,4.5,5.4]];
    if(t>=5.4){heroHolds=false;const c=(t-5.4)%1.6,toF=c<.8,k=ease((c%.8)/.8);extra={toss:toF?k:1-k};}
    party=8.6;fx0=8.6;if(t>=8.6){extra=null;heroHolds=true;}
  }
  if(B=='listen'){ // friend talks with picture bubbles, koala nods
    say=[[S0.say[0],F,2.9,3.8],[S0.say[1],H,6.6,7.7]];
    if(t>3.8&&t<6.5){F.paws=[[-250+Math.sin(t*6)*40,-420],[250+Math.cos(t*5)*40,-430]];F.headTilt=.1*Math.sin(t*4);H.headTilt=.12*Math.abs(Math.sin(t*2.6));H.earLag=.15*Math.sin(t*3);
      extra={doodles:[(t-3.8)]};}
    party=7.8;fx0=7.8;
  }
  if(B=='grow'){ // lamb sets the pot down gently, the seedling grows into a flower
    const down=ease(cl((t-1.6)/1.2));H.sq=1-Math.sin(Math.PI*down)*.1;H.lean=Math.sin(Math.PI*down)*.12;
    heroHolds=false;extra={pot:down,grow:ease(cl((t-3.0)/2.4))};H.smile=.6+extra.grow*.4;H.look=1;
    if(t>5.8){H.paws=lerpPaws(H.paws,[[-120,-430],[120,-430]],ease(cl((t-5.8)/.5)));}
    party=6.2;fx0=6.0;
  }
  if(B=='hug'){ // panda asks, cat says yes, they step together and hug
    H.paws=t<3.4?REST:P.paws;
    say=[[S0.say[0],H,2.8,4.0],[S0.say[1],F,4.2,5.0]];
    const hk=ease(cl((t-5.0)/.8))*(1-ease(cl((t-7.4)/.6)));
    H.x=hx0+hk*95;F.x=fw.x-hk*95;
    if(hk>0){H.paws=lerpPaws(P.paws,[[90,-330],[250,-360]],hk);F.paws=lerpPaws(REST,[[-250,-360],[-90,-330]],hk);H.headTilt=.12*hk;F.headTilt=-.12*hk;H.blink=F.blink=hk>.8?.12:1;}
    fx0=5.4;party=7.8;
  }
  if(B=='cheer'){ // bunny tries to jump a box, bumps, lion cheers, bunny makes it
    extra={hurdle:1};const hx=W/2+150;
    if(t<3.6&&t>2.6){F.x=mix(fw.x,hx+170,ease((t-2.6)/1));}
    if(t>=3.6&&t<4.4){const k=(t-3.6)/.8;F.x=hx+170-Math.sin(Math.PI*k)*40;F.y-=Math.sin(Math.PI*k)*70;F.sq=k>.85?.85:1;F.sad=k>.6?1:0;}
    if(t>=4.4&&t<6.0){F.x=hx+170;F.sad=1;F.smile=.2;}
    if(t>3.2)H.paws=[H.paws[0],[220+Math.sin(t*10)*30,-560]];
    if(t>=6.0&&t<7.1){const k=(t-6.0)/1.1;F.x=mix(hx+170,hx-160,ease(k));F.y-=Math.sin(Math.PI*k)*260;F.sq=1.1;F.paws=[[-260,-520],[260,-520]];}
    if(t>=7.1){F.x=hx-160;F.smile=1;F.y-=hopAt(t,7.2,35);}
    say=[[S0.say[0],H,4.4,5.9],[S0.say[1],F,7.2,8.2]];fx0=7.1;party=7.2;
  }
  if(B=='tidy'){ // toys hop into the box one by one
    const down=ease(cl((t-1.4)/.6));extra={tidy:t};H.paws=P.paws;H.look=down;
    say=[[S0.say[0],H,6.3,7.4]];fx0=6.2;party=6.4;
  }
  if(B=='self'){
    const g=1+.12*Math.max(0,Math.sin(t*3.2))*cl((t-2.2)/.5);extra={glow:g};H.smile=1;
    if(t>3.2&&t<5.2)H.blink=.12;H.headTilt=.08*Math.sin(t*1.5);
    say=[[S0.say[0],H,2.2,4.0],[S0.say[1],H,5.0,6.3]];fx0=2.2;party=99;
  }
  // ---------------------------------------------------------------- prop handling
  if(heroHolds&&P.draw&&!extra?.pot){H.held=()=>P.draw(t);} 
  if(friendHolds&&F){F.paws=P.paws;if(P.draw)F.held=()=>P.draw(t);}
  if(flying!=null&&F){const a=toWorld(H,...(PROP_C[S0.prop]||[0,-280])),b=toWorld(F,...(PROP_C[S0.prop]||[0,-280]));
    const k=flying,wx=mix(a[0],b[0],k),wy=mix(a[1],b[1],k)-Math.sin(Math.PI*k)*120;
    const side=(st,dir)=>[toLocal(st,wx-dir*70,wy+20),toLocal(st,wx+dir*70,wy+20)];
    H.paws=lerpPaws(P.paws,side(H,1),Math.sin(Math.PI*k)*.9+(k<.5?0:0));F.paws=lerpPaws(REST,side(F,1),k);
    extra=Object.assign(extra||{},{fly:[wx,wy,Math.sin(Math.PI*k)*.15]});}
  // party
  if(t>party){H.y-=hopAt(t,party,40);if(F&&!(B=='cheer'))F.y-=hopAt(t,party,40,1.8,-1);
    if(B!='hug'&&B!='grow'&&B!='self'&&!heroHolds)H.paws=[[-265,-470-Math.sin(t*9)*40],[265,-470-Math.cos(t*9)*40]];
    H.smile=1;if(F){F.smile=1;F.sad=0;}}
  // ---------------------------------------------------------------- draw
  floaters(t,fx0,S0.fx,W/2,base);
  shadow(H.x,base+6,165*e);if(F)shadow(F.x,base+6,160*cl(fw.k*3));
  if(extra?.hurdle){const bx=W/2+150;const p=new Path2D();p.roundRect(bx-55,base-110,110,110,14);shape(p,'#FFD27A',LW*.6);star(bx,base-55,26,0);}
  if(extra?.tidy!=null){const toys=[['ball',W/2+260,'#EF6F6C'],['block',W/2+380,'#6FB7E8'],['star',W/2-420,'#FFD84D'],['ball',W/2+150,'#7CC47F']];
    toys.forEach(([k,tx,c],i)=>{const t0=2.2+i*.9,u=cl((extra.tidy-t0)/.8),bxW=toWorld(H,0,-300);const x=mix(tx,bxW[0]+(i-1.5)*30,ease(u)),y=mix(base-30,bxW[1]-60,ease(u))-Math.sin(Math.PI*u)*220;
      if(u>=1)return;X.save();X.translate(x,y);X.rotate(u*6);if(k=='ball')shape(ell(0,0,26,26),c,LW*.5);else if(k=='block'){const q=new Path2D();q.roundRect(-24,-24,48,48,6);shape(q,c,LW*.5);}else star(0,0,28,0);X.restore();});}
  if(false){X.save();X.translate(pw[0],pw[1]);X.scale(gs,gs);
    const gr=extra.grow||0;X.lineCap='round';
    if(gr>0){const st=new Path2D(`M0,-75 L0,${-75-gr*260}`);X.strokeStyle=INK;X.lineWidth=14+LW*1.4;X.stroke(st);X.strokeStyle='#4E9A57';X.lineWidth=14;X.stroke(st);
      shape(ell(-50,-150-gr*80,55*gr+5,26*gr+3,-.5),'#7CC47F',LW*.7);shape(ell(50,-180-gr*90,55*gr+5,26*gr+3,.5),'#7CC47F',LW*.7);
      if(gr>.6){const fs=(gr-.6)/.4,fy=-75-gr*260;for(let i=0;i<6;i++){const an=i/6*Math.PI*2+t*.3;shape(ell(Math.cos(an)*44*fs,fy+Math.sin(an)*44*fs,34*fs+1,34*fs+1),'#F48FB1',LW*.6);}shape(ell(0,fy,30*fs+1,30*fs+1),'#FFD84D',LW*.6);}}
    const p=new Path2D('M-120,-45 L120,-45 L95,95 L-95,95 Z');shape(p,'#D98B5F');const r=new Path2D();r.roundRect(-135,-75,270,45,12);shape(r,'#E79E72');X.restore();}
  if(extra?.pot!=null){const a=toWorld(H,0,-290),bx=H.x+260,by=base-48*s,k=extra.pot;
    const gx=mix(a[0],bx,k),gy=mix(a[1],by,k)-Math.sin(Math.PI*k)*60;
    H.paws=[toLocal(H,gx-110*s,gy-10),toLocal(H,gx+110*s,gy-10)];if(k>=1){H.paws=t>3.0&&t<5.6?[toLocal(H,gx-60*s+Math.sin(t*5)*8,gy-150*s-(extra.grow||0)*60*s),toLocal(H,gx+60*s,gy-60*s)]:REST;}
    extra.potAt=[gx,gy];}
  drawChar(hero,H);if(heroHolds&&!extra?.pot)drawFront(H,P,t);
  if(extra?.potAt){const [gx,gy]=extra.potAt,gs=s*e;X.save();X.translate(gx,gy);X.scale(gs,gs);
    const gr=extra.grow||0;X.lineCap='round';
    if(gr>0){const st=new Path2D(`M0,-75 L0,${-75-gr*260}`);X.strokeStyle=INK;X.lineWidth=14+LW*1.4;X.stroke(st);X.strokeStyle='#4E9A57';X.lineWidth=14;X.stroke(st);
      shape(ell(-50,-150-gr*80,55*gr+5,26*gr+3,-.5),'#7CC47F',LW*.7);shape(ell(50,-180-gr*90,55*gr+5,26*gr+3,.5),'#7CC47F',LW*.7);
      if(gr>.6){const fs=(gr-.6)/.4,fy=-75-gr*260;for(let i=0;i<6;i++){const an=i/6*Math.PI*2+t*.3;shape(ell(Math.cos(an)*44*fs,fy+Math.sin(an)*44*fs,34*fs+1,34*fs+1),'#F48FB1',LW*.6);}shape(ell(0,fy,30*fs+1,30*fs+1),'#FFD84D',LW*.6);}}
    const p=new Path2D('M-120,-45 L120,-45 L95,95 L-95,95 Z');shape(p,'#D98B5F');const r=new Path2D();r.roundRect(-135,-75,270,45,12);shape(r,'#E79E72');X.restore();}
  if(F){drawChar(fr,F);if(friendHolds)drawFront(F,P,t);}
  if(extra?.fly)drawPropAt(S0.prop,extra.fly[0],extra.fly[1],s*e,t,extra.fly[2]);
  if(extra?.toss!=null&&F){const a=toWorld(H,0,-300),b=toWorld(F,0,-300),k=extra.toss;drawPropAt('ball',mix(a[0],b[0],k),mix(a[1],b[1],k)-Math.sin(Math.PI*k)*260,s*.8,t,k*6);
    const near=k<.15||k>.85;H.paws=near&&k<.5?[[-90,-330],[90,-330]]:[[-230,-420],[230,-420]];F.paws=near&&k>.5?[[-90,-330],[90,-330]]:[[-230,-420],[230,-420]];}
  if(extra?.doodles){const k=extra.doodles[0],bx=F.x+40,by=base-760*s;X.save();X.globalAlpha=cl(k*3)*cl((2.7-k)*3);X.fillStyle='#fff';X.strokeStyle=INK;X.lineWidth=5;
    X.beginPath();X.ellipse(bx,by,120,80,0,0,7);X.fill();X.stroke();const ic=Math.floor(k*1.6)%3;if(ic==0)star(bx,by,40,t);else if(ic==1)drawHeart(bx,by+5,34);else{shape(ell(bx,by,34,34),'#FFD84D',4);}X.restore();}
  if(extra?.glow){const hw=toWorld(H,0,-282);X.save();X.globalAlpha=.35;X.fillStyle='#FFD84D';X.beginPath();X.arc(hw[0],hw[1],80*extra.glow*s*2,0,7);X.fill();X.restore();}
  for(const [txt,st,t0,t1] of say){if(t>t0-.3&&t<t1+.3)talk(txt,st.x+(st===H?-20:20),base-(st.s?900*st.s:450)-(st.y<base?base-st.y:0),cl((t-t0)/.25)-cl((t-t1)/.25),st===H?'#3E7FC4':'#D9577A',40);}
  const L=S0.lines;bubble(L[0],BANNER_Y,cl((t-(party<20?party:6.2)+.2)/.4)-cl((t-(party<20?party:6.2)-2.6)/.3),52,'#D9577A');
  bubble(L[1],BANNER_Y,cl((t-(party<20?party:6.2)-2.9)/.4),48,'#D9577A');
}
function dogStory(t,colors){const HERO=withColors(DOG,colors);
  const base=1060,s=.52,e=Math.max(.002,back(cl((t-.5)/.9)));
  // bunny runs in, trips, sits
  const rn=cl((t-1.0)/1.0), running=rn>0&&rn<1, rp=(t-1.0)*7;
  let bx=mix(W+250,W/2+210,ease(rn)), trip=cl((t-2.0)/.35), fall=cl((t-2.35)/.25), stand=ease(cl((t-7.0)/.6));
  const sit=(fall>0?1:0)*(1-stand);
  const bunnyLean=trip<1?-.35*Math.sin(Math.PI*trip*.5)*(trip>0):0, fallBounce=fall>0&&fall<1?-Math.sin(Math.PI*fall)*40:0;
  const bst={t,x:bx,y:base-(running?Math.abs(Math.sin(rp*Math.PI/2))*30:0)+fallBounce,s,lean:bunnyLean*(1-fall)+(running?-.06:0),sit,
    headTilt:(t>2.5&&t<5.6)?.12+Math.sin(t*2)*.04:Math.sin(t*1.5)*.05,earLag:running?Math.sin(rp*Math.PI)*.3:(fall>0&&fall<1?.6:Math.sin(t*2)*.05),blink:blinkAt(t,1),look:-1,
    smile:t>5.6?1:.3,sad:(t>2.5&&t<5.6)?1:0,tear:(t>2.6&&t<5.4)?.9:0,brow:t>5.6?1:0,feet:running?[Math.max(0,Math.sin(rp*Math.PI/2))*50,Math.max(0,-Math.sin(rp*Math.PI/2))*50]:[0,0]};
  const knee=[-150,-75]; // left leg while sitting (local, before sit offset)
  // dog
  const wk=cl((t-3.4)/1.1), walking=wk>0&&wk<1, wp=(t-3.4)*5.2;
  const dx=mix(W/2-250,W/2-130,ease(wk));
  const crouch=ease(cl((t-4.5)/.4))*(1-ease(cl((t-5.6)/.4)));
  const dst={t,x:dx,y:base-(walking?Math.abs(Math.sin(wp*Math.PI/2))*14:0),s:s*e,lean:crouch*.15+(walking?Math.sin(wp*Math.PI)*.03:0),sq:1-crouch*.12+Math.sin(t*2.3)*.012,
    headTilt:(t>2.4&&t<3.4)?.18:crouch*.15+Math.sin(t*1.2)*.05,earLag:walking?Math.sin(wp*Math.PI)*.25:(t>2.4&&t<2.8?-.5:Math.sin(t*2)*.06),blink:blinkAt(t),look:t>2.3?1:0,
    smile:t>5.6?1:.5,brow:(t>2.4&&t<5.4)?-.6:(t>5.6?1:0),wag:t>6.0,feet:walking?[Math.max(0,Math.sin(wp*Math.PI/2))*40,Math.max(0,-Math.sin(wp*Math.PI/2))*40]:[0,0]};
  // where the knee is in the world
  const kneeW=toWorld({...bst,sq:1},knee[0],knee[1]+95*0); 
  const kw=[bst.x+knee[0]*s, bst.y+(knee[1])*s];
  const plasterIn=cl((t-3.0)/.3), stuck=t>5.35;
  // dog paws
  const restR=[205,-190], holdR=[190,-420];
  let pr=restR;
  if(t>3.0&&t<4.5)pr=walking?[205+Math.sin(wp*Math.PI/2)*30,-380]:holdR;
  if(t>=4.5&&t<5.6){const k=ease(cl((t-4.5)/.6));const tgt=toLocal(dst,kw[0],kw[1]-10);pr=[mix(holdR[0],tgt[0],k),mix(holdR[1],tgt[1],k)];}
  // help up: dog holds bunny's paw
  const reach=ease(cl((t-6.2)/.5))*(1-ease(cl((t-7.8)/.4)));
  let bpL=(t>2.6&&t<4.4)?[knee[0]+40,knee[1]-95]:[-205,-190], bpR=[205,-190];
  if(reach>0){const mid=[(dx+bx)/2,base-300*s];pr=[mix(restR[0],toLocal(dst,mid[0]-18,mid[1])[0],reach),mix(restR[1],toLocal(dst,mid[0]-18,mid[1])[1],reach)];
    const bl=toLocal(bst,mid[0]+18,mid[1]);bpL=[mix(-205,bl[0],reach),mix(-190,bl[1],reach)];}
  const party=t>8.0, ph=party?Math.max(0,Math.sin((t-8)*Math.PI*1.8))*40:0, ph2=party?Math.max(0,Math.sin((t-8)*Math.PI*1.8-1))*40:0;
  if(party){pr=[260,-470-Math.sin(t*9)*30];bpL=[-260,-470-Math.cos(t*9)*30];bpR=[260,-470-Math.sin(t*9+1)*30];dst.y-=ph;bst.y-=ph2;}
  dst.paws=[[-205,-190],pr]; bst.paws=[bpL,bpR];
  // plaster: in the dog's paw, then on the knee
  const pawW=toWorld(dst,pr[0],pr[1]);
  bst.legDeco=stuck?()=>{plasterAt(mix(-92,-150,sit),mix(-110,-75,sit)-95*sit,-.5,.62);}:null;
  shadow(dx,base+6,160*e); shadow(bx,base+6,170*cl(rn*3));
  drawChar(HERO,dst); drawChar(BUNNY,bst);
  if(!stuck&&plasterIn>0){plasterAt(pawW[0]+8,pawW[1]-34*s,-.4,.62*s*plasterIn*1.6);sparkle(pawW[0]+40,pawW[1]-60,26,(1-Math.abs(t-3.2)/.25));}
  if(stuck)for(let i=0;i<5;i++)sparkle(kw[0]+Math.cos(i*1.3)*70,kw[1]-20+Math.sin(i*1.7)*50,18,1-cl((t-5.35)/.8));
  talk('Ouch!',bx+150,base-640*s,cl((t-2.5)/.2)-cl((t-3.6)/.2),'#D9577A');
  talk('Can I help?',dx-40,base-900*s,cl((t-3.5)/.2)-cl((t-4.6)/.2),'#3E7FC4');
  talk('Thank you!',bx+120,base-760*s,cl((t-5.8)/.2)-cl((t-7.0)/.2),'#3E9B6A');
  bubble('Helping a friend feels good!',BANNER_Y+20,cl((t-7.9)/.4)-cl((t-10.0)/.3),52,'#3E7FC4');
  bubble('Who can YOU help today?',BANNER_Y+20,cl((t-10.2)/.4),56,'#3E7FC4');
}

let BANNER_Y=70;
const FROG={col:'#7CC47F',light:'#E6F5D8',upper:108,lower:104,armW:78,paw:46,eyeX:110,eyeY:-150,eyeR:26,noseY:10,cheekX:165,headY:-590,headRX:250,headRY:175,shoulder:[128,-390],ears:'frog',nose:'frog'};
const FLAMINGO={col:'#F59AB5',light:'#FDE3EB',upper:112,lower:108,armW:72,paw:40,eyeX:85,eyeY:-20,eyeR:26,noseY:45,cheekX:140,headY:-620,headRX:200,headRY:190,shoulder:[128,-390],nose:'beak',beak:'#FFF2E6',beakTip:1,beakL:95,tuft:'#F59AB5',feetCol:'#F59AB5',flipper:1};
const CRAB={col:'#EF6F5E',light:'#FBD9CF',upper:104,lower:100,armW:70,paw:46,eyeX:70,eyeY:-305,eyeR:22,noseY:20,cheekX:150,headY:-600,headRX:240,headRY:170,shoulder:[128,-390],ears:'stalks',nose:'frog',claw:1};
const ELEPHANT={col:'#A7B4C2',light:'#E3E8EE',upper:118,lower:112,armW:90,paw:52,eyeX:95,eyeY:-45,eyeR:25,noseY:20,cheekX:150,headY:-610,headRX:225,headRY:195,shoulder:[132,-395],ears:'elephant',nose:'trunk'};
const MONKEY={col:'#8A5A36',light:'#F2D3AE',belly:'#F2D3AE',mask2:'monkey',upper:118,lower:112,armW:76,paw:44,eyeX:66,eyeY:-12,eyeR:24,noseY:62,cheekX:120,headY:-610,headRX:225,headRY:200,shoulder:[130,-395],ears:'monkey',nose:'nostrils',tail:'monkey'};
const PENGUIN={col:'#3D4150',light:'#FFFFFF',belly:'#FFFFFF',onePiece:1,mask2:'penguin',feetCol:'#F5A33B',limb:'#3D4150',upper:105,lower:100,armW:62,paw:50,eyeX:60,eyeY:-15,eyeR:22,noseY:48,cheekX:105,headY:-620,headRX:200,headRY:190,shoulder:[180,-470],nose:'beak',beakL:55,flipper:1};
const GIRAFFE={col:'#F6C65B',light:'#FFF1CF',spot:'#C98A3A',spots:1,neck:1,upper:112,lower:108,armW:80,paw:46,eyeX:80,eyeY:-20,eyeR:25,noseY:60,cheekX:130,headY:-760,headRX:190,headRY:175,shoulder:[128,-390],ears:'giraffe',muzzle:[110,72]};
const TURTLE={col:'#8ACB7A',light:'#E9F6D9',shell:'#4E9A57',upper:106,lower:102,armW:78,paw:44,eyeX:85,eyeY:-15,eyeR:26,noseY:45,cheekX:140,headY:-600,headRX:205,headRY:185,shoulder:[128,-390]};
const OWL={col:'#A47148',light:'#F3E2C7',belly:'#F3E2C7',onePiece:1,mask2:'owl',chevrons:1,eyeRing:1,ringCol:'#F7D35A',upper:104,lower:100,armW:70,paw:58,eyeX:78,eyeY:-15,eyeR:27,noseY:55,cheekX:135,headY:-610,headRX:205,headRY:190,shoulder:[175,-460],ears:'owltuft',nose:'hook',wing:1,feetCol:'#D9963B'};
const KIND_KEYS=['share','turns','help','sorry','thanks','play','listen','gentle','hug','cheer','home','me'];
function kindDur(key){const S0=STORY[key];return ({turns:12.5,cheer:12,play:12,listen:12,help:12.5})[key]||11;}
window.KindStory={setBanner:y=>{BANNER_Y=y;},keys:KIND_KEYS,frame:kindFrame,dur:kindDur,use:KS_use,lighten,darken};
