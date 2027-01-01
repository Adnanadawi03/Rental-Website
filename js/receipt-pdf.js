let RP=null;
function receiptHTML(c,i){
 const R=rinfo(c,i),p=R.p,L=R.L,rent=R.rent;
 const row=(a,b)=>`<div style="display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid #e3e0d8"><span style="color:#6b7385">${a}</span><b>${esc(b)}</b></div>`;
 let extra='';
 if(L){
  extra+=`<div style="color:#1b2a4a;margin-top:6px;font-size:15px;font-weight:700">يعادل ${mword(R.months)}</div><div style="color:#6b7385;font-size:12px">(${nf(R.amount)} ÷ ${nf(rent)} ${cn(c)} إيجار شهري)</div>`;
  if(R.covered.length)extra+=`<div style="margin-top:6px;font-size:13px">الأشهر المسددة بهذه الدفعة: <b>${R.covered.join('، ')}</b></div>`;
  if(R.partial>0.009)extra+=`<div style="margin-top:4px;font-size:13px">دفعة جزئية ${nf(R.partial)} ${cn(c)} على شهر ${mlabel(addM(c.firstDue,Math.floor(R.after/rent+1e-9)))}</div>`}
 const MAX=12;let tbl='',sum='';
 if(L&&L.rows.length){
  const rows=L.rows.slice(-MAX),g='display:grid;grid-template-columns:1.7fr 1fr 1fr 1fr 1.3fr;gap:4px;padding:6px 8px;text-align:center;font-size:13px;';
  tbl=`<div style="padding:0 22px"><div style="font-weight:700;margin:14px 0 6px">كشف الأشهر${L.rows.length>MAX?' (آخر '+MAX+' شهراً)':''}</div><div style="${g}background:#1b2a4a;color:#fff;border-radius:6px 6px 0 0"><span>الشهر</span><span>المستحق</span><span>المدفوع</span><span>المتبقي</span><span>الحالة</span></div>${rows.map(r=>{const full=r.paid>=rent-1e-9,none=r.paid<=0,st=full?(r.due?'مدفوع':'مدفوع مقدماً'):none?'غير مدفوع':'جزئي',col=full?'#2e9e5b':none?'#d24545':'#e07b12';return`<div style="${g}border-bottom:1px solid #e3e0d8"><span>${mlabel(r.date)}</span><span>${nf(rent)}</span><span>${nf(r.paid)}</span><span>${nf(r.left)}</span><span style="color:${col};font-weight:700">${st}</span></div>`}).join('')}</div>`;
  sum=`<div style="margin:14px 22px;padding:12px;border-radius:10px;text-align:center;background:${L.owed>0?'#f9dcdc':'#e2f3e9'}"><div style="color:#6b7385;font-size:12px">إجمالي المدفوع حتى تاريخه: ${nf(R.after)} ${cn(c)} (${mword(R.after/rent)}) · المستحق حتى ${fd(p.date)}: ${nf(L.due*rent)} ${cn(c)} (${mword(L.due)})</div><div style="font-size:22px;font-weight:700;margin-top:4px;color:${L.owed>0?'#d24545':'#2e9e5b'}">${L.owed>0?'المتبقي عليه: '+nf(L.owed)+' ${cn(c)}':L.advance>0?'رصيد مقدَّم: '+nf(L.advance)+' ${cn(c)}':'لا توجد متأخرات'}</div></div>`}
 return `<div style="background:#fff"><div style="background:#1b2a4a;color:#fff;padding:18px 22px;border-bottom:5px solid #F2B632;text-align:center"><div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:10px;font-size:15px;font-weight:700"><img src="${LOGO_W}" alt="Renty رنتي" style="height:34px;width:auto;display:block"></div><div style="font-size:22px;font-weight:700">وصل استلام دفعة إيجار</div><div style="font-size:13px;opacity:.8;margin-top:4px">رقم الوصل: ${esc(c.code)}-${p.date.replace(/-/g,'')}</div></div>
 <div style="padding:8px 22px 0">${row('التاريخ',fd(p.date))}${row('المستأجر',c.tenant)}${row('العمارة / الشقة',c.building+' - '+c.flat)}${row('المالك',c.owner)}${row('طريقة القبض',p.method||'-')}${p.note?row('ملاحظات',p.note):''}</div>
 <div style="margin:14px 22px;padding:14px;background:#e2f3e9;border-radius:10px;text-align:center"><div style="color:#6b7385;font-size:13px">المبلغ المقبوض</div><div style="font-size:30px;font-weight:700;color:#2e9e5b">${nf(p.amount)} ${cn(c)}</div>${extra}</div>
 ${tbl}${sum}
 <div style="padding:0 22px">${c.next?row('موعد الدفعة القادمة',fd(c.next)):''}</div>
 <div style="display:flex;justify-content:space-between;padding:22px 22px 20px;color:#6b7385;font-size:13px">${sigOf(c.owner)?`<span>توقيع المستلم:<img src="${sigOf(c.owner)}" alt="" style="display:block;height:56px;max-width:180px;object-fit:contain"></span>`:'<span>توقيع المستلم: ____________</span>'}<span>شكراً لكم</span></div></div>`}
