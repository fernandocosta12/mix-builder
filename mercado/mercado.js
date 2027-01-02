'use strict';
const SB='https://lethcsvdalofkgstfjti.supabase.co',SK='sb_publishable_IpHLpasmFFlnRkCtiN_E1g_i4Ojz3CS';
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ABAS=[['nv','Todos'],['op','Oportunidade'],['pr','Tendência'],['de','Vendas'],['av','Meus avisos']],GR=[['','Categorias'],['cores','Cores'],['equip','Equipamentos'],['mix','Mix'],['skins','Skins'],['outros','Outros']],CT=['','Powerful','Nimble','Agile','Lucky','Elemental'];
const guarda={get(k,d){try{return localStorage.getItem('mm-'+k)??d}catch(e){return d}},set(k,v){try{localStorage.setItem('mm-'+k,v)}catch(e){}}};
let D=null,V=null,aba=guarda.get('aba2','nv'),moeda=+guarda.get('moeda2','0'),grupo='',vend='',lim=60,ord=guarda.get('o-pr','n,-1').split(',');ord[1]=+ord[1]||-1;
if(!ABAS.some(a=>a[0]===aba))aba='nv';if(![1,2].includes(moeda))moeda=0;
const nf=(n,d=1)=>n.toLocaleString('pt-BR',{maximumFractionDigits:d});
const curto=n=>n>=1e9?nf(n/1e9,2)+'B':n>=1e6?nf(n/1e6,n>=1e8?0:1)+'M':n>=1e4?nf(n/1e3,0)+'k':nf(n,n<10?2:0);
const val=(n,m=moeda)=>curto(n)+(m===1?' Cash':' GP'),pct=x=>nf(Math.abs(x)*100,0)+'%';
const ha=s=>{s=Math.max(0,D.agora-s);return s<3600?`há ${Math.max(1,s/60|0)} min`:s<86400?`há ${s/3600|0} h`:`há ${s/86400|0} dia${s<172800?'':'s'}`};
const medi=a=>{a=a.slice().sort((x,y)=>x-y);const n=a.length;return n?n%2?a[n>>1]:(a[n/2-1]+a[n/2])/2:0};

/* agrupa por item + moeda e calcula o que interessa */
function calcula(j){const G=new Map,hoje=j.agora;
 const A=j.anuncios.map(([id,ch,g,nome,nivel,cresc,fig,qtd,un,m,criado,saiu,vd])=>({vd,id,ch,g,nome,nivel,cresc,fig,qtd,un,m,criado,saiu,core:ch[0]==='2',est:+ch.split(':')[2]||0}));
 for(const a of A){const k=a.ch+'|'+a.m;let x=G.get(k);if(!x)G.set(k,x={k,ch:a.ch,m:a.m,nome:a.nome,g:a.g,fig:a.fig,core:a.core,est:a.est,idx:+a.ch.split(':')[1],on:[],off:[],dias:[]});x.fig??=a.fig;(a.saiu?x.off:x.on).push(a)}
 for(const[ch,m,dia,mi,me,ma,n,q]of j.dias){const x=G.get(ch+'|'+m);if(x)x.dias.push({dia,mi:+mi,me:+me,ma:+ma,n,q})}
 for(const x of G.values()){x.dias.sort((a,b)=>a.dia<b.dia?-1:1);const u=x.on.map(a=>a.un);x.n=u.length;x.q=x.on.reduce((s,a)=>s+a.qtd,0);x.mi=Math.min(...u);x.ma=Math.max(...u);x.me=u.reduce((a,b)=>a+b,0)/u.length;x.mid=medi(u);
  x.sai7=x.off.filter(a=>hoje-a.saiu<7*86400).length;
  /* tendência: média dos últimos dias (até 3) contra os anteriores (até 7) */
  const nd=x.dias.length,k=Math.min(3,nd>>1),r=x.dias.slice(nd-k),p=x.dias.slice(Math.max(0,nd-k-7),nd-k),mm=l=>l.reduce((a,d)=>a+d.me,0)/l.length;x.te=k&&x.n?mm(r)/mm(p)-1:null;
  x.mi30=Math.min(...x.dias.slice(-30).map(d=>d.mi));x.ma30=Math.max(...x.dias.slice(-30).map(d=>d.ma))}
 procura(j,A,G);
 for(const a of A)if(!a.saiu)avalia(a,G.get(a.ch+'|'+a.m));
 return{A,G}}
/* procura: o que saiu em até 7 dias contra o que está à venda.
   Conta: unidade vendida de um lote (certeza) e anúncio que sumiu. Não conta: anúncio velho (deve ter vencido) nem o que voltou igual em até 2 h (só foi reanunciado) */
function procura(j,A,G){const hoje=j.agora,W=Math.min(7,Math.max(0,(hoje-(j.desde||hoje))/86400)),porCh=new Map;for(const a of A)porCh.has(a.ch)?porCh.get(a.ch).push(a):porCh.set(a.ch,[a]);
 for(const x of G.values())x.ev=[];
 for(const a of A){if(!a.saiu||hoje-a.saiu>7*86400||a.saiu-a.criado>28*86400)continue;
  if((a.core||a.qtd>1)&&porCh.get(a.ch).some(b=>b!==a&&b.nivel===a.nivel&&b.cresc===a.cresc&&b.qtd===a.qtd&&b.criado>=a.saiu-1200&&b.criado<=a.saiu+7200))continue;
  G.get(a.ch+'|'+a.m).ev.push({t:a.saiu,un:a.un,q:a.qtd,h:(a.saiu-a.criado)/3600})}
 for(const[ch,m,,q,un,t]of j.parciais||[])G.get(ch+'|'+m)?.ev.push({t,un,q});
 for(const x of G.values()){const e=x.ev,n=e.length,h=e.filter(v=>v.h!=null).map(v=>v.h);x.W=W;x.sq=e.reduce((s,v)=>s+v.q,0);x.su=medi(e.map(v=>v.un));x.sh=h.length?medi(h):null;
  /* dias que o estoque à venda dura no ritmo atual */
  x.dura=n&&W?x.n/(n/W):Infinity;x.pc=W<1?null:n>=3&&x.dura<=3?3:W<3&&!n?null:n&&x.dura<=12?2:W>=3?1:null}}
const PC={3:['Procura alta','bom'],2:['Procura média','mt'],1:['Procura baixa','ruim']},emD=x=>x.W<1?'desde o começo da coleta':x.W<2?'em 1 dia':`em ${Math.floor(x.W)} dias`,horas=h=>h<1?'menos de 1 h':h<48?Math.round(h)+' h':Math.round(h/24)+' dias';
/* compara com a média dos outros iguais (ativos e os que saíram em 14 dias); core só com nível parecido; preço absurdo não entra na média.
   A mesma conta existe no banco (mercado.desconto), que decide as notificações */
