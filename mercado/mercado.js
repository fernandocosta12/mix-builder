'use strict';
const SB='https://lethcsvdalofkgstfjti.supabase.co',SK='sb_publishable_IpHLpasmFFlnRkCtiN_E1g_i4Ojz3CS';
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ABAS=[['op','Baratos'],['pr','Preços'],['nv','Novos'],['sa','Saíram'],['av','Avisos']],GR=[['','Tudo'],['cores','Cores'],['equip','Equipamentos'],['mix','Mix'],['skins','Skins'],['outros','Outros']],CT=['','Powerful','Nimble','Agile','Lucky','Elemental'];
const guarda={get(k,d){try{return localStorage.getItem('mm-'+k)??d}catch(e){return d}},set(k,v){try{localStorage.setItem('mm-'+k,v)}catch(e){}}};
let D=null,V=null,aba=guarda.get('aba','op'),moeda=+guarda.get('moeda','2'),grupo='',lim=60,ord=['n',-1],corte=+guarda.get('corte','20');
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
/* compara com a média dos outros iguais (ativos e os que saíram em 14 dias); core só com nível parecido; preço absurdo não entra na média.
   A mesma conta existe no banco (mercado.desconto), que decide as notificações */
function avalia(a,x){const p=[...x.on,...x.off].filter(b=>b!==a&&(!a.core||Math.abs(b.nivel-a.nivel)<=5)).map(b=>b.un);if(p.length<2)return;
 const m=medi(p),u=p.filter(v=>v>=m/3&&v<=m*3);if(u.length<2)return;a.base=u.length;a.ref=u.reduce((s,v)=>s+v,0)/u.length;a.d=1-a.un/a.ref;
 const obs=x.te!=null&&x.te<=-.1?`O preço vem caindo ${pct(x.te)}, pode baixar mais.`:x.sai7?`${x.sai7} ${x.sai7>1?'saíram':'saiu'} em 7 dias.`:'';
 a.sel=a.d>=.9?['Confira','av','Muito fora do normal. Pode ser engano de quem anunciou.']:a.d>=.395?['Muito barato','bom',obs]:a.d>=.2?['Barato','bom',obs]:a.d>=.05?['Abaixo da média','mt',obs]:a.d<=-.5?['Caro','ruim','']:null}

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
 document.querySelector('.fil').hidden=aba==='av';if(aba==='av'&&$('ct').contains(document.activeElement)&&document.activeElement.matches('input,select'))return;$('ct').innerHTML={op,pr,nv,sa,av}[aba]();if(aba==='av')avLiga()}
