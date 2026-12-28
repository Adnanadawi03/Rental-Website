try{const d=sessionStorage.getItem('renty-demo');if(d){S=JSON.parse(d);DEMO=true;$('#xo').hidden=false;$('#dbar').hidden=false;$('#mail').textContent='demo@renty.jo'}}catch(e){}
addEventListener('pagehide',()=>{try{DEMO?sessionStorage.setItem('renty-demo',JSON.stringify(S)):sessionStorage.removeItem('renty-demo');sessionStorage.setItem('renty-adm',admUntil)}catch(e){}});
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
render();
if(window.ExcelJS)render();
initCloud();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
setTimeout(checkAlerts,2500);setInterval(checkAlerts,60000);
(()=>{let n=0;const t=setInterval(()=>{n++;if(!CL||cloudReady||n>40){clearInterval(t);checkAlerts(0,1)}},1000)})();
try{localStorage.removeItem('rent-navoff')}catch(e){}
$('#flogo').src=LOGO_W;$('#fyear').textContent=new Date().getFullYear();
$('.ft').addEventListener('click',e=>{if(e.target.closest('[data-tab]'))setTimeout(()=>scrollTo(0,0))});
// الوضع الليلي والفاتح
$('#theme').onclick=()=>{const h=document.documentElement,d=h.dataset.theme!=='dark';h.dataset.theme=d?'dark':'light';
 try{localStorage.setItem('renty-theme',h.dataset.theme)}catch(e){}
 $('meta[name="theme-color"]').content=d?'#12182a':'#1b2a4a'};
if(window.supabase&&!DEMO){let has=false;try{has=Object.keys(localStorage).some(k=>/^sb-.*-auth-token/.test(k))}catch(e){}if(!has&&!location.hash.includes('access_token'))showLanding()}
// قائمة الحساب
document.addEventListener('click',e=>{const m=$('#umenu'),b=$('#ubtn');
 if(e.target.closest('#ubtn'))m.hidden=!m.hidden;else if(!e.target.closest('#umenu'))m.hidden=true;
 b.setAttribute('aria-expanded',!m.hidden)},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#umenu').hidden=true});
// قائمة الحساب بصفحة البداية: دخول وتغيير الوضع
$('#ltheme').onclick=()=>$('#theme').click();
document.addEventListener('click',e=>{const m=$('#lmenu'),b=$('#lbtn');
 if(e.target.closest('#lbtn'))m.hidden=!m.hidden;else if(!e.target.closest('#lmenu')||e.target.closest('[data-go-login]'))m.hidden=true;
 b.setAttribute('aria-expanded',!m.hidden)},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#lmenu').hidden=true});
