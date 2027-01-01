function waNum(ph,cc){const raw=String(ph||'').trim();let x=raw.replace(/\D/g,'');if(!x)return'';if(raw.startsWith('+'))return x;if(x.startsWith('00'))return x.slice(2);if(x.startsWith(cc)&&x.length>10)return x;return cc+x.replace(/^0+/,'')}
const fill=(t,o)=>t.replace(/\{(\w+)\}/g,(m,k)=>o[k]??m);
function waOpen(c,text){const n=waNum(c.phone,ccOf(c));if(!n){toast('لا يوجد رقم هاتف لهذا المستأجر');return}window.open('https://wa.me/'+n+'?text='+encodeURIComponent(text),'_blank','noopener')}
function sendReceipt(i){const p=S.payments[i];if(!p)return;const c=all().find(x=>x.code===p.code);if(!c)return;waOpen(c,fill((S.tplR||TPL_R).replace(/دينار/g,'{cur}'),{...rctx(c,i),cur:cn(c)}))}
function sendRemind(code){const c=all().find(x=>x.code===code);if(!c)return;
 const w=c.left===0?'اليوم':c.left===1?'غداً':c.left>1?'بعد '+c.left+' أيام':'متأخرة منذ '+Math.abs(c.left)+' يوم';
 waOpen(c,fill((S.tplM||TPL_M).replace(/دينار/g,'{cur}'),{cur:cn(c),name:c.tenant,building:c.building,flat:c.flat,code:c.code,due:nf(c.owed>0?c.owed:c.val-c.part),next:fd(c.next),when:w}))}
