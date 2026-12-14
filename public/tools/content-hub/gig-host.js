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
    f.onsubmit=async e=>{e.preventDefault();try{await call('login',{password:i.value});w.remove();res()}catch(err){f.querySelector('.e').textContent='Passwort falsch.';i.select()}}})}
  async function ensure(){if(!loginP)loginP=(async()=>{try{info=await call('me')}catch(e){if(e.code!=='auth')throw e;await loginUi();info=await call('me')}})();return loginP}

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

  window.GIG_HOST={get ig(){return info.ig},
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
