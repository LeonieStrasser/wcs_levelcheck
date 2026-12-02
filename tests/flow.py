import pathlib
URL=(pathlib.Path(__file__).resolve().parent.parent/"index.html").as_uri()
FONT=(pathlib.Path(__file__).resolve().parent/"ab.ttf").as_uri()
import asyncio
from playwright.async_api import async_playwright
async def clickSel(pg,sel,idx=0):
    bb=await pg.evaluate(f"(()=>{{const e=document.querySelectorAll({sel!r})[{idx}];if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}})()")
    if not bb: raise Exception("nf "+sel)
    await pg.mouse.click(bb[0],bb[1])
async def clickHit(pg,label):
    bb=await pg.evaluate(f"(()=>{{const e=[...document.querySelectorAll('.hit')].find(h=>h.getAttribute('aria-label')=={label!r});if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}})()")
    if not bb: raise Exception("nohit "+label)
    await pg.mouse.click(bb[0],bb[1])
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":390,"height":844}); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        pg.on("console",lambda msg:errs.append("console:"+msg.text) if msg.type in("error","warning") else None)
        await pg.route("**fonts.googleapis.com**",lambda r:r.fulfill(body="",content_type="text/css"))
        await pg.goto(""+URL+""); await pg.wait_for_timeout(400)
        scr=lambda: pg.evaluate("st.screen")
        await pg.mouse.click(95,450); await pg.wait_for_timeout(500)
        await clickHit(pg,"Yes, als leader tanzen"); await pg.wait_for_timeout(600); print(await scr())
        await clickHit(pg,"Level 1"); await pg.wait_for_timeout(900); print(await scr(), await pg.evaluate("st.level"))
        await clickHit(pg,"Start Quiz"); await pg.wait_for_timeout(600); print(await scr())
        themes=await pg.evaluate("sections().map(s=>s.t)")
        for t in themes:
            await pg.evaluate(f"openTheme('{t}')"); await pg.wait_for_timeout(400)
            n=await pg.evaluate(f"sec('{t}').items.length")
            for q in range(n):
                nv=await pg.evaluate("[...document.querySelectorAll('#qsvg [data-ans]')].filter(g=>g.getAttribute('display')!=='none').length"); k=q%nv if q<n-1 else nv-1
                await clickSel(pg,f'#qsvg [data-ans="{k}"]'); await pg.wait_for_timeout(420)
            print(t, await scr(), await pg.evaluate(f"themeDone('{t}')"))
            if await scr()=="room": await pg.wait_for_timeout(1300)
        await pg.wait_for_timeout(2600); await pg.screenshot(path="/tmp/flow_wine.png"); print(await scr())
        await clickHit(pg,"Weiter"); await pg.wait_for_timeout(2500); print(await scr())
        await pg.screenshot(path="/tmp/flow_eval.png")
        for i in range(5):
            if await scr()!="evalTheme": break
            await pg.evaluate("document.querySelector('.mini, .pill.big')&&document.querySelector('.mini, .pill.big').click()"); await pg.wait_for_timeout(1800)
        print(await scr()); await pg.screenshot(path="/tmp/flow_door.png")
        print("ERR",errs); await b.close()
asyncio.run(m())
