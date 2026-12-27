import {readFileSync, readdirSync, lstatSync, mkdirSync, writeFileSync} from 'node:fs'
import {join, resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
const schema=JSON.parse(readFileSync(new URL('../schema/island.schema.json',import.meta.url)))
const names=Object.keys(schema.properties)
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
function fail(code,path,reason,fix){
 throw Object.assign(new Error([code,'阻断',path,reason,fix].join(' | ')),{code})
}
// 只解释随工具分发的规范子集。投稿不能指定其他规范。
function check(v,s,p){
 const bad=why=>fail('E03',p,why,'按样例和规范修改该字段')
 if(s.anyOf)return check(v,s.anyOf[v===null?1:0],p)
 if('const'in s&&!equal(v,s.const))bad('应为 '+JSON.stringify(s.const))
 if(s.enum&&!s.enum.includes(v))bad('可选 '+s.enum.join('、'))
 if(!s.type)return
 if(s.type==='array'){
  if(!Array.isArray(v)||v.length<s.minItems||v.length>s.maxItems)bad('列表数量需在 '+s.minItems+' 到 '+s.maxItems)
  v.forEach((x,i)=>check(x,s.items,p+'['+i+']'))
 }else if(s.type==='object'){
  if(!v||Array.isArray(v)||typeof v!=='object')bad('需要对象')
  for(const key of Object.keys(v))if(!Object.hasOwn(s.properties,key))bad('存在未定义字段')
  for(const key of new Set([...s.required,...Object.keys(v)]))check(v[key],s.properties[key],p+'.'+key)
 }else if(s.type==='string'){
  if(typeof v!=='string'||!v.trim()||[...v].length>s.maxLength||!new RegExp(s.pattern,'u').test(v))bad('请填写短文本或规范标识，移除网址、路径和控制字符')
 }else if(s.type==='boolean'){if(typeof v!=='boolean')bad('需要布尔值')}
 else if(!Number.isFinite(v)||v<s.minimum||v>s.maximum||(s.type==='integer'&&!Number.isInteger(v)))bad('数值范围 '+s.minimum+' 至 '+s.maximum)
}
export function validate(dir,parent){
 const root=lstatSync(dir)
 if(!root.isDirectory()||root.isSymbolicLink())fail('E01','./','仅支持普通目录','使用独立本地目录')
 const files=readdirSync(dir)
 if(files.length!==3||names.some(n=>!files.includes(n)))fail('E01','./','仅接收三个规定的 JSON 文件','移走其他文件或补齐缺件')
 const data={}
 for(const n of names){
  const path=join(dir,n),stat=lstatSync(path)
  if(!stat.isFile()||stat.nlink!==1||stat.size>32768)fail('E02',n,'文件异常或超过 32 KiB','用小型独立数据文件')
  try {data[n]=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(readFileSync(path)))}
  catch {fail('E02',n,'格式错误','保存为 UTF-8 JSON')}
  check(data[n],schema.properties[n],n)
 }
 const m=data[names[0]],s=data[names[1]],c=data[names[2]]
 if(m.submissionId===m.baseRevision||(parent!==undefined&&m.baseRevision!==parent))fail('E04','manifest.json.baseRevision','基线发生冲突','对比最新版本，人工合并后再提交')
 const refs=[s.hall,s.road,...s.details]
 const distinct=ids=>new Set(ids).size===ids.length
 if(!distinct(m.assets.map(a=>a.id))||!distinct(refs.map(a=>a.id))||!distinct(c.map(a=>a.id))||!distinct(m.assets.map(a=>a.creditId)))
  fail('E05','manifest.json.assets / credits.json.id','编号重复','每个物件一条独立来源')
 if(c.length!==m.assets.length||refs.length!==c.length||refs.some(({id},i)=>{
  const a=m.assets.find(x=>x.id===id)
  return !a||!c.some(x=>x.id===a.creditId)||!(i===0?a.kind==='hall':i===1?a.kind==='path':['tree','bench','tower'].includes(a.kind))
 }))fail('E06','scene.json.id / manifest.json.assets','物件或来源未对应','逐项核对编号、类型和出处')
 if((s.hall.floors||1)*2.4>s.hall.height)fail('E08','scene.json.hall.floors','层高不足','请核对层数与檐高')
 if(s.spawn>s.road.length||s.details.some(d=>Math.abs(d.x)<s.road.width/2+1.5))
  fail('E07','scene.json.spawn / details.x','出生点或路面不可用','延长路面或将树、椅子、塔移到路外')
 return data
}
export function digest(data){return createHash('sha256').update(JSON.stringify(data)).digest('hex')}
export function save(data,out){
 mkdirSync(out)
 for(const name of names)writeFileSync(join(out,name),JSON.stringify(data[name],null,2)+'\n',{flag:'wx'})
 if(digest(validate(out))!==digest(data))throw Error('导出复读不一致')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 try{
  const [, ,dir,out,parent]=process.argv
  const data=validate(dir||'examples/starter-island',parent)
  if(out)save(data,out)
  console.log('格式通过',digest(data),'\n'+data['credits.json'].map(c=>c.id+' · '+c.attribution+' · '+c.use).join('\n'))
 }catch(e){console.error(e.message);process.exitCode=1}
}
