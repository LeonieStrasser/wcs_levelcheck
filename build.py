import datetime as _dt
try:
    from zoneinfo import ZoneInfo as _Z; _now=_dt.datetime.now(_Z("Europe/Berlin"))
except Exception:
    _now=_dt.datetime.now()
VERSION=_now.strftime("%d.%m.%Y %H:%M")
import json
import os
ROOT=os.path.dirname(os.path.abspath(__file__))
SRC=os.path.join(ROOT,"src")
A=open(os.path.join(SRC,"assets.json")).read().replace("</","<\\/")
C=open(os.path.join(SRC,"content.js")).read()
QT=open(os.path.join(SRC,"qtpl.json")).read().replace("</","<\\/")
MKT=open(os.path.join(SRC,"mkt.json")).read().replace("</","<\\/")
FIGS=open(os.path.join(SRC,"figs.json")).read().replace("</","<\\/")

import re as _re
def fixL3(t,dy=-8):
    out=[];pos=0
    for m in _re.finditer(r"M-44\.0 -28\.0Q-44\.0 -42\.0",t):
        if m.start()<pos: continue
        end=t.find(">3<",m.start())
        if end<0 or end-m.start()>6000: continue
        end2=t.find(">3<",end+3); end=end2+3 if 0<end2-end<400 else end+3
        seg=t[m.start():end]
        seg=_re.sub(r'(<text x=\\?"-?\d+\\?" y=\\?")(-?\d+)(\\?")',lambda q:q.group(1)+str(int(q.group(2))+dy)+q.group(3),seg)
        out.append(t[pos:m.start()]);out.append(seg);pos=end
    out.append(t[pos:]);return "".join(out)
