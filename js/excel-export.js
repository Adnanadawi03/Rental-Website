let DL=null;
DL={save:async({filename,data})=>{const u=URL.createObjectURL(new Blob([data],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));const a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}};
async function exportTenant(code){
 if(!DL||!window.ExcelJS)return toast('التصدير غير متاح هنا');
 const x=all().find(c=>c.code===code);if(!x)return;
 const wb=new ExcelJS.Workbook();
 const NAVY='FF1B2A4A',AMB='FFF2B632',LINE='FFE1E4EC',SOFT='FFF4F5F9',MUT='FF6B7385',WH='FFFFFFFF',RED='FFD24545',GRN='FF2E9E5B';
 const sd=c=>({type:'pattern',pattern:'solid',fgColor:{argb:c}});
 const ln=(c=LINE,st='thin')=>({style:st,color:{argb:c}});
 const ST={'سارية':['FFE2F3E9',GRN],'ساري':['FFE2F3E9',GRN],'مستحقة قريباً':['FFFDEBD3','FFE07B12'],'ينتهي قريباً':['FFFDEBD3','FFE07B12'],'متأخرة':['FFF9DCDC',RED],'منتهي':['FFF9DCDC',RED]};
 const ws=wb.addWorksheet('كشف المستأجر',{views:[{rightToLeft:true,showGridLines:false}],
  pageSetup:{paperSize:9,orientation:'portrait',fitToPage:true,fitToWidth:1,fitToHeight:0,horizontalCentered:true,margins:{left:.4,right:.4,top:.5,bottom:.5,header:.2,footer:.2}}});
 ws.columns=[17,15,15,17,15,15].map(width=>({width}));
 // خلية (أو خلايا مدموجة) بتنسيق موحد
 const put=(r,from,to,value,o={})=>{if(to>from)ws.mergeCells(r,from,r,to);const c=ws.getCell(r,from);c.value=value;
  c.font={name:'Arial',size:o.size||11,bold:!!o.bold,color:{argb:o.color||NAVY}};
  c.alignment={horizontal:o.align||'center',vertical:'middle',wrapText:true,readingOrder:'rtl'};
  if(typeof value==='number')c.numFmt=Number.isInteger(value)?'#,##0':'#,##0.00';
  for(let k=from;k<=to;k++){const x=ws.getCell(r,k);if(o.fill)x.fill=sd(o.fill);if(o.border)x.border=o.border}};
 let n=0;const row=h=>{ws.getRow(++n).height=h;return n};
 let r=row(54);put(r,3,6,'كشف حساب المستأجر',{size:18,bold:true,align:'right',border:{bottom:ln(AMB,'thick')}});put(r,1,2,'',{border:{bottom:ln(AMB,'thick')}});
 ws.addImage(wb.addImage({base64:LOGO_D,extension:'png'}),{tl:{col:.15,row:.12},ext:{width:130,height:await new Promise(ok=>{const i=new Image();i.onload=()=>ok(130*i.height/i.width);i.onerror=()=>ok(45);i.src=LOGO_D})}});
 row(10);
 r=row(30);put(r,1,4,x.tenant,{size:16,bold:true,align:'right'});put(r,5,6,'تاريخ الكشف: '+fd(today()),{color:MUT,size:10,align:'left'});
 r=row(20);put(r,1,6,[x.building,x.flat&&'شقة '+x.flat,'رمز '+x.code].filter(Boolean).join('  •  '),{color:MUT,align:'right'});
 row(12);
 // ملخص سريع
 const a1=row(22),a2=row(36);
 [['المقبوض على العقد',+x.rec||0,GRN],['المتبقي عليه',+x.owed||0,x.owed>0?RED:NAVY],['الدفعة القادمة',fd(x.next)||'—',NAVY]].forEach(([lab,v,col],i)=>{const f=i*2+1,side={left:ln(WH,'thick'),right:ln(WH,'thick')};
  put(a1,f,f+1,lab,{color:MUT,size:10,fill:SOFT,border:side});put(a2,f,f+1,v,{size:18,bold:true,color:col,fill:SOFT,border:{...side,bottom:ln(AMB,'medium')}})});
 row(16);
 const title=t=>{const r=row(28);put(r,1,6,t,{size:13,bold:true,align:'right',border:{bottom:ln(NAVY,'medium')}})};
 title('بيانات العقد');
 const pair=(l1,v1,l2,v2)=>{const r=row(23),border={bottom:ln()};
  [[1,l1,v1],[4,l2,v2]].forEach(([f,l,v])=>{put(r,f,f,l,{color:MUT,size:10,align:'right',border});put(r,f+1,f+2,v===''||v==null?'—':v,{bold:true,align:'right',border})});return r};
 pair('المالك',x.owner,'هاتف المستأجر',x.phone);
 pair('بداية العقد',fd(x.start),'نهاية العقد',fd(x.end));
 pair('العملة',cn(x),'','');
  pair('الإيجار الشهري',+x.rent||'','الإيجار السنوي',x.rent?x.rent*12:'');
 pair('دورة الدفع (أشهر)',+x.cycle||'','قيمة الدفعة',+x.val||'');
 pair('المسدد (بالأشهر)',+x.rent?+(x.rec/x.rent).toFixed(2):'','من الدفعة الحالية',+x.part||0);
 const sr=pair('حالة الدفعة',x.st,'حالة العقد',x.cst);
 [[2,x.st],[5,x.cst]].forEach(([k,v])=>{const s=ST[v];if(s)for(let j=k;j<k+2;j++){const c=ws.getCell(sr,j);c.fill=sd(s[0]);c.font={name:'Arial',size:11,bold:true,color:{argb:s[1]}}}});
 row(16);
 title('سجل الدفعات');
 const head=row(26);
 [[1,1,'م'],[2,2,'تاريخ القبض'],[3,3,'المبلغ'],[4,4,'طريقة القبض'],[5,6,'ملاحظات']].forEach(([f,t,v])=>put(head,f,t,v,{bold:true,color:WH,fill:NAVY}));
 const py=S.payments.filter(p=>p.code===code&&(!x.start||p.date>=x.start)).sort((a,b)=>a.date<b.date?-1:1);
 py.forEach((p,i)=>{const r=row(22),o={fill:i%2?SOFT:undefined,border:{bottom:ln()}};
  put(r,1,1,i+1,{...o,color:MUT});put(r,2,2,fd(p.date),o);put(r,3,3,+p.amount,{...o,bold:true});put(r,4,4,p.method,o);put(r,5,6,p.note||'',o)});
 if(!py.length){const r=row(26);put(r,1,6,'لا توجد دفعات مسجلة',{color:MUT})}
 const t=row(28),tot={bold:true,size:12,fill:AMB};
 put(t,1,2,'الإجمالي',tot);put(t,3,3,py.reduce((s,p)=>s+ +p.amount,0),tot);put(t,4,6,py.length+' دفعة',tot);
 try{
  const buf=await wb.xlsx.writeBuffer();
  await DL.save({filename:'tenant-'+code+'-'+today()+'.xlsx',data:new Uint8Array(buf)});
  toast('تم تجهيز كشف '+x.tenant);
 }catch(e){toast(e&&e.code==='declined'?'تم إلغاء الحفظ':'تعذّر حفظ الملف')}
}
