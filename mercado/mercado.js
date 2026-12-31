'use strict';
const SB='https://lethcsvdalofkgstfjti.supabase.co',SK='sb_publishable_IpHLpasmFFlnRkCtiN_E1g_i4Ojz3CS';
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ABAS=[['op','Boas compras'],['pr','Preços'],['nv','Novos'],['sa','Saíram']],GR=[['','Tudo'],['cores','Cores'],['equip','Equipamentos'],['mix','Mix'],['skins','Skins'],['outros','Outros']],CT=['','Powerful','Nimble','Agile','Lucky','Elemental'];
const guarda={get(k,d){try{return localStorage.getItem('mm-'+k)??d}catch(e){return d}},set(k,v){try{localStorage.setItem('mm-'+k,v)}catch(e){}}};
let D=null,V=null,aba=guarda.get('aba','op'),moeda=+guarda.get('moeda','2'),grupo='',lim=60,ord=['n',-1];
if(!ABAS.some(a=>a[0]===aba))aba='op';if(moeda!==1)moeda=2;
const nf=(n,d=1)=>n.toLocaleString('pt-BR',{maximumFractionDigits:d});
const curto=n=>n>=1e9?nf(n/1e9,2)+'B':n>=1e6?nf(n/1e6,n>=1e8?0:1)+'M':n>=1e4?nf(n/1e3,0)+'k':nf(n,n<10?2:0);
const val=(n,m=moeda)=>curto(n)+(m===1?' Cash':' GP'),pct=x=>nf(Math.abs(x)*100,0)+'%';
const ha=s=>{s=Math.max(0,D.agora-s);return s<3600?`há ${Math.max(1,s/60|0)} min`:s<86400?`há ${s/3600|0} h`:`há ${s/86400|0} dia${s<172800?'':'s'}`};
const medi=a=>{a=a.slice().sort((x,y)=>x-y);const n=a.length;return n?n%2?a[n>>1]:(a[n/2-1]+a[n/2])/2:0};

/* agrupa por item + moeda e calcula o que interessa */
function calcula(j){const G=new Map,hoje=j.agora;
 const A=j.anuncios.map(([id,ch,g,nome,nivel,cresc,fig,qtd,un,m,criado,saiu])=>({id,ch,g,nome,nivel,cresc,fig,qtd,un,m,criado,saiu,core:ch[0]==='2',est:+ch.split(':')[2]||0}));
 for(const a of A){const k=a.ch+'|'+a.m;let x=G.get(k);if(!x)G.set(k,x={k,ch:a.ch,m:a.m,nome:a.nome,g:a.g,core:a.core,est:a.est,idx:+a.ch.split(':')[1],on:[],off:[],dias:[]});(a.saiu?x.off:x.on).push(a)}
 for(const[ch,m,dia,mi,me,ma,n,q]of j.dias){const x=G.get(ch+'|'+m);if(x)x.dias.push({dia,mi:+mi,me:+me,ma:+ma,n,q})}
 for(const x of G.values()){x.dias.sort((a,b)=>a.dia<b.dia?-1:1);const u=x.on.map(a=>a.un);x.n=u.length;x.q=x.on.reduce((s,a)=>s+a.qtd,0);x.mi=Math.min(...u);x.ma=Math.max(...u);x.me=u.reduce((a,b)=>a+b,0)/u.length;x.mid=medi(u);
  x.sai7=x.off.filter(a=>hoje-a.saiu<7*86400).length;
  /* tendência: média dos 3 últimos dias contra os 7 anteriores */
  const r=x.dias.slice(-3),p=x.dias.slice(-10,-3),mm=l=>l.reduce((a,d)=>a+d.me,0)/l.length;x.te=r.length&&p.length>=2?mm(r)/mm(p)-1:null;
  x.mi30=Math.min(...x.dias.slice(-30).map(d=>d.mi));x.ma30=Math.max(...x.dias.slice(-30).map(d=>d.ma))}
 for(const a of A)if(!a.saiu)avalia(a,G.get(a.ch+'|'+a.m));
 return{A,G}}
