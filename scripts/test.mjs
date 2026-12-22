import site from '../dist/server/index.js'
import vm from 'node:vm'
import assert from 'node:assert/strict'
async function get(path){
 const r=await site.fetch(new Request('http://localhost/'+path))
 assert.equal(r.status,200,path)
 return r.text()
}
const context=vm.createContext({})
for(const [,file] of (await get('')).matchAll(/src="([^"]+\.js)"/g)){
 const code=await get(file)
 new vm.Script(code)
 if(file.startsWith('dados/'))vm.runInContext(code,context)
 if(file==='app.js')vm.runInContext(code.split('(function(){')[0],context)
}
const data=vm.runInContext('({COURSES,CONS,routeF,labs,songs})',context)
for(const [k,rows] of Object.entries(data.COURSES)){
 assert.equal(rows.length,vm.runInContext('ex_'+k+'.length',context))
 for(const r of rows)assert.ok(r[1]&&r[6]&&r[7]>0)
 assert.equal(data.CONS.data[k].length,8)
 console.log(k,rows.length)
}
assert.equal(new Set(data.routeF).size,data.COURSES.flauta.length)
assert.ok(data.routeF.every(i=>data.COURSES.flauta[i]))
assert.ok(data.labs.length && data.songs.length)
await get('style.css')
