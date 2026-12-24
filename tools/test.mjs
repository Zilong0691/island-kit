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