function avalia(a,x){const p=[...x.on,...x.off].filter(b=>b!==a&&(!a.core||Math.abs(b.nivel-a.nivel)<=5)).map(b=>b.un);if(p.length<2)return;
 const m=medi(p),u=p.filter(v=>v>=m/3&&v<=m*3);if(u.length<2)return;a.base=u.length;a.ref=u.reduce((s,v)=>s+v,0)/u.length;a.d=1-a.un/a.ref;
 const obs=x.te!=null&&x.te<=-.1?`O preço vem caindo ${pct(x.te)}, pode baixar mais.`:x.sai7?`${x.sai7} ${x.sai7>1?'saíram':'saiu'} em 7 dias.`:'';
 a.sel=a.d>=.9?['Confira','av','Muito fora do normal. Pode ser engano de quem anunciou.']:a.d>=.395?['Muito barato','bom',obs]:a.d>=.2?['Barato','bom',obs]:a.d>=.05?['Abaixo da média','mt',obs]:a.d<=-.5?['Caro','ruim','']:null}

/* desenho */
/* figuras: cores uma a uma; itens numa folha só do app oficial (40 por linha, 36 px cada) */
const foto=x=>{const i=x.idx??x.ch.split(':')[1],l=esc(x.nome[0]);return x.core?`<span class="im"><img loading="lazy" alt="" src="https://mixmasterarena.com/hench/${i}.png" onerror="if(!this.dataset.r){this.dataset.r=1;this.src='https://reforged.com.br/dados/cores_pe/${i}.png?v=2'}else this.replaceWith('${l}')"></span>`:x.fig>=0&&x.fig!=null?`<span class="im"><i style="--x:${x.fig%40};--y:${x.fig/40|0}">${l}</i></span>`:`<span class="im">${l}</span>`};
{const f=new Image;f.onload=()=>document.documentElement.classList.add('figs');f.src='https://app.reforged.com.br/dados/itens.png?v=6'}
const nome=a=>esc(a.nome)+(a.est?' '+'★'.repeat(a.est):''),tag=s=>s?`<span class="tg ${s[1]}">${s[0]}</span>`:'';
const det=a=>[a.core?'Nv '+a.nivel:'',a.core?CT[a.cresc]||'':'',a.qtd>1?nf(a.qtd)+' un.':''].filter(Boolean).join(' · ');
/* quem anunciou: discreto; tocar mostra o que mais a pessoa tem à venda agora */
const por1=a=>a.vd?`<button class="vd" data-v="${esc(a.vd)}" title="Ver anúncios de ${esc(a.vd)}">por ${esc(a.vd)}</button>`:'';
const passa=x=>(!moeda||x.m===moeda)&&(!grupo||x.g===grupo)&&V.q.every(p=>x.busca.includes(p));
const limpa=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g,'');
const vazio=(t,s)=>`<div class="ls"><div class="vz"><b>${t}</b>${s}</div></div>`;
/* compra: só no app oficial, com o PIN de lá, e só o que está em Cash */
const LOJA='https://app.reforged.com.br/#loja',comprar=(n,t='Comprar',c='cp')=>`<a class="${c}" data-n="${esc(n)}" href="${LOJA}" target="_blank" rel="noopener">${t}</a>`;
/* dentro do MixMarket.exe: avisos do Windows e links no navegador da pessoa */
const EXE=typeof window.mmNotifica==='function';
document.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;e.stopPropagation();vend=b.dataset.v;if($('dg').open)$('dg').close();aba='nv';moeda=0;grupo='';lim=60;$('q').value='';pinta();scrollTo(0,0)},true);
document.addEventListener('click',async e=>{const b=e.target.closest('[data-n]');if(!b)return;if(EXE)e.preventDefault();const t=b.textContent,c=navigator.clipboard?.writeText(b.dataset.n).then(()=>{b.textContent='Nome copiado';setTimeout(()=>{b.textContent=t},4000)}).catch(()=>{});if(EXE){await c;window.mmAbre(b.href)}});
const cartao=a=>{const b=a.d>=.05,c=a.sel?.[1]==='av';return`<div class="li ca" data-k="${esc(a.ch+'|'+a.m)}">${foto(a)}<span class="nm"><button class="ab">${nome(a)}</button><small>${[det(a),ha(a.criado)].filter(Boolean).map(t=>`<span class="nw">${t}</span>`).join(' ')}</small>${vend?'':por1(a)}${V.G.get(a.ch+'|'+a.m)?.pc===3?'<small class="bom">Procura alta</small>':''}${c?'<small class="av">Preço muito estranho, confira</small>':''}</span><span class="pr"><b>${val(a.un,a.m)}${a.qtd>1?'<i> cada</i>':''}</b>${b?`<small><em class="${a.d>=.2?'de':'de fr'}">−${pct(Math.min(a.d,.99))}</em> média ${curto(a.ref)}</small>`:''}</span></div>`};
const lista=(L,f)=>`<div class="ls gr">${L.slice(0,lim).map(f).join('')}${L.length>lim?`<button class="mais" id="mais">Mostrar mais (${L.length-lim})</button>`:''}</div>`;
function pinta(){if(!V)return;V.q=limpa($('q').value).split(' ').filter(Boolean);
 $('nav').innerHTML=ABAS.map(([k,t])=>`<button role="tab" data-a="${k}" aria-selected="${aba===k}">${t}</button>`).join('');
 $('moe').innerHTML=[[0,'Todas'],[2,'GP'],[1,'Cash']].map(([k,t])=>`<button data-m="${k}" aria-pressed="${moeda===k}">${t}</button>`).join('');
 const tem=new Set(V.A.filter(a=>!a.saiu&&(!moeda||a.m===moeda)).map(a=>a.g));if(grupo&&!tem.has(grupo))grupo='';
 $('gru').innerHTML=GR.filter(([k])=>!k||tem.has(k)).map(([k,t])=>`<option value="${k}"${grupo===k?' selected':''}>${t}</option>`).join('');
 if(ORD[aba]){const o=ordem(),l=ORD[aba];$('ord').innerHTML=l.map(([k,t])=>`<option value="${k}"${k===o?' selected':''}>${t}</option>`).join('')+(l.some(x=>x[0]===o)?'':'<option selected value="">Outra ordem</option>')}
 const on=V.A.filter(a=>!a.saiu),c=D.cotacao,u=c[c.length-1];
 $('res').innerHTML=[`<b>${nf(on.length)}</b> anúncios`,`<b>${nf(on.filter(a=>D.agora-a.criado<86400).length)}</b> novos hoje`,u?`1 Cash = <b>${nf(u[1],0)}</b> GP`:'',D.ate&&D.ate-D.agora<5*86400?`<b class="av">Seu acesso vence ${D.ate-D.agora<86400?'em menos de 1 dia':'em '+Math.ceil((D.ate-D.agora)/86400)+' dias'}</b>`:''].filter(Boolean).map(t=>`<span>${t}</span>`).join('');
 document.querySelector('.fil').hidden=aba==='av';if(aba==='av'&&$('ct').contains(document.activeElement)&&document.activeElement.matches('input,select'))return;$('ct').innerHTML={op,pr,nv,de,av}[aba]();if(aba==='av')avLiga()}
