// ===================== Effekte (fx.js) =====================
// Partikel-Ebene (Canvas über der App), Element-Animationen (Web Animations API), Hooks je Screen.
const FX={barShow:null,barTarget:null,barRaf:0,n:0,prevSig:null,prevScreen:null,turning:0};
const FXL={cv:null,c:null,parts:[],raf:0,last:0};
const SVGNS="http://www.w3.org/2000/svg";
const R_=(a,b)=>a+Math.random()*(b-a);
const FXCOL=["#ff7eb6","#5ec2ff","#ffd23f","#7be07b","#b88cff","#ffffff"];
function fxInit(){if(FXL.cv&&FXL.cv.isConnected)return;const cv=document.createElement("canvas");cv.id="fxl";cv.width=780;cv.height=1688;
  cv.style.cssText="position:absolute;left:0;top:0;width:390px;height:844px;transform-origin:0 0;pointer-events:none;z-index:60";
  document.getElementById("wrap").appendChild(cv);FXL.cv=cv;FXL.c=cv.getContext("2d");fxFit();}
function fxFit(){const a=document.getElementById("app");if(FXL.cv&&a)FXL.cv.style.transform=a.style.transform;}
function appScale(){const a=$app().getBoundingClientRect();return {a,s:a.width/390};}
function appXY(el){const {a,s}=appScale();const r=el.getBoundingClientRect();return {x:(r.left+r.width/2-a.left)/s,y:(r.top+r.height/2-a.top)/s,w:r.width/s,h:r.height/s};}
// ---------- Partikel ----------
function fxP(p){if(REDUCED)return;fxInit();p.age=-(p.delay||0);FXL.parts.push(p);if(!FXL.raf){FXL.last=performance.now();FXL.raf=requestAnimationFrame(fxTick);}}
function fxTick(now){const c=FXL.c,dt=Math.min(50,now-FXL.last);FXL.last=now;c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,390,844);
  FXL.parts=FXL.parts.filter(p=>{p.age+=dt;if(p.age<0)return true;const u=p.age/p.life;if(u>=1)return false;const k=dt/16.7;
    if(p.vx!=null){p.vy+=(p.g||0)*k;if(p.drag){const d=Math.pow(p.drag,k);p.vx*=d;p.vy*=d;}p.x+=p.vx*k;p.y+=p.vy*k;}
    if(p.vr)p.rot+=p.vr*k;c.save();fxDraw(c,p,u);c.restore();return true;});
  if(FXL.parts.length)FXL.raf=requestAnimationFrame(fxTick);else{FXL.raf=0;c.clearRect(0,0,390,844);}}
function starPath(c,s,pts,inner){c.beginPath();for(let k=0;k<pts*2;k++){const rr=k%2?s*inner:s,an=-Math.PI/2+k*Math.PI/pts;c.lineTo(Math.cos(an)*rr,Math.sin(an)*rr);}c.closePath();}
function fxDraw(c,p,u){const fade=u>(p.fadeAt||.6)?(1-u)/(1-(p.fadeAt||.6)):1;
  switch(p.t){
  case "star":{const sz=p.s*(u<.18?u/.18:1);c.translate(p.x,p.y);c.rotate(p.rot||0);c.globalAlpha=fade;starPath(c,sz,p.pts||4,p.inner||.36);c.fillStyle=p.col;c.fill();c.lineWidth=1.5;c.strokeStyle="#111";c.stroke();break;}
  case "dot":{c.globalAlpha=fade;c.beginPath();c.arc(p.x,p.y,p.s*(u<.15?u/.15:1),0,7);c.fillStyle=p.col;c.fill();if(p.line!==false){c.lineWidth=1.3;c.strokeStyle="#111";c.stroke();}break;}
  case "conf":{c.translate(p.x,p.y);c.rotate(p.rot);c.scale(1,Math.abs(Math.cos(p.rot*1.7))*.8+.2);c.globalAlpha=fade;c.fillStyle=p.col;c.strokeStyle="#111";c.lineWidth=1.2;c.fillRect(-p.w/2,-p.h/2,p.w,p.h);c.strokeRect(-p.w/2,-p.h/2,p.w,p.h);break;}
  case "ring":{const e=1-Math.pow(1-u,3);c.globalAlpha=1-u;c.lineWidth=(p.lw||5)*(1-u)+.8;c.strokeStyle=p.col||"#fff";c.beginPath();c.arc(p.x,p.y,p.r0+(p.r1-p.r0)*e,0,7);c.stroke();break;}
  case "flash":{c.globalAlpha=(p.a||.7)*(1-u);c.fillStyle=p.col||"#fff";c.fillRect(0,0,390,844);break;}
  case "glow":{const e=u<.25?u/.25:1-(u-.25)/.75;const g_=c.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);g_.addColorStop(0,p.col||"#fff7c2");g_.addColorStop(1,"rgba(255,210,63,0)");c.globalAlpha=e*(p.a||.9);c.fillStyle=g_;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill();break;}
  case "rays":{const e=u<.2?u/.2:1-(u-.2)/.8;c.translate(p.x,p.y);c.rotate((p.rot||0)+u*(p.spin||.8));for(let k=0;k<(p.n||12);k++){c.rotate(Math.PI*2/(p.n||12));c.globalAlpha=e*(p.a||.35);c.fillStyle=k%2?"#fff2a8":"#ffd23f";c.beginPath();c.moveTo(0,0);c.lineTo(-p.w,-p.len);c.lineTo(p.w,-p.len);c.closePath();c.fill();}break;}
  case "puff":{const e=1-Math.pow(1-u,2);c.globalAlpha=(1-u)*.95;c.beginPath();c.arc(p.x,p.y,p.s*(.5+e*.9),0,7);c.fillStyle="#fff";c.fill();c.lineWidth=2;c.strokeStyle="#111";c.stroke();break;}
  case "drop":{c.translate(p.x,p.y);c.rotate(Math.atan2(p.vy,p.vx)-Math.PI/2);c.globalAlpha=fade;c.beginPath();c.ellipse(0,0,p.s*.7,p.s*1.15,0,0,7);c.fillStyle=p.col||"#e8365d";c.fill();c.lineWidth=1.4;c.strokeStyle="#111";c.stroke();break;}
  case "text":{const sc=1+Math.sin(Math.min(1,u*3)*Math.PI)*.18;c.globalAlpha=fade;c.translate(p.x,p.y-u*(p.rise||16));c.scale(sc,sc);c.font=`${p.fs||30}px 'Lilita One',system-ui`;c.textAlign="center";c.lineWidth=7;c.strokeStyle="#111";c.strokeText(p.txt,0,0);c.fillStyle=p.col||"#ffd23f";c.fillText(p.txt,0,0);break;}
  }}
