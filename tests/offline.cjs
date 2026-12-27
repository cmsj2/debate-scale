const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const path = require('node:path')
async function main(){
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined})
  try {
    for (const width of [320,360,1024]){
      const page = await browser.newPage({viewport:{width,height:780},hasTouch:true,offline:true})
      const errors = []
      page.on('pageerror',e=>errors.push(e.message))
      page.on('request',r=>{if(/^https?:/.test(r.url())) errors.push(r.url())})
      await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
      for (const [input,expected] of [['2,000 J','标准爆砖'],['100 J','普通人'],['6e70 J','超宇宙结构']]){
        await page.fill('#perfInput',input)
        await page.tap('#btnEvaluate')
        const actual = await page.innerText('#resultTier')
        console.log(width,input,actual)
        assert.equal(actual.trim(),expected)
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      }
      await page.close()
      assert.deepEqual(errors,[])
    }
  } finally {await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