/* compara o anúncio com os outros iguais (ativos e os que saíram em 14 dias); core só com nível parecido */
function avalia(a,x){const p=[...x.on,...x.off].filter(b=>b!==a&&(!a.core||Math.abs(b.nivel-a.nivel)<=5)).map(b=>b.un);a.base=p.length;if(p.length<3)return;
 a.ref=medi(p);a.d=1-a.un/a.ref;
 if(a.d>=.9)a.sel=['Confira','av','Preço muito fora do normal. Pode ser engano ou um item diferente.'];
 else if(a.d>=.15){const cai=x.te!=null&&x.te<=-.1;
  if(cai)a.sel=['Barato, mas caindo','av',`O preço médio caiu ${pct(x.te)} nos últimos dias. Pode baixar mais.`];
  else if(a.d>=.25&&x.sai7>=2)a.sel=['Boa compra','bom',`Tem saída: ${x.sai7} anúncios saíram em 7 dias.`];
  else a.sel=['Barato','bom',x.sai7?`${x.sai7} anúncio${x.sai7>1?'s':''} saiu em 7 dias.`.replace(/s saiu/,'s saíram'):'Ainda sem sinal de que sai rápido.']}
 else if(a.d<=-.3)a.sel=['Caro','ruim','']}

/* desenho */
const foto=x=>`<span class="im">${x.core?`<img loading="lazy" alt="" src="https://mixmasterarena.com/hench/${x.idx??x.ch.split(':')[1]}.png" onerror="if(!this.dataset.r){this.dataset.r=1;this.src='https://reforged.com.br/dados/cores_pe/${x.idx??x.ch.split(':')[1]}.png?v=2'}else this.replaceWith('${esc(x.nome[0])}')">`:esc(x.nome[0])}</span>`;
const nome=a=>esc(a.nome)+(a.est?' '+'★'.repeat(a.est):''),tag=s=>s?`<span class="tg ${s[1]}">${s[0]}</span>`:'';
const det=a=>[a.core?'Nv '+a.nivel:'',a.core?CT[a.cresc]||'':'',a.qtd>1?nf(a.qtd)+' un.':''].filter(Boolean).join(' · ');
const passa=x=>x.m===moeda&&(!grupo||x.g===grupo)&&V.q.every(p=>x.busca.includes(p));
const limpa=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g,'');
const vazio=(t,s)=>`<div class="ls"><div class="vz"><b>${t}</b>${s}</div></div>`;
const linha=(a,extra)=>`<button class="li" data-k="${esc(a.ch+'|'+a.m)}">${foto(a)}<span><b>${nome(a)}</b> ${extra.t||''}<small>${extra.s}</small></span><span class="pr"><b>${val(a.un)}</b><small>${a.qtd>1?'por unidade':extra.p||''}</small></span></button>`;
const lista=(L,f)=>`<div class="ls">${L.slice(0,lim).map(f).join('')}${L.length>lim?`<button class="mais" id="mais">Mostrar mais (${L.length-lim})</button>`:''}</div>`;
function pinta(){if(!V)return;V.q=limpa($('q').value).split(' ').filter(Boolean);
 $('nav').innerHTML=ABAS.map(([k,t])=>`<button role="tab" data-a="${k}" aria-selected="${aba===k}">${t}</button>`).join('');
 $('moe').innerHTML=[[2,'GP'],[1,'Cash']].map(([k,t])=>`<button data-m="${k}" aria-pressed="${moeda===k}">${t}</button>`).join('');
 const tem=new Set(V.A.filter(a=>!a.saiu&&a.m===moeda).map(a=>a.g));if(grupo&&!tem.has(grupo))grupo='';
 $('gru').innerHTML=GR.filter(([k])=>!k||tem.has(k)).map(([k,t])=>`<button data-g="${k}" aria-pressed="${grupo===k}">${t}</button>`).join('');
 const on=V.A.filter(a=>!a.saiu),c=D.cotacao,u=c[c.length-1],o=c[c.length-2];
 $('res').innerHTML=`<span><b>${nf(on.length)}</b> anúncios</span><span><b>${nf(on.filter(a=>D.agora-a.criado<86400).length)}</b> novos em 24 h</span>${u?`<span><b>${nf(u[1],0)} GP</b> por Cash${o?` <span class="${u[1]>=o[1]?'bom':'ruim'}">${u[1]>=o[1]?'▲':'▼'} ${pct(u[1]/o[1]-1)}</span>`:''}</span>`:''}`;
 $('ct').innerHTML={op,pr,nv,sa}[aba]()}
