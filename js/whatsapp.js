function waNum(ph){let d=String(ph||'').replace(/\D/g,'');if(d.startsWith('00'))d=d.slice(2);else if(d.startsWith('0'))d=(S.cc||'962')+d.slice(1);return d}
const fill=(t,o)=>t.replace(/\{(\w+)\}/g,(m,k)=>o[k]??m);
function waOpen(c,text){const n=waNum(c.phone);if(!n){toast('لا يوجد رقم هاتف لهذا المستأجر');return}window.open('https://wa.me/'+n+'?text='+encodeURIComponent(text),'_blank','noopener')}
function sendReceipt(i){const p=S.payments[i];if(!p)return;const c=all().find(x=>x.code===p.code);if(!c)return;waOpen(c,fill(S.tplR||TPL_R,rctx(c,i)))}
function sendRemind(code){const c=all().find(x=>x.code===code);if(!c)return;
 const w=c.left===0?'اليوم':c.left===1?'غداً':c.left>1?'بعد '+c.left+' أيام':'متأخرة منذ '+Math.abs(c.left)+' يوم';
 waOpen(c,fill(S.tplM||TPL_M,{name:c.tenant,building:c.building,flat:c.flat,code:c.code,due:nf(c.owed>0?c.owed:c.val-c.part),next:fd(c.next),when:w}))}
