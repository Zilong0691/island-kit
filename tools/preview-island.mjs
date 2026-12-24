import {validate} from './validate-island.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const data=validate(process.argv[2]||'examples/starter-island')
const license=readFileSync(new URL('../LICENSE',import.meta.url),'utf8')
const html=readFileSync(new URL('./viewer.html',import.meta.url),'utf8').replace('</main>',()=>'<details><summary>许可</summary><pre>'+license+'</pre><p>候潮岛样例 · Zilong Zhao · https://github.com/Zilong0691/island-kit · https://creativecommons.org/licenses/by/4.0/</p></details></main>').replace('/*DATA*/null',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
const out=process.argv[3]||'preview.html'
writeFileSync(out,html,{flag:'wx'})
console.log('双击打开',out)
