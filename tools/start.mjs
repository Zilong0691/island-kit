import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {validate,save} from './validate-island.mjs'
import {randomUUID} from 'node:crypto'
const [raw,out,style='纪实']=process.argv.slice(2),place=raw?.trim()
if(!place||Array.from(place).length>22||/[<>\x00-\x1f\/\\:@?]/u.test(place)||!out||!['纪实','创意'].includes(style))throw Error('请提供不超过 22 字的简短地名、新目录和纪实或创意模式')
const file=path=>fileURLToPath(new URL(path,import.meta.url))
const data=validate(file('../examples/starter-island'))
const m=data['manifest.json'],s=data['scene.json'],credits=data['credits.json']
const creative=style==='创意',key='isle-'+randomUUID().slice(0,8)
m.title=place.endsWith('岛')?place:place+'岛';m.submissionId=key+'-v1';m.target={groupId:'draft',islandId:key}
Object.assign(s.hall,{label:place,width:16,height:8,floors:2,depth:7,bays:7,roof:creative?'step':'gable',color:creative?'#2d8092':'#ab5940'})
s.intro=place+(creative?'的想象版本。':'的概念草图。')+'建筑和道路均为示意，待核实。'
s.details[0].label='迎风树';s.details[1].label='长椅'
for(const [i,x,z] of [[2,-8,9],[3,8,5],[4,-5,13],[5,5,13]]){
 const id='detail-'+i,kind=creative&&i===3?'tower':'tree'
 m.assets.push({id,kind,creditId:'source-'+(i+2)})
 s.details.push({id,x,z,label:kind==='tower'?'观星塔':'林荫',color:kind==='tower'?'#eb9750':i%2?'#639550':'#357a60'})
 credits.push({...credits[2],id:'source-'+(i+2),source:'Island Kit 几何示例'})
}
for(const c of credits){c.modified=true;c.attribution='Zilong Zhao · Island Kit · CC BY 4.0 · 改编场景'}
mkdirSync(out)
save(data,join(out,'draft'))
const run=(name,args)=>execFileSync(process.execPath,[file(name),...args],{cwd:out,encoding:'utf8'})
const shots=run('fieldwork.mjs',[place,'主入口'])
writeFileSync(join(out,'取材清单.txt'),place+' 机构官网 建筑 沿革\n'+place+' 公开模型 许可\n'+place+' Wikimedia Commons\n'+shots,{flag:'wx'})
console.log(run('preview-island.mjs',['draft','first.html']))
console.log('概念首稿已生成。请根据资料修订 draft，取材清单和观察表只留本地。')
