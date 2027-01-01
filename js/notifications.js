/* ===== إشعارات المتصفح (تعمل والموقع مفتوح) ===== */
async function notify(t,b){
 try{const r=await navigator.serviceWorker?.getRegistration();if(r){await r.showNotification(t,{body:b,tag:'rent',dir:'rtl',lang:'ar'});return}}catch(e){}
 try{new Notification(t,{body:b,tag:'rent',dir:'rtl',lang:'ar'})}catch(e){}}
function checkAlerts(force,open){
 if(!('Notification' in window)||Notification.permission!=='granted')return;
 if(CL&&!cloudReady)return;
 const le=+(S.lateEvery??1);const al=all().filter(x=>x.st==='مستحقة قريباً'||(x.st==='متأخرة'&&le>0&&(force||(Math.abs(x.left)-1)%le===0)));
 if(!al.length)return;
 let sent={};try{sent=JSON.parse(localStorage.getItem('rent-notif2')||'{}')}catch(e){}
 const kf=x=>x.code+'|'+x.next+'|'+x.st+'|'+today();Object.keys(sent).forEach(k=>{if(!k.endsWith('|'+today()))delete sent[k]});const fresh=(force||open)?al:al.filter(x=>!sent[kf(x)]);
 if(!fresh.length)return;
 al.forEach(x=>sent[kf(x)]=1);try{localStorage.setItem('rent-notif2',JSON.stringify(sent))}catch(e){}
 const late=fresh.filter(x=>x.st==='متأخرة'),when=x=>x.left===0?'اليوم':x.left===1?'غداً':'بعد '+x.left+' أيام';
 const lines=fresh.sort((a,b)=>a.left-b.left).slice(0,5).map(x=>x.tenant+' ('+x.code+') '+(x.st==='متأخرة'?'متأخرة '+Math.abs(x.left)+' يوم':when(x))+' - '+nf(x.owed>0?x.owed:x.val-x.part)+' '+cn(x));
 notify('Renty: '+late.length+' متأخرة، '+(fresh.length-late.length)+' مستحقة قريباً',lines.join('\n')+(fresh.length>5?'\nوغيرها...':''))}
