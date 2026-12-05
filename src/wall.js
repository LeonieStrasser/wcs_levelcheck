// ---------- Wall of Westie: echte, geteilte Wand (Netlify Function /api/wall) ----------
const WALLAPI=location.protocol==="file:"?null:"/api/wall";
const WOWN_KEY="wcs-wall-own";
const WD={list:null,state:"idle",t:0};
// Grober Wortfilter, identisch mit dem Server (dort wird verbindlich geprüft)
const WBAD=["arsch","fick","fotze","hure","nutte","wichs","schlampe","spast","spasti","missgeburt","hurensohn","schwuchtel","kanake","neger","nigger","nigga","nazi","hitler","siegheil","fuck","shit","bitch","cunt","pussy","whore","slut","fag","retard","penis","vagina","porn","sex","titten","muschi","schwanz","kacke","scheiss","scheis","idiot","wixer","wixxer","pimmel"];
function wSimplify(s){return s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g,"").replace(/0/g,"o").replace(/1/g,"i").replace(/3/g,"e").replace(/4/g,"a").replace(/5/g,"s").replace(/7/g,"t").replace(/\$/g,"s").replace(/@/g,"a").replace(/ß/g,"ss").replace(/[^a-z]/g,"");}
function wNameError(n){n=String(n||"").trim().replace(/\s+/g," ");
  if(!n)return "Bitte gib einen Namen ein";
  if(!/^[\p{L}\p{N}][\p{L}\p{N} .'_-]{0,11}$/u.test(n))return "Nur Buchstaben, Zahlen, Leerzeichen und . ' _ -";
  if(/https?|www\.|\.(de|com|net|org)\b/i.test(n))return "Bitte keine Links im Namen";
  const s=wSimplify(n);if(WBAD.some(w=>s.includes(w)))return "Bitte wähle einen anderen Namen";
  return null;}
function wTakenIdx(name){const n=String(name||"").toLowerCase().replace(/\s+/g," ").trim();const own=st.sticker&&st.sticker.id;const t=new Set();
  if(n)for(const w of WD.list||[])if(w.id!==own&&String(w.name).toLowerCase().replace(/\s+/g," ").trim()===n)t.add(w.idx);return t;}
const WTAKEN_MSG="Diesen Namen gibt es schon mit diesem Design. Bitte wähle ein anderes.";
function wallCheckName(){const e=wNameError(st.wallDraft.name);if(e){toast(e);return;}if(wTakenIdx(st.wallDraft.name).has(st.wallDraft.idx)){toast("Name + Design gibt es schon");return;}go("wallPreview");}
function wallMarkTaken(){if(st.screen!=="wallInput")return;const app=$app();app.querySelectorAll(".wtaken,.wallwarn").forEach(e=>e.remove());
  const t=wTakenIdx(st.wallDraft.name);
  t.forEach(i=>{const d=document.createElement("div");d.className="wtaken";d.style.left=(44+i*43-20)+"px";d.style.top="582px";app.appendChild(d);});
  if(t.has(st.wallDraft.idx)){const big=document.createElement("div");big.className="wtaken big";app.appendChild(big);
    const w=document.createElement("div");w.className="wallwarn";w.textContent=WTAKEN_MSG;app.appendChild(w);}}

// Eigener Sticker bleibt auf diesem Gerät gespeichert (zum Ersetzen/Entfernen)
function wallOwnSave(){try{const s=st.sticker;if(s)localStorage.setItem(WOWN_KEY,JSON.stringify({slot:Number.isInteger(s.slot)?s.slot:null,id:s.id||null,token:s.token||null,name:s.name,idx:s.idx,role:s.role,lvl:s.lvl}));else localStorage.removeItem(WOWN_KEY);}catch(e){}}
(function wallOwnLoad(){try{const o=JSON.parse(localStorage.getItem(WOWN_KEY)||"null");if(o&&o.name){st.sticker={name:o.name,idx:o.idx,role:o.role,lvl:o.lvl,id:o.id,token:o.token,slot:o.slot};st.stickerQuiz=0;st.wallDraft={name:o.name,idx:o.idx};}}catch(e){}})();

function wallFetch(force){if(!WALLAPI){WD.state="err";return;}
  if(WD.state==="loading")return;if(!force&&WD.list&&Date.now()-WD.t<15000)return;
  WD.state="loading";
  fetch(WALLAPI,{cache:"no-store"}).then(r=>r.ok?r.json():Promise.reject(r.status)).then(d=>{WD.list=Array.isArray(d.stickers)?d.stickers:[];WD.state="ok";WD.t=Date.now();})
    .catch(()=>{WD.state="err";}).finally(wallAfterFetch);}
function wallAfterFetch(){if(st.screen==="wallInput"){wallMarkTaken();return;}if(st.screen!=="wall"&&st.screen!=="wallView")return;
  const wait=(FX.wallBusyUntil||0)-Date.now();if(wait>0){clearTimeout(FX.wallReT);FX.wallReT=setTimeout(wallAfterFetch,wait+30);return;}
  if(document.querySelector("#app .wallcover:not(.fade)"))WD.fadeCover=true;
  const sc=document.querySelector(".scroll"),top=sc?sc.scrollTop:0;render();const sc2=document.querySelector(".scroll");if(sc2){sc2.dataset.done=1;sc2.scrollTop=top;}}
function wallApi(method,body){if(!WALLAPI)return Promise.reject(new Error("offline"));
  return fetch(WALLAPI,{method,headers:{"content-type":"application/json"},body:JSON.stringify(body)}).then(async r=>{const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||("Fehler "+r.status));return d;});}

// Text-Hinweise an die echte Speicherung anpassen
(function wallTexts(){
  for(let i=1;i<=4;i++){const k="confirm"+i;if(MK[k])MK[k]=MK[k].replace('font-weight:700;color:#111;opacity:.8">Nichts wird gespeichert.','font-weight:700;color:#331a0e;opacity:.85">Quiz-Antworten werden nicht gespeichert.');}
  if(MK.wallPreview)MK.wallPreview=MK.wallPreview.replace("Name, Rolle und Level, mehr sehen andere nicht.","Name, Rolle und Level sind online für alle sichtbar.");
  if(MK.wallInput)MK.wallInput=MK.wallInput.replace("Auf dem Sticker stehen nur Name, Rolle und Level.","Nur Name, Rolle und Level, öffentlich sichtbar.");})();

// Kleben: sofort anzeigen, dann speichern (neu oder ersetzen)
function stick(){const d=st.wallDraft,old=st.sticker;const e=wNameError(d.name);if(e){toast(e);return;}
  FX.newSticker={old:old?Object.assign({},old):null};
  st.sticker={name:d.name.trim().replace(/\s+/g," "),idx:d.idx,role:ROLE(),lvl:st.level||1,id:old&&old.id,token:old&&old.token,slot:old&&old.slot,pending:true};
  st.stickerQuiz=st.quizzesDone;wallOwnSave();FX.wallBusyUntil=Date.now()+(old?2300:1800);go("wall");
  const s=st.sticker,body={name:s.name,idx:s.idx,role:s.role,lvl:s.lvl};
  const req=s.id&&s.token?wallApi("PUT",Object.assign({id:s.id,token:s.token},body)).catch(err=>{if(/Nicht erlaubt/.test(err.message))return wallApi("POST",body);throw err;})
                         :wallApi("POST",body);
  req.then(r=>{if(r&&r.id){s.id=r.id;s.token=r.token;}if(r&&Number.isInteger(r.slot))s.slot=r.slot;s.pending=false;wallOwnSave();wallFetch(true);})
     .catch(err=>{s.pending=false;s.failed=true;wallOwnSave();toast(err.message==="offline"?"Wand gerade nicht erreichbar":err.message);setTimeout(wallAfterFetch,0);});
  if(st.stickerShareFlag){setTimeout(()=>{if(st.screen==="wall"){st.stickerShareFlag=false;go("stickerShare");}},2400);}}
function wallRemove(){st.dialog="wallRemove";render();}
function wallRemoveDo(){const s=st.sticker;st.dialog=null;$app().querySelectorAll(".scrim,.dialog").forEach(e=>e.remove());
  const t0=Date.now(),ANIM=wallTearAnim();
  const finish=()=>{st.sticker=null;st.stickerQuiz=-1;wallOwnSave();if(WD.list&&s&&s.id)WD.list=WD.list.filter(x=>x.id!==s.id);
    setTimeout(()=>{toast("Dein Sticker ist entfernt");go("wallView");wallFetch(true);},Math.max(0,ANIM-(Date.now()-t0)));};
  if(!s||!s.id||!s.token){finish();return;}
  wallApi("DELETE",{id:s.id,token:s.token}).then(finish).catch(err=>{if(/Nicht erlaubt/.test(err.message))finish();else{toast(err.message==="offline"?"Wand gerade nicht erreichbar":err.message);setTimeout(()=>render(),Math.max(0,ANIM-(Date.now()-t0)));}});}
// Abreißen: Ecke wackelt, Sticker schält sich, reißt ab und flattert weg
function wallTearAnim(){const el=document.getElementById("ownstk");if(!el||REDUCED)return 0;const x=+el.dataset.x,y=+el.dataset.y;
  const tag=document.getElementById("owntag"),glow=document.getElementById("ownglow");
  const w=fxWrap(el);fxOrigin(w,`${x-40}px ${y-40}px`,true);
  fxAnim(w,[{transform:"none",opacity:1,offset:0},{transform:"rotate(3deg)",offset:.1},{transform:"rotate(-2deg)",offset:.18},{transform:"rotate(4deg) skewY(4deg)",offset:.26},
    {transform:"rotate(-10deg) skewX(-14deg) scale(1.06,.96)",offset:.42},{transform:"translate(18px,-26px) rotate(-22deg) skewX(-6deg) scale(1.08)",opacity:1,offset:.55,easing:"cubic-bezier(.4,0,.8,.6)"},
    {transform:"translate(160px,420px) rotate(160deg) scale(.5)",opacity:0}],{duration:1100,easing:"ease-in-out",fill:"forwards"});
  if(tag){const tw=fxWrap(tag);fxOrigin(tw,`${tag.dataset.x}px ${tag.dataset.y}px`,true);fxAnim(tw,[{transform:"none",opacity:1},{transform:"scale(1.2) rotate(-8deg)",offset:.3},{transform:"translateY(40px) scale(0) rotate(40deg)",opacity:0}],{duration:520,fill:"forwards"});}
  if(glow)fxAnim(glow,[{opacity:.35},{opacity:0}],{duration:600,delay:400,fill:"forwards"});
  setTimeout(()=>{if(!el.isConnected)return;const p=appXY(el);
    fxBurst(p.x-p.w*.25,p.y-p.h*.25,{n:14,cols:["#fff","#f3efe6","#d9d4c7","#ffd23f"],v0:1.5,v1:4.5,s0:3,s1:7,l0:500,l1:900});
    for(let i=0;i<6;i++){const a=R_(0,6.283);fxP({t:"puff",x:p.x+Math.cos(a)*p.w*.35,y:p.y+Math.sin(a)*p.h*.35,vx:Math.cos(a)*R_(.6,1.6),vy:Math.sin(a)*R_(.6,1.6),drag:.9,g:0,s:R_(5,9),life:R_(400,650)});}
    const svgEl=el.ownerSVGElement;if(svgEl)fxAnim(svgEl,[{transform:"none"},{transform:"translate(-3px,0)"},{transform:"translate(2px,0)"},{transform:"none"}],{duration:200,fill:"none"});},560);
  return 1150;}
// Layout: drei Spalten, leicht verstreut, älteste oben
function wHash(s){let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)/4294967295;}
function wallItems(withOwn){let list=(WD.list||[]).map(x=>Object.assign({},x));const own=withOwn?st.sticker:null;
  // Ältere Antworten ohne Platz: nach Reihenfolge auffüllen
  const used=new Set(list.filter(x=>Number.isInteger(x.slot)).map(x=>x.slot));const free=()=>{let k=0;while(used.has(k))k++;used.add(k);return k;};
  list.forEach(x=>{if(!Number.isInteger(x.slot))x.slot=free();});
  if(own){const i=own.id?list.findIndex(x=>x.id===own.id):-1;const me={id:own.id||"me",name:own.name,idx:own.idx,role:own.role,lvl:own.lvl,me:true};
    if(i>=0)list[i]=Object.assign({},list[i],me);else list.push(Object.assign(me,{slot:Number.isInteger(own.slot)&&!used.has(own.slot)?(used.add(own.slot),own.slot):free()}));}
  return list.map(w=>{const k=w.slot,r=Math.floor(k/3),c=k%3,h1=wHash("p"+k),h2=wHash("q"+k),h3=wHash("r"+k);
    return Object.assign(w,{x:[72,195,318][c]+(h1-.5)*26+(r%2?8:-8),y:200+r*132+(h2-.5)*30,rot:Math.round((h3-.5)*26),sc:w.me?.92:.66+h1*.2});});}
