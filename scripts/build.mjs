import fs from 'node:fs'
const assets={};
for(const [file,mime] of Object.entries({'abc.js':'text/javascript','abc-license.txt':'text/plain','index.html':'text/html','app.js':'text/javascript','style.css':'text/css'}))assets[file]=[mime,fs.readFileSync('client/'+file,'utf8')]
fs.mkdirSync('dist/server',{recursive:true})
fs.mkdirSync('dist/.openai',{recursive:true})
for(const file of fs.readdirSync('client/dados',{recursive:true}).filter(x=>x.endsWith('.js'))){
 assets['dados/'+file.replaceAll('\\','/')]=['text/javascript',fs.readFileSync('client/dados/'+file,'utf8')]
}
fs.writeFileSync('dist/.openai/hosting.json',JSON.stringify({project_id:process.env.SITES_PROJECT_ID||'local'}))
fs.writeFileSync('dist/server/index.js','const assets='+JSON.stringify(assets)+';\n'+fs.readFileSync('worker/index.js','utf8'))
