// الصفحة التعريفية: بتظهر لمن لم يسجّل الدخول
function showLanding(o=true){const l=$('#land');l.hidden=!o;document.body.classList.toggle('landing',o);
 if(o){l.querySelectorAll('.ld-logo').forEach(i=>i.src=LOGO_W);l.querySelector('.ld-big.day').src=LOGO_D;l.querySelector('.ld-big.night').src=LOGO_W;l.querySelector('.ld-year').textContent=new Date().getFullYear()}}
document.addEventListener('click',e=>{const t=e.target.closest('[data-ft]');if(!t)return;
 document.querySelectorAll('[data-ft]').forEach(b=>b.setAttribute('aria-selected',b===t));
 document.querySelectorAll('.ld-pn figure').forEach((f,i)=>f.hidden=i!==+t.dataset.ft)});
document.addEventListener('click',e=>{const g=e.target.closest('[data-go-login]');if(g)openLogin(g.dataset.goLogin)});
const eyeBtn=()=>`<button type="button" class="eye" aria-label="إظهار كلمة المرور"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg></button>`;
const fld=(id,lab,type,ac)=>`<div class="fld"><label for="${id}">${lab}</label><input id="${id}" type="${type}" dir="ltr" autocomplete="${ac}">${type==='password'?eyeBtn():''}</div>`;
const lgLogo=()=>`<img src="${document.documentElement.dataset.theme==='dark'?LOGO_W:LOGO_D}" alt="Renty رنتي" style="height:64px;width:auto;max-width:90%;margin:auto;display:block">`;
function lgOpen(title,sub,fields,onEnter){const l=$('#lg');
 l.innerHTML=`<div class="lg-top">${lgLogo()}<div class="s">${title}</div><div class="t">${sub}</div></div><div class="lg-body">${fields}</div>`;
 l.classList.remove('signup');l.onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();onEnter()}};
 if(!l.open)l.showModal();return l}
function openLogin(){const l=lgOpen('تسجيل الدخول','أهلاً بعودتك',fld('em','البريد الإلكتروني','email','username')+fld('pw','كلمة المرور','password','current-password')+`<p class="lg-err" id="lerr"></p><button type="button" class="lg-btn" data-login="in">دخول</button><button type="button" class="lg-demo" data-trial>تجربة الموقع بدون حساب</button><button type="button" class="lg-back" data-lgback>رجوع للصفحة التعريفية</button><p class="lg-sw">ما عندك حساب؟ <button type="button" class="lnk" data-contact>تواصل معنا</button></p><p class="lg-ft">Renty Jordan · رِنتي</p>`,()=>authGo());
 l.insertAdjacentHTML('beforeend','<button type="button" class="lg-x" data-lgback aria-label="إغلاق">✕</button>');
 l.onclick=e=>{if(e.target.closest('[data-contact]')){l.close();showLanding();$('#contact').scrollIntoView({behavior:'smooth',block:'center'})}else if(e.target.closest('[data-lgback]'))l.close()}}
async function authGo(){const e=$('#em').value.trim(),p=$('#pw').value;
 const r=await CL.sb.auth.signInWithPassword({email:e,password:p});
 if(r.error){const g=r.error.message||'';$('#lerr').textContent=/Invalid login/i.test(g)?'البريد أو كلمة المرور غير صحيحة':/Email not confirmed/i.test(g)?'الحساب غير مؤكد، تواصل مع مدير الموقع':'تعذّر الدخول: '+g}}
// أول دخول: لا تُحمَّل أي بيانات قبل تغيير كلمة المرور المؤقتة
function openChangePassword(){
 const save=async()=>{const p=$('#np').value,err=t=>$('#lerr').textContent=t;
  if(p.length<8)return err('8 أحرف على الأقل');
  if(p!==$('#np2').value)return err('كلمتا المرور غير متطابقتين');
  err('جارٍ الحفظ...');
  const r=await CL.sb.auth.updateUser({password:p,data:{pw_changed:true}});
  if(r.error)return err(/different/i.test(r.error.message)?'اختر كلمة مرور غير المؤقتة':'تعذّر التغيير: '+r.error.message)};
 const l=lgOpen('أول دخول','غيّر كلمة المرور المؤقتة',fld('np','كلمة المرور الجديدة (8 أحرف على الأقل)','password','new-password')+fld('np2','تأكيد كلمة المرور','password','new-password')+`<p class="lg-err" id="lerr"></p><button type="button" class="lg-btn" id="npsave">حفظ ومتابعة</button><button type="button" class="lg-back" id="npout">تسجيل الخروج</button>`,save);
 l.onclick=e=>{if(e.target.closest('#npsave'))save();else if(e.target.closest('#npout')){l.close();CL.sb.auth.signOut()}}}
document.addEventListener('click',e=>{const b=e.target.closest('.eye');if(!b)return;const i=b.parentNode.querySelector('input');i.type=i.type==='password'?'text':'password'},true);
