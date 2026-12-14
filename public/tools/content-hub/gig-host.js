/* GIG Content Hub – Verbindung zum eigenen Server (api.php).
   Stellt dieselbe Schnittstelle bereit wie claude.ai (db, sample, assets, downloads),
   damit die Seite unverändert auf Hostinger läuft. */
(function(){
  const API='api.php';
  const subs={};let cache=null,loginP=null,info={ai:false,ig:false};
  const call=async(action,body,opts={})=>{
    const r=await fetch(API+'?action='+action,{method:body===undefined?'GET':'POST',credentials:'same-origin',
      headers:body instanceof FormData||body===undefined?{}:{'Content-Type':'application/json'},
      body:body===undefined?undefined:(body instanceof FormData?body:JSON.stringify(body)),signal:opts.signal});
    let j=null;try{j=await r.json()}catch(e){}
    if(r.status===401){const e=new Error('Nicht angemeldet');e.code='auth';throw e}
    if(!r.ok||!j||j.ok===false){const e=new Error((j&&j.error)||('Serverfehler '+r.status));e.code=(j&&j.code)||'error';throw e}
    return j};

  function loginUi(){return new Promise(res=>{
    const w=document.createElement('div');
    w.innerHTML='<div style="position:fixed;inset:0;background:rgba(20,26,70,.92);display:grid;place-items:center;z-index:99;font-family:Inter,system-ui,sans-serif">'+
      '<form id="gig-login" style="background:#fff;color:#141A46;padding:32px;border-radius:12px;width:min(360px,90vw);display:grid;gap:14px">'+
      '<b style="font:500 28px/1.1 \'Cormorant Garamond\',Georgia,serif">GIG Content Hub</b>'+
      '<label style="display:grid;gap:6px;font-size:13px;font-weight:500">Passwort<input type="password" required autocomplete="current-password" style="min-height:44px;border:2px solid #D2D4DA;border-radius:8px;padding:8px 12px;font-size:16px"></label>'+
      '<p class="e" style="margin:0;color:#E85A49;font-size:13px;min-height:1em"></p>'+
      '<button style="min-height:44px;border:0;border-radius:8px;background:#DDB851;color:#141A46;font-weight:600;font-size:14px;cursor:pointer">Anmelden</button></form></div>';
    document.body.append(w);const f=w.querySelector('form'),i=f.querySelector('input');setTimeout(()=>i.focus(),50);
    f.onsubmit=async e=>{e.preventDefault();try{await call('login',{password:i.value});rpRemember(i.value);w.remove();res()}catch(err){f.querySelector('.e').textContent='Passwort falsch.';i.select()}}})}
  async function ensure(){if(!loginP)loginP=(async()=>{try{info=await call('me')}catch(e){if(e.code!=='auth')throw e;await loginUi();info=await call('me')}})();return loginP}


  /* ---------- Verbindung zum Redaktionsplan (/tools/redaktionsplan/) ----------
     Ein Entwurf wird als Eintrag im Redaktionsplan angelegt (Post, Story oder LinkedIn),
     inklusive Vorschaubild. Schon gesendete Entwürfe werden dort nur im Text aktualisiert;
     Datum, Bilder und Status im Redaktionsplan bleiben unberührt. */
  const RP='/api/redaktionsplan.php',RPKEY='rp-edit-pw';
  function rpRemember(pw){try{sessionStorage.setItem(RPKEY,pw)}catch(e){}}
  const rpPw=()=>{try{return sessionStorage.getItem(RPKEY)||''}catch(e){return ''}};
  function rpAsk(msg){return new Promise(res=>{
    const w=document.createElement('div');
    w.innerHTML='<div style="position:fixed;inset:0;background:rgba(20,26,70,.6);display:grid;place-items:center;z-index:99;font-family:Inter,system-ui,sans-serif">'+
      '<form style="background:#fff;color:#141A46;padding:28px;border-radius:12px;width:min(380px,90vw);display:grid;gap:12px">'+
      '<b style="font:500 24px/1.1 \'Cormorant Garamond\',Georgia,serif">Redaktionsplan</b><p style="margin:0;font-size:13px;color:#5a5f78">'+msg+'</p>'+
      '<input type="password" required autocomplete="current-password" placeholder="Team-Passwort" style="min-height:44px;border:2px solid #D2D4DA;border-radius:8px;padding:8px 12px;font-size:16px">'+
      '<p class="e" style="margin:0;color:#E85A49;font-size:13px;min-height:1em"></p>'+
      '<div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" data-x style="min-height:40px;border:1px solid #D2D4DA;border-radius:8px;background:#fff;padding:0 14px;cursor:pointer">Abbrechen</button>'+
      '<button style="min-height:40px;border:0;border-radius:8px;background:#DDB851;color:#141A46;font-weight:600;padding:0 16px;cursor:pointer">Freischalten</button></div></form></div>';
    document.body.append(w);const f=w.querySelector('form'),i=f.querySelector('input');setTimeout(()=>i.focus(),50);
    f.querySelector('[data-x]').onclick=()=>{w.remove();res(null)};
    f.onsubmit=async e=>{e.preventDefault();const r=await fetch(RP,{method:'POST',headers:{'Content-Type':'application/json','X-Edit-Password':i.value},body:JSON.stringify({action:'unlock'})});
      if(r.ok){rpRemember(i.value);w.remove();res(i.value)}else{f.querySelector('.e').textContent=r.status===429?'Zu viele Versuche. Bitte später erneut.':'Passwort falsch.';i.select()}}})}
  async function rpPost(body,pw){const r=await fetch(RP,{method:'POST',headers:{'Content-Type':'application/json','X-Edit-Password':pw},body:JSON.stringify(body)});
    const j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(j.error||('Redaktionsplan: Fehler '+r.status));e.status=r.status;throw e}return j}
  async function rpUpload(url,name,pw){
    const b=await (await fetch(url,{credentials:'same-origin'})).blob();let w=0,h=0;
    try{const bm=await createImageBitmap(b);w=bm.width;h=bm.height;bm.close&&bm.close()}catch(e){}
    const fd=new FormData();fd.append('action','upload');fd.append('file',b,name);
    const r=await fetch(RP,{method:'POST',headers:{'X-Edit-Password':pw},body:fd});const j=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(j.error||'Bild-Upload in den Redaktionsplan fehlgeschlagen');return {id:j.id,w,h,name}}
  /* Arbeitstage wie im Redaktionsplan: Mo–Fr, ohne Hamburger Feiertage, 24.12. und 31.12. */
  const kd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const pk=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
  function holidays(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451);
    const em=Math.floor((h+l-7*m+114)/31),ed=((h+l-7*m+114)%31)+1,ea=o=>kd(new Date(y,em-1,ed+o));
    return new Set([y+'-01-01',ea(-2),ea(1),y+'-05-01',ea(39),ea(50),y+'-10-03',y+'-10-31',y+'-12-24',y+'-12-25',y+'-12-26',y+'-12-31'])}
  const workday=k=>{const d=pk(k);return d.getDay()>0&&d.getDay()<6&&!holidays(d.getFullYear()).has(k)};
  function firstFree(start,taken){const d=pk(start);for(let n=0;n<800;n++){const k=kd(d);if(workday(k)&&!taken.has(k))return k;d.setDate(d.getDate()+1)}return start}
  const TYPE={Post:'feed',Carousel:'carousel',Reel:'video'};
  const BODY={Carousel:'Slides',Reel:'Skript',Story:'Story-Ablauf',LinkedIn:'Text-Aufbau',Post:'Bildtext'};
  async function rpSend(r){
    let pw=rpPw();
    if(pw){const ok=await fetch(RP,{method:'POST',headers:{'Content-Type':'application/json','X-Edit-Password':pw},body:JSON.stringify({action:'unlock'})}).then(x=>x.ok).catch(()=>false);if(!ok)pw=''}
    if(!pw){pw=await rpAsk('Zum Senden einmal das Team-Passwort eingeben.');if(!pw)return null}
    const all=await (await fetch(RP,{cache:'no-store'})).json();const docs=all.docs||{};
    const fmt=r.format||'Post',col=fmt==='Story'?'stories':fmt==='LinkedIn'?'linkedin':'posts';
    const caption=[r.caption||'',r.hashtags&&!(r.caption||'').includes(r.hashtags)?r.hashtags:''].filter(Boolean).join('\n\n');
    const notes=['Aus dem Content Hub: '+(r.title||'Ohne Titel'),r.hook?'Hook: '+r.hook:'',r.cta?'CTA: '+r.cta:'',r.keyword?'Keyword: '+r.keyword:'',
      r.body?(BODY[fmt]||'Inhalt')+':\n'+r.body:'',r.canva?'Canva: '+r.canva:'',r.check?'Bitte prüfen: '+r.check:''].filter(Boolean).join('\n\n');
    const ref=r.rpRef&&docs[r.rpRef.col]&&docs[r.rpRef.col][r.rpRef.id];
    if(ref){const d={...ref};delete d._v;d.title=r.title||d.title||'';d.notes=notes;if(col==='linkedin')d.text=caption;else if(col==='posts')d.caption=caption;d.updatedAt=Date.now();
      await rpPost({action:'set',col:r.rpRef.col,id:r.rpRef.id,data:d},pw);return {col:r.rpRef.col,id:r.rpRef.id,date:d.date,updated:true}}
    const tomorrow=(()=>{const d=new Date();d.setDate(d.getDate()+1);return kd(d)})();
    const wanted=r.date&&r.date>=tomorrow?r.date:tomorrow;
    const taken=new Set(col==='posts'?Object.values(docs.posts||{}).map(p=>p.date):[]);
    const date=firstFree(wanted,taken);
    let img=null;if(r.image&&!String(r.image).startsWith('data:'))try{img=await rpUpload(r.image,(r.title||'content-hub').slice(0,60)+'.'+(String(r.image).split('.').pop()||'jpg'),pw)}catch(e){}
    const id=(col==='posts'?'p':col==='stories'?'s':'l')+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
    const base={date,status:'planung',notes,hubId:r.id,created:Date.now()};
    const d=col==='posts'?{...base,type:TYPE[fmt]||'feed',title:r.title||'',caption,media:img&&fmt!=='Reel'?[img]:[],thumb:img&&fmt==='Reel'?img:null,video:null}
      :col==='stories'?{...base,image:img}
      :{...base,format:fmt==='LinkedIn'&&/karussell|carousel/i.test(r.body||'')?'karussell':'einzel',title:r.title||'',text:caption,media:img?[img]:[]};
    await rpPost({action:'set',col,id,data:d},pw);
    return {col,id,date,moved:!!r.date&&date!==r.date}}

  async function load(){const j=await call('data');cache=j.data;for(const n of Object.keys(subs))emit(n)}
  function emit(n){const m=cache&&cache[n]||{};const docs=Object.keys(m).map(id=>({id,data:()=>m[id]}));(subs[n]||[]).forEach(cb=>{try{cb({metadata:{fromCache:false},docs})}catch(e){}})}
  let poll=null;
  const db={collection(n){return{
    onSnapshot(cb,err){(subs[n]=subs[n]||[]).push(cb);if(cache)setTimeout(()=>emit(n),0);
      if(!poll){poll=setInterval(()=>{if(!document.hidden)load().catch(()=>{})},30000)}
      return()=>{subs[n]=(subs[n]||[]).filter(x=>x!==cb)}},
    doc(id){return{
      async set(obj){await call('set',{coll:n,id,data:obj});(cache[n]=cache[n]||{})[id]=obj;emit(n)},
      async delete(){await call('delete',{coll:n,id});if(cache[n])delete cache[n][id];emit(n)}}}}}};

  const sample={async json(input,opts={}){
    const messages=typeof input==='string'?[{role:'user',content:input}]:input;
    try{const j=await call('ai',{messages},{signal:opts.signal});return j.result}
    catch(e){if(e.name==='AbortError'){const x=new Error('cancelled');x.code='cancelled';throw x}throw e}}};

  const assets={async upload(file){const fd=new FormData();fd.append('file',file);const j=await call('upload',fd);return{url:j.url}}};

  const downloads={async save({filename,data}){const b=data instanceof Blob?data:new Blob([data]);const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);return{status:'saved'}}};

  window.GIG_HOST={get ig(){return info.ig},rpSend,
    async igRefresh(){const j=await call('ig_refresh',{});await load();return j},
    async importData(d){const j=await call('import',{data:d});await load();return j}};

  window.claude={use:async name=>{
    try{await ensure()}catch(e){return null}
    if(name==='db'){if(!cache)await load();return db}
    if(name==='sample')return info.ai?sample:null;
    if(name==='assets')return assets;
    if(name==='downloads')return downloads;
    return null}};
})();
