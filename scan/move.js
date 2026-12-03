// Move Like the Animals: one scene per move. Each: intro title, 5 counted reps, "Your turn" end card.
const MG='#3E9B6A';
let MOVE_COLORS=null;function hero(ch){if(!MOVE_COLORS)return ch;const o=withColors(ch,MOVE_COLORS);o._t=ch._t;return o;}
function counter(num,ph){if(!num)return;X.save();X.globalAlpha=cl(1.6-ph*1.6);X.font='900 210px DejaVu Sans, sans-serif';X.textAlign='center';X.fillStyle='#fff';X.strokeStyle=MG;X.lineWidth=14;
  X.strokeText(num,W-170,560-ph*60);X.fillText(num,W-170,560-ph*60);X.restore();}
function dust(x,y,k){if(k<=0||k>=1)return;X.save();X.globalAlpha=(1-k)*.8;X.fillStyle='#E9DCC8';X.strokeStyle='#CBB89C';X.lineWidth=4;
  for(const s of[-1,1])for(let i=0;i<3;i++){const r=18+i*8+k*20;X.beginPath();X.arc(x+s*(70+i*45+k*90),y-10-i*12-k*20,r,0,7);X.fill();X.stroke();}X.restore();}
function titles(t,a,b,t1,t2){const fs=window.NOPAPER?46:58;bubble(a,BANNER_Y+20,cl((t-.9)/.4)-cl((t-t1)/.3),fs,MG);bubble(b,BANNER_Y+20,cl((t-t2)/.4),fs,MG);}
function base0(t){return {t,blink:blinkAt(t),look:Math.sin(t*.7)*.4,smile:.6,brow:0,headTilt:Math.sin(t*1.5)*.04,earLag:Math.sin(t*2)*.04,sq:1+Math.sin(t*2.4)*.012,feet:[0,0],paws:[[-205,-190],[205,-190]]};}

// ---------- Frog jump (10 s): deep crouch, paws on the floor, big leap up, soft landing
function frogScene(t){if(!window.NOPAPER)paper();
  const e=Math.max(.002,back(cl((t-.4)/.9))),base=1050,h=(t-1.9)/1.05,on=h>0&&h<5,s=.55*e;
  const st=Object.assign(base0(t),{x:W/2,y:base,s});let y=0,num=0,ph=0;
  if(on){num=Math.floor(h)+1;ph=h-Math.floor(h);
    if(ph<.3){const k=Math.sin(Math.PI*ph/.3*.5);st.sq=1-.22*k;st.paws=[[-150,-60+k*20],[150,-60+k*20]].map((p,i)=>[mix(i?205:-205,p[0],k),mix(-190,p[1],k)]);st.headTilt=0;st.smile=.8;}
    else if(ph<.85){const k=(ph-.3)/.55;y=Math.sin(Math.PI*k)*330;st.sq=1+.12*Math.sin(Math.PI*k);st.paws=[[-290,-560],[290,-560]];st.feet=[60*Math.sin(Math.PI*k),60*Math.sin(Math.PI*k)];st.smile=1;st.brow=1;
      st.earLag=-Math.cos(Math.PI*k)*.3;}
    else{const k=Math.sin(Math.PI*(ph-.85)/.15);st.sq=1-.14*k;st.paws=[[-230,-150],[230,-150]];}}
  const wave=t>7.3?ease(cl((t-7.3)/.4)):0;if(wave)st.paws[1]=[260+Math.sin(t*10)*35,-560+Math.cos(t*10)*25];
  st.y=base-y;shadow(W/2,base+6,200*e*(1-y/700),.3);drawChar(hero(FROG),st);counter(num,ph);
  titles(t,'Jump like a frog!','Your turn: 5 big jumps!',7,7.2);}