const ORD={op:[['d','Maior desconto'],['mi','Menor preço'],['ma','Maior preço'],['no','Mais novos']],nv:[['no','Mais novos'],['d','Maior desconto'],['mi','Menor preço'],['ma','Maior preço'],['az','De A a Z']],
 de:[['ev','Mais negociados'],['al','Procura mais alta'],['ba','Procura mais baixa'],['un','Mais unidades']],
 pr:[['n,-1','Mais anunciados'],['mi,1','Menor preço'],['ma,-1','Maior preço'],['te,1','Maior queda'],['te,-1','Maior alta'],['nome,1','De A a Z']]};
const ordem=()=>{if(aba==='pr')return ord.join();const o=guarda.get('o-'+aba,'');return ORD[aba]?.some(x=>x[0]===o)?o:ORD[aba]?.[0][0]};
/* com as duas moedas na mesma lista, compara tudo em GP pela cotação do dia */
const emGP=(v,m)=>{if(m!==1||moeda)return v;const c=D.cotacao;return v*(c.length?c[c.length-1][1]:1)};
const por=(L,o=ordem())=>L.sort({d:(a,b)=>(b.d??-9)-(a.d??-9),mi:(a,b)=>emGP(a.un,a.m)-emGP(b.un,b.m),ma:(a,b)=>emGP(b.un,b.m)-emGP(a.un,a.m),az:(a,b)=>a.nome.localeCompare(b.nome)||a.m-b.m||a.un-b.un,no:(a,b)=>b.criado-a.criado}[o]);
function op(){const L=V.A.filter(a=>!a.saiu&&a.d>=.2&&passa(a));por(L);L.sort((a,b)=>(a.sel[1]==='av')-(b.sel[1]==='av'));
 return(L.length?lista(L,cartao):vazio('Nenhuma oportunidade agora',moeda?'Toque em Todas para ver as duas moedas.':'Mude a busca ou a categoria.'))+'<p class="nt">Oportunidade é um anúncio 20% ou mais abaixo da média dos outros do mesmo item. Precisa de pelo menos 2 para comparar.</p>'}
const COL=[['nome','Item'],['n','Anúncios'],['q','Quantidade','so'],['mi','Mínimo'],['me','Média'],['ma','Máximo'],['te','Tendência','so']];
const tend=t=>t==null?'<span class="mt">—</span>':Math.abs(t)<.03?'<span class="mt">preço estável</span>':`<span class="${t>0?'bom':'ruim'}">${t>0?'▲':'▼'} ${pct(t)}</span>`;
function pr(){const[k,s]=ord,L=[...V.G.values()].filter(x=>x.n&&passa(x)).sort((a,b)=>k==='nome'?a.nome.localeCompare(b.nome)*s:(a[k]==null)-(b[k]==null)||(/^m[iae]$/.test(k)?emGP(a[k],a.m)-emGP(b[k],b.m):a[k]-b[k])*s||b.n-a.n);
 return(k==='te'&&L.length&&L.every(x=>x.te==null)?'<p class="nt">Quedas e altas aparecem a partir do segundo dia de coleta.</p>':'')+(L.length?`<table class="tb"><thead><tr>${COL.map(([c,t])=>`<th${ord[0]===c?` aria-sort="${ord[1]>0?'ascending':'descending'}"`:''}><button data-o="${c}">${t}${ord[0]===c?ord[1]>0?' ↑':' ↓':''}</button></th>`).join('')}</tr></thead><tbody>${L.slice(0,lim).map(x=>`<tr data-k="${esc(x.k)}"><td><button class="no">${foto(x)}<span>${nome(x)}${x.te==null?'':`<small class="cel">${tend(x.te)}</small>`}</span></button></td><td data-r="Anúncios">${x.n}</td><td class="so">${nf(x.q)}</td><td data-r="Mínimo">${val(x.mi,x.m)}</td><td data-r="Média">${val(x.me,x.m)}</td><td data-r="Máximo">${val(x.ma,x.m)}</td><td class="so">${tend(x.te)}</td></tr>`).join('')}</tbody></table>${L.length>lim?`<button class="mais" id="mais">Mostrar mais (${L.length-lim})</button>`:''}<p class="nt">Preço por unidade. Toque em um item para ver o gráfico.</p>`:vazio('Nenhum item encontrado','Mude a busca, a moeda ou a categoria.'))}
function de(){const o=ordem(),f={ev:(a,b)=>b.ev.length-a.ev.length||a.dura-b.dura,un:(a,b)=>b.sq-a.sq,al:(a,b)=>(b.pc||0)-(a.pc||0)||a.dura-b.dura||b.ev.length-a.ev.length,ba:(a,b)=>(a.pc||9)-(b.pc||9)||a.ev.length-b.ev.length||b.n-a.n}[o];
 const T=[...V.G.values()],L=T.filter(x=>passa(x)&&(x.ev.length||o==='ba'&&x.pc&&x.n)).sort(f),W=T[0]?.W??0,d=new Date((D.desde||D.agora)*1000);
 return(W<3?`<p class="cx av3">Coletando desde ${d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})} às ${d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}. ${W<1?'A procura alta aparece depois de 1 dia e a baixa, depois de 3.':'A procura baixa aparece depois de 3 dias.'}</p>`:'')
 +(L.length?`<div class="ls gr">${L.slice(0,lim).map(x=>`<button class="li" data-k="${esc(x.k)}">${foto(x)}<span class="nm"><b>${nome(x)}</b><small>${x.ev.length?`${nf(x.ev.length)} negócio${x.ev.length>1?'s':''}${x.sq>x.ev.length?`, ${nf(x.sq)} un.`:''}`:'Nenhum negócio'}</small><small>${x.n?`${x.n} à venda`:'nenhum à venda'}</small></span><span class="pr">${x.pc?`<em class="pcq p${x.pc}">${PC[x.pc][0]}</em>`:''}${x.ev.length?`<small>saiu por ${val(x.su,x.m)}</small>${x.sh==null?'':`<small>em ${horas(x.sh)}</small>`}`:''}</span></button>`).join('')}${L.length>lim?`<button class="mais" id="mais">Mostrar mais (${L.length-lim})</button>`:''}</div>`:vazio('Nenhum negócio ainda','Os itens aparecem aqui conforme saem do mercado.'))
 +'<p class="nt">É uma estimativa. Venda por unidade é certa; anúncio que sumiu pode ter sido vendido ou retirado, o jogo não informa. Não contam os muito antigos nem os que voltaram iguais em até 2 horas.</p>'}
function nv(){const L=por(V.A.filter(a=>!a.saiu&&passa(a)&&(!vend||a.vd===vend)));return(vend?`<p class="vdf"><span>Anúncios de <b>${esc(vend)}</b></span><button class="lk" id="vx">Ver todos</button></p>`:'')+(L.length?(moeda||grupo||vend||V.q.length?`<p class="nt tn">${nf(L.length)} de ${nf(V.A.filter(a=>!a.saiu).length)} anúncios</p>`:'')+lista(L,cartao):vazio('Nenhum anúncio aqui','Mude a busca, a moeda ou a categoria.'))}

