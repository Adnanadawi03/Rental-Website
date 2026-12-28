function dash(){
 const a=all(),rented=a.filter(x=>x.tenant),late=a.filter(x=>x.st==='متأخرة'),soon=a.filter(x=>x.st==='مستحقة قريباً');
 const lateAmt=late.reduce((s,x)=>s+x.owed,0),soonAmt=soon.reduce((s,x)=>s+(x.val-x.part),0);
 const rentM=rented.reduce((s,x)=>s+(+x.rent||0),0),yr=S.payments.filter(x=>x.date.startsWith(S.year)).reduce((s,x)=>s+ +x.amount,0);
 const m=Array(12).fill(0);S.payments.filter(x=>x.date.startsWith(S.year)).forEach(x=>m[+x.date.slice(5,7)-1]+=+x.amount);const mx=Math.max(...m,1);
 const up=rented.filter(x=>x.next).sort((x,y)=>x.left-y.left).slice(0,10);
 const owners=S.lists.owners.slice(0,10).map(n=>{const f=a.filter(x=>x.owner===n),r=f.filter(x=>x.tenant);return`<tr><td>${esc(n)}</td><td>${f.length}</td><td>${r.length}</td><td>${f.length-r.length}</td><td>${nf(r.reduce((s,x)=>s+(+x.rent||0),0))}</td><td>${nf(r.reduce((s,x)=>s+(+x.rent||0),0)*12)}</td><td>${nf(f.reduce((s,x)=>s+x.yr,0))}</td></tr>`}).join('');
 if(!S.contracts.length)return`<div class="empty card"><p><b style="font-size:18px">ابدأ بإضافة العمارات والملاك ثم الشقق</b></p><p>١) من «الإعدادات» أضف العمارات والملاك. ٢) من «العقود» أضف شقة. ٣) سجّل الدفعات من «سجل الدفعات».</p><div class="row" style="justify-content:center"><button class="b" data-go="set">فتح الإعدادات</button><button class="b sec" data-demo>تحميل بيانات تجريبية</button></div></div>`;
 const stat=(t,v,sub,c)=>`<div class="st ${c||''}"><small>${t}</small><b>${v}</b>${sub?`<small>${sub}</small>`:''}</div>`;
 return`<div class="dh">
 <div class="dh-top"><h1>لوحة التحكم</h1><label>السنة <select data-year>${yearOpts()}</select></label></div>
 <div class="dh-grid">
  <div class="hero ${late.length?'late':''}"><small>المتأخرات</small><b>${nf(lateAmt)} <i>دينار</i></b><span>${late.length?late.length+' دفعة متأخرة':'لا توجد دفعات متأخرة'}</span></div>
  ${stat('مستحقة قريباً (دينار)',nf(soonAmt),soon.length+' دفعة',soon.length?'warn':'')}
  ${stat('نسبة الإشغال',(a.length?Math.round(rented.length/a.length*100):0)+'%',rented.length+' مؤجرة من '+a.length)}
  ${stat('الشقق الفارغة',a.length-rented.length)}
  ${stat('عقود تنتهي قريباً',a.filter(x=>x.cst==='ينتهي قريباً').length,a.filter(x=>x.cst==='منتهي').length+' منتهية')}
 </div>
 <h2>الدفعات القادمة</h2><ul class="up">${up.map(x=>`<li><div><b>${esc(x.tenant)}</b><small>${esc(x.building)}، شقة ${esc(x.flat)} (${esc(x.code)})</small><small dir="ltr">${esc(x.phone)}</small></div><div><b>${nf(x.val-x.part)} دينار</b><small>${fd(x.next)}</small></div>${pill(x.st)}</li>`).join('')||'<li class="none">لا توجد دفعات مجدولة</li>'}</ul>
 <h2>التحصيل الشهري ${S.year}</h2><div class="bars">${m.map((v,i)=>`<div title="${nf(v)}"><span>${v?nf(v):''}</span><i style="height:${v/mx*100}px"></i><span>${i+1}</span></div>`).join('')}</div>
 <h2>ملخص الملاك</h2><div class="tw"><table><tr><th>المالك</th><th>الشقق</th><th>المؤجرة</th><th>الفارغة</th><th>الإيجار الشهري</th><th>الإيجار السنوي</th><th>المقبوض ${S.year}</th></tr>${owners||'<tr><td colspan="7" class="empty">أضف ملاكاً من الإعدادات</td></tr>'}</table></div></div>`}
