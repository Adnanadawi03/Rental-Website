/* إشعارات Renty: جرس واحد يفعّل إشعارات المتصفح والجوال. يُحمَّل بسطر واحد في index.html */
const VAPID_PUBLIC='BNWTrdFL-KAzwKjzujXWuMW5k2pS5iYoBlYQ7WogvDi5_VEjgKAxpfEZgWnK4emBIk9rfkdctQnR_ZEzT6SpUOk';
(function(){
 const b64=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');const r=atob(s+'='.repeat((4-s.length%4)%4));return Uint8Array.from(r,c=>c.charCodeAt(0))};
 const isiOS=/iphone|ipad|ipod/i.test(navigator.userAgent),standalone=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
 const pushOK='serviceWorker' in navigator&&'PushManager' in window;
 const say=t=>typeof toast==='function'?toast(t):alert(t);
 async function getSub(){try{const r=await navigator.serviceWorker.getRegistration();return r&&await r.pushManager.getSubscription()}catch(e){return null}}
 async function status(){
  if(isiOS&&!standalone)return 'ثبّت الموقع على الشاشة الرئيسية أولاً (مشاركة ثم إضافة إلى الشاشة الرئيسية) وافتحه من الأيقونة';
  if(!pushOK)return 'هذا المتصفح لا يدعم إشعارات الجوال';
  return await getSub()?'مفعّلة على هذا الجهاز':'غير مفعّلة'}
 async function paint(){
  const bell=document.getElementById('bell');if(!bell)return;
  let on=false;
  if('Notification' in window&&Notification.permission==='granted'){on=pushOK?(!!(await getSub())||!!window.__pushFail):true}
  bell.classList.toggle('on',on);bell.title=on?'الإشعارات مفعّلة':'تفعيل الإشعارات';setTimeout(maybeAsk,1200)}
 function iosHelp(){
  let d=document.getElementById('ioshelp');
  if(!d){d=document.createElement('dialog');d.id='ioshelp';
   d.style.cssText='border:0;border-radius:24px;padding:24px 22px;width:min(420px,92vw);box-sizing:border-box;background:var(--surf);color:var(--ink);direction:rtl;text-align:right';
   d.innerHTML='<h3 style="margin:0 0 10px;font-size:20px">🔔 الإشعارات على الآيفون</h3><p style="margin:0 0 14px;color:var(--mut);line-height:1.8">آبل بتسمح بالإشعارات بس إذا الموقع مضاف للشاشة الرئيسية:</p><ol style="margin:0 0 18px;padding-inline-start:22px;line-height:2.1;font-size:16px"><li>اضغط زر المشاركة ⬆️ تحت في سفاري</li><li>اختر <b>"إضافة إلى الشاشة الرئيسية"</b></li><li>افتح الموقع من الأيقونة الجديدة واضغط 🔔</li></ol><button type="button" id="iosok" style="display:block;width:100%;height:48px;border:0;border-radius:24px;background:var(--grey);color:var(--ink);font:700 17px inherit;font-family:inherit;cursor:pointer">تمام</button>';
   document.body.appendChild(d);d.querySelector('#iosok').onclick=()=>d.close();
   d.addEventListener('click',e=>{if(e.target===d)d.close()})}
  if(!d.open)d.showModal()}
 async function activate(msg){
  msg=msg||say;
  try{
   if(isiOS&&!standalone){iosHelp();return}
   if(!('Notification' in window))return msg('هذا المتصفح لا يدعم الإشعارات');
   if(Notification.permission==='denied')return msg('الإشعارات محظورة لهذا الموقع. فعّلها من إعدادات المتصفح ثم أعد المحاولة');
   const perm=Notification.permission==='granted'?'granted':await Notification.requestPermission();
   if(perm!=='granted')return msg('لم يتم السماح بالإشعارات');
   if(typeof render==='function')render();if(typeof checkAlerts==='function')checkAlerts(1);
   if(!pushOK)return msg('تم تفعيل إشعارات المتصفح (تظهر والموقع مفتوح)');
   if(typeof CL==='undefined'||!CL||!CL.uid)return msg('تم تفعيل إشعارات المتصفح. سجّل دخولك لتفعيل إشعارات الجوال');
   await navigator.serviceWorker.register('sw.js');const reg=await navigator.serviceWorker.ready;
   let sub=await reg.pushManager.getSubscription();
   const want=b64(VAPID_PUBLIC);
   if(sub&&sub.options&&sub.options.applicationServerKey){const k=new Uint8Array(sub.options.applicationServerKey);if(k.length!==want.length||k.some((v,i)=>v!==want[i])){await sub.unsubscribe();sub=null}}
   if(!sub){
    try{sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:want})}
    catch(e1){
     try{const o=await navigator.serviceWorker.getRegistration();if(o)await o.unregister();await navigator.serviceWorker.register('sw.js');const r2=await navigator.serviceWorker.ready;sub=await r2.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:want})}
     catch(e2){window.__pushFail=true;return msg('إشعارات المتصفح مفعّلة. لكن هذا المتصفح ما قدر يتصل بخدمة Push (غالباً Brave أو حظر لخدمات جوجل). في Brave: الإعدادات ثم Privacy and security ثم فعّل Use Google Services for Push Messaging، أو جرّب Chrome أو Edge.')}
    }
   }
   window.__pushFail=false;
   const r=await CL.sb.from('push_subs').upsert({user_id:CL.uid,endpoint:sub.endpoint,sub:sub.toJSON()});
   if(r.error)return msg('تعذّر الحفظ في Supabase: '+r.error.message);
   msg('تم تفعيل الإشعارات على المتصفح والجوال ✓');
  }catch(e){msg('خطأ: '+e.message)}finally{paint()}}
 let asked=false;
 function maybeAsk(){
  if(asked||!('Notification' in window))return;
  const bell=document.getElementById('bell');if(!bell||bell.classList.contains('on'))return;
  if(typeof CL==='undefined'||!CL||!CL.uid)return;
  if(Notification.permission==='denied'||document.querySelector('dialog[open]'))return;
  let t=0;try{t=+localStorage.getItem('rent-bellask')||0}catch(e){}
  if(Date.now()-t<3*864e5)return;
  asked=true;try{localStorage.setItem('rent-bellask',String(Date.now()))}catch(e){}
  const d=document.createElement('dialog');d.id='bellask';
  d.style.cssText='border:0;border-radius:24px;padding:26px 22px 20px;width:min(400px,92vw);box-sizing:border-box;background:var(--surf);color:var(--ink);direction:rtl;text-align:center';
  d.innerHTML='<div style="font-size:42px;line-height:1">🔔</div><h3 style="margin:10px 0 6px;font-size:21px">فعّل التنبيهات</h3><p style="margin:0 0 18px;color:var(--mut);line-height:1.8">تصلك تذكيرات الدفعات المتأخرة والقريبة على المتصفح والجوال، حتى لو الموقع مسكّر.</p><button type="button" id="bayes" style="display:block;width:100%;height:48px;border:0;border-radius:24px;background:#F2B632;color:#1b2a4a;font:700 17px inherit;font-family:inherit;cursor:pointer">تفعيل</button><button type="button" id="banot" style="display:block;width:100%;height:42px;margin-top:8px;border:0;background:none;color:var(--mut);font:inherit;font-size:15px;cursor:pointer">لاحقاً</button>';
  document.body.appendChild(d);
  d.querySelector('#banot').onclick=()=>d.close();
  d.querySelector('#bayes').onclick=()=>{d.close();activate()};
  d.addEventListener('close',()=>d.remove());
  d.showModal()}
 async function draw(){
  const app=document.getElementById('app');if(!app||typeof tab==='undefined'||tab!=='set'||document.getElementById('pushcard'))return;
  const d=document.createElement('div');d.id='pushcard';d.className='card';d.style.marginBottom='10px';
  d.innerHTML='<b>إشعارات الجوال (تعمل والتطبيق مسكّر)</b><p style="margin:6px 0">الحالة: <b id="pst">...</b></p><div class="row" style="margin:0"><button class="b" id="pbtn">تفعيل على هذا الجهاز</button></div><p class="note" style="margin-bottom:0">تقدر كمان تضغط على جرس 🔔 فوق، وهو يفعّل إشعارات المتصفح والجوال معاً.</p>';
  const h=[...app.querySelectorAll('h2')].find(x=>x.textContent.includes('نسخة احتياطية'));app.insertBefore(d,h||null);
  const st=document.getElementById('pst'),msg=t=>st.textContent=t;
  document.getElementById('pbtn').onclick=()=>activate(msg);msg(await status());}
 const bell=document.getElementById('bell');if(bell)bell.onclick=()=>activate();
 new MutationObserver(draw).observe(document.body,{childList:true,subtree:true});draw();
 paint();setTimeout(paint,2500);setInterval(paint,8000);
 window.rentyBell={activate,paint};
})();