const LEG='O preço é comparado com a média dos outros anúncios do mesmo item, na mesma moeda. Precisa de pelo menos 2 outros. Preço absurdo não entra na média, e core só é comparado com nível parecido.';
const CORTES=[[5,'Abaixo da média'],[20,'20% ou mais'],[40,'40% ou mais']];
function op(){const L=V.A.filter(a=>!a.saiu&&a.d*100>=corte&&passa(a)).sort((a,b)=>(a.sel[1]==='av')-(b.sel[1]==='av')||b.d-a.d);
 return`<div class="ch ct2" role="group" aria-label="Desconto">${CORTES.map(([k,t])=>`<button data-c="${k}" aria-pressed="${corte===k}">${t}</button>`).join('')}</div>`+(L.length?lista(L,a=>linha(a,{t:tag(a.sel),s:`${det(a)?det(a)+' · ':''}${pct(a.d)} abaixo da média (${val(a.ref)}, ${a.base} anúncios)${a.sel[2]?'<br>'+a.sel[2]:''}`,p:ha(a.criado)})):vazio('Nada barato agora','Escolha um desconto menor, outra moeda ou outra categoria.'))+`<p class="nt">${LEG}</p>`}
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
 <button class="bt" id="avi">Me avisar deste item</button>
 <h3>Preço por dia</h3>${grafico(ds,x.m)}
 ${L.length?`<h3>Anúncios agora</h3>${L.map(a=>`<div class="li"><span><b>${val(a.un,x.m)}</b> ${tag(a.sel)}<small>${[det(a),ha(a.criado),a.d!=null?a.d>=.01?pct(a.d)+' abaixo da média':a.d<=-.01?pct(a.d)+' acima da média':'na média':''].filter(Boolean).join(' · ')}</small></span><span class="pr"><small>${a.qtd>1?'total '+val(a.un*a.qtd,x.m):''}</small></span></div>`).join('')}`:''}
 ${F.length?`<h3>Saíram há pouco</h3>${F.map(a=>`<div class="li"><span><b>${val(a.un,x.m)}</b><small>${[det(a),ha(a.saiu)].filter(Boolean).join(' · ')}</small></span></div>`).join('')}`:''}</div>`;
 $('dg').showModal();$('dg').scrollTop=0;$('fx').onclick=()=>$('dg').close();$('avi').onclick=()=>{$('dg').close();rasc={termo:x.nome,moeda:x.m};aba='av';guarda.set('aba',aba);pinta();scrollTo(0,0)};
 const g=$('gf');if(g){const W=g.viewBox.baseVal.width,t0=Date.parse(ds[0].dia),t1=Date.parse(ds[ds.length-1].dia),hi=Math.max(...ds.map(d=>d.ma)),lo=Math.min(...ds.map(d=>d.mi)),pad=(hi-lo)*.08||hi*.1,a=Math.max(0,lo-pad),b=hi+pad;
  g.onpointermove=g.onpointerdown=e=>{const r=g.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*W,X=d=>62+(Date.parse(d.dia)-t0)/(t1-t0)*(W-76),d=ds.reduce((m,d)=>Math.abs(X(d)-px)<Math.abs(X(m)-px)?d:m),c=$('gc');c.hidden=false;c.removeAttribute('hidden');c.children[0].setAttribute('x1',X(d));c.children[0].setAttribute('x2',X(d));c.children[1].setAttribute('cx',X(d));c.children[1].setAttribute('cy',12+(b-d.me)/(b-a)*180);
   $('gd').textContent=`${d.dia.slice(8)}/${d.dia.slice(5,7)}: média ${val(d.me,x.m)}, de ${val(d.mi,x.m)} a ${val(d.ma,x.m)}, ${d.n} anúncio${d.n===1?'':'s'}`}}}
$('dg').onclick=e=>{if(e.target===$('dg'))$('dg').close()};
$('nav').onclick=e=>{const b=e.target.closest('button');if(b){aba=b.dataset.a;lim=60;guarda.set('aba',aba);pinta()}};
$('moe').onclick=e=>{const b=e.target.closest('button');if(b){moeda=+b.dataset.m;lim=60;guarda.set('moeda',moeda);pinta()}};
$('gru').onclick=e=>{const b=e.target.closest('button');if(b){grupo=b.dataset.g;lim=60;pinta()}};
$('q').oninput=()=>{lim=60;pinta()};
$('ct').onclick=e=>{const ct=e.target.closest('[data-c]');if(ct){corte=+ct.dataset.c;lim=60;guarda.set('corte',corte);pinta();return}if(e.target.closest('#mais')){lim+=100;pinta();return}const o=e.target.closest('[data-o]');if(o){const c=o.dataset.o;ord=[c,ord[0]===c?-ord[1]:c==='nome'||c==='mi'?1:-1];pinta();return}const k=e.target.closest('[data-k]');if(k)abre(k.dataset.k)};
/* avisos: a lista fica no aparelho e uma cópia no banco, para o Coletor saber a quem avisar */
const NOMES='Amazonez;AncientKilla;AquaPing;ArmIris;ArmaBall;ArnDev;Asakayza;Ayaya;Baccho;Ballza;Bamudar;Bangie;Banshee;BattleDragon;BattleRoyale;Beanie;Beasco;Bebe;BeetlePete;BellyLady;BigMaq;Bigon;Binocchio;Birdco;Black Mir;Blackened;BladeDasha;BlazeRhino;Blood Shadow;BloodStinger;Blue Harpy;Blue Kime;Blue Piggy;Blue Saurph;BlueGarugon;Bluemetal;Bolarish;BomberGun;BomberGunMk2;BomberGunX;Bookworm;Bota;Buma;Cabbager;Cactusing;Caminho;CheezDogg;Chicoe;Chikaki;Chowie;Clawless;Cowty;CrimsonMetal;Crutchie;CryBop;Cupid;Dalsipper;Dark Pitt;DarkTravel;Dashabell;DayCrawl;DeadlyBamude;Deepsuffer;Delcoi;DevilDusty;DevilStone;Devilco;DooDoo;Douda;Dr.Calvin;Draco;Draki;DustyElder;Elder;Eldering;EvilClaw;Fairudo;Fennecus;FireDuke;Flowco;ForceFlyer;FrozenRhino;Fu-Shu-Ryu;Gago;Gamerika;Garlingz;Garugon;GateToDeath;Goa;Gokuma;GoldenChick;GreenTravel;Greentail;Griffin;GunSmash;Haedragon;Harpy;HornKing;HornMameo;Imon;InfernoDuke;InsaneDoctor;Inseco;Jamoo;KalinAngel;Ki-Ryu;KillerPete;KillerZill;KingDusty;KingRhine;Kugutu;Kurma;Lausta;Lemoni;Liddy;MacT-Bone;MadTailor;Mahollow;Maleki;Malreino;Mameo;Manglock;Manta;MantyPlant;Marogni;MechaBall;MechaOstrich;MelonFlyer;Metaco;Metalocks;MimiEack;Mint Lion;Mint LionKin;MintClaw;MintRabie;Mintmal;Mitra;MixDestroyer;Monggyal;Monoeye;MoonRaid;Mosky;Mr.Rupert;MummyEack;Mutant Douda;Mysco;MysticYoyo;NTV;Nars;Neo Banshee;Neo BloodStinger;Neo Devil St;Neo Fennecus;Neo MechaOstrich;Neo Mint Lio;Neo Seki-Shu;Neo Strigidae;Neo SunFlowe;Neo Vanyah;NeoAyaya;NeoGamerika;NeoGokuma;NeoMad;NeoOrdevil;NeoSilver;NeoSoul;New Delcoy;New Fire Dra;New Mintmeul;New Under Gi;NightIme;Ninja Girl;Nippa;NipperKing;Noa;NortsNcross;Nosie;Oilpot;Old Metal;OneStump;Ordevil;Oscar;Palm Boy;Pana;PayaPaya;Pee;Pengie;PhantomWing;Phoenix;Pikey;Pioki;Pioking;Pirosty;PoochDev;Pumped;PumpedCurse;PyloYang;QueenSting;Rabbo;Rabie;RedLeaf;Rhine;RingWorm;RockyRush;Rrainova;Rurabbi;SQ-21;Saruff;Scorpasis;Seki-Shu-Ryu;ShadowMagic;Shin-Chikaki;Silver Kun;SilverLausta;Siper;Siperous;SirRupert;Skullwiser;SnakeEye;Snogyun;SnowBall;SnowFoxy;Soo;Soul Eater;Soulbreaker;SpineMush;Starbird;Stoner;Strigidae;Sumping;SunEack;SunFlower;SwordTail;Synicks;TankTortus;Tenkaki;TheUnknown;Thunderbird;TimTona;Tomated;Torra;TorraX;Turton;Ukki;Vanyah;Wagstuff;Waterball;WhiteWags;Wiesha;WildBallza;WildBuma;Wind Girl;WingCrusher;WingStormer;WingThunder;XT-Bone;Yassie;Yeon;Ziller'.split(';'),VAPID='BE1u9GEfmxeBXqvAK8JzrRrUAZRU3lACXOU37e0vvRwb48IuSYS01pC24GZ1auXbJ0ZphJqQwYZCvRhhz-VizSg';
let rasc=null,avs=[];try{avs=JSON.parse(guarda.get('avisos','[]'))}catch(e){}if(!Array.isArray(avs))avs=[];
const seg=()=>{let k=guarda.get('seg','');if(k.length<32){k=[...crypto.getRandomValues(new Uint8Array(24))].map(b=>b.toString(16).padStart(2,'0')).join('');guarda.set('seg',k)}return k};
const rpc=async(f,b)=>{const r=await fetch(SB+'/rest/v1/rpc/'+f,{method:'POST',cache:'no-store',headers:{apikey:SK,'Content-Type':'application/json'},body:JSON.stringify(b)});if(!r.ok)throw 0;return r.json()};
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent),TELA=matchMedia('(display-mode:standalone)').matches||navigator.standalone;
const podeAv=()=>'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
const bate=(v,a)=>{const n=limpa(a.nome).trim(),t=limpa(v.termo).trim();return(v.exato?n===t:t.split(' ').every(p=>n.includes(p)))&&(!v.moeda||v.moeda===a.m)&&a.nivel>=(v.nivel||0)&&(!v.maximo||a.un<=v.maximo)&&(!v.barato||a.d>=.2)};
async function inscricao(cria){if(!podeAv()||Notification.permission!=='granted')return null;const g=await navigator.serviceWorker.ready;let x=await g.pushManager.getSubscription();
 if(!x&&cria){const b=atob(VAPID.replace(/-/g,'+').replace(/_/g,'/')+'=');x=await g.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(b,c=>c.charCodeAt(0))})}
 if(!x)return null;const j=x.toJSON();return{endpoint:j.endpoint,p256dh:j.keys.p256dh.replace(/=+$/,''),auth:j.keys.auth.replace(/=+$/,'')}}
let msgAv='';async function salvaAv(cria){guarda.set('avisos',JSON.stringify(avs));try{const x=await inscricao(cria),j=await rpc('mercado_avisar',{p_segredo:seg(),p_sub:x,p_alertas:avs});if(j.erro)throw j.erro;guarda.set('sub',x?x.endpoint:'');msgAv='';return!!x}catch(e){msgAv=e==='navegador'?'Este navegador não é aceito para notificações. Use o Chrome, o Edge ou o Safari.':'Não consegui salvar agora. Confira a internet e tente de novo.';return false}}
async function ligaAv(){if(!podeAv())return;if(await Notification.requestPermission()!=='granted'){pinta();return}
 if(await salvaAv(true)){const g=await navigator.serviceWorker.ready;g.showNotification('Avisos ligados',{body:'Você recebe aqui quando aparecer algo da sua lista.',icon:'icone-192.png',tag:'teste'})}pinta()}
const estadoAv=()=>{if(podeAv()&&Notification.permission==='granted'&&guarda.get('sub',''))return'<p class="ok">✓ Notificações ligadas neste aparelho.</p>';
 if(IOS&&!TELA)return'<p><b>No iPhone, instale primeiro.</b> No Safari, toque em Compartilhar e em Adicionar à Tela de Início. Abra o Mix Market por lá e volte nesta aba.</p>';
 if(!podeAv())return'<p>Este navegador não recebe notificações. Use o Chrome, o Edge ou o Safari.</p>';
 if(Notification.permission==='denied')return'<p><b>As notificações estão bloqueadas.</b> Libere nas configurações do navegador, no cadeado ao lado do endereço.</p>';
 return'<p>Ligue para receber mesmo com o app fechado.</p><button class="bt" id="lig">Ligar notificações</button>'};
const op2=(v,t,s)=>`<option value="${v}"${s?' selected':''}>${t}</option>`;
function av(){const r=rasc||{},m=r.moeda??0;
 return`<div class="cx">${estadoAv()}${msgAv?`<p class="ruim" role="alert">${msgAv}</p>`:''}</div>
 <form class="cx" id="fa"><h3>Novo aviso</h3><label>Core ou item<input id="at" required minlength="2" maxlength="60" list="an" autocomplete="off" placeholder="Ex.: SunFlower" value="${esc(r.termo||'')}"></label><datalist id="an">${[...new Set([...NOMES,...V.A.map(a=>a.nome)])].sort().map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
 <div class="g2"><label>Avisar quando<select id="ab">${op2(1,'Estiver barato',true)}${op2(0,'For anunciado')}</select></label><label>Moeda<select id="am">${op2(0,'GP ou Cash',!m)}${op2(2,'GP',m===2)}${op2(1,'Cash',m===1)}</select></label>
 <label>Preço máximo <small>(opcional)</small><input id="ax" inputmode="decimal" placeholder="Ex.: 60 ou 25M" maxlength="14"></label><label>Nível mínimo <small>(opcional)</small><input id="al" type="number" inputmode="numeric" min="1" max="400"></label></div><p class="ruim" id="ae" role="alert"></p><button class="bt">Adicionar aviso</button><p class="nt">Barato é 20% ou mais abaixo da média dos outros anúncios.</p></form>
 ${avs.length?`<div class="ls">${avs.map((v,i)=>{const n=V.A.filter(a=>!a.saiu&&bate(v,a));return`<div class="li av2"><span><b>${esc(v.termo)}</b><small>${[v.barato?'quando estiver barato':'quando for anunciado',v.moeda?v.moeda===1?'em Cash':'em GP':'',v.maximo?'até '+val(v.maximo,v.moeda||moeda).replace(v.moeda?'':/ (GP|Cash)$/,''):'',v.nivel?'Nv '+v.nivel+' ou mais':''].filter(Boolean).join(' · ')}</small>${n.length?`<button class="lk" data-k="${esc(n[0].ch+'|'+n[0].m)}">${n.length} anúncio${n.length>1?'s':''} agora, a partir de ${val(Math.min(...n.filter(a=>a.m===n[0].m).map(a=>a.un)),n[0].m)}</button>`:'<small>Nenhum agora</small>'}</span><button class="lk ruim" data-x="${i}" aria-label="Tirar aviso de ${esc(v.termo)}">Tirar</button></div>`}).join('')}</div>`:''}`}
const numero=t=>{const m=/^([\d.,]+)\s*(k|m|b)?$/i.exec(t.trim().replace(/\s*(gp|cash)$/i,''));if(!m)return NaN;let n=m[1];n=/,\d{1,2}$/.test(n)||/^\d+,\d+$/.test(n)?n.replace(/\./g,'').replace(',','.'):/^\d{1,3}(\.\d{3})+$/.test(n)?n.replace(/\./g,''):n;return+n*({k:1e3,m:1e6,b:1e9}[(m[2]||'').toLowerCase()]||1)};
function avLiga(){if($('lig'))$('lig').onclick=ligaAv;for(const b of document.querySelectorAll('[data-x]'))b.onclick=async e=>{e.stopPropagation();avs.splice(+b.dataset.x,1);await salvaAv();pinta()};
 $('fa').onsubmit=async e=>{e.preventDefault();const t=$('at').value.trim(),x=$('ax').value.trim(),mx=x?numero(x):0,md=+$('am').value,er=$('ae');er.textContent='';
  if(limpa(t).trim().length<2){er.textContent='Escreva o nome do core ou do item.';return}if(x&&!(mx>0)){er.textContent='Não entendi o preço. Escreva como 60, 1.500 ou 25M.';return}if(mx&&!md){er.textContent='Para usar preço máximo, escolha GP ou Cash.';return}if(avs.length>=30){er.textContent='O limite é de 30 avisos.';return}
  const n=limpa(t).trim(),ex=[...NOMES,...V.A.map(a=>a.nome)].some(k=>limpa(k).trim()===n);
  avs.unshift({termo:t,exato:ex,moeda:md,barato:$('ab').value==='1',maximo:mx||null,nivel:+$('al').value||0});rasc=null;document.activeElement.blur();await salvaAv();pinta();if(podeAv()&&Notification.permission==='default')ligaAv()}}
/* carga: histórico por dia só de vez em quando; anúncios a cada 3 min */
let tDias=0,dias=[];
async function carrega(){try{const cheio=Date.now()-tDias>1800000,j=await rpc(cheio?'mercado_dados':'mercado_agora',{});if(cheio){dias=j.dias;tDias=Date.now()}else j.dias=dias;D=j;V=calcula(D);for(const x of[...V.A,...V.G.values()])x.busca=limpa(x.nome);
  if(!D.coleta){$('st').textContent='Sem dados ainda';$('ct').innerHTML=vazio('Esperando a primeira coleta','Os preços aparecem aqui assim que o Coletor ler o Mercado.');$('res').innerHTML='';return}
  const v=D.agora-D.coleta;$('st').innerHTML=`Atualizado ${ha(D.coleta)}${v>1500?'<br>Coletor parado':''}`;pinta();deHash()}
 catch(e){$('st').textContent=D?'Sem conexão agora':'Não carregou';if(!D)$('ct').innerHTML=vazio('Não consegui carregar os preços','Confira a internet e abra de novo.')}}
function deHash(){const m=/^#i=(.+)$/.exec(location.hash);if(!m||!V)return;try{history.replaceState(null,'',location.pathname);const k=decodeURIComponent(m[1]);if($('dg').open)$('dg').close();abre(k)}catch(e){}}
addEventListener('hashchange',()=>carrega());
carrega();setInterval(()=>{if(!document.hidden)carrega()},180000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&D&&Date.now()/1000-D.agora>60)carrega()});
if('serviceWorker'in navigator&&/^(https:|http:\/\/localhost)/.test(location.href)){navigator.serviceWorker.register('sw.js').catch(()=>{});
 /* o endereço de notificação do aparelho pode mudar sozinho */
 if(avs.length&&podeAv()&&Notification.permission==='granted')inscricao(true).then(x=>{if(x&&x.endpoint!==guarda.get('sub',''))return salvaAv(true).then(pinta)}).catch(()=>{})}