const LEG='A comparação usa o preço do meio (mediana) de pelo menos 3 anúncios do mesmo item, ativos ou que saíram em 14 dias. Core só é comparado com nível parecido, até 5 de diferença. É uma ajuda, não uma garantia.';
function op(){const L=V.A.filter(a=>!a.saiu&&a.sel&&a.d>0&&passa(a)).sort((a,b)=>(b.sel[0]==='Boa compra')-(a.sel[0]==='Boa compra')||(a.sel[1]==='av')-(b.sel[1]==='av')||b.d-a.d);
 return(L.length?lista(L,a=>linha(a,{t:tag(a.sel),s:`${det(a)?det(a)+' · ':''}${pct(a.d)} abaixo do normal (${val(a.ref)})<br>${a.sel[2]}`,p:ha(a.criado)})):vazio('Nada barato agora','Quando aparecer um preço pelo menos 15% abaixo do normal, ele entra aqui.'))+`<p class="nt">${LEG}</p>`}
const COL=[['nome','Item'],['n','Anúncios'],['q','Quantidade','so'],['mi','Mínimo'],['me','Média'],['ma','Máximo'],['te','Tendência','so']];
const tend=t=>t==null?'<span class="mt">—</span>':Math.abs(t)<.03?'<span class="mt">estável</span>':`<span class="${t>0?'bom':'ruim'}">${t>0?'▲':'▼'} ${pct(t)}</span>`;
function pr(){const[k,s]=ord,L=[...V.G.values()].filter(x=>x.n&&passa(x)).sort((a,b)=>(k==='nome'?a.nome.localeCompare(b.nome):(a[k]??-9)-(b[k]??-9))*s||b.n-a.n);
 return L.length?`<table class="tb"><thead><tr>${COL.map(([c,t])=>`<th${ord[0]===c?` aria-sort="${ord[1]>0?'ascending':'descending'}"`:''}><button data-o="${c}">${t}${ord[0]===c?ord[1]>0?' ↑':' ↓':''}</button></th>`).join('')}</tr></thead><tbody>${L.slice(0,lim).map(x=>`<tr data-k="${esc(x.k)}"><td><button class="no">${foto(x)}<span>${nome(x)}</span></button></td><td data-r="Anúncios">${x.n}</td><td class="so">${nf(x.q)}</td><td data-r="Mínimo">${val(x.mi)}</td><td data-r="Média">${val(x.me)}</td><td data-r="Máximo">${val(x.ma)}</td><td class="so">${tend(x.te)}</td></tr>`).join('')}</tbody></table>${L.length>lim?`<button class="mais" id="mais">Mostrar mais (${L.length-lim})</button>`:''}<p class="nt">Preço por unidade. Toque em um item para ver o gráfico e os anúncios.</p>`:vazio('Nenhum item encontrado','Mude a busca, a moeda ou a categoria.')}
function nv(){const L=V.A.filter(a=>!a.saiu&&passa(a)).sort((a,b)=>b.criado-a.criado);return L.length?lista(L,a=>linha(a,{t:tag(a.sel),s:[det(a),ha(a.criado)].filter(Boolean).join(' · ')})):vazio('Nenhum anúncio aqui','Mude a busca, a moeda ou a categoria.')}
function sa(){const L=V.A.filter(a=>a.saiu&&passa(a)).sort((a,b)=>b.saiu-a.saiu);return(L.length?lista(L,a=>linha(a,{s:[det(a),'saiu '+ha(a.saiu),`ficou ${Math.max(1,Math.round((a.saiu-a.criado)/3600))} h`].filter(Boolean).join(' · ')})):vazio('Nada saiu ainda','Os anúncios que sumirem do Mercado aparecem aqui.'))+'<p class="nt">Sair quer dizer vendido, retirado ou vencido. O jogo não informa qual dos três.</p>'}