// ---------- Elephant stomp (10 s): lift a knee high, STOMP, dust puff, little screen shake, trunk swings
function elephantScene(t){
  const h=(t-1.9)/1.0,on=h>0&&h<5,num=on?Math.floor(h)+1:0,ph=on?h-Math.floor(h):0;
  const hit=on&&ph>.55&&ph<.75?Math.sin(Math.PI*(ph-.55)/.2):0;
  X.save();X.translate(Math.sin(t*90)*hit*8,Math.cos(t*80)*hit*6);if(!window.NOPAPER)paper();
  const e=Math.max(.002,back(cl((t-.4)/.9))),base=1050,s=.55*e,st=Object.assign(base0(t),{x:W/2,y:base,s});
  if(on){const side=num%2;const up=ph<.55?Math.sin(Math.PI/2*ph/.55):ph<.62?1-(ph-.55)/.07:0;
    st.feet=side?[0,up*150]:[up*150,0];st.lean=(side?-1:1)*up*.06;st.sq=1-hit*.08;st.trunk=(side?1:-1)*up*60;
    st.paws=[[-230-up*40,-260-up*120*(side?0:1)],[230+up*40,-260-up*120*(side?1:0)]];st.smile=1;st.brow=hit;st.earLag=hit*.4;}
  const toot=t>7.2;if(toot){st.trunk=Math.sin(t*7)*80*ease(cl((t-7.2)/.4));st.smile=1;st.earLag=Math.sin(t*7)*.25;}
  shadow(W/2,base+6,200*e,.3);drawChar(hero(ELEPHANT),st);
  if(on&&ph>.6)dust(W/2+(num%2?92:-92)*s*1.8,base,(ph-.6)/.4);
  counter(num,ph);X.restore();
  if(toot){X.save();X.globalAlpha=cl((t-7.4)/.3);X.font='900 90px DejaVu Sans, sans-serif';X.fillStyle=MG;X.textAlign='center';X.fillText('Toot!',W/2+250,520);X.restore();}
  titles(t,'Stomp like an elephant!','Your turn: 5 big stomps!',7,7.2);}

// ---------- Flamingo balance (12 s): lift one leg, wings out, gentle wobble, hold for a slow count of 5
function flamingoScene(t){if(!window.NOPAPER)paper();
  const e=Math.max(.002,back(cl((t-.4)/.9))),base=1050,s=.55*e,st=Object.assign(base0(t),{x:W/2,y:base,s});
  const up=ease(cl((t-1.8)/.6))*(1-ease(cl((t-8.6)/.5))),c=(t-2.6)/1.15,on=c>0&&c<5,num=on?Math.floor(c)+1:0,ph=on?c-Math.floor(c):0;
  const wob=up*(Math.sin(t*2.3)*.045+Math.sin(t*5.1)*.015);
  st.feet=[up*230,0];st.footOut=[up*70,0];st.lean=wob;st.headTilt=-wob*1.4;st.smile=.6+up*.4;st.brow=up*.6;
  const arm=up;st.paws=[[mix(-205,-330,arm),mix(-190,-430,arm)+Math.sin(t*2.3)*25*arm],[mix(205,330,arm),mix(-190,-430,arm)-Math.sin(t*2.3)*25*arm]];
  if(t>9.3){st.paws[1]=[260+Math.sin(t*10)*35,-560+Math.cos(t*10)*25];}
  shadow(W/2,base+6,180*e,.3);drawChar(hero(FLAMINGO),st);counter(num,ph);
  if(on){X.save();X.globalAlpha=.9;X.font='700 46px DejaVu Sans, sans-serif';X.fillStyle=MG;X.textAlign='center';X.fillText('Hold it… wobble… balance!',W/2,330);X.restore();}
  titles(t,'Balance like a flamingo!','Now try the other leg!',8.8,9.1);}
Object.assign(SCENES,{m_frog:[frogScene,10],m_elephant:[elephantScene,10],m_flamingo:[flamingoScene,12]});

