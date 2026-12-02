// ===== Text einpassen mit gemessener Schriftbreite =====
const _mc=document.createElement("canvas").getContext("2d");
let FONTS_OK=false;
function tw(t,fam,fs,weight,ls){_mc.font=`${weight||400} ${fs}px ${fam}`;let w=_mc.measureText(t).width;
  if(!FONTS_OK){const f=fam.includes("Lilita")?0.5:0.62;w=t.length*fs*f;}  // Fallback ohne geladene Schrift
  return w+(ls||0)*t.length;}
function wrapMeasured(text,maxW,fs,fam,weight,ls){const words=String(text).split(/\s+/);const lines=[];let cur="";
  const fits=s=>tw(s,fam,fs,weight,ls)<=maxW;
  for(let w of words){while(!fits(w)){let k=w.length-1;while(k>2&&!fits(w.slice(0,k)+"-"))k--;const cut=w.lastIndexOf("-",k)>2?w.lastIndexOf("-",k)+1:k;
      if(cur){lines.push(cur);cur="";}lines.push(w.slice(0,cut)+(w[cut-1]==="-"?"":"-"));w=w.slice(cut);}
    const tryS=cur?cur+" "+w:w;if(fits(tryS))cur=tryS;else{lines.push(cur);cur=w;}}
  if(cur)lines.push(cur);return lines;}
function fitBlock(text,box,fsMax,fsMin,opt){opt=opt||{};const fam=opt.fam||'"Lilita One"',lh=opt.lh||1.12,ls=opt.ls||0,weight=opt.weight||400;
  for(let fs=fsMax;fs>=Math.min(fsMin,12);fs-=0.5){const lines=wrapMeasured(text,box.w,fs,fam,weight,ls*fs/(opt.lsBase||fs));const h=fs*(lines.length-1)*lh+fs*0.95;
    if(h<=box.h&&lines.length<=(opt.maxLines||9))return{lines,fs,lh:fs*lh};}
  const fs=Math.min(fsMin,12);return{lines:wrapMeasured(text,box.w,fs,fam,weight,0),fs,lh:fs*lh};}
