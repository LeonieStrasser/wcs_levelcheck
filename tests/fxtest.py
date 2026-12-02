import pathlib
URL=(pathlib.Path(__file__).resolve().parent.parent/"index.html").as_uri()
FONT=(pathlib.Path(__file__).resolve().parent/"ab.ttf").as_uri()
import asyncio,sys
from playwright.async_api import async_playwright
from PIL import Image
# (name, js, [times ms])
STEPS=[
 ("start","go('start')",[300,1500]),
 ("bubble","st.bubble='leader';render()",[60,200,500]),
 ("level","go('level',{role:'leader',bubble:null})",[300,1600]),
 ("room","go('room',{level:3,role:'follower',answers:{}})",[300]),
 ("quiz","openTheme('fig')",[300]),
 ("tap","CLICK",[40,140,260]),
 ("quizNext","WAIT",[200,500]),
 ("roomDone","st.answers.fig=Array(18).fill(3);st.answers.styling=Array(9).fill(3);go('room')",[100,350,600,900,1500]),
 ("wine","st.answers={fig:Array(18).fill(3),styling:Array(9).fill(3),tech:Array(18).fill(3),music:Array(7).fill(3),social:[2,2,2]};go('wine')",[100,900,1800,2600]),
 ("wineHalf","st.answers={fig:Array(18).fill(2),styling:Array(9).fill(1),tech:Array(18).fill(2),music:Array(7).fill(1),social:[2,1,2]};go('evalTheme',{evalIdx:0});go('wine')",[200,1500,2400]),
 ("eval","st.answers={fig:Array(18).fill(3),styling:Array(9).fill(3),tech:Array(18).fill(3),music:Array(7).fill(3),social:[2,2,2]};go('evalTheme',{evalIdx:0})",[100,400,900,1500,2300]),
 ("eval2","st.answers.tech=Array(18).fill(1);st.evalIdx=2;render()",[300,1300]),
 ("door","st.answers.tech=Array(18).fill(3);go('door')",[600]),
 ("turn","doorTurn()",[100,350,700,1000]),
 ("doorOpen","WAIT",[400,700,1000,1400,2400]),
 ("tools","go('tools',{level:4,answers:{t1:Array(10).fill(3),t2:Array(7).fill(2),t3:Array(5).fill(0)}})",[200,700,1200,2500]),
 ("toolsGold","st.answers={t1:Array(10).fill(3),t2:Array(7).fill(3),t3:Array(5).fill(3)};go('wine');go('tools')",[1000,2500,3500]),
 ("legend","go('legend')",[100,500,900,1300,2600]),
 ("wallInput","st.level=3;st.wallDraft.name='Lola';go('wallInput')",[300]),
 ("wobble","st.wallDraft.idx=5;render()",[80,250]),
 ("typing","document.querySelector('.name2').value='Lolas';document.querySelector('.name2').dispatchEvent(new Event('input'))",[60,200]),
 ("wall","st.wallDraft.name='Lolas';stick()",[200,600,900,1300]),
 ("wallReplace","st.wallDraft.name='Neu';st.wallDraft.idx=1;stick()",[400,800,1300,1700]),
 ("share","openShare();shareChoose('all')",[300]),
 ("save","fxSave()",[30,250]),
]
async def m():
    only=sys.argv[1:] 
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":390,"height":844}); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        pg.on("console",lambda msg:errs.append("console:"+msg.text) if msg.type=="error" else None)
        await pg.route("**fonts.googleapis.com**",lambda r:r.fulfill(body="",content_type="text/css"))
        await pg.goto(""+URL+""); await pg.wait_for_timeout(400)
        for name,js,times in STEPS:
            if js=="CLICK":
                bb=await pg.evaluate("(()=>{const r=document.querySelector('#qsvg [data-ans=\"3\"]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
                await pg.mouse.click(bb[0],bb[1])
            elif js!="WAIT":
                try: await pg.evaluate(js)
                except Exception as e: errs.append(name+": "+str(e))
            shots=[];t=0
            for tm in times:
                await pg.wait_for_timeout(tm-t);t=tm
                f=f"/tmp/fx_{name}_{tm}.png";await pg.screenshot(path=f);shots.append(f)
            if only and name not in only: continue
            W=Image.new("RGB",(390*len(shots),844))
            for i,f in enumerate(shots):W.paste(Image.open(f),(i*390,0))
            W.save(f"/tmp/sheet_{name}.png")
        print("ERRORS:",errs)
        await b.close()
asyncio.run(m())