function fxBurst(x,y,o={}){const n=o.n||8,cols=o.cols||FXCOL;for(let i=0;i<n;i++){const a=o.a0!=null?R_(o.a0,o.a1):R_(0,6.283),v=R_(o.v0||1.5,o.v1||4);
  fxP({t:o.type||"star",x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:o.g!=null?o.g:.07,drag:o.drag||.94,s:R_(o.s0||4,o.s1||8),rot:R_(0,6),vr:R_(-.2,.2),col:cols[i%cols.length],life:R_(o.l0||500,o.l1||850),delay:(o.delay||0)+(o.stagger?R_(0,o.stagger):0),pts:o.pts,inner:o.inner});}}
function fxRing(x,y,r0,r1,col,life,lw,delay){fxP({t:"ring",x,y,r0,r1,col,life:life||500,lw,delay});}
function fxConfetti(n,o={}){for(let i=0;i<n;i++){const top=o.top;fxP({t:"conf",x:o.x!=null?o.x+R_(-o.spread||-20,o.spread||20):R_(10,380),y:top?R_(-60,-10):(o.y!=null?o.y:R_(860,940)),vx:R_(-(o.vx||1.8),o.vx||1.8),vy:top?R_(1,3):R_(o.vy0||-22,o.vy1||-15),g:top?.05:R_(.28,.34),drag:.995,w:R_(6,12),h:R_(4,8),rot:R_(0,6),vr:R_(-.22,.22),col:FXCOL[i%FXCOL.length],life:o.life||2600,delay:(o.delay||0)+R_(0,o.stagger||300),fadeAt:.85});}}
function fxFlash(col,a,life,delay){fxP({t:"flash",col,a,life:life||300,delay});}
function fxGoldRain(n,o={}){for(let i=0;i<n;i++)fxP({t:"star",x:R_(15,375),y:R_(-120,-10),vx:R_(-.4,.4),vy:R_(2,4.2),g:.01,s:R_(5,10),rot:R_(0,6),vr:R_(-.08,.08),col:i%4?"#ffd23f":"#fff2a8",life:3200,delay:(o.delay||0)+R_(0,o.span||1600),pts:4,inner:.38,fadeAt:.85});}
// ---------- Element-Animationen ----------
function fxAnim(el,kf,o){if(REDUCED||!el||!el.animate)return null;return el.animate(kf,Object.assign({fill:"both",easing:"ease-out"},o));}
function fxWrap(el,cls){const w=document.createElementNS(SVGNS,"g");if(cls)w.setAttribute("class",cls);el.parentNode.insertBefore(w,el);w.appendChild(el);return w;}
function fxWrapKids(el){const w=document.createElementNS(SVGNS,"g");while(el.firstChild)w.appendChild(el.firstChild);el.appendChild(w);return w;}
function fxOrigin(el,o,view){el.style.transformBox=view?"view-box":"fill-box";el.style.transformOrigin=o||"50% 50%";return el;}
const KF_POP=[{transform:"scale(0)",opacity:0},{transform:"scale(1.25)",opacity:1,offset:.6},{transform:"scale(.95)",offset:.82},{transform:"scale(1)",opacity:1}];
const KF_BOUNCE=[{transform:"scale(1)"},{transform:"scale(.9)",offset:.3},{transform:"scale(1.06)",offset:.65},{transform:"scale(1)"}];
const KF_WOBBLE=[{transform:"rotate(0)"},{transform:"rotate(-7deg)",offset:.2},{transform:"rotate(6deg)",offset:.45},{transform:"rotate(-3deg)",offset:.7},{transform:"rotate(0)"}];
// String-Helfer: <g …> an needle samt passendem </g> umhüllen
function gEnd(t,i){let d=0;const re=/<g\b[^>]*?(\/?)>|<\/g>/g;re.lastIndex=i;let m;while((m=re.exec(t))){if(m[0]==="</g>")d--;else if(m[1]!=="/")d++;if(d===0)return m.index+4;}return -1;}
function wrapTag(t,needle,open){const i=t.indexOf(needle);if(i<0)return t;const e=gEnd(t,i);if(e<0)return t;return t.slice(0,i)+open+t.slice(i,e)+"</g>"+t.slice(e);}
// Glanzstreifen über ein Element (Medaille, Werkzeug, Badge)
function fxShine(el,delay,repeat,box){if(REDUCED||!el||!el.isConnected)return;let bb=box;if(!bb){try{bb=el.getBBox();}catch(e){return;}}if(!bb.width)return;
  const id="shc"+(++FX.n);const g_=document.createElementNS(SVGNS,"g");g_.setAttribute("pointer-events","none");
  const bw=Math.max(bb.width,bb.height)*.22,hh=bb.height*1.5,x0=bb.x-bw*1.5,cy=bb.y+bb.height/2,dist=bb.width+bw*3;
  // Band liegt um (0|0), Schräge damit um seine eigene Mitte; die Bewegung kommt per Animation dazu
  g_.innerHTML=`<clipPath id="${id}"><ellipse cx="${bb.x+bb.width/2}" cy="${cy}" rx="${bb.width*.47}" ry="${bb.height*.47}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${x0} ${cy})"><g class="mv"><rect x="${-bw/2}" y="${-hh/2}" width="${bw}" height="${hh}" fill="#fff" opacity=".55" transform="skewX(-20)"/></g></g></g>`;
  el.appendChild(g_);const mv=g_.querySelector(".mv");
  fxAnim(mv,[{transform:"translateX(0)"},{transform:`translateX(${dist}px)`,offset:repeat?.45:1},{transform:`translateX(${dist}px)`}],{duration:repeat?2600:1100,delay:delay||0,iterations:repeat?Infinity:1,easing:"linear"});}
// ---------- Fortschrittsbalken ----------
function fxBar(){const f=[...document.querySelectorAll(".pbf")];if(!f.length)return;const cur=+f[0].dataset.f;
  if(FX.barTarget==null||REDUCED){FX.barTarget=FX.barShow=cur;return;}
  if(cur<FX.barTarget-1e-9){FX.barTarget=FX.barShow=cur;return;}
  const W_=+f[0].dataset.w;f.forEach(r=>r.setAttribute("width",Math.max(0,W_*FX.barShow).toFixed(1)));
  if(cur>FX.barTarget+1e-9){const from=FX.barShow;FX.barTarget=cur;cancelAnimationFrame(FX.barRaf);const t0=performance.now(),D=560;
    const step=now=>{const u=Math.min(1,(now-t0)/D),e=1-Math.pow(1-u,3);FX.barShow=from+(cur-from)*e;
      document.querySelectorAll(".pbf").forEach(r=>r.setAttribute("width",Math.max(0,+r.dataset.w*FX.barShow).toFixed(1)));
      if(u<1){FX.barRaf=requestAnimationFrame(step);return;}FX.barRaf=0;fxBarDone(from,cur);};
    FX.barRaf=requestAnimationFrame(step);}}