// ---------- shared helpers for the next nine
function reps(t,t0,per,n=5){const h=(t-t0)/per,on=h>0&&h<n;return{on,num:on?Math.floor(h)+1:0,ph:on?h-Math.floor(h):0,h};}
function enter(t){return Math.max(.002,back(cl((t-.4)/.9)));}
function waveEnd(st,t,t0){if(t>t0)st.paws[1]=[260+Math.sin(t*10)*35,-560+Math.cos(t*10)*25];}
function walkSt(st,ph,amp=40){const k=Math.sin(ph*Math.PI*2);st.feet=[Math.max(0,k)*amp,Math.max(0,-k)*amp];return k;}

// Bunny hop (10 s)
function bunnyScene(t){if(!window.NOPAPER)paper();const e=enter(t),base=1050,s=.55*e,st=Object.assign(base0(t),{x:W/2,y:base,s});const r=reps(t,1.9,1.0);let y=0;
  if(r.on){const ph=r.ph;if(ph<.2){const k=Math.sin(Math.PI*ph/.2);st.sq=1-.12*k;st.paws=[[-200,-150],[200,-150]];}
    else if(ph<.85){const k=(ph-.2)/.65;y=Math.sin(Math.PI*k)*170;st.sq=1+.08*Math.sin(Math.PI*k);st.paws=[[-150,-330],[150,-330]];st.earLag=-Math.cos(Math.PI*k)*.45;st.feet=[30*Math.sin(Math.PI*k),30*Math.sin(Math.PI*k)];st.smile=1;}
    else{const k=Math.sin(Math.PI*(ph-.85)/.15);st.sq=1-.1*k;}}
  waveEnd(st,t,7.3);st.y=base-y;shadow(W/2,base+6,190*e*(1-y/600),.3);drawChar(hero(BUNNY),st);counter(r.num,r.ph);titles(t,'Hop like a bunny!','Your turn: 5 bunny hops!',7,7.2);}

// Bear walk (11 s): lean forward, paws down near the floor, plod across with heavy steps
function bearScene(t){if(!window.NOPAPER)paper();const e=enter(t),base=1050,s=.5*e,r=reps(t,1.9,1.0);
  const dir=t<4.4?1:-1,x=W/2+(t<1.9?-150:t<4.4?mix(-150,150,(t-1.9)/2.5):t<6.9?mix(150,-150,(t-4.4)/2.5):-150*(1-ease(cl((t-6.9)/.6))));
  const st=Object.assign(base0(t),{x,y:base,s});const down=ease(cl((t-1.5)/.4))*(1-ease(cl((t-6.9)/.5)));
  if(down){const k=walkSt(st,(t-1.9)*1.0,45*down);st.lean=dir*.38*down;st.paws=[[mix(-205,-150+k*60*dir,down),mix(-190,-20,down)],[mix(205,150-k*60*dir,down),mix(-190,-20,down)]];st.headTilt=-dir*.25*down;st.y=base-Math.abs(k)*10;st.smile=.9;}
  waveEnd(st,t,7.6);shadow(x,base+6,200*e,.3);drawChar(hero(BEAR),st);counter(r.num,r.ph);titles(t,'Walk like a bear!','Your turn: 5 bear steps!',7,7.4);}

// Crab walk (11 s): sideways shuffle, claws up and snapping
function crabScene(t){if(!window.NOPAPER)paper();const e=enter(t),base=1050,s=.5*e,r=reps(t,1.9,1.0);
  const x=W/2+(t<1.9?0:t<4.4?-160*Math.sin(Math.PI*(t-1.9)/5):t<6.9?-160*Math.sin(Math.PI*(t-1.9)/5):0)+(t>1.9&&t<6.9?0:0);
  const st=Object.assign(base0(t),{x:W/2+Math.sin(Math.PI*cl((t-1.9)/5)*2)*170,y:base,s});
  if(r.on){const k=walkSt(st,r.h*1.0,35);st.footOut=[Math.max(0,k)*50,Math.max(0,-k)*50];st.paws=[[-300,-520+Math.sin(t*12)*25],[300,-520+Math.cos(t*12)*25]];st.smile=1;st.y=base-Math.abs(k)*8;}
  CRAB._t=t*1.6;waveEnd(st,t,7.6);shadow(st.x,base+6,210*e,.3);drawChar(hero(CRAB),st);counter(r.num,r.ph);titles(t,'Walk like a crab!','Your turn: 5 sideways steps!',7,7.4);}

