// Nightfall web-only utilities. Loaded before app.js; functions run after app initialization.
const LOGO="logo.png";
const OAUTH_KEY='nightfall-web-v3:oauth-pending';
function appRoot(){return new URL('./',window.location.href)}
function oauthReturn(){return appRoot().href}
function startOAuth(automatic=false){
 if(window.location.protocol!=='https:'||!window.crypto?.getRandomValues){toast('AniList-Anmeldung benötigt eine HTTPS-Adresse.',true);return}
 try{
  S.oauthNavigating=true;const bytes=crypto.getRandomValues(new Uint8Array(32));
  const state=Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('');
  const redirect=oauthReturn();
  sessionStorage.setItem(OAUTH_KEY,JSON.stringify({state,redirect,at:Date.now(),automatic}));
  const url=new URL('https://anilist.co/api/v2/oauth/authorize');
  // AniList's documented implicit flow uses the Redirect URL registered on the application.
  // Do not send a second redirect_uri parameter; still bind the response to this origin and nonce.
  url.search=new URLSearchParams({client_id:CLIENT_ID,response_type:'token',state}).toString();
  window.location.assign(url.href);
 }catch{S.oauthNavigating=false;toast('Login konnte nicht vorbereitet werden. Bitte Browser-Sitzungsspeicher zulassen.',true)}
}
function readOAuthCallback(){
 const u=new URL(window.location.href),hash=new URLSearchParams(u.hash.slice(1));
 if(!hash.has('access_token')&&!hash.has('error')&&!u.searchParams.has('error')&&!u.searchParams.has('code')&&!u.searchParams.has('access_token'))return null;
 // Scrub the original callback before issuing any request, even on validation failure.
 window.history.replaceState(null,'',appRoot().href);
 let pending;
 try{pending=JSON.parse(sessionStorage.getItem(OAUTH_KEY)||'null');sessionStorage.removeItem(OAUTH_KEY)}catch{return {error:'Login-Sitzung nicht verfügbar.'}}
 if(hash.has('error')||u.searchParams.has('error'))return {error:'AniList-Anmeldung abgebrochen oder fehlgeschlagen.'};
 const state=hash.get('state')||u.searchParams.get('state'),token=hash.get('access_token');
 if(!pending||pending.redirect!==oauthReturn()||!Number.isFinite(pending.at)||Date.now()-pending.at>600000||Date.now()<pending.at||!state||state!==pending.state||hash.getAll('access_token').length!==1||hash.getAll('state').length>1||u.searchParams.getAll('state').length>1||hash.has('state')&&u.searchParams.has('state')||!token||token.length>16000||!/^[-.\w~+/=]+$/.test(token)||hash.has('token_type')&&hash.get('token_type').toLowerCase()!=='bearer')return {error:'Ungültige oder abgelaufene Login-Rückmeldung. Bitte erneut über Nightfall anmelden.'};
 return {token};
}
let installPrompt=null;
function installApp(){if(installPrompt){const p=installPrompt;installPrompt=null;p.prompt().catch(()=>toast('Installation konnte nicht gestartet werden.',true));return}openModal('Nightfall installieren','<p>Öffne im Browser das Menü und wähle „App installieren“ bzw. „Zum Startbildschirm hinzufügen“, sofern angeboten.</p><p>Die installierte App nutzt dieselbe sichere AniList-Anmeldung. Beim Neuladen kann eine neue Autorisierung erforderlich sein.</p>',b('Schliessen','closeModal'))}
// Re-authorize without retaining a bearer token. A previous navigation without a
// callback (back, cancelled, failed) suppresses this load instead of looping.
async function autoOAuth(){
 if(!accountId||!prefs.autoLogin||prefs.autoLoginPaused||navigator.onLine!==true||S.token||S.oauthNavigating||S.busy)return;
 try{
  if(sessionStorage.getItem(OAUTH_KEY)){sessionStorage.removeItem(OAUTH_KEY);return}
  const epoch=sessionEpoch;
  // A quick anonymous connectivity probe avoids navigating away from the
  // cached library when AniList's API is unavailable despite navigator.onLine.
  const res=await fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({query:'query{__typename}'}),credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:typeof AbortSignal!=='undefined'&&AbortSignal.timeout?AbortSignal.timeout(3500):undefined});
  if(!res.ok)return;
  const data=await res.json();if(!data.data?.__typename||data.errors?.length)return;
  if(epoch===sessionEpoch&&accountId&&prefs.autoLogin&&!prefs.autoLoginPaused&&!S.token&&!S.oauthNavigating&&!S.busy&&navigator.onLine===true)startOAuth(true);
 }catch{ /* Stay on the already-rendered offline list. */ }
}
function bootWeb(){
 let callback=null;try{callback=readOAuthCallback()}catch{callback={error:'Login-Rückmeldung konnte nicht gelesen werden.'}}
 if(callback?.error)toast(callback.error,true);
 if(callback?.token){const token=callback.token;callback.token=null;connect(token)}else if(!callback){autoOAuth()}
 window.addEventListener('pageshow',e=>{if(e.persisted){S.oauthNavigating=false;try{sessionStorage.removeItem(OAUTH_KEY)}catch{}}});
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});
 window.addEventListener('appinstalled',()=>{installPrompt=null;toast('Nightfall installiert.')});
 if('serviceWorker' in navigator&&window.location.protocol==='https:'){
   let controlled=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(controlled)toast('Nightfall wurde aktualisiert. Beim nächsten Neuladen wird die neue Version verwendet.');controlled=true});
   navigator.serviceWorker.register(new URL('sw.js',appRoot()).href,{scope:appRoot().pathname,updateViaCache:'none'}).then(reg=>{
    const updateReady=()=>{if(reg.waiting&&navigator.serviceWorker.controller){toast('Nightfall-Update verfügbar. In Settings neu laden.');const el=document.getElementById('updateNotice');if(el)el.hidden=false}};
    updateReady();reg.addEventListener('updatefound',()=>{const worker=reg.installing;worker?.addEventListener('statechange',updateReady)});
   }).catch(()=>{ /* App still works online. */ })
 }
}
function welcomePage(){return '<div class="nf-welcome"><div class="nf-welcome-copy"><img src="logo.png" width="76" height="76" alt="Nightfall"><div class="nf-welcome-kicker">NIGHTFALL 3.0</div><h1>Deine Anime.<br><span>Dein Universum.</span></h1><p>Verwalte deine AniList, entdecke neue Serien und behalte deine Fortschritte im Blick.</p><div class="row">'+b('Mit AniList anmelden','connectModal','','primary')+b('Anime entdecken','page','discovery')+'</div><small>Inoffizieller AniList-Client · kein eigenes Passwort · keine im Code hinterlegten Kontodaten</small></div><div class="nf-orbit" aria-hidden="true"><div></div><div></div><div></div><img src="logo.png" alt=""></div></div>'}
function rememberViewed(id){if(!accountId||!Number.isSafeInteger(Number(id))||!row(id))return;prefs.recentViewed=[Number(id),...prefs.recentViewed.filter(x=>x!==Number(id))].slice(0,20);persist()}
function orderedListNames(names){const valid=prefs.listOrder.filter(n=>names.includes(n));return [...new Set([...valid,...names])]}
function localListOrderPanel(){return orderedListNames(S.names).map(n=>'<div class="row between nf-order"><span>'+h(n)+'</span><div class="row">'+b('↑','localListOrder','u:'+n,'small','aria-label="Nach oben"')+b('↓','localListOrder','d:'+n,'small','aria-label="Nach unten"')+'</div></div>').join('')+'<small>Die Reihenfolge gilt nur in Nightfall. Mitgliedschaften und AniList bleiben unverändert.</small>'}
function animeDetails(id){const r=row(id)||S.editRow?.mediaId===Number(id)&&S.editRow;if(!r?.media)return;const m=r.media;rememberViewed(r.mediaId);const val=(n,v)=>'<div><small>'+h(n)+'</small><strong>'+h(v??'—')+'</strong></div>';openModal('Anime-Details',sceneBanner(r,{label:m.format||'Anime',meta:[m.seasonYear,m.status].filter(Boolean).join(' · '),kind:'details',smaller:true})+'<div class="nf-detail-grid">'+val('Deine Bewertung',score(r.score))+val('Community',score(m.averageScore))+val('Folgen',m.episodes)+val('Dauer',m.duration?m.duration+' min':null)+val('Fortschritt',r.progress+'/'+(m.episodes??'?'))+val('Genres',(m.genres||[]).join(' · '))+val('Studios',(m.studios?.nodes||[]).map(x=>x.name).join(', '))+'</div>'+ (prefs.spoilers&&!prefs.spoilerOverrides[r.mediaId]?'<p class="muted">Beschreibung ist durch Spoiler Shield ausgeblendet.</p>':'<p>'+h(String(m.description||'').replace(/<[^>]+>/g,'').slice(0,1800))+'</p>'),b('Bearbeiten','edit',r.mediaId)+b('Franchise','franchise',r.mediaId)+link('AniList',mediaLink(r.mediaId)), '')}
function exportHall(){const rs=NF.hallOfFameRows(S.rows,[...franchiseCache.values()]).slice(0,10);if(!rs.length){toast('Noch keine Hall of Fame.');return}openModal('Hall of Fame teilen','<p>Nur die angezeigten Titel werden in ein lokal erzeugtes Bild übernommen.</p><label>'+check('hideShareScores',prefs.hideShareScores,'data-pref="hideShareScores"')+' Bewertungen ausblenden</label><div>'+rs.map((r,i)=>'<div class="row between"><span>'+h((i+1)+'. '+title(r))+'</span>'+(!prefs.hideShareScores?badge(score(r.score)):'')+'</div>').join('')+'</div>',b('Abbrechen','closeModal')+b('PNG exportieren','hallDownload','','primary'))}
function downloadHall(){const rs=NF.hallOfFameRows(S.rows,[...franchiseCache.values()]).slice(0,10),canvas=document.createElement('canvas');canvas.width=1100;canvas.height=200+rs.length*76;const g=canvas.getContext('2d'),grad=g.createLinearGradient(0,0,1100,canvas.height);grad.addColorStop(0,'#15203b');grad.addColorStop(1,'#0c0f1a');g.fillStyle=grad;g.fillRect(0,0,canvas.width,canvas.height);g.fillStyle='#aaa9fe';g.font='bold 25px sans-serif';g.fillText('NIGHTFALL',48,55);g.fillStyle='#ffffff';g.font='bold 58px sans-serif';g.fillText('Hall of Fame',48,127);rs.forEach((r,i)=>{let y=170+i*76;g.fillStyle=i===0?'#443a29':'#1b253c';g.fillRect(40,y,1020,65);g.fillStyle='#eec77e';g.font='bold 28px sans-serif';g.fillText(String(i+1).padStart(2,'0'),57,y+43);g.fillStyle='#eef2fb';g.font='bold 26px sans-serif';let text=title(r);while(text.length>1&&g.measureText(text).width>850-(prefs.hideShareScores?0:100))text=text.slice(0,-2)+'…';g.fillText(text,130,y+43);if(!prefs.hideShareScores){g.textAlign='right';g.fillStyle='#74e5d7';g.fillText(score(r.score),1039,y+43);g.textAlign='left'}});canvas.toBlob(blob=>{if(!blob)return;const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download='Nightfall-Hall-of-Fame.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)},'image/png')}
function universeModal(){const groups=new Map();for(const r of S.rows)for(const genre of r.media.genres||[]){if(!groups.has(genre))groups.set(genre,[]);groups.get(genre).push(r)}const sorted=[...groups].sort((a,b)=>b[1].length-a[1].length),max=sorted[0]?.[1].length||1;const colors=['#a5b4fc','#74e5d7','#f2bd8e','#d3a2e9','#86b7ee'];openModal('Anime Universe','<p class="muted">Deine Sammlung nach Genres. Ein Anime kann zu mehreren Gruppen gehören. Wähle eine Gruppe, um die Liste zu filtern.</p><div class="nf-universe">'+sorted.map(([g,rs],i)=>'<button type="button" class="nf-planet" data-act="universeFilter" data-id="'+attr(g)+'" style="--planet:'+colors[i%colors.length]+';--planet-r:'+Math.round(52+65*Math.sqrt(rs.length/max))+'px"><span>'+h(rs.length)+'</span><strong>'+h(g)+'</strong><small>Ø '+score(mean(rs))+'</small></button>').join('')+'</div>'+(sorted.length?'':empty('Noch keine Anime.')),b('Schliessen','closeModal'))}
function exportWrapped(){const y=String(S.year),rs=statusRows('COMPLETED').filter(r=>r.completed?.startsWith(y)),top=rs.filter(r=>r.score).sort(sortScore).slice(0,5),canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1080;const g=canvas.getContext('2d'),gradient=g.createRadialGradient(820,120,60,520,520,1000);gradient.addColorStop(0,'#404968');gradient.addColorStop(1,'#0e1423');g.fillStyle=gradient;g.fillRect(0,0,1080,1080);g.fillStyle='#b7bcff';g.font='bold 26px sans-serif';g.fillText('NIGHTFALL · ANIME WRAPPED',60,70);g.fillStyle='#fff';g.font='bold 112px sans-serif';g.fillText(y,60,196);g.font='bold 52px sans-serif';g.fillText(rs.length+' Anime abgeschlossen',60,285);g.fillStyle='#7ddbd1';g.font='bold 38px sans-serif';g.fillText('Ø '+score(mean(rs))+' · '+rs.filter(r=>r.score>=90).length+' mit 9,0+',60,355);g.fillStyle='#eef2fb';g.font='bold 38px sans-serif';g.fillText('Deine Highlights',60,465);top.forEach((r,i)=>{let yy=515+i*90;g.fillStyle='#202b42';g.fillRect(60,yy,960,72);g.fillStyle='#eec77e';g.font='bold 26px sans-serif';g.fillText(String(i+1).padStart(2,'0'),80,yy+44);g.fillStyle='#fff';let text=title(r);while(text.length>1&&g.measureText(text).width>720)text=text.slice(0,-2)+'…';g.fillText(text,145,yy+44);g.textAlign='right';g.fillStyle='#99e4d9';g.fillText(score(r.score),990,yy+44);g.textAlign='left'});g.font='18px sans-serif';g.fillStyle='#aeb9cb';g.fillText('Basierend auf erfassten Abschlussdaten · Nightfall for AniList',60,1040);canvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Nightfall-Wrapped-'+y+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)},'image/png')}
