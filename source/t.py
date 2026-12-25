import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await b.new_page(viewport={'width':400,'height':860},device_scale_factor=1.5)
        errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)))
        pg.on('console',lambda m: errs.append('console:'+m.text) if m.type=='error' else None)
        await pg.goto('file:///home/claude/app/www/index.html')
        await pg.screenshot(path='s1.png')
        await pg.evaluate("go('learn')"); await pg.screenshot(path='s2.png')
        for i in range(15): await pg.evaluate("learnNext()")
        await pg.screenshot(path='s3.png')
        # answer quiz correctly
        for i in range(40):
            done=await pg.evaluate("!L || L.qi>=L.quiz.length || !CUR")
            r=await pg.evaluate("""(()=>{const it=CUR.it; if(it.t==='n') ansArt(it.art); else if(it.t==='v') ansAuxOnly(auxOf(it.pf)); else reveal(); return document.querySelector('#fb .btn')?1:0})()""")
            await pg.evaluate("CUR.cb(true)")
            if await pg.evaluate("!document.querySelector('#qc')"): break
        await pg.screenshot(path='s4.png')
        # make due today and review
        await pg.evaluate("Object.values(S.cards).forEach(c=>c.due=today());save();go('review')")
        await pg.screenshot(path='s5.png')
        # answer one typed wrong to see feedback
        await pg.evaluate("""(()=>{ if(CUR.mode!=='type'){ansArt(CUR.it.art==='der'?'die':'der')} else {document.querySelector('#a1').value='die xx'; ansType()} })()""")
        await pg.screenshot(path='s6.png',full_page=True)
        await pg.evaluate("go('drill')"); await pg.screenshot(path='s7.png')
        await pg.evaluate("drillAns('den')"); await pg.screenshot(path='s8.png')
        await pg.evaluate("go('stats')"); await pg.screenshot(path='s9.png',full_page=True)
        await pg.evaluate("go('words')"); await pg.screenshot(path='s10.png')
        await pg.evaluate("go('detail','n:Krankenhaus:das')"); await pg.screenshot(path='s11.png')
        await pg.evaluate("go('settings')"); await pg.screenshot(path='s12.png',full_page=True)
        await pg.evaluate("go('test')"); await pg.evaluate("testQ()"); await pg.screenshot(path='s13.png')
        await pg.evaluate("go('errors')"); await pg.screenshot(path='s14.png')
        print('ERR',errs)
        await b.close()
asyncio.run(main())
