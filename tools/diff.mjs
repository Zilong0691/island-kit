import {validate} from './validate-island.mjs'
const a=validate(process.argv[2]),b=validate(process.argv[3],a['manifest.json'].submissionId)
if(JSON.stringify(a['manifest.json'].target)!==JSON.stringify(b['manifest.json'].target))throw Error('目标不同，先核对岛屿标识')
function diff(x,y,k){
 if(x===y)return
 if(x&&y&&typeof x==='object'&&typeof y==='object'){
  for(const i of new Set([...Object.keys(x),...Object.keys(y)]))diff(x[i],y[i],k+'.'+i)
 }else console.log(k,JSON.stringify(x),'→',JSON.stringify(y))
}
diff(a,b,'版本')
