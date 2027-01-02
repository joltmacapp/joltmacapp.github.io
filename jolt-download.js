(()=>{
 const server='https://jolt-downloads.aarushn3011.workers.dev';
 const latest='https://github.com/joltmacapp/jolt-releases/releases/latest/download/Jolt.dmg';
 const dialog=document.createElement('dialog');
 dialog.id='jolt-download';
 dialog.setAttribute('aria-labelledby','jd-title');
 dialog.innerHTML=`<form>
 <button type="button" aria-label="Close" class="jd-x">×</button>
 <img src="media/icon.png" width="70" height="70" alt="">
 <h2 id="jd-title">Get Jolt for Mac</h2>
 <p>7 days free · No account needed</p>
 <label for="jd-name">What should we call you?</label>
 <input id="jd-name" type="text" placeholder="First name or nickname" autocomplete="given-name" maxlength="60" required autofocus aria-describedby="jd-info jd-error">
 <p id="jd-info">To count requests, we keep this name, time, country, referral source and release for 90 days. <a href="privacy.html#download-privacy" target="_blank" rel="noopener">Privacy</a></p>
 <p id="jd-error" role="alert"></p>
 <button type="submit" class="jd-go">Download Jolt</button>
 <p id="jd-status" role="status"></p>
 <a id="jd-retry" hidden>Download directly from GitHub ↗</a>
 </form>`;
 document.body.append(dialog);
 const $=q=>dialog.querySelector(q), form=$('form'), name=$('input'), go=$('.jd-go'), error=$('#jd-error'), status=$('#jd-status'), retry=$('#jd-retry');
 retry.href=latest;
 let pending=false, id, controller;
 function source(){
   const utm=new URLSearchParams(location.search).get('utm_source');
   let ref='';
   if(document.referrer){try{const u=new URL(document.referrer);if(u.origin!==location.origin)ref=u.hostname}catch{}}
   const s=(utm||ref).toLowerCase().trim();
   if(!s)return 'Direct / unknown';
   const aliases={ig:'Instagram',yt:'YouTube',fb:'Facebook',twitter:'X','t.co':'X','youtu.be':'YouTube'};
   if(Object.hasOwn(aliases,s))return aliases[s];
   for(const k of ['Instagram','Facebook','Google','YouTube','TikTok','Reddit','GitHub','X']){
     const word=k.toLowerCase();
     if(s===word||s===word+'.com'||s.endsWith('.'+word+'.com'))return k;
   }
   return 'Other';
 }
 document.querySelectorAll('a[data-dl],a[href*="/download/Jolt.dmg"]').forEach(a=>{
   a.href=latest;
   a.setAttribute('aria-haspopup','dialog');
   a.addEventListener('click',ev=>{
     ev.preventDefault();
     if(dialog.open)return;
     form.reset();id=crypto.randomUUID();pending=false;name.disabled=go.disabled=false;
     go.textContent='Download Jolt';status.textContent=error.textContent='';retry.hidden=true;
     dialog.showModal();name.focus();
   });
 });
 $('.jd-x').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{controller?.abort();id=null;name.value=''});
 dialog.addEventListener('click',ev=>{if(ev.target===dialog)dialog.close()});
 name.oninput=()=>{error.textContent=''};
 form.addEventListener('submit',async ev=>{
   ev.preventDefault();if(pending)return;
   const value=name.value.normalize('NFC').trim();
   if(!/^[\p{L}\p{M} .’'\u002D]{1,60}$/u.test(value)||!/[\p{L}]/u.test(value)){
     error.textContent='Enter a name or nickname using letters.';name.focus();return;
   }
   const current=id;
   pending=true;go.disabled=name.disabled=true;error.textContent='';go.textContent='Getting Jolt…';
   controller=new AbortController();const signal=controller.signal;
   const timer=setTimeout(()=>controller.abort(),7000);
   try{
     if(!server.startsWith('https://'))throw Error();
     const res=await fetch(server+'/request',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({id,name:value,source:source()}),signal});
     if(!res.ok||(await res.json()).download!==latest)throw Error();
     if(!dialog.open||id!==current)return;
     go.textContent='Download requested';status.textContent='If nothing happens, use the link below.';
     retry.hidden=false;location.assign(latest);
   }catch{
     if(!dialog.open||id!==current)return;
     pending=false;go.disabled=name.disabled=false;go.textContent='Try again';
     error.textContent='We couldn’t confirm your request. Try again or download directly.';retry.hidden=false;
   }finally{clearTimeout(timer)}
 });
})();