function fxBarDone(from,to){const r=document.querySelector(".pbf");if(!r)return;const gl=document.querySelector(".pbg");const W_=+r.dataset.w;
  if(gl)fxAnim(gl,[{transform:"translateX(-30px)",opacity:0},{opacity:.85,offset:.2},{transform:`translateX(${W_*to+10}px)`,opacity:0}],{duration:520,easing:"ease-in-out",fill:"none"});
  const ms=[.25,.5,.75,1].filter(m=>from<m-1e-9&&to>=m-1e-9);if(!ms.length)return;
  const p=appXY(r),{s}=appScale();const ex=p.x-p.w/2+p.w,ey=p.y;
  fxRing(ex,ey,6,40,"#ffd23f",520,6);fxBurst(ex,ey,{n:ms[ms.length-1]===1?16:9,cols:["#ffd23f","#fff",LVCOL[st.level||1][0]],v0:1.5,v1:4.5,s0:3,s1:7});
  const fl=document.querySelector(".pbflash");if(fl)fxAnim(fl,[{opacity:0},{opacity:.9,offset:.25},{opacity:0}],{duration:560,fill:"none"});
  fxP({t:"text",x:Math.min(330,Math.max(60,ex)),y:ey+44,txt:Math.round(ms[ms.length-1]*100)+" %",fs:24,life:900,rise:18,col:"#ffd23f"});}
// ---------- Screen-Hooks ----------
const FXH={};
function fxSig(){const s=st.screen;return s+"|"+(s==="evalTheme"?st.evalIdx:s==="quiz"?st.theme+":"+st.qi:s==="wallInput"?st.wallDraft.idx:s==="start"?st.bubble:"");}
function afterRender(){fxInit();const scr=st.screen,sig=fxSig(),changed=FX.prevScreen!==scr,sc=FX.prevSig!==sig;const prev=FX.prevScreen;FX.prevScreen=scr;FX.prevSig=sig;
  if(changed){FXL.parts=FXL.parts.filter(p=>p.t==="flash");}
  if(changed&&!REDUCED&&$app().animate&&prev!=null)$app().animate([{opacity:0,translate:"0 12px"},{opacity:1,translate:"0 0"}],{duration:230,easing:"cubic-bezier(.2,.8,.2,1)"});
  try{if(scr==="shareStyle")makeBlob(shareSVG(st.share.style));else if(scr==="stickerShare"&&st.sticker)makeBlob(stickerShareSVG());}catch(e){}
  fxBar();const h=FXH[scr];if(h)try{h(sc,changed,prev);}catch(e){console.error(e);}}
// ---- Quiz: Antwort-Funken + Federn
FXH.quiz=(sc)=>{const T=st.fxTap;st.fxTap=null;
  if(T&&T.theme===st.theme&&T.qi===st.qi){const g_=document.querySelector(`#qsvg [data-ans="${T.v}"]`);if(g_)fxAnim(fxOrigin(fxWrapKids(g_)),KF_BOUNCE,{duration:300});
    const m=document.querySelector("#qsvg #selm");if(m)fxAnim(fxOrigin(fxWrapKids(m.parentNode)),KF_BOUNCE,{duration:300});
    const c=LVCOL[st.level||1][0];fxBurst(T.x,T.y,{n:5,cols:[c,"#fff","#ffd23f"],v0:1.6,v1:3.6,s0:3.5,s1:6.5,l0:380,l1:620});fxBurst(T.x,T.y,{type:"dot",n:4,cols:[c,"#ffd23f"],v0:1.2,v1:3,s0:2,s1:3.5,l0:350,l1:550});
    if(T.max){fxRing(T.x,T.y,8,52,"#ffd23f",480,6);fxBurst(T.x,T.y,{n:9,cols:["#ffd23f","#fff2a8","#fff"],v0:2.5,v1:5.5,s0:5,s1:10,l0:520,l1:820,pts:4});}
    return;}
  if(sc){const KF=[{transform:"scale(.85)",opacity:0},{transform:"scale(1.03)",opacity:1,offset:.7},{transform:"scale(1)",opacity:1}];const sel=ans(st.theme)[st.qi];
    [...document.querySelectorAll("#qsvg [data-ans]")].forEach((g_,i)=>{if(g_.getAttribute("display")==="none")return;fxAnim(fxOrigin(fxWrapKids(g_)),KF,{duration:260,delay:i*45});
      if(+g_.dataset.ans===sel){const m=document.querySelector("#qsvg #selm");if(m)fxAnim(fxOrigin(fxWrapKids(m.parentNode)),KF,{duration:260,delay:i*45});}});}};
// ---- Raum: Gegenstand hüpft, Schild wackelt, dann Schimmer
FXH.room=()=>{st.celeb=st.celeb||{};const R=A.rooms[roomKey()];
  document.querySelectorAll("#app g.itm").forEach(g_=>{const t=g_.dataset.t;if(st.celeb[t])return;st.celeb[t]=1;if(REDUCED)return;const it=R.items.find(x=>x.t===t);
    fxAnim(fxOrigin(g_,"50% 100%"),[{transform:"none"},{transform:"scale(1.1,.86)",offset:.15},{transform:"translateY(-30px) scale(.94,1.1)",offset:.45},{transform:"translateY(0) scale(1.08,.9)",offset:.72},{transform:"scale(.98,1.03)",offset:.86},{transform:"none"}],{duration:820,delay:120,easing:"ease-in-out"});
    const lb=document.querySelector(`#app g.lbl[data-t="${t}"]`);if(lb)fxAnim(fxOrigin(lb),KF_WOBBLE,{duration:700,delay:300});
    if(it){fxRing(it.cx,it.cy,12,95,"#ffd23f",650,7,470);fxBurst(it.cx,it.cy-10,{n:14,v0:2.5,v1:6,s0:5,s1:10,delay:470,l0:600,l1:950});fxConfetti(18,{x:it.cx,y:it.cy,spread:30,vy0:-11,vy1:-7,vx:3,delay:470,stagger:120,life:1800});}});};