// ---- Sticker: Layout je Form
const SHAPES=[[[-38, -9, 9], [-36, -16, 16], [-34, -20, 20], [-32, -23, 23], [-30, -25, 25], [-28, -27, 27], [-26, -29, 29], [-24, -31, 31], [-22, -32, 32], [-20, -34, 34], [-18, -35, 35], [-16, -36, 36], [-14, -36, 36], [-12, -37, 37], [-10, -37, 37], [-8, -38, 38], [-6, -38, 38], [-4, -38, 38], [-2, -38, 38], [0, -39, 39], [2, -38, 38], [4, -38, 38], [6, -38, 38], [8, -38, 38], [10, -37, 37], [12, -37, 37], [14, -36, 36], [16, -36, 36], [18, -35, 35], [20, -34, 34], [22, -32, 32], [24, -31, 31], [26, -29, 29], [28, -27, 27], [30, -25, 25], [32, -23, 23], [34, -20, 20], [36, -16, 16], [38, -9, 9]], [[-34, -31, 31], [-32, -33, 33], [-30, -34, 34], [-28, -34, 34], [-26, -34, 34], [-24, -35, 35], [-22, -35, 35], [-20, -35, 35], [-18, -35, 35], [-16, -35, 35], [-14, -35, 35], [-12, -35, 35], [-10, -35, 35], [-8, -35, 35], [-6, -35, 35], [-4, -35, 35], [-2, -35, 35], [0, -35, 35], [2, -35, 35], [4, -35, 35], [6, -35, 35], [8, -35, 35], [10, -35, 35], [12, -35, 35], [14, -35, 35], [16, -35, 35], [18, -35, 35], [20, -35, 35], [22, -35, 35], [24, -35, 35], [26, -34, 34], [28, -34, 34], [30, -34, 34], [32, -33, 33], [34, -31, 31]], [[-46, 0, 0], [-44, -2, 2], [-42, -4, 4], [-40, -6, 6], [-38, -7, 7], [-36, -10, 10], [-34, -14, 14], [-32, -32, 32], [-30, -32, 32], [-28, -32, 32], [-26, -32, 32], [-24, -32, 32], [-22, -31, 31], [-20, -32, 32], [-18, -32, 32], [-16, -33, 33], [-14, -34, 34], [-12, -35, 35], [-10, -36, 36], [-8, -37, 37], [-6, -40, 40], [-4, -42, 42], [-2, -45, 45], [0, -46, 46], [2, -45, 45], [4, -42, 42], [6, -40, 40], [8, -37, 37], [10, -36, 36], [12, -35, 35], [14, -34, 34], [16, -33, 33], [18, -32, 32], [20, -32, 32], [22, -31, 31], [24, -32, 32], [26, -32, 32], [28, -32, 32], [30, -32, 32], [32, -32, 32], [34, -14, 14], [36, -10, 10], [38, -7, 7], [40, -6, 6], [42, -4, 4], [44, -2, 2], [46, 0, 0]], [[-32, -34, 34], [-30, -34, 34], [-28, -35, 35], [-26, -35, 35], [-24, -35, 35], [-22, -35, 35], [-20, -35, 35], [-18, -35, 35], [-16, -35, 35], [-14, -35, 35], [-12, -35, 35], [-10, -35, 35], [-8, -34, 34], [-6, -34, 34], [-4, -34, 34], [-2, -34, 34], [0, -33, 33], [2, -32, 32], [4, -31, 31], [6, -30, 30], [8, -28, 28], [10, -26, 26], [12, -24, 24], [14, -22, 22], [16, -20, 20], [18, -18, 18], [20, -16, 16], [22, -15, 15], [24, -13, 13], [26, -11, 11], [28, -9, 9], [30, -7, 7], [32, -5, 5], [34, -3, 3]], [[-38, -1, 1], [-36, -6, 6], [-34, -17, 17], [-32, -19, 19], [-30, -19, 19], [-28, -20, 20], [-26, -26, 26], [-24, -29, 29], [-22, -29, 29], [-20, -29, 29], [-18, -30, 30], [-16, -32, 32], [-14, -32, 32], [-12, -33, 33], [-10, -37, 37], [-8, -37, 37], [-6, -37, 37], [-4, -36, 36], [-2, -34, 34], [0, -34, 34], [2, -34, 34], [4, -36, 36], [6, -37, 37], [8, -37, 37], [10, -37, 37], [12, -33, 33], [14, -32, 32], [16, -32, 32], [18, -30, 30], [20, -29, 29], [22, -29, 29], [24, -29, 29], [26, -26, 26], [28, -20, 20], [30, -19, 19], [32, -19, 19], [34, -17, 17], [36, -6, 6], [38, -1, 1]], [[-38, 0, 0], [-36, -7, 7], [-34, -11, 11], [-32, -14, 14], [-30, -18, 18], [-28, -21, 21], [-26, -25, 25], [-24, -28, 28], [-22, -31, 31], [-20, -32, 32], [-18, -33, 33], [-16, -34, 34], [-14, -34, 34], [-12, -34, 34], [-10, -34, 34], [-8, -34, 34], [-6, -34, 34], [-4, -34, 34], [-2, -34, 34], [0, -34, 34], [2, -34, 34], [4, -34, 34], [6, -34, 34], [8, -34, 34], [10, -34, 34], [12, -34, 34], [14, -34, 34], [16, -34, 34], [18, -33, 33], [20, -32, 32], [22, -31, 31], [24, -28, 28], [26, -25, 25], [28, -21, 21], [30, -18, 18], [32, -14, 14], [34, -11, 11], [36, -7, 7], [38, 0, 0]], [[-26, -39, 39], [-24, -43, 43], [-22, -45, 45], [-20, -47, 47], [-18, -47, 47], [-16, -48, 48], [-14, -48, 48], [-12, -48, 48], [-10, -48, 48], [-8, -49, 49], [-6, -49, 49], [-4, -49, 49], [-2, -49, 49], [0, -49, 49], [2, -49, 49], [4, -49, 49], [6, -49, 49], [8, -49, 49], [10, -48, 48], [12, -48, 48], [14, -48, 48], [16, -48, 48], [18, -47, 47], [20, -47, 47], [22, -45, 45], [24, -43, 43], [26, -39, 39]], [[-42, 1, 12], [-40, -2, 14], [-38, -4, 15], [-36, -7, 17], [-34, -10, 18], [-32, -14, 19], [-30, -18, 20], [-28, -25, 22], [-26, -33, 23], [-24, -36, 25], [-22, -38, 27], [-20, -39, 29], [-18, -39, 32], [-16, -39, 35], [-14, -39, 37], [-12, -38, 40], [-10, -38, 41], [-8, -37, 43], [-6, -37, 43], [-4, -36, 43], [-2, -35, 43], [0, -35, 43], [2, -34, 42], [4, -34, 40], [6, -33, 38], [8, -33, 37], [10, -33, 35], [12, -33, 33], [14, -34, 32], [16, -34, 31], [18, -34, 30], [20, -34, 29], [22, -34, 28], [24, -34, 27], [26, -34, 26], [28, -33, 25], [30, -32, 25], [32, -29, 24], [34, -6, 24], [36, 0, 23], [38, 5, 21], [40, 11, 18]]];
const _stkCache={};
function rowRange(rows,y0,y1){let lo=-1e9,hi=1e9,any=false;for(const [y,a,b] of rows){if(y>=y0-1&&y<=y1+1){lo=Math.max(lo,a);hi=Math.min(hi,b);any=true;}}
  if(!any||y0<rows[0][0]-1||y1>rows[rows.length-1][0]+1)return null;return [lo,hi];}
