/* إشعارات Push: تشتغل والتطبيق مسكّر. تُحمَّل بسطر واحد في index.html */
const VAPID_PUBLIC='BEF2JbJ-Eqdjxv8n1EfTUvSv_OfmkPfKYYPBHlUS_HNxW3yB6BFcv3Idfl6HxFTwNU6_tbTAnuuwvm6w_S-cd8A';
(function(){
 const b64=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');const r=atob(s+'='.repeat((4-s.length%4)%4));return Uint8Array.from(r,c=>c.charCodeAt(0))};
 const isiOS=/iphone|ipad|ipod/i.test(navigator.userAgent),standalone=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
 const supported='serviceWorker' in navigator&&'PushManager' in window;
 async function status(){
  if(!supported)return isiOS&&!standalone?'ثبّت الموقع على الشاشة الرئيسية أولاً (مشاركة ثم إضافة إلى الشاشة الرئيسية) وافتحه من الأيقونة':'هذا المتصفح لا يدعم Push';
  try{const r=await navigator.serviceWorker.getRegistration();const s=r&&await r.pushManager.getSubscription();return s?'مفعّلة على هذا الجهاز':'غير مفعّلة'}catch(e){return 'غير مفعّلة'}}
 async function enable(msg){
  try{
   if(isiOS&&!standalone)return msg('افتح الموقع من أيقونة الشاشة الرئيسية، مش من سفاري');
   if(typeof CL==='undefined'||!CL||!CL.uid)return msg('سجّل الدخول للموقع أولاً (الحفظ السحابي)');
   const perm=await Notification.requestPermission();if(perm!=='granted')return msg('لم يتم السماح بالإشعارات');
   await navigator.serviceWorker.register('sw.js');const reg=await navigator.serviceWorker.ready;
   let sub=await reg.pushManager.getSubscription();
   const want=b64(VAPID_PUBLIC);
   if(sub&&sub.options&&sub.options.applicationServerKey){const k=new Uint8Array(sub.options.applicationServerKey);if(k.length!==want.length||k.some((v,i)=>v!==want[i])){await sub.unsubscribe();sub=null}}
   if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:want});
   const r=await CL.sb.from('push_subs').upsert({user_id:CL.uid,endpoint:sub.endpoint,sub:sub.toJSON()});
   if(r.error)return msg('تعذّر الحفظ في Supabase: '+r.error.message);
   msg('تم التفعيل. رح توصلك الإشعارات والتطبيق مسكّر');
  }catch(e){msg('خطأ: '+e.message)}}
 async function draw(){
  const app=document.getElementById('app');if(!app||typeof tab==='undefined'||tab!=='set'||document.getElementById('pushcard'))return;
  const d=document.createElement('div');d.id='pushcard';d.className='card';d.style.marginBottom='10px';
  d.innerHTML='<b>إشعارات الجوال (تعمل والتطبيق مسكّر)</b><p style="margin:6px 0">الحالة: <b id="pst">...</b></p><div class="row" style="margin:0"><button class="b" id="pbtn">تفعيل على هذا الجهاز</button></div><p class="note" style="margin-bottom:0">على الآيفون: ثبّت الموقع على الشاشة الرئيسية وافتحه من الأيقونة ثم فعّل.</p>';
  const h=[...app.querySelectorAll('h2')].find(x=>x.textContent.includes('نسخة احتياطية'));app.insertBefore(d,h||null);
  const st=document.getElementById('pst'),msg=t=>st.textContent=t;
  document.getElementById('pbtn').onclick=()=>enable(msg);msg(await status());}
 new MutationObserver(draw).observe(document.body,{childList:true,subtree:true});draw();
})();