function wPill(t,x,y,w,h,bg,fs){return `<g><rect x="${x+4}" y="${y+5}" width="${w}" height="${h}" rx="${h/2}" fill="#111"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h/2}" fill="${bg}" stroke="#111" stroke-width="4"/><text x="${x+w/2}" y="${(y+h/2+fs*.36).toFixed(0)}" text-anchor="middle" font-family="Lilita One,system-ui" font-size="${fs}" fill="#111">${t}</text></g>`;}
let WHEAD=null;
function wallHead(){if(WHEAD)return WHEAD;const t=MK.wall;const a=t.indexOf('<defs><pattern id="brick"'),b=t.indexOf("HIER HÄNGEN ALLE WESTIES</text>");
  WHEAD=a>0&&b>a?t.slice(a,b+"HIER HÄNGEN ALLE WESTIES</text>".length).replace(/<circle cx="\d+" cy="\d+" r="[\d.]+" fill="#fff" opacity="[\d.]+"\/>/g,""):"";return WHEAD;}
function wallScreen(mode){if(WD.state==="idle"||(WD.state==="ok"&&Date.now()-WD.t>15000))setTimeout(()=>wallFetch(),0);
  const items=wallItems(!!st.sticker),rows=Math.max(1,Math.ceil((items.reduce((m,w)=>Math.max(m,w.slot),-1)+1)/3));
  const hh=Math.max(H,200+rows*132+(mode==="wall"||st.sticker?300:240));let s=`<rect width="390" height="${hh}" fill="#1c1c3d"/>`;
  s+=wallHead().replace('<rect width="390" height="2117" fill="url(#brick)"/>',`<rect width="390" height="${hh}" fill="url(#brick)"/>`);
  if(!/fill="url\(#brick\)"/.test(s))s+=`<rect width="390" height="${hh}" fill="url(#brick)"/>`;
  for(let y=130;y<hh-200;y+=37){const k=wHash("d"+y);s+=`<circle cx="${Math.round(k*390)}" cy="${y}" r="${(1.5+k).toFixed(1)}" fill="#fff" opacity=".08"/>`;}
  items.forEach((w,i)=>{if(!w.me&&i%4===1)s+=`<circle cx="${w.x.toFixed(0)}" cy="${w.y.toFixed(0)}" r="78" fill="url(#n${1+(i%3)})"/>`;});
  let ownTag="";
  items.forEach((w,i)=>{const sv=stickerSVG(w.idx,w.name,w.role,w.lvl).replace(/id="cst/g,`id="w${i}cst`).replace(/url\(#cst/g,`url(#w${i}cst`);
    if(w.me){s+=`<circle id="ownglow" cx="${w.x.toFixed(0)}" cy="${w.y.toFixed(0)}" r="72" fill="#ffd23f" opacity=".35" filter="url(#neon)"/>`;
      ownTag=`<g id="owntag" data-x="${w.x.toFixed(0)}" data-y="${(w.y-74).toFixed(0)}" transform="translate(${(w.x).toFixed(0)} ${(w.y-74).toFixed(0)}) rotate(-4)"><rect x="-38" y="-14" width="76" height="28" rx="14" fill="#111" transform="translate(3 4)"/><rect x="-38" y="-14" width="76" height="28" rx="14" fill="#ffd23f" stroke="#111" stroke-width="3.5"/><text x="0" y="6" text-anchor="middle" font-family="Lilita One,system-ui" font-size="16" fill="#111">DU!</text></g>`;}
    s+=`<g${w.me?` id="ownstk" data-x="${w.x.toFixed(1)}" data-y="${w.y.toFixed(1)}"`:""} transform="translate(${w.x.toFixed(1)} ${w.y.toFixed(1)}) rotate(${w.rot}) scale(${w.sc.toFixed(2)})">${sv}</g>`;});
  s+=ownTag;
  const by=hh-(mode==="wall"?220:150);let note="";
  if(WD.state==="loading"&&!WD.list)note="Die Wand wird geladen …";
  else if(WD.state==="err")note=mode==="wall"?"Wand gerade nicht erreichbar. Dein Sticker ist auf diesem Gerät gemerkt.":"Die Wand ist gerade nicht erreichbar.";
  else if(!items.length)note="Noch hängt hier nichts. Sei die erste Person!";
  else note=(mode==="wall"||st.sticker)?"Die Wand wächst mit jedem neuen Sticker.":"Dein eigener Sticker kommt nach dem Quiz dazu.";
  if(mode==="wall"&&st.sticker&&st.sticker.pending)note="Dein Sticker wird gespeichert …";
  s+=`<text x="195" y="${by-18}" text-anchor="middle" font-family="DM Sans,system-ui" font-size="12" font-weight="700" fill="#fff" opacity=".7">${esc(note)}</text>`;
  let hits=hit(16,38,47,48,mode==="wall"?"go(st.wallFrom||'start')":"resetAll()","Zurück",1);
  if(mode==="wall"){if(!st.stickerShareFlag){s+=wPill("HAUPTMENÜ",24,by,162,52,"#ffd23f",19)+wPill("TEILEN",204,by,162,52,"#ff7eb6",19);
      hits+=hit(24,by,162,52,"resetAll()","Hauptmenü")+hit(204,by,162,52,"openShare()","Teilen");}
    if(st.sticker)hits+=`<button class="wallrm" style="top:${by+82}px" onclick="wallRemove()">Meinen Sticker entfernen</button>`;}
  else{s+=wPill("ZURÜCK ZUM START",45,by,300,56,"#ffd23f",20);hits+=hit(45,by,300,56,"resetAll()","Zurück zum Start");
    if(st.sticker)hits+=`<button class="wallrm" style="top:${by+80}px" onclick="wallRemove()">Meinen Sticker entfernen</button>`;}
  const meY=items.find(w=>w.me);if(meY)setTimeout(()=>{const sc=document.querySelector(".scroll");if(sc&&!sc.dataset.done){sc.dataset.done=1;sc.scrollTop=Math.max(0,meY.y-H/2);}},50);
  const cover=!WD.list&&WD.state!=="err"&&!!WALLAPI,fade=WD.fadeCover;
  if(fade)setTimeout(()=>{WD.fadeCover=false;},700);
  const cv=cover||fade?`<div class="wallcover${fade?" fade":""}" style="height:${hh-108}px"><span>Die Wand wird geladen …</span></div>`:"";
  let h=`<div class="scroll">${svg(s,W,hh)}${cv}${hits}</div>`;
  if(mode==="wall"&&st.stickerShareFlag)h+=`<div class="toast">Gleich geht's zum Teilen …</div>`;
  if(st.dialog==="wallRemove")h+=dialog("Sticker entfernen?","Dein Sticker verschwindet für alle von der Wand.",[["JA, ENTFERNEN","#ff7eb6","wallRemoveDo()"],["NEIN","#fff","st.dialog=null;render()"]]);
  return h;}
SCREENS.wall=()=>{if(!st.sticker)return SCREENS.wallView();return wallScreen("wall");};
SCREENS.wallView=()=>wallScreen("view");
{const _wi=SCREENS.wallInput;SCREENS.wallInput=()=>{wallFetch();setTimeout(wallMarkTaken,0);return _wi().replace(/if\(st\.wallDraft\.name\.trim\(\)\)go\('wallPreview'\);else toast\('Bitte gib einen Namen ein'\)/,"wallCheckName()").replace('oninput="st.wallDraft.name=this.value;updDraft()"','oninput="st.wallDraft.name=this.value;updDraft();wallMarkTaken()"');};}
// Klebe-Animation: alter Sticker schält sich ab, neuer klatscht auf die Wand
FXH.wall=(sc,changed)=>{const N=FX.newSticker;FX.newSticker=null;if(!N||REDUCED)return;const el=document.getElementById("ownstk");if(!el)return;
  const x=+el.dataset.x,y=+el.dataset.y,scr=document.querySelector(".scroll");if(scr){scr.dataset.done=1;scr.scrollTop=Math.max(0,y-H/2);}
  const tag=document.getElementById("owntag"),glow=document.getElementById("ownglow");
  const w=fxWrap(el);fxOrigin(w,`${x}px ${y}px`,true);let d0=260;
  if(tag)tag.style.opacity="0";if(glow)glow.style.opacity="0";
  if(N.old){const og=document.createElementNS(SVGNS,"g");og.setAttribute("transform",el.getAttribute("transform"));
    og.innerHTML=stickerSVG(N.old.idx,N.old.name,N.old.role,N.old.lvl).replace(/id="cst/g,'id="oldcst').replace(/url\(#cst/g,'url(#oldcst');
    w.parentNode.insertBefore(og,w);const ow=fxWrap(og);fxOrigin(ow,`${x+42}px ${y+42}px`,true);
    fxAnim(ow,[{transform:"none",opacity:1},{transform:"rotate(-7deg) skewX(-10deg) scale(1.04)",opacity:1,offset:.28},{transform:"translate(120px,-190px) rotate(42deg) scale(.55)",opacity:0}],{duration:720,delay:200,easing:"cubic-bezier(.5,0,.7,1)",fill:"forwards"});d0=820;}
  fxAnim(w,[{transform:"translate(-40px,-300px) scale(3.4) rotate(-24deg)",opacity:0,easing:"cubic-bezier(.6,0,1,.6)"},{opacity:1,offset:.18},
    {transform:"scale(1.32,.72) rotate(3deg)",opacity:1,offset:.56},{transform:"scale(.9,1.12) rotate(-2deg)",offset:.72},{transform:"scale(1.04,.97)",offset:.86},{transform:"none",opacity:1}],{duration:760,delay:d0,fill:"backwards"});
  const land=d0+430;
  setTimeout(()=>{if(!el.isConnected)return;const p=appXY(el);
    const svgEl=el.ownerSVGElement;if(svgEl)fxAnim(svgEl,[{transform:"none"},{transform:"translate(0,5px)"},{transform:"translate(0,-3px)"},{transform:"translate(0,1px)"},{transform:"none"}],{duration:260,fill:"none"});
    fxRing(p.x,p.y,20,120,"#ffd23f",560,8);
    for(let i=0;i<12;i++){const a=i/12*6.283+R_(-.2,.2);fxP({t:"puff",x:p.x+Math.cos(a)*p.w*.42,y:p.y+Math.sin(a)*p.h*.42,vx:Math.cos(a)*R_(1.2,2.6),vy:Math.sin(a)*R_(1.2,2.6),drag:.9,g:0,s:R_(7,12),life:R_(480,760)});}
    fxBurst(p.x,p.y,{n:22,cols:["#ffd23f","#ff7eb6","#5ec2ff","#7be07b","#fff"],v0:2.5,v1:6.5,s0:4,s1:9,delay:40});
    if(glow){glow.style.opacity="";fxAnim(glow,[{opacity:0,transform:"scale(.4)"},{opacity:.7,transform:"scale(1.25)",offset:.4},{opacity:.35,transform:"none"}],{duration:700});fxOrigin(glow,`${x}px ${y}px`,true);}
    if(tag){tag.style.opacity="";const tw=fxWrap(tag);fxOrigin(tw,`${tag.dataset.x}px ${tag.dataset.y}px`,true);fxAnim(tw,[{transform:"scale(0) rotate(-30deg)",opacity:0},{transform:"scale(1.3) rotate(6deg)",opacity:1,offset:.6},{transform:"scale(.95)",offset:.82},{transform:"none",opacity:1}],{duration:460,delay:180,fill:"backwards"});}
  },land);};
window.wallMarkTaken=wallMarkTaken;window.stick=stick;window.wallRemove=wallRemove;window.wallRemoveDo=wallRemoveDo;window.wallCheckName=wallCheckName;