/* detalhe com gráfico: faixa mínimo–máximo e linha da média por dia */
const LG=()=>innerWidth<720?330:600;
function grafico(ds,m){if(ds.length<2)return'<p class="nt" style="margin-left:0">O gráfico aparece a partir do segundo dia de coleta.</p>';
 const W=LG(),H=220,L=62,R=14,T=12,B=28,hi=Math.max(...ds.map(d=>d.ma)),lo=Math.min(...ds.map(d=>d.mi)),pad=(hi-lo)*.08||hi*.1,a=Math.max(0,lo-pad),b=hi+pad,t0=Date.parse(ds[0].dia),t1=Date.parse(ds[ds.length-1].dia);
 const X=d=>L+(Date.parse(d.dia)-t0)/(t1-t0)*(W-L-R),Y=v=>T+(b-v)/(b-a)*(H-T-B),dt=d=>d.dia.slice(8)+'/'+d.dia.slice(5,7),p=(k)=>ds.map(d=>X(d).toFixed(1)+' '+Y(d[k]).toFixed(1));
 return`<svg viewBox="0 0 ${W} ${H}" id="gf" role="img" aria-label="Preço por dia: de ${val(ds[0].me,m)} em ${dt(ds[0])} a ${val(ds[ds.length-1].me,m)} em ${dt(ds[ds.length-1])}">${[0,.5,1].map(f=>{const v=a+(b-a)*f;return`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L-8}" y="${Y(v)+4}" text-anchor="end">${curto(v)}</text>`}).join('')}<path d="M${p('ma').join('L')}L${p('mi').reverse().join('L')}Z" fill="var(--faixa)"/><path d="M${p('me').join('L')}" fill="none" stroke="var(--act)" stroke-width="2.500" stroke-linejoin="round"/><text x="${L}" y="${H-8}">${dt(ds[0])}</text><text x="${W-R}" y="${H-8}" text-anchor="end">${dt(ds[ds.length-1])}</text><g id="gc" hidden><line y1="${T}" y2="${H-B}" stroke="var(--mut)"/><circle r="5" fill="var(--act)" stroke="var(--card)" stroke-width="2"/></g></svg><p class="dica" id="gd">Linha: preço médio. Faixa: do mínimo ao máximo do dia.</p>`}
function abre(k){const x=V.G.get(k);if(!x)return;const L=x.on.slice().sort((a,b)=>a.un-b.un),F=x.off.slice().sort((a,b)=>b.saiu-a.saiu).slice(0,8),ds=x.dias.slice(-30),pos=x.n&&x.ma30>x.mi30&&ds.length>4?(x.mi-x.mi30)/(x.ma30-x.mi30):null;
 $('dg').innerHTML=`<div class="dc"><div class="dt">${foto(x)}<div><h2>${nome(x)}</h2><small class="mt">${x.n} anúncio${x.n===1?'':'s'}${x.q>x.n?`, ${nf(x.q)} unidades`:''}</small></div><button class="x" id="fx" aria-label="Fechar">×</button></div>
 ${x.n?`<div class="es"><span>Mínimo<b>${val(x.mi,x.m)}</b></span><span>Média<b>${val(x.me,x.m)}</b></span><span>Máximo<b>${val(x.ma,x.m)}</b></span></div>`:''}
 <p>${x.te==null?'A tendência aparece a partir do segundo dia de coleta.':`Tendência: ${tend(x.te)} nos últimos dias.`}${pos==null?'':pos<=.2?' O menor preço de hoje está <b class="bom">perto do mais baixo em 30 dias</b>.':pos>=.7?' O menor preço de hoje está <b class="ruim">alto para os últimos 30 dias</b>.':''}</p>
 ${x.ev.length||x.pc?`<p class="cx pcd">${x.pc?`<b class="${PC[x.pc][1]}">${PC[x.pc][0]}</b><br>`:''}${x.ev.length?`${nf(x.ev.length)} negócio${x.ev.length>1?'s':''} ${emD(x)}${x.sq>x.ev.length?` (${nf(x.sq)} unidades)`:''}, por cerca de ${val(x.su,x.m)}${x.sh==null?'':`. Costuma sair em ${horas(x.sh)}`}.`:`Nenhum negócio ${emD(x)}.`}</p>`:''}
 <div class="bts"><button class="bt b2" id="avi">Me avisar deste item</button>${x.m===1&&x.n?comprar(x.nome,'Comprar no @celular','bt'):''}</div>${x.m===1&&x.n?'<p class="nt">Abre a Loja oficial com o nome copiado. Cole na busca e confirme com o seu PIN.</p>':x.n?`<p class="nt">Em GP, só dá para comprar dentro do jogo.</p>${V.G.get(x.ch+'|1')?.n?`<button class="lk" id="emc">Ver em Cash, a partir de ${val(V.G.get(x.ch+'|1').mi,1)}</button>`:''}`:''}
 <h3>Preço por dia</h3>${grafico(ds,x.m)}
 ${L.length?`<h3>Anúncios agora</h3>${L.map(a=>`<div class="li"><span><b>${val(a.un,x.m)}</b> ${tag(a.sel)}<small>${[det(a),ha(a.criado),a.d!=null?a.d>=.01?pct(a.d)+' abaixo da média':a.d<=-.01?pct(a.d)+' acima da média':'na média':''].filter(Boolean).join(' · ')}</small>${por1(a)}</span><span class="pr"><small>${a.qtd>1?'total '+val(a.un*a.qtd,x.m):''}</small></span></div>`).join('')}`:''}
 ${F.length?`<h3>Saíram há pouco</h3>${F.map(a=>`<div class="li"><span><b>${val(a.un,x.m)}</b><small>${[det(a),ha(a.saiu)].filter(Boolean).join(' · ')}</small></span></div>`).join('')}`:''}</div>`;
 if(!$('dg').open)$('dg').showModal();$('dg').scrollTop=0;$('fx').onclick=()=>$('dg').close();if($('emc'))$('emc').onclick=()=>abre(x.ch+'|1');$('avi').onclick=()=>{$('dg').close();rasc={termo:x.nome,moeda:x.m};aba='av';guarda.set('aba2',aba);pinta();scrollTo(0,0)};
 const g=$('gf');if(g){const W=g.viewBox.baseVal.width,t0=Date.parse(ds[0].dia),t1=Date.parse(ds[ds.length-1].dia),hi=Math.max(...ds.map(d=>d.ma)),lo=Math.min(...ds.map(d=>d.mi)),pad=(hi-lo)*.08||hi*.1,a=Math.max(0,lo-pad),b=hi+pad;
  g.onpointermove=g.onpointerdown=e=>{const r=g.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*W,X=d=>62+(Date.parse(d.dia)-t0)/(t1-t0)*(W-76),d=ds.reduce((m,d)=>Math.abs(X(d)-px)<Math.abs(X(m)-px)?d:m),c=$('gc');c.hidden=false;c.removeAttribute('hidden');c.children[0].setAttribute('x1',X(d));c.children[0].setAttribute('x2',X(d));c.children[1].setAttribute('cx',X(d));c.children[1].setAttribute('cy',12+(b-d.me)/(b-a)*180);
   $('gd').textContent=`${d.dia.slice(8)}/${d.dia.slice(5,7)}: média ${val(d.me,x.m)}, de ${val(d.mi,x.m)} a ${val(d.ma,x.m)}, ${d.n} anúncio${d.n===1?'':'s'}`}}}
