document.addEventListener('click',e=>{
 const t=e.target.closest('button,tr[data-edit],[data-tab]');if(!t)return;const d=t.dataset;
 if(d.del!==undefined||t.classList.contains('del')){if(!t.classList.contains('arm')){t.classList.add('arm');t.dataset.txt=t.textContent;t.textContent='اضغط للتأكيد';return}}
 if(d.xt){exportTenant(d.xt);return}
 if(d.wr!==undefined){sendReceipt(+d.wr);if($('#dlg').open)$('#dlg').close();return}
 if(d.wm){sendRemind(d.wm);return}
  if(d.ct){contractPdf(d.ct);return}
  if(d.rn){renewAsk(d.rn);return}
  if(d.rnn){renewConfirm(d.rnn);return}
  if(d.rnok){renewDo(d.rnok,+d.n);return}
 if(d.admgo!==undefined){admGo();return}
 if(d.admset!==undefined){admSet();return}
 if(d.admsave!==undefined){admSave();return}
 if(d.admlock!==undefined){admUntil=0;tab='dash';render();return}
 if(d.wp!==undefined){sendReceiptPdf(+d.wp);return}
 if(d.wshare!==undefined){shareRP();return}
 if(d.wdl!==undefined){if(RP)dlBlob(RP.blob,RP.name);return}
 if(d.wsave!==undefined){S.cc=($('#cc').value||'962').replace(/\D/g,'');S.tplR=$('#tr').value;S.tplM=$('#tm').value;save();toast('تم الحفظ');return}
 if(d.wreset!==undefined){delete S.tplR;delete S.tplM;save();render();return}
  if(d.notif!==undefined){Notification.requestPermission().then(()=>{render();checkAlerts(1)});return}
 if(d.ntest!==undefined){notify('تجربة التنبيه','هكذا ستظهر تنبيهات الإيجارات على جهازك');return}
 if(d.trial!==undefined){startDemo();return}
 if(d.login){authGo(d.login);return}
 if(d.logout!==undefined&&DEMO){DEMO=false;location.href='./';return}
 if(d.logout!==undefined){logout();return}
 if(d.tab){if(d.tab==='set'&&DEMO){toast('الإعدادات غير متاحة بالوضع التجريبي');return}if(d.tab==='set'&&!admOk()){askAdmin();return}tab=d.tab;render();return}
 if(d.go){if(d.go==='set'&&DEMO){toast('الإعدادات غير متاحة بالوضع التجريبي');return}if(d.go==='set'&&!admOk()){askAdmin();return}tab=d.go;render();return}
 if(d.edit!==undefined){openEdit(d.edit);return}
 if(d.close!==undefined){$('#dlg').close();return}
 if(d.save!==undefined){saveC(d.save);return}
 if(d.delc){S.contracts=S.contracts.filter(x=>x.code!==d.delc);save();$('#dlg').close();render();return}
 if(d.addpay!==undefined){const c=Object.fromEntries(new FormData($('#pf')).entries());
  c.date=pd(c.date);if(!c.code||!c.date||!(+c.amount>0)){$('#perr').textContent='اختر الشقة واكتب التاريخ (dd/mm/yyyy) والمبلغ';return}
  {const py=+c.date.slice(0,4);if(py)S.year=py;const ow=(S.contracts.find(x=>x.code===c.code)||{}).owner;if(ow)S.owner=ow}
  S.payments.push(c);save();render();askReceipt(S.payments.length-1);return}
 if(d.delp!==undefined){S.payments.splice(+d.delp,1);save();render();return}
 if(d.addl){const v=$('#add-'+d.addl).value.trim();if(v&&!S.lists[d.addl].includes(v)){S.lists[d.addl].push(d.addl==='cycles'?+v:v);save();render()}return}
 if(d.rml){const[k,i]=d.rml.split(':');S.lists[k].splice(+i,1);save();render();return}
 if(d.alerts!==undefined){S.alertPay=+$('#ap').value||7;S.alertContract=+$('#ac').value||60;S.lateEvery=+$('#al').value;save();render();return}
 if(d.restore!==undefined){try{S=Object.assign({},JSON.parse(JSON.stringify(DEF)),checkBackup(JSON.parse($('#bk').value)));save();render()}catch(x){$('#bmsg').textContent='النص غير صالح'}return}
 if(d.reset!==undefined){S=JSON.parse(JSON.stringify(DEF));save();render()}
});
function pd(t){const m=String(t).trim().match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/);if(!m)return '';const d=+m[1],mo=+m[2],y=+m[3],dt=new Date(y,mo-1,d);if(dt.getFullYear()!==y||dt.getMonth()!==mo-1||dt.getDate()!==d)return '';return y+'-'+p(mo)+'-'+p(d)}
document.addEventListener('input',e=>{const t=e.target;if(!t.matches||!t.matches('[data-date]'))return;const d=t.value.replace(/\D/g,'').slice(0,8);let o=d.slice(0,2);if(d.length>2)o+='/'+d.slice(2,4);if(d.length>4)o+='/'+d.slice(4);t.value=o});
document.addEventListener('change',e=>{const d=e.target.dataset;
 if(d.year!==undefined){S.year=+e.target.value;save();render()}
 if(d.owner!==undefined){S.owner=e.target.value;save();render()}
 if(d.oy!==undefined){S.oy=e.target.value;save();render()}
 if(d.pf!==undefined){pf=e.target.value;render()}});
// الخروج: احفظ المعلّق، أوقف إشعارات هذا الجهاز، ثم امسح البيانات المحلية
async function logout(){
 await cloudFlush();
 try{const r=await navigator.serviceWorker?.getRegistration(),sub=await r?.pushManager?.getSubscription();
  if(sub){await CL.sb.from('push_subs').delete().eq('user_id',CL.uid).eq('endpoint',sub.endpoint);await sub.unsubscribe()}}catch(e){}
 wipeLocal();await CL.sb.auth.signOut()}
