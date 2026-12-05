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
function wallCheckName(){const e=wNameError(st.wallDraft.name);if(e)toast(e);else go("wallPreview");}

// Eigener Sticker bleibt auf diesem Gerät gespeichert (zum Ersetzen/Entfernen)
function wallOwnSave(){try{const s=st.sticker;if(s)localStorage.setItem(WOWN_KEY,JSON.stringify({id:s.id||null,token:s.token||null,name:s.name,idx:s.idx,role:s.role,lvl:s.lvl}));else localStorage.removeItem(WOWN_KEY);}catch(e){}}
(function wallOwnLoad(){try{const o=JSON.parse(localStorage.getItem(WOWN_KEY)||"null");if(o&&o.name){st.sticker={name:o.name,idx:o.idx,role:o.role,lvl:o.lvl,id:o.id,token:o.token};st.stickerQuiz=0;st.wallDraft={name:o.name,idx:o.idx};}}catch(e){}})();

function wallFetch(force){if(!WALLAPI){WD.state="err";return;}
  if(WD.state==="loading")return;if(!force&&WD.list&&Date.now()-WD.t<15000)return;
  WD.state="loading";
  fetch(WALLAPI,{cache:"no-store"}).then(r=>r.ok?r.json():Promise.reject(r.status)).then(d=>{WD.list=Array.isArray(d.stickers)?d.stickers:[];WD.state="ok";WD.t=Date.now();})
    .catch(()=>{WD.state="err";}).finally(()=>{if(st.screen==="wall"||st.screen==="wallView")render();});}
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
  st.sticker={name:d.name.trim().replace(/\s+/g," "),idx:d.idx,role:ROLE(),lvl:st.level||1,id:old&&old.id,token:old&&old.token,pending:true};
  st.stickerQuiz=st.quizzesDone;wallOwnSave();go("wall");
  const s=st.sticker,body={name:s.name,idx:s.idx,role:s.role,lvl:s.lvl};
  const req=s.id&&s.token?wallApi("PUT",Object.assign({id:s.id,token:s.token},body)).catch(err=>{if(/Nicht erlaubt/.test(err.message))return wallApi("POST",body);throw err;})
                         :wallApi("POST",body);
  req.then(r=>{if(r&&r.id){s.id=r.id;s.token=r.token;}s.pending=false;wallOwnSave();wallFetch(true);})
     .catch(err=>{s.pending=false;s.failed=true;wallOwnSave();toast(err.message==="offline"?"Wand gerade nicht erreichbar":err.message);render();});
  if(st.stickerShareFlag){setTimeout(()=>{if(st.screen==="wall"){st.stickerShareFlag=false;go("stickerShare");}},2400);}}
function wallRemove(){st.dialog="wallRemove";render();}
function wallRemoveDo(){const s=st.sticker;st.dialog=null;
  const done=()=>{st.sticker=null;st.stickerQuiz=-1;wallOwnSave();toast("Dein Sticker ist entfernt");wallFetch(true);go("wallView");};
  if(!s||!s.id||!s.token){done();return;}
  wallApi("DELETE",{id:s.id,token:s.token}).then(done).catch(err=>{if(/Nicht erlaubt/.test(err.message))done();else{toast(err.message==="offline"?"Wand gerade nicht erreichbar":err.message);render();}});}

// Layout: drei Spalten, leicht verstreut, älteste oben
function wHash(s){let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)/4294967295;}
function wallItems(withOwn){let list=(WD.list||[]).slice();const own=withOwn?st.sticker:null;
  if(own){const i=own.id?list.findIndex(x=>x.id===own.id):-1;const me={id:own.id||"me",name:own.name,idx:own.idx,role:own.role,lvl:own.lvl,me:true};
    if(i>=0)list[i]=Object.assign({},list[i],me);else list.push(me);}
  return list.map((w,i)=>{const r=Math.floor(i/3),c=i%3,h1=wHash(w.id+"a"),h2=wHash(w.id+"b"),h3=wHash(w.id+"c");
    return Object.assign({},w,{x:[72,195,318][c]+(h1-.5)*26+(r%2?8:-8),y:200+r*132+(h2-.5)*30,rot:Math.round((h3-.5)*26),sc:w.me?.92:.66+h1*.2});});}
function wPill(t,x,y,w,h,bg,fs){return `<g><rect x="${x+4}" y="${y+5}" width="${w}" height="${h}" rx="${h/2}" fill="#111"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h/2}" fill="${bg}" stroke="#111" stroke-width="4"/><text x="${x+w/2}" y="${(y+h/2+fs*.36).toFixed(0)}" text-anchor="middle" font-family="Lilita One,system-ui" font-size="${fs}" fill="#111">${t}</text></g>`;}
let WHEAD=null;
function wallHead(){if(WHEAD)return WHEAD;const t=MK.wall;const a=t.indexOf('<defs><pattern id="brick"'),b=t.indexOf("HIER HÄNGEN ALLE WESTIES</text>");
  WHEAD=a>0&&b>a?t.slice(a,b+"HIER HÄNGEN ALLE WESTIES</text>".length).replace(/<circle cx="\d+" cy="\d+" r="[\d.]+" fill="#fff" opacity="[\d.]+"\/>/g,""):"";return WHEAD;}