$('dg').onclick=e=>{if(e.target===$('dg'))$('dg').close()};
$('nav').onclick=e=>{const b=e.target.closest('button');if(b){aba=b.dataset.a;vend='';lim=60;guarda.set('aba2',aba);pinta()}};
$('moe').onclick=e=>{const b=e.target.closest('button');if(b){moeda=+b.dataset.m;lim=60;guarda.set('moeda2',moeda);pinta()}};
$('gru').onchange=()=>{grupo=$('gru').value;lim=60;pinta()};
$('ord').onchange=()=>{const v=$('ord').value;if(!v)return;if(aba==='pr'){ord=v.split(',');ord[1]=+ord[1]}guarda.set('o-'+aba,v);lim=60;pinta()};
$('q').oninput=()=>{lim=60;pinta()};
addEventListener('scroll',()=>{const m=$('mais');if(m&&m.getBoundingClientRect().top<innerHeight+900){lim+=100;pinta()}},{passive:true});
$('ct').onclick=e=>{if(e.target.closest('[data-n]'))return;if(e.target.closest('#vx')){vend='';lim=60;pinta();return}if(e.target.closest('#mais')){lim+=100;pinta();return}const o=e.target.closest('[data-o]');if(o){const c=o.dataset.o;ord=[c,ord[0]===c?-ord[1]:c==='nome'||c==='mi'?1:-1];guarda.set('o-pr',ord.join());pinta();return}const k=e.target.closest('[data-k]');if(k)abre(k.dataset.k)};
/* avisos: a lista fica no aparelho e uma cópia no banco, para o Coletor saber a quem avisar */
const NOMES='Amazonez;AncientKilla;AquaPing;ArmIris;ArmaBall;ArnDev;Asakayza;Ayaya;Baccho;Ballza;Bamudar;Bangie;Banshee;BattleDragon;BattleRoyale;Beanie;Beasco;Bebe;BeetlePete;BellyLady;BigMaq;Bigon;Binocchio;Birdco;Black Mir;Blackened;BladeDasha;BlazeRhino;Blood Shadow;BloodStinger;Blue Harpy;Blue Kime;Blue Piggy;Blue Saurph;BlueGarugon;Bluemetal;Bolarish;BomberGun;BomberGunMk2;BomberGunX;Bookworm;Bota;Buma;Cabbager;Cactusing;Caminho;CheezDogg;Chicoe;Chikaki;Chowie;Clawless;Cowty;CrimsonMetal;Crutchie;CryBop;Cupid;Dalsipper;Dark Pitt;DarkTravel;Dashabell;DayCrawl;DeadlyBamude;Deepsuffer;Delcoi;DevilDusty;DevilStone;Devilco;DooDoo;Douda;Dr.Calvin;Draco;Draki;DustyElder;Elder;Eldering;EvilClaw;Fairudo;Fennecus;FireDuke;Flowco;ForceFlyer;FrozenRhino;Fu-Shu-Ryu;Gago;Gamerika;Garlingz;Garugon;GateToDeath;Goa;Gokuma;GoldenChick;GreenTravel;Greentail;Griffin;GunSmash;Haedragon;Harpy;HornKing;HornMameo;Imon;InfernoDuke;InsaneDoctor;Inseco;Jamoo;KalinAngel;Ki-Ryu;KillerPete;KillerZill;KingDusty;KingRhine;Kugutu;Kurma;Lausta;Lemoni;Liddy;MacT-Bone;MadTailor;Mahollow;Maleki;Malreino;Mameo;Manglock;Manta;MantyPlant;Marogni;MechaBall;MechaOstrich;MelonFlyer;Metaco;Metalocks;MimiEack;Mint Lion;Mint LionKin;MintClaw;MintRabie;Mintmal;Mitra;MixDestroyer;Monggyal;Monoeye;MoonRaid;Mosky;Mr.Rupert;MummyEack;Mutant Douda;Mysco;MysticYoyo;NTV;Nars;Neo Banshee;Neo BloodStinger;Neo Devil St;Neo Fennecus;Neo MechaOstrich;Neo Mint Lio;Neo Seki-Shu;Neo Strigidae;Neo SunFlowe;Neo Vanyah;NeoAyaya;NeoGamerika;NeoGokuma;NeoMad;NeoOrdevil;NeoSilver;NeoSoul;New Delcoy;New Fire Dra;New Mintmeul;New Under Gi;NightIme;Ninja Girl;Nippa;NipperKing;Noa;NortsNcross;Nosie;Oilpot;Old Metal;OneStump;Ordevil;Oscar;Palm Boy;Pana;PayaPaya;Pee;Pengie;PhantomWing;Phoenix;Pikey;Pioki;Pioking;Pirosty;PoochDev;Pumped;PumpedCurse;PyloYang;QueenSting;Rabbo;Rabie;RedLeaf;Rhine;RingWorm;RockyRush;Rrainova;Rurabbi;SQ-21;Saruff;Scorpasis;Seki-Shu-Ryu;ShadowMagic;Shin-Chikaki;Silver Kun;SilverLausta;Siper;Siperous;SirRupert;Skullwiser;SnakeEye;Snogyun;SnowBall;SnowFoxy;Soo;Soul Eater;Soulbreaker;SpineMush;Starbird;Stoner;Strigidae;Sumping;SunEack;SunFlower;SwordTail;Synicks;TankTortus;Tenkaki;TheUnknown;Thunderbird;TimTona;Tomated;Torra;TorraX;Turton;Ukki;Vanyah;Wagstuff;Waterball;WhiteWags;Wiesha;WildBallza;WildBuma;Wind Girl;WingCrusher;WingStormer;WingThunder;XT-Bone;Yassie;Yeon;Ziller'.split(';'),VAPID='BE1u9GEfmxeBXqvAK8JzrRrUAZRU3lACXOU37e0vvRwb48IuSYS01pC24GZ1auXbJ0ZphJqQwYZCvRhhz-VizSg';
let rasc=null,avs=[];try{avs=JSON.parse(guarda.get('avisos','[]'))}catch(e){}if(!Array.isArray(avs))avs=[];
const seg=()=>{let k=guarda.get('seg','');if(k.length<32){k=[...crypto.getRandomValues(new Uint8Array(24))].map(b=>b.toString(16).padStart(2,'0')).join('');guarda.set('seg',k)}return k};
const rpc=async(f,b)=>{const r=await fetch(SB+'/rest/v1/rpc/'+f,{method:'POST',cache:'no-store',headers:{apikey:SK,'Content-Type':'application/json'},body:JSON.stringify(b)});if(!r.ok)throw 0;const x=await r.text();return x?JSON.parse(x):null};
/* conta: a mesma do Mix Builder. Neste navegador, aproveita quem já entrou lá; os dados do Mix Builder não são tocados */
let K=null;const lerK=()=>{try{K=JSON.parse(guarda.get('conta','null'));if(!K&&!guarda.get('saiu','')){const c=JSON.parse(localStorage.getItem('mixbuilder-conta'));if(c&&c.tk)K={nome:c.nome,tk:c.tk,mb:1}}}catch(e){K=null}};lerK();
const ERRO={nao_confere:'Usuário ou senha não conferem.',existe:'Esse usuário já existe. Se for o seu, toque em Já tenho conta.',usuario:'O usuário precisa ter de 3 a 20 letras ou números, sem espaço nem acento.',senha:'A senha precisa ter pelo menos 6 caracteres.',travado:'Muitas tentativas erradas. Espere 10 minutos.',muitas:'Muitas contas criadas agora. Tente daqui a pouco.',invalido:'Código não encontrado. Confira as letras e os números.',usado:'Esse código já foi usado.'};
const dataL=t=>new Date(t*1000).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'});
let porta='';/* '' = dentro; 'entrar', 'criar' ou 'codigo' */
function trava(p,extra=''){porta=p;D=V=null;tDias=0;document.body.classList.add('fora');if($('dg').open)$('dg').close();$('st').textContent='';$('cta').hidden=p!=='codigo';
 if(p==='codigo'){$('ct').innerHTML=`<form class="cx pt" id="fp"><h2>Código de acesso</h2><p class="mt">${extra||`Olá, ${esc(K.nome)}. Digite o código que você recebeu.`}</p><label>Código<input id="pc" required maxlength="20" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX"></label><p class="ruim" id="pe" role="alert"></p><button class="bt">Liberar acesso</button></form>`}
 else{const n=p==='criar';$('ct').innerHTML=`<form class="cx pt" id="fp"><h2>${n?'Criar conta':'Entrar'}</h2><p class="mt">${extra||'É a mesma conta do Mix Builder.'}</p><label>Usuário<input id="pu" name="username" required maxlength="20" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" value="${esc(K?.nome||'')}"></label><label>Senha${n?' <small>(6 ou mais caracteres)</small>':''}<input id="ps" name="password" type="password" required maxlength="60" autocomplete="${n?'new':'current'}-password"></label>${n?'<p class="nt">Guarde bem a senha: não pedimos e-mail, então não dá para recuperar sozinho.</p>':''}<p class="ruim" id="pe" role="alert"></p><button class="bt">${n?'Criar conta':'Entrar'}</button><button type="button" class="lk" id="pt">${n?'Já tenho conta':'Criar conta'}</button></form>`;$('pt').onclick=()=>trava(n?'entrar':'criar')}
 $('fp').onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('.bt'),t=b.textContent;b.disabled=true;b.textContent='Um instante…';$('pe').textContent='';
  try{const j=p==='codigo'?await rpc('mercado_codigo',{p_token:K.tk,p_codigo:$('pc').value}):await rpc('mixbuilder_'+p,{p_usuario:$('pu').value,p_senha:$('ps').value});
   if(j.erro==='sessao'){saiuK();return}if(j.erro)throw j.erro;
   if(p!=='codigo'){K={nome:j.usuario,tk:j.token};guarda.set('conta',JSON.stringify(K));guarda.set('saiu','')}
   await carrega();if(V&&avs.length)salvaAv();if(!V&&porta===p)throw 0}
  catch(x){if($('pe'))$('pe').textContent=ERRO[x]||'Não deu certo agora. Confira a internet e tente de novo.'}
  if(b.isConnected){b.disabled=false;b.textContent=t}}}
