let DL=null;
DL={save:async({filename,data})=>{const u=URL.createObjectURL(new Blob([data],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));const a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}};
async function exportTenant(code){
 if(!DL||!window.ExcelJS)return toast('التصدير غير متاح هنا');
 const x=all().find(c=>c.code===code);if(!x)return;
 const wb=new ExcelJS.Workbook();
 const NAVY='FF1B2A4A',AMB='FFF5A623',LINE='FFDCD8CF',ZEB='FFF3F1EC',WH='FFFFFFFF';
 const sd=c=>({type:'pattern',pattern:'solid',fgColor:{argb:c}});
 const L={style:'thin',color:{argb:LINE}},bd={top:L,left:L,bottom:L,right:L};
 const ST={'سارية':['FFE2F3E9','FF2E9E5B'],'ساري':['FFE2F3E9','FF2E9E5B'],'مستحقة قريباً':['FFFDEBD3','FFE07B12'],'ينتهي قريباً':['FFFDEBD3','FFE07B12'],'متأخرة':['FFF9DCDC','FFD24545'],'منتهي':['FFF9DCDC','FFD24545'],'فارغة':['FFE6E8EC','FF6B7385'],'غير محدد':['FFE6E8EC','FF6B7385'],'ناقص بيانات':[AMB,NAVY]};
 const F=o=>Object.assign({name:'Arial',size:11},o);
 const ws=wb.addWorksheet('كشف المستأجر',{views:[{rightToLeft:true}]});
 ws.columns=[16,20,16,18,16,16].map(w=>({width:w}));
 const bar=(t,fill,color,size,h)=>{const r=ws.addRow([t]);ws.mergeCells(r.number,1,r.number,6);const c=r.getCell(1);c.fill=sd(fill);c.font=F({bold:true,color:{argb:color},size});c.alignment={horizontal:'center',vertical:'middle'};r.height=h};
 bar('كشف حساب المستأجر: '+x.tenant,NAVY,WH,15,32);
 const info=[['رمز الشقة',x.code,'تاريخ الكشف',fd(today())],['العمارة',x.building,'رقم الشقة',x.flat],['المالك',x.owner,'هاتف المستأجر',x.phone],['الإيجار الشهري',+x.rent||'','الإيجار السنوي',x.rent?x.rent*12:''],['دورة الدفع (أشهر)',+x.cycle||'','',''],['بداية العقد',fd(x.start),'نهاية العقد',fd(x.end)],['قيمة الدفعة',x.val||'','المقبوض على العقد',x.rec],['الدفعة القادمة',fd(x.next),'المدفوع من الدفعة الحالية',x.part],['المسدد (بالأشهر)',+x.rent?+(x.rec/x.rent).toFixed(2):'','المتبقي عليه',x.owed]];
 info.forEach(v=>{const r=ws.addRow([v[0],'',v[1],v[2],'',v[3]]);r.height=22;ws.mergeCells(r.number,1,r.number,2);ws.mergeCells(r.number,4,r.number,5);
  [1,3,4,6].forEach(k=>{const c=r.getCell(k);c.border=bd;c.alignment={horizontal:'center',vertical:'middle'};const lab=k===1||k===4;c.font=F({bold:lab,color:{argb:lab?NAVY:'FF000000'}});if(lab)c.fill=sd(ZEB);if(typeof c.value==='number')c.numFmt='#,##0.##'})});
 const sr=ws.addRow(['حالة الدفعة','',x.st,'حالة العقد','',x.cst]);sr.height=24;ws.mergeCells(sr.number,1,sr.number,2);ws.mergeCells(sr.number,4,sr.number,5);
 [1,3,4,6].forEach(k=>{const c=sr.getCell(k);c.border=bd;c.alignment={horizontal:'center',vertical:'middle'};const lab=k===1||k===4;c.font=F({bold:true,color:{argb:NAVY}});if(lab)c.fill=sd(ZEB);else{const s=ST[c.value];if(s){c.fill=sd(s[0]);c.font=F({bold:true,color:{argb:s[1]}})}}});
 ws.addRow([]);bar('الدفعات المقبوضة',AMB,NAVY,12,24);
 const h=ws.addRow(['م','تاريخ القبض','المبلغ','طريقة القبض','ملاحظات','']);ws.mergeCells(h.number,5,h.number,6);h.height=30;
 h.eachCell(c=>{c.fill=sd(NAVY);c.font=F({bold:true,color:{argb:WH}});c.alignment={horizontal:'center',vertical:'middle'};c.border=bd});
 const py=S.payments.filter(p=>p.code===code&&(!x.start||p.date>=x.start)).sort((a,b)=>a.date<b.date?-1:1);
 py.forEach((p,i)=>{const r=ws.addRow([i+1,fd(p.date),+p.amount,p.method,p.note,'']);ws.mergeCells(r.number,5,r.number,6);r.height=22;
  [1,2,3,4,5].forEach(k=>{const c=r.getCell(k);c.border=bd;c.font=F({});c.alignment={horizontal:'center',vertical:'middle'};if(i%2)c.fill=sd(ZEB);if(k===3)c.numFmt='#,##0.##'})});
 if(!py.length){const r=ws.addRow(['لا توجد دفعات مسجلة']);ws.mergeCells(r.number,1,r.number,6);r.getCell(1).alignment={horizontal:'center'};r.getCell(1).font=F({color:{argb:'FF6B7385'}})}
 const t=ws.addRow(['الإجمالي','',py.reduce((s,p)=>s+ +p.amount,0),'','','']);t.height=24;ws.mergeCells(t.number,1,t.number,2);
 t.eachCell({includeEmpty:true},c=>{c.fill=sd(AMB);c.font=F({bold:true,color:{argb:NAVY}});c.border=bd;c.alignment={horizontal:'center',vertical:'middle'};if(typeof c.value==='number')c.numFmt='#,##0.##'});
 try{
  const buf=await wb.xlsx.writeBuffer();
  await DL.save({filename:'tenant-'+code+'-'+today()+'.xlsx',data:new Uint8Array(buf)});
  toast('تم تجهيز كشف '+x.tenant);
 }catch(e){toast(e&&e.code==='declined'?'تم إلغاء الحفظ':'تعذّر حفظ الملف')}
}