// Monkey climb (11 s): the rope hangs in FRONT of the monkey, beside its head; hands wrap around it hand over hand,
// one foot presses on it, the monkey rises a little with every pull, then slides down.
const MONKEY_LONG=Object.assign({},MONKEY,{upper:150,lower:145});
function ropeSeg(x,y0,y1,a){X.save();X.globalAlpha=a;X.lineCap='butt';X.strokeStyle=INK;X.lineWidth=30;X.beginPath();X.moveTo(x,y0);X.lineTo(x,y1);X.stroke();
  X.strokeStyle='#C99A62';X.lineWidth=22;X.beginPath();X.moveTo(x,y0);X.lineTo(x,y1);X.stroke();X.strokeStyle='#8E6438';X.lineWidth=4;
  for(let yy=y0;yy<y1;yy+=30){X.beginPath();X.moveTo(x-11,yy);X.lineTo(x+11,yy+15);X.stroke();}X.restore();}
function monkeyScene(t){if(!window.NOPAPER)paper();const e=enter(t),base=1050,s=.5*e,r=reps(t,1.9,1.0);const RX=W/2+135*.5;
  const climb=t<1.9?0:t<6.9?(r.on?(r.num-1+ease(cl(r.ph/.6)))/5:1):1-ease(cl((t-7.1)/.6)),y=climb*300;
  const st=Object.assign(base0(t),{x:W/2,y:base-y,s,headTilt:-.08});const ra=cl((t-.8)/.5),active=t>1.5&&t<7.8;
  if(active){const up=r.on?r.num%2:1,ph=r.on?r.ph:0,reach=ph<.6?Math.sin(Math.PI/2*ph/.6):1;
    const rl=toLocal(st,RX,0)[0],hi=-330-reach*15,lo=-270+60;
    st.paws=up?[[rl,-200],[rl,hi]]:[[rl,hi-20],[rl,-150]];
    st.footOut=[-70,-10];st.feet=up?[55*reach,10]:[10,55*reach];st.smile=1;st.look=-.3;st.headTilt=-.08+Math.sin(t*2)*.04;}
  if(t>=7.1&&t<7.8){st.smile=1;st.brow=1;}
  waveEnd(st,t,8);
  shadow(st.x,base+6,190*e*(1-y/700),.3);drawChar(hero(MONKEY_LONG),st);
  // rope in front of everything, beside the face; the paws are drawn again on top so they wrap around it
  ropeSeg(RX,0,base-30,ra);
  if(active){X.save();X.translate(st.x,st.y);X.scale(st.s,st.s);const sh=MONKEY_LONG.shoulder;
    for(const [i,sd] of [[0,-1],[1,1]]){const [E,P]=ik([sd*sh[0],sh[1]],st.paws[i],MONKEY_LONG.upper,MONKEY_LONG.lower,sd);
      shape(ell(P[0],P[1],50,44),hero(MONKEY).col);X.strokeStyle=INK;X.lineWidth=LW*.55;X.lineCap='round';for(const o of[-14,14]){X.beginPath();X.moveTo(P[0]-30,P[1]+o);X.lineTo(P[0]+30,P[1]+o);X.stroke();}}
    X.restore();}
  counter(r.num,r.ph);
  if(t>7.1&&t<8){X.save();X.globalAlpha=cl((t-7.1)/.2);X.font='900 80px DejaVu Sans, sans-serif';X.fillStyle=MG;X.textAlign='center';X.fillText('Wheee!',W/2+300,560);X.restore();}
  titles(t,'Climb like a monkey!','Your turn: climb 5 times!',7,7.9);}