function saiuK(m){const n=K?.nome;guarda.set('conta','null');guarda.set('saiu',m?'1':'');K=n?{nome:n}:null;trava('entrar',m||'Sua sessão terminou. Entre de novo.')}
/* cor do fundo: a pessoa escolhe uma e as outras saem dela, sempre com contraste para ler (4,5 ou mais) */
const CORES=[['','Automática'],['#0e1614','Verde escuro'],['#0c0c0e','Preto'],['#0f1a2b','Azul-noite'],['#1c1433','Roxo'],['#2a121b','Vinho'],['#ffffff','Branco'],['#e6eaf0','Cinza'],['#f4eadb','Areia'],['#dcebf7','Azul-claro']];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=c=>'#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),mist=(a,b,t)=>hex(rgb(a).map((v,i)=>v+(rgb(b)[i]-v)*t));
const luz=h=>{const[r,g,b]=rgb(h).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b},contr=(a,b)=>{const x=luz(a),y=luz(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const ate=(c,para,fs,m=4.5)=>{let x=c;for(let i=1;i<=20&&fs.some(f=>contr(x,f)<m);i++)x=mist(c,para,i/20);return x};
function paleta(bg){const esc=luz(bg)<.18,ink=esc?'#ffffff':luz(bg)<.3?'#000000':'#10191a',meio=esc&&luz(bg)>.04,card=meio?mist(bg,'#000000',.18):mist(bg,'#ffffff',esc?.05:.7),soft=meio?mist(bg,'#000000',.32):mist(card,ink,.07),fs=[bg,card,soft];let nav=luz(bg)>.6?'#0d2b24':mist(bg,'#000000',esc?.3:.72);for(let t=0;t<20&&contr(nav,'#b9cdc5')<6;t++)nav=mist(nav,'#000000',.15);
 const act=ate(esc?'#4fd3a4':'#0a7a58',ink,fs);return{bg,card,soft,nav,act,ink:esc&&!meio?mist('#ffffff',bg,.06):ink,mut:ate(mist(ink,bg,.42),ink,fs),line:mist(bg,ink,.15),bom:act,ruim:ate(esc?'#ff9a85':'#b3361e',ink,fs),av:ate(esc?'#f3bd62':'#8a5200',ink,fs),faixa:act+'24',esc}}
function pintaFundo(h){const e=document.documentElement;h=/^#[0-9a-f]{6}$/i.test(h)?h:'';guarda.set('fundo',h);let css='';if(h){const{esc:x,...p}=paleta(h);css=Object.entries(p).map(([k,v])=>`--${k}:${v}`).join(';')+';color-scheme:'+(x?'dark':'light')}
 e.style.cssText=css;guarda.set('fundo-css',css);document.querySelector('meta[name=theme-color]').content=h?paleta(h).nav:'#0d2b24'}
pintaFundo(guarda.get('fundo',''));
function abreCor(){const d=$('dg'),a=guarda.get('fundo','')||'',pr=CORES.some(c=>c[0]===a);d.innerHTML=`<div class="dc"><div class="dt"><h2>Cor do fundo</h2><button class="x" id="fx" aria-label="Fechar">×</button></div><div class="crs">${CORES.map(([h,n])=>`<button data-h="${h}" aria-pressed="${h===a}"><i style="background:${h||'linear-gradient(135deg,#f2f5f3 50%,#0e1614 50%)'}"></i>${n}</button>`).join('')}<label class="${pr?'':'on'}"><input type="color" id="cl" value="${a||'#0e1614'}">Outra cor</label></div><p class="nt">Automática acompanha o modo claro ou escuro do aparelho.</p></div>`;
 if(!d.open)d.showModal();$('fx').onclick=()=>d.close();for(const b of d.querySelectorAll('[data-h]'))b.onclick=()=>{pintaFundo(b.dataset.h);abreCor();d.querySelector(`[data-h="${b.dataset.h}"]`).focus()};
 $('cl').oninput=()=>{pintaFundo($('cl').value);for(const b of d.querySelectorAll('[data-h]'))b.setAttribute('aria-pressed','false');$('cl').parentNode.className='on'}}
$('cor').onclick=abreCor;
$('cta').onclick=()=>{const d=$('dg');d.innerHTML=`<div class="dc"><div class="dt"><div><h2>${esc(K.nome)}</h2><small class="mt">Conta do Mix Builder</small></div><button class="x" id="fx" aria-label="Fechar">×</button></div>${D?`<p class="vl">${D.ate?`Acesso até <b>${dataL(D.ate)}</b>`:'Acesso <b>vitalício</b>'}</p>`:''}${D&&D.ate?'<form id="fr"><label>Novo código<input id="rc" required maxlength="20" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX"></label><p class="ruim" id="re" role="alert"></p><button class="bt">Renovar</button></form>':''}${!EXE&&/Windows/.test(navigator.userAgent)?'<a class="lk bx" href="app/MixMarket.exe" download>Baixar o programa para Windows</a>':''}<button class="lk bx" id="cor2">Cor do fundo</button><button class="lk ruim" id="sai">Sair da conta</button></div>`;
 if(!d.open)d.showModal();$('fx').onclick=()=>d.close();
 if($('fr'))$('fr').onsubmit=async e=>{e.preventDefault();try{const j=await rpc('mercado_codigo',{p_token:K.tk,p_codigo:$('rc').value});if(j.erro)throw j.erro;await carrega();$('cta').onclick.call()}catch(x){if($('re'))$('re').textContent=ERRO[x]||'Não deu certo agora. Tente de novo.'}};
 $('cor2').onclick=abreCor;
 $('sai').onclick=async()=>{const k=K;d.close();try{await rpc('mercado_avisar',{p_token:k.tk,p_segredo:seg(),p_sub:null,p_alertas:[]})}catch(e){}if(!k.mb)rpc('mixbuilder_sair',{p_token:k.tk}).catch(()=>{});saiuK('Você saiu.')}};
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent),TELA=matchMedia('(display-mode:standalone)').matches||navigator.standalone;
const podeAv=()=>!EXE&&'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
const bate=(v,a)=>{const n=limpa(a.nome).trim(),t=limpa(v.termo).trim();return(v.exato?n===t:t.split(' ').every(p=>n.includes(p)))&&(!v.moeda||v.moeda===a.m)&&a.nivel>=(v.nivel||0)&&(!v.maximo||a.un<=v.maximo)&&(!v.barato||a.d>=.2)};
async function inscricao(cria){if(!podeAv()||Notification.permission!=='granted')return null;const g=await navigator.serviceWorker.ready;let x=await g.pushManager.getSubscription();
 if(!x&&cria){const b=atob(VAPID.replace(/-/g,'+').replace(/_/g,'/')+'=');x=await g.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(b,c=>c.charCodeAt(0))})}
 if(!x)return null;const j=x.toJSON();return{endpoint:j.endpoint,p256dh:j.keys.p256dh.replace(/=+$/,''),auth:j.keys.auth.replace(/=+$/,'')}}
