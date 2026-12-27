// 仅为公开校名生成查重路径，默认离线。不会执行仓库代码或下载媒体。
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
export function plan(place,alias=''){
 const safe=s=>typeof s==='string'&&/^[\p{L}\p{N} ·.（）()_-]{1,60}$/u.test(s)&&!/\d{7}/.test(s)&&s.trim()
 if(!safe(place)||alias&&!safe(alias))throw Error('只填写公开地点和简称，不提供住址、账号或电话')
 const names=[...new Set([place.trim(),alias.trim()].filter(Boolean))]
 const link=(base,q)=>base+encodeURIComponent(q)
 return names.map(name=>({
  name,
  repositories:['3D','校园模型','campus','glb'].map(tag=>link('https://github.com/search?type=repositories&q=',name+' '+tag)),
  official:[name+' 校区平面图',name+' 校史 档案 修缮',name+' 校门 新旧地址'],
  photo:['正立面','入口 门牌','侧后方','毕业照 楼前'].map(tag=>link('https://www.xiaohongshu.com/search_result?keyword=',name+' '+tag)),
  route:['校门到图书馆','校园漫步 路口','航拍 校区'].map(tag=>link('https://www.douyin.com/search/',name+' '+tag))
 }))
}
// 不回显来源、姓名、文件地址和自由文本。图集允许按帧计数，来源单独统计。
export function audit({landmarks,shots}){
 if(!Array.isArray(landmarks)||!landmarks.length||!landmarks.every(v=>typeof v==='string'&&v.trim())||new Set(landmarks).size!==landmarks.length||!Array.isArray(shots))throw Error('需要唯一的地标清单和观察记录数组')
 const rows=new Map(landmarks.map(n=>[n,{sources:new Set(),angles:new Set(),frames:new Set()}]))
 const frames=new Set()
 let pending=0,duplicates=0
 const views=['正面','侧面','背面','入口','路口','细节','俯瞰']
 for(const s of shots){
  const row=rows.get(s?.landmark)
  if(!row||!views.includes(s.view)||!['origin','frame','observed','rights'].every(k=>typeof s[k]==='string'&&s[k].trim())||s.checked!==true){pending++;continue}
  const origin=s.origin.trim().split(/[?#]/)[0].replace(/\/$/,'')
  if(!origin){pending++;continue}
  const id=JSON.stringify([origin,s.frame.trim()])
  if(row.frames.has(id)){duplicates++;continue}
  row.sources.add(origin);row.angles.add(s.view);row.frames.add(id);frames.add(id)
 }
 return {uniqueFrames:frames.size,duplicates,pending,coverage:[...rows].map(([landmark,r])=>({landmark,frames:r.frames.size,sources:r.sources.size,missing:views.filter(v=>!r.angles.has(v))}))}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const [mode,value,alias]=process.argv.slice(2)
 if(!['plan','audit'].includes(mode))throw Error('请用 plan 公开校名 简称 或 audit 本地记录.json')
 console.log(JSON.stringify(mode==='plan'?plan(value,alias):audit(JSON.parse(readFileSync(value,'utf8'))),null,2))
}
