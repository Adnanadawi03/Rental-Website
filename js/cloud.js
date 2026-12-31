/* ===== الحفظ السحابي المجاني (Supabase) ===== */
const SUPABASE_URL="https://lpdihpqtkozwqgtjgqxv.supabase.co",SUPABASE_KEY="sb_publishable_BBNe3wCKQIEGVycQxqQlJw_YOFmr-0A";
let CL=null,cloudReady=false,ct=null;
const sync=t=>{const e=$('#sync');if(!e)return;e.className=/تعذّر/.test(t)?'err':/جارٍ/.test(t)?'busy':'';e.title=t&&!/محفوظ$/.test(t)?t:(t?'محفوظ في السحابة':'');e.textContent=!t?'':/تعذّر/.test(t)?'⚠':/المتصفح فقط/.test(t)?'💾':'☁';if(e.textContent==='☁')e.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/></svg>'};
function initCloud(){
 if(!SUPABASE_URL||!SUPABASE_KEY||!window.supabase){sync('الحفظ في هذا المتصفح فقط');return}
 $('#lg').addEventListener('cancel',e=>e.preventDefault());
 CL={sb:window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY),uid:null};
 CL.sb.auth.onAuthStateChange((ev,ses)=>setTimeout(()=>onUser(ses&&ses.user),0))}
// بيانات المتصفح مربوطة بصاحبها: لا تظهر ولا تُرفع لحساب آخر
function wipeLocal(){try{localStorage.removeItem(KEY);localStorage.removeItem('renty-owner');sessionStorage.removeItem('renty-dirty')}catch(e){}S=JSON.parse(JSON.stringify(DEF));admUntil=0}
function forgetLocal(){try{if(localStorage.getItem('renty-owner')&&!sessionStorage.getItem('renty-dirty'))wipeLocal()}catch(e){}}
function claimLocal(uid){try{const o=localStorage.getItem('renty-owner');if(o&&o!==uid){wipeLocal();render()}localStorage.setItem('renty-owner',uid)}catch(e){}}
async function onUser(u){
 if(DEMO)return;
 if(!u){forgetLocal();cloudReady=false;CL.uid=null;$('#xo').hidden=true;sync('');showLanding();return}
 if(CL.uid===u.id)return;
 if(!u.user_metadata?.pw_changed){showLanding();openChangePassword();return}
 showLanding(false);CL.uid=u.id;$('#mail').textContent=u.email||'';if($('#lg').open)$('#lg').close();
 $('#xo').hidden=false;sync('جارٍ التحميل...');
 claimLocal(u.id);
 let dirty=false;try{dirty=sessionStorage.getItem('renty-dirty')===u.id}catch(e){}
 if(dirty){cloudReady=true;await cloudPush();return}
 const {data,error}=await CL.sb.from('rent_data').select('json').eq('user_id',u.id).maybeSingle();
 if(error){sync('تعذّر الاتصال بالسحابة');return}
 if(data){if(data.json!==JSON.stringify(S)){S=Object.assign({},DEF,JSON.parse(data.json));try{localStorage.setItem(KEY,JSON.stringify(S))}catch(x){}render()}}
 else{const r=await CL.sb.from('rent_data').upsert({user_id:u.id,json:JSON.stringify(S)});if(r.error){sync('تعذّر الحفظ السحابي');return}}
 cloudReady=true;sync('☁ محفوظ')}
let pending=false;
async function cloudPush(){
 clearTimeout(ct);pending=false;const json=JSON.stringify(S);
 const r=await CL.sb.from('rent_data').upsert({user_id:CL.uid,json,updated_at:new Date().toISOString()});
 if(!r.error&&!pending){try{sessionStorage.removeItem('renty-dirty')}catch(e){}}
 sync(r.error?'تعذّر الحفظ السحابي':'☁ محفوظ')}
function cloudSave(){
 if(!CL||!CL.uid||!cloudReady)return;
 pending=true;try{sessionStorage.setItem('renty-dirty',CL.uid)}catch(e){}
 sync('جارٍ الحفظ...');clearTimeout(ct);ct=setTimeout(cloudPush,700)}
async function cloudFlush(){if(pending)try{await cloudPush()}catch(e){}}