// ---- Auswertung: Zeilen fliegen ein, Schlüssel/Sterne ploppen, Auszeichnung stempelt
FXH.evalTheme=(sc)=>{if(!sc||REDUCED)return;const rows=[...document.querySelectorAll(".keyboard .erow")];const box=document.querySelector(".keyboard");const bb=box&&box.getBoundingClientRect();
  rows.forEach((r,i)=>{const d=Math.min(i*85,700);fxAnim(r,[{opacity:0,transform:"translateX(-34px)"},{opacity:1,transform:"translateX(0)"}],{duration:320,delay:d,easing:"cubic-bezier(.2,.8,.2,1)"});
    const ic=r.querySelector(".eico");if(ic&&ic.dataset.on==="1"){fxAnim(fxOrigin(ic),KF_POP,{duration:420,delay:d+170});
      setTimeout(()=>{if(!ic.isConnected)return;const rr=ic.getBoundingClientRect();if(bb&&(rr.top<bb.top||rr.bottom>bb.bottom))return;const p=appXY(ic);fxBurst(p.x,p.y,{n:6,cols:["#ffd23f","#fff"],v0:1,v1:2.8,s0:3,s1:6,l0:380,l1:600});},d+330);}});
  const tA=Math.min(rows.length*85,700)+380;const bn=document.querySelector("#app .ebanner"),aw=document.querySelector("#app .eaward"),gl=document.querySelector("#app .eglow"),slot=document.querySelector("#app .eslot");
  if(bn)fxAnim(fxOrigin(bn),[{transform:"translateY(26px) scale(.8)",opacity:0},{transform:"translateY(-4px) scale(1.04)",opacity:1,offset:.7},{transform:"none",opacity:1}],{duration:380,delay:tA});
  if(aw){const t1=tA+260;fxAnim(fxOrigin(aw),[{transform:"scale(2.8) rotate(-28deg)",opacity:0,easing:"cubic-bezier(.6,0,1,.6)"},{transform:"scale(.86) rotate(5deg)",opacity:1,offset:.55},{transform:"scale(1.07) rotate(-2deg)",offset:.78},{transform:"none",opacity:1}],{duration:560,delay:t1});
    if(gl)fxAnim(gl,[{opacity:0},{opacity:.35}],{duration:300,delay:t1+300});
    setTimeout(()=>{if(!aw.isConnected)return;const p=appXY(aw);fxRing(p.x,p.y,20,110,"#ffd23f",600,8);fxFlash("#fff8d6",.35,260);fxBurst(p.x,p.y,{n:16,v0:2.5,v1:6.5,s0:5,s1:10,l0:600,l1:950});
      if(bn)fxAnim(bn,[{transform:"translateX(0)"},{transform:"translateX(-5px)"},{transform:"translateX(5px)"},{transform:"translateX(-3px)"},{transform:"translateX(0)"}],{duration:260,fill:"none"});
      if(aw.dataset.gold==="1"){fxP({t:"rays",x:p.x,y:p.y,len:120,w:12,n:14,life:1100,a:.4});fxShine(aw.querySelector("g"),150,true);}
      if(slot)setTimeout(()=>{if(!slot.isConnected)return;const q=appXY(slot);fxBurst(q.x,q.y,{n:8,v0:1.5,v1:3.5,s0:3,s1:6});},450);},t1+310);
    if(slot)fxAnim(fxOrigin(slot),KF_POP,{duration:420,delay:t1+310+250});}};
// ---- Weinglas: füllt sich, Zahl zählt hoch, schwappt bei voll über
FXH.wine=(sc,changed)=>{if(!changed||REDUCED)return;const T=totals();const f=T.m?T.a/T.m:0;const y=366-166*f,P=Math.round(f*100);
  const liq=document.getElementById("wliq"),mk=document.getElementById("wmark"),bub=document.getElementById("wbub"),pc=document.getElementById("wpct");if(!liq)return;
  const dy=366+16-y,D=600+1300*f;
  [liq,mk].forEach(el=>el&&fxAnim(el,[{transform:`translateY(${dy}px)`},{transform:"translateY(0)"}],{duration:D,delay:250,easing:"cubic-bezier(.3,.6,.3,1)"}));
  if(bub)fxAnim(bub,[{opacity:0},{opacity:1}],{duration:400,delay:250+D});
  if(pc){pc.textContent="0 %";const t0=performance.now()+250;const step=now=>{if(!pc.isConnected)return;const u=Math.max(0,Math.min(1,(now-t0)/D));const e=1-Math.pow(1-u,2.2);pc.textContent=Math.round(P*e)+" %";if(u<1)requestAnimationFrame(step);};requestAnimationFrame(step);}
  setTimeout(()=>{if(st.screen!=="wine")return;fxBurst(195,y,{type:"dot",n:10,cols:["#ff6b9e","#e8365d","#ffc4de"],a0:-2.6,a1:-.5,v0:2,v1:4.5,g:.22,s0:2.5,s1:4.5,l0:600,l1:900});
    fxBurst(195,y-6,{n:8,cols:["#fff","#ffd23f"],v0:1.2,v1:3,s0:3,s1:6});
    if(f>=.999){for(const [x,dir] of [[121,-1],[269,1]])for(let i=0;i<14;i++)fxP({t:"drop",x:x+R_(-4,4),y:200+R_(-3,3),vx:dir*R_(.6,2.2),vy:R_(-2.5,-.5),g:.25,s:R_(3,6),col:i%3?"#e8365d":"#ff6b9e",life:1500,delay:R_(0,700),rot:0});
      fxConfetti(90,{delay:200});fxP({t:"text",x:195,y:300,txt:"VOLL!",fs:44,life:1300,rise:20,col:"#ffd23f"});}
    else if(f>.66)fxBurst(195,260,{n:12,v0:2,v1:5,s0:4,s1:8});},250+D);};
// ---- Tür: Schlüssel drehen sich, dann geht die Tür auf
function doorTurn(){if(FX.turning)return;const ks=[...document.querySelectorAll("#app .dkey")];if(REDUCED||!ks.length){go("doorOpen");return;}FX.turning=1;
  ks.forEach((k,i)=>{const x=+k.dataset.x,y=+k.dataset.y,d=i*280;fxOrigin(k,`${x}px ${y}px`,true);
    fxAnim(k,[{transform:"rotate(0)"},{transform:"rotate(105deg)",offset:.75},{transform:"rotate(90deg)"}],{duration:420,delay:d,easing:"cubic-bezier(.5,0,.4,1)"});
    setTimeout(()=>{fxRing(x,y,6,44,"#ffd23f",420,5);fxBurst(x,y,{n:7,cols:["#ffd23f","#fff"],v0:1.4,v1:3.6,s0:3,s1:6,l0:380,l1:600});},d+330);});
  const tEnd=(ks.length-1)*280+420+380;setTimeout(()=>fxFlash("#fff8d6",.85,420),tEnd-120);setTimeout(()=>{FX.turning=0;if(st.screen==="door")go("doorOpen");},tEnd);}
FXH.door=()=>{FX.turning=0;};
FXH.doorOpen=(sc,changed)=>{if(!changed||REDUCED)return;const q=id=>document.getElementById(id);const leaf=q("dleaf"),wedge=q("dwedge"),rays=q("drays"),glow=q("dglow"),txt=q("dtext"),boah=q("dboah");
  if(leaf)fxAnim(fxOrigin(leaf,"62px 350px",true),[{transform:"scaleX(1)",opacity:1},{transform:"scaleX(.3)",opacity:1,offset:.75},{transform:"scaleX(.16)",opacity:0}],{duration:760,delay:120,easing:"cubic-bezier(.55,0,.75,.4)"});
  if(wedge)fxAnim(wedge,[{opacity:0},{opacity:0,offset:.8},{opacity:1}],{duration:880});
  if(rays)fxAnim(fxOrigin(rays,"215px 380px",true),[{opacity:0,transform:"scale(.4)"},{opacity:1,transform:"scale(1)"}],{duration:700,delay:420});
  if(glow)fxAnim(glow,[{opacity:.1},{opacity:.65,offset:.4},{opacity:.4}],{duration:1200,delay:300});
  if(txt)fxAnim(txt,[{opacity:0,transform:"translateY(24px)"},{opacity:1,transform:"translateY(0)"}],{duration:420,delay:820,easing:"cubic-bezier(.2,.8,.2,1)"});
  if(boah)fxAnim(fxOrigin(boah),[{transform:"scale(0) rotate(-20deg)",opacity:0},{transform:"scale(1.3) rotate(4deg)",opacity:1,offset:.6},{transform:"scale(1)",opacity:1}],{duration:520,delay:760});
  fxP({t:"glow",x:195,y:380,r:260,life:1300,delay:380,a:.95});fxP({t:"rays",x:195,y:380,len:620,w:30,n:16,life:2000,delay:420,a:.28,spin:.6});
  fxBurst(195,380,{n:26,v0:3,v1:8,s0:5,s1:11,delay:450,l0:700,l1:1200});fxConfetti(120,{delay:500});};
