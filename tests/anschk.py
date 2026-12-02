import pathlib
URL=(pathlib.Path(__file__).resolve().parent.parent/"index.html").as_uri()
FONT=(pathlib.Path(__file__).resolve().parent/"ab.ttf").as_uri()
import asyncio,json,sys
from playwright.async_api import async_playwright
CASES=[("1F","fig"),("1F","tech"),("1F","social"),("2F","social"),("3F","styling"),("3F","tech"),("3F","music"),("3F","social"),("4","t1"),("4","t2"),("4","t3")]
JS="""(()=>{const out=[];const q=Q[st.theme];document.querySelectorAll('#qsvg [data-ans]').forEach(g_=>{if(g_.getAttribute('display')==='none')return;const b=+g_.dataset.ans;
 const texts=[...g_.querySelectorAll('text')];const fs=texts.length?+texts[0].getAttribute('font-size'):0;
 let worst=1e9,info='';
 for(const t of texts){const bb=t.getBBox();const y=+t.getAttribute('y'),f=+t.getAttribute('font-size');const y0=y-f*.72,y1=y+f*.18;
   if(q.kind==='grid'){const cm=q.shapes[b].shape.match(/cx="([\\d.]+)" cy="([\\d.]+)"/);const cx=+cm[1],cy=+cm[2]-2,r=66;
     for(const yy of [y0,y1])for(const xx of [bb.x,bb.x+bb.width]){const d=r-Math.hypot(xx-cx,yy-cy);if(d<worst){worst=d;info='circle';}}
     const starB=cy-30+6.2;if(b>0){const d=y0-starB;if(d<worst){worst=d;info='stars';}}}
   else{const L=b===3||b===2||b===1?(-133+22*(b-1)+8.6):-165+14;const icon=g_.querySelector('g[transform="translate(138 0)"]');const R=icon?119:(st.theme==='tech'?152:155);
     const dl=bb.x-L,dr=R-(bb.x+bb.width);if(dl<worst){worst=dl;info='left(star)';}if(dr<worst){worst=dr;info='right';}
     const dv=Math.min(y0+30,30-y1);if(dv<worst){worst=dv;info='vert';}}}
 out.push({b,fs,lines:texts.length/ (q.ans[b].attrs.length),worst:Math.round(worst*10)/10,info,txt:texts.map(t=>t.textContent).filter((v,i,a)=>a.indexOf(v)===i).join(' | ')});});return out;})()"""
async def m():
    font = sys.argv[1] if len(sys.argv)>1 else "proxy"
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":390,"height":844}); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.route("**/fonts.googleapis.com/**",lambda r:r.fulfill(body="",content_type="text/css"))
        await pg.goto(""+URL+""); await pg.wait_for_timeout(300)
        if font=="proxy":
            await pg.add_style_tag(content='@font-face{font-family:"Lilita One";src:url('+FONT+')}')
            await pg.evaluate("document.fonts.load('20px \"Lilita One\"').then(()=>__setFonts(true))"); await pg.wait_for_timeout(300)
        bad=0
        for i,(k,t) in enumerate(CASES):
            lvl=4 if k=="4" else int(k[0]); role="leader" if k.endswith("L") else "follower"
            await pg.evaluate(f"go('room',{{role:'{role}',level:{lvl},answers:{{}}}});go('quiz',{{theme:'{t}',qi:0}})")
            await pg.wait_for_timeout(500)
            r=await pg.evaluate(JS)
            for x in r:
                flag="  <-- ZU ENG" if x['worst']<3 else ""
                if flag: bad+=1
                print(f"{k:3}{t:8} B{x['b']} fs{x['fs']:5} {x['txt'][:40]:40} Abstand {x['worst']:6} ({x['info']}){flag}")
            await pg.screenshot(path=f"/tmp/ans_{k}_{t}.png",clip={"x":0,"y":424,"width":390,"height":420})
        print("ZU ENG:",bad, errs); await b.close()
asyncio.run(m())
