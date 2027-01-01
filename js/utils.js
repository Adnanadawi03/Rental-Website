const $=s=>document.querySelector(s),p=n=>String(n).padStart(2,'0');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const today=()=>{const d=new Date();return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())};
const fd=i=>i?i.split('-').reverse().join('/'):'';
const nf=n=>Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2});
const U=i=>{const[a,b,c]=i.split('-').map(Number);return Date.UTC(a,b-1,c)};
const days=(a,b)=>Math.round((U(a)-U(b))/864e5);
function addM(i,n){const[y,m,d]=i.split('-').map(Number);const t=new Date(y,m-1+n,1);const l=new Date(t.getFullYear(),t.getMonth()+1,0).getDate();return t.getFullYear()+'-'+p(t.getMonth()+1)+'-'+p(Math.min(d,l))}
function ledgerAt(c,asOf,paid){
 const rent=+c.rent,cy=+c.cycle;if(!rent||!cy||!c.firstDue)return null;
 let dc=0;while(dc<600&&addM(c.firstDue,dc*cy)<=asOf)dc++;
 const due=dc*cy,n=Math.min(Math.max(due,Math.ceil(paid/rent-1e-9)),600),rows=[];
 for(let m=0;m<n;m++){const pm=Math.max(0,Math.min(rent,paid-m*rent));rows.push({m,date:addM(c.firstDue,m),due:m<due,paid:pm,left:rent-pm})}
 return {rent,due,rows,owed:Math.max(0,due*rent-paid),advance:Math.max(0,paid-due*rent)}}
function calc(c){
 const o={...c,val:0,rec:0,cnt:0,part:0,next:'',left:null,st:'فارغة',cst:'غير محدد',yr:0,owed:0,adv:0,mpaid:0};
 const pay=S.payments.filter(x=>x.code===c.code);
 o.yr=pay.filter(x=>x.date.startsWith(S.year)).reduce((s,x)=>s+ +x.amount,0);
 if(!c.tenant)return o;
 o.val=(+c.rent||0)*(+c.cycle||0);
 o.rec=pay.filter(x=>!c.start||x.date>=c.start).reduce((s,x)=>s+ +x.amount,0);
 if(!c.cycle||!c.rent||!c.firstDue){o.st='ناقص بيانات';}
 else{o.cnt=Math.floor(o.rec/o.val+1e-9);o.part=o.rec-o.cnt*o.val;o.next=addM(c.firstDue,c.cycle*o.cnt);o.left=days(o.next,today());const LG=ledgerAt(c,today(),o.rec);o.owed=LG.owed;o.adv=LG.advance;o.mpaid=o.rec/(+c.rent);
  o.st=o.left<0?'متأخرة':o.left<=S.alertPay?'مستحقة قريباً':'سارية'}
 if(c.end){const d=days(c.end,today());o.cst=d<0?'منتهي':d<=S.alertContract?'ينتهي قريباً':'ساري'}
 return o};
const pill=t=>`<span class="pill s-${t.replace(/ /g,'-')}">${t}</span>`;
const all=()=>S.contracts.map(calc);
const opts=(a,v)=>`<option value="">اختر</option>`+a.map(x=>`<option ${String(x)===String(v)?'selected':''}>${esc(x)}</option>`).join('');
const yearOpts=()=>{let h='';for(let y=2024;y<=2035;y++)h+=`<option ${y==S.year?'selected':''}>${y}</option>`;return h};

function toast(t){const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,4500)}

// يرفض النسخة الاحتياطية إذا كانت قيمها مش بالشكل المتوقع
function checkBackup(d){
 const obj=o=>o&&typeof o==='object'&&!Array.isArray(o),need=v=>{if(!v)throw new Error('bad backup')};
 const num=v=>v==null||v===''||(Number.isFinite(+v)&&+v>=0),date=v=>!v||/^\d{4}-\d{2}-\d{2}$/.test(v);
 need(obj(d)&&Array.isArray(d.contracts)&&Array.isArray(d.payments));
 d.contracts.forEach(c=>need(obj(c)&&num(c.rent)&&num(c.cycle)&&date(c.start)&&date(c.end)&&date(c.firstDue)));
 d.payments.forEach(x=>need(obj(x)&&x.date&&date(x.date)&&num(x.amount)));
 if(d.lists!==undefined)need(obj(d.lists)&&['buildings','owners','methods','cycles'].every(k=>Array.isArray(d.lists[k])));
 if(d.lists)need(d.lists.cycles.every(num));
 ['alertPay','alertContract','lateEvery','year'].forEach(k=>need(num(d[k])));
 return d}

const CURS={JOD:'دينار',USD:'دولار',EUR:'يورو',SYP:'ليرة سورية',ILS:'شيكل',SAR:'ريال سعودي',AED:'درهم إماراتي',KWD:'دينار كويتي',QAR:'ريال قطري',EGP:'جنيه مصري',IQD:'دينار عراقي'};
const CCS=[['962','الأردن'],['970','فلسطين'],['966','السعودية'],['971','الإمارات'],['965','الكويت'],['974','قطر'],['973','البحرين'],['968','عُمان'],['964','العراق'],['963','سوريا'],['961','لبنان'],['20','مصر'],['90','تركيا'],['1','أمريكا وكندا'],['44','بريطانيا'],['49','ألمانيا']];
const cn=c=>CURS[c&&c.cur]||CURS.JOD;
const ccOf=c=>String((c&&c.cc)||S.cc||'962').replace(/\D/g,'');
const conOf=code=>S.contracts.find(c=>c.code===code);
// مجموع منفصل لكل عملة
function money(list,val,cur=x=>x){const t={};list.forEach(x=>{const k=cn(cur(x));t[k]=(t[k]||0)+val(x)});const e=Object.entries(t).filter(([,v])=>v);return e.length?e.map(([k,v])=>nf(v)+' '+k).join(' + '):'0'}