function wallScreen(mode){if(WD.state==="idle"||(WD.state==="ok"&&Date.now()-WD.t>15000))setTimeout(()=>wallFetch(),0);
  const items=wallItems(mode==="wall"),rows=Math.max(1,Math.ceil(items.length/3));
  const hh=Math.max(H,200+rows*132+(mode==="wall"?300:240));let s=`<rect width="390" height="${hh}" fill="#1c1c3d"/>`;
  s+=wallHead().replace('<rect width="390" height="2117" fill="url(#brick)"/>',`<rect width="390" height="${hh}" fill="url(#brick)"/>`);
  if(!/fill="url\(#brick\)"/.test(s))s+=`<rect width="390" height="${hh}" fill="url(#brick)"/>`;
  for(let y=130;y<hh-200;y+=37){const k=wHash("d"+y);s+=`<circle cx="${Math.round(k*390)}" cy="${y}" r="${(1.5+k).toFixed(1)}" fill="#fff" opacity=".08"/>`;}
  items.forEach((w,i)=>{if(!w.me&&i%4===1)s+=`<circle cx="${w.x.toFixed(0)}" cy="${w.y.toFixed(0)}" r="78" fill="url(#n${1+(i%3)})"/>`;});
  let ownTag="";
  items.forEach((w,i)=>{const sv=stickerSVG(w.idx,w.name,w.role,w.lvl).replace(/id="cst/g,`id="w${i}cst`).replace(/url\(#cst/g,`url(#w${i}cst`);
    if(w.me){s+=`<circle cx="${w.x.toFixed(0)}" cy="${w.y.toFixed(0)}" r="72" fill="#ffd23f" opacity=".35" filter="url(#neon)"/>`;
      ownTag=`<g transform="translate(${(w.x).toFixed(0)} ${(w.y-74).toFixed(0)}) rotate(-4)"><rect x="-38" y="-14" width="76" height="28" rx="14" fill="#111" transform="translate(3 4)"/><rect x="-38" y="-14" width="76" height="28" rx="14" fill="#ffd23f" stroke="#111" stroke-width="3.5"/><text x="0" y="6" text-anchor="middle" font-family="Lilita One,system-ui" font-size="16" fill="#111">DU!</text></g>`;}
    s+=`<g transform="translate(${w.x.toFixed(1)} ${w.y.toFixed(1)}) rotate(${w.rot}) scale(${w.sc.toFixed(2)})">${sv}</g>`;});
  s+=ownTag;
  const by=hh-(mode==="wall"?220:150);let note="";
  if(WD.state==="loading"&&!WD.list)note="Die Wand wird geladen …";
  else if(WD.state==="err")note=mode==="wall"?"Wand gerade nicht erreichbar. Dein Sticker ist auf diesem Gerät gemerkt.":"Die Wand ist gerade nicht erreichbar.";
  else if(!items.length)note="Noch hängt hier nichts. Sei die erste Person!";
  else note=mode==="wall"?"Die Wand wächst mit jedem neuen Sticker.":"Dein eigener Sticker kommt nach dem Quiz dazu.";
  if(mode==="wall"&&st.sticker&&st.sticker.pending)note="Dein Sticker wird gespeichert …";
  s+=`<text x="195" y="${by-18}" text-anchor="middle" font-family="DM Sans,system-ui" font-size="12" font-weight="700" fill="#fff" opacity=".7">${esc(note)}</text>`;
  let hits=hit(16,38,47,48,mode==="wall"?"go(st.wallFrom||'start')":"resetAll()","Zurück",1);
  if(mode==="wall"){if(!st.stickerShareFlag){s+=wPill("HAUPTMENÜ",24,by,162,52,"#ffd23f",19)+wPill("TEILEN",204,by,162,52,"#ff7eb6",19);
      hits+=hit(24,by,162,52,"resetAll()","Hauptmenü")+hit(204,by,162,52,"openShare()","Teilen");}
    if(st.sticker)hits+=`<button class="wallrm" style="top:${by+82}px" onclick="wallRemove()">Meinen Sticker entfernen</button>`;}
  else{s+=wPill("ZURÜCK ZUM START",45,by,300,56,"#ffd23f",20);hits+=hit(45,by,300,56,"resetAll()","Zurück zum Start");}
  const meY=items.find(w=>w.me);if(mode==="wall"&&meY)setTimeout(()=>{const sc=document.querySelector(".scroll");if(sc&&!sc.dataset.done){sc.dataset.done=1;sc.scrollTop=Math.max(0,meY.y-H/2);}},50);
  let h=`<div class="scroll">${svg(s,W,hh)}${hits}</div>`;
  if(mode==="wall"&&st.stickerShareFlag)h+=`<div class="toast">Gleich geht's zum Teilen …</div>`;
  if(st.dialog==="wallRemove")h+=dialog("Sticker entfernen?","Dein Sticker verschwindet für alle von der Wand.",[["JA, ENTFERNEN","#ff7eb6","wallRemoveDo()"],["NEIN","#fff","st.dialog=null;render()"]]);
  return h;}
SCREENS.wall=()=>{if(!st.sticker)return SCREENS.wallView();return wallScreen("wall");};
SCREENS.wallView=()=>wallScreen("view");
{const _wi=SCREENS.wallInput;SCREENS.wallInput=()=>_wi().replace(/if\(st\.wallDraft\.name\.trim\(\)\)go\('wallPreview'\);else toast\('Bitte gib einen Namen ein'\)/,"wallCheckName()");}
window.stick=stick;window.wallRemove=wallRemove;window.wallRemoveDo=wallRemoveDo;window.wallCheckName=wallCheckName;