A=fixL3(A);MKT=fixL3(MKT)
S2=open(os.path.join(SRC,"screens2.js")).read()
FXJ=open(os.path.join(SRC,"fx.js")).read()
WJ=open(os.path.join(SRC,"wall.js")).read()
FIT=open(os.path.join(SRC,"fit.js")).read()
J=open(os.path.join(SRC,"app.js")).read()
CSS='''
/* VOICE: verspielt, Sticker-Pop
   IDEA: Tanzschul-Spielhalle als Handy-App
   PICTURE: Mockup-Grafiken der Screens
   COLOUR and TYPE: Levelfarben pink/blau/violett/grün, Lilita One + DM Sans
   LAYOUT: fester 390x844-Screen, skaliert aufs Gerät */
:root{color-scheme:light dark}input,button,textarea,select{color-scheme:light}@media (prefers-color-scheme:dark){html,body{background:#14143a}}*{box-sizing:border-box}html,body{margin:0;height:100%;background:#14143a;overflow:hidden}
body{display:flex;align-items:center;justify-content:center;font-family:"DM Sans",system-ui,sans-serif}
#wrap{position:relative;overflow:hidden}
#app{position:absolute;left:0;top:0;width:390px;height:844px;transform-origin:0 0;overflow:hidden;background:#fff4d6;color:#111}
.bg{position:absolute;left:0;top:0;display:block}
.hit{position:absolute;cursor:pointer;border-radius:30px}
.hit,.hit:active{background:transparent;-webkit-tap-highlight-color:transparent}
*{-webkit-tap-highlight-color:transparent}
button{font-family:"Lilita One",system-ui;cursor:pointer;color:#111}
.pill{position:relative;display:flex;align-items:center;justify-content:center;width:100%;min-height:52px;border:4px solid #111;border-radius:30px;background:#fff;font-size:17px;letter-spacing:.5px;box-shadow:5px 6px 0 #111;padding:6px 40px 6px 18px}
.pill:active{transform:translate(3px,4px);box-shadow:2px 2px 0 #111}
.pill .chev{position:absolute;right:16px;font-size:30px;line-height:1;top:50%;transform:translateY(-55%)}
.pill.big{min-height:62px;font-size:24px}
.yellow{background:#ffd23f}.pink{background:#ff7eb6}.green{background:#7be07b}.white{background:#fff}
.round{position:absolute;width:44px;height:44px;border-radius:50%;border:4px solid #111;background:#fff;font-size:26px;line-height:1;box-shadow:3px 4px 0 #111;display:flex;align-items:center;justify-content:center;padding:0 0 3px}
.round.sm{width:36px;height:36px;font-size:16px}
.round.arrow{background:#ffd23f}
.round.xi{z-index:6;background:none;border:none;box-shadow:none;padding:0;width:48px;height:48px}.round.xi.sm{width:42px;height:42px}.round.xi img{width:100%;height:100%;display:block;pointer-events:none}.round.xi:active{outline:none;transform:scale(.92)}
.mini{position:absolute;height:34px;padding:0 16px;border:3px solid #111;border-radius:18px;font-size:14px;letter-spacing:1px;box-shadow:3px 4px 0 #111}
.hint{position:absolute;left:40px;top:712px;width:310px;height:54px;border:4px solid #111;border-radius:28px;background:#fff;font-family:"Lilita One";font-size:18px;display:flex;align-items:center;justify-content:center;transform:rotate(-2deg);box-shadow:5px 6px 0 #111}
.foot{position:absolute;left:0;right:0;top:820px;text-align:center;font-size:10.5px;font-weight:700;letter-spacing:1px;opacity:.7}.imgb{position:absolute;background:none;border:0;padding:0;margin:0;cursor:pointer;transition:transform .12s}.imgb img{display:block;width:100%;height:auto;pointer-events:none}button.imgb:not(.tipb):active{transform:scale(.96)}.tipb span{position:absolute;left:0;right:0;top:51%;transform:translateY(-50%) rotate(-1.7deg);text-align:center;font-family:"Lilita One",system-ui;font-size:19px;letter-spacing:.5px;color:#331a0e;pointer-events:none}
.scrim{position:absolute;inset:0}.scrim.dark{background:rgba(10,10,30,.6)}
.bubble{position:absolute;width:170px;padding:16px 10px 52px;background:#fff;border:4px solid #111;border-radius:60px 70px 60px 66px;text-align:center;font-family:"Lilita One";font-size:22px;line-height:1.1;box-shadow:5px 6px 0 #111}
.bubble b{font-size:30px;color:#ff7eb6;-webkit-text-stroke:1px #111}
.bubble .yes{position:absolute;left:41px;bottom:12px;width:88px;height:36px;border:3px solid #111;border-radius:19px;background:#7be07b;font-size:22px;box-shadow:0 4px 0 #111}
.tail{position:absolute;bottom:-20px;width:30px;height:30px;background:#fff;border-right:4px solid #111;border-bottom:4px solid #111;transform:rotate(45deg)}.tail.tl{left:24px}.tail.tr{right:24px}
.titlecard{position:absolute;left:28px;top:84px;width:330px;padding:12px 10px 10px;background:#fff;border:4px solid #111;border-radius:22px;transform:rotate(-3deg);box-shadow:6px 7px 0 #111;text-align:center}
.titlecard .t1{font-family:"Lilita One";font-size:36px;color:#ff7eb6;-webkit-text-stroke:1.5px #111;line-height:1}.titlecard .t2{font-size:11px;font-weight:800;letter-spacing:1px}
.rolechip{position:absolute;left:95px;top:214px;width:200px;height:38px;border:3.5px solid #111;border-radius:20px;font-family:"Lilita One";font-size:17px;display:flex;align-items:center;justify-content:center;box-shadow:4px 5px 0 #111;transform:rotate(-2deg)}
.tiny{position:absolute;left:20px;right:20px;text-align:center;font-size:13px;font-weight:700;opacity:.8}.tinyp{display:inline-block;background:#fff4d6;border:2.5px solid #111;border-radius:14px;padding:3px 12px}.tiny.dark{color:#fff}
.dialog{position:absolute;left:30px;right:30px;top:280px;background:#fff4d6;border:4px solid #111;border-radius:26px;padding:22px 20px;box-shadow:6px 7px 0 #111;display:grid;gap:14px;text-align:center}
.dialog .dt{font-family:"Lilita One";font-size:28px}.dchk{display:flex;align-items:center;justify-content:center;gap:10px;font-size:15px;font-weight:700;cursor:pointer}.dchk input{width:22px;height:22px;margin:0;accent-color:#ff7eb6}.dialog .ds{font-size:15px;font-weight:600}.dialog .pill{padding:6px 14px}
.chip{position:absolute;left:20px;top:112px;width:302px;height:44px;border:3.5px solid #111;border-radius:22px;display:flex;align-items:center;gap:6px;padding:0 6px 0 10px;box-shadow:4px 5px 0 #111;font-family:"Lilita One";font-size:14px;letter-spacing:.5px}
.chip span{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.chip b{background:#fff;border:3px solid #111;border-radius:14px;padding:1px 9px;font-weight:400;font-size:15px}
.qcard{position:absolute;left:28px;top:200px;width:326px;min-height:190px;border:4px solid #111;border-radius:18px;box-shadow:8px 10px 0 rgba(17,17,17,.5);padding:16px 18px;transform:rotate(-1deg)}
.qtext{background:#fff;border:3px solid #111;border-radius:8px;padding:16px 12px;font-family:"Lilita One";font-size:21px;line-height:1.15;text-align:center;border-top:5px solid #ff7eb6;border-bottom:5px solid #ff7eb6;min-height:92px;display:flex;align-items:center;justify-content:center}
.qsub{margin-top:14px;font-weight:700;font-size:16px}
.answer{position:absolute;left:30px;width:330px;height:60px;border:4px solid #111;border-radius:14px;box-shadow:5px 6px 0 #111;display:flex;align-items:center;padding:0 14px;font-size:18px;text-align:left}
.answer.sel{outline:5px solid #fff;box-shadow:5px 6px 0 #111,0 0 0 9px #111}
.answer .stars{width:78px;display:flex;gap:1px;font-style:normal}.answer .stars i{font-style:normal;color:#fff;-webkit-text-stroke:1.5px #111;font-size:20px}.answer .stars i.on{color:#ffd23f}
.answer .al{flex:1;text-align:center;line-height:1.1}
.toolbar{position:absolute;left:0;right:0;top:766px;display:flex;justify-content:center;gap:30px}
.toolbar button{width:56px;height:56px;border-radius:50%;border:3.5px solid #111;box-shadow:3px 4px 0 #111;padding:0;opacity:.7}.toolbar button.on{opacity:1}
.keylist{position:absolute;left:24px;right:24px;top:176px;max-height:278px;overflow:auto;display:grid;gap:6px}
.kl{background:rgba(255,255,255,.12);color:#fff;border:2px solid rgba(255,255,255,.3);border-radius:12px;padding:6px 10px;font-size:13.5px;font-weight:700;display:flex;gap:8px;align-items:center}
.kl.ok{background:#fff6c2;color:#111;border-color:#111}
.countpill{position:absolute;left:50px;right:50px;top:490px;background:#fff;border:3.5px solid #111;border-radius:22px;padding:8px 10px;text-align:center;font-family:"Lilita One";font-size:19px;box-shadow:4px 5px 0 #111;transform:rotate(-2deg)}
.countpill small{font-family:"DM Sans";font-size:12px;font-weight:700}
.awardname{position:absolute;left:0;right:0;text-align:center;font-family:"Lilita One";font-size:28px;color:#ffd23f;-webkit-text-stroke:1.5px #111}
.congrats{position:absolute;left:146px;right:56px;top:190px;text-align:center;font-family:"Lilita One";font-size:17px;line-height:1.15}.congrats b{font-size:34px;color:#ff7eb6;-webkit-text-stroke:1.5px #111}.congrats small{font-family:"DM Sans";font-size:13px;font-weight:700;display:block;margin-top:8px}
.endbtns{position:absolute;left:24px;right:24px;top:640px;display:grid;gap:12px}.endbtns .sub{color:#fff;text-align:center;font-size:12.5px;font-weight:700;margin-top:-4px}
.endbtns .row{display:grid;grid-template-columns:1fr 1fr;gap:12px}.endbtns .row .pill{font-size:14px;padding:6px 30px 6px 10px}
.scroll{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden}.scroll .bg{position:relative}
.wtaken{position:absolute;width:40px;height:40px;border-radius:50%;pointer-events:none;background:linear-gradient(135deg,transparent 45%,rgba(255,255,255,.8) 45%,rgba(255,255,255,.8) 55%,transparent 55%),rgba(28,28,61,.66)}.wtaken.big{left:85px;top:310px;width:220px;height:220px;background:rgba(28,28,61,.42)}
.wallwarn{position:absolute;left:28px;right:28px;top:630px;background:#ff7eb6;color:#111;border:3px solid #111;border-radius:14px;padding:6px 10px;font:800 12px/1.3 "DM Sans",system-ui,sans-serif;text-align:center;box-shadow:3px 4px 0 #111;pointer-events:none}
.wallcover{position:absolute;left:0;right:0;top:108px;background:#000;pointer-events:none;color:#fff;text-align:center;padding-top:220px;font:700 13px "DM Sans",system-ui,sans-serif;box-sizing:border-box}.wallcover span{opacity:.7}.wallcover.fade{animation:wcfade .6s ease forwards}@keyframes wcfade{to{opacity:0}}
.wallrm{position:absolute;left:95px;width:200px;height:30px;background:none;border:0;color:#fff;opacity:.65;font:700 13px "DM Sans",system-ui,sans-serif;text-decoration:underline;cursor:pointer}
.wallnote{position:absolute;left:0;right:0;text-align:center;color:#fff;font-size:13px;font-weight:700;opacity:.7}
.lbl{position:absolute;left:30px;color:#fff;font-family:"Lilita One";font-size:14px;letter-spacing:2px;opacity:.85}
.name{position:absolute;left:30px;top:138px;width:330px;height:60px;border:4px solid #111;border-radius:18px;font-family:"Lilita One";font-size:26px;padding:0 70px 0 18px;box-shadow:4px 6px 0 #111;outline:none}
.cnt{position:absolute;right:50px;top:160px;font-size:12px;font-weight:800;color:#999}
.hdr{position:absolute;left:70px;right:20px;top:38px;text-align:center;color:#fff;font-family:"Lilita One";font-size:28px;line-height:1.1}.hdr small{display:block;font-family:"DM Sans";font-weight:800;font-size:13px;letter-spacing:2px;color:#ffd23f;margin-top:6px}
.cards{position:absolute;left:30px;right:30px;top:120px;display:grid;gap:16px}
.card{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:120px;border:4.5px solid #111;border-radius:24px;box-shadow:5px 7px 0 #111;gap:4px}
.card b{font-family:"Lilita One";font-weight:400;font-size:24px}.card span{font-family:"DM Sans";font-weight:800;font-size:13px;opacity:.75}
.locked{filter:grayscale(1);opacity:.45;cursor:default}
.row-sel{display:flex;align-items:center;gap:12px;min-height:92px;background:#fff4d6;border:4px solid #111;border-radius:22px;box-shadow:4px 6px 0 #111;padding:6px 14px;text-align:left;position:relative}
.row-sel.sel{background:#ffe27a}.row-sel span{display:grid}.row-sel b{font-weight:400;font-size:22px}.row-sel small{font-family:"DM Sans";font-weight:800;font-size:12px;color:#555}.row-sel i{position:absolute;right:14px;top:10px;width:30px;height:30px;border-radius:50%;background:#7be07b;border:3px solid #111;font-style:normal;display:flex;align-items:center;justify-content:center}
.thumb{position:absolute;top:150px;width:184px;padding:0;border:none;background:none;color:#fff;display:grid;gap:10px;justify-items:center}
.thumb svg{border:4px solid #111;border-radius:16px;box-shadow:4px 5px 0 #111;display:block}.thumb.sel svg{border-color:#ffd23f;box-shadow:0 0 0 4px #ffd23f,4px 5px 0 #111}.thumb b{font-weight:400;font-size:17px;letter-spacing:2px}.thumb.sel b{color:#ffd23f}
.bigthumb{position:absolute;left:45px;top:140px}.bigthumb svg{border:4px solid #111;border-radius:16px;box-shadow:5px 6px 0 #111}
.toast{position:absolute;left:60px;right:60px;top:380px;background:#111;color:#fff;border-radius:20px;padding:14px;text-align:center;font-family:"Lilita One";font-size:20px}
.keyboard{position:absolute;left:38px;top:226px;width:310px;height:348px;overflow-y:auto;overflow-x:hidden;border-radius:14px}.keyboard svg{display:block}
.kfade{position:absolute;left:38px;top:516px;width:310px;height:58px;border-radius:0 0 14px 14px;background:linear-gradient(rgba(201,141,98,0),#c98d62);pointer-events:none}
.scrollhint{position:absolute;left:125px;width:140px;top:577px;height:20px;line-height:20px;border-radius:10px;background:#111;color:#fff;text-align:center;font-size:11px;font-weight:800;pointer-events:none}
.tpl{position:absolute;left:0;top:0;width:390px;height:844px;overflow:hidden}.tpl>svg{position:absolute;left:0;top:0}.scroll .tpl.tall{position:relative;height:2117px}
.name2{position:absolute;left:32px;top:140px;width:290px;height:56px;border:none;background:transparent;font-family:"Lilita One",system-ui;font-size:28px;padding:0 0 0 18px;color:#111;outline:none}
.lockcard{position:absolute;left:33px;width:330px;border-radius:26px;background:rgba(20,20,58,.62);display:flex;align-items:flex-end;justify-content:center;padding-bottom:12px;color:#fff;font-family:"Lilita One";font-size:16px;letter-spacing:1px}
#fx{position:absolute;left:0;top:0;width:390px;height:844px;pointer-events:none}
.hit .ring{position:absolute;left:-6px;top:-6px;border:6px solid #ffd23f;box-shadow:0 0 0 3px #111,inset 0 0 0 0 #111;opacity:0;pointer-events:none;box-sizing:border-box}
.hit.pressed .ring,.hit:active .ring{opacity:1}
.hit.pressed{background:transparent}
.pill:active,.mini:active,.round:active,.card:active,.row-sel:active,.toolbar button:active{outline:6px solid #ffd23f;outline-offset:2px}
:focus-visible{outline:4px solid #5ec2ff;outline-offset:2px}.ver{position:absolute;left:10px;top:8px;font-family:"DM Sans",system-ui;font-weight:700;font-size:10px;color:#111;opacity:.45;pointer-events:none}
.infobtn{position:absolute;right:16px;top:786px;width:28px;height:28px;border-radius:50%;border:2.5px solid #111;background:#fff;font-family:"Lilita One",system-ui;font-size:16px;line-height:1;padding:0;box-shadow:2px 3px 0 #111;opacity:.85;display:flex;align-items:center;justify-content:center}
.infobtn:active{transform:translate(2px,3px);box-shadow:0 0 0 #111}
.imp{position:absolute;left:20px;right:20px;top:92px;max-height:712px;display:flex;flex-direction:column}
.impt{font-family:"Lilita One",system-ui;font-size:30px;color:#fff;text-align:center;letter-spacing:1px;line-height:1}
.impt small{display:block;font-family:"DM Sans",system-ui;font-weight:800;font-size:13px;letter-spacing:3px;color:#ffd23f;margin-top:6px}
.impc{margin-top:18px;flex:1;overflow-y:auto;background:#fff4d6;border:4px solid #111;border-radius:20px;box-shadow:6px 7px 0 #111;padding:6px 20px 18px;color:#111}
.impc h3{font-family:"Lilita One",system-ui;font-weight:400;font-size:19px;letter-spacing:.5px;margin:16px 0 6px}
.impc p{font-size:14.5px;line-height:1.45;font-weight:600;margin:0 0 6px}
.impc .impd{display:inline-block;margin-top:4px;background:#ffd23f;border:2.5px solid #111;border-radius:12px;padding:3px 10px;font-weight:800;font-size:13px}

.lvf{transform-box:fill-box;transform-origin:50% 50%;animation:lvfl 3.2s ease-in-out infinite}
.lvf1{animation-delay:-.8s;animation-duration:3.6s}.lvf2{animation-delay:-1.7s;animation-duration:3.0s}.lvf3{animation-delay:-2.4s;animation-duration:3.4s}
@keyframes lvfl{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.hands{transform-box:fill-box;transform-origin:50% 50%;animation:hsw 3.4s ease-in-out infinite}
@keyframes hsw{0%,100%{transform:translateY(-3.6px) rotate(-2.6deg)}50%{transform:translateY(-3.6px) rotate(2.6deg)}}
.fig{transform-box:fill-box;transform-origin:50% 100%;animation:breathe 3.4s ease-in-out infinite}.fig2{animation-delay:-1.7s}
@keyframes breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.008,1.018)}}
.head{transform-box:fill-box;transform-origin:50% 100%;animation:nod 2.6s ease-in-out infinite}.fig2 .head{animation-delay:-1.1s;animation-duration:2.9s}
@keyframes nod{0%,100%{transform:rotate(0)}25%{transform:rotate(4deg)}55%{transform:rotate(-2deg)}}
.bubw{transform-box:fill-box;transform-origin:50% 100%;animation:bubw 2.6s ease-in-out infinite}.bubw2{animation-delay:-1.3s}
@keyframes bubw{0%,100%{transform:rotate(-2deg) translateY(0)}50%{transform:rotate(2deg) translateY(-3px)}}
.itmidle{transform-box:fill-box;transform-origin:50% 50%;animation:itmp 2.2s ease-in-out infinite}
@keyframes itmp{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
@media (prefers-reduced-motion:reduce){.hands{animation:none;transform:translateY(-3.6px)}.lvf,.fig,.head,.bubw,.itmidle{animation:none}}

'''
html=f'''<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark">
<title>WCS Levelcheck</title>
<link href="https://fonts.googleapis.com/css2?family=Lilita+One&family=DM+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">
<style>{CSS}</style></head><body>
<div id="wrap"><div id="app"></div></div>
<script>const A={A};const Q={QT};const MK={MKT};const FIGS={FIGS};</script>
<script>{{
{C}
{FIT}
{J}
{S2}
{FXJ}
{WJ}
window.go=go;window.tipToggle=tipToggle;window.samsungOk=samsungOk;window.lvlPick=lvlPick;window.doorTurn=doorTurn;window.fxSave=fxSave;window.st=st;window.render=render;window.resetAll=resetAll;window.openTheme=openTheme;window.answer=answer;window.openWall=openWall;window.openShare=openShare;window.shareChoose=shareChoose;window.saveImg=saveImg;window.shareSVG=shareSVG;window.stickerShareSVG=stickerShareSVG;window.stick=stick;window.updSticker=updSticker;
fit();render();
}}</script>
</body></html>'''
# (Claude-Artefakt-Version wird im Repo nicht gebraucht)
print(len(html))

