'use strict';
const NF=(()=>{
  const status={CURRENT:'Watching',PLANNING:'Planning',COMPLETED:'Completed',DROPPED:'Dropped',PAUSED:'Paused',REPEATING:'Rewatching'};
  const title=m=>m?.title?.english||m?.title?.romaji||m?.title?.native||('Anime #'+(m?.id||'?'));
  const fmt=n=>Number.isFinite(n)&&n>0?(n/10).toFixed(1).replace('.',','):'—';
  const score=s=>{if(s===''||s==='—'||s==null)return 0;let x=Number(String(s).trim().replace(',','.'));if(!Number.isFinite(x)||x<0||x>10)throw Error('Bewertung muss zwischen 0 und 10 liegen.');return Math.round(x*10)};
  const scoreFormats=['POINT_100','POINT_10_DECIMAL','POINT_10','POINT_5','POINT_3'];
  function quantizeScore(raw,format){const n=Math.max(0,Math.min(100,Math.round(Number(raw)||0)));if(!n)return 0;if(format==='POINT_3')return n<48?35:n<73?60:85;const step=format==='POINT_5'?20:format==='POINT_10'?10:1;return Math.max(step,Math.round(n/step)*step)}
  const curve=(n,a=68)=>n===0?0:Math.max(1,Math.min(100,Math.round(n<=80?n*a/80:a+(n-80)*(100-a)/20)));
  const date=d=>d?.year?String(d.year).padStart(4,'0')+'-'+String(d.month||1).padStart(2,'0')+'-'+String(d.day||1).padStart(2,'0'):null;
  const iso=v=>typeof v==='number'?new Date(v*1000).toISOString():v?String(v).replace(' ','T'):null;
  const enabled=v=>v===true||v===1||v==='1'||v==='true';
  const listsFrom=x=>[...new Set((Array.isArray(x)?x.filter(i=>typeof i==='string'||(i&&enabled(i.enabled))).map(i=>typeof i==='string'?i:i.name):Object.keys(x||{}).filter(k=>enabled(x[k]))).filter(v=>typeof v==='string'&&v.length))];
  function mergeLists(base,wanted,fresh){const removed=new Set(base.filter(n=>!wanted.includes(n))),added=wanted.filter(n=>!base.includes(n));return [...new Set([...fresh.filter(n=>!removed.has(n)),...added])]}
  const normalize=e=>({id:e.id,mediaId:e.mediaId||e.media?.id,status:e.status,score:Math.round(e.score||0),progress:e.progress||0,repeat:e.repeat||0,notes:e.notes||'',hidden:!!e.hiddenFromStatusLists,lists:listsFrom(e.customLists),started:date(e.startedAt),completed:date(e.completedAt),updated:iso(e.updatedAt),media:e.media||{}});
  const same=(a,b)=>JSON.stringify(Array.isArray(a)?[...a].sort():a)===JSON.stringify(Array.isArray(b)?[...b].sort():b);
  const editable=['status','score','progress','repeat','notes','lists','hidden'];
  function diff(row,wanted,auto=true){
    let patch={};for(let k of editable)if(Object.hasOwn(wanted,k)&&!same(row[k],wanted[k]))patch[k]=wanted[k];
    if(Object.hasOwn(patch,'lists')&&auto){const desired=patch.lists.length>0;if(row.hidden!==desired)patch.hidden=desired;else delete patch.hidden}
    return patch;
  }
  const fields={status:['status','MediaListStatus'],score:['scoreRaw','Int'],progress:['progress','Int'],repeat:['repeat','Int'],notes:['notes','String'],lists:['customLists','[String]'],hidden:['hiddenFromStatusLists','Boolean']};
  function mutation(row,patch){
    const args=row.id?{id:row.id}:{mediaId:row.mediaId};
    const types={id:'Int',mediaId:'Int'};for(let [k,v] of Object.entries(patch)){if(!fields[k])continue;const [f,t]=fields[k];args[f]=v;types[f]=t}
    const ks=Object.keys(args);return {args,query:'mutation('+ks.map(k=>'$'+k+':'+types[k]+'!').join(',')+'){SaveMediaListEntry('+ks.map(k=>k+':$'+k).join(',')+'){'+(row.id?ENTRY_FIELDS:ENTRY)+'}}'};
  }
  const MEDIA='id title{english romaji native} synonyms format status seasonYear season episodes duration averageScore popularity genres coverImage{large extraLarge color} bannerImage description(asHtml:false) siteUrl isAdult isFavourite nextAiringEpisode{episode airingAt} studios(isMain:true){nodes{name}} relations{edges{relationType node{id type title{english romaji} format seasonYear status}}}';
  const ENTRY_FIELDS='id mediaId status score(format:POINT_100) progress repeat notes hiddenFromStatusLists customLists(asArray:true) startedAt{year month day} completedAt{year month day} updatedAt';
  const ENTRY=ENTRY_FIELDS+' media{'+MEDIA+'}';
  const FRANCHISE_MEDIA='id type title{english romaji native} format status seasonYear season startDate{year month day} coverImage{large color} relations{edges{relationType node{id type title{english romaji} format seasonYear season status}}}';
  const remaining=r=>r.media?.episodes==null?null:Math.max(0,r.media.episodes-r.progress);
  const minutes=r=>remaining(r)===null||!r.media.duration?null:remaining(r)*r.media.duration;
  const clock=n=>n==null?'unbekannt':Math.floor(n/60)+' h '+(n%60)+' m';
  const days=v=>v?Math.floor((Date.now()-new Date(iso(v)).getTime())/86400000):Infinity;
  const genreProfile=rows=>{let all={};for(const r of rows.filter(r=>r.score>0)){for(const g of r.media.genres||[]){all[g]??={sum:0,n:0};all[g].sum+=r.score;all[g].n++}}return Object.entries(all).map(([g,x])=>({g,n:x.n,mean:x.sum/x.n})).sort((a,b)=>b.mean-a.mean)};
  function predictionDetails(m,rows){const p=genreProfile(rows),genres=(m.genres||[]).map(x=>p.find(p=>p.g===x)).filter(Boolean),mean=genres.length?genres.reduce((a,b)=>a+b.mean,0)/genres.length:75,community=m.averageScore||72,raw=mean*.55+community*.45,result=Math.max(1,Math.min(99,Math.round(raw)));return {genres,mean,community,raw,result,genreFallback:!genres.length,communityFallback:!m.averageScore}}
  function predicted(m,rows){return predictionDetails(m,rows).result}
  const byId=(rows,id)=>rows.find(r=>r.mediaId===Number(id));
  function edges(r,type){return (r?.media?.relations?.edges||[]).filter(e=>e.node?.type==='ANIME'&&(!type||e.relationType===type))}
  function conflicts(rows,group=n=>n.toLowerCase().startsWith("watching")?"watching":n.toLowerCase().startsWith("planning")?"planning":""){
    let out=[];for(const r of rows.filter(r=>r.status==='PLANNING')){
      for(const e of edges(r,'PREQUEL')){let p=byId(rows,e.node.id);if(p&&p.status!=='COMPLETED'&&p.status!=='REPEATING')out.push({r,prior:p,kind:p.status==='DROPPED'?'Vorgänger gedroppt':'Vorgänger noch offen'});}
      if(r.lists.some(n=>group(n)==='watching'))out.push({r,kind:'Planning mit Watching-Custom-List'});
    }
    for(const r of rows.filter(r=>r.status==='CURRENT'||r.status==='REPEATING'))if(r.lists.some(n=>group(n)==='planning'))out.push({r,kind:'Watching mit Planning-Custom-List'});
    for(const r of rows)if(r.hidden!==Boolean(r.lists.length))out.push({r,kind:'Hide-Status und Custom Lists unterscheiden sich'});
    return out;
  }
  const franchiseTypes=new Set(['PREQUEL','SEQUEL','SIDE_STORY','PARENT','SUMMARY','ALTERNATIVE','SPIN_OFF']);
  function franchise(r,rows,extra=[]){let details=new Map(rows.map(x=>[x.mediaId,x.media]));for(const m of extra)details.set(m.id,{...details.get(m.id),...m});let map=new Map([[r.mediaId,{...r.media,...details.get(r.mediaId),id:r.mediaId,relation:'Ausgangspunkt'}]]),todo=[r.mediaId],visited=new Set();while(todo.length){let id=todo.shift();if(visited.has(id))continue;visited.add(id);let m=details.get(id);for(const e of (m?.relations?.edges||[]).filter(e=>e.node?.type==='ANIME'&&franchiseTypes.has(e.relationType))){let n=e.node;if(!map.has(n.id))map.set(n.id,{...n,...details.get(n.id),relation:e.relationType});if(details.has(n.id)&&!visited.has(n.id))todo.push(n.id)}}const season={WINTER:1,SPRING:4,SUMMER:7,FALL:10};const key=m=>(m.startDate?.year||m.seasonYear||9999)*10000+(m.startDate?.month||season[m.season]||12)*100+(m.startDate?.day||1);return [...map.values()].sort((a,b)=>key(a)-key(b)||a.id-b.id)}

  // One entry per known franchise. Prefer the earliest released main series,
  // not a later season, a story-chronological prequel, a recap or a spin-off.
  function hallOfFameRows(rows,extra=[]){
    const details=new Map(),parent=new Map(),side=new Set(),own=new Map(rows.map(r=>[r.mediaId,r]));
    function add(id,m){if(!Number.isInteger(id)||id<=0)return;details.set(id,{...details.get(id),...m,id});if(!parent.has(id))parent.set(id,id)}
    function root(id){let p=parent.get(id);while(p!==parent.get(p))p=parent.get(p);for(let n=id;n!==p;){const next=parent.get(n);parent.set(n,p);n=next}return p}
    function join(a,b){const x=root(a),y=root(b);if(x!==y)parent.set(y,x)}
    for(const m of extra)if(m?.id)add(m.id,m);
    for(const r of rows)add(r.mediaId,r.media);
    for(const [id,m] of details)for(const e of m.relations?.edges||[]){const n=e.node;if(n?.type!=='ANIME'||!Number.isInteger(n.id)||!franchiseTypes.has(e.relationType))continue;if(!details.has(n.id))add(n.id,n);else details.set(n.id,{...n,...details.get(n.id)});join(id,n.id);if(['SIDE_STORY','SPIN_OFF','SUMMARY'].includes(e.relationType))side.add(n.id);if(e.relationType==='PARENT')side.add(id)}
    const groups=new Map();for(const id of details.keys()){const q=root(id);if(!groups.has(q))groups.set(q,[]);groups.get(q).push(details.get(id))}
    const series=new Set(['TV','TV_SHORT','ONA']),season={WINTER:1,SPRING:4,SUMMER:7,FALL:10};
    const released=m=>(m.startDate?.year||m.seasonYear||9999)*10000+(m.startDate?.month||season[m.season]||1)*100+(m.startDate?.day||1);
    const result=[];for(const all of groups.values()){const main=all.filter(m=>!side.has(m.id)),base=main.length?main:all,seriesOnly=base.filter(m=>series.has(m.format));const first=(seriesOnly.length?seriesOnly:base).slice().sort((a,b)=>released(a)-released(b)||a.id-b.id)[0],r=own.get(first?.id);if(r&&r.score>0&&['COMPLETED','REPEATING'].includes(r.status))result.push(r)}
    return result.sort((a,b)=>b.score-a.score||title(a.media).localeCompare(title(b.media)));
  }
  // Follow only sequel/prequel links, never spin-offs, adaptations or summaries.
  function unwatchedSequels(rows,extra=[]){
    const own=new Map(rows.map(r=>[r.mediaId,r])),details=new Map(),next=new Map(),prior=new Map(),full=new Set();
    const add=(id,m)=>{if(!Number.isSafeInteger(id)||id<=0)return;details.set(id,{...details.get(id),...m,id});if(Array.isArray(m?.relations?.edges))full.add(id)};
    for(const r of rows)add(r.mediaId,r.media);
    for(const m of extra)if(m?.id)add(m.id,m);
    function connect(a,b){if(a===b)return;if(!next.has(a))next.set(a,new Set());if(!prior.has(b))prior.set(b,new Set());next.get(a).add(b);prior.get(b).add(a)}
    for(const [id,m] of [...details])for(const e of m.relations?.edges||[]){
      const n=e.node;if(n?.type!=='ANIME'||!Number.isSafeInteger(n.id)||n.id<=0||!['PREQUEL','SEQUEL'].includes(e.relationType))continue;
      if(!details.has(n.id))add(n.id,n);
      if(e.relationType==='SEQUEL')connect(id,n.id);else connect(n.id,id);
    }
    const watched=r=>!!r&&(['COMPLETED','REPEATING'].includes(r.status)||(r.media?.episodes>0&&r.progress>=r.media.episodes&&r.media.status==='FINISHED'));
    const roots=rows.filter(watched).map(r=>r.mediaId),seen=new Set(roots),todo=[...roots];
    for(let i=0;i<todo.length;i++)for(const n of next.get(todo[i])||[])if(!seen.has(n)){seen.add(n);todo.push(n)}
    const candidates=todo.filter(id=>!watched(own.get(id))&&details.get(id)?.status!=='CANCELLED').map(id=>{
      const predecessors=[...(prior.get(id)||[])],open=predecessors.filter(p=>!watched(own.get(p)));
      return {id,media:details.get(id),own:own.get(id)||null,prior:predecessors.map(p=>details.get(p)),blocked:open.map(p=>details.get(p)),ready:predecessors.length>0&&!open.length};
    });
    return {candidates,missing:todo.filter(id=>!full.has(id))};
  }
  function compat(a,b){let bm=new Map(b.filter(x=>x.score>0).map(x=>[x.mediaId,x]));let common=a.filter(x=>x.score>0&&bm.has(x.mediaId)).map(x=>({a:x,b:bm.get(x.mediaId),d:Math.abs(x.score-bm.get(x.mediaId).score)}));let avg=common.length?common.reduce((s,x)=>s+x.d,0)/common.length:null;return {common,avg,pct:avg===null?null:Math.max(0,Math.round(100-avg))}}
  function safeUrl(value){try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:null}catch{return null}}
  return {status,title,fmt,score,scoreFormats,quantizeScore,curve,date,iso,listsFrom,mergeLists,normalize,same,editable,diff,mutation,MEDIA,ENTRY,ENTRY_FIELDS,FRANCHISE_MEDIA,remaining,minutes,clock,days,genreProfile,predicted,predictionDetails,byId,edges,conflicts,franchise,hallOfFameRows,unwatchedSequels,compat,safeUrl};
})();
if(typeof module!=='undefined')module.exports=NF;