/* detalhe com gráfico: faixa mínimo–máximo e linha da média por dia */
const LG=()=>innerWidth<720?330:600;
function grafico(ds,m){if(ds.length<2)return'<p class="nt" style="margin-left:0">O gráfico aparece a partir do segundo dia de coleta.</p>';
 const W=LG(),H=220,L=62,R=14,T=12,B=28,hi=Math.max(...ds.map(d=>d.ma)),lo=Math.min(...ds.map(d=>d.mi)),pad=(hi-lo)*.08||hi*.1,a=Math.max(0,lo-pad),b=hi+pad,t0=Date.parse(ds[0].dia),t1=Date.parse(ds[ds.length-1].dia);
 const X=d=>L+(Date.parse(d.dia)-t0)/(t1-t0)*(W-L-R),Y=v=>T+(b-v)/(b-a)*(H-T-B),dt=d=>d.dia.slice(8)+'/'+d.dia.slice(5,7),p=(k)=>ds.map(d=>X(d).toFixed(1)+' '+Y(d[k]).toFixed(1));
 return`<svg viewBox="0 0 ${W} ${H}" id="gf" role="img" aria-label="Preço por dia: de ${val(ds[0].me,m)} em ${dt(ds[0])} a ${val(ds[ds.length-1].me,m)} em ${dt(ds[ds.length-1])}">${[0,.5,1].map(f=>{const v=a+(b-a)*f;return`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L-8}" y="${Y(v)+4}" text-anchor="end">${curto(v)}</text>`}).join('')}<path d="M${p('ma').join('L')}L${p('mi').reverse().join('L')}Z" fill="var(--faixa)"/><path d="M${p('me').join('L')}" fill="none" stroke="var(--act)" stroke-width="2.500" stroke-linejoin="round"/><text x="${L}" y="${H-8}">${dt(ds[0])}</text><text x="${W-R}" y="${H-8}" text-anchor="end">${dt(ds[ds.length-1])}</text><g id="gc" hidden><line y1="${T}" y2="${H-B}" stroke="var(--mut)"/><circle r="5" fill="var(--act)" stroke="var(--card)" stroke-width="2"/></g></svg><p class="dica" id="gd">Linha: preço médio. Faixa: do mínimo ao máximo do dia.</p>`}