let msgAv='';async function salvaAv(cria){guarda.set('avisos',JSON.stringify(avs));try{const x=await inscricao(cria),j=await rpc('mercado_avisar',{p_token:K.tk,p_segredo:seg(),p_sub:x,p_alertas:avs});if(j.erro)throw j.erro;guarda.set('sub',x?x.endpoint:'');msgAv='';return!!x}catch(e){msgAv=e==='navegador'?'Este navegador não é aceito para notificações. Use o Chrome, o Edge ou o Safari.':'Não consegui salvar agora. Confira a internet e tente de novo.';return false}}
async function ligaAv(){if(!podeAv())return;if(await Notification.requestPermission()!=='granted'){pinta();return}
 if(await salvaAv(true)){const g=await navigator.serviceWorker.ready;g.showNotification('Avisos ligados',{body:'Você recebe aqui quando aparecer algo da sua lista.',icon:'icone-192.png',tag:'teste'})}pinta()}
const estadoAv=()=>{if(EXE)return'<p class="ok">✓ O Windows avisa quando aparecer algo da sua lista. Deixe o programa aberto, pode ser minimizado.</p><button class="lk" id="tst">Testar aviso</button>';if(podeAv()&&Notification.permission==='granted'&&guarda.get('sub',''))return'<p class="ok">✓ Notificações ligadas neste aparelho.</p>';
 if(IOS&&!TELA)return'<p><b>No iPhone, instale primeiro.</b> No Safari, toque em Compartilhar e em Adicionar à Tela de Início. Abra o Mix Market por lá e volte em Meus avisos.</p>';
 if(!podeAv())return'<p>Este navegador não recebe notificações. Use o Chrome, o Edge ou o Safari.</p>';
 if(Notification.permission==='denied')return'<p><b>As notificações estão bloqueadas.</b> Libere nas configurações do navegador, no cadeado ao lado do endereço.</p>';
 return'<p>Ligue para receber mesmo com o app fechado.</p><button class="bt" id="lig">Ligar notificações</button>'};
const op2=(v,t,s)=>`<option value="${v}"${s?' selected':''}>${t}</option>`;
function av(){const r=rasc||{},m=r.moeda??0;
 return`<div class="cx">${estadoAv()}${msgAv?`<p class="ruim" role="alert">${msgAv}</p>`:''}</div>
 <form class="cx" id="fa"><h3>Novo aviso</h3><label>Core ou item<input id="at" required minlength="2" maxlength="60" list="an" autocomplete="off" placeholder="Ex.: SunFlower" value="${esc(r.termo||'')}"></label><datalist id="an">${[...new Set([...NOMES,...V.A.map(a=>a.nome)])].sort().map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
 <div class="g2"><label>Avisar quando<select id="ab">${op2(1,'Estiver barato',true)}${op2(0,'For anunciado')}</select></label><label>Moeda<select id="am">${op2(0,'GP ou Cash',!m)}${op2(2,'GP',m===2)}${op2(1,'Cash',m===1)}</select></label>
 <label>Preço máximo <small>(opcional)</small><input id="ax" inputmode="decimal" placeholder="Ex.: 60 ou 25M" maxlength="14"></label><label>Nível mínimo <small>(opcional)</small><input id="al" type="number" inputmode="numeric" min="1" max="400"></label></div><p class="ruim" id="ae" role="alert"></p><button class="bt">Adicionar aviso</button><p class="nt">Barato é 20% ou mais abaixo da média dos outros anúncios.</p></form>
 ${avs.length?`<div class="ls">${avs.map((v,i)=>{const n=V.A.filter(a=>!a.saiu&&bate(v,a));return`<div class="li av2">${n[0]||V.A.some(a=>bate({...v,barato:0,maximo:0,nivel:0},a))?foto(n[0]||V.A.find(a=>bate({...v,barato:0,maximo:0,nivel:0},a))):`<span class="im">${esc(v.termo[0])}</span>`}<span><b>${esc(v.termo)}</b><small>${[v.barato?'quando estiver barato':'quando for anunciado',v.moeda?v.moeda===1?'em Cash':'em GP':'',v.maximo?'até '+val(v.maximo,v.moeda||moeda).replace(v.moeda?'':/ (GP|Cash)$/,''):'',v.nivel?'Nv '+v.nivel+' ou mais':''].filter(Boolean).join(' · ')}</small>${n.length?`<button class="lk" data-k="${esc(n[0].ch+'|'+n[0].m)}">${n.length} anúncio${n.length>1?'s':''} agora, a partir de ${val(Math.min(...n.filter(a=>a.m===n[0].m).map(a=>a.un)),n[0].m)}</button>`:'<small>Nenhum agora</small>'}</span><button class="lk ruim" data-x="${i}" aria-label="Tirar aviso de ${esc(v.termo)}">Tirar</button></div>`}).join('')}</div>`:''}`}
