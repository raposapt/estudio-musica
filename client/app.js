const COURSES={
guitarra: aulas_guitarra.map((row,i)=>row.concat(ex_guitarra[i])),
acordeao: aulas_acordeao.map((row,i)=>row.concat(ex_acordeao[i])),
flauta: aulas_flauta.map((row,i)=>row.concat(ex_flauta[i])),
piano: aulas_piano.map((row,i)=>row.concat(ex_piano[i])),
violino: aulas_violino.map((row,i)=>row.concat(ex_violino[i])),
violoncelo: aulas_violoncelo.map((row,i)=>row.concat(ex_violoncelo[i]))
};
(function(){
const $=s=>document.querySelector(s), id="musica-estudio-v1", names={guitarra:["Guitarra","Clássica, flamenco e bolero","🎸","Um início para quem já lê música, mas está a ganhar mão na guitarra.","#dda857"],acordeao:["Acordeão","Botões · sistema C","🪗","Treina fole, mão direita e coordenação. As aulas de acordes estão assinaladas para baixos standard.","#ed967e"],flauta:["Flauta","Flauta transversal","♪","Do primeiro som ao recital. Escolhe uma das sete etapas e acompanha o teu progresso.","#8cc7c9"],piano:["Piano","Técnica e repertório","♬","Escolhe a aula pela coordenação que te desafia, não só pelo número.","#b9a2ed"]};
Object.assign(names,{violino:["Violino","Arco, primeira posição e repertório","🎻","Ouve, imita e lê desde a primeira aula. Começa com as cordas soltas; passa aos estudos só quando o arco e a afinação estiverem estáveis.","#e99caa"],violoncelo:["Violoncelo","Arco, clave de fá e repertório","𝄢","Aula a aula: ajustar o instrumento, controlar o arco, ler na primeira posição e tocar a primeira melodia.","#9ec2ef"]});
let saved={}; try{saved=JSON.parse(localStorage.getItem(id)||"{}")||{}}catch{} 
const validCourse=k=>Object.hasOwn(COURSES,k);
let course=validCourse(saved.course)?saved.course:"guitarra", view="today", topic="Todos", active=0, ctx, running=[], timer, playSerial=0, storageFailed=false;
const tempoStore=saved.tempo&&typeof saved.tempo==="object"?saved.tempo:{};const done=saved.done&&typeof saved.done==="object"?saved.done:{};const last=saved.last&&typeof saved.last==="object"?saved.last:{};
const levelOptions=["Todos","Iniciação","Intermédio","Avançado"], notes=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"], sol=["Dó","Dó♯","Ré","Ré♯","Mi","Fá","Fá♯","Sol","Sol♯","Lá","Lá♯","Si"];
const persist=()=>{try{localStorage.setItem(id,JSON.stringify({course,tempo:tempoStore,done,last}))}catch{storageFailed=true;const el=$("#storage-note");if(el)el.textContent="O navegador não deixou guardar o progresso."}};
const k=()=>`${course}-${active}`;
const lessons=()=>COURSES[course];
const ordered=()=>course==="flauta"?routeF:lessons().map((_,i)=>i)
const numberOf=i=>ordered().indexOf(i)+1

const resume=()=>Number.isInteger(last[course])&&lessons()[last[course]]?last[course]:ordered()[0];
const deep=new URLSearchParams(location.search);
if(validCourse(deep.get("instrumento")||""))course=deep.get("instrumento");
let grade=Math.min(8,Math.max(1,parseInt(deep.get("grau")||"1",10)||1));
if(deep.get("area")==="conservatorio")view="conservatorio";
if(deep.get("area")==="instrumentos")view="instrumentos";
active=resume();
const esc=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function stop(){haltViolin();
playSerial++;clearTimeout(timer);running.forEach(o=>{try{o.stop()}catch{}});running=[];
const status=$("#sound");if(status)status.textContent="";
}
function choose(next,scroll=true){stop();active=next;last[course]=active;persist();render();if(scroll){$("#main").scrollIntoView({block:"start"});$("#lesson-title")?.focus({preventScroll:true})}}
function phrase(s){return s.split(" ").map(x=>{const [nt,d]=x.split("~");return{tones:nt.split("+"),dur:Number(d)||1}})}
function midi(s){
 if(s.includes(":")){const [st,f]=s.split(":").map(Number);return diagramG.midi[st]+f}
 const n=s.slice(0,-1),o=Number(s.slice(-1));return (o+1)*12+notes.indexOf(n);
}
function display(n){if(n===".")return "Pausa";if(n==="x")return "Ataque";if(n.includes(":"))return n.replace(":"," / ");return sol[notes.indexOf(n.slice(0,-1))]+n.slice(-1)}
function score(l){
 const p=phrase(l[6]), rhythmic=p.every(x=>x.tones[0]==="x"||x.tones[0]===".");
 if(course==="guitarra"&&!rhythmic){
 return `<p class="quiet">TAB · a linha de cima é a corda mais fina. Números = casas; 0 = corda solta. Colunas alinhadas = mesmo ataque.</p><div class="tabScroll"><pre aria-label="Tablatura">${diagramG.strings.map((s,i)=>s.padEnd(3)+" │"+p.map(a=>String(a.tones.find(x=>x.startsWith(`${i+1}:`))?.split(":")[1]??"—").padStart(3)).join("")).join("\n")}</pre></div>
 <p class="quiet">Eventos: ${p.map(a=>a.tones.map(display).join(" + ")).join(" · ")}</p>`}
 return `<p class="quiet">${rhythmic?"Célula rítmica · ouve antes de tocar.":"Notas em ordem. Notas juntas fazem um só ataque. O número identifica a oitava; dó4 é o dó central."}</p><div class="score">${p.map(a=>`<span>${a.tones.map(display).join(" + ")}${a.dur>1?` <small>${a.dur} tempos</small>`:""}</span>`).join("")}</div>`;
}
function card(l,i){return `<button class="lesson ${i===active?"current":""}" data-lesson="${i}" ${i===active?'aria-current="true"':""}><span class="num">${done[`${course}-${i}`]?"✓":String(numberOf(i)).padStart(2,"0")}</span><span>${esc(l[1])}</span></button>`}
function video(key){
 const list=VIDEOS[key]; if(!list)return "";
 return '<section class="video"><h3>Vê o gesto antes de praticar</h3><ul>'+list.map(([name,teacher,url,yt])=>'<li><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(name)+'</a> <span class="quiet">· '+esc(teacher)+'</span>'+(yt?' <button class="video-toggle" data-video="'+yt+'" aria-expanded="false">Ver aqui</button>':'')+'<div class="video-slot"></div></li>').join("")+'</ul></section>';
}
function related(key){
 const list=RELATED[key];if(!list)return "";
 return '<section class="video"><h3>Partitura para esta aula</h3><ul>'+list.map(i=>{const x=REPS[course][i];return '<li><a href="'+esc(x[3])+'" target="_blank" rel="noopener noreferrer">'+esc(x[1])+'</a> <span class="quiet">· '+esc(x[2])+'</span></li>'}).join("")+'</ul></section>';
}
function pedagogia(){
 if(course!=="violino"&&course!=="violoncelo")return "";
 const note=course==="violino"?"Escolhi o curso da Aria para a sequência de iniciação, com Wohlfahrt como estudo posterior.":"Escolhi o curso do Zentgraf para a sequência de iniciação, com Cellocity para as primeiras peças e Lee mais tarde.";
 return '<section class="video"><h3>Porque este percurso?</h3><p>'+note+' Do Suzuki aproveito ouvir a frase, imitar e repetir com um objetivo. Aqui também se lê desde a primeira aula. Esta é uma adaptação, não o curso oficial Suzuki.</p><p class="quiet">Uma aula presencial de arranque ajuda a afinar postura e arco; o áudio do site não corrige o teu gesto nem avalia a afinação.</p></section>';
}
function conservatorio(n){
 const [p,tecnica,estudos,pecas,prova]=CONS.data[course][grade-1], base=CONS.urls[course];
 const parts=CONS.scores[course+"-"+grade]||[];
 const href=(u,t)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(u)+'">'+esc(t)+'</a>';
 const list=x=>'<ul>'+x.split('; ').map(y=>'<li>'+esc(y)+'</li>').join("")+'</ul>';
 const prep=course==="acordeao"?'<p class="quiet">Antes de escolher uma peça, confirma no PDF se a edição pede baixos standard, baixos livres ou conversor. O sistema C refere-se à mão direita e não determina os baixos.</p>':(course==="guitarra"?'<p class="quiet">Este mapa é de guitarra clássica. Flamenco e bolero ficam como ramos próprios nas aulas.</p>':"");
 const alt=course==="acordeao"?'<li>'+href("https://www.academia.edu/84100179/Converg%C3%AAncias_e_diverg%C3%AAncias_no_ensino_do_acorde%C3%A3o_em_Portugal","Vitorino Matono · programa curricular histórico, Anexo F de Carisa Marcelino")+'</li><li>'+href("https://www.conservatorioescoladasartes.com/wp-content/uploads/2018/11/EAE-Programa-de-ACORDE%C3%83O.pdf","Programa de acordeão · Conservatório Escola das Artes da Madeira")+'</li>':'<li>'+href("https://conservatoriodebraga.pt/matrizes_e_repertorios_curriculares/","Conservatório de Braga · repertórios curriculares")+'</li>';
 $("#main").innerHTML='<section class="panel curriculum"><p class="eyebrow">Ensino Artístico Especializado</p><h2>Conservatório · '+esc(n[0])+'</h2><p>Mapa do <strong>1.º ao 8.º grau</strong>, com referência ao <strong>Conservatório de Música de Viseu, 2025/2026</strong>. A fonte é desta escola e deste ano, não uma lista nacional nem uma equivalência às aulas do Estúdio.</p><div class="grades" aria-label="Escolher grau">'+Array.from({length:8},(_,i)=>'<button data-grade="'+(i+1)+'" aria-pressed="'+(grade===i+1)+'">'+(i+1)+'.º grau</button>').join("")+'</div><p class="quiet">'+(grade<=5?"Curso Básico":"Curso Secundário")+' · '+(grade+4)+'.º ano de escolaridade</p>'+prep+
 '<div class="practice"><section><h3>Técnica em foco</h3><p>'+esc(tecnica)+'</p></section><section><h3>Estudos e métodos</h3>'+list(estudos)+'</section><section><h3>Peças e repertório</h3>'+list(pecas)+'</section><section><h3>Avaliação e provas</h3><p>'+esc(prova||"A planificação distingue o programa de estudo da avaliação. Consulta a grelha do grau no PDF para ver quantidades, formato e cotações.")+'</p>'+href(base+"#page="+p,"Abrir planificação e grelhas a partir da p. "+p)+'</section></div>'+
 '<section class="video"><h3>Partituras abertas localizadas</h3>'+(parts.length?'<ul>'+parts.map(([t,u])=>'<li>'+href(u,t)+'</li>').join("")+'</ul>':'<p class="quiet">Nesta seleção ainda não está associado um link gratuito verificado. O título no programa não significa que a edição seja gratuita.</p>')+'</section>'+
 '<section class="video"><h3>Fontes e comparação</h3><ul><li>'+href(base+"#page="+p,"Viseu · documento oficial, p. "+p)+'</li><li>'+href("https://www.emcn.edu.pt/escola/documentos/documentos-curriculares","Conservatório Nacional, Lisboa · documentos curriculares")+'</li>'+alt+'</ul><p class="quiet">Os exemplos acima são uma seleção. Para o repertório completo, alternativas e critérios formais, abre os documentos da escola. A referência Matono reproduzida no estudo de Marcelino é histórica, não um programa atual confirmado do Instituto.</p></section></section>';
 document.querySelectorAll("[data-grade]").forEach(b=>b.onclick=()=>{grade=Number(b.dataset.grade);render();document.querySelector('[data-grade="'+grade+'"]').focus()});
}
let regime="Todos",nivel="Todos";
const costs={}, eur=new Intl.NumberFormat("pt-PT",{style:"currency",currency:"EUR"});
function purchase(n){
 const d=BUY[course];
 const items=d.cards.filter(x=>(regime==="Todos"||x[0]===regime)&&(nivel==="Todos"||x[1]===nivel));
 const opt=(opts,s)=>opts.map(q=>'<option '+(q===s?'selected':'')+'>'+q+'</option>').join("");
 const link=(u,t)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(u)+'">'+t+'</a>';
 const field=(k,t)=>'<label>'+t+'<input type="number" min="0" step="0.01" inputmode="decimal" data-cost="'+k+'" placeholder="0,00" value="'+esc((costs[course]||{})[k]||"")+'"></label>';
 $("#main").innerHTML='<section class="panel curriculum buy"><p class="eyebrow">Guia de compra · Portugal e UE</p><h2>Comprar '+esc(n[0].toLowerCase())+'</h2><p><strong>A minha escolha:</strong> '+esc(d.pick)+'</p><p class="quiet">Assume adulto quando é indicada a medida 4/4. Os valores citados são exemplos anunciados consultados em dezembro de 2026, não cotações atuais, avaliações de mercado, preços finais ou garantias de stock. Confirma a variante, a data, os portes e o que está incluído.</p>'+
 '<div class="buy-filters"><label>Compra <select id="buy-regime">'+opt(["Todos","Novo","Usado","Topo"],regime)+'</select></label><label>Nível <select id="buy-nivel">'+opt(["Todos","Iniciação","Intermédio","Avançado","Profissional"],nivel)+'</select></label></div>'+
 '<div class="buy-grid">'+items.map(([cond,level,title,why,url,url2])=>'<section class="video buy-card"><span class="tag">'+cond+' · '+level+'</span><h3>'+esc(title)+'</h3><p>'+esc(why)+'</p>'+link(url,"Consultar referência")+(url2?' <span aria-hidden="true">·</span> '+link(url2,"Ver a alternativa"):"")+'</section>').join("")+(items.length?"":"<p>Nenhuma sugestão nessa combinação. Experimenta outro nível ou tipo de compra.</p>")+'</div>'+
 '<section class="video"><h3>O que testar antes de pagar</h3><ul>'+d.checks.map(q=>'<li>'+esc(q)+'</li>').join("")+'</ul></section>'+
 '<section class="video"><h3>Quanto custa realmente o usado?</h3><p>Compara com um instrumento novo equivalente, com os mesmos acessórios e já entregue. A diferença não substitui a garantia nem uma inspeção.</p><div class="buy-filters costs">'+field("used","Preço pedido pelo usado (€)")+field("service","Revisão e reparações (€)")+field("extras","Transporte e acessórios (€)")+field("new","Novo equivalente entregue (€)")+'</div><p id="buy-total" role="status"></p></section>'+
 '<p class="quiet buy-note">O nível é uma orientação para escolher instrumento, nunca uma obrigação para avançar no conservatório.</p></section>';
 const result=()=>{
  const vals=costs[course]||{}, nz=k=>Math.max(0,Number(vals[k])||0);
  if(!vals.used){$("#buy-total").textContent="Introduz o preço pedido pelo usado para calcular.";return}
  const total=nz("used")+nz("service")+nz("extras");
  let s="Custo total estimado do usado: "+eur.format(total)+".";
  if(nz("new")>0){
    const dif=nz("new")-total;
    s+=dif>0?" Poupa "+eur.format(dif)+" face ao novo.":dif<0?" Fica "+eur.format(-dif)+" acima do novo.":" Custa o mesmo que o novo.";
  }
  $("#buy-total").textContent=s;
 };
 $("#buy-regime").onchange=e=>{regime=e.target.value;render();$("#buy-regime").focus()};
 $("#buy-nivel").onchange=e=>{nivel=e.target.value;render();$("#buy-nivel").focus()};
 document.querySelectorAll("[data-cost]").forEach(el=>el.oninput=()=>{costs[course]=costs[course]||{};costs[course][el.dataset.cost]=el.value;result()});
 result();
}
const academyKey="musica-academia-v1"
let records={}
try{records=JSON.parse(localStorage.getItem(academyKey))||{}}catch{}
const profile=()=>records[course]??={minutes:30,days:{},reviews:{}}
function savePlan(){
 try{localStorage.setItem(academyKey,JSON.stringify(records))}
 catch{storageFailed=true;$("#storage-note").textContent="Não foi possível guardar neste navegador."}
}
const dayNumber=()=>{let d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
function labSuggestion(t,p,button){
 const pending=Object.keys(p.exams||{}).filter(x=>!p.exams[x].passed)
 return '<div class="criterion"><h3>Oficina · '+labs[t][0]+'</h3><p>Pratica por frases e faz a prova no final da terceira aula da etapa.</p>'+button(routeF[3*t+2],"Abrir oficina e prova")+pending.map(x=>{const j=routeF[3*x+p.exams[x].retry];return '<p>Etapa '+x+' · revisão recomendada</p>'+button(j,lessons()[j][1])+' '+button(routeF[3*x+2],"Repetir prova")}).join("")+'</div>'
}
function workshop(t){
 const [title,theory,q,answers,correct,a,b,first,second,...checks]=labs[t]
 const p=profile(),old=p.exams?.[t]
 const pieces=[a,b,a+" "+b]
 return `<section class="exercise lab"><p class="eyebrow">Oficina da etapa ${t} · ${stages[t]}</p><h2>${title}</h2><p>Miniatura original · ${t===4?"3/4":"4/4"} · Usa o andamento e o botão Parar do exercício acima. O áudio dá as notas e o ritmo. A expressão fica contigo.</p>
 ${pieces.map((x,j)=>`<div><h3>${["1 · Pergunta","2 · Resposta","3 · Peça completa"][j]}</h3><p>${[first,second,"Junta as frases sem interromper o pulso. Repete sem o modelo e compara as duas tentativas."][j]}</p>${j<2?score({6:x}):""}<button type="button" data-piece="${j}">Ouvir ${["pergunta","resposta","peça"][j]}</button></div>`).join("")}
 <h3>Teoria aplicada</h3><p>${theory}</p>
 <form id="exam"><p class="eyebrow">Prova de passagem · autoavaliação</p><fieldset><legend>${q}</legend>${answers.map((x,j)=>`<label><input required name="answer" type="radio" value="${j}">${x}</label>`).join("")}</fieldset>
 <p>Toca a peça sem acompanhamento. Assinala apenas o que conseguiste executar. Para passar, cumpre os três critérios e acerta na pergunta.</p>
 ${checks.map((x,j)=>`<label><input type="checkbox" name="check${j}">${x}</label>`).join("")}<button class="solid">Avaliar tentativa</button></form>
 <div role="status" id="feedback">${old?report(t,old):""}</div></section>`
}
function report(t,o){
 const lesson=routeF[t*3+o.retry]
 return `<p><strong>${o.passed?"Prova superada":"Volta a tentar"} · tentativa ${o.count}</strong></p><p>${o.right?"Teoria correta.":"Revê a teoria. Resposta correta — "+labs[t][3][labs[t][4]]+"."} Execução · ${o.hits}/3.</p>${o.passed?(t===6?"Concluíste a última prova. Volta ao recital para comparar as tuas interpretações.":'<button id="advanceLab">Conhecer a etapa seguinte</button>'):'<p>Revisão sugerida · '+esc(lessons()[lesson][1])+'</p><button id="retryLab">Abrir aula de revisão</button>'}`
}
function wireLab(t){
 const p=profile(),[,,,,correct,a,b]=labs[t]
 document.querySelectorAll("[data-piece]").forEach(el=>el.onclick=()=>play(false,[a,b,a+" "+b][el.dataset.piece]))
 function links(){
 if($("#advanceLab"))$("#advanceLab").onclick=()=>choose(routeF[(t+1)*3])
 if($("#retryLab"))$("#retryLab").onclick=()=>choose(routeF[t*3+p.exams[t].retry])
 }
 links()
 $("#exam").onsubmit=e=>{
 e.preventDefault()
 const form=new FormData(e.target),right=Number(form.get("answer"))===correct
 const arr=[0,1,2].map(j=>form.has("check"+j)),hits=arr.filter(Boolean).length
 const retry=arr.includes(false)?arr.indexOf(false):[0,0,1,1,1,2,0][t]
 p.exams??={}
 const result=p.exams[t]={count:(p.exams[t]?.count||0)+1,right,hits,retry,passed:right&&hits===3}
 savePlan();$("#feedback").innerHTML=report(t,result);links();$("#feedback").scrollIntoView({block:"center"})
 }
}

function academy(){
 const p=profile(),ls=lessons(),today=dayNumber(),keys=ordered(),complete=i=>!!done[course+"-"+i]
 const next=keys.slice(p.start||0).find(i=>!complete(i))
 const due=keys.filter(i=>complete(i)&&(p.reviews[i]?.date??0)<=today).sort((a,b)=>(p.reviews[a]?.date??0)-(p.reviews[b]?.date??0))
 const focus=p.focus??next??due[0]??keys[p.start||0]
 const s=p.days[today]??={i:focus,r:due.find(i=>i!==focus),checks:[],m:p.minutes}
 const i=s.i,l=ls[i],r=ls[s.r],pilot=course==="flauta"?flute[i]:null,goal=REPS[course][p.goal]
 const times={10:[1,2,4,2,1],15:[2,3,5,3,2],30:[3,5,10,8,4],45:[5,8,15,12,5],60:[5,10,20,18,7]}[s.m]
 const tasks=[
 ["Preparar","Marca oito pulsações lentas. Diz o ritmo do início do exercício antes de tocar para separar ritmo e técnica."],
 r?["Rever · "+r[1],"Tenta de memória e depois compara com o modelo. "+r[5],s.r]:["Ouvir e experimentar",l[3],i],
 [pilot?.[0]||"Técnica",pilot?.[1]||l[4],i],
 [goal?goal[1]:"Aplicar numa frase",goal?"Escolhe dois compassos acessíveis. Marca o pulso e aplica o objetivo de hoje. Se for difícil, canta primeiro o ritmo.":"Junta os fragmentos da aula e toca sem parar. Repete com outra dinâmica ou escolhe uma peça na Biblioteca.",goal?"goal":i],
 ["Verificar sem ajuda",l[5],i]]
 const history=Object.entries(p.days).filter(([d,v])=>v.result).reverse()
 const spent=s.checks.reduce((a,j)=>a+times[j],0)
 const button=(j,label)=>'<button data-open="'+j+'">'+esc(label)+'</button>'
 $("#main").innerHTML=`<div class="academy"><section class="panel"><p class="eyebrow">Estudo de hoje · Aula ${numberOf(i)} · ${esc(l[0])}</p><h2>${esc(l[1])}</h2><p class="goal">${esc(l[2])}</p>
 <div class="controls">${[10,15,30,45,60].map(m=>`<button data-min="${m}" aria-pressed="${m===s.m}" ${s.checks.length||s.result?"disabled":""}>${m} min</button>`).join("")}</div>
 ${course==="flauta"?labSuggestion(Math.floor((numberOf(i)-1)/3),p,button):""}
 <p class="quiet" id="elapsed">${spent} de ${s.m} min previstos assinalados</p>
 ${tasks.map(([name,desc,j],a)=>`<div class="task"><input type="checkbox" aria-label="Concluir ${esc(name)}" data-step="${a}" ${s.checks.includes(a)?"checked":""} ${s.result?"disabled":""}><div><strong>${esc(name)}</strong><p>${esc(desc)}</p>${j==="goal"?`<a href="${esc(goal[3])}" target="_blank" rel="noopener">Abrir repertório ↗</a>`:j!=null?button(j,"Abrir aula "+numberOf(j)+" · áudio"):""}</div><b>${times[a]} min</b></div>`).join("")}
 <div id="assessment" class="criterion"><h3>Como correu a última tentativa?</h3>
 ${s.result?`<p>${s.result==="Consegui"?"Objetivo alcançado. Amanhã retoma o percurso.":"Amanhã repete esta aula. Isola a passagem difícil e reduz o andamento."}</p>`:`<p>Assinala os cinco blocos. «Consegui» marca a aula como concluída. As outras opções repetem o objetivo amanhã.</p><div class="controls">${["Repetir","Com ajuda","Consegui"].map(v=>`<button data-result="${v}" ${s.checks.length<5?"disabled":""}>${v}</button>`).join("")}</div>`}</div></section>
 <div><section class="panel"><p class="eyebrow">O meu percurso</p><h3>${next==null?"Percurso escolhido · consolidação":"Próxima por concluir · "+esc(ls[next][1])}</h3>
 <p class="quiet">Começa pela primeira aula em falta ou escolhe outra. Podes mudar o foco antes de iniciares os blocos.</p>
 ${course==="flauta"?`<label>Começar a partir de<select id="entry" style="width:100%" ${s.checks.length||s.result?"disabled":""}>${stages.map((name,t)=>`<option value="${t*3}" ${(p.start||0)===t*3?"selected":""}>${t} · ${name}</option>`).join("")}</select></label><p class="quiet">Cada etapa termina com uma aplicação musical. Se não conseguires cumprir o critério da aula anterior, recua e experimenta-a. A escolha mantém o progresso já guardado.</p><details><summary>Sobre as etapas</summary>Sequência própria do Estúdio, sem equivalência oficial aos graus. Combina técnica, ouvido, leitura e repertório. <a target="_blank" rel="noopener" href="https://www.trinitycollege.com/resource?id=4698">Consultar o programa de sopros do Trinity College London</a>.</details>`:""}
 ${keys.map((j,pos)=>`${course==="flauta"&&pos%3===0?`<h3>${esc(ls[j][0])} · ${keys.slice(pos,pos+3).filter(complete).length}/3</h3>${p.exams?.[pos/3]?.passed?"<small>✓ Prova superada</small>":""}`:""}<div class="route"><button data-focus="${j}" aria-pressed="${j===i}" ${s.checks.length||s.result?"disabled":""}>${complete(j)?"✓":pos+1+"."} ${esc(ls[j][1])}</button>${due.includes(j)?"<small>Revisão pendente</small>":""}</div>`).join("")}
 <p>Para aprofundar, consulta as fichas de técnica e repertório do 1.º ao 8.º grau.</p><button id="gradesLink">Ver Conservatório</button></section>
 <section class="panel"><p class="eyebrow">Diário · ${history.length} sessões</p>${history.slice(0,7).map(([d,v])=>`<p>${new Date(d*86400000).toLocaleDateString("pt-PT",{timeZone:"UTC"})} · ${v.m} min previstos<br>${esc(ls[v.i][1])} · ${esc(v.result)}</p>`).join("")||"Termina a primeira sessão para registares o resultado."}
 <details><summary>Como funcionam as revisões?</summary><p>Voltamos a propor as aulas concluídas após 1, 3, 7 e depois 14 dias. Estes intervalos são uma sugestão do Estúdio. O bloco de revisão conta como prática, sem avaliar o domínio.</p><a href="https://doi.org/10.1177/0022429411424798" target="_blank" rel="noopener">Simmons · estudo sobre prática distribuída</a></details></section></div></div>`
 const bind=(attr,fn)=>document.querySelectorAll("[data-"+attr+"]").forEach(b=>b.onclick=()=>fn(b.dataset[attr],b))
 if(course==="flauta")$("#entry").onchange=e=>{
  p.start=Number(e.target.value);delete p.focus
  s.i=keys.slice(p.start).find(j=>!complete(j))??keys[p.start]
  s.r=due.find(j=>j!==s.i);savePlan();academy();$("#main").scrollIntoView()
 }
 bind("open",(j,b)=>{view="aulas";choose(+j);if(b.textContent.includes("prova"))$(".lab")?.scrollIntoView?.()})
 bind("min",m=>{s.m=p.minutes=+m;savePlan();academy()})
 bind("focus",j=>{s.i=+j;s.r=due.find(x=>x!==s.i);savePlan();academy();$("#main").scrollIntoView()})
 bind("step",(a,b)=>{if(b.checked)s.checks.push(+a);else s.checks=s.checks.filter(x=>x!==+a);savePlan();academy();$('[data-step="'+a+'"]').focus({preventScroll:true})})
 bind("result",v=>{
  s.result=v
  function review(j){let count=p.reviews[j]?.count||0;p.reviews[j]={count:count+1,date:today+[1,3,7,14][Math.min(3,count)]}}
  if(r)review(s.r)
  if(v==="Consegui"){done[course+"-"+i]=true;delete p.focus;review(i);persist()}
  else {p.focus=i;p.reviews[i]={date:today+1,count:0}}
  savePlan();render()
 })
 $("#gradesLink").onclick=()=>$("#tabC").click()
}
$("#today").onclick=()=>{stop();view="today";render();$("#main").scrollIntoView()}

let haltViolin=()=>{},violinSong=0
function violin(){
 const [title,raw,tip]=songs[violinSong],bars=raw.split(" "); const {roots,namesV,roman}=diagramV
 let mode=2,key=2,pos=0,events=[],nodes=[],clock,playing=false,deadline,beatsLeft=0,voices=[],savedV={}
 try{savedV=JSON.parse(localStorage.getItem("violin-practice-v1"))||{}}catch{}
 const save=()=>{try{localStorage.setItem("violin-practice-v1",JSON.stringify(savedV))}catch{}}
 const idV=()=>violinSong+"."+key
 const options=(arr,sel)=>arr.map((x,j)=>'<option value="'+j+'" '+(sel===j?"selected":"")+'>'+x+'</option>').join("")
 $("#main").innerHTML=`<article id="violin"><div class="vrow"><select id="songV" aria-label="Peça">${options(songs.map(x=>x[0]),violinSong)}</select><button id="won"></button><button id="printV">Imprimir / PDF</button></div>
 <h2>${title}</h2><p>${tip}</p><div class="vrow"><label>Tonalidade <select id="keyV">${options(["Sol maior","Ré maior","Lá maior"],key)}</select></label><label>Modo <select id="modeV">${options(["Ler","Praticar · dedos","Aprender · espelho"],mode)}</select></label><label>Compasso <select id="barV">${options(bars.map((_,j)=>j+1),0)}</select></label><label><input id="loopV" type="checkbox"> Repetir compasso</label></div>
 <div id="paper"></div>
 <div class="vrow dockV"><button id="startV" aria-label="Voltar ao início">⏮</button><button id="prevV">‹ Nota</button><button id="playV">▶ Tocar</button><button id="nextV">Nota ›</button><label>♩ <input id="bpmV" type="number" min="35" max="180" value="88"></label><strong id="trackV"></strong></div>
 <div class="vrow">${[["mel","Melodia",1],["bass","Acompanhamento"],["tick","Metrónomo"],["count","Contagem inicial"],["letters","Lá → A"],["silent","Passos sem som"]].map(([id,t,on])=>`<label><input type="checkbox" id="${id}" ${on?"checked":""}> ${t}</label>`).join("")}</div>
 <section id="learnV"><div id="violinBody">${diagramV.svg}<div class="nutV" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div id="neck"></div></div><div><p class="eyebrow">Violino · 1.ª posição</p><h2 id="pitchV"></h2><p id="whereV"></p><select aria-label="Digitação" id="fingerV"></select><p><label><input type="checkbox" id="allV"> Aplicar a todas as notas iguais</label></p><p>0 indica corda solta. Seleciona uma nota na pauta ou usa os botões para avançar.</p></div></section>
 <details id="testV"><summary>Desafio de leitura · identifica uma nota</summary><p id="askV"></p><div class="vrow" id="answersV"></div><p id="answerV" role="status"></p><button id="againV">Nova pergunta</button></details><p id="errV"></p></article>`
 const on=id=>$("#"+id).checked
 function name(m,oct=true){return (on("letters")?["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"]:["Dó","Dó♯","Ré","Ré♯","Mi","Fá","Fá♯","Sol","Sol♯","Lá","Lá♯","Si"])[m%12]+(oct?Math.floor(m/12)-1:"")}
 function positions(m){return roots.flatMap((v,s)=>{let d=m-v;return d>=0&&d<=7?[{s,d,f:diagramV.fingers[d]}]:[]}).reverse()}
 const desc=x=>namesV[x.s]+" ("+roman[x.s]+") · "+(x.f?"dedo "+x.f:"corda solta")
 function draw(){
  const width=$("#paper").clientWidth||900,per=width<480?2:width<750?3:4
  let abc="X:1\n%%barnumbers 1\nM:4/4\nL:1/4\nK:"+["G","D","A"][key]+"\n"
  events=[]
  bars.forEach((bar,b)=>{
   for(let j=0;j<4;j++){
    if(bar[j]==="-")continue
    let degree=+bar[j]-1,m=roots[key]+[0,2,4,5,7,9,11,12][degree],dur=bar[j+1]==="-"?2:1
    let choices=positions(m),x=choices.find(c=>c.s===savedV[idV()+":"+events.length])||choices[0]
    events.push({m,dur,b,x,choices})
    const pitch=["G,","A,","B,","C","D","E","F","G","A","B","c","d","e","f","g","a"][degree+[0,4,8][key]]
    abc+=(mode?'"^'+x.f+'"':"")+(mode===2?'"_'+name(m,false)+" "+roman[x.s]+'"':"")+pitch+(dur===2?"2":"")+" "
   }
   abc+=b===bars.length-1?"|]":"|"
   if((b+1)%per===0)abc+="\n"
  })
  ABCJS.renderAbc("paper",abc,{add_classes:true,staffwidth:Math.max(width-30,per*185),responsive:"resize",paddingtop:10,paddingbottom:10,format:{barnumbers:1,annotationfont:"Arial 12",staffsep:55}})
  nodes=[...document.querySelectorAll("#paper .abcjs-note")]
  nodes.forEach((g,i)=>{const box=g.getBBox(),hit=document.createElementNS("http://www.w3.org/2000/svg","rect");for(const [attr,value] of Object.entries({x:box.x+box.width/2-12,y:box.y,width:24,height:box.height,fill:"transparent","pointer-events":"all"}))hit.setAttribute(attr,value);g.append(hit);g.setAttribute("role","button");g.setAttribute("tabindex","0");g.setAttribute("aria-label","Nota "+(i+1));g.onclick=()=>jump(i);g.onkeydown=e=>{if(e.key==="Enter")jump(i)}})
  $("#learnV").hidden=mode!==2
  update()
 }
 function update(){
  const {m,b,x,dur,choices}=events[pos]
  nodes.forEach((g,j)=>g.classList.toggle("live",j===pos))
  $("#trackV").textContent=(pos+1)+" / "+events.length+" · c. "+(b+1)
  $("#barV").value=b
  $("#pitchV").textContent=name(m)
  $("#whereV").textContent=desc(x)+" · "+(dur===2?"mínima":"semínima")
  $("#fingerV").innerHTML=options(choices.map(desc),choices.indexOf(x));$("#fingerV").disabled=choices.length===1
  $("#neck").innerHTML=roots.map((v,s)=>`<div class="${x.s===s?"currentString":""}"><b><em>${diagramV.letters[s]}</em>${namesV[s]} · ${roman[s]}</b>${Array.from({length:8},(_,d)=>{
   const here=x.s===s&&x.d===d,used=events.find(e=>e.x.s===s&&e.x.d===d)
   return `<span class="${here?"hot":used?"used":""}">${used?`<i data-f="${used.x.f}">${used.x.f}</i>`:""}<strong>${["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"][(v+d)%12]}<small>${Math.floor((v+d)/12)-1}</small></strong></span>`
  }).join("")}</div>`).join("")
  $("#prevV").disabled=pos===0;$("#nextV").disabled=pos===events.length-1
 }
 function pause(){
  clearTimeout(clock);playing=false
  voices.forEach(v=>{try{v.stop()}catch{}});voices=[]
  if($("#playV"))$("#playV").textContent="▶ Tocar"
 }
 haltViolin=pause
 function tone(m,seconds,gain=.13){
  try{ctx=ctx||new AudioContext();ctx.resume()
  let o=ctx.createOscillator(),a=ctx.createGain(),t=ctx.currentTime
  o.type="triangle";o.frequency.value=440*2**((m-69)/12)
  a.gain.setValueAtTime(.001,t);a.gain.exponentialRampToValueAtTime(gain,t+.012);a.gain.exponentialRampToValueAtTime(.001,t+seconds)
  o.connect(a);a.connect(ctx.destination);o.start();o.stop(t+seconds);voices.push(o);o.onended=()=>voices=voices.filter(z=>z!==o)
  }catch{$("#errV").textContent="Não foi possível iniciar o som."}
 }
 function jump(i){pause();pos=i;update();if(!on("silent"))tone(events[pos].m,.7)}
 function tick(){
  if(!playing)return
  let beat=60/Math.max(35,Math.min(180,+$("#bpmV").value||88))
  if(beatsLeft<0){tone(93,.065);$("#trackV").textContent="Entrada em "+(-beatsLeft);beatsLeft++}
  else{
   let e=events[pos]
   if(beatsLeft===0){
    update()
    if(on("mel"))tone(e.m,beat*e.dur)
    if(on("bass")){
     const bass=roots[key]-12+[0,7,0,5,0,5,7,0][[0,2,4,5,7,9,11,12].indexOf(e.m-roots[key])]
     tone(bass,beat*e.dur,.055);tone(bass+7,beat*e.dur,.03)
    }
    beatsLeft=e.dur
   }
   if(on("tick"))tone(96,.06,.08)
   beatsLeft--
   if(!beatsLeft){
    const next=events[pos+1]
    if(on("loopV")&&next?.b!==e.b)pos=events.findIndex(y=>y.b===e.b)
    else if(next)pos++
    else{clock=setTimeout(()=>{pause();pos=0;update()},beat*1000);return}
   }
  }
  deadline+=beat*1000;clock=setTimeout(tick,Math.max(0,deadline-performance.now()))
 }
 $("#playV").onclick=()=>{if(playing){pause();pos=nodes.findIndex(g=>g.classList.contains("live"));return}
 playing=true;$("#playV").textContent="Ⅱ Pausa";deadline=performance.now();beatsLeft=on("count")?-4:0;tick()}
 $("#prevV").onclick=()=>jump(Math.max(0,nodes.findIndex(g=>g.classList.contains("live"))-1))
 $("#nextV").onclick=()=>jump(Math.min(events.length-1,nodes.findIndex(g=>g.classList.contains("live"))+1))
 $("#startV").onclick=()=>jump(0)
 $("#barV").onchange=e=>jump(events.findIndex(y=>y.b===+e.target.value))
 $("#fingerV").onchange=e=>{pause();const ev=events[nodes.findIndex(g=>g.classList.contains("live"))];pos=events.indexOf(ev);events.forEach((y,j)=>{if(j===pos||on("allV")&&y.m===ev.m)savedV[idV()+":"+j]=ev.choices[+e.target.value].s});save();draw()}
 $("#songV").onchange=e=>{pause();violinSong=+e.target.value;violin()}
 $("#keyV").onchange=e=>{pause();key=+e.target.value;pos=0;draw();won();quiz()}
 $("#modeV").onchange=e=>{pause();pos=nodes.findIndex(g=>g.classList.contains("live"));mode=+e.target.value;draw()}
 $("#letters").onchange=()=>{pause();pos=nodes.findIndex(g=>g.classList.contains("live"));draw();quiz()}
 function won(){$("#won").textContent=savedV[idV()]?"★ Já sei tocar":"☆ Marcar como aprendida"}
 $("#won").onclick=()=>{savedV[idV()]=!savedV[idV()];save();won()}
 $("#printV").onclick=()=>{pause();print()}
 function quiz(){
  const j=Math.floor(Math.random()*events.length),ev=events[j]
  $("#askV").textContent="Compasso "+(ev.b+1)+" · qual é a "+(j-events.findIndex(e=>e.b===ev.b)+1)+".ª nota?"
  $("#answerV").textContent="";$("#answersV").replaceChildren()
  for(let m of [...new Set(events.map(e=>e.m))].sort((a,b)=>a-b)){
   let b=document.createElement("button");b.textContent=name(m);b.onclick=()=>{$("#answerV").textContent=m===ev.m?"Certo! "+desc(ev.x):"Tenta outra vez.";if(m===ev.m)jump(j)};$("#answersV").append(b)
  }
 }
 $("#againV").onclick=quiz;draw();won();quiz()
}

if(deep.get("area")==="pauta"){course="violino";active=resume();view="pauta"}
$("#vtab").onclick=()=>{stop();topic="Todos";course="violino";active=resume();view="pauta";render();$("#main").scrollIntoView()}
function render(){
 if(course!=="violino"&&view==="pauta")view="today"
 $("#vtab").setAttribute("aria-pressed",view==="pauta")
 $(".hero").hidden=view==="pauta"

 const n=names[course], ls=lessons(), l=ls[active]; document.documentElement.style.setProperty("--accent",n[4]);
 $("#instruments").value=course;$("#brandicon").textContent=n[2];
 $("#description").textContent=n[3];$("#hero-title").textContent=n[0];$("#path").textContent=n[1];
 const completed=ls.filter((_,i)=>done[`${course}-${i}`]).length;
 $("#progress").textContent=`${completed} de ${ls.length} aulas concluídas`;
 $("#meter").value=completed;$("#meter").max=ls.length;
 $("#tabA").setAttribute("aria-pressed",view==="aulas");$("#tabB").setAttribute("aria-pressed",view==="biblioteca");$("#tabC").setAttribute("aria-pressed",view==="conservatorio");$("#tabD").setAttribute("aria-pressed",view==="instrumentos");
 $("#storage-note").textContent=storageFailed?"O navegador não deixou guardar o progresso.":"O progresso fica neste navegador.";
 $("#main").className=view==="aulas"?"layout":"";
 $("#today").setAttribute("aria-pressed",view==="today");if(view==="today"){academy();return}
 if(view==="pauta"){violin();return}
 if(view==="conservatorio"){conservatorio(n);return}
 if(view==="instrumentos"){purchase(n);return}
 if(view==="aulas"){
   $("#main").innerHTML=`<aside><p class="eyebrow">Percurso</p>${[...new Set(ordered().map(j=>ls[j][0]))].map(g=>`<div class="unit"><h3>${esc(g)}</h3>${ordered().map(i=>ls[i][0]===g?card(ls[i],i):"").join("")}</div>`).join("")}</aside><article class="panel">
   <p class="eyebrow">Aula ${numberOf(active)} · ${esc(l[0])}</p><h2 tabindex="-1" id="lesson-title">${esc(l[1])}</h2><p class="goal">${esc(l[2])}</p>
    ${video(k())}<div class="practice"><section><h3>Experimenta</h3><p>${esc(l[3])}</p></section><section><h3>Pratica</h3><p>${esc(l[4])}</p></section></div>
   <section class="exercise"><h3>Exercício tocável</h3>${score(l)}
   <div class="controls"><label>Andamento <input id="tempo" type="number" min="30" max="200" inputmode="numeric" value="${tempoStore[k()]||l[7]}" /> bpm</label>
   <button id="listen" class="solid">Ouvir exercício</button><button id="metro">Metrónomo</button><button id="stop">Parar</button></div><p id="sound" role="status" class="quiet"></p><p class="quiet"><small>Áudio sintetizado para referência; não é uma gravação do instrumento.</small></p></section>
   ${related(k())}<section class="criterion"><h3>Avança quando conseguires…</h3><p>${esc(l[5])}</p></section>${active===0?pedagogia():""}
   ${course==="flauta"&&numberOf(active)%3===0?workshop(numberOf(active)/3-1):""}
   <div class="footer"><button id="mark" class="solid" aria-pressed="${!!done[k()]}">${done[k()]?"✓ Concluída · desfazer":"Marcar como concluída"}</button>${numberOf(active)<ls.length?'<button id="next">Próxima aula</button>':""}<button id="print">Imprimir aula</button></div>
   </article>`;
   document.querySelectorAll("[data-lesson]").forEach(b=>b.onclick=()=>choose(Number(b.dataset.lesson)));
   document.querySelectorAll("[data-video]").forEach(b=>b.onclick=()=>{
 const slot=b.nextElementSibling;
 if(b.getAttribute("aria-expanded")==="true"){slot.replaceChildren();b.setAttribute("aria-expanded","false");b.textContent="Ver aqui";return}
 stop(); const f=document.createElement("iframe");f.className="video-embed";f.title="Vídeo de demonstração";f.allowFullscreen=true;f.referrerPolicy="strict-origin-when-cross-origin";f.src="https://www.youtube-nocookie.com/embed/"+b.dataset.video;slot.replaceChildren(f);b.setAttribute("aria-expanded","true");b.textContent="Fechar vídeo";
 });
 if(course==="flauta"&&numberOf(active)%3===0)wireLab(numberOf(active)/3-1);
 $("#listen").onclick=()=>play(false);$("#metro").onclick=()=>play(true);$("#stop").onclick=stop;
   $("#tempo").onchange=()=>{
      const val=Math.min(200,Math.max(30,Number($("#tempo").value)||l[7]));tempoStore[k()]=val;$("#tempo").value=val;persist()
   };
   $("#mark").onclick=()=>{done[k()]=!done[k()];persist();stop();render();$("#mark").focus()};
   $("#print").onclick=()=>print();
   if($("#next"))$("#next").onclick=()=>choose(ordered()[numberOf(active)]);
 }else{
   const items=REPS[course].filter(x=>topic==="Todos"||x[0]===topic);
   $("#main").innerHTML=`<section class="panel library"><p class="eyebrow">Partituras e métodos</p><h2>Biblioteca de ${n[0].toLowerCase()}</h2><p>Os níveis são orientações para escolher repertório, não equivalências entre métodos.</p><label>Dificuldade <select id="difficulty">${levelOptions.map(x=>`<option ${x===topic?"selected":""}>${x}</option>`).join("")}</select></label><div class="resources">${items.map(x=>`<a href="${esc(x[3])}" rel="noopener noreferrer" target="_blank"><span class="tag">${esc(x[0])}</span><strong>${esc(x[1])}</strong><span>${esc(x[2])}</span></a>`).join("")||"<p>Sem referências neste nível para este instrumento.</p>"}</div><p><a href="https://imslp.org/" target="_blank" rel="noopener noreferrer">Abrir também a biblioteca IMSLP</a></p></section>`;
   const search=document.createElement("input")
   search.type="search";search.placeholder="Título, autor ou método";search.setAttribute("aria-label","Pesquisar repertório")
   const grid=$(".resources")
   grid.before(search)
   const empty=document.createElement("p");empty.hidden=true;empty.textContent="Sem resultados. Experimenta outro título ou nível.";grid.after(empty)
   const cards=[...grid.querySelectorAll("a")]
   cards.forEach((a,j)=>{
    const box=document.createElement("div"),b=document.createElement("button"),p=profile(),idx=REPS[course].indexOf(items[j])
    a.replaceWith(box);box.append(a,b)
    b.textContent=p.goal===idx?"✓ Retirar do plano":"Incluir no plano"
    b.onclick=()=>{if(p.goal===idx)delete p.goal;else p.goal=idx;savePlan();$("#today").click()}
   })
   const norm=x=>x.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()
   search.oninput=()=>{cards.forEach(a=>a.parentElement.hidden=!norm(a.textContent).includes(norm(search.value)));empty.hidden=!cards.length||cards.some(a=>!a.parentElement.hidden)}
   const samples={"flute":[{"id":"1","title":"Greensleeves · Traditional English","url":"https://www.flutetunes.com/tunes.php?id=1"},{"id":"590","title":"March in D major from Notebook for Anna Magdalena Bach , BWV Anh. 122 C.P.E. Bach Flute solo","url":"https://www.flutetunes.com/tunes.php?id=590"},{"id":"2295","title":"Polonaise from Notebook for Anna Magdalena Bach , BWV Anh. 125 C.P.E. Bach Flute duet","url":"https://www.flutetunes.com/tunes.php?id=2295"},{"id":"715","title":"Poco adagio from Sonata for Solo Flute in A minor , Wq.132 / H.564, Mvmt. 1 C.P.E. Bach Flute solo","url":"https://www.flutetunes.com/tunes.php?id=715"},{"id":"723","title":"Allegro from Sonata for Solo Flute in A minor , Wq.132 / H.564, Mvmt. 2 C.P.E. Bach Flute solo","url":"https://www.flutetunes.com/tunes.php?id=723"},{"id":"731","title":"Allegro from Sonata for Solo Flute in A minor , Wq.132 / H.564, Mvmt. 3 C.P.E. Bach Flute solo","url":"https://www.flutetunes.com/tunes.php?id=731"},{"id":"2393","title":"Invention No. 1 in C major BWV 772 J.S. Bach Flute duet","url":"https://www.flutetunes.com/tunes.php?id=2393"},{"id":"2544","title":"Invention No. 10 in G major BWV 781 J.S. Bach Flute duet","url":"https://www.flutetunes.com/tunes.php?id=2544"},{"id":"2554","title":"Invention No. 11 in G minor BWV 782 J.S. Bach Flute duet","url":"https://www.flutetunes.com/tunes.php?id=2554"},{"id":"2562","title":"Invention No. 12 in A major BWV 783 J.S. Bach Flute duet","url":"https://www.flutetunes.com/tunes.php?id=2562"},{"id":"2574","title":"Invention No. 13 in A minor BWV 784 J.S. Bach Flute duet","url":"https://www.flutetunes.com/tunes.php?id=2574"},{"id":"2592","title":"Invention No. 14 in B-flat major BWV 785 J.S. Bach Flute duet","url":"https://www.flutetunes.com/tunes.php?id=2592"},{"id":"2603","title":"Invention No. 15 in B minor BWV 786 J.S. Bach Flute duet","url":"https://www.flutetunes.com/tunes.php?id=2603"},{"id":"2421","title":"Invention No. 2 in C minor BWV 773 J.S. Bach Flute duet","url":"https://www.flutetunes.com/tunes.php?id=2421"},{"id":"2433","title":"Invention No. 3 in D major BWV 774 J.S. Bach Flute duet","url":"https://www.flutetunes.com/tunes.php?id=2433"},{"id":"2461","title":"Invention No. 4 in D minor BWV 775 J.S. Bach Flute duet","url":"https://www.flutetunes.com/tunes.php?id=2461"},{"id":"2473","title":"Invention No. 5 in E-flat major BWV 776 J.S. Bach Flute duet","url":"https://www.flutetunes.com/tunes.php?id=2473"},{"id":"2485","title":"Invention No. 6 in E major BWV 777 J.S. Bach Flute duet","url":"https://www.flutetunes.com/tunes.php?id=2485"},{"id":"2497","title":"Invention No. 7 in E minor BWV 778 J.S. Bach Flute duet","url":"https://www.flutetunes.com/tunes.php?id=2497"},{"id":"140","title":"Invention No. 8 in F major BWV 779 J.S. Bach Flute solo","url":"https://www.flutetunes.com/tunes.php?id=140"},{"id":"2510","title":"Invention No. 8 in F major BWV 779 J.S. Bach Flute duet","url":"https://www.flutetunes.com/tunes.php?id=2510"},{"id":"2522","title":"Invention No. 9 in F minor BWV 780 J.S. Bach Flute duet","url":"https://www.flutetunes.com/tunes.php?id=2522"},{"id":"172","title":"Little Fugue in G minor BWV 578 J.S. Bach Flute duet","url":"https://www.flutetunes.com/tunes.php?id=172"},{"id":"3977","title":"Little Fugue in G minor BWV 578 J.S. Bach Flute quartet","url":"https://www.flutetunes.com/tunes.php?id=3977"},{"id":"242","title":"Toccata and Fugue in D minor BWV 565 J.S. Bach Flute duet","url":"https://www.flutetunes.com/tunes.php?id=242"},{"id":"418","title":"Wachet auf, ruft uns die Stimme BWV 140 J.S. Bach Flute solo","url":"https://www.flutetunes.com/tunes.php?id=418"},{"id":"2622","title":"Wie schön leuchtet der Morgenstern BWV 1 J.S. Bach Flute solo","url":"https://www.flutetunes.com/tunes.php?id=2622"},{"id":"803","title":"Andante from Brandenburg Concerto No. 2 in F major , BWV 1047, Mvmt. 2 J.S. Bach Flute trio","url":"https://www.flutetunes.com/tunes.php?id=803"},{"id":"739","title":"Andante from Brandenburg Concerto No. 4 in G major , BWV 1049, Mvmt. 2 J.S. Bach Flute trio","url":"https://www.flutetunes.com/tunes.php?id=739"},{"id":"133","title":"Prelude from Cello Suite No. 1 in G major , BWV 1007, Mvmt. 1 J.S. Bach Flute solo","url":"https://www.flutetunes.com/tunes.php?id=133"},{"id":"199","title":"Allemande from Cello Suite No. 1 in G major , BWV 1007, Mvmt. 2 J.S. Bach Flute solo","url":"https://www.flutetunes.com/tunes.php?id=199"}],"imslp":[{"title":"List of cantatas by Johann Sebastian Bach","url":"https://imslp.org/wiki/List_of_cantatas_by_Johann_Sebastian_Bach"},{"title":"Presto in D minor, F.25/2 (Bach, Wilhelm Friedemann)","url":"https://imslp.org/wiki/Presto_in_D_minor%2C_F.25%2F2_(Bach%2C_Wilhelm_Friedemann)"},{"title":"Presto in D minor, F. 25.2 (Bach, Wilhelm Friedemann)","url":"https://imslp.org/wiki/Presto_in_D_minor%2C_F._25.2_(Bach%2C_Wilhelm_Friedemann)"},{"title":"Prelude and Fugue in E-flat major (Bach, Johann Christoph)","url":"https://imslp.org/wiki/Prelude_and_Fugue_in_E-flat_major_(Bach%2C_Johann_Christoph)"},{"title":"Fugues and Fughettas for Clavichord, BWV 944-962 (Bach, Johann Sebastian)","url":"https://imslp.org/wiki/Fugues_and_Fughettas_for_Clavichord%2C_BWV_944-962_(Bach%2C_Johann_Sebastian)"},{"title":"Concerto for 2 Violins, BWV 1043 (Bach, Johann Sebastian)","url":"https://imslp.org/wiki/Concerto_for_2_Violins%2C_BWV_1043_(Bach%2C_Johann_Sebastian)"},{"title":"Concerto for Flute, Violin and Harpsichord, BWV 1044 (Bach, Johann Sebastian)","url":"https://imslp.org/wiki/Concerto_for_Flute%2C_Violin_and_Harpsichord%2C_BWV_1044_(Bach%2C_Johann_Sebastian)"},{"title":"Cantatas, BWV 61-70 (Bach, Johann Sebastian)","url":"https://imslp.org/wiki/Cantatas%2C_BWV_61-70_(Bach%2C_Johann_Sebastian)"},{"title":"Vom Himmel kam der Engel Schaar, BWV 607 (Bach, Johann Sebastian)","url":"https://imslp.org/wiki/Vom_Himmel_kam_der_Engel_Schaar%2C_BWV_607_(Bach%2C_Johann_Sebastian)"},{"title":"Adagio in G, BWV 968 (Bach, Johann Sebastian)","url":"https://imslp.org/wiki/Adagio_in_G%2C_BWV_968_(Bach%2C_Johann_Sebastian)"}]}
   search.placeholder="Obra, compositor ou palavra-chave"
   search.maxLength=100
   const remote=document.createElement("section")
   remote.className="finder"
   grid.before(remote)
   remote.innerHTML=`<button class="solid" id="findScores">Pesquisar nos dois sites</button>
   <p class="quiet">A escrita filtra a seleção do Estúdio. Prima Enter para enviar apenas a pesquisa ao FluteTunes e ao IMSLP. O filtro de dificuldade aplica-se à seleção local.</p>
   <div id="reader" hidden></div><div class="catalogs"><div id="flute"></div><div id="imslp"></div></div><h3>Seleção do Estúdio</h3>`
   const reader=$("#reader")
   let serial=0,selection=0
   function close(){selection++;reader.replaceChildren();reader.hidden=true}
   async function get(params){
    const res=await fetch("/api/scores?"+new URLSearchParams(params))
    if(!res.ok)throw Error()
    return res.json()
   }
   const link=(url,label)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(label)+' ↗</a>'
   async function show(row){
    close();const token=selection
    reader.hidden=false
    reader.innerHTML='<button id="closeScore">Fechar</button><h3>'+esc(row.title)+'</h3>'+link(row.url,"Original no FluteTunes")+'<div id="media">A abrir…</div>'
    $("#closeScore").onclick=close
    reader.scrollIntoView({block:"start"})
    const media=$("#media")
    try{
     const {pdf,audio}=row.id==="1"?{pdf:"https://www.flutetunes.com/tunes/greensleeves.pdf",audio:"https://www.flutetunes.com/tunes/greensleeves.mp3"}:await get({source:"flute",id:row.id})
     if(token!==selection)return
     media.innerHTML=(audio?'<audio controls preload="none" src="'+esc(audio)+'"></audio>':'<p>Sem MP3 direto.</p>')+(pdf?'<iframe title="Partitura em PDF" referrerpolicy="no-referrer" src="'+esc(pdf)+'"></iframe>':'<p>Sem PDF direto.</p>')+'<small>Se o navegador não mostrar o PDF ou o áudio, abre a página original.</small>'
    }catch{media.textContent="Não foi possível carregar os ficheiros. Usa a página original."}
   }
   async function find(){
    const q=search.value.trim()
    if(!q){search.focus();return}
    const current=++serial
    close()
    for(const source of ["flute","imslp"]){
     const box=remote.querySelector("#"+source),isF=source==="flute"
     const url=(isF?"https://www.flutetunes.com/tunes.php?q=":"https://imslp.org/index.php?title=Special:Search&search=")+encodeURIComponent(q)
     box.innerHTML="<h3>"+(isF?"FluteTunes":"IMSLP")+"</h3>"+link(url,"Ver todos na fonte")+'<p role="status">A pesquisar…</p>'
     const status=box.querySelector("p")
     function draw(rows,offline=false){
      if(current!==serial)return
      status.textContent=offline?"Fonte indisponível. A mostrar exemplos guardados que coincidem com a pesquisa.":!rows.length?"Sem resultados.":isF?"Escolhe para abrir a partitura e o áudio disponíveis.":"Abre a obra para escolher a edição e as gravações no IMSLP."
      for(const row of rows){
       if(!isF){box.insertAdjacentHTML("beforeend","<p>"+link(row.url,row.title)+"</p>");continue}
       const b=document.createElement("button");b.textContent=row.title;b.onclick=()=>show(row);box.append(b)
      }
     }
     get({source,q}).then(rows=>draw(rows)).catch(()=>draw(samples[source].filter(x=>norm(x.title).includes(norm(q))),true))
    }
   }
   $("#findScores").onclick=find
   search.onkeydown=e=>{if(e.key==="Enter")find()}
   const local=search.oninput
   search.oninput=()=>{local();serial++;close();remote.querySelector("#flute").replaceChildren();remote.querySelector("#imslp").replaceChildren()}
   $("#difficulty").onchange=e=>{topic=e.target.value;render();$("#difficulty").focus()};
 }
}
async function play(metro,piece){
 stop(); const serial=playSerial,status=$("#sound");
 try{
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error();
 ctx=ctx||new AC();await ctx.resume();if(serial!==playSerial)return;
 const l=lessons()[active], bpm=Math.min(200,Math.max(30,Number($("#tempo").value)||l[7])), beat=60/bpm;
 const sound=(freq,start,length,kind,n=1)=>{
   const o=ctx.createOscillator(), gain=ctx.createGain();o.type=kind;o.frequency.value=freq;
   gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.12/Math.sqrt(n),start+.018);
   gain.gain.exponentialRampToValueAtTime(.0001,start+Math.max(.06,length));
   o.connect(gain);gain.connect(ctx.destination);o.start(start);o.stop(start+Math.max(.06,length)+.025);running.push(o);
   o.onended=()=>{running=running.filter(x=>x!==o);o.disconnect();gain.disconnect()};
 };
 let t=ctx.currentTime+.08;
 if(metro){
 status.textContent=`Metrónomo a ${bpm} bpm.`;
 let b=0;
 const schedule=()=>{while(t<ctx.currentTime+.16){sound(b++%(course==="flauta"&&numberOf(active)===15?3:4)===0?1050:790,t,.075,"sine");t+=beat}timer=setTimeout(schedule,45)};
 schedule();
 }else{
 status.textContent=`A tocar a ${bpm} bpm.`;
 phrase(piece||l[6]).forEach(x=>{const len=x.dur*beat*(!piece&&l[8]==="meio"?.5:1);
 x.tones.forEach(nt=>{if(nt===".")return;sound(nt==="x"?290:440*2**((midi(nt)-69)/12),t,nt==="x"?.08:len*.93,nt==="x"?"triangle":course==="flauta"?"sine":"triangle",x.tones.length)});t+=len});
 timer=setTimeout(()=>{if(serial===playSerial)status.textContent="Fim do exercício."},(t-ctx.currentTime)*1000);
 }
 }catch{if(serial===playSerial)status.textContent="O navegador não conseguiu iniciar o áudio."}
}
$("#instruments").onchange=e=>{stop();course=e.target.value;topic="Todos";regime="Todos";nivel="Todos";active=resume();persist();render()};
$("#tabC").onclick=()=>{stop();view="conservatorio";render()};
$("#tabD").onclick=()=>{stop();view="instrumentos";render()};
$("#tabA").onclick=()=>{stop();view="aulas";render()};$("#tabB").onclick=()=>{stop();view="biblioteca";render()};
render();
})();