// ---- Werkzeugwand: füllt sich nacheinander, ab 20 % Hüpfer, bei 100 % Gold-Glanz
FXH.tools=(sc,changed)=>{if(!changed||REDUCED)return;const tools=[...document.querySelectorAll("#app g.tool")];let tAll=0;
  tools.forEach((tg,i)=>{const p=+tg.dataset.p,cr=tg.querySelector(".tclip"),gl=tg.querySelector(".tglow"),tag=document.querySelector(`#app g.ptag[data-i="${i}"]`),pt=tag&&tag.querySelector(".ppct");if(!cr)return;
    const bot=+cr.dataset.bot,fy=+cr.dataset.fy,start=300+i*750,D=350+7*p;tAll=Math.max(tAll,start+D);cr.setAttribute("y",bot);cr.setAttribute("height",14);if(pt)pt.textContent="0 %";if(gl)gl.style.opacity=0;
    let hop=false;const t0=performance.now()+start;
    const step=now=>{if(!cr.isConnected)return;const u=Math.max(0,Math.min(1,(now-t0)/D)),e=1-Math.pow(1-u,2),yy=bot-(bot-fy)*e;cr.setAttribute("y",yy.toFixed(1));cr.setAttribute("height",(bot-yy+14).toFixed(1));
      const v=Math.round(p*e);if(pt)pt.textContent=v+" %";
      if(!hop&&p>=20&&v>=20){hop=true;fxAnim(fxOrigin(tg,"50% 100%"),[{transform:"none"},{transform:"translateY(-14px) scale(.96,1.06)",offset:.4},{transform:"scale(1.05,.95)",offset:.75},{transform:"none"}],{duration:480,fill:"none"});
        const c=appXY(tg);fxBurst(c.x,c.y,{n:10,cols:[THEMES[["t1","t2","t3"][i]].col,"#fff","#ffd23f"],v0:2,v1:4.5,s0:4,s1:8});if(tag)fxAnim(fxOrigin(tag),KF_WOBBLE,{duration:600,fill:"none"});}
      if(u<1){requestAnimationFrame(step);return;}
      if(p>=100){if(gl)fxAnim(gl,[{opacity:0},{opacity:1}],{duration:500});const c=appXY(tg);fxRing(c.x,c.y,10,90,"#ffd23f",650,7);fxP({t:"rays",x:c.x,y:c.y,len:100,w:10,n:12,life:1000,a:.4});fxBurst(c.x,c.y,{n:14,cols:["#ffd23f","#fff2a8","#fff"],v0:2,v1:5,s0:5,s1:10});fxShine(tg,200,true);}};
    requestAnimationFrame(step);});
  if(tools.length&&tools.every(t=>+t.dataset.p>=100))setTimeout(()=>{if(st.screen==="tools"){fxConfetti(110);}},tAll+300);};
// ---- Lehrplan-Legende: Badge senkt sich, Strahlen drehen, Goldregen
FXH.legend=(sc,changed)=>{if(!changed)return;const b=document.getElementById("lgbadge"),r=document.getElementById("lgrays");
  if(r&&!REDUCED)fxAnim(fxOrigin(r,"195px 330px",true),[{transform:"rotate(0)"},{transform:"rotate(360deg)"}],{duration:50000,iterations:Infinity,easing:"linear"});
  if(REDUCED||!b)return;
  fxAnim(fxOrigin(b,"195px 300px",true),[{transform:"translateY(-470px) scale(.75) rotate(-12deg)",opacity:0,easing:"cubic-bezier(.55,0,1,.5)"},{opacity:1,offset:.2},{transform:"translateY(0) scale(1.1,.9) rotate(2deg)",offset:.6},{transform:"translateY(-10px) scale(.97,1.04)",offset:.8},{transform:"none",opacity:1}],{duration:1000,delay:150});
  setTimeout(()=>{fxFlash("#fff8d6",.6,380);fxRing(195,300,30,230,"#ffd23f",800,10);fxP({t:"rays",x:195,y:300,len:420,w:22,n:18,life:1800,a:.32});fxBurst(195,300,{n:28,v0:3,v1:8,s0:5,s1:11,l0:700,l1:1200});fxGoldRain(70,{delay:200,span:1800});},760);
  [...document.querySelectorAll("#app g.lgtool")].forEach((g_,i)=>{fxAnim(fxOrigin(g_),KF_POP,{duration:420,delay:1300+i*220});setTimeout(()=>{if(!g_.isConnected)return;const p=appXY(g_);fxBurst(p.x,p.y,{n:8,cols:["#ffd23f","#fff"],v0:1.5,v1:3.5,s0:3,s1:7});},1550+i*220);});
  setTimeout(()=>{const inner=b&&b.firstElementChild;if(inner)fxShine(inner,0,true,{x:-46,y:-46,width:92,height:92});},2100);};
