// ---------- Zustand ----------
const LVCOL={1:["#ff7eb6","#ffc4de"],2:["#5ec2ff","#c4e8ff"],3:["#b88cff","#e3d3ff"],4:["#7be07b","#d4f8d4"]};
const BTNCOL=["#ffffff","#ffd23f","#5ec2ff","#7be07b"];
const st={screen:"start",role:null,level:null,answers:{},theme:null,qi:0,evalIdx:0,
  sticker:null, quizzesDone:0, stickerQuiz:-1, stickerShareFlag:false, from:null,
  bubble:null, dialog:null, share:{kind:null,sel:null,style:0}, wallDraft:{name:"",idx:2}, toast:null};
const $app=()=>document.getElementById("app");
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
function key(){return st.level===4?"4":st.level+(st.role==="leader"?"L":"F");}
function sections(){return CONTENT[key()];}
function sec(t){return sections().find(s=>s.t===t);}
function ans(t){return st.answers[t]||(st.answers[t]=[]);}
function maxOf(s){return SC[s.scale].length-1;}
function themeDone(t){const s=sec(t);return ans(t).filter(v=>v!=null).length===s.items.length;}
function totals(){let a=0,m=0,q=0,qt=0;for(const s of sections()){const mx=maxOf(s);qt+=s.items.length;s.items.forEach((_,i)=>{const v=ans(s.t)[i];m+=mx;if(v!=null){a+=v;q++;}});}return{a,m,q,qt};}
function evalTheme(t){const s=sec(t),mx=maxOf(s),A=ans(t);const keys=s.items.map((it,i)=>i).filter(i=>s.items[i][1]);
  const base=keys.length?keys:s.items.map((_,i)=>i);const hit=base.filter(i=>A[i]===mx).length;
  const gold=A.every((v,i)=>v===mx)&&A.length===s.items.length;return{keys,base,hit,award:hit===base.length,gold};}
