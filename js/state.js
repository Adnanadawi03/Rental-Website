const KEY='rent-v2';
let admUntil=0,admFails=0,admBlock=0;
const admOk=()=>!DEMO&&Date.now()<admUntil;
const TPL_R=`السلام عليكم {name}،
وصل استلام دفعة إيجار
الشقة: {building} - {flat}
المبلغ المقبوض: {amount} دينار ({months})
الأشهر المسددة: {covered}
المتبقي عليه حتى تاريخه: {owed} دينار
التاريخ: {date}
طريقة القبض: {method}
موعد الدفعة القادمة: {next}
شكراً لكم.`;
const TPL_M=`السلام عليكم {name}،
تذكير بدفعة الإيجار للشقة {building} - {flat}
المبلغ المطلوب: {due} دينار
الاستحقاق: {next} ({when})
شكراً لتعاونكم.`;
const DEF={contracts:[],payments:[],lists:{buildings:[],owners:[],methods:['نقداً','شيك','تحويل بنكي','كليك'],cycles:[1,2,3,4,6,12]},alertPay:1,alertContract:60,year:new Date().getFullYear(),owner:''};
let S=load(),tab=document.body.dataset.page,pf='',dlgOpen=null;
function load(){try{const r=localStorage.getItem(KEY);if(r)return Object.assign({},DEF,JSON.parse(r))}catch(e){}return JSON.parse(JSON.stringify(DEF))}
function save(){if(DEMO)return;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}cloudSave()}
try{admUntil=+sessionStorage.getItem('renty-adm')||0}catch(e){}
