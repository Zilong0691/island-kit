// 独立审阅表。只核对数据，不执行内容，不访问网络，不授予发布权限。
import {lstatSync,readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
export function validateBoards(rows){
 const keys=['island','id','style','x','z','bottom','width','height','yaw','type','route','source','credit']
 const ids=new Set(),islands=new Map()
 if(!Array.isArray(rows)||rows.length<1||rows.length>40)throw Error('一次检查 1 至 40 块公告栏')
 for(const [i,r] of rows.entries()){
  const fail=msg=>{throw Error('第 '+(i+1)+' 块 · '+msg)}
  if(!r||keys.some(k=>!Object.hasOwn(r,k))||Object.keys(r).length!==keys.length)fail('请核对模板字段，禁用附加配置')
  for(const k of ['island','id','source'])if(typeof r[k]!=='string'||!/^[a-z][a-z0-9-]{0,39}$/.test(r[k]))fail('检查英文短名 '+k)
  if(typeof r.credit!=='string'||!/^[\p{L}\p{N} ·，。、（）-]{1,80}$/u.test(r.credit)||!r.credit.trim())fail('只填纯文本署名')
  if(!['classic','modern'].includes(r.style)||!['care','news','open'].includes(r.type)||!['entrance','main','side'].includes(r.route))fail('样式、用途或路线不在约定范围')
  for(const [k,a,b] of [['x',-10000,10000],['z',-10000,10000],['bottom',.35,6],['width',1,20],['height',.5,9],['yaw',-180,180]])
   if(!Number.isFinite(r[k])||r[k]<a||r[k]>b)fail(k+' 超出范围')
  if(r.width/r.height<1.4||r.width/r.height>4)fail('请检查宽高比')
  const id=r.island+'/'+r.id
  if(ids.has(id))fail('牌号重复')
  ids.add(id)
  if(!islands.has(r.island))islands.set(r.island,[])
  islands.get(r.island).push(r)
 }
 for(const [name,slots] of islands)if(!slots.some(r=>r.type==='care'&&r.route!=='side'))throw Error(name+' 请在入口或主路保留至少一块公益位')
 return rows
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const path=process.argv[2],s=lstatSync(path)
 if(!s.isFile()||s.nlink!==1||s.size>32768)throw Error('请使用独立的 32 KiB 以内 JSON 文件')
 console.log(validateBoards(JSON.parse(readFileSync(path,'utf8'))).length+' 块格式通过。实景、来源、展示权限和公益位置待平台人工审核。')
}