function abre(k){const x=V.G.get(k);if(!x)return;const L=x.on.slice().sort((a,b)=>a.un-b.un),F=x.off.slice().sort((a,b)=>b.saiu-a.saiu).slice(0,8),ds=x.dias.slice(-30),pos=x.n&&x.ma30>x.mi30&&ds.length>4?(x.mi-x.mi30)/(x.ma30-x.mi30):null;
 $('dg').innerHTML=`<div class="dc"><div class="dt">${foto(x)}<div><h2>${nome(x)}</h2><small class="mt">${x.n} anúncio${x.n===1?'':'s'} · ${nf(x.q)} unidade${x.q===1?'':'s'}</small></div><button class="x" id="fx" aria-label="Fechar">×</button></div>
 ${x.n?`<div class="es"><span>Mínimo<b>${val(x.mi,x.m)}</b></span><span>Média<b>${val(x.me,x.m)}</b></span><span>Máximo<b>${val(x.ma,x.m)}</b></span></div>`:''}
 <p>${x.te==null?'Ainda não há dias suficientes para mostrar a tendência.':`Tendência: ${tend(x.te)} nos últimos dias.`}${pos==null?'':pos<=.2?' O menor preço de hoje está <b class="bom">perto do mais baixo em 30 dias</b>.':pos>=.7?' O menor preço de hoje está <b class="ruim">alto para os últimos 30 dias</b>.':''}</p>
 <h3>Preço por dia</h3>${grafico(ds,x.m)}
 ${L.length?`<h3>Anúncios agora</h3>${L.map(a=>`<div class="li"><span><b>${val(a.un,x.m)}</b> ${tag(a.sel)}<small>${[det(a),ha(a.criado),a.d!=null?a.d>=.01?pct(a.d)+' abaixo do normal':a.d<=-.01?pct(a.d)+' acima do normal':'no preço normal':''].filter(Boolean).join(' · ')}</small></span><span class="pr"><small>${a.qtd>1?'total '+val(a.un*a.qtd,x.m):''}</small></span></div>`).join('')}`:''}
 ${F.length?`<h3>Saíram há pouco</h3>${F.map(a=>`<div class="li"><span><b>${val(a.un,x.m)}</b><small>${[det(a),ha(a.saiu)].filter(Boolean).join(' · ')}</small></span></div>`).join('')}`:''}</div>`;
 $('dg').showModal();$('dg').scrollTop=0;$('fx').onclick=()=>$('dg').close();
 const g=$('gf');if(g){const W=g.viewBox.baseVal.width,t0=Date.parse(ds[0].dia),t1=Date.parse(ds[ds.length-1].dia),hi=Math.max(...ds.map(d=>d.ma)),lo=Math.min(...ds.map(d=>d.mi)),pad=(hi-lo)*.08||hi*.1,a=Math.max(0,lo-pad),b=hi+pad;
  g.onpointermove=g.onpointerdown=e=>{const r=g.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*W,X=d=>62+(Date.parse(d.dia)-t0)/(t1-t0)*(W-76),d=ds.reduce((m,d)=>Math.abs(X(d)-px)<Math.abs(X(m)-px)?d:m),c=$('gc');c.hidden=false;c.removeAttribute('hidden');c.children[0].setAttribute('x1',X(d));c.children[0].setAttribute('x2',X(d));c.children[1].setAttribute('cx',X(d));c.children[1].setAttribute('cy',12+(b-d.me)/(b-a)*180);
   $('gd').textContent=`${d.dia.slice(8)}/${d.dia.slice(5,7)}: média ${val(d.me,x.m)}, de ${val(d.mi,x.m)} a ${val(d.ma,x.m)}, ${d.n} anúncio${d.n===1?'':'s'}`}}}
$('dg').onclick=e=>{if(e.target===$('dg'))$('dg').close()};
$('nav').onclick=e=>{const b=e.target.closest('button');if(b){aba=b.dataset.a;lim=60;guarda.set('aba',aba);pinta()}};
$('moe').onclick=e=>{const b=e.target.closest('button');if(b){moeda=+b.dataset.m;lim=60;guarda.set('moeda',moeda);pinta()}};
$('gru').onclick=e=>{const b=e.target.closest('button');if(b){grupo=b.dataset.g;lim=60;pinta()}};
$('q').oninput=()=>{lim=60;pinta()};
$('ct').onclick=e=>{if(e.target.closest('#mais')){lim+=100;pinta();return}const o=e.target.closest('[data-o]');if(o){const c=o.dataset.o;ord=[c,ord[0]===c?-ord[1]:c==='nome'||c==='mi'?1:-1];pinta();return}const k=e.target.closest('[data-k]');if(k)abre(k.dataset.k)};
async function carrega(){try{const r=await fetch(SB+'/rest/v1/rpc/mercado_dados',{method:'POST',cache:'no-store',headers:{apikey:SK,'Content-Type':'application/json'},body:'{}'});if(!r.ok)throw 0;D=await r.json();V=calcula(D);for(const x of[...V.A,...V.G.values()])x.busca=limpa(x.nome);
  if(!D.coleta){$('st').textContent='Sem dados ainda';$('ct').innerHTML=vazio('Esperando a primeira coleta','Os preços aparecem aqui assim que o Coletor ler o Mercado.');$('res').innerHTML='';return}
  const v=D.agora-D.coleta;$('st').innerHTML=`Atualizado ${ha(D.coleta)}${v>5400?'<br>Coletor parado':''}`;pinta()}
 catch(e){$('st').textContent=D?'Sem conexão agora':'Não carregou';if(!D)$('ct').innerHTML=vazio('Não consegui carregar os preços','Confira a internet e abra de novo.')}}
carrega();setInterval(()=>{if(!document.hidden)carrega()},300000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&D&&Date.now()/1000-D.agora>120)carrega()});
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
