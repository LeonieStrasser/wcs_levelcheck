// ===== Screens nach den Mockup-Vorlagen (MK) =====
const ROLE=()=>(st.role||"follower").toUpperCase();
function hit(x,y,w,h,act,label,round,opt){opt=opt||{};const pill=!round&&opt.r==null&&h<=95;const sh=opt.shadow!=null?opt.shadow:(pill&&w>90);const sx=sh?5:0,sy=sh?6:0;
  const bw=w-sx,bh=h-sy,r=round?Math.max(bw,bh)/2:(opt.r!=null?opt.r:(pill?bh/2:22));
  return `<div class="hit" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${round?"border-radius:50%":""}" onclick="pressHit(this,()=>{${act}})" aria-label="${label||""}" role="button">${opt.noRing?"":`<span class="ring" style="width:${bw+12}px;height:${bh+12}px;border-radius:${r+6}px"></span>`}</div>`;}
function pressHit(el,fn){if(el.dataset.busy)return;el.dataset.busy="1";el.classList.add("pressed");setTimeout(()=>{try{fn();}finally{}},170);}
function stkFill(tpl,name,idx,role,lvl){return tpl.replace(/§STK:([\d.]+):([\d.]+):([-\d.]+):([\d.]+)§/g,(m,x,y,r,s)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${stickerSVG(idx,name,role,lvl).replace(/id="cst/g,'id="T'+x+y+'cst').replace(/url\(#cst/g,'url(#T'+x+y+'cst')}</g>`);}
function mySticker(){return st.sticker||{name:st.wallDraft.name||"Dein Name",idx:st.wallDraft.idx,role:ROLE(),lvl:st.level||1};}
function svgPill(txt,x,y,w,h,bg,fs){return `<g><rect x="${x+5}" y="${y+6}" width="${w}" height="${h}" rx="${h/2}" fill="#111"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h/2}" fill="${bg}" stroke="#111" stroke-width="4"/><rect x="${x+22}" y="${y+8}" width="${w-44}" height="8" rx="4" fill="#fff" opacity=".5"/><text x="${x+w/2-14}" y="${(y+h/2+fs*.35).toFixed(0)}" text-anchor="middle" font-family="Lilita One,system-ui" font-size="${fs}" letter-spacing="1" fill="#111">${txt}</text><path d="M${x+w-52} ${y+h/2-11} L${x+w-32} ${y+h/2} L${x+w-52} ${y+h/2+11}" fill="none" stroke="#111" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>`;}
function checkMark(x,y){return `<circle cx="${x}" cy="${y}" r="17" fill="#111" transform="translate(2 3)"/><circle cx="${x}" cy="${y}" r="17" fill="#7be07b" stroke="#111" stroke-width="3.5"/><path d="M${x-7} ${y} L${x-2} ${y+6} L${x+8} ${y-6}" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;}
function padlockSVG(x,y){return `<g transform="translate(${x} ${y})"><path d="M-6 -4 V-9 Q-6 -16 0 -16 Q6 -16 6 -9 V-4" fill="none" stroke="#111" stroke-width="5"/><path d="M-6 -4 V-9 Q-6 -16 0 -16 Q6 -16 6 -9 V-4" fill="none" stroke="#fff" stroke-width="2"/><rect x="-10" y="-5" width="20" height="15" rx="3" fill="#ff7eb6" stroke="#111" stroke-width="3"/></g>`;}
function tpl(h){return `<div class="tpl">${h}</div>`;}
// ---- Levelwahl
SCREENS.level=()=>{const L=st.role==="leader";let t=MK.level.replace("§ROLETXT§",`DU TANZT ${ROLE()}`).replace("§ROLESIGN§",typeof lvRoleSign==="function"?lvRoleSign():"");
  if(L)t=t.replace('fill="#7be07b" stroke="#111" stroke-width="3.5"/><text x="195" y="221"','fill="#ff7eb6" stroke="#111" stroke-width="3.5"/><text x="195" y="221"');
  return tpl(t)+hit(18,22,47,48,"resetAll()","Zurück",1)+[[30,256,157,188],[144,286,240,238],[27,440,157,162],[198,484,191,202]].map((b,i)=>hit(b[0],b[1],b[2],b[3],`lvlPick(${i})`,"Level "+(i+1),0,{noRing:true})).join("");};
// ---- Bestätigung
SCREENS.confirm=()=>tpl(MK["confirm"+st.level].replace("§ROLE§",ROLE()))+hit(40,630,310,88,"go('room')","Start Quiz")+hit(20,50,44,44,"resetAll()","Schließen",1);
// ---- Wein
function waveD(y,x0,x1,amp,per){let d=`M${x0} ${y}`;for(let x=x0;x<x1;x+=per)d+=` Q${x+per/4} ${y-amp} ${x+per/2} ${y} T${x+per} ${y}`;return d;}
SCREENS.wine=()=>{const T=totals();const f=T.m?T.a/T.m:0;const y=Math.round(366-166*f);const anim=!REDUCED;
  const back=waveD(y-4,0,460,6,70),front=waveD(y,0,450,9,50);
  const mv=(dx,dur,dir)=>anim?`<animateTransform attributeName="transform" type="translate" values="0 0;${dir*dx} 0" dur="${dur}s" repeatCount="indefinite"/>`:"";
  const bob=anim?`<animateTransform attributeName="transform" type="translate" values="0 0;0 -2.5;0 0;0 2;0 0" dur="3.2s" repeatCount="indefinite" additive="sum"/>`:"";
  let liquid=`<g id="wliq"><g>${bob}<g transform="translate(-70 0)"><g>${mv(70,3.6,1)}<path d="${back} L460 400 L0 400Z" fill="#c2306f" opacity=".75"/></g></g>`
    +`<g transform="translate(0 0)"><g>${mv(50,2.2,-1)}<path d="${front} L450 400 L0 400Z" fill="url(#wine)"/><path d="${front}" fill="none" stroke="#ffc4de" stroke-width="4" stroke-linecap="round"/></g></g></g></g>`;
  // aufsteigende Bläschen (nur unter der Oberfläche)
  const B=[[150,3,5.5,0],[170,4,7,1.6],[188,2.5,4.8,.8],[205,5,8,3.1],[222,3.5,6.2,2.2],[238,3,5,4.0],[160,2.5,6.6,4.8],[214,4,7.4,.3],[196,3,5.8,5.6]];
  let bub="";if(y<350)for(const [x,r,dur,beg] of B){const y0=360,y1=y+8;
    bub+=anim?`<circle cx="${x}" cy="${y0}" r="${r}" fill="#fff" opacity="0"><animate attributeName="cy" values="${y0};${y1}" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/><animate attributeName="cx" values="${x};${x+4};${x-3};${x+2}" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.6;.6;0" keyTimes="0;.15;.8;1" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/></circle>`
      :`<circle cx="${x}" cy="${(y0+y1)/2}" r="${r}" fill="#fff" opacity=".55"/>`;}
  bub=`<g id="wbub">${bub}</g>`;
  let t=MK.wine.replace("§TOP§",topbar(true)).replace('<path d="M278 §WY§ H300"','<g id="wmark"><path d="M278 §WY§ H300"').replace('>§WP§</text></g>','><tspan id="wpct">§WP§</tspan></text></g></g>');
  t=t.replace(/<path d="§WAVE§ L300 380 L100 380Z" fill="url\(#wine\)"\/><path d="§WAVE§"[^>]*\/>(<circle [^>]*opacity="\.55"\/>)+/,liquid+bub);
  t=t.split("§WY§").join(y).replace("§WP§",Math.round(f*100)+" %").split("§WPTS§").join(`${T.a} / ${T.m}`);
  return tpl(t)+hit(60,690,275,84,st.level===4?"go('tools')":"go('evalTheme',{evalIdx:0})","Weiter");};
// ---- Tür (nach gen17/gen21)
function doorArt(mode){const E=earnedList();const n=E.length;const K=keyStats();
  let S=`<rect width="390" height="844" fill="#14143a"/>`+A.sky+topbar(true);
  if(mode==="full")S+='<ellipse cx="195" cy="360" rx="190" ry="270" fill="#ffd23f" opacity=".35" filter="url(#neon)"/>';
  if(mode==="closed2"&&K.k)S+='<ellipse cx="195" cy="380" rx="170" ry="250" fill="#ffd23f" opacity=".16" filter="url(#neon)"/>';
  const arch=p=>`M${195-p} 600 V250 A${p} ${p} 0 0 1 ${195+p} 250 V600 Z`;
  S+=`<path d="${arch(145)}" fill="#8e8aa8" stroke="#111" stroke-width="5"/><path d="${arch(133)}" fill="#b9794a" stroke="#111" stroke-width="4.5"/>`;
  for(let k=-3;k<=3;k++)if(k)S+=`<path d="M${195+k*38} 130 V600" stroke="#8a5530" stroke-width="2.5" opacity=".6"/>`;
  S+='<path d="M80 600 V250 A115 115 0 0 1 125 160" fill="none" stroke="#fff" stroke-width="5" opacity=".18" stroke-linecap="round"/><rect x="40" y="598" width="310" height="16" rx="5" fill="#6b6788" stroke="#111" stroke-width="4"/>';
  S+=`<text x="195" y="150" text-anchor="middle" font-family="Lilita One,system-ui" font-size="24" fill="#ffe9b8" stroke="#111" stroke-width="5" paint-order="stroke">LEVEL ${st.level}</text>`;
  const pos=n===3?[[125,335],[195,335],[265,335]]:[[125,268],[195,268],[265,268],[160,418],[230,418]];
  E.forEach((e,i)=>{const [x,y]=pos[i];const inHole=mode==="full"||(mode==="closed2"&&e.award);
    S+=g(x,y-40,.22,A.icons[e.t]);
    if(!e.hasKeys){S+=e.award?`<circle cx="${x}" cy="${y}" r="34" fill="#ffe27a" opacity=".45" filter="url(#neon)"/>`+g(x,y,.42,A.awards[e.t].g):`<circle cx="${x}" cy="${y}" r="27" fill="#8a5a38" stroke="#111" stroke-width="3" stroke-dasharray="6 5"/><text x="${x}" y="${y+5}" text-anchor="middle" font-family="Lilita One,system-ui" font-size="15" fill="#fff" opacity=".9">${pct(e.t)} %</text>`;return;}
    S+=`<circle cx="${x}" cy="${y}" r="27" fill="#111" transform="translate(3 4)"/><circle cx="${x}" cy="${y}" r="27" fill="${inHole?"#ffe27a":"#8f8575"}" stroke="#111" stroke-width="4"/><circle cx="${x}" cy="${y-3}" r="6.5" fill="#1a1a2e"/><path d="M${x-3.5} ${y} L${x-6} ${y+13} H${x+6} L${x+3.5} ${y}Z" fill="#1a1a2e"/>`;
    if(inHole)S+=`<g class="dkey" data-x="${x}" data-y="${y}">`+g(x,y+64,.8,A.keysUp[e.t][e.gold?"g":"n"])+`</g>`;else S+=padlockSVG(x+19,y+20);});
  const hx=300,hy=460;S+=`<circle cx="${hx}" cy="${hy}" r="17" fill="#111" transform="translate(3 4)"/><circle cx="${hx}" cy="${hy}" r="17" fill="#e7b94a" stroke="#111" stroke-width="4"/><rect x="${hx-52}" y="${hy-8}" width="62" height="16" rx="8" fill="#e7b94a" stroke="#111" stroke-width="4"/><rect x="${hx-44}" y="${hy-5}" width="34" height="4" rx="2" fill="#fff" opacity=".6"/>`;
  return S;}
function keyBoard(done){const E=earnedList().filter(e=>e.hasKeys);const n=E.length;
  let S='<rect x="24" y="656" width="342" height="170" rx="18" fill="#111" transform="translate(4 5)"/><rect x="24" y="656" width="342" height="170" rx="18" fill="#a56e47" stroke="#111" stroke-width="4"/><rect x="34" y="666" width="322" height="150" rx="11" fill="#c98d62" stroke="#111" stroke-width="3"/><text x="195" y="647" text-anchor="middle" font-family="Lilita One,system-ui" font-size="13" letter-spacing="2" fill="#fff" opacity=".85">SCHLÜSSELBRETT</text>';
  const hk=n===1?[195]:n===2?[140,250]:n===3?[100,195,290]:n===4?[80,155,235,310]:[66,130,195,260,324];
  E.forEach((e,i)=>{const x=hk[i];S+=`<path d="M${x} 676 v8" stroke="#111" stroke-width="3.5"/><circle cx="${x}" cy="676" r="6" fill="#ddd" stroke="#111" stroke-width="3"/>`;
    if(e.award&&!done)S+=g(x,708,.9,A.keys[e.t][e.gold?"g":"n"]);else if(!e.award)S+=`<circle cx="${x}" cy="706" r="19" fill="#7c4f32" stroke="#111" stroke-width="3" stroke-dasharray="4 4"/>`+`<g opacity=".5">${g(x,750,.2,A.icons[e.t])}</g>`;});
  if(done)S+='<text x="195" y="752" text-anchor="middle" font-family="Lilita One,system-ui" font-size="22" fill="#5a3320">Alle Schlüssel im Schloss!</text>';
  return S;}
SCREENS.door=()=>{const K=keyStats();
  if(K.all){let S=doorArt("full")+`<path d="M262 526 L296 492 L306 530Z" fill="#111" transform="translate(3 4)"/><path d="M262 526 L296 492 L306 530Z" fill="#7be07b" stroke="#111" stroke-width="4" stroke-linejoin="round"/>`+svgPill("TÜR ÖFFNEN",58,524,236,62,"#7be07b",23);
    for(const [x,y,s] of [[40,200,10],[352,180,12],[30,420,8],[360,560,9]])S+=`<path d="M${x} ${y-s} L${x+s*.22} ${y-s*.22} L${x+s} ${y} L${x+s*.22} ${y+s*.22} L${x} ${y+s} L${x-s*.22} ${y+s*.22} L${x-s} ${y} L${x-s*.22} ${y-s*.22}Z" fill="#ffe27a"/>`;
    return svg(S+keyBoard(true))+`<canvas id="fx" width="780" height="1688"></canvas>`+hit(58,524,241,68,"doorTurn()","Tür öffnen");}
  let S=doorArt("board")+`<g transform="rotate(-2 140 560)"><rect x="46" y="534" width="184" height="46" rx="15" fill="#111" transform="translate(5 6)"/><rect x="46" y="534" width="184" height="46" rx="15" fill="#fff" stroke="#111" stroke-width="4"/><text x="138" y="565" text-anchor="middle" font-family="Lilita One,system-ui" font-size="20" fill="#111">${K.k} von ${K.n} Schlüsseln</text></g>`;
  S+='<g><rect x="246" y="540" width="92" height="42" rx="21" fill="#111" transform="translate(4 5)"/><rect x="246" y="540" width="92" height="42" rx="21" fill="#7be07b" stroke="#111" stroke-width="4"/><text x="278" y="567" text-anchor="middle" font-family="Lilita One,system-ui" font-size="15" fill="#111">WEITER</text><path d="M313 554 L323 561 L313 568" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>';
  return svg(S+keyBoard(false))+hit(246,540,96,47,"go('doorClosed')","Weiter");};
SCREENS.doorClosed=()=>{const K=keyStats();
  let S=doorArt("closed2")+`<g transform="rotate(-2 195 560)"><rect x="60" y="522" width="270" height="52" rx="16" fill="#111" transform="translate(5 6)"/><rect x="60" y="522" width="270" height="52" rx="16" fill="#fff" stroke="#111" stroke-width="4"/><text x="195" y="556" text-anchor="middle" font-family="Lilita One,system-ui" font-size="26" fill="#111">${K.k} von ${K.n} Schlüsseln</text></g>`;
  S+=svgPill("ERFOLG TEILEN",45,634,300,60,"#ff7eb6",22)+`<text x="195" y="714" text-anchor="middle" font-family="DM Sans,system-ui" font-size="12.5" font-weight="700" fill="#fff" opacity=".85">${K.k?"Bild: so viel kann ich schon":"Noch kein Schlüssel, aber dein Sticker geht immer"}</text>`;
  S+=svgPill("HAUPTMENÜ",24,730,166,54,"#ffd23f",15)+svgPill("WALL OF WESTIE",200,730,166,54,"#7be07b",12);
  return svg(S)+(K.k?`<canvas id="fx" width="780" height="1688"></canvas>`:"")+hit(45,634,305,66,"openShare()","Erfolg teilen")+hit(24,730,171,60,"resetAll()","Hauptmenü")+hit(200,730,171,60,"openWall()","Wall of Westie");};
SCREENS.doorOpen=()=>tpl(MK.doorOpen.replace("§TOP§",topbar(true)).replace("§LV§",st.level))+hit(45,574,305,66,"openShare()","Erfolg teilen")+hit(45,668,305,60,"openWall()","Wall of Westie")+hit(85,740,225,54,"resetAll()","Hauptmenü");
// ---- Lehrplan-Legende
SCREENS.legend=()=>tpl(MK.legend)+hit(45,634,305,66,"openShare()","Erfolg teilen")+hit(24,724,171,60,"resetAll()","Hauptmenü")+hit(200,724,171,60,"openWall()","Wall of Westie");
// ---- Wall
SCREENS.wallInput=()=>{const d=st.wallDraft;const t=stkFill(MK.wallInput,d.name||"Dein Name",d.idx,ROLE(),st.level||1).replace("§CNT§",`${d.name.length} / 12`).replace("§IDX§",d.idx+1).replace("§RING§",`<circle cx="${44+d.idx*43}" cy="602" r="27" fill="none" stroke="#ffd23f" stroke-width="3.5" stroke-dasharray="4 4"/>`);
  let h=tpl(t)+hit(16,38,47,48,"go(st.wallFrom||'start')","Zurück",1);
  h+=`<input class="name2" maxlength="12" value="${esc(d.name)}" placeholder="Dein Name" aria-label="Dein Name" oninput="st.wallDraft.name=this.value;updDraft()">`;
  h+=hit(20,394,52,52,"st.wallDraft.idx=(st.wallDraft.idx+7)%8;render()","Vorheriger Sticker",1)+hit(318,394,52,52,"st.wallDraft.idx=(st.wallDraft.idx+1)%8;render()","Nächster Sticker",1);
  for(let i=0;i<8;i++)h+=hit(44+i*43-20,582,40,40,`st.wallDraft.idx=${i};render()`,"Sticker "+(i+1),1);
  h+=hit(45,682,305,70,"if(st.wallDraft.name.trim())go('wallPreview');else toast('Bitte gib einen Namen ein')","Sticker erstellen");
  return h;};
function updDraft(){fxNameHop();const d=st.wallDraft;const c=document.querySelector("#app .tpl svg text[text-anchor='end']");document.querySelectorAll("#app .tpl svg text").forEach(t=>{if(/^\d+ \/ 12$/.test(t.textContent))t.textContent=d.name.length+" / 12";});
  const g_=[...document.querySelectorAll("#app .tpl svg g")].find(x=>x.getAttribute("transform")==="translate(195 420) rotate(0) scale(2.0)");if(g_)g_.innerHTML=stickerSVG(d.idx,d.name||"Dein Name",ROLE(),st.level||1).replace(/id="cst/g,'id="T195420cst').replace(/url\(#cst/g,'url(#T195420cst');}
SCREENS.wallPreview=()=>{const d=st.wallDraft;return tpl(stkFill(MK.wallPreview,d.name,d.idx,ROLE(),st.level||1))+hit(16,38,47,48,"go('wallInput')","Zurück",1)+hit(45,580,305,72,"stick()","Auf die Wand kleben")+hit(90,672,214,59,"go('wallInput')","Noch ändern");};
SCREENS.wall=()=>{const s=st.sticker;setTimeout(()=>{const sc=document.querySelector(".scroll");if(sc)sc.scrollTop=sc.scrollHeight;},60);
  let t=stkFill(MK.wall,s.name,s.idx,s.role,s.lvl);
  let h=`<div class="scroll"><div class="tpl tall">${t}</div>${st.stickerShareFlag?"":hit(24,1897,166,57,"resetAll()","Hauptmenü")+hit(204,1897,166,57,"openShare()","Teilen")}${hit(16,38,47,48,"go(st.wallFrom||'start')","Zurück",1)}</div>`;
  if(st.stickerShareFlag)h+=`<div class="toast">Gleich geht's zum Teilen …</div>`;return h;};
SCREENS.wallView=()=>`<div class="scroll"><div class="tpl tall">${MK.wallView}</div>${hit(45,1897,305,62,"resetAll()","Zurück zum Start")}${hit(16,22,47,48,"resetAll()","Zurück",1)}</div>`;
// ---- Teilen-Menü
function lockCard(y,h){return `<div class="lockcard" style="top:${y}px;height:${h}px"><span>Noch nicht erreicht</span></div>`;}
function menuHome(){return `<button class="mini" style="left:125px;top:768px;width:140px;background:#ffd23f" onclick="resetAll()">HAUPTMENÜ</button>`;}
SCREENS.shareMenu=()=>{const _r=shareMenuInner();return _r+menuHome();};
function shareMenuInner(){const it=shareItems(),any=it.some(x=>x.ok),L4=st.level===4,legend=L4&&it.every(x=>x.p>=100);const S=mySticker();
  let h=backBtnNone();
  if(!L4){h=tpl(stkFill(MK.menu,S.name,S.idx,S.role,S.lvl))+hit(16,38,47,48,"go(st.shareFrom||'start')","Zurück",1);
    h+=hit(33,104,330,190,"shareChoose('sticker')","Mein Sticker",0,{r:26,shadow:false});
    if(any)h+=hit(33,308,330,190,"shareChoose('all')","Alle Schlüssel",0,{r:26,shadow:false})+hit(33,512,330,190,"shareChoose('one')","Einen Schlüssel",0,{r:26,shadow:false});else h+=lockCard(308,190)+lockCard(512,190);
    return h;}
  const t=(legend?MK.menuL4leg:MK.menuL4).replace("§NAME§",esc(S.name)).replace("§ROLELV§",`${S.role} · L${S.lvl}`);
  h=tpl(t)+hit(16,38,47,48,"go(st.shareFrom||'start')","Zurück",1);
  if(legend)h+=hit(33,110,330,140,"shareChoose('sticker')","Mein Sticker",0,{r:24,shadow:false})+hit(33,262,330,140,"shareChoose('legend')","Lehrplan-Legende",0,{r:24,shadow:false})+hit(33,414,330,140,"shareChoose('all')","Ganze Werkzeugkiste",0,{r:24,shadow:false})+hit(33,566,330,140,"shareChoose('one')","Ein Werkzeug",0,{r:24,shadow:false});
  else{h+=hit(33,112,330,170,"shareChoose('sticker')","Mein Sticker",0,{r:24,shadow:false});if(any)h+=hit(33,300,330,170,"shareChoose('all')","Ganze Werkzeugkiste",0,{r:24,shadow:false})+hit(33,488,330,170,"shareChoose('one')","Ein Werkzeug",0,{r:24,shadow:false});else h+=lockCard(300,170)+lockCard(488,170);}
  return h;}
function backBtnNone(){return "";}
// ---- Auswahl (Schlüssel / Werkzeug)
SCREENS.shareSelect=()=>{const it=shareItems(),L4=st.level===4;if(st.share.sel==null||!it[st.share.sel]||!it[st.share.sel].ok)st.share.sel=it.findIndex(x=>x.ok);
  let S=(L4?MK.selTopL4:MK.selTop)+A.defs;let hits="";
  it.forEach((x,i)=>{const th=THEMES[x.t];const sel=i===st.share.sel;
    if(L4){const y=112+i*124,got=x.ok,p=x.p;S+=`<rect x="24" y="${y+6}" width="346" height="104" rx="22" fill="#111"/><rect x="20" y="${y}" width="346" height="104" rx="22" fill="${got?(sel?"#ffe27a":"#fff4d6"):"#4a4a64"}" stroke="#111" stroke-width="${got?4.5:4}"/>`;
      S+=`<circle cx="72" cy="${y+52}" r="40" fill="${got?"#fff":"#5a5a76"}" stroke="#111" stroke-width="3" opacity="${got?1:.6}"/>`+(got?g(72,y+52,.55,A.tools[x.t]):`<g opacity=".4" filter="url(#sil)">${g(72,y+52,.55,A.tools[x.t])}</g>`);
      S+=`<text x="130" y="${y+40}" font-family="Lilita One,system-ui" font-size="${th.award.length>13?23:25}" fill="${got?"#111":"#fff"}" opacity="${got?1:.55}">${got?th.award:"???"}</text><text x="130" y="${y+60}" font-family="DM Sans,system-ui" font-size="12" font-weight="800" fill="${got?"#555":"#fff"}" opacity="${got?1:.55}">${esc(th.name)}</text>`;
      S+=`<rect x="130" y="${y+72}" width="150" height="14" rx="7" fill="#fff" stroke="#111" stroke-width="2.5"/><clipPath id="rb${i}"><rect x="130" y="${y+72}" width="150" height="14" rx="7"/></clipPath><g clip-path="url(#rb${i})"><rect x="130" y="${y+72}" width="${(150*p/100).toFixed(0)}" height="14" fill="${got?th.col:"#9aa3bd"}"/></g><rect x="130" y="${y+72}" width="150" height="14" rx="7" fill="none" stroke="#111" stroke-width="2.5"/><path d="M160 ${y+68} V${y+90}" stroke="#e8365d" stroke-width="2.5"/><text x="350" y="${y+86}" text-anchor="end" font-family="Lilita One,system-ui" font-size="26" fill="${got?"#111":"#fff"}" opacity="${got?1:.6}">${p} %</text>`;
      if(!got)S+=padlockSVG(72,y+58);if(got&&sel)S+=checkMark(352,y+10);if(got)hits+=hit(20,y,346,104,`st.share.sel=${i};render()`,th.award,0,{r:22,shadow:false});}
    else{const y=112+i*(it.length>3?112:150),on=x.ok;S+=`<rect x="24" y="${y+6}" width="346" height="98" rx="22" fill="#111"/>`;
      if(on){S+=`<rect x="20" y="${y}" width="346" height="98" rx="22" fill="${sel?"#ffe27a":"#fff4d6"}" stroke="#111" stroke-width="4.5"/>`+g(70,y+46,.62,A.awards[x.t][x.gold?"g":"n"])+`<text x="130" y="${y+44}" font-family="Lilita One,system-ui" font-size="25" fill="#111">${th.award}</text><text x="130" y="${y+68}" font-family="DM Sans,system-ui" font-size="13" font-weight="800" fill="#555">${esc(th.name)}</text>`;
        const e=earnedList()[i];if(e.hasKeys)S+=g(322,y+20,.62,A.keys[x.t][x.gold?"g":"n"]);if(sel)S+=checkMark(352,y+10);hits+=hit(20,y,346,98,`st.share.sel=${i};render()`,th.award,0,{r:22,shadow:false});}
      else S+=`<rect x="20" y="${y}" width="346" height="98" rx="22" fill="#4a4a64" stroke="#111" stroke-width="4"/><circle cx="70" cy="${y+49}" r="29" fill="#ffffff" fill-opacity=".07" stroke="#fff" stroke-opacity=".45" stroke-width="2.5" stroke-dasharray="5 5"/>`+padlockSVG(70,y+58)+`<text x="130" y="${y+44}" font-family="Lilita One,system-ui" font-size="25" fill="#fff" opacity=".55">${th.award}</text><text x="130" y="${y+68}" font-family="DM Sans,system-ui" font-size="13" font-weight="800" fill="#fff" opacity=".55">noch nicht erreicht</text>`;}});
  S+=svgPill("WEITER",45,700,300,60,"#7be07b",26)+"</svg>";
  return tpl(S)+hits+hit(16,38,47,48,"go('shareMenu')","Zurück",1)+hit(45,700,305,66,"go('shareStyle')","Weiter");};
// ---- Stil-Auswahl
function thumbSVG(inner,x,y,s,sel,label,i){const w=400*s,h=500*s;let o="";inner=inner.replace(/id="cf([^"]+)"/g,`id="cf$1_t${i}"`).replace(/url\(#cf([^)]+)\)/g,`url(#cf$1_t${i})`);
  if(sel)o+=`<rect x="${x-8}" y="${y-8}" width="${w+16}" height="${h+16}" rx="24" fill="#ffd23f" opacity=".5" filter="url(#neon)"/>`;
  o+=`<rect x="${x+4}" y="${y+5}" width="${w}" height="${h}" rx="16" fill="#111"/><clipPath id="tc${i}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16"/></clipPath><g clip-path="url(#tc${i})"><g transform="translate(${x} ${y}) scale(${s})">${inner}</g></g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="none" stroke="${sel?"#ffd23f":"#111"}" stroke-width="${sel?5:4}"/>`;
  if(sel)o+=checkMark(x+w-6,y+6);
  return o+`<text x="${x+w/2}" y="${y+h+30}" text-anchor="middle" font-family="Lilita One,system-ui" font-size="17" letter-spacing="2" fill="${sel?"#ffd23f":"#fff"}">${label}</text>`;}
SCREENS.shareStyle=()=>{const nm=styleNames();const k=st.share.kind;const it=shareItems();const K=keyStats();
  const sub=k==="legend"?"LEHRPLAN-LEGENDE":k==="all"?(st.level===4?"GANZE WERKZEUGKISTE":`ALLE SCHLÜSSEL · ${K.k} VON ${K.n}`):THEMES[it[st.share.sel].t].award.toUpperCase();
  let S=MK.styleTop.replace("ALLE SCHLÜSSEL · 3 VON 5",esc(sub))+A.defs;
  [0,1].forEach(i=>{const inner=shareSVG(i).replace(/^<svg[^>]*>/,"").replace(/<\/svg>$/,"");S+=thumbSVG(inner,8+i*190,150,.46,st.share.style===i,nm[i],i);});
  S+='<text x="195" y="448" text-anchor="middle" font-family="DM Sans,system-ui" font-size="13" font-weight="700" fill="#fff" opacity=".75">Tippe ein Bild an, um es auszuwählen.</text>'+svgPill("SPEICHERN",45,690,300,64,"#ff7eb6",26)+'<text x="195" y="786" text-anchor="middle" font-family="DM Sans,system-ui" font-size="12" font-weight="700" fill="#fff" opacity=".7">Das Bild landet in deiner Galerie, bereit zum Teilen.</text></svg>';
  return tpl(S)+hit(16,38,47,48,k==="one"?"go('shareSelect')":"go('shareMenu')","Zurück",1)+hit(8,150,184,230,"st.share.style=0;render()","Stil 1",0,{r:16,shadow:false})+hit(198,150,184,230,"st.share.style=1;render()","Stil 2",0,{r:16,shadow:false})+hit(45,690,305,70,"fxSave();saveImg(shareSVG(st.share.style))","Speichern");};
SCREENS.stickerShare=()=>{const s=st.sticker;return tpl(stkFill(MK.stickerShare,s.name,s.idx,s.role,s.lvl))+hit(16,38,47,48,"go('shareMenu')","Zurück",1)+hit(45,560,305,70,"fxSave();saveImg(stickerShareSVG())","Speichern");};

// ===== Belohnungs-VFX an der Tür: Funkenstoß je Schlüssel + Konfetti
const DFX={raf:0};
function doorFxKeys(){const E=earnedList();const n=E.length;const pos=n===3?[[125,335],[195,335],[265,335]]:[[125,268],[195,268],[265,268],[160,418],[230,418]];
  return E.map((e,i)=>({e,p:pos[i]})).filter(o=>o.e.hasKeys&&o.e.award).map(o=>({x:o.p[0],y:o.p[1]+64,gold:o.e.gold}));}
function startDoorFx(big){const cv=document.getElementById("fx");if(!cv)return;cancelAnimationFrame(DFX.raf);const c=cv.getContext("2d");c.setTransform(2,0,0,2,0,0);
  const keys=doorFxKeys();const t0=performance.now();const R=(a,b)=>a+Math.random()*(b-a);
  const NP=big?24:14,RAD=big?92:62,LIFE=big?1500:1100;
  const bursts=keys.map((k,i)=>({...k,t:i*(big?300:260)+150,parts:Array.from({length:NP},()=>{const a=R(0,Math.PI*2),v=R(2.2,big?6.2:4.6);return{a,v,s:R(4,big?11:8),rot:R(0,6)};})}));
  const tBig=keys.length*300+350;  // großes Finale nach dem letzten Schlüssel
  const COLS=["#ff7eb6","#5ec2ff","#ffd23f","#7be07b","#b88cff","#ffb347","#ffffff"];
  const mk=(n,d0,d1,vy0,vy1)=>Array.from({length:n},()=>({x:R(10,380),y:R(860,960),vx:R(-1.8,1.8),vy:R(vy0,vy1),g:R(.28,.34),w:R(6,12),h:R(4,8),r:R(0,6),vr:R(-.22,.22),c:COLS[Math.floor(Math.random()*COLS.length)],d:R(d0,d1)}));
  const conf=REDUCED?[]:(big?mk(160,0,500,-26,-19).concat(mk(140,tBig,tBig+400,-28,-21)):mk(45,0,400,-22,-16));
  const coins=(!REDUCED&&big)?Array.from({length:40},()=>({x:R(20,370),y:R(-200,-20),vy:R(2,4.5),s:R(5,10),rot:R(0,6),d:tBig+R(0,900)})):[];
  let last=t0;
  function star(x,y,s,rot,col,a){c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha=a;c.beginPath();for(let k=0;k<8;k++){const rr=k%2?s*.32:s;const an=k*Math.PI/4;c.lineTo(Math.cos(an)*rr,Math.sin(an)*rr);}c.closePath();c.fillStyle=col;c.fill();c.lineWidth=1.6;c.strokeStyle="#111";c.stroke();c.restore();}
  function frame(now){if(!document.getElementById("fx"))return;const t=now-t0,dt=Math.min(40,now-last)/16.7;last=now;c.clearRect(0,0,390,844);let alive=false;
    // Finale: Lichtstrahlen aus der Tür + Blitz
    if(big){const u=(t-tBig)/2600;if(u<0)alive=true;else if(u<1){alive=true;const cx=195,cy=330;const a=u<.15?u/.15:1-(u-.15)/.85;
      c.save();c.translate(cx,cy);c.rotate(u*1.2);for(let k=0;k<16;k++){c.rotate(Math.PI/8);c.globalAlpha=.22*a;c.fillStyle=k%2?"#fff2a8":"#ffd23f";c.beginPath();c.moveTo(0,0);c.lineTo(-38,-560);c.lineTo(38,-560);c.closePath();c.fill();}c.restore();
      c.globalAlpha=Math.max(0,.75*(1-u*4));c.fillStyle="#fff8d6";c.fillRect(0,0,390,844);
      c.globalAlpha=Math.max(0,1-u*1.4);c.lineWidth=10*(1-u)+2;c.strokeStyle="#ffd23f";c.beginPath();c.arc(cx,cy,30+u*420,0,7);c.stroke();
      c.globalAlpha=Math.max(0,.8-u);c.font="44px 'Lilita One',system-ui";c.textAlign="center";c.lineWidth=8;c.strokeStyle="#111";const sc=1+Math.sin(Math.min(1,u*3)*Math.PI)*.15;c.save();c.translate(195,205);c.scale(sc,sc);c.strokeText("GESCHAFFT!",0,0);c.fillStyle="#ffd23f";c.fillText("GESCHAFFT!",0,0);c.restore();}}
    for(const b of bursts){const u=(t-b.t)/LIFE;if(u<0){alive=true;continue;}if(u>1)continue;alive=true;const ease=1-Math.pow(1-u,3);
      c.globalAlpha=Math.max(0,.7*(1-u*1.6));const gr=c.createRadialGradient(b.x,b.y,0,b.x,b.y,RAD+8);gr.addColorStop(0,"#fff7c2");gr.addColorStop(1,"rgba(255,210,63,0)");c.fillStyle=gr;c.beginPath();c.arc(b.x,b.y,RAD+8,0,7);c.fill();
      c.globalAlpha=Math.max(0,1-u);c.lineWidth=(big?7:5)*(1-u)+1;c.strokeStyle=b.gold?"#ffd23f":"#ffe9b8";c.beginPath();c.arc(b.x,b.y,10+ease*RAD,0,7);c.stroke();
      if(big){c.beginPath();c.arc(b.x,b.y,6+ease*RAD*.6,0,7);c.lineWidth=3*(1-u)+.5;c.strokeStyle="#fff";c.stroke();}
      for(let k=0;k<(big?14:10);k++){const an=k*Math.PI/(big?7:5)+u;const r1=14+ease*(big?44:30),r2=r1+(big?28:18)*(1-u);c.globalAlpha=Math.max(0,1-u*1.3);c.lineWidth=3;c.strokeStyle="#fff2a8";c.beginPath();c.moveTo(b.x+Math.cos(an)*r1,b.y+Math.sin(an)*r1);c.lineTo(b.x+Math.cos(an)*r2,b.y+Math.sin(an)*r2);c.stroke();}
      for(const p of b.parts){const d=p.v*36*ease;star(b.x+Math.cos(p.a)*d,b.y+Math.sin(p.a)*d+u*u*18,p.s*(u<.2?u/.2:1),p.rot+u*3,u<.5?"#fff":"#ffd23f",Math.max(0,1-u));}}
    c.globalAlpha=1;
    for(const q of conf){if(t<q.d){alive=true;continue;}q.vy+=q.g*dt;q.vx*=.995;q.x+=q.vx*dt;q.y+=q.vy*dt;q.r+=q.vr*dt;if(q.y<900||q.vy<0){alive=true;
        c.save();c.translate(q.x,q.y);c.rotate(q.r);c.scale(1,Math.abs(Math.cos(q.r*1.7))*.8+.2);c.fillStyle=q.c;c.strokeStyle="#111";c.lineWidth=1.2;c.fillRect(-q.w/2,-q.h/2,q.w,q.h);c.strokeRect(-q.w/2,-q.h/2,q.w,q.h);c.restore();}}
    for(const k of coins){if(t<k.d){alive=true;continue;}k.y+=k.vy*dt;k.rot+=.05*dt;if(k.y<880){alive=true;star(k.x,k.y,k.s,k.rot,"#ffd23f",1);}}
    if(alive)DFX.raf=requestAnimationFrame(frame);else c.clearRect(0,0,390,844);}
  DFX.raf=requestAnimationFrame(frame);}
// ---------- Level-Start: drehende Strahlen, rieselnde Partikel, Puls ----------
const LVF={raf:0};
const LV_CSS=`<style>.lvpulse{transform-box:view-box;transform-origin:195px 330px;animation:lvp 2.8s ease-in-out infinite}
@keyframes lvp{0%,100%{transform:scale(1)}50%{transform:scale(1.03)}}
.lvbtn{animation:lvb 1.15s ease-in-out infinite;transform-origin:50% 50%}
@keyframes lvb{0%,100%{transform:scale(1)}45%{transform:scale(1.09)}60%{transform:scale(1.06)}}
@media (prefers-reduced-motion:reduce){.lvpulse,.lvbtn{animation:none}}</style>`;
function lvAnimate(t){
  const rays=(t.match(/<polygon points="195,330 [^>]*\/>/g)||[]).join("");
  let first=true;t=t.replace(/<polygon points="195,330 [^>]*\/>/g,()=>{if(first){first=false;return "§RAYS§";}return "";});
  const rot=REDUCED?"":`<animateTransform attributeName="transform" type="rotate" from="0 195 330" to="360 195 330" dur="60s" repeatCount="indefinite"/>`;
  const cb=typeof FIGS!=="undefined"&&FIGS["cfBg"+st.level];t=t.replace("§RAYS§",`<g id="lvrays">${cb?`<image href="${cb.uri}" x="-375" y="-240" width="1140" height="1140"/>`:rays}</g>`);
  const parts=(t.match(/<(?:polygon|rect|circle)[^>]*stroke-width="2\.5"[^>]*\/>/g)||[]).join("");
  first=true;t=t.replace(/<(?:polygon|rect|circle)[^>]*stroke-width="2\.5"[^>]*\/>/g,()=>{if(first){first=false;return "§PARTS§";}return "";});
  t=t.replace("§PARTS§",`<g id="lvfall">${parts}</g>`);
  const cbB=typeof FIGS!=="undefined"&&FIGS["cfB"+st.level];if(cbB){const bi=t.indexOf('<g transform="translate(195 330)');const be=bi<0?-1:gEnd(t,bi);
    if(be>0){const W={1:214,2:228,3:216,4:268}[st.level],H=W*cbB.h/cbB.w;t=t.slice(0,bi)+`<g transform="translate(195 330)"><image href="${cbB.uri}" x="${-W/2}" y="${(-H/2).toFixed(1)}" width="${W}" height="${H.toFixed(1)}"/></g>`+t.slice(be);}}
  t=t.replace(/<g transform="translate\(195 330\)/,`<g class="lvpulse"><g transform="translate(195 330)`).replace("</g></svg><div","</g></g></svg><div");
  t=t.replace(`<div style="position:absolute;left:40px;top:630px`,`<div class="lvbtn" style="position:absolute;left:40px;top:630px`);
  if(typeof FIGS!=="undefined"&&FIGS.cfStart){const F=FIGS,im=(p,w,st_="")=>`<img src="${p.uri}" alt="" style="display:block;width:${w}px;height:auto;${st_}">`;
    const R=st.role==="leader"?F.cfRoleL:F.cfRoleF;
    t=t.replace(/<div style="position:absolute;left:70px;top:510px[^>]*>[^<]*<\/div>/,`<div style="position:absolute;left:0;right:0;top:${546-130*R.h/R.w}px;display:flex;justify-content:center;pointer-events:none">${im(R,260)}</div>`);
    t=t.replace(/(<div class="lvbtn" style=")[^"]*(">)[\s\S]*?START QUIZ<\/div>/,`$1position:absolute;left:35px;top:${674-160*F.cfStart.h/F.cfStart.w}px;width:320px;cursor:pointer$2${im(F.cfStart,320)}</div>`);
    t=t.replace(/<div style="position:absolute;left:20px;top:50px;width:44px;height:44px[^>]*><svg[\s\S]*?<\/svg><\/div>/,`<div style="position:absolute;left:16px;top:47px;pointer-events:none">${im(F.cfX,52)}</div>`);}
  t=t.replace('font-weight:700;color:#111;opacity:.8">Nichts wird','font-weight:700;color:#331a0e;opacity:.85">Nichts wird');
  return LV_CSS+t;}
function startLvFx(){cancelAnimationFrame(LVF.raf);LVF.raf=0;const g_=document.getElementById("lvfall");if(!g_||REDUCED)return;
  const P=[...g_.children].map(el=>{let x,y,r=0;
    if(el.tagName==="circle"){x=+el.getAttribute("cx");y=+el.getAttribute("cy");el.setAttribute("cx",0);el.setAttribute("cy",0);}
    else{const m=(el.getAttribute("transform")||"").match(/translate\(([-\d.]+) ([-\d.]+)\)(?: rotate\(([-\d.]+)\))?/);x=+m[1];y=+m[2];r=+(m[3]||0);}
    return {el,x,y,r,vy:rnd(14,30),amp:rnd(5,14),fr:rnd(.4,.9),ph:rnd(0,6.28),spin:rnd(-45,45)};});
  const t0=performance.now();
  const rg=document.getElementById("lvrays");
  const frame=now=>{if(!document.body.contains(g_))return;const s=(now-t0)/1000;if(rg)rg.setAttribute("transform",`rotate(${((s*8)%360).toFixed(2)} 195 330)`);
    for(const p of P){const H=884;let y=(p.y+p.vy*s+20)%H;y-=20;const x=p.x+Math.sin(s*p.fr+p.ph)*p.amp;
      p.el.setAttribute("transform",`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(p.r+p.spin*s).toFixed(1)})`);}
    LVF.raf=requestAnimationFrame(frame);};
  LVF.raf=requestAnimationFrame(frame);}
SCREENS.confirm=()=>tpl(lvAnimate(MK["confirm"+st.level].replace("§ROLE§",ROLE())))+hit(40,630,310,88,"go('room')","Start Quiz")+hit(20,50,44,44,"resetAll()","Schließen",1);