function pct(t){const s=sec(t),mx=maxOf(s),A=ans(t);let a=0;s.items.forEach((_,i)=>a+=(A[i]||0));return Math.round(100*a/(mx*s.items.length));}
function go(screen,extra){if(st.screen==="wall"&&screen!=="wall"&&screen!=="stickerShare")st.stickerShareFlag=false;Object.assign(st,extra||{});st.screen=screen;st.dialog=null;render();window.scrollTo(0,0);}
function resetAll(){Object.assign(st,{role:null,level:null,answers:{},theme:null,qi:0,evalIdx:0,bubble:null,share:{kind:null,sel:null,style:0},stickerShareFlag:false,celeb:{}});FX.barTarget=FX.barShow=null;go("start");}
// ---------- SVG-Helfer ----------
const W=390,H=844;
function svg(inner,w=W,h=H,extra=""){return `<svg class="bg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" ${extra}>${A.defs}${inner}</svg>`;}
function g(x,y,s,inner,rot=0){return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${inner}</g>`;}
function lvBadge(x,y,s,l){return g(x,y,s,A.lvl[l||st.level]);}
function bar(frac,txt,dark){const [c,c2]=LVCOL[st.level];const col=dark?"#fff":"#111";const w=276,x=94,y=56;
  return `<text x="${x}" y="48" font-family="Lilita One" font-size="13" letter-spacing="1.5" fill="${col}">GESAMTFORTSCHRITT</text><text x="${x+w}" y="48" text-anchor="end" font-family="Lilita One" font-size="15" fill="${col}">${txt}</text>
  <rect x="${x+3}" y="${y+4}" width="${w}" height="26" rx="13" fill="#111"/><rect x="${x}" y="${y}" width="${w}" height="26" rx="13" fill="#fff" stroke="#111" stroke-width="3.5"/>
  <clipPath id="pb"><rect x="${x}" y="${y}" width="${w}" height="26" rx="13"/></clipPath><g clip-path="url(#pb)"><rect class="pbf" data-f="${frac}" data-w="${w}" x="${x}" y="${y}" width="${Math.round(w*frac)}" height="26" fill="${c}"/><rect class="pbf" data-f="${frac}" data-w="${w}" x="${x}" y="${y+3}" width="${Math.round(w*frac)}" height="6" fill="${c2}" opacity=".9"/><rect class="pbg" x="${x}" y="${y}" width="22" height="26" fill="#fff" opacity="0"/><rect class="pbflash" x="${x}" y="${y}" width="${w}" height="26" fill="#fff8c2" opacity="0"/></g><rect x="${x}" y="${y}" width="${w}" height="26" rx="13" fill="none" stroke="#111" stroke-width="3.5"/>`;}
function roleTag(x,y){if(!st.role)return "";const L=st.role==="leader";const t=L?"LEADER":"FOLLOWER",w=L?62:74;
  return `<g transform="translate(${x} ${y}) rotate(-5)"><rect x="${-w/2+2}" y="-8" width="${w}" height="19" rx="9.5" fill="#111"/><rect x="${-w/2}" y="-10" width="${w}" height="19" rx="9.5" fill="${L?"#ff7eb6":"#7be07b"}" stroke="#111" stroke-width="2.5"/><text x="0" y="4.2" text-anchor="middle" font-family="Lilita One,system-ui" font-size="12" letter-spacing=".8" fill="#111">${t}</text></g>`;}
function svgImg(p,cx,cy,w,extra=""){const h=w*p.h/p.w;return `<image href="${p.uri}" x="${(cx-w/2).toFixed(1)}" y="${(cy-h/2).toFixed(1)}" width="${w}" height="${h.toFixed(1)}"${extra}/>`;}
function topBadges(){const F=typeof FIGS!=="undefined"?FIGS:null;const B=F&&F["cfB"+st.level];if(!B)return lvBadge(46,66,.58)+roleTag(46,97);
  const W={1:52,2:56,3:54,4:64}[st.level];let o=svgImg(B,46,62,W);if(st.role){const R=st.role==="leader"?F.cfRoleL:F.cfRoleF;o+=`<g transform="rotate(-4 46 99)">${svgImg(R,46,99,st.role==="leader"?72:80)}</g>`;}return o;}
function XI(){return typeof FIGS!=="undefined"&&FIGS.cfX?`<img src="${FIGS.cfX.uri}" alt="">`:"✕";}
function XC(){return typeof FIGS!=="undefined"&&FIGS.cfX?" xi":"";}
function topbar(dark){const T=totals();return topBadges()+bar(T.qt?T.q/T.qt:0,`${T.q} / ${T.qt}`,dark);}
function btn(label,cls,act,style=""){return `<button class="pill ${cls||""}" style="${style}" onclick="${act}">${label}<span class="chev">›</span></button>`;}
function backBtn(act,x=16,y=38){return `<button class="round" style="left:${x}px;top:${y}px" onclick="${act}" aria-label="Zurück">‹</button>`;}
function stickerSVG(i,name,role,lvl){name=String(name);const rt=`${role} · L${lvl}`;const L=stickerLayout(i%8,name,rt);
  let t=A.stickers[i%8].replace(/<text x="0" y="5"[^>]*>§N§<\/text><text x="0" y="22"[^>]*>§R§ · L§L§<\/text>/,
    `<text x="${L.nx.toFixed(1)}" y="${L.nb.toFixed(1)}" text-anchor="middle" font-family="Lilita One,system-ui" font-size="${L.fs}" fill="#111">${esc(name)}</text><text x="${L.rx.toFixed(1)}" y="${L.rb.toFixed(1)}" text-anchor="middle" font-family="DM Sans,system-ui" font-size="${L.rs}" font-weight="800" letter-spacing="1" fill="#111" opacity=".8">${esc(rt)}</text>`);
  return t.replace(/id="cst(\d)"/g,'id="cst$1u"').replace(/url\(#cst(\d)\)/g,'url(#cst$1u)');}
// ---------- Screens ----------
const SCREENS={};
const BUB_PATH="M75 6 C108 2 142 24 144 62 C146 81 140 101.5 128.25 117.25 C126 127 124 143 114 156 C110 150 105 144 101.4 139.1 C95 141 86 144 78 144 C38 146 6 114 6 76 C4 36 38 10 75 6Z";
function bubbleSVG(role){const L=role==="leader";
  if(typeof FIGS!=="undefined"&&FIGS.bubYL){const p=L?FIGS.bubYL:FIGS.bubYF,w=L?152:145,h=w*p.h/p.w,x=L?15:233,y=L?130:124;
    return `<defs><filter id="bubsh" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur in="SourceAlpha" stdDeviation="5"/><feOffset dx="5" dy="9" result="o"/><feFlood flood-color="#2a1208" flood-opacity=".6"/><feComposite in2="o" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><image href="${p.uri}" x="${x}" y="${y}" width="${w}" height="${h.toFixed(1)}" filter="url(#bubsh)"/>`;}const T=(x,inner)=>L?inner:`<g transform="translate(${x} 0) scale(-1 1) translate(${-x} 0)">${inner}</g>`;
  const inner=`<path d="${BUB_PATH}" transform="translate(4 4)" fill="#111"/><path d="${BUB_PATH}" fill="#ffd23f" stroke="#111" stroke-width="3.5" stroke-linejoin="round"/><ellipse cx="${L?46:104}" cy="30" rx="22" ry="7" fill="#fff" opacity=".45" transform="rotate(${L?-24:24} ${L?46:104} 30)"/>`
   +T(75,`<text x="75" y="58" text-anchor="middle" font-family="Lilita One,system-ui" font-size="29" fill="#111">Dance as</text><text x="75" y="90" text-anchor="middle" font-family="Lilita One,system-ui" font-size="29" fill="#111">${role}</text>`)
   +T(66,`<g transform="translate(66 134) rotate(-5)"><rect x="-44" y="-18" width="88" height="38" rx="19" fill="#111" transform="translate(0 4)"/><rect x="-44" y="-19" width="88" height="38" rx="19" fill="#7be07b" stroke="#111" stroke-width="3"/><text x="0" y="8" text-anchor="middle" font-family="Lilita One,system-ui" font-size="24" fill="#111">Yes</text></g>`);
  return L?`<g transform="translate(11 116) scale(0.78)">${inner}</g>`:`<g transform="translate(379 110) scale(-0.78 0.78)">${inner}</g>`;}
const SPARK_RE=/<path d="M[^"]*" fill="#fff" stroke="#111" stroke-width="2" stroke-linejoin="round"\/>/g;
const PULSE=!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
for(const k in A.rooms)for(const it of A.rooms[k].items){it.rim=it.rim.replace(SPARK_RE,"");
  if(PULSE)it.rim=it.rim.replace('<feGaussianBlur in="d2" stdDeviation="7" result="b"/>','<feGaussianBlur in="d2" stdDeviation="7" result="b"><animate attributeName="stdDeviation" values="5;10;5" dur="1.8s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/></feGaussianBlur>')
    .replace('flood-opacity=".95" result="gf"/>','flood-opacity=".95" result="gf"><animate attributeName="flood-opacity" values=".6;1;.6" dur="1.8s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/></feFlood>');}
const START_NOLABEL=A.start.replace(/<g transform="translate\(100 218\)">.*?<\/g>/,"").replace(/<g transform="translate\(300 212\)">.*?<\/g>/,"");
// Tippen auf den Hinweis wählt abwechselnd Leader und Follower
function tipAng(){return st.tipLean?3.5:0;}
function tipToggle(){const a0=tipAng();st.tipLean=!st.tipLean;st.bubble=st.bubble==="leader"?"follower":"leader";render();
  const el=document.querySelector("#app .tipb");if(el&&el.animate&&!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches))el.animate([{transform:`rotate(${a0}deg)`},{transform:`rotate(${tipAng()}deg)`}],{duration:320,easing:"cubic-bezier(.3,1.6,.5,1)"});}
SCREENS.start=()=>{const B=st.bubble;
  let h=svg(B?fxStartArt(START_NOLABEL)+`<g class="bubo"><g class="bubw">${bubbleSVG(B)}</g></g>`:fxStartArt(A.start));
  h+=`<div class="hit" style="left:20px;top:250px;width:150px;height:420px" onclick="st.bubble='leader';render()"></div>`;
  h+=`<div class="hit" style="left:220px;top:250px;width:150px;height:420px" onclick="st.bubble='follower';render()"></div>`;
  if(B){const L=B==="leader";
    h+=`<div class="hit" style="left:${L?15:233}px;top:124px;width:145px;height:135px" onclick="go('level',{role:'${B}',bubble:null})" aria-label="Yes, als ${B} tanzen"></div>`;}
  const FG=typeof FIGS!=="undefined"?FIGS:null;
  if(FG&&FG.btnEmpty)h+=`<button class="imgb tipb" style="left:30px;top:662px;width:330px;transform:rotate(${tipAng()}deg)" onclick="tipToggle()" aria-label="Figur auswählen"><img src="${FG.btnEmpty.uri}" alt=""><span>${B?"ANDERE PERSON TIPPEN":"TIPPE DEINE FIGUR AN"}</span></button>`;
  else h+=`<div class="hint" style="${B?"left:60px;width:270px;font-size:17px;top:680px;":""}cursor:pointer" onclick="tipToggle()">${B?"ANDERE PERSON TIPPEN":"TIPPE DEINE FIGUR AN"}</div>`;
  if(FG&&FG.btnWall)h+=`<button class="imgb" style="left:70px;top:762px;width:250px" onclick="go('wallView')" aria-label="Wall of Westie ansehen"><img src="${FG.btnWall.uri}" alt=""></button>`;
  else h+=`<button class="mini" style="left:77px;top:782px;background:#ff7eb6" onclick="go('wallView')">WALL OF WESTIE ANSEHEN</button>`;
  h+=`<div class="foot dark">INOFFIZIELLER SELBSTTEST · NACH BERLIN LOVES WCS</div>`;
  if(FG&&FG.btnInfo)h+=`<button class="imgb" style="right:14px;top:765px;width:36px" onclick="go('impressum')" aria-label="Impressum und Hinweise"><img src="${FG.btnInfo.uri}" alt=""></button>`;
  else h+=`<button class="infobtn" onclick="go('impressum')" aria-label="Impressum und Hinweise">i</button>`;
  return h;};
SCREENS.level=()=>{const L=st.role==="leader";
  let s=`<rect width="390" height="844" fill="${L?"#ffd9ea":"#d4f8d4"}"/>`;
  s+=g(108,350,1.45,A.lvl[1])+g(284,405,1.5,A.lvl[2])+g(104,520,1.5,A.lvl[3])+g(286,585,1.45,A.lvl[4]);
  let h=svg(s);
  h+=`<div class="titlecard"><div class="t1">WELCHES LEVEL?</div><div class="t2">SUCH DIR EINS AUS, ES GIBT KEIN FALSCH</div></div>`;
  h+=`<div class="rolechip" style="background:${L?"#ff7eb6":"#7be07b"}">DU TANZT ${L?"LEADER":"FOLLOWER"}</div>`;
  [[108,350],[284,405],[104,520],[286,585]].forEach(([x,y],i)=>h+=`<div class="hit" style="left:${x-70}px;top:${y-75}px;width:140px;height:150px" onclick="go('confirm',{level:${i+1}})"></div>`);
  h+=backBtn("resetAll()")+`<div class="hint">TIPPE DEIN LEVEL AN</div><div class="foot dark">INOFFIZIELLER SELBSTTEST · NACH BERLIN LOVES WCS</div>`;
  return h;};
SCREENS.confirm=()=>{const [c]=LVCOL[st.level];
  let s=`<rect width="390" height="844" fill="#fff4d6"/>`;
  for(let i=0;i<24;i++){const a=i*15*Math.PI/180;s+=`<path d="M195 360 L${195+700*Math.cos(a-.08)} ${360+700*Math.sin(a-.08)} L${195+700*Math.cos(a+.08)} ${360+700*Math.sin(a+.08)}Z" fill="${c}" opacity="${i%2?.25:.45}"/>`;}
  s+=g(195,360,2.6,A.lvl[st.level]);
  let h=svg(s)+`<button class="round${XC()}" style="right:16px;top:38px" onclick="resetAll()" aria-label="Schließen">${XI()}</button>`;
  h+=`<div class="rolechip" style="top:520px;background:${st.role==="leader"?"#ff7eb6":"#7be07b"}">${st.role==="leader"?"LEADER":"FOLLOWER"} · LEVEL ${st.level}</div>`;
  h+=`<div style="position:absolute;left:45px;top:640px;width:300px">${btn("START QUIZ","big yellow","go('room')")}</div>`;
  return h;};
function roomKey(){const L=st.role==="leader";if(st.level===4)return L?"L4":"F4";if(st.level===3)return L?"L3":"F3";return L?"L12":"F12";}
function roomBgSwap(bg){const F=typeof FIGS!=="undefined"?FIGS:null;if(!F||!F.roomBg||st.level>3)return bg;const gi=bg.indexOf("<g");if(gi<0)return bg;
  const sh=[...bg.matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="22" rx="6" fill="#c98d62"/g)].map(m=>({x:+m[1],y:+m[2],w:+m[3]}));
  const main=sh.find(q=>q.w>=300)||{y:344};const S=Math.max(844/1376,(844-main.y)/(1376-582)),oy=main.y-582*S,W=768*S,ox=(390-W)/2;
  let o=`<image href="${F.roomBg.uri}" x="${ox.toFixed(1)}" y="${oy.toFixed(1)}" width="${W.toFixed(1)}" height="${(1376*S).toFixed(1)}" preserveAspectRatio="none"/>`;
  if(F.roomPlank)o+=`<!--PLANK--><image href="${F.roomPlank.uri}" x="${(ox+99*S).toFixed(2)}" y="${(oy+581*S).toFixed(2)}" width="${(583*S).toFixed(2)}" height="${(79*S).toFixed(2)}" preserveAspectRatio="none"/>`;
  return o+bg.slice(gi);}
SCREENS.room=()=>{const R=A.rooms[roomKey()];let s=fxStartArt(roomBgSwap(R.bg));let hits="";
  const NB=typeof FIGS!=="undefined"&&FIGS.roomBg&&st.level<=3;
  for(const it of R.items){const d=themeDone(it.t);const dy=NB&&st.level===3&&it.t==="music"?80:0;const W_=x=>dy?`<g transform="translate(0 ${dy})">${x}</g>`:x;let obj=(d?`<g class="itm" data-t="${it.t}">${it.rim}</g>`:`<g class="itmidle" style="animation-delay:${-(R.items.indexOf(it)*0.45).toFixed(2)}s">${it.plain}</g>`);
    // Disco-Kugel hängt am Regal: hinter dem Regal zeichnen, Schnur verschwindet darin
    let shelf=null;if(it.t==="social"){const re=/<rect x="\d+" y="(\d+)" width="\d+" height="22" rx="6" fill="#111"\/>/g;let mm;while((mm=re.exec(s))){const y=+mm[1];if(y<it.cy&&(!shelf||y>shelf.y))shelf={y,i:mm.index};}if(!shelf&&s.includes("<!--PLANK-->"))shelf={i:s.indexOf("<!--PLANK-->")};}
    obj=W_(obj);
    if(shelf){obj=obj.replace(/(<line x1="0" y1=")(-\d+)(" x2="0" y2="-46")/g,(q,p1,p2,p3)=>p1+(+p2-24)+p3);s=s.slice(0,shelf.i)+obj+s.slice(shelf.i);s+=`<g class="lbl" data-t="${it.t}">${it.label}</g>`+(d?it.star:"");}
    else s+=obj+W_(`<g class="lbl" data-t="${it.t}">${it.label}</g>`+(d?it.star:""));
    hits+=`<div class="hit" style="left:${it.cx-75}px;top:${it.cy+dy-85}px;width:150px;height:${st.level===4?190:170}px" onclick="openTheme('${it.t}')"></div>`;}
  s+=topbar(false);
  let h=svg(s)+`<svg class="bg" width="390" height="844" viewBox="0 0 390 844" style="pointer-events:none"><g id="vfx"></g></svg>`+hits+`<button class="round sm${XC()}" style="right:14px;top:96px" onclick="st.dialog='cancel';render()" aria-label="Schließen">${XI()}</button>`;
  h+=`<div class="tiny" style="top:${st.level===4?640:110}px${st.level===4?(st.role==="leader"?";left:175px;right:10px":";left:10px;right:175px"):""}">${st.level===4?'<span class="tinyp">Tippe ein Werkzeug an</span>':"Tippe einen Gegenstand an"}</div>`;
  if(st.dialog==="cancel") h+=dialog("Wirklich abbrechen?","Deine Antworten gehen verloren.",[["JA, ABBRECHEN","#ff7eb6","resetAll()"],["NEIN","#fff","st.dialog=null;render()"]]);
  return h;};
function dialog(t,sub,btns){return `<div class="scrim dark"></div><div class="dialog"><div class="dt">${t}</div><div class="ds">${sub}</div>${btns.map(([l,c,a])=>`<button class="pill" style="background:${c}" onclick="${a}">${l}</button>`).join("")}</div>`;}
function openTheme(t){const A_=ans(t);const s=sec(t);let i=0;if(!themeDone(t)){for(let k=0;k<s.items.length;k++)if(A_[k]==null){i=k;break;}}go("quiz",{theme:t,qi:i});}
const QW={fig:[190,3],tech:[300,3],styling:[280,2],music:[280,3],social:[270,3],t1:[270,3],t2:[270,3],t3:[270,3]};
function wrapTxt(t,maxw,fs,maxLines){const words=String(t).split(/\s+/);let best=null;
  for(let f=fs;f>=Math.max(9,fs*.4);f-=1){const lim=Math.max(4,Math.floor(maxw/(f*.5)));const lines=[];let cur="";
    for(let w of words){while(w.length>lim){const cut=Math.max(w.lastIndexOf("-",lim-1)+1,0)||lim-1;const head=w.slice(0,cut)+(w[cut-1]==="-"?"":"-");if(cur){lines.push(cur);cur="";}lines.push(head);w=w.slice(cut);}
      if(!cur)cur=w;else if((cur+" "+w).length<=lim)cur+=" "+w;else{lines.push(cur);cur=w;}}if(cur)lines.push(cur);
    best={lines,f};if(lines.length<=maxLines)return best;}
  return best;}
function txtLines(meta,lines,f,ys){let o="";lines.forEach((l,i)=>{for(const at of meta.attrs){o+=`<text${at.replace("§Y§",ys[i].toFixed(1)).replace(/font-size="[^"]*"/,`font-size="${f.toFixed(1)}"`)}>${esc(l)}</text>`;}});return o;}
function centeredYs(meta,n,f){const c=meta.ys.reduce((a,b)=>a+b,0)/meta.ys.length;const lh=(meta.ys.length>1?(meta.ys[1]-meta.ys[0]):meta.fs*1.1)*f/meta.fs;return Array.from({length:n},(_,i)=>c+(i-(n-1)/2)*lh);}
// Textbereich der Listen-Buttons (lokale x-Koordinaten): links hinter dem 3. Stern, rechts vor Icon/Rundung
const ANSAREA={tech:[-70,144],styling:[-70,111],music:[-70,111],social:[-70,149],t1:[-70,111],t2:[-70,111],t3:[-70,111]};
const QBOX={fig:[172,352,240,338,42,20],tech:[56,326,232,324,34,18],styling:[72,316,212,318,44,20],music:[62,320,217,273,22,14],social:[62,324,202,320,40,18],t1:[62,318,215,272,22,14],t2:[62,318,215,272,22,14],t3:[62,318,215,272,22,14]};
function lsOf(at){const m=at.match(/letter-spacing="([^"]*)"/);return m?parseFloat(m[1]):0;}
function blockTexts(meta,F,cy){const n=F.lines.length;const H=F.fs*.95+(n-1)*F.lh;const top=cy-H/2;
  return F.lines.map((l,i)=>meta.attrs.map(at=>`<text${at.replace("§Y§",(top+F.fs*.76+i*F.lh).toFixed(1)).replace(/font-size="[^"]*"/,`font-size="${F.fs}"`)}>${esc(l)}</text>`).join("")).join("");}
SCREENS.quiz=()=>{const s=sec(st.theme),it=s.items[st.qi],labels=SC[s.scale],A_=ans(st.theme),t=Q[st.theme];
  let v=t.svg.replace("§TOP§",topbar(true)).replace("§CNT§",`${st.qi+1} / ${s.items.length}`).replace("§SUB§",esc(s.q));
  const [x0,x1,y0,y1,fmax,fmin]=QBOX[st.theme];const F=fitBlock(it[0],{w:x1-x0,h:y1-y0},fmax,fmin,{ls:lsOf(t.q.attrs[0]),lsBase:t.q.fs});
  v=v.replace("§Q§",blockTexts(t.q,F,(y0+y1)/2));
  for(let b=0;b<4;b++){const m=t.ans[b];let rep="",sel="";
    if(b<labels.length){
      const lsA=lsOf(m.attrs[0]);
      if(t.kind==="grid"){const cm=t.shapes[b].shape.match(/cx="([\d.]+)" cy="([\d.]+)"/);const cx=+cm[1],cyI=+cm[2]-2;
        const F=fitCircle(labels[b],cx,cyI,56,cyI-19,m.fs,11,lsA);
        rep=F.lines.map((l,i)=>m.attrs.map(at=>`<text${at.replace(/ x="[^"]*"/,` x="${cx}"`).replace("§Y§",F.ys[i].toFixed(1)).replace(/font-size="[^"]*"/,`font-size="${F.fs}"`)}>${esc(l)}</text>`).join("")).join("");}
      else{const [L,R]=ANSAREA[st.theme]||[-70,111];const FA=fitBlock(labels[b],{w:R-L,h:44},m.fs,11,{lh:1.1,maxLines:2,ls:lsA,lsBase:m.fs});
        rep=blockTexts({attrs:m.attrs.map(at=>at.replace(/ x="[^"]*"/,` x="${(L+R)/2}"`))},FA,1.5);}}
    v=v.replace(`§A${b}§`,rep).replace(`§SEL${b}§`,sel);
    if(b>=labels.length)v=v.replace(`data-ans="${b}"`,`data-ans="${b}" display="none"`);}
  const sb=A_[st.qi];let top="";
  if(sb!=null&&sb<labels.length&&t.shapes[sb]){const sh=t.shapes[sb];const shp=sh.shape.replace(/\/>$/,"");
    top=`<g transform="${sh.tr}" pointer-events="none"><mask id="selm" maskUnits="userSpaceOnUse" x="-600" y="-600" width="1600" height="1800"><rect x="-600" y="-600" width="1600" height="1800" fill="#fff"/>${shp} fill="#000"/></mask><g mask="url(#selm)">${shp} fill="none" stroke="#111" stroke-width="20" stroke-linejoin="round"/>${shp} fill="none" stroke="#ffd23f" stroke-width="13" stroke-linejoin="round"/></g></g>`;}
  v=v.replace("§SELTOP§",top);
  let h=svg(v,W,H,'id="qsvg"');
  h+=backBtn("go('room')",330,112);
  if(st.level===4)["t1","t2","t3"].forEach((tt,i)=>{h+=`<div class="hit" style="left:${195+(i-1)*84-30}px;top:766px;width:60px;height:60px;border-radius:50%" onclick="openTheme('${tt}')" aria-label="${esc(THEMES[tt].name)}"></div>`;});
  setTimeout(()=>{document.querySelectorAll("#qsvg [data-ans]").forEach(g_=>g_.addEventListener("click",ev=>answer(+g_.dataset.ans,ev)));},0);
  return h;};
let ANSWER_LOCK=false;
function answer(v,ev){if(ANSWER_LOCK)return;ANSWER_LOCK=true;const t=st.theme,q=st.qi,s=sec(t);const wasDone=themeDone(t);ans(t)[q]=v;
  if(ev){const {a,s:sc}=appScale();st.fxTap={v,theme:t,qi:q,x:(ev.clientX-a.left)/sc,y:(ev.clientY-a.top)/sc,max:v===maxOf(s)};}render();
  setTimeout(()=>{ANSWER_LOCK=false;if(st.screen!=="quiz"||st.theme!==t||st.qi!==q)return;
    if(wasDone){if(q<s.items.length-1){st.qi=q+1;render();}else go("room");return;}
    const A_=ans(t);let nx=-1;for(let k=q+1;k<s.items.length;k++)if(A_[k]==null){nx=k;break;}
    if(nx<0&&q<s.items.length-1&&!themeDone(t))nx=q+1;
    if(nx<0){for(let k=0;k<s.items.length;k++)if(A_[k]==null){nx=k;break;}}
    if(nx>=0){st.qi=nx;render();return;}
    const all=sections().every(x=>themeDone(x.t));if(all){st.quizzesDone++;go("wine");}else go("room");},330);}
SCREENS.wine=()=>{const T=totals();const f=T.m?T.a/T.m:0;const [c]=LVCOL[st.level];
  const bowl="M118 200 C112 300 140 356 195 366 C250 356 278 300 272 200 Z";const top=200,bot=366,ly=bot-(bot-top)*f;
  let s=`<rect width="390" height="844" fill="#2a1a4a"/>`+A.sky+topbar(true);
  s+=`<clipPath id="bw"><path d="${bowl}"/></clipPath><path d="${bowl}" fill="#fff" opacity=".18"/><g clip-path="url(#bw)"><rect x="100" y="${ly}" width="190" height="200" fill="#e8365d"/><rect x="100" y="${ly}" width="190" height="8" fill="#ff6b8a"/></g><path d="${bowl}" fill="none" stroke="#111" stroke-width="5"/><path d="${bowl}" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/><path d="M195 366 V470" stroke="#111" stroke-width="9"/><path d="M195 366 V470" stroke="#fff" stroke-width="3"/><ellipse cx="195" cy="476" rx="58" ry="12" fill="#fff" stroke="#111" stroke-width="4"/>`;
  s+=`<text x="195" y="150" text-anchor="middle" font-family="Lilita One" font-size="34" fill="#fff">Dein Glas</text><text x="195" y="550" text-anchor="middle" font-family="Lilita One" font-size="60" fill="${c}" stroke="#111" stroke-width="7" paint-order="stroke">${Math.round(f*100)} %</text><text x="195" y="592" text-anchor="middle" font-family="DM Sans" font-weight="800" font-size="16" fill="#fff">${T.a} / ${T.m} PUNKTE</text><text x="195" y="626" text-anchor="middle" font-family="Lilita One" font-size="24" fill="#ffd23f">${f>.66?"Prost!":f>.33?"Schon gut gefüllt!":"Da geht noch was!"}</text>`;
  return svg(s)+`<div style="position:absolute;left:45px;top:690px;width:300px">${btn("WEITER","big yellow",st.level===4?"go('tools')":"go('evalTheme',{evalIdx:0})")}</div>`;};
function awardLeiste(upto){const ss=sections();let o="";ss.forEach((s,i)=>{const x=195+(i-(ss.length-1)/2)*70;if(i<=upto){const e=evalTheme(s.t);if(e.award){o+=g(x,790,.42,A.awards[s.t][e.gold?"g":"n"]);return;}}o+=`<circle cx="${x}" cy="790" r="22" fill="#fff" fill-opacity=".08" stroke="#fff" stroke-opacity=".4" stroke-width="2.5" stroke-dasharray="5 5"/>`;});return o;}
function keyIcon(x,y,on){const c=on?"#ffd23f":"#9a9ab5";
  return `<circle cx="${x}" cy="${y-38}" r="5" fill="#fff" stroke="#111" stroke-width="2.5"/><path d="M${x} ${y-33} V${y-22}" stroke="#111" stroke-width="3"/><g transform="translate(${x} ${y}) rotate(-35) scale(1.05)">${on?'<circle r="26" fill="#ffe27a" opacity=".35" filter="url(#neon)"/>':""}<path d="M-8 0 H26 M16 0 V10 M26 0 V8" fill="none" stroke="#111" stroke-width="12" stroke-linecap="round"/><path d="M-8 0 H26 M16 0 V10 M26 0 V8" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/><circle cx="-16" cy="0" r="13" fill="${c}" stroke="#111" stroke-width="4"/><circle cx="-16" cy="0" r="5" fill="#14143a" stroke="#111" stroke-width="2"/></g>`
   +(on?"":`<g transform="translate(${x+22} ${y+18})"><path d="M-6 -4 V-9 Q-6 -16 0 -16 Q6 -16 6 -9 V-4" fill="none" stroke="#111" stroke-width="5"/><path d="M-6 -4 V-9 Q-6 -16 0 -16 Q6 -16 6 -9 V-4" fill="none" stroke="#fff" stroke-width="2"/><rect x="-10" y="-5" width="20" height="15" rx="3" fill="#ff7eb6" stroke="#111" stroke-width="3"/></g>`);}
function starPts(cx,cy,R,r){let p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r:R;p.push((cx+rr*Math.cos(a)).toFixed(1)+","+(cy+rr*Math.sin(a)).toFixed(1));}return p.join(" ");}
function leisteBar(upto){const ss=sections();let o=`<rect x="20" y="776" width="358" height="62" rx="16" fill="#111"/><rect x="16" y="770" width="358" height="62" rx="16" fill="#a56e47" stroke="#111" stroke-width="4"/><text x="195" y="763" text-anchor="middle" font-family="Lilita One,system-ui" font-size="14" letter-spacing="1.5" fill="#fff" opacity=".85">DEINE AUSZEICHNUNGEN</text>`;
  const n=ss.length;for(let i=0;i<n;i++){const x=195+(i-(n-1)/2)*(n<=3?90:68),s=ss[i];
    if(s&&i<=upto){const e=evalTheme(s.t);if(e.award){const aw=g(x,801,.36,A.awards[s.t][e.gold?"g":"n"]);o+=i===upto?`<g class="eslot">${aw}</g>`:aw;continue;}}
    o+=`<circle cx="${x}" cy="801" r="20" fill="#7a4e30" stroke="#111" stroke-width="2.5" stroke-dasharray="4 4"/>`;}
  return o;}
SCREENS.evalTheme=()=>{const ss=sections(),s=ss[st.evalIdx],e=evalTheme(s.t),mx=maxOf(s),th=THEMES[s.t];
  const keys=e.base,A_=ans(s.t);
  let sv=`<rect width="390" height="844" fill="#14143a"/>`+A.sky+topbar(true);
  sv+=`<rect x="24" y="117" width="302" height="44" rx="22" fill="#111"/><rect x="20" y="112" width="302" height="44" rx="22" fill="#ffd23f" stroke="#111" stroke-width="3.5"/>${g(48,136,.3,A.icons[s.t])}<text x="74" y="141" font-family="Lilita One,system-ui" font-size="14" letter-spacing=".5" fill="#111">${esc(th.name.toUpperCase())}</text><rect x="258" y="120" width="54" height="28" rx="14" fill="#fff" stroke="#111" stroke-width="3"/><text x="285" y="140" text-anchor="middle" font-family="Lilita One,system-ui" font-size="16">${st.evalIdx+1} / ${ss.length}</text>`;
  sv+=`<rect x="31" y="222" width="334" height="372" rx="22" fill="#111"/><rect x="26" y="214" width="334" height="372" rx="22" fill="#a56e47" stroke="#111" stroke-width="4"/><rect x="38" y="226" width="310" height="348" rx="14" fill="#c98d62" stroke="#111" stroke-width="3"/>`;
  if(e.award){sv+=`<g class="ebanner"><g transform="rotate(-2 195 626)"><rect x="50" y="598" width="290" height="56" rx="18" fill="#111" transform="translate(5 6)"/><rect x="50" y="598" width="290" height="56" rx="18" fill="#ffd23f" stroke="#111" stroke-width="4"/><text x="195" y="635" text-anchor="middle" font-family="Lilita One,system-ui" font-size="${e.keys.length?26:19}" fill="#111">${e.keys.length?`${e.hit} von ${keys.length} Schlüsseln!`:"100 %! Goldene Auszeichnung"}</text></g></g>`
     +`<circle class="eglow" cx="195" cy="706" r="50" fill="#ffe27a" opacity=".35" filter="url(#neon)"/>`+`<g class="eaward" data-gold="${e.gold?1:0}">${g(195,706,.58,A.awards[s.t][e.gold?"g":"n"])}</g>`;}
  else sv+=`<g class="ebanner"><g transform="rotate(-2 195 640)"><rect x="40" y="606" width="310" height="62" rx="18" fill="#111" transform="translate(5 6)"/><rect x="40" y="606" width="310" height="62" rx="18" fill="#fff" stroke="#111" stroke-width="4"/><text x="195" y="637" text-anchor="middle" font-family="Lilita One,system-ui" font-size="${e.keys.length?26:19}" fill="#111">${e.keys.length?`${e.hit} von ${keys.length} Schlüsseln`:`${e.hit} von ${keys.length} Punkten auf Maximum`}</text><text x="195" y="656" text-anchor="middle" font-family="DM Sans,system-ui" font-size="13" font-weight="700" fill="#111">${e.keys.length?`Noch ${keys.length-e.hit} ${keys.length-e.hit===1?"fehlt":"fehlen"} bis zur Auszeichnung`:"Keine Schlüssel hier: bei 100 % gibt es Gold"}</text></g></g>`;
  sv+=leisteBar(st.evalIdx);
  // Liste (V1): erst Schlüsselpunkte (Schlüssel), dann übrige Punkte (Sterne)
  let gr="",y=12;
  const row=(qi,isKey)=>{const on=A_[qi]===mx;const w=wrapTxt(s.items[qi][0],206,13,3);const n=w.lines.length;const hh={1:42,2:54,3:68}[n]||68;const cy=y+(hh-6)/2;
    gr+=`<g class="erow"><rect x="8" y="${y}" width="294" height="${hh-6}" rx="12" fill="${on?"#fff6c2":"#b98258"}" stroke="#111" stroke-width="${on?2.5:2}" opacity="${on?1:.8}"/>`;
    gr+=`<g class="eico" data-on="${on?1:0}">`+(isKey?`<g transform="translate(38 ${cy}) scale(.59)">${keyIcon(0,0,on).replace(/<circle cx="0" cy="-38"[^>]*\/><path d="M0 -33 V-22"[^>]*\/>/,"")}</g>`:`<polygon points="${starPts(38,cy,13,5.5)}" fill="${on?"#ffd23f":"#9a9ab5"}" stroke="#111" stroke-width="2.5" stroke-linejoin="round"/>`)+`</g>`;
    w.lines.forEach((l,k)=>gr+=`<text x="70" y="${(cy+5+(k-(n-1)/2)*15).toFixed(1)}" font-family="DM Sans,system-ui" font-size="${Math.min(13,w.f).toFixed(1)}" font-weight="700" fill="${on?"#111":"#3a2a20"}" opacity="${on?1:.7}">${esc(l)}</text>`);
    gr+=`</g>`;y+=hh;};
  const others=s.items.map((_,i)=>i).filter(i=>!s.items[i][1]);
  if(e.keys.length){e.keys.forEach(qi=>row(qi,true));
    if(others.length){y+=4;gr+=`<text x="155" y="${y+12}" text-anchor="middle" font-family="Lilita One,system-ui" font-size="13" letter-spacing="1.5" fill="#3a2a20" opacity=".8">WEITERE PUNKTE</text><path d="M20 ${y+7} H95 M215 ${y+7} H290" stroke="#3a2a20" stroke-width="2" opacity=".4"/>`;y+=24;others.forEach(qi=>row(qi,false));}}
  else others.forEach(qi=>row(qi,false));
  const gh=Math.max(348,y+30);
  let h=svg(sv)+`<div class="keyboard"><svg width="310" height="${gh}" viewBox="0 0 310 ${gh}">${A.defs}${gr}</svg></div>`;
  if(gh>348)h+=`<div class="kfade"></div><div class="scrollhint">↓ scrollen · ${s.items.length} Punkte</div>`;
  const nextAct=st.evalIdx<ss.length-1?"st.evalIdx++;render()":"go('door')";
  if(e.award)h+=`<button class="mini" style="right:16px;left:auto;top:700px;background:#7be07b" onclick="${nextAct}">WEITER ›</button>`;
  else h+=`<div style="position:absolute;left:60px;top:684px;width:270px">${btn("WEITER","big green",nextAct)}</div>`;
  if(st.evalIdx>0)h+=backBtn("st.evalIdx--;render()",332,112);
  return h;};
function earnedList(){return sections().map(s=>{const e=evalTheme(s.t);return {t:s.t,...e,hasKeys:e.keys.length>0};});}
function keyStats(){const E=earnedList().filter(e=>e.hasKeys);const k=E.filter(e=>e.award).length;return {k,n:E.length,all:k===E.length};}
function doorSVG(open){const E=earnedList();const n=E.length;let s=`<rect width="390" height="844" fill="#14143a"/>`+A.sky;
  if(open){s+=`<ellipse cx="195" cy="360" rx="190" ry="270" fill="#ffd23f" opacity=".45" filter="url(#neon)"/><path d="M70 640 V230 Q70 110 195 110 Q320 110 320 230 V640Z" fill="#fff6c2" stroke="#111" stroke-width="6"/><path d="M70 640 V230 Q70 140 130 118 L150 140 V610Z" fill="#c98d56" stroke="#111" stroke-width="5"/>`;return s;}
  s+=`<path d="M64 650 V230 Q64 104 195 104 Q326 104 326 230 V650Z" fill="#9aa0b4" stroke="#111" stroke-width="6"/><path d="M80 640 V234 Q80 124 195 124 Q310 124 310 234 V640Z" fill="#c98d56" stroke="#111" stroke-width="5"/>`;
  for(let x=110;x<300;x+=40)s+=`<path d="M${x} 140 V640" stroke="#8a5a38" stroke-width="2" opacity=".5"/>`;
  s+=`<text x="195" y="170" text-anchor="middle" font-family="Lilita One" font-size="26" fill="#ffd23f" stroke="#111" stroke-width="5" paint-order="stroke">LEVEL ${st.level}</text>`;
  E.forEach((e,i)=>{const cols=n<=3?n:3;const r=Math.floor(i/cols),c=i%cols;const rowN=Math.min(cols,n-r*cols);const x=195+(c-(rowN-1)/2)*80,y=250+r*130;
    s+=g(x,y-48,.32,A.icons[e.t])+`<circle cx="${x}" cy="${y}" r="30" fill="#6b6f80" stroke="#111" stroke-width="4"/>`;
    if(!e.hasKeys){s=s.replace(`<circle cx="${x}" cy="${y}" r="30" fill="#6b6f80" stroke="#111" stroke-width="4"/>`,"");
      s+=e.award?`<circle cx="${x}" cy="${y}" r="34" fill="#ffe27a" opacity=".4" filter="url(#neon)"/>`+g(x,y,.42,A.awards[e.t].g):`<circle cx="${x}" cy="${y}" r="30" fill="#8a5a38" stroke="#111" stroke-width="3" stroke-dasharray="6 5"/><text x="${x}" y="${y+5}" text-anchor="middle" font-family="Lilita One,system-ui" font-size="15" fill="#fff" opacity=".9">${pct(e.t)} %</text>`;return;}
    if(e.award) s+=g(x,y-14,.62,A.keys[e.t][e.gold?"g":"n"]);else s+=`<circle cx="${x}" cy="${y-6}" r="8" fill="#111"/><path d="M${x-5} ${y} L${x+5} ${y} L${x+3} ${y+14} L${x-3} ${y+14}Z" fill="#111"/>`;});
  s+=`<rect x="248" y="440" width="62" height="18" rx="9" fill="#ffd23f" stroke="#111" stroke-width="4"/>`;
  return s;}
SCREENS.door=()=>{const K=keyStats(),k=K.k,all=K.all,E={length:K.n};
  let h=svg(doorSVG(false)+topbar(true));
  h+=`<div class="countpill" style="top:560px">${k} von ${E.length} Schlüsseln${all?"!":""}</div>`;
  if(all) h+=`<div style="position:absolute;left:45px;top:690px;width:300px">${btn("TÜR ÖFFNEN","big yellow","go('doorOpen')")}</div>`;
  else h+=`<button class="mini" style="right:14px;left:auto;top:720px;background:#7be07b" onclick="go('doorClosed')">WEITER ›</button>`;
  return h;};
function endButtons(shareLabel){return `<div class="endbtns">${btn("ERFOLG TEILEN","big pink","openShare()")}<div class="sub">${shareLabel}</div><div class="row">${btn("HAUPTMENÜ","yellow","resetAll()")}${btn("WALL OF WESTIE","green","openWall()")}</div></div>`;}
SCREENS.doorOpen=()=>svg(doorSVG(true)+topbar(true))+`<div class="congrats"><b>BOAH!</b><br>Glückwunsch!<br>Du hast alle Schlüssel in Level ${st.level} geschafft.<br><small>Zeit, mit deiner Lehrkraft über das nächste Level zu sprechen!</small></div>`+endButtons("Bild mit Abzeichen und Schlüsseln");
SCREENS.doorClosed=()=>{const K=keyStats(),k=K.k,E={length:K.n};return svg(doorSVG(false)+topbar(true))+`<div class="countpill" style="top:560px">${k} von ${E.length} Schlüsseln</div>`+endButtons(k?"Bild: so viel kann ich schon":"Noch kein Schlüssel, aber dein Sticker geht immer");};
// ---------- Level 4 ----------
function toolFill(t,cx,cy,sc,p,uid){const [t0,t1]=A.toolBounds[t];const top=cy+t0*sc,bot=cy+t1*sc,hh=bot-top,fy=bot-hh*p/100;
  let o=`<g opacity=".3" filter="url(#sil)">${g(cx,cy,sc,A.tools[t])}</g><clipPath id="cf${uid}"><rect class="tclip" data-bot="${bot}" data-fy="${fy}" x="${cx-90}" y="${fy}" width="180" height="${bot-fy+14}"/></clipPath>`;
  if(p>=100) o+=`<circle class="tglow" cx="${cx}" cy="${cy}" r="${80*sc}" fill="#ffe27a" opacity=".55" filter="url(#neon)"/>`;
  o+=`<g clip-path="url(#cf${uid})">${g(cx,cy,sc,A.tools[t])}</g>`;const ly=bot-hh*.2;
  o+=`<path d="M${cx-74} ${ly} H${cx+78}" stroke="#e8365d" stroke-width="3" stroke-dasharray="7 6"/><text x="${cx-74}" y="${ly-5}" font-family="DM Sans" font-weight="800" font-size="10" fill="#ff9db5">20 %</text>`;return o;}
function priceTag(cx,cy,rot,p,t){const th=THEMES[t],got=p>=20,gold=p>=100;const d="M-56 -46 L56 -46 L68 -22 V50 Q68 60 58 60 H-52 Q-64 60 -64 50 V-22 Z";
  return `<g transform="translate(${cx} ${cy}) rotate(${rot})"><path d="M0 -62 V-48" stroke="#bbb" stroke-width="3"/><path d="${d}" fill="#111" transform="translate(5 6)"/><path d="${d}" fill="${gold?"url(#lgG)":got?"#fff6d6":"#e0e3ee"}" stroke="#111" stroke-width="4"/><circle cx="0" cy="-30" r="7" fill="#2c2c40" stroke="#111" stroke-width="3"/><text x="2" y="14" text-anchor="middle" font-family="Lilita One" font-size="36" fill="${gold?"#fff":got?th.col:"#8a92ad"}" stroke="#111" stroke-width="6" paint-order="stroke" class="ppct">${p} %</text><text x="2" y="35" text-anchor="middle" font-family="Lilita One" font-size="12" fill="#111">${got?th.award:"???"}</text><text x="2" y="50" text-anchor="middle" font-family="DM Sans" font-weight="800" font-size="8" letter-spacing="1" fill="#111" opacity=".65">${gold?"GOLD":got?th.name.toUpperCase().replace("&","UND"):"NOCH ZU SCHWACH"}</text></g>`;}
function peg(w,h){let o=`<rect width="${w}" height="${h}" fill="#2c2c40"/>`;for(let y=20;y<h;y+=34)for(let x=20;x<w;x+=34)o+=`<circle cx="${x}" cy="${y}" r="3.5" fill="#454560"/>`;return o;}
SCREENS.tools=()=>{const ts=["t1","t2","t3"],P=ts.map(pct),own=P.filter(p=>p>=20).length,allGold=P.every(p=>p>=100);
  let s=peg(390,844)+lvBadge(46,66,.58)+`<text x="222" y="70" text-anchor="middle" font-family="Lilita One" font-size="26" fill="#fff">Deine Werkzeuge</text><text x="222" y="96" text-anchor="middle" font-family="DM Sans" font-weight="800" font-size="13" letter-spacing="2" fill="#ffd23f">LEVEL 4 · ${st.role.toUpperCase()}</text>`;
  ts.forEach((t,i)=>{const y=[220,372,524][i];s+=`<path d="M98 ${y-90} V${y-64}" stroke="#bbb" stroke-width="3"/><circle cx="98" cy="${y-94}" r="6" fill="#d8d8e6" stroke="#111" stroke-width="3"/>`+`<g class="tool" data-p="${P[i]}">`+toolFill(t,98,y,1,P[i],i)+`</g><g class="ptag" data-i="${i}">`+priceTag(272,y,[-4,3,-3][i],P[i],t)+`</g>`;});
  let h=svg(s)+`<div class="countpill" style="top:622px">${allGold?"3 VON 3 · ALLES IN GOLD!":own+" VON 3 WERKZEUGEN"}</div>`;
  if(allGold) h+=`<div class="tiny dark" style="top:684px">DA WARTET NOCH WAS AUF DICH …</div><div style="position:absolute;left:45px;top:724px;width:300px">${btn("WEITER","big yellow","go('legend')")}</div>`;
  else h+=`<div class="tiny dark" style="top:684px">AB 20 % GEHÖRT DIR DAS WERKZEUG</div><div class="endbtns" style="top:712px"><div class="row">${btn("HAUPTMENÜ","white","resetAll()")}${btn("WALL OF WESTIE","pink","openWall()")}</div>${btn("ERFOLG TEILEN","green","openShare()")}</div>`;
  return h;};
SCREENS.legend=()=>{let s=`<rect width="390" height="844" fill="#14143a"/>`+A.sky+`<circle cx="195" cy="300" r="140" fill="#ffd23f" opacity=".18" filter="url(#neon)"/>`+lvBadge(46,66,.58);
  s+=`<text x="222" y="62" text-anchor="middle" font-family="DM Sans" font-weight="800" font-size="13" letter-spacing="3" fill="#ffd23f">NEUE AUSZEICHNUNG</text><text x="222" y="96" text-anchor="middle" font-family="Lilita One" font-size="26" fill="#fff">WOW. EINFACH WOW.</text>`+g(195,300,1.45,A.legend);
  s+=`<text x="195" y="476" text-anchor="middle" font-family="Lilita One" font-size="24" fill="#fff">100 % in Level 4</text>`+["t1","t2","t3"].map((t,i)=>`<circle cx="${115+i*80}" cy="560" r="34" fill="#ffe27a" opacity=".4" filter="url(#neon)"/>`+g(115+i*80,560,.42,A.tools[t])).join("");
  return svg(s)+endButtons("Die Lehrplan-Legende teilen");};
// ---------- Wall ----------
const SAMPLE=[["Swingtopf","LEADER",2],["SlotKing","LEADER",1],["Anchor","FOLLOWER",2],["TuckTuck","FOLLOWER",1],["Westie","FOLLOWER",4],["Funkfox","FOLLOWER",3],["Triple","LEADER",3],["Rolling","LEADER",3],["Sugar","FOLLOWER",2],["Tanzbär","LEADER",1],["Pause","FOLLOWER",4],["Whip","FOLLOWER",3],["Groove","LEADER",2],["Blues","FOLLOWER",3],["Pendel","LEADER",2],["Jazzhand","FOLLOWER",1]];
const WALL=SAMPLE.map((s,i)=>({name:s[0],role:s[1],lvl:s[2],idx:i%8,x:68+(i%3)*120+((i*37)%20),y:180+Math.floor(i/3)*150+((i*53)%40),rot:((i*29)%24)-12,sc:.75+((i*17)%4)/10}));
function openWall(){st.wallFrom=st.screen;if(!st.sticker)go("wallInput");else if(st.quizzesDone>st.stickerQuiz){st.dialog="wallChoice";render();}else go("wall");}
function wallSVG(own){const rows=Math.ceil(WALL.length/3);const hh=Math.max(H,260+rows*150+(own?200:0)+120);let s=`<rect width="390" height="${hh}" fill="#1c1c3a"/>`;
  for(let y=0;y<hh;y+=40)for(let x=(y/40)%2?0:-30;x<390;x+=60)s+=`<rect x="${x}" y="${y}" width="58" height="38" fill="none" stroke="#2c2c50" stroke-width="2"/>`;
  WALL.forEach((w,i)=>s+=`<g transform="translate(${w.x} ${w.y}) rotate(${w.rot}) scale(${w.sc})">${stickerSVG(w.idx,w.name,w.role,w.lvl).replace(/id="cst/g,'id="w'+i+'cst').replace(/url\(#cst/g,'url(#w'+i+'cst')}</g>`);
  if(own){const y=own.slot;s+=`<circle cx="${own.x}" cy="${y}" r="80" fill="#ffd23f" opacity=".35" filter="url(#neon)"/><g transform="translate(${own.x} ${y}) rotate(-9) scale(1)">${stickerSVG(own.idx,own.name,own.role,own.lvl).replace(/id="cst/g,'id="owncst').replace(/url\(#cst/g,'url(#owncst')}</g><g transform="translate(${own.x+60} ${y-70}) rotate(-4)"><rect x="-38" y="-14" width="76" height="28" rx="14" fill="#ffd23f" stroke="#111" stroke-width="3.5"/><text x="0" y="6" text-anchor="middle" font-family="Lilita One" font-size="16" fill="#111">DU!</text></g>`;}
  return {s,hh};}
SCREENS.wallView=()=>{const {s,hh}=wallSVG(null);return `<div class="scroll">${svg(s+`<text x="222" y="56" text-anchor="middle" font-family="Lilita One" font-size="28" fill="#fff">WALL OF WESTIE</text><text x="222" y="82" text-anchor="middle" font-family="DM Sans" font-weight="800" font-size="13" letter-spacing="2" fill="#ffd23f">NUR ANSEHEN</text>`,W,hh)}<div class="wallnote" style="top:${hh-150}px">Dein eigener Sticker kommt nach dem Quiz dazu.</div><div style="position:absolute;left:45px;top:${hh-110}px;width:300px">${btn("ZURÜCK ZUM START","big yellow","resetAll()")}</div></div>`+backBtn("resetAll()");};
SCREENS.wallInput=()=>{const d=st.wallDraft;const lvl=st.level||1,role=(st.role||"follower").toUpperCase();
  let s=A.sky.replace('<rect','<rect')+`<text x="222" y="56" text-anchor="middle" font-family="Lilita One" font-size="28" fill="#fff">WALL OF WESTIE</text><text x="222" y="84" text-anchor="middle" font-family="DM Sans" font-weight="800" font-size="14" letter-spacing="2" fill="#ffd23f">VEREWIGE DICH!</text>`;
  s+=`<ellipse cx="195" cy="430" rx="140" ry="140" fill="#ff7eb6" opacity=".25" filter="url(#neon)"/><g transform="translate(195 430) scale(2)">${stickerSVG(d.idx,d.name||"Dein Name",role,lvl)}</g>`;
  let h=svg(s)+backBtn("go(st.wallFrom||'start')");
  h+=`<div class="lbl" style="top:112px">DEIN NAME AUF DER WAND</div><input class="name" maxlength="12" value="${esc(d.name)}" placeholder="Nickname" oninput="st.wallDraft.name=this.value;document.getElementById('cnt').textContent=this.value.length+' / 12';updSticker()"><span id="cnt" class="cnt">${d.name.length} / 12</span>`;
  h+=`<div class="lbl" style="top:236px">STICKER WÄHLEN</div><button class="round arrow" style="left:20px;top:405px" onclick="st.wallDraft.idx=(st.wallDraft.idx+7)%8;render()">‹</button><button class="round arrow" style="right:20px;top:405px" onclick="st.wallDraft.idx=(st.wallDraft.idx+1)%8;render()">›</button>`;
  h+=`<div class="tiny dark" style="top:640px">${d.idx+1} / 8 · mit den Pfeilen weiterblättern</div><div style="position:absolute;left:45px;top:690px;width:300px">${btn("STICKER ERSTELLEN","big pink","if(st.wallDraft.name.trim())go('wallPreview');else alert('Bitte gib einen Namen ein.')")}</div><div class="tiny dark" style="top:770px">Auf dem Sticker stehen nur Name, Rolle und Level.</div>`;
  return h;};
function updSticker(){/* Live-Vorschau des Namens */const g_=document.querySelector("svg.bg g[transform^='translate(195 430)']");if(g_){const d=st.wallDraft;g_.innerHTML=stickerSVG(d.idx,d.name||"Dein Name",(st.role||"follower").toUpperCase(),st.level||1);}}
SCREENS.wallPreview=()=>{const d=st.wallDraft;let s=A.sky+`<text x="195" y="70" text-anchor="middle" font-family="Lilita One" font-size="30" fill="#fff">DEIN STICKER</text><text x="195" y="98" text-anchor="middle" font-family="DM Sans" font-weight="800" font-size="13" letter-spacing="2" fill="#ffd23f">SO KLEBT ER AN DER WAND</text><ellipse cx="195" cy="380" rx="160" ry="160" fill="#ffd23f" opacity=".25" filter="url(#neon)"/><g transform="translate(195 380) rotate(-6) scale(2.4)">${stickerSVG(d.idx,d.name,(st.role||"follower").toUpperCase(),st.level||1)}</g>`;
  return svg(s)+`<div class="tiny dark" style="top:600px">Name, Rolle und Level, mehr sehen andere nicht.</div><div style="position:absolute;left:45px;top:650px;width:300px">${btn("AUF DIE WAND KLEBEN","big green","stick()")}${btn("NOCH ÄNDERN","white","go('wallInput')","margin-top:16px")}</div>`;};
function stick(){const d=st.wallDraft;FX.newSticker={old:st.sticker?Object.assign({},st.sticker):null};const rows=Math.ceil(WALL.length/3);const slot=st.sticker?st.sticker.slot:260+rows*150;st.sticker={name:d.name.trim(),idx:d.idx,role:(st.role||"follower").toUpperCase(),lvl:st.level||1,x:st.sticker?st.sticker.x:250,slot};st.stickerQuiz=st.quizzesDone;go("wall");
  if(st.stickerShareFlag){setTimeout(()=>{if(st.screen==="wall"){st.stickerShareFlag=false;go("stickerShare");}},2400);}}
SCREENS.wall=()=>{const {s,hh}=wallSVG(st.sticker);setTimeout(()=>{const sc=document.querySelector(".scroll");if(sc)sc.scrollTop=sc.scrollHeight;},50);
  return `<div class="scroll">${svg(s+`<text x="195" y="56" text-anchor="middle" font-family="Lilita One" font-size="28" fill="#fff">WALL OF WESTIE</text><text x="195" y="82" text-anchor="middle" font-family="DM Sans" font-weight="800" font-size="13" letter-spacing="2" fill="#ffd23f">HIER HÄNGEN ALLE WESTIES</text>`,W,hh)}${st.stickerShareFlag?"":`<div class="endbtns" style="top:${hh-90}px"><div class="row">${btn("HAUPTMENÜ","yellow","resetAll()")}${btn("TEILEN","pink","openShare()")}</div></div>`}</div>${st.stickerShareFlag?`<div class="toast">Gleich geht's zum Teilen …</div>`:""}`;};
// ---------- Teilen ----------
function openShare(){if(st.screen!=="shareMenu")st.shareFrom=st.screen;go("shareMenu",{share:{kind:null,sel:null,style:0}});}
function shareItems(){if(st.level===4)return ["t1","t2","t3"].map(t=>({t,p:pct(t),ok:pct(t)>=20}));return earnedList().map(e=>({t:e.t,ok:e.award,gold:e.gold}));}
SCREENS.shareMenu=()=>{const it=shareItems(),any=it.some(x=>x.ok),L4=st.level===4,legend=L4&&it.every(x=>x.p>=100);
  const cards=[["sticker","MEIN STICKER","Dein Platz an der Wall of Westie","#7be07b",true]];
  if(legend)cards.push(["legend","LEHRPLAN-LEGENDE","Deine Extra-Auszeichnung für 100 %","url",true]);
  cards.push(["all",L4?"GANZE WERKZEUGKISTE":"ALLE SCHLÜSSEL",L4?"Alle 3 Werkzeuge mit ihrer Stärke":"Alle erreichten Schlüssel in einem Bild","#ff7eb6",any]);
  cards.push(["one",L4?"EIN WERKZEUG":"EINEN SCHLÜSSEL",L4?"Nur dein Lieblingswerkzeug im Rampenlicht":"Eine einzelne Auszeichnung aussuchen","#5ec2ff",any]);
  let h=svg(A.sky)+backBtn("go(st.shareFrom||'start')")+`<div class="hdr">TEILEN<small>WAS MÖCHTEST DU TEILEN?</small></div><div class="cards">`;
  h+=cards.map(([k,t,sub,c,ok])=>`<button class="card ${ok?"":"locked"}" style="background:${c==="url"?"linear-gradient(135deg,#fff3a6,#ffd23f 40%,#e8a317 70%,#fff0a0)":c}" ${ok?`onclick="shareChoose('${k}')"`:""}><b>${t}</b><span>${ok?sub:"Noch nicht erreicht"}</span></button>`).join("");
  return h+`</div><div class="tiny dark" style="top:790px">${L4?"Nur Werkzeuge ab 20 % können geteilt werden.":"Schlüssel-Bilder gibt es nur für erreichte Schlüssel."}</div>`;};
function shareChoose(k){if(k==="sticker"){if(st.sticker)go("stickerShare");else{st.stickerShareFlag=true;st.wallFrom="shareMenu";go("wallInput");}return;}
  st.share.kind=k;st.share.style=0;if(k==="one")go("shareSelect");else go("shareStyle");}
SCREENS.shareSelect=()=>{const it=shareItems();if(st.share.sel==null)st.share.sel=it.findIndex(x=>x.ok);
  let h=svg(A.sky)+backBtn("go('shareMenu')")+`<div class="hdr">${st.level===4?"WELCHES WERKZEUG?":"WELCHER SCHLÜSSEL?"}<small>EINS AUSSUCHEN</small></div><div class="cards">`;
  h+=it.map((x,i)=>{const th=THEMES[x.t];const ic=st.level===4?A.tools[x.t]:A.awards[x.t][x.gold?"g":"n"];
    return `<button class="row-sel ${x.ok?"":"locked"} ${st.share.sel===i?"sel":""}" ${x.ok?`onclick="st.share.sel=${i};render()"`:""}><svg width="64" height="64" viewBox="-50 -50 100 100">${g(0,0,st.level===4?.6:.85,ic)}</svg><span><b>${x.ok?th.award:"???"}</b><small>${esc(th.name)}${st.level===4?" · "+x.p+" %":""}</small></span>${st.share.sel===i?"<i>✓</i>":""}</button>`;}).join("");
  return h+`</div><div style="position:absolute;left:45px;top:720px;width:300px">${btn("WEITER","big green","go('shareStyle')")}</div>`;};
const STYLES={all:["WESTIE-PASS","TÜR-POSTER"],one:["WESTIE-PASS","STRAHLEND"],allL4:["WERKBANK","PODEST"],oneL4:["WERKBANK","STRAHLEND"],legend:["WERKBANK","STRAHLEND"]};
function styleNames(){const k=st.share.kind;if(k==="legend")return STYLES.legend;return STYLES[k+(st.level===4?"L4":"")];}
function shareSVG(style){const k=st.share.kind,L4=st.level===4,role=(st.role||"").toUpperCase(),it=shareItems();const dark=style===1;
  let s=dark?`<rect width="400" height="500" fill="#14143a"/><circle cx="200" cy="240" r="230" fill="#a98bff" opacity=".25"/>`:(L4?peg(400,500):`<rect width="400" height="500" fill="#ff7eb6"/><rect x="40" y="26" width="320" height="440" rx="24" fill="#111"/><rect x="34" y="20" width="320" height="440" rx="24" fill="#fff4d6" stroke="#111" stroke-width="5"/><path d="M34 44 Q34 20 58 20 H330 Q354 20 354 44 V78 H34Z" fill="#5ec2ff" stroke="#111" stroke-width="5"/><text x="194" y="62" text-anchor="middle" font-family="Lilita One" font-size="30" letter-spacing="3" fill="#111">WESTIE-PASS</text>`);
  const tc=(dark||L4)?"#fff":"#111";const head=(t,y)=>`<text x="200" y="${y}" text-anchor="middle" font-family="Lilita One" font-size="30" fill="${tc}">${t}</text>`;
  const sub=`<text x="200" y="${(!dark&&!L4)?118:78}" text-anchor="middle" font-family="DM Sans" font-weight="800" font-size="12" letter-spacing="3" fill="${(!dark&&!L4)?"#555":"#ffd23f"}">LEVEL ${st.level} · ${role}</text>`;
  if(k==="legend"){s+=head("LEHRPLAN-LEGENDE",50)+sub+g(200,230,dark?1.4:1.05,A.legend);if(!dark)["t1","t2","t3"].forEach((t,i)=>s+=g(72+i*128,400,.45,A.tools[t])+`<text x="${72+i*128}" y="455" text-anchor="middle" font-family="Lilita One" font-size="20" fill="#ffd23f">100 %</text>`);else s+=`<text x="200" y="420" text-anchor="middle" font-family="Lilita One" font-size="40" fill="#ffd23f">100 % LEVEL 4</text>`;}
  else if(L4){const sel=k==="one"?[it[st.share.sel]]:it;s+=head(k==="one"?"MEIN WERKZEUG":"MEINE WERKZEUGKISTE",50)+sub;
    if(k==="one"){const x=sel[0];s+=toolFill(x.t,200,220,1.5,x.p,"s1").replace(/<path d="M[^"]*" stroke="#e8365d"[^>]*\/><text[^>]*>20 %<\/text>/,"")+`<text x="200" y="400" text-anchor="middle" font-family="Lilita One" font-size="56" fill="${THEMES[x.t].col}" stroke="#111" stroke-width="7" paint-order="stroke">${x.p} %</text><text x="200" y="436" text-anchor="middle" font-family="Lilita One" font-size="22" fill="#fff">${THEMES[x.t].award}</text>`;}
    else sel.forEach((x,i)=>{const cx=72+i*128;s+=(dark?`<rect x="${cx-40}" y="${420-x.p*2.2}" width="80" height="${Math.max(30,x.p*2.2)}" rx="10" fill="${x.ok?THEMES[x.t].col:"#7b829c"}" stroke="#111" stroke-width="4"/>`:"")+toolFill(x.t,cx,dark?Math.min(330,380-x.p*2.2):220,.8,x.p,"k"+i).replace(/<path d="M[^"]*" stroke="#e8365d"[^>]*\/><text[^>]*>20 %<\/text>/,"")+`<text x="${cx}" y="${dark?452:350}" text-anchor="middle" font-family="Lilita One" font-size="26" fill="${x.ok?THEMES[x.t].col:"#9aa3bd"}" stroke="#111" stroke-width="5" paint-order="stroke">${x.p} %</text><text x="${cx}" y="${dark?474:376}" text-anchor="middle" font-family="Lilita One" font-size="12" fill="#fff">${x.ok?THEMES[x.t].award:"???"}</text>`;});}
  else{const ok=it.filter(x=>x.ok);const sel=k==="one"?[it[st.share.sel]]:ok;const KS=keyStats();const all=KS.all;
    s+=(dark?head(k==="one"?"MEINE AUSZEICHNUNG":(all?"GESCHAFFT!":"SO VIEL KANN ICH SCHON"),k==="one"?96:54):`<text x="194" y="${k==="one"?160:150}" text-anchor="middle" font-family="Lilita One" font-size="26" fill="#ff7eb6" stroke="#111" stroke-width="5" paint-order="stroke">${k==="one"?THEMES[sel[0].t].award:(all?"ALLE SCHLÜSSEL!":KS.k+" VON "+KS.n+" SCHLÜSSELN")}</text>`)+sub;
    if(k==="one"){const x=sel[0];s+=g(200,dark?250:280,dark?1.5:1.2,A.awards[x.t][x.gold?"g":"n"])+g(dark?290:290,dark?400:390,.8,A.keys[x.t][x.gold?"g":"n"],90);if(dark)s+=`<text x="200" y="${dark?150:0}" text-anchor="middle" font-family="Lilita One" font-size="30" fill="#ffd23f">${THEMES[x.t].award.toUpperCase()}</text>`;}
    else sel.forEach((x,i)=>{const n=sel.length,cx=200+(i-(n-1)/2)*Math.min(110,300/Math.max(1,n));s+=g(cx,250,.75,A.awards[x.t][x.gold?"g":"n"])+g(cx,370,.6,A.keys[x.t][x.gold?"g":"n"]);});}
  s+=`<text x="200" y="490" text-anchor="middle" font-family="DM Sans" font-weight="700" font-size="10" letter-spacing="1" fill="${(dark||L4)?"#fff":"#111"}" opacity=".6">WCS LEVELCHECK · INOFFIZIELLER SELBSTTEST</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500">${A.defs}${s}</svg>`;}
SCREENS.shareStyle=()=>{const nm=styleNames();const k=st.share.kind;const title=k==="legend"?"LEHRPLAN-LEGENDE":k==="all"?(st.level===4?"GANZE WERKZEUGKISTE":"ALLE SCHLÜSSEL"):THEMES[shareItems()[st.share.sel].t].award.toUpperCase();
  let h=svg(A.sky)+backBtn(k==="one"?"go('shareSelect')":"go('shareMenu')")+`<div class="hdr">STIL WÄHLEN<small>${esc(title)}</small></div>`;
  h+=[0,1].map(i=>`<button class="thumb ${st.share.style===i?"sel":""}" style="left:${8+i*190}px" onclick="st.share.style=${i};render()">${shareSVG(i).replace('width="400" height="500"','width="184" height="230"')}<b>${nm[i]}</b></button>`).join("");
  return h+`<div class="tiny dark" style="top:448px">Tippe ein Bild an, um es auszuwählen.</div><div style="position:absolute;left:45px;top:690px;width:300px">${btn("SPEICHERN","big pink","saveImg(shareSVG(st.share.style))")}</div><div class="tiny dark" style="top:776px">Das Bild landet in deinen Downloads, bereit zum Teilen.</div>`;};
function stickerShareSVG(){const s=st.sticker;return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500">${A.defs}<rect width="400" height="500" fill="#14143a"/>${A.sky.replace(/<rect width="390" height="844"[^>]*>/,"")}<text x="200" y="70" text-anchor="middle" font-family="Lilita One" font-size="40" fill="#fff">VEREWIGT!</text><text x="200" y="98" text-anchor="middle" font-family="DM Sans" font-weight="800" font-size="12" letter-spacing="2" fill="#ffd23f">ICH BIN AUF DER WALL OF WESTIE</text><g transform="translate(200 270) rotate(-6) scale(2.3)">${stickerSVG(s.idx,s.name,s.role,s.lvl)}</g><text x="200" y="460" text-anchor="middle" font-family="Lilita One" font-size="18" letter-spacing="2" fill="#fff">WEST COAST SWING</text><text x="200" y="488" text-anchor="middle" font-family="DM Sans" font-weight="700" font-size="10" letter-spacing="1" fill="#fff" opacity=".6">WCS LEVELCHECK · INOFFIZIELLER SELBSTTEST</text></svg>`;}
SCREENS.stickerShare=()=>svg(A.sky)+backBtn("go('shareMenu')")+`<div class="hdr">STICKER TEILEN<small>DEIN BILD</small></div><div class="bigthumb">${stickerShareSVG().replace('width="400" height="500"','width="300" height="375"')}</div><div style="position:absolute;left:45px;top:690px;width:300px">${btn("SPEICHERN","big pink","saveImg(stickerShareSVG())")}</div><div class="tiny dark" style="top:776px">Das Bild landet in deinen Downloads, bereit zum Teilen.</div>`;
let DL=null;try{window.claude&&claude.use("downloads").then(d=>DL=d).catch(()=>{});}catch(e){}
// Bild vorab erzeugen (beim Öffnen des Screens), damit Speichern/Teilen sofort im Tipp passiert
const _blobs=new Map();
// Schriften für gespeicherte Bilder: ein Bild aus SVG kann keine Webschriften nachladen,
// deshalb holen wir Lilita One und DM Sans einmal von Google Fonts und betten sie als Daten ein.
let _fontCSS=null;
function fontCSS(){if(_fontCSS)return _fontCSS;
  const toData=u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.onerror=rej;fr.readAsDataURL(b);}));
  const job=fetch("https://fonts.googleapis.com/css2?family=Lilita+One&family=DM+Sans:wght@700;800&display=block").then(r=>{if(!r.ok)throw 0;return r.text();})
    .then(css=>{const blocks=css.split(/(?=\/\*)/).filter(b=>/\/\*\s*latin(-ext)?\s*\*\//.test(b)&&/@font-face/.test(b));
      const urls=[...new Set(blocks.join("").match(/https:[^)'"]+\.woff2/g)||[])];
      return Promise.all(urls.map(u=>toData(u).then(d=>[u,d]))).then(pairs=>{let out=blocks.join("\n");for(const [u,d] of pairs)out=out.split(u).join(d);return out.replace(/\/\*[^*]*\*\//g,"");});});
  const timeout=new Promise(res=>setTimeout(()=>res(""),5000));
  _fontCSS=Promise.race([job,timeout]).catch(()=>"").then(css=>{if(!css)_fontCSS=null;return css||"";});
  return _fontCSS;}
function withFonts(svgStr,css){if(!css)return svgStr;const i=svgStr.indexOf(">")+1;return svgStr.slice(0,i)+`<style>${css}</style>`+svgStr.slice(i);}
function makeBlob(svgStr){if(_blobs.has(svgStr))return _blobs.get(svgStr);
  const p=fontCSS().then(css=>new Promise((res,rej)=>{const src=withFonts(svgStr,css);const img=new Image();img.onload=()=>{const c=document.createElement("canvas");c.width=1080;c.height=1350;c.getContext("2d").drawImage(img,0,0,1080,1350);c.toBlob(b=>b?res(b):rej(new Error("blob")),"image/png");};img.onerror=()=>rej(new Error("img"));img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(src);}));
  p.catch(()=>_blobs.delete(svgStr));_blobs.set(svgStr,p);if(_blobs.size>6)_blobs.delete(_blobs.keys().next().value);return p;}
async function deliverImg(b){if(!DL){toast("Speichern ist hier nicht verfügbar");return;}try{await DL.save({filename:"wcs-levelcheck.png",data:b});toast("Gespeichert!");}catch(e){toast(e&&e.code==="declined"?"Nicht gespeichert":"Speichern ist hier nicht verfügbar");}}
function saveImg(svgStr){makeBlob(svgStr).then(deliverImg).catch(()=>toast("Bild konnte nicht erstellt werden"));}
function unbusy(){document.querySelectorAll("#app .hit[data-busy]").forEach(e=>{delete e.dataset.busy;e.classList.remove("pressed");});}
function toast(t){unbusy();document.querySelectorAll("#app .toast.tmp").forEach(e=>e.remove());const d=document.createElement("div");d.className="toast tmp";d.textContent=t;$app().appendChild(d);setTimeout(()=>d.remove(),1600);}
// ---------- VFX: Funken an fertigen Themen ----------
const VFX={raf:0,parts:[],emit:[]};
const REDUCED=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const SPARK_D=(()=>{const k=.28;return `M0 -1 L${k} ${-k} L1 0 L${k} ${k} L0 1 L${-k} ${k} L-1 0 L${-k} ${-k}Z`;})();
const rnd=(a,b)=>a+Math.random()*(b-a);
function burst(e,t){const n=3+Math.floor(Math.random()*3);let end=t;
  for(let i=0;i<n;i++){const a=rnd(0,Math.PI*2),r=rnd(48,82),life=rnd(1100,1700),delay=rnd(0,650);
    e.parts.push({x:e.cx+Math.cos(a)*r,y:e.cy+Math.sin(a)*r*.9,size:rnd(6,11),rot:rnd(-20,20),spin:rnd(-40,40),born:t+delay,life});end=Math.max(end,t+delay+life);}
  e.next=t+rnd(800,1200);}
function vfxFrame(t){const g_=document.getElementById("vfx");if(!g_){VFX.raf=0;return;}
  let out="";for(const e of VFX.emit){if(t>=e.next)burst(e,t);
    e.parts=e.parts.filter(p=>t<p.born+p.life);
    for(const p of e.parts){const u=(t-p.born)/p.life;if(u<0)continue;
      const grow=Math.min(1,u/.35),sc=p.size*(1-Math.pow(1-grow,3));      // 0 → volle Größe (ease-out)
      const op=u<.5?1:1-(u-.5)/.5;                                           // ab Lebensmitte ausfaden
      out+=`<path d="${SPARK_D}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(p.rot+p.spin*u).toFixed(1)}) scale(${sc.toFixed(2)})" fill="#fff" stroke="#111" stroke-width="${(2/Math.max(sc,.01)).toFixed(3)}" stroke-linejoin="round" opacity="${op.toFixed(2)}"/>`;}}
  g_.innerHTML=out;VFX.raf=requestAnimationFrame(vfxFrame);}
function startVFX(){cancelAnimationFrame(VFX.raf);VFX.raf=0;const g_=document.getElementById("vfx");if(!g_)return;
  const R=A.rooms[roomKey()];VFX.emit=R.items.filter(it=>themeDone(it.t)).map(it=>({cx:it.cx,cy:it.cy,parts:[],next:0,t:it.t}));
  if(!VFX.emit.length)return;
  if(REDUCED){g_.innerHTML=VFX.emit.map(e=>[[-62,-48,9],[66,-16,7],[-50,52,6]].map(([dx,dy,z])=>`<path d="${SPARK_D}" transform="translate(${e.cx+dx} ${e.cy+dy}) scale(${z})" fill="#fff" stroke="#111" stroke-width="${2/z}" stroke-linejoin="round"/>`).join("")).join("");return;}
  const now=performance.now();VFX.emit.forEach(e=>e.next=now+rnd(0,400)+((st.celeb&&!st.celeb[e.t])?1250:0));VFX.raf=requestAnimationFrame(vfxFrame);}
// ---------- Render ----------
function render(){let h=(SCREENS[st.screen]||SCREENS.start)();
  if(st.dialog==="wallChoice")h+=dialog("Alt oder neu?","Du hast seit deinem letzten Sticker ein Quiz abgeschlossen. Der neue ersetzt den alten an derselben Stelle.",[["ZUR WAND","#ffd23f","go('wall')"],["NEUEN STICKER KLEBEN","#ff7eb6","go('wallInput')"]]);
  if(st.dialog==="samsung")h+=samsungDlg();
  if(st.toast)h+=`<div class="toast">${st.toast}</div>`;
  $app().innerHTML=h;startVFX();if(st.screen==='confirm')startLvFx();else{cancelAnimationFrame(LVF.raf);}
  const fxScr=st.screen==="door"&&keyStats().all?"big":(st.screen==="doorClosed"&&keyStats().k>0?"small":null);
  if(fxScr&&st.doorFxShown!==st.screen){st.doorFxShown=st.screen;setTimeout(()=>startDoorFx(fxScr==="big"),60);}
  if(!fxScr)st.doorFxShown=null;afterRender();}
// ---------- Hinweis für Samsung Internet (färbt im Dunkelmodus um, nicht erkennbar) ----------
const IS_SAMSUNG=/SamsungBrowser/i.test(navigator.userAgent||"");
function samsungDlg(){return `<div class="scrim dark"></div><div class="dialog"><div class="dt">Komische Farben?</div><div class="ds">Samsung Internet färbt Seiten im Dunkelmodus automatisch um. Das kann die App leider nicht erkennen.<br><br>Für die richtigen Farben: Stell dein Handy auf den hellen Modus oder schalte den dunklen Modus in Samsung Internet aus.</div><label class="dchk"><input type="checkbox" id="samsungNo"> Nicht mehr anzeigen</label><button class="pill" style="background:#ffd23f" onclick="samsungOk()">VERSTANDEN</button></div>`;}
function samsungOk(){const c=document.getElementById("samsungNo");if(c&&c.checked){try{localStorage.setItem("wcsNoSamsungHint","1");}catch(e){}}st.dialog=null;render();}
(function(){if(!IS_SAMSUNG)return;let off=false;try{off=localStorage.getItem("wcsNoSamsungHint")==="1";}catch(e){}if(!off&&st.screen==="start"&&!st.dialog)st.dialog="samsung";})();
function fit(){const s=Math.min(window.innerWidth/390,window.innerHeight/844);document.getElementById("app").style.transform=`scale(${s})`;if(typeof fxFit==="function")fxFit();document.getElementById("wrap").style.width=390*s+"px";document.getElementById("wrap").style.height=844*s+"px";}
window.addEventListener("resize",fit);
try{Promise.all([document.fonts.load('20px "Lilita One"'),document.fonts.load('800 10px "DM Sans"')]).then(()=>{FONTS_OK=document.fonts.check('20px "Lilita One"');for(const k in _stkCache)delete _stkCache[k];render();});}catch(e){}

// ---------- Impressum & Hinweise ----------
SCREENS.impressum=()=>{let h=svg(`<rect width="390" height="844" fill="#14143a"/>`+A.sky);
  h+=`<div class="imp"><div class="impt">IMPRESSUM<small>&amp; HINWEISE</small></div>
  <div class="impc">
   <h3>Ein Fanprojekt</h3><p>Der WCS Levelcheck ist ein inoffizielles Fanprojekt. Er steht in keiner Verbindung zu Berlin loves WCS und ersetzt keine Einschätzung durch deine Lehrkraft.</p>
   <h3>Woher die Quiz-Inhalte kommen</h3><p>Die Fragen beruhen auf den Level-Checklisten (Level 1 bis 3) und der Kursinhaltsliste (Level 4) von Berlin loves WCS, zu finden auf berlin-loves-wcs.de. Sie wurden sinngemäß übernommen und können vom aktuellen Original abweichen.</p>
   <p class="impd">Ausgelesen: Dezember 2026</p>
   <h3>Mit KI erstellt</h3><p>Die gesamte Anwendung wurde mit Hilfe von KI erstellt, sowohl der Code als auch die Grafiken.</p>
   <p class="impd" style="background:#fff;margin-top:14px">Version: §VERSION§</p>
  </div></div>`;
  h+=backBtn("go('start')");
  return h;};