function placeLine(rows,yTop,yBot,w){const r=rowRange(rows,yTop,yBot);if(!r)return null;const lo=r[0]+w/2,hi=r[1]-w/2;if(lo>hi)return null;return Math.max(lo,Math.min(hi,0));}
function stickerLayout(idx,name,roleTxt){const key=idx+"|"+name+"|"+roleTxt+"|"+FONTS_OK;if(_stkCache[key])return _stkCache[key];
  const rows=SHAPES[idx%8];let best=null,bs=-1e9;
  for(let fs=28;fs>=4.5;fs-=0.5){if(best&&fs<best.fs-4)break;const nw=tw(name,'"Lilita One"',fs,400,0);
    for(const rs of [8.5,7.5,6.5,5.5]){const rw=tw(roleTxt,'"DM Sans"',rs,800,1);
      for(const above of [false,true])for(let d=0;d<=30;d+=1)for(const sgn of [1,-1]){const yc=sgn*d;
        const nA=fs*.74,nD=fs*.2,rA=rs*.74,rD=rs*.1,gap=3,H=nA+nD+gap+rA+rD;const top=yc-H/2;
        let nb,rb;if(!above){nb=top+nA;rb=nb+nD+gap+rA;}else{rb=top+rA;nb=rb+rD+gap+nA;}
        const nx=placeLine(rows,nb-nA,nb+nD,nw);if(nx===null)continue;const rx=placeLine(rows,rb-rA,rb+rD,rw);if(rx===null)continue;
        const sc=fs-0.12*d-(above?0.6:0)-(8.5-rs)*0.9-Math.abs(nx)*0.05;if(sc>bs){bs=sc;best={fs,rs,nb,rb,nx,rx};}}}}
  if(!best)best={fs:10,rs:6.5,nb:3,rb:15,nx:0,rx:0};
  return _stkCache[key]=best;}
window.__setFonts=(v)=>{FONTS_OK=v;for(const k in _stkCache)delete _stkCache[k];};
// ---- Text in einen Kreis einpassen (runde Antwort-Buttons): jede Zeile muss in die Sehne passen
function fitCircle(text,cx,cy,r,top,fsMax,fsMin,ls,fam){fam=fam||'"Lilita One"';ls=ls||0;
  for(let fs=fsMax;fs>=fsMin;fs-=0.5){const lsF=ls;const lh=fs*1.05;let best=null;
    for(let W=Math.floor(2*r);W>=40;W-=4){const lines=wrapMeasured(text,W,fs,fam,400,lsF);if(lines.length>3)break;
      const n=lines.length,H=fs*.95+(n-1)*lh;let yTop=Math.max(top,cy+4-H/2);const ys=lines.map((_,i)=>yTop+fs*.76+i*lh);
      const ok=lines.every((l,i)=>{const w=tw(l,fam,fs,400,lsF);const t0=ys[i]-fs*.74,b0=ys[i]+fs*.2;const dy=Math.max(Math.abs(t0-cy),Math.abs(b0-cy));if(dy>=r)return false;return w/2<=Math.sqrt(r*r-dy*dy);});
      if(ok){best={lines,fs,ys};break;}}
    if(best)return best;}
  const fs=fsMin,lines=wrapMeasured(text,2*r*.8,fs,fam,400,ls);const lh=fs*1.05,H=fs*.95+(lines.length-1)*lh,yTop=Math.max(top,cy+4-H/2);
  return {lines,fs,ys:lines.map((_,i)=>yTop+fs*.76+i*lh)};}
