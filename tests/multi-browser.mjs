import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {tests} from './multi-cases.mjs';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const [file,exe,size]=process.argv.slice(2);
const width=Number(size);
const browser=await chromium.launch({executablePath:resolve(exe),headless:true,args:['--no-sandbox','--disable-background-networking']});
const ctx=await browser.newContext({offline:true,viewport:{width,height:800},hasTouch:true,isMobile:true});
const page=await ctx.newPage(),requests=[],errors=[];
page.setDefaultTimeout(6000);
page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>requests.push(r.url().split(':')[0]));
const q=s=>page.locator(s),tap=s=>q(s).tap(),text=s=>q(s).innerText(),fill=(s,raw)=>q(s).fill(raw);
const log=(n,data)=>console.log(width,n,JSON.stringify(data));
const rows=async selector=>q(selector).evaluate(node=>Object.fromEntries([...node.querySelectorAll(':scope > dl > div > dd')].map(d=>[d.dataset.comparisonField||d.dataset.metric,d.textContent])));
const eq=assert.deepEqual;
const fits=async()=>eq(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'横向溢出');
const single=async(raw,wait=false)=>{
 await fill('#perfInput',raw);
 for(const id of ['resultJoules','resultTier','resultSource','resultMetrics','resultOneSecond','resultDetailsContent','singleRulesBody'])
    eq(await q('#'+id).textContent(),'',id+' 编辑清理');
 if(wait) await q('#resultMetrics [data-metric="energy-total"]').waitFor();
 await tap('#btnEvaluate');
 const result={raw,tier:await text('#resultTier'),energy:await text('#resultJoules'),source:await text('#resultSource'),...await rows('#resultMetrics'),...await rows('#resultOneSecond')};
 log('单条',result);await fits();return result;
};
const pair=async(side,raw)=>{
 await fill('#pairInput'+side,raw);eq(await text('#pairResult'+side),'');eq(await rows('#pairSummary'),{});
 await tap('#pairEvaluate'+side);
 const v=await rows('#pairResult'+side);log('对照'+side,{raw,...v});return v;
};
const stage=id=>'#stageCard'+id+' .stage-result',agg=()=>rows('#stageAggregate');
const setStage=async(id,t)=>{await fill('#stageInput'+id,t);eq(await text(stage(id)),'')};
const checkSummary=async(n,expected)=>{
 const obs=await agg();log(n,obs);
 for(const [k,v] of Object.entries(expected))eq(obs[k],v,n+' '+k);
 await fits();
};
try{
 await page.goto(pathToFileURL(resolve(file)).href);
 eq(await page.evaluate(()=>[navigator.onLine,location.protocol,innerWidth]),[false,'file:',width]);
 assert.match(await page.title(),/v2\.6 · 第二批/);
 log('环境',{browser:browser.version(),offline:true,hasTouch:true,title:await page.title()});
 const ids=['A01','A05','A06','P02','B01','B05','R01','C02','S01','D02','E02','C01','E01','N01','N03','N17','N22','F01','F10','O01','K01','H01'];
 const titles={D61:'单体宇宙',D62:'强单体宇宙',D64:'弱多元宇宙',D65:'多元宇宙',D66:'强多元宇宙',D67:'超多元宇宙',D68:'无限多元宇宙'};
 const detail='#assessmentStatus .setting-proof';
 const rank=id=>titles[tests[id].expected]?titles[tests[id].expected]+' · 设定参考':'';
 const check=async(sel,id)=>{
   const f=await rows(sel),e=tests[id].expected;
   eq(f['setting-rank'],rank(id)||'层级待确认',id);
   if(rank(id))assert.ok(f['setting-cell'].includes('Sheet3 '+e));
   else if(e.startsWith('L'))assert.ok(f['setting-cell'].includes('D'+e.slice(1)+' · 仅查说明'));
   else assert.match(f['setting-cell'],/未匹配/);
   const state=f['setting-state']||f.status;
   if(id==='H01'){assert.match(f.catalog,/高阶多元/);eq(f.outer,undefined);}
   if(!['R01','S01','H01'].includes(id)){
     for(const k of ['outer','inner','definition','charge','launch-at','finish','structure','setting-range','setting-proportion','setting-one'])assert.ok(f[k],id+' '+k);
     if(rank(id)){assert.match(f.note65,/n\^2 二层盒子/);assert.match(f.definition65,/D65/);}
     if(e==='D68'){eq(f.outer,'无限个');eq(f.inner,'无限个宇宙');eq(f['setting-range'],'无限大');assert.match(f.note68,/n\^3 三层盒子/);}
     if(['C02','D02'].includes(id)){eq(f.outer,id==='C02'?'七个':'十一个');assert.match(f['setting-cell'],/项目门槛推导/);}
     if(id==='B01'){eq(f.outer,'一组');eq(f.inner,'无限个宇宙');eq(f.finish,'瞬间');}
     if(id==='B05'){eq(f.charge,'蓄力3秒后');eq(f.finish,'瞬间');}
     if(id==='A05'){eq(f.charge,'长时间蓄力');eq(f.finish,'瞬间');}
     if(id==='A06'||id==='P02'){assert.ok(f['setting-proportion'].includes('1/100'));assert.match(f['affected-count'],/未知/);assert.ok(f['setting-proportion'].includes(id==='A06'?'整个集合':'单体分别'));}
     if(id==='N03'){eq(f.outer,'七个');eq(f.inner,'三个宇宙');}
     if(id==='N01'){eq(f.outer,'七个');eq(f.inner,'数量待确认');}
     if(id==='N17')assert.match(f['setting-range'],/可观测/);
     if(id==='N22')assert.match(f.unique,/待核对/);
     if(id==='K01')assert.match(state,/待确认/);
     if(id==='F01')assert.match(state,/假设/);
     if(id==='F10')assert.match(state,/未达成/);
     if(id==='O01')assert.match(state,/已观察/);
   }
   if(id==='R01')assert.match(f['setting-range'],/可观测/);
   if(id==='S01')assert.match(f['setting-cell'],/项目门槛推导/);
   for(const k of ['single','total','power','recorded','estimate','projected'])eq(f[k],undefined);
   await fits();log('依据 '+id,[f['setting-rank'],f['setting-cell'],state,f.outer,f.inner,f['setting-range'],f['setting-proportion'],f.charge,f.finish]);
 };
 assert.match(await text('.subtitle'),/v2\.6 · 第二批 · 多元宇宙设定参考/);
 await single('2,000 J');
 for(const id of ids){
   const res=await single(tests[id].text);
   eq([res.tier,res.energy,res.recorded],[rank(id),'',undefined],id);
   assert.ok(await q(detail).isVisible());await check(detail,id);
   if(id==='A05')assert.match(await text(detail),/项目规则/);
   if(id==='H01')assert.match(await text(detail),/无限多元以上无限盒子以下/);
   if(id==='C02'||id==='E02'){
     const fold='#assessmentStatus details:has(.setting-proof)>summary';
     await tap(fold);eq(await q(detail).isVisible(),false);await tap(fold);eq(await q(detail).isVisible(),true);eq(await text('#resultTier'),rank(id));
   }
   await tap('#singleRules > summary');assert.match(await text('#singleRulesBody'),/2\.6 · 第二批.*56 档 · R1/s);
 }
 eq((await single('2,000 J')).energy,'能量: 2000 J');eq(await q(detail).count(),0);
 await tap('#performanceComparison > summary');
 for(const [i,id] of ids.entries()){
   const side=i%2?'B':'A';await pair(side,tests[id].text);
   const el='#pairResult'+side;await check(el,id);await tap(el+' summary');
   assert.ok(await q(el+' .setting-proof').isVisible());await check(el+' .setting-proof',id);
   if(i>0)assert.match((await rows('#pairSummary')).source,/仅并列展示/);
 }
 await pair('A',tests.C02.text);await pair('B','一击等效 2,000 J');
 assert.match((await rows('#pairSummary')).source,/仅并列展示/);
 await fill('#pairInputA','');eq(await text('#pairResultA'),'');eq(await rows('#pairSummary'),{});
 await tap('#stageWorkflow > summary');await tap('#stageAdd');
 const trio=['A05','B01','E02'];
 for(const [i,id] of trio.entries())await setStage(i+1,tests[id].text);
 await tap('#stageEvaluateAll');
 for(const [i,id] of trio.entries()){const sel=stage(i+1);await check(sel,id);await tap(sel+' summary');await check(sel+' .setting-proof',id);}
 await checkSummary('全部为设定',{status:'等待实绩'});
 for(const k of ['total','known','power','recorded'])eq((await agg())[k],undefined);
 await setStage(1,'一击等效 2,000 J');await tap('#stageCard1 .stage-evaluate');
 await checkSummary('独立实绩',{total:'2000 J'});
 for(const id of ['C02','N03','F10','A06','P02','H01']){
   await setStage(2,tests[id].text);await tap('#stageCard2 .stage-evaluate');
   await check(stage(2),id);await checkSummary(id+' 不累计',{total:'2000 J'});
 }
 await setStage(1,tests.C02.text);assert.doesNotMatch(await text('#stageAggregate'),/2000 J/);
 await tap('#stageCard1 .stage-evaluate');await check(stage(1),'C02');await checkSummary('清除有限值',{status:'等待实绩'});
 await tap('#stageCard3 .stage-delete');eq(await q('#stageCard3').count(),0);
 await fits();eq(requests.filter(t=>/^https?$/.test(t)),[]);eq(errors,[]);
 log('PASS',{browser:browser.version(),file:true,offline:true,single:ids.length,pair:ids.length,requests,errors,overflow:false});
}finally{await browser.close()}