# ---- Eigenständige Web-Version (ohne Claude-Schnittstellen) ----
import os
web=html
old_dl='let DL=null;try{window.claude&&claude.use("downloads").then(d=>DL=d).catch(()=>{});}catch(e){}'
old_save="""async function deliverImg(b){if(!DL){toast("Speichern ist hier nicht verfügbar");return;}try{await DL.save({filename:"wcs-levelcheck.png",data:b});toast("Gespeichert!");}catch(e){toast(e&&e.code==="declined"?"Nicht gespeichert":"Speichern ist hier nicht verfügbar");}}"""
new_save="""async function deliverImg(b){const f=new File([b],"wcs-levelcheck.png",{type:"image/png"});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:"WCS Levelcheck"});unbusy();return;}catch(e){if(e&&e.name==="AbortError"){unbusy();return;}}}
  const u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download="wcs-levelcheck.png";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);toast("Gespeichert!");}"""
assert old_dl in web and old_save in web
web=web.replace(old_dl,"").replace(old_save,new_save)

# ---- PWA: installierbare App (Manifest, Icons, Service Worker) ----
PWA_HEAD='''<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#14143a">
<link rel="icon" href="assets/icon/favicon.ico" sizes="any">
<link rel="icon" type="image/png" href="assets/icon/favicon-48.png" sizes="48x48">
<link rel="apple-touch-icon" href="assets/icon/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="WCS Levelcheck">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
'''
PWA_REG='''<script>if("serviceWorker" in navigator&&location.protocol==="https:"){addEventListener("load",()=>{navigator.serviceWorker.register("sw.js").catch(()=>{});});}</script>
'''
assert "<title>WCS Levelcheck</title>" in web and "</body></html>" in web
web=web.replace("<title>WCS Levelcheck</title>","<title>WCS Levelcheck</title>\n"+PWA_HEAD,1)
web=web.replace("</body></html>",PWA_REG+"</body></html>",1)
import json
manifest={"name":"WCS Levelcheck","short_name":"WCS Levelcheck","description":"Finde heraus, wo du im West Coast Swing stehst.",
  "lang":"de","start_url":"./","scope":"./","display":"fullscreen","display_override":["fullscreen","standalone"],"orientation":"portrait",
  "background_color":"#14143a","theme_color":"#14143a",
  "icons":[{"src":"assets/icon/icon-192.png","sizes":"192x192","type":"image/png","purpose":"any"},
           {"src":"assets/icon/icon-512.png","sizes":"512x512","type":"image/png","purpose":"any"},
           {"src":"assets/icon/icon-maskable-192.png","sizes":"192x192","type":"image/png","purpose":"maskable"},
           {"src":"assets/icon/icon-maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]}
open(os.path.join(ROOT,"manifest.webmanifest"),"w",encoding="utf-8").write(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n")
SW='''// WCS Levelcheck Service Worker – Version §VERSION§
// Immer zuerst das Netz (damit Updates sofort ankommen), Cache nur als Offline-Notfall.
const C="wcs-§VERSION§";
const CORE=["./","index.html","manifest.webmanifest","assets/icon/icon-192.png","assets/icon/icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{
  const r=e.request; if(r.method!=="GET")return;
  const u=new URL(r.url);
  const ok=u.origin===location.origin||u.hostname==="fonts.googleapis.com"||u.hostname==="fonts.gstatic.com";
  if(!ok)return;
  e.respondWith(fetch(r).then(res=>{if(res&&(res.ok||res.type==="opaque")){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));}return res;})
    .catch(()=>caches.match(r).then(m=>m||(r.mode==="navigate"?caches.match("index.html"):undefined))));
});
'''
open(os.path.join(ROOT,"sw.js"),"w",encoding="utf-8").write(SW.replace("§VERSION§",VERSION))
open(os.path.join(ROOT,"index.html"),"w",encoding="utf-8").write(web.replace("§VERSION§",VERSION))
print("web",len(web))

