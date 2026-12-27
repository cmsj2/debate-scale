import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Script,runInNewContext} from 'node:vm'

const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8')
const html = read('index.html')
for (const [,code] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Script(code)
const blocks = [...html.matchAll(/<script type="application\/json" id="(kb-[^"]+)">([\s\S]*?)<\/script>/g)]
assert.equal(blocks.length,3)
for (const [,id,json] of blocks) assert.ok(JSON.parse(json),id)
const table = html.match(/const tierData = \[[\s\S]*?tierData\.sort\(.*?;/)[0]
const classify = html.match(/function classifyTier\(energy\) \{[\s\S]*?\n        \}/)[0]
const {tiers,lookup} = runInNewContext(table+'\n'+classify+'\n;({tiers:tierData,lookup:classifyTier})')
const rows = read('论战量级表-更正版.md').split(/\r?\n/).filter(line=>/^\| \d+ \|/.test(line))
assert.equal(rows.length,56)
assert.equal(tiers.length,56)
function adjacent(x,step){
  const buffer = new Float64Array([x])
  new BigUint64Array(buffer.buffer)[0] += step
  return buffer[0]
}
for (const [i,line] of rows.entries()){
  const [,num,group,label,value] = line.split('|').map(s=>s.trim())
  assert.equal(+num,i+1)
  assert.equal(tiers[i].subTier,label)
  assert.equal(tiers[i].name,group)
  if (i===55){
    assert.match(value,/非数值/)
    assert.equal(tiers[i].energy_j,Infinity)
    continue
  }
  const x = Number(value.replaceAll(',','').replace(' × 10^','e'))
  assert.ok(Number.isFinite(x) && x>0)
  assert.equal(tiers[i].energy_j,x,label)
  assert.equal(lookup(adjacent(x,-1n)),tiers[Math.max(0,i-1)],label+' 下邻')
  assert.equal(lookup(x),tiers[i],label)
  assert.equal(lookup(adjacent(x,1n)),tiers[i],label+' 上邻')
}
assert.equal(lookup(Number.MAX_VALUE),tiers[54])
for (const x of [Infinity,-Infinity,NaN]) assert.equal(lookup(x),null)
console.log('通过 56 档、165 个阈值与邻点、有限值上限、非有限输入和 3 份内嵌数据')
