import test from 'node:test'
import assert from 'node:assert/strict'
import {validate,save,digest} from './validate-island.mjs'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
const base=fileURLToPath(new URL('../examples/starter-island',import.meta.url))
const sample=validate(base)
test('无损导出且拒绝覆盖',()=>{
 const tmp=mkdtempSync(join(tmpdir(),'isle-')),d=join(tmp,'copy')
 try{save(sample,d);assert.equal(digest(validate(d)),digest(sample));assert.throws(()=>save(sample,d))}finally{rmSync(tmp,{recursive:true})}
})
for(const [key,change,code] of [
 ['缺来源',(m,s,c)=>c.pop(),'E06'],['空署名',(m,s,c)=>c[0].author='','E03'],
 ['重复编号',m=>m.assets.push(m.assets[0]),'E05'],['过期父版',m=>m.baseRevision='old','E04'],
 ['越界路径',m=>m.entry='../other.json','E03'],['外链',m=>m.entry='https://example.invalid/test','E03'],
 ['额外文件',(m,s,c,d)=>writeFileSync(join(d,'notes.txt'),'样例'),'E01'],
 ['超预算',(m,s)=>s.intro='例'.repeat(34000),'E02'],['挡路',(m,s)=>s.details[0].x=0,'E07'],
 ['楼层越界',(m,s)=>s.hall.floors=5,'E03'],['层高不足',(m,s)=>s.hall.floors=4,'E08'],
 ['未知动作',(m,s)=>s.action='other','E03']
])test(key,()=>{
 const d=mkdtempSync(join(tmpdir(),'isle-'))
 try{
  const data=structuredClone(sample)
  change(data['manifest.json'],data['scene.json'],data['credits.json'],d)
  for(const [k,v] of Object.entries(data))writeFileSync(join(d,k),JSON.stringify(v))
  assert.throws(()=>validate(d,null),{code})
 }finally{rmSync(d,{recursive:true})}
})

import {validateBoards} from './check-boards.mjs'
import {readFileSync} from 'node:fs'
test('优质公益位和数据边界',()=>{
 const rows=JSON.parse(readFileSync(new URL('../templates/boards.json',import.meta.url)))
 assert.equal(validateBoards(rows).length,3)
 for(const extra of [{type:'open'},{route:'side'},{script:'x'},{source:'https://example.invalid'},{width:300},{id:rows[1].id}])assert.throws(()=>validateBoards([{...rows[0],...extra},...rows.slice(1)]))
})

import {spawnSync} from 'node:child_process'
for(const [place,mode] of [['港口博物馆','纪实'],['星光大学','创意']])test(mode+'首稿、取材和防覆盖',()=>{
 const tmp=mkdtempSync(join(tmpdir(),'kit-')),d=join(tmp,'demo')
 const run=name=>spawnSync(process.execPath,[fileURLToPath(new URL('start.mjs',import.meta.url)),name,d,mode],{encoding:'utf8'})
 try{
  assert.notEqual(run('../越界').status,0)
  const first=run(place);assert.equal(first.status,0,first.stderr)
  const data=validate(join(d,'draft'))
  const scene=data['scene.json']
  assert.equal(scene.hall.label,place)
  assert.equal(scene.hall.roof,mode==='纪实'?'gable':'step')
  assert(data['credits.json'].every(c=>c.use==='本地审阅'))
  assert.match(readFileSync(join(d,'first.html'),'utf8'),/island-submission.json/)
  const search=readFileSync(join(d,'取材清单.txt'),'utf8')
  assert.equal(search.includes('毕业照'),place.includes('大学'))
  assert(search.split('\n').length>12)
  assert.notEqual(run(place).status,0)
  assert.equal(digest(validate(join(d,'draft'))),digest(data))
 }finally{rmSync(tmp,{recursive:true})}
})

import {visitorPage} from './public-preview.mjs'
test('授权与只读展示隔离',()=>{
 const data=structuredClone(sample)
 assert.throws(()=>visitorPage(data,'测试'),/审阅/)
 for(const c of data['credits.json'])c.use='授权展示'
 const html=visitorPage(data,'测试')
 assert(html.includes('岛主 · 测试'))
 for(const key of ['baseRevision','submissionId','id="edit"','bundle','fieldwork','creditId'])assert(!html.includes(key),key)
})

import {references} from './references.mjs'
test('候选索引拒收私密格式并筛掉未支持的许可',async()=>{
 const request=async url=>{
  assert.equal(url.hostname,'api.openverse.org')
  assert.equal(url.searchParams.get('q'),'砖墙')
  const row={license:'cc0',foreign_landing_url:'https://example.org/art'}
  return {ok:true,json:async()=>({results:[row,row,{...row,license:'by-nc',foreign_landing_url:'https://example.org/other'},{...row,foreign_landing_url:'file:///sample'}]})}
 }
 await assert.rejects(references('a@b',request))
 const found=await references('砖墙',request)
 assert.equal(found.length,1);assert.equal(found[0].verified,false)
})

import {plan,audit} from './campus.mjs'
test('公开地点提供检索路径，不发起请求',()=>{
 const list=plan('海风大学 东校区','HFU')
 assert.equal(list.length,2)
 assert.equal(list[0].repositories.length,4)
 assert(list[1].photo[0].startsWith('https://www.xiaohongshu.com/'))
 assert.throws(()=>plan('12345678901'))
 assert.throws(()=>plan('a@example.org'))
})
test('同一图集、同一帧与多地标分开计数',()=>{
 const a={landmark:'校门',origin:'相册一',view:'入口',frame:'1',observed:'门柱',checked:true,rights:'仅参考'}
 const r=audit({landmarks:['校门','北楼','南楼'],shots:[a,{...a,origin:'相册一?from=test'},{...a,frame:'2'},{...a,landmark:'北楼'},{...a,checked:false},{...a,rights:''}]})
 assert.deepEqual([r.uniqueFrames,r.duplicates,r.pending],[2,1,2])
 assert.equal(r.coverage[0].sources,1)
 assert(!r.coverage[0].missing.includes('入口'))
 assert.equal(r.coverage[2].frames,0)
 assert.throws(()=>audit({landmarks:['重复','重复'],shots:[]}))
})