const numero=t=>{const m=/^([\d.,]+)\s*(k|m|b)?$/i.exec(t.trim().replace(/\s*(gp|cash)$/i,''));if(!m)return NaN;let n=m[1];n=/,\d{1,2}$/.test(n)||/^\d+,\d+$/.test(n)?n.replace(/\./g,'').replace(',','.'):/^\d{1,3}(\.\d{3})+$/.test(n)?n.replace(/\./g,''):n;return+n*({k:1e3,m:1e6,b:1e9}[(m[2]||'').toLowerCase()]||1)};
/* no programa, os avisos saem daqui: uma vez por anúncio, e de novo se o preço cair */
function avisaPC(quieto){if(!EXE||!V)return;let v={};try{v=JSON.parse(guarda.get('vistos','{}'))||{}}catch(e){}
 const u={},n=[];for(const a of V.A)if(!a.saiu){if(v[a.id]!=null)u[a.id]=v[a.id];if(avs.some(w=>bate(w,a))&&!(v[a.id]<=a.un)){n.push(a);u[a.id]=a.un}}
 guarda.set('vistos',JSON.stringify(u));if(quieto||!n.length)return;n.sort((a,b)=>(b.d??0)-(a.d??0));const a=n[0];
 window.mmNotifica(`${a.nome}${a.core?' Nv '+a.nivel:''} ${a.d>=.2?'barato':'anunciado'}`,val(a.un,a.m)+(a.d>=.05?`, ${pct(a.d)} abaixo da média`:'')+(n.length>1?`\nE mais ${n.length-1} da sua lista`:''),a.ch+'|'+a.m)}
window.mmItem=k=>{if(!V||!V.G.get(k))return;if($('dg').open)$('dg').close();abre(k)};
/* página aberta há muito tempo: pega a versão nova sozinha, sem atrapalhar quem está usando */
const VER=+(document.querySelector('script[src*="mercado.js"]')?.src.split('v=')[1]||0);
async function versaoNova(){try{const n=+(/mercado\.js\?v=(\d+)/.exec(await(await fetch('./?t='+Date.now(),{cache:'no-store'})).text())||[])[1];if(!(n>VER)||sessionStorage.getItem('rv')===String(n)||$('dg').open||porta||/INPUT|SELECT/.test(document.activeElement?.tagName||''))return;sessionStorage.setItem('rv',n);location.reload()}catch(e){}}
setInterval(versaoNova,240000);
function avLiga(){if($('tst'))$('tst').onclick=()=>window.mmNotifica('Avisos ligados','É assim que o Windows avisa quando aparecer algo da sua lista.','');if($('lig'))$('lig').onclick=ligaAv;for(const b of document.querySelectorAll('[data-x]'))b.onclick=async e=>{e.stopPropagation();avs.splice(+b.dataset.x,1);await salvaAv();pinta()};
 $('fa').onsubmit=async e=>{e.preventDefault();const t=$('at').value.trim(),x=$('ax').value.trim(),mx=x?numero(x):0,md=+$('am').value,er=$('ae');er.textContent='';
  if(limpa(t).trim().length<2){er.textContent='Escreva o nome do core ou do item.';return}if(x&&!(mx>0)){er.textContent='Não entendi o preço. Escreva como 60, 1.500 ou 25M.';return}if(mx&&!md){er.textContent='Para usar preço máximo, escolha GP ou Cash.';return}if(avs.length>=30){er.textContent='O limite é de 30 avisos.';return}
  const n=limpa(t).trim(),ex=[...NOMES,...V.A.map(a=>a.nome)].some(k=>limpa(k).trim()===n);
  avs.unshift({termo:t,exato:ex,moeda:md,barato:$('ab').value==='1',maximo:mx||null,nivel:+$('al').value||0});rasc=null;document.activeElement.blur();avisaPC(true);await salvaAv();pinta();if(podeAv()&&Notification.permission==='default')ligaAv()}}
/* carga: histórico por dia só de vez em quando; anúncios a cada 3 min */
let tDias=0,dias=[];
async function carrega(){if(!K||!K.tk){if(!porta)trava('entrar');return}try{const tk=K.tk;const cheio=Date.now()-tDias>1800000,j=await rpc(cheio?'mercado_dados':'mercado_agora',{p_token:tk});if(!K||K.tk!==tk)return;
  if(j.erro==='sessao'){saiuK();return}if(j.erro){if(porta!=='codigo'||j.erro==='venceu')trava('codigo',j.erro==='venceu'?`Seu acesso venceu em ${dataL(j.ate)}. Digite um código novo para continuar.`:'');return}
  if(porta){porta='';$('ct').innerHTML=''}document.body.classList.remove('fora');$('cta').hidden=false;if(cheio){dias=j.dias;tDias=Date.now()}else j.dias=dias;D=j;V=calcula(D);for(const x of[...V.A,...V.G.values()])x.busca=limpa(x.nome);
  if(!D.coleta){$('st').textContent='Sem dados ainda';$('ct').innerHTML=vazio('Esperando a primeira coleta','Os preços aparecem aqui assim que o Coletor ler o Mercado.');$('res').innerHTML='';return}
  const v=D.agora-D.coleta;$('st').innerHTML=`Atualizado <span style="white-space:nowrap">${ha(D.coleta)}</span>${v>1500?'<br>Coletor parado':''}`;pinta();deHash();avisaPC()}
 catch(e){$('st').textContent=D?'Sem conexão agora':'Não carregou';if(!D&&!porta)$('ct').innerHTML=vazio('Não consegui carregar os preços','Confira a internet e abra de novo.')}}
function deHash(){const m=/^#i=(.+)$/.exec(location.hash);if(!m||!V)return;try{history.replaceState(null,'',location.pathname);const k=decodeURIComponent(m[1]);if($('dg').open)$('dg').close();abre(k)}catch(e){}}
addEventListener('hashchange',()=>carrega());
carrega();setInterval(()=>{if(EXE||!document.hidden)carrega()},180000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&D&&Date.now()/1000-D.agora>60)carrega()});
if('serviceWorker'in navigator&&/^(https:|http:\/\/localhost)/.test(location.href)){navigator.serviceWorker.register('sw.js').catch(()=>{});
 /* o endereço de notificação do aparelho pode mudar sozinho */
 if(K&&K.tk&&avs.length&&podeAv()&&Notification.permission==='granted')inscricao(true).then(x=>{if(x&&x.endpoint!==guarda.get('sub',''))return salvaAv(true).then(pinta)}).catch(()=>{})}
