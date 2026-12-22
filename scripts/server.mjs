import http from 'node:http'
import site from '../dist/server/index.js'
http.createServer(async(req,res)=>{
 try {
  const r=await site.fetch(new Request('http://localhost'+req.url))
  res.writeHead(r.status,Object.fromEntries(r.headers))
  res.end(Buffer.from(await r.arrayBuffer()))
 } catch {res.writeHead(500);res.end()}
}).listen(3000,'127.0.0.1',()=>console.log('http://127.0.0.1:3000'))