// Penguin waddle (11 s): stiff little steps, rocking side to side, flippers out
function penguinScene(t){if(!window.NOPAPER)paper();const e=enter(t),base=1050,s=.55*e,r=reps(t,1.9,1.0);
  const x=W/2+(t<1.9?-160:t<6.9?mix(-160,160,(t-1.9)/5):160*(1-ease(cl((t-7)/.8))));const st=Object.assign(base0(t),{x,y:base,s});
  if(t>1.9&&t<6.9){const k=walkSt(st,(t-1.9)*1.0,22);st.lean=k*.14;st.headTilt=-k*.08;st.paws=[[-250,-330],[250,-330]];st.smile=1;}
  waveEnd(st,t,7.8);shadow(x,base+6,170*e,.3);drawChar(hero(PENGUIN),st);counter(r.num,r.ph);titles(t,'Waddle like a penguin!','Your turn: 5 waddle steps!',7,7.6);}

// Giraffe stretch (12 s): reach up tall on tiptoes, hold, relax, 5 times
function giraffeScene(t){if(!window.NOPAPER)paper();const e=enter(t),base=1050,s=.45*e,r=reps(t,1.9,1.2);const st=Object.assign(base0(t),{x:W/2,y:base,s});
  if(r.on){const a=Math.sin(Math.PI*cl(r.ph/.85));st.sq=1+.1*a;st.feet=[30*a,30*a];st.paws=[[mix(-205,-250,a),mix(-190,-700,a)],[mix(205,250,a),mix(-190,-700,a)]];st.smile=.6+a*.4;st.brow=a;st.headTilt=0;}
  waveEnd(st,t,8.5);shadow(W/2,base+6,190*e,.3);drawChar(hero(GIRAFFE),st);counter(r.num,r.ph);titles(t,'Stretch tall like a giraffe!','Your turn: reach up high 5 times!',7.9,8.2);}

// Cat stretch (12 s): big stretch up, then reach forward low, slow and smooth
function catScene(t){if(!window.NOPAPER)paper();const e=enter(t),base=1050,s=.5*e,r=reps(t,1.9,1.2);const st=Object.assign(base0(t),{x:W/2,y:base,s});
  if(r.on){const a=Math.sin(Math.PI*cl(r.ph/.9));if(r.num%2){st.sq=1+.08*a;st.paws=[[mix(-205,-280,a),mix(-190,-760,a)],[mix(205,280,a),mix(-190,-760,a)]];st.blink=a>.6?.12:st.blink;st.smile=1;}
    else{st.lean=.35*a;st.paws=[[mix(-205,180,a),mix(-190,-120,a)],[mix(205,330,a),mix(-190,-120,a)]];st.headTilt=-.2*a;st.smile=1;}}
  waveEnd(st,t,8.5);shadow(W/2,base+6,190*e,.3);drawChar(hero(CAT),st);counter(r.num,r.ph);titles(t,'Stretch like a cat!','Your turn: 5 slow stretches!',7.9,8.2);}

// Owl flap (10 s): flap the wings, a little lift each time
function owlScene(t){if(!window.NOPAPER)paper();const e=enter(t),base=1050,s=.55*e,r=reps(t,1.9,1.0);const st=Object.assign(base0(t),{x:W/2,y:base,s});let y=0;
  if(r.on){const f=Math.sin(r.ph*Math.PI*4);st.paws=[[-260,-380-f*170],[260,-380-f*170]];y=Math.max(0,Math.sin(r.ph*Math.PI))*60;st.feet=[y*.5,y*.5];st.smile=1;st.earLag=-f*.2;}
  waveEnd(st,t,7.3);st.y=base-y;shadow(W/2,base+6,170*e,.3);drawChar(hero(OWL),st);counter(r.num,r.ph);
  if(t>7&&t<8.5){X.save();X.globalAlpha=cl((t-7)/.3)*cl((8.5-t)/.3);X.font='900 80px DejaVu Sans, sans-serif';X.fillStyle=MG;X.textAlign='center';X.fillText('Hoo hoo!',W/2+250,540);X.restore();}
  titles(t,'Flap like an owl!','Your turn: 5 big flaps!',7,7.2);}