// ---- Wall: Sticker klatscht auf die Wand (alter Sticker schält sich vorher ab)
FXH.wall=(sc,changed)=>{const N=FX.newSticker;FX.newSticker=null;if(!N||REDUCED)return;const s=st.sticker;
  const el=[...document.querySelectorAll("#app .tpl svg g")].find(x=>(x.getAttribute("transform")||"").startsWith("translate(288 1787)"));if(!el)return;
  const w=fxWrap(el);fxOrigin(w,"288px 1787px",true);let d0=320;
  if(N.old){const og=document.createElementNS(SVGNS,"g");og.setAttribute("transform",el.getAttribute("transform"));og.innerHTML=stickerSVG(N.old.idx,N.old.name,N.old.role,N.old.lvl).replace(/id="cst/g,'id="oldcst').replace(/url\(#cst/g,'url(#oldcst');
    w.parentNode.insertBefore(og,w);const ow=fxWrap(og);fxOrigin(ow,"330px 1830px",true);
    fxAnim(ow,[{transform:"none",opacity:1},{transform:"rotate(-6deg) skewX(-8deg)",opacity:1,offset:.3},{transform:"translate(110px,-170px) rotate(38deg) scale(.6)",opacity:0}],{duration:700,delay:300,easing:"cubic-bezier(.5,0,.7,1)"});d0=900;}
  fxAnim(w,[{transform:"translate(-30px,-240px) scale(3.1) rotate(-22deg)",opacity:0,easing:"cubic-bezier(.6,0,1,.6)"},{opacity:1,offset:.2},{transform:"scale(1.25,.76)",opacity:1,offset:.6},{transform:"scale(.92,1.09)",offset:.8},{transform:"none",opacity:1}],{duration:720,delay:d0});
  setTimeout(()=>{if(!el.isConnected)return;const p=appXY(el);for(let i=0;i<9;i++){const a=i/9*6.283+R_(-.2,.2);fxP({t:"puff",x:p.x+Math.cos(a)*p.w*.42,y:p.y+Math.sin(a)*p.h*.42,vx:Math.cos(a)*R_(1,2.2),vy:Math.sin(a)*R_(1,2.2),drag:.9,g:0,s:R_(6,11),life:R_(450,700)});}
    fxBurst(p.x,p.y,{n:12,v0:2,v1:5,s0:4,s1:8,delay:60});const own=document.querySelector("#app .tpl svg");void own;},d0+430);};
// ---- Sticker gestalten: Form wackelt, Name hüpft beim Tippen
function stkPrev(){return [...document.querySelectorAll("#app .tpl svg g")].find(x=>x.getAttribute("transform")==="translate(195 420) rotate(0) scale(2.0)");}
FXH.wallInput=(sc,changed)=>{if(!sc||REDUCED)return;const g_=stkPrev();if(!g_)return;const w=fxWrap(g_,"stkw");fxOrigin(w,"195px 420px",true);
  if(!changed){fxAnim(w,[{transform:"scale(.8) rotate(-10deg)"},{transform:"scale(1.1) rotate(6deg)",offset:.45},{transform:"scale(.97) rotate(-3deg)",offset:.75},{transform:"none"}],{duration:460,fill:"none"});fxBurst(195,420,{n:8,v0:2,v1:4.5,s0:4,s1:8});
    const i=st.wallDraft.idx;const th=[...document.querySelectorAll("#app .tpl svg g")].find(x=>x.getAttribute("transform")===`translate(${44+i*43} 602) rotate(0) scale(0.3)`);if(th)fxAnim(fxOrigin(fxWrap(th)),KF_POP,{duration:380,fill:"none"});}};
function fxNameHop(){if(REDUCED)return;const g_=stkPrev();if(!g_)return;let w=g_.parentNode;if(!w.classList||!w.classList.contains("stkw")){w=fxWrap(g_,"stkw");fxOrigin(w,"195px 420px",true);}
  fxAnim(w,[{transform:"none"},{transform:"scale(1.06,.93)",offset:.35},{transform:"scale(.98,1.03)",offset:.7},{transform:"none"}],{duration:200,fill:"none"});fxBurst(R_(140,250),R_(392,430),{n:2,cols:["#ffd23f","#fff",LVCOL[st.level||1][0]],v0:1,v1:2.4,s0:2.5,s1:4.5,l0:300,l1:480});}
// ---- Start: Sprechblase poppt auf
FXH.start=(sc)=>{if(!sc||REDUCED||!st.bubble)return;const b=document.querySelector("#app g.bubo");if(b)fxAnim(fxOrigin(b,"50% 100%"),[{transform:"scale(0)",opacity:0},{transform:"scale(1.12)",opacity:1,offset:.6},{transform:"scale(.97)",offset:.82},{transform:"none",opacity:1}],{duration:420});};
// ---- Levelwahl: Badge dreht sich beim Antippen
function lvlPick(i){const b=document.querySelectorAll("#app g.lvs")[i];if(!b||REDUCED){go("confirm",{level:i+1});return;}
  fxAnim(fxOrigin(b),[{transform:"none"},{transform:"scale(1.15) rotate(180deg)",offset:.5},{transform:"scale(1.05) rotate(360deg)"}],{duration:380,easing:"ease-in-out"});const p=appXY(b);fxBurst(p.x,p.y,{n:10,v0:2,v1:5,s0:4,s1:8});
  setTimeout(()=>go("confirm",{level:i+1}),330);}
// ---- Teilen: Kamera-Blitz beim Speichern
function fxSave(){if(REDUCED)return;fxFlash("#fff",.95,420);const t=document.querySelector("#app .tpl");if(t)fxAnim(t,[{transform:"scale(1)"},{transform:"scale(.97)",offset:.3},{transform:"scale(1)"}],{duration:320,fill:"none"});
  fxBurst(195,720,{n:10,v0:2,v1:5,s0:4,s1:8,delay:150});}
// ---- Start-Grafik: Figuren atmen/nicken, Namensschilder wippen
const _startArt=new Map();
function fxStartArt(t){if(_startArt.has(t))return _startArt.get(t);let o=t;
  for(const [circ,hair] of [['<circle cx="108" cy="368" r="27"','#3b2412'],['<circle cx="108" cy="362" r="27"',null]]){const ci=o.indexOf(circ);if(ci<0)continue;let st_=ci;
    if(hair){const pi=o.lastIndexOf("<path",ci);if(pi>0&&o.slice(pi,ci).includes(`fill="${hair}"`))st_=pi;}const e=o.indexOf("</g>",ci);if(e<0)continue;
    o=o.slice(0,st_)+'<g class="head">'+o.slice(st_,e)+"</g>"+o.slice(e);}
  o=wrapTag(o,'<g stroke-linecap="round" stroke-linejoin="round">','<g class="fig">');
  o=wrapTag(o,'<g stroke-linecap="round" stroke-linejoin="round" transform="translate(390 0) scale(-1 1)">','<g class="fig fig2">');
  o=wrapTag(o,'<g transform="translate(100 218)">','<g class="bubw">');o=wrapTag(o,'<g transform="translate(300 212)">','<g class="bubw bubw2">');
  if(typeof FIGS!=="undefined")o=swapFigs(o);
  _startArt.set(t,o);return o;}
// Gezeichnete Figuren (Bild-Teilsets) statt der Vektorfiguren: Körper atmet, Kopf nickt, Hände oben drauf
function figImg(p){return `<image href="${p.uri}" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}"/>`;}
function swapFigs(o){const hasL=o.includes('<g class="fig">'),hasF=o.includes('<g class="fig fig2">');
  if(hasL!==hasF)return swapSolo(o,hasL);let pos=-1;
  for(const tag of ['<g class="fig">','<g class="fig fig2">']){const i=o.indexOf(tag);if(i<0)continue;const e=gEnd(o,i);if(e<0)continue;o=o.slice(0,i)+o.slice(e);if(pos<0||i<pos)pos=i;}
  if(pos<0)return o;const F=FIGS;
  for(const c of ['<circle cx="190" cy="468" r="10" fill="#c98d62" stroke="#111" stroke-width="3"/>','<circle cx="200" cy="468" r="10" fill="#f2b88f" stroke="#111" stroke-width="3"/>']){const k=o.indexOf(c);if(k>=0){o=o.slice(0,k)+o.slice(k+c.length);if(k<pos)pos-=c.length;}}
  const g=`<g transform="translate(49.5 345.9) scale(0.41)">`+
    `<g class="fig">${figImg(F.leaderBody)}<g class="head">${figImg(F.leaderHead)}</g></g>`+
    `<g class="fig fig2">${figImg(F.followerBody)}<g class="head">${figImg(F.followerHead)}</g></g>`+
    `<g class="hands">${figImg(F.hands)}</g>`+`</g>`;
  o=o.slice(0,pos)+g+o.slice(pos);
  // Aquarell-Hintergrund (mit Titel) statt Vektor-Hintergrund, gemalte Sprechblasen statt LEADER/FOLLOWER-Schildern
  if(F.bg){const k=o.indexOf('<g transform="translate(195 640) scale(1.22)');if(k>=0)o=`<image href="${F.bg.uri}" x="0" y="0" width="390" height="844" preserveAspectRatio="xMidYMid slice"/>`+o.slice(k);}
  for(const [nd,b,x,y] of [['<g transform="translate(100 218)">',F.bubL,16,203],['<g transform="translate(300 212)">',F.bubF,219,207]]){if(!b)continue;const i=o.indexOf(nd);if(i<0)continue;const e=gEnd(o,i);if(e<0)continue;
    o=o.slice(0,i)+`<image href="${b.uri}" x="${x}" y="${y}" width="160" height="${(160*b.h/b.w).toFixed(1)}"/>`+o.slice(e);}
  return o;}
// Zimmer: nur eine Person (Leader links bzw. Follower rechts), groß angeschnitten wie vorher
function swapSolo(o,isL){const tag=isL?'<g class="fig">':'<g class="fig fig2">';const i=o.indexOf(tag);if(i<0)return o;const e=gEnd(o,i);if(e<0)return o;
  o=o.slice(0,i)+o.slice(e);o=o.replace(/<circle cx="(190|200)" cy="468" r="10" fill="#f2b88f" stroke="#111" stroke-width="3"\/>/g,"");const F=FIGS;const sc=0.7,tx=isL?-11:-83,ty=596;
  const g=`<g transform="translate(${tx} ${ty}) scale(${sc})"><g class="fig${isL?"":" fig2"}">${figImg(isL?F.leaderSolo:F.followerSolo)}<g class="head">${figImg(isL?F.leaderHead:F.followerHead)}</g></g></g>`;
  return o+g;}
// ---- Vorlagen einmalig vorbereiten (Tür offen, Legende, Levelwahl)
(function prepTemplates(){
  let d=MK.doorOpen;
  d=d.replace('<ellipse cx="195" cy="330" rx="200" ry="280"','<ellipse id="dglow" cx="195" cy="330" rx="200" ry="280"');
  d=wrapTag(d,'<g clip-path="url(#dc)">','<g id="drays">');
  const w0='<path d="M62 168 L104 196 V506 L62 540Z" fill="#111" transform="translate(4 4)"/>',kn='<circle cx="96" cy="370" r="6" fill="#e7b94a" stroke="#111" stroke-width="3"/>';
  const wi=d.indexOf(w0),ki=d.indexOf(kn,wi);
  if(wi>0&&ki>0){let planks="";for(let k=-3;k<=3;k++)if(k)planks+=`<path d="M${195+k*38} 110 V540" stroke="#8a5530" stroke-width="2.5" opacity=".6"/>`;
    const leaf=`<g id="dleaf" pointer-events="none" opacity="0"><path d="M62 540 V250 A133 133 0 0 1 328 250 V540 Z" fill="#b9794a" stroke="#111" stroke-width="4.5"/><g clip-path="url(#dc)">${planks}</g><circle cx="300" cy="460" r="13" fill="#e7b94a" stroke="#111" stroke-width="4"/></g>`;
    d=d.slice(0,wi)+'<g id="dwedge">'+d.slice(wi,ki+kn.length)+"</g>"+leaf+d.slice(ki+kn.length);}
  const bi=d.indexOf('<text x="222" y="222"'),ce=d.indexOf('<path d="M150 440 L230 440" stroke="#ffd23f" stroke-width="0"/></g>');
  if(bi>0&&ce>bi){const end=ce+'<path d="M150 440 L230 440" stroke="#ffd23f" stroke-width="0"/></g>'.length;const be=d.indexOf("</text>",bi)+7;
    d=d.slice(0,bi)+'<g id="dboah">'+d.slice(bi,be)+'</g><g id="dtext">'+d.slice(be,end)+"</g>"+d.slice(end);}
  MK.doorOpen=d;
  let l=MK.legend;l=wrapTag(l,'<g transform="translate(195 300) scale(1.45)">','<g id="lgbadge">');l=wrapTag(l,'<g clip-path="url(#lsc)">','<g id="lgrays">');
  for(const x of [115,195,275])l=wrapTag(l,`<g transform="translate(${x} 574) scale(0.42)`,'<g class="lgtool">');MK.legend=l;
  let v=MK.level;['<g transform="translate(108 350) rotate(-6) scale(1.45)"','<g transform="translate(284 405) rotate(0) scale(1.5)"','<g transform="translate(104 520) rotate(-5) scale(1.5)"','<g transform="translate(286 585) rotate(8) scale(1.45)"'].forEach((nd,i)=>{v=wrapTag(v,nd,'<g class="lvs">');v=wrapTag(v,'<g class="lvs">'+nd,`<g class="lvf lvf${i}">`);});
  if(typeof FIGS!=="undefined"&&FIGS.lvBg)v=swapLevelArt(v);
  MK.level=v;})();
// Levelwahl im Aquarell-Look: Hintergrund, Titel, Rollen-Schild, Abzeichen, Button und Zurück-Knopf als gemalte Assets
function lvImg(p,cx,cy,w){const h=w*p.h/p.w;return `<image href="${p.uri}" x="${(cx-w/2).toFixed(1)}" y="${(cy-h/2).toFixed(1)}" width="${w}" height="${h.toFixed(1)}"/>`;}
function cutG(t,nd,rep){const i=t.indexOf(nd);if(i<0)return t;const e=gEnd(t,i);if(e<0)return t;return t.slice(0,i)+rep+t.slice(e);}
function swapLevelArt(v){const F=FIGS,BR="#331a0e";
  // Hintergrund + Titelschild (alles bis einschließlich Titelgruppe)
  const d0=v.indexOf("<defs>"),ti=v.indexOf('<g transform="translate(195 118) rotate(-3)">');
  if(d0>0&&ti>0){const te=gEnd(v,ti);
    const bg=`<image href="${F.lvBg.uri}" x="0" y="0" width="390" height="844" preserveAspectRatio="xMidYMid slice"/>`+
      `<g transform="rotate(-3.3 197 136)"><text x="197" y="140" text-anchor="middle" font-family="Lilita One,system-ui" font-size="38" textLength="288" lengthAdjust="spacing" fill="${BR}">WELCHES LEVEL?</text>`+
      `<text x="197" y="161" text-anchor="middle" font-family="DM Sans,system-ui" font-size="12" font-weight="800" textLength="278" lengthAdjust="spacing" fill="${BR}">SUCH DIR EINS AUS, ES GIBT KEIN FALSCH</text></g>`;
    v=v.slice(0,d0)+bg+v.slice(te);}
  // Rollen-Schild: Platzhalter, wird je nach Rolle in SCREENS.level gefüllt
  v=cutG(v,'<g transform="rotate(-2 195 214)">',"§ROLESIGN§");
  // Abzeichen
  [['<g transform="translate(108 350) rotate(-6) scale(1.45)"',F.lvB1,108,350,132],['<g transform="translate(284 405) rotate(0) scale(1.5)"',F.lvB2,284,402,150],
   ['<g transform="translate(104 520) rotate(-5) scale(1.5)"',F.lvB3,102,518,142],['<g transform="translate(286 585) rotate(8) scale(1.45)"',F.lvB4,290,588,176]].forEach(([nd,p,x,y,w])=>{
    v=cutG(v,nd,`<g style="cursor:pointer">${lvImg(p,x,y,w)}</g>`);});
  // Zurück-Knopf
  v=v.replace(/<g style="cursor:pointer">(<circle[^>]*\/>)+<path d="M44 35 L34 44 L44 53"[^>]*\/><\/g>/,lvImg(F.lvBack,41,46,52));
  // Hinweis-Button unten
  if(F.btnEmpty)v=cutG(v,'<g transform="rotate(-2 195 758)">',lvImg(F.btnEmpty,195,752,330)+
    `<text x="195" y="757" transform="rotate(-2.3 195 752)" text-anchor="middle" font-family="Lilita One,system-ui" font-size="19" letter-spacing=".5" fill="${BR}">TIPPE DEIN LEVEL AN</text>`);
  return v;}
function lvRoleSign(){const L=st.role==="leader",F=FIGS,p=L?F.lvSignL:F.lvSignF,t=`DU TANZT ${ROLE()}`;
  return `<g transform="rotate(-2 195 214)">${lvImg(p,195,214,226)}<text x="195" y="${L?218:220}" transform="rotate(-2.5 195 214)" text-anchor="middle" font-family="Lilita One,system-ui" font-size="17" letter-spacing="1" textLength="${L?150:170}" lengthAdjust="spacing" fill="#331a0e">${t}</text></g>`;}
// Aquarell-Themen-Icons (Level 1-3) mit feinem Schlagschatten
(function(){if(typeof FIGS==="undefined"||!FIGS.ic_fig||typeof A==="undefined")return;
  const BOX={fig:[90,-76],tech:[105,-58],styling:[87,-77],music:[116,-44],social:[100,-71]};
  const SH=`<defs><filter id="icsh" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="1.2" dy="2.4" stdDeviation="1.5" flood-color="#2a1208" flood-opacity=".38"/></filter></defs>`;
  const img=t=>{const p=FIGS["ic_"+t],[w,y]=BOX[t],h=w*p.h/p.w;return `<image href="${p.uri}" x="${-w/2}" y="${y}" width="${w}" height="${h.toFixed(1)}" filter="url(#icsh)"/>`+(t==="fig"?`<text class="lvn" x="-0.5" y="56" text-anchor="middle" font-family="Lilita One,system-ui" font-size="15" fill="#3a1d10">L1</text>`:"");};
  const body=x=>x.slice(x.indexOf(">")+1,x.lastIndexOf("</g>")).replace(/<ellipse[^>]*opacity="[^"]*"[^>]*\/>/g,"");const ORIG={};for(const t in BOX)if(A.icons[t])ORIG[t]=body(A.icons[t]).slice(0,160);
  for(const t in BOX)if(A.icons[t])A.icons[t]=`<g>${SH}${img(t)}</g>`;
  const swapAll=v=>{let i=0;const re=/<g transform="translate\(0 [0-9.]+\) scale\([0-9.]+\)"[^>]*>/g;let out="",last=0,m;
    while((m=re.exec(v))){const e=gEnd(v,m.index);if(e<0)continue;const seg=v.slice(m.index,e),b=body(seg);let hit=null;for(const t in ORIG)if(b.startsWith(ORIG[t])){hit=t;break;}
      if(hit){out+=v.slice(last,m.index)+m[0]+inner(hit,seg)+"</g>";last=e;re.lastIndex=e;}}
    return out+v.slice(last);};
  const inner=(t,old)=>{const lines=t==="social"?(old.match(/<line x1="0" y1="-\d+"[^>]*\/>/g)||[]).join(""):"";return SH+lines+img(t);};
  for(const k of ["L12","F12","L3","F3"]){const R=A.rooms[k];if(!R)continue;
    for(const it of R.items){if(!BOX[it.t])continue;
      const lb=FIGS["lb_"+it.t],lm=it.label.match(/^<g transform="translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\)">/);
      if(lb&&lm){const H=38,W=H*lb.w/lb.h,cx=+lm[1]-3,cy=+lm[2]-3;it.label=`<g transform="translate(${cx} ${cy}) rotate(${lm[3]})"><image href="${lb.uri}" x="${(-W/2).toFixed(1)}" y="${-H/2}" width="${W.toFixed(1)}" height="${H}" filter="url(#icsh)"/></g>`;}
      const p=it.plain,pe=gEnd(p,0);if(pe>0){const op=p.match(/^<g[^>]*>/)[0];it.plain=op+inner(it.t,p.slice(0,pe))+"</g>"+p.slice(pe);}
      const r=it.rim,fi=r.indexOf('<g filter="url(#rim');if(fi>=0){const i2=r.indexOf("<g transform",fi),e2=i2<0?-1:gEnd(r,i2);
        if(e2>0){const op=r.slice(i2).match(/^<g[^>]*>/)[0];it.rim=r.slice(0,i2)+op+inner(it.t,r.slice(i2,e2))+"</g>"+r.slice(e2);}}}}
  if(typeof Q!=="undefined")for(const t in BOX){const q=Q[t];if(!q||!q.svg)continue;let v=q.svg;
    for(const [anchor,self] of [['<g transform="translate(48 136)',0],['<g transform="translate(330 760)',1],['<g transform="translate(118 296) scale(0.84)"',1]]){const oi=v.indexOf(anchor);if(oi<0)continue;
      const ii=self?oi:v.indexOf('<g transform="translate(',oi+1),ie=ii<0?-1:gEnd(v,ii);if(ie<0)continue;const op=v.slice(ii).match(/^<g[^>]*>/)[0];
      v=v.slice(0,ii)+op+inner(t,v.slice(ii,ie))+"</g>"+v.slice(ie);}
    q.svg=v;}
  if(typeof MK!=="undefined")for(const k in MK)if(typeof MK[k]==="string")MK[k]=swapAll(MK[k]);
})();

// Levelnummer auf dem Figuren-Sockel
(function(){if(typeof render!=="function")return;const _r=render;render=function(){const x=_r.apply(this,arguments);try{document.querySelectorAll("#app text.lvn").forEach(t=>{t.textContent="L"+(st.level||1);});}catch(e){}return x;};})();
