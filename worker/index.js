const ft="https://www.flutetunes.com"
const clean=s=>s.replace(/<[^>]+>/g," ").replace(/&amp;/g,"&").replace(/&nbsp;/g," ").replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(+n)).replace(/\s+/g," ").trim()
async function read(url){
 const r=await fetch(url,{signal:AbortSignal.timeout(13000),redirect:"error",headers:{"User-Agent":"EstudioMusica/1.0 (private score finder)"}})
 if(!r.ok)throw Error()
 return r.text()
}
async function search(source,q,id){
 if(source==="imslp"){
 const data=JSON.parse(await read("https://imslp.org/api.php?action=query&list=search&srsearch="+encodeURIComponent(q)+"&format=json&origin=*"))
 return data.query.search.map(x=>({title:x.title,url:"https://imslp.org/wiki/"+encodeURIComponent(x.title.replaceAll(" ","_"))}))
 }
 if(source!=="flute")throw Error()
 const html=await read(ft+"/tunes.php?"+(id?"id="+id:"q="+encodeURIComponent(q)))
 if(id){
 const file=ext=>{const m=html.match(new RegExp('<a class="'+ext+'" href="(/tunes/[-a-zA-Z0-9._%]+\\.'+ext+')"','i'));return m?ft+m[1]:null}
 return {pdf:file("pdf"),audio:file("mp3")}
 }
 const rows=[]
 for(const m of html.matchAll(/<tr[^>]*>\s*<td>\s*<a href="(?:https?:\/\/www\.flutetunes\.com)?\/tunes\.php\?id=(\d+)">([\s\S]*?)<\/tr>/gi)){
 rows.push({id:m[1],title:clean(m[2]),url:ft+"/tunes.php?id="+m[1]})
 if(rows.length===30)break
 }
 if(!rows.length&&!/no tunes|no results|0 tunes|nothing found/i.test(html))throw Error()
 return rows
}
export default {async fetch(request){
 const {pathname,searchParams:p}=new URL(request.url)
 if(pathname==="/api/scores"){
 const source=p.get("source"),q=(p.get("q")||"").trim(),id=p.get("id")
 if(id?!/^\d{1,7}$/.test(id):(!q||q.length>100))return new Response(null,{status:400})
 try{return Response.json(await search(source,q,id),{headers:{"Cache-Control":"private, max-age=900"}})}
 catch{return Response.json(null,{status:502})}
 }
 const f=assets[pathname==="/"?"index.html":pathname.slice(1)]
 if(!Array.isArray(f))return new Response("404",{status:404})
 return new Response(f[1],{headers:{"Content-Type":f[0]+"; charset=utf-8","Cache-Control":"no-cache"}})
}}