// Turtle slow walk (13 s): very slow steps across, slow count
function turtleScene(t){if(!window.NOPAPER)paper();const e=enter(t),base=1050,s=.55*e,r=reps(t,1.9,1.7);
  const x=W/2+(t<1.9?-150:t<10.4?mix(-150,150,(t-1.9)/8.5):150);const st=Object.assign(base0(t),{x,y:base,s});
  if(t>1.9&&t<10.4){const k=walkSt(st,(t-1.9)/1.7,30);st.paws=[[-205-k*30,-190],[205-k*30,-190]];st.headTilt=Math.sin(t*1.2)*.06;st.blink=Math.sin(t*.9)>.85?.15:st.blink;st.smile=.7;}
  waveEnd(st,t,10.8);shadow(x,base+6,200*e,.3);drawChar(hero(TURTLE),st);counter(r.num,r.ph);
  if(r.on){X.save();X.globalAlpha=.9;X.font='700 46px DejaVu Sans, sans-serif';X.fillStyle=MG;X.textAlign='center';X.fillText('Sloooow… and steady…',W/2,330);X.restore();}
  titles(t,'Walk slowly like a turtle!','Your turn: 5 slow, slow steps!',10.4,10.7);}
Object.assign(SCENES,{m_bunny:[bunnyScene,10],m_bear:[bearScene,10.5],m_crab:[crabScene,10.5],m_monkey:[monkeyScene,11],m_penguin:[penguinScene,10.5],m_giraffe:[giraffeScene,11.5],m_cat:[catScene,11.5],m_owl:[owlScene,10],m_turtle:[turtleScene,13]});

// ---------- page art for the Move pack (neutral standing pose, no props)
const MOVE=[['bunny',BUNNY],['frog',FROG],['flamingo',FLAMINGO],['bear',BEAR],['crab',CRAB],['elephant',ELEPHANT],['monkey',MONKEY],['penguin',PENGUIN],['giraffe',GIRAFFE],['cat',CAT],['owl',OWL],['turtle',TURTLE]];
window.movePose=function(i,layer,size=2400,lw=10){const ch={...MOVE[i][1]};if(layer!='all')for(const k of['limb','patches','mask','feetCol','ear'])if(ch[k]&&/^#[0-6]/.test(ch[k]))ch[k]='#D8D8D8';
  if(layer!='all'&&/^#[0-6]/.test(ch.col)){ch.col='#D8D8D8';}
  const cv=document.createElement('canvas');cv.width=cv.height=size;const X0=X,L0=LW;X=cv.getContext('2d');LW=lw;const k=size/1500,ox=size/2,oy=size*.93;
  const st={t:0,x:ox,y:oy,s:k,headTilt:0,earLag:0,blink:1,look:0,smile:.7,brow:0,paws:[[-215,-200],[215,-200]]};
  if(layer!='front')drawChar(ch,st);const url=cv.toDataURL('image/png');X=X0;LW=L0;return url;};

window.MoveStory={keys:MOVE.map(x=>x[0]),dur:k=>SCENES['m_'+k][1],use:KS_use,setBanner:y=>{BANNER_Y=y;},darken,
  frame:(key,t,colors)=>{MOVE_COLORS=colors||null;window.NOPAPER=1;try{SCENES['m_'+key][0](t);}finally{window.NOPAPER=0;MOVE_COLORS=null;}}};
