// الصفحة التعريفية: بتظهر لمن لم يسجّل الدخول
function showLanding(o=true){const l=$('#land');l.hidden=!o;document.body.classList.toggle('landing',o);
 if(o){l.querySelectorAll('.ld-logo').forEach(i=>i.src=LOGO_W);l.querySelector('.ld-big.day').src=LOGO_D;l.querySelector('.ld-big.night').src=LOGO_W;l.querySelector('.ld-year').textContent=new Date().getFullYear()}}
document.addEventListener('click',e=>{const t=e.target.closest('[data-ft]');if(!t)return;
 document.querySelectorAll('[data-ft]').forEach(b=>b.setAttribute('aria-selected',b===t));
 document.querySelectorAll('.ld-pn figure').forEach((f,i)=>f.hidden=i!==+t.dataset.ft)});
document.addEventListener('click',e=>{const g=e.target.closest('[data-go-login]');if(g)openLogin(g.dataset.goLogin)});
function openLogin(mode){mode=mode==='up'?'up':'in';const l=$('#lg'),up=mode==='up';
 const mk=(src)=>`<img src="${src}" alt="Renty رنتي" style="height:64px;width:auto;max-width:90%;margin:auto;display:block">`;
 const eye=`<button type="button" class="eye" aria-label="إظهار كلمة المرور"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg></button>`;
 const fld=(id,lab,type,ac)=>`<div class="fld"><label for="${id}">${lab}</label><input id="${id}" type="${type}" dir="ltr" autocomplete="${ac}">${type==='password'?eye:''}</div>`;
 const head=up?`<div class="lg-top up">${mk(LOGO_W)}<div class="s">إنشاء حساب</div><div class="t">أنشئ حسابك في Renty</div></div>`:`<div class="lg-top">${mk(document.documentElement.dataset.theme==='dark'?LOGO_W:LOGO_D)}<div class="s">تسجيل الدخول</div><div class="t">أهلاً بعودتك</div></div>`;
 l.innerHTML=head+`<div class="lg-body">`+fld('em','البريد الإلكتروني','email','username')+fld('pw','كلمة المرور (8 أحرف على الأقل للحساب الجديد)','password',up?'new-password':'current-password')+(up?fld('pw2','تأكيد كلمة المرور','password','new-password'):'')+`<p class="lg-err" id="lerr"></p><button type="button" class="lg-btn" data-login="${mode}">${up?'إنشاء الحساب':'دخول'}</button><button type="button" class="lg-demo" data-trial>تجربة الموقع بدون حساب</button><button type="button" class="lg-back" data-lgback>رجوع للصفحة التعريفية</button><p class="lg-sw">${up?'عندك حساب؟':'ما عندك حساب؟'} <button type="button" class="lnk" data-lmode="${up?'in':'up'}">${up?'تسجيل الدخول':'أنشئ حساباً'}</button></p><p class="lg-ft">Renty Jordan · رِنتي</p></div><button type="button" class="lg-x${up?' up':''}" data-lgback aria-label="إغلاق">✕</button>`;
 l.onclick=e=>{const x=e.target.closest('[data-lmode]');if(x)openLogin(x.dataset.lmode);else if(e.target.closest('[data-lgback]'))l.close()};
 l.onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')authGo(up?'up':'in')};
 l.classList.toggle('signup',up);
 if(!l.open)l.showModal()}
async function authGo(m){const e=$('#em').value.trim(),p=$('#pw').value,A=CL.sb.auth;
 if(m==='up'){const c=$('#pw2');if(c&&c.value!==p){$('#lerr').textContent='كلمتا المرور غير متطابقتين';return}
  if(p.length<8){$('#lerr').textContent='8 أحرف على الأقل';return}}
 const r=m==='up'?await A.signUp({email:e,password:p}):await A.signInWithPassword({email:e,password:p});
 if(r.error){const g=r.error.message||'';$('#lerr').textContent=/Invalid login/i.test(g)?'البريد أو كلمة المرور غير صحيحة':/already registered/i.test(g)?'هذا البريد مسجل مسبقاً':/Email not confirmed/i.test(g)?'أكّد بريدك من الرسالة المرسلة إليك':/signups not allowed|disabled/i.test(g)?'إنشاء الحسابات مغلق':/at least|weak/i.test(g)?'كلمة المرور ضعيفة':'تعذّر الدخول: '+g;return}
 if(m==='up'&&!r.data.session)$('#lerr').textContent='تم إنشاء الحساب. أكّد بريدك من الرسالة ثم اضغط دخول.'}
document.addEventListener('click',e=>{const b=e.target.closest('.eye');if(!b)return;const i=b.parentNode.querySelector('input');i.type=i.type==='password'?'text':'password'},true);
