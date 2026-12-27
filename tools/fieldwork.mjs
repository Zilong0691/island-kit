import {readFileSync,writeFileSync} from 'node:fs'
const [school,building,area='',alias='',year='',file]=process.argv.slice(2)
if(!building)throw Error('用法见中文教程，请提供学校、楼名和可选校区、简称、年代、记录文件')
const campus=/校区|学校|大学|学院|中学|小学|校园/.test(school+area)
const shots={'正面':campus?'正门 毕业照':'正立面 全景','侧面':'侧墙 转角','背面':'后门 连廊','入口':'门牌 台阶','路口':campus?'从校门走到':'街角 步行 前往','细节':'窗格 树池'}
const table=Object.keys(shots).map(view=>({view,origin:'',frame:'',anchor:'',observed:'',rights:'仅参考'}))
if(!file){
 writeFileSync('fieldwork.json',JSON.stringify(table,null,2),{flag:'wx'})
 console.log('已生成 fieldwork.json。另存于投稿目录之外，实地记录可复制行。')
}
const rows=file?JSON.parse(readFileSync(file,'utf8')):[]
const seen=new Set()
for(const [view,key] of Object.entries(shots)){
 const origins=new Set()
 for(const r of rows.filter(r=>r.view===view)){
  if(![r.origin,r.frame,r.anchor,r.observed].every(v=>typeof v==='string'&&v.trim()))continue
  const k=JSON.stringify([view,r.origin.trim(),r.frame.trim()])
  if(seen.has(k))continue
  seen.add(k);origins.add(r.origin.trim())
 }
 console.log('\n'+view+' · '+origins.size+' 组 · '+(['缺图','待交叉核对'][origins.size]??'已收集'))
 if(origins.size>=2){console.log('人工对照拍摄年代和遮挡');continue}
 for(const term of new Set([school,alias].filter(Boolean))){
  console.log('小红书',term,area,building,key,year)
  console.log('抖音',term,area,campus?'校园漫步':'街景 步行',building,view==='路口'?'第一视角':key.split(' ')[0])
 }
}
console.log('仅统计线索，未核验授权。缺口优先自摄。')
