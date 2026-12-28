async function pbk(pw,saltHex){const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);
 const salt=Uint8Array.from(saltHex.match(/../g).map(x=>parseInt(x,16)));
 const b=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:150000},km,256);
 return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
function askAdminSetup(){
 $('#dlg').innerHTML=`<h2 style="margin-top:0">🔒 اختر كلمة مرور للإعدادات</h2><p class="note">أول مرة: اختر كلمة مرور تحمي صفحة الإعدادات (8 أحرف على الأقل) ولا تنسَها.</p><div class="form" style="border:0;padding:0"><div><label>كلمة المرور</label><input id="sp1" type="password" autocomplete="new-password"></div><div><label>أعد كتابتها</label><input id="sp2" type="password" autocomplete="new-password"></div></div><p class="note" id="aerr" style="color:var(--bad)"></p><div class="row"><button class="b" data-admset>حفظ ودخول</button><button class="b sec" data-close>إلغاء</button></div>`;
 $('#dlg').showModal();$('#sp1').focus()}
async function admSet(){const a=$('#sp1').value,b=$('#sp2').value,e=m=>{$('#aerr').textContent=m};
 if(a.length<8)return e('8 أحرف على الأقل');if(a!==b)return e('الكلمتان غير متطابقتين');
 if(!(window.crypto&&crypto.subtle))return e('المتصفح لا يدعم التشفير، افتح الموقع عبر https');
 const salt=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');
 S.admSalt=salt;S.admHash=await pbk(a,salt);save();admUntil=Date.now()+600000;$('#dlg').close();tab='set';render()}
function askAdmin(){
 if(CL&&!cloudReady){toast('جارٍ تحميل بياناتك، حاول بعد لحظة');return}
 if(!S.admHash){askAdminSetup();return}
 $('#dlg').innerHTML=`<h2 style="margin-top:0">🔒 الإعدادات محمية</h2><div><label>كلمة مرور المدير</label><input id="ap" type="password" autocomplete="current-password"></div><p class="note" id="aerr" style="color:var(--bad)"></p><div class="row"><button class="b" data-admgo>دخول</button><button class="b sec" data-close>إلغاء</button></div>`;
 $('#dlg').showModal();const i=$('#ap');i.focus();i.addEventListener('keydown',e=>{if(e.key==='Enter')admGo()})}
async function admGo(){
 const err=m=>{$('#aerr').textContent=m};
 if(Date.now()<admBlock)return err('محاولات كثيرة، انتظر '+Math.ceil((admBlock-Date.now())/1000)+' ثانية');
 if(!(window.crypto&&crypto.subtle))return err('المتصفح لا يدعم التحقق، افتح الموقع عبر https');
 const h=await pbk($('#ap').value,S.admSalt);
 if(h===S.admHash){admFails=0;admUntil=Date.now()+600000;$('#dlg').close();tab='set';render()}
 else{admFails++;if(admFails>=5){admBlock=Date.now()+30000;admFails=0;err('محاولات كثيرة، انتظر 30 ثانية')}else err('كلمة المرور غير صحيحة')}}
async function admSave(){const v=$('#npw').value,m=$('#amsg');
 if(v.length<8){m.textContent='8 أحرف على الأقل';return}
 const salt=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');
 S.admSalt=salt;S.admHash=await pbk(v,salt);save();$('#npw').value='';m.textContent='تم تغيير كلمة المرور ✅'}
