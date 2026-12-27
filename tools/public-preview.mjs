// 从通过校验的标准数据生成可独立部署的只读单页。不会联网或上传。
import {validate} from './validate-island.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
export function visitorPage(data,author){
 if(!author?.trim()||author.length>48||/[<>\r\n]/.test(author))throw Error('请提供允许公开的简短署名')
 if(data['credits.json'].some(c=>c.use!=='授权展示'||c.pending))throw Error('稿件仅供审阅或有待核实素材，请先逐项确认展示权限')
 const m=data['manifest.json']
 const visible={'manifest.json':{title:m.title,assets:m.assets.map(({id,kind})=>({id,kind}))},'scene.json':data['scene.json'],'credits.json':data['credits.json'].map(({attribution})=>({attribution}))}
 const escape=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const source=read('viewer.html')
 const page=source.replace(/<button id="bundle".*?<\/button>/,'')
  .replace(/const initial=JSON.stringify\(data\)[\s\S]*?(?=\$\('shot'\).onclick)/,'')
  .replace(/<details open>[\s\S]*?<\/details>/,'')
  .replace(/for\(const key of \['label'[\s\S]*?<\/script>/,'draw()\n</script>')
  .replace('</header>',()=>'</header><p>岛主 · '+escape(author)+'</p>')
  .replace('<title>建岛手记</title>',()=>'<title>'+escape(m.title)+'</title>')
  .replace('</main>',()=>'<details><summary>Island Kit · 许可</summary><a href="https://github.com/Zilong0691/island-kit">Island Kit</a> · <a href="https://creativecommons.org/licenses/by/4.0/">样板 CC BY 4.0</a><pre style="white-space:pre-wrap">'+escape(read('../LICENSE'))+'</pre></details></main>')
 if(page.includes('bundle')||page.includes('id="edit"')||page.includes("$('edit')")||!page.includes('/*DATA*/null'))throw Error('请核对只读模板')
 return page.replace('/*DATA*/null',()=>JSON.stringify(visible).replaceAll('<','\\u003c'))
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const [dir,author,target]=process.argv.slice(2)
 if(!target?.endsWith('.html'))throw Error('请指定新的 .html 文件')
 writeFileSync(target,visitorPage(validate(dir),author),{flag:'wx'})
 console.log('已生成本地只读页面。发布前检查展示内容、许可、署名与隐私。')
}