async function sendReceiptPdf(i){
 const p=S.payments[i];if(!p)return;const c=all().find(x=>x.code===p.code);if(!c)return;
 if(!window.jspdf||!window.html2canvas)return toast('مكتبة PDF لم تُحمَّل، تحقق من الاتصال');
 toast('جارٍ تجهيز الوصل...');
 const d=document.createElement('div');d.id='rcpt-tmp';
 d.style.cssText='position:fixed;left:-9999px;top:0;width:560px;background:#fff;color:#1b2a4a;direction:rtl;font-family:"IBM Plex Sans Arabic",Tahoma,sans-serif;font-size:15px;line-height:1.6';
 d.innerHTML=receiptHTML(c,i);document.body.appendChild(d);
 try{
  await document.fonts.ready;
  const cv=await html2canvas(d,{scale:2,backgroundColor:'#ffffff',onclone:doc=>{const e=doc.getElementById('rcpt-tmp');e.style.left='0';e.style.top='0'}});
  const img=cv.toDataURL('image/jpeg',0.92),w=128,h=cv.height/cv.width*w;
  const pdf=new window.jspdf.jsPDF({unit:'mm',format:[148,h+20]});pdf.addImage(img,'JPEG',10,10,w,h);
  const blob=pdf.output('blob'),name='receipt-'+c.code+'-'+p.date+'.pdf';
  RP={blob,name,c,file:new File([blob],name,{type:'application/pdf'}),text:fill(S.tplR||TPL_R,rctx(c,i))};
  $('#dlg').innerHTML=`<h2 style="margin-top:0">الوصل جاهز 📄</h2><img src="${img}" alt="الوصل" style="width:100%;border:1px solid var(--line);border-radius:8px"><div class="row"><button class="b" data-wshare>مشاركة عبر واتساب</button><button class="b sec" data-wdl>تنزيل PDF</button><button class="b sec" data-close>إغلاق</button></div><p class="note">في نافذة المشاركة اختر واتساب ثم محادثة المستأجر${c.phone?' ('+esc(c.phone)+')':''}.</p>`;
  if(!$('#dlg').open)$('#dlg').showModal();
 }catch(e){toast('تعذّر تجهيز الوصل')}
 finally{d.remove()}}
function shareRP(){if(!RP)return;
 if(navigator.canShare&&navigator.canShare({files:[RP.file]})){navigator.share({files:[RP.file],text:RP.text}).catch(()=>{});return}
 dlBlob(RP.blob,RP.name);toast(RP.done||'تم تنزيل الوصل، أرفقه في محادثة واتساب');waOpen(RP.c,RP.text)}
function askReceipt(i){const p=S.payments[i],c=S.contracts.find(x=>x.code===p.code)||{};
 $('#dlg').innerHTML=`<h2 style="margin-top:0">تم تسجيل الدفعة ✅</h2><p>${nf(p.amount)} ${cn(c)}${+c.rent?' ('+mword(p.amount/c.rent)+')':''} من ${esc(c.tenant||p.code)}</p><div class="row"><button class="b" data-wp="${i}">وصل PDF للمستأجر</button><button class="b sec" data-wr="${i}" ${c.phone?'':'disabled'}>رسالة نصية فقط</button><button class="b sec" data-close>إغلاق</button></div>${c.phone?'':'<p class="note">لا يوجد رقم هاتف لهذا المستأجر.</p>'}`;$('#dlg').showModal()}
