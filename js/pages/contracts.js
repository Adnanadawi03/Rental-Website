function con(){
 const a=all();
 return`<h2>العقود <button class="b" data-edit="">+ إضافة شقة</button></h2><div class="tw"><table class="ct"><tr><th>الرمز</th><th>العمارة</th><th>الشقة</th><th>المالك</th><th>المستأجر</th><th>الدورة</th><th>الإيجار</th><th>سنوياً</th><th>نهاية العقد</th><th>المقبوض</th><th>عليه</th><th>الدفعة القادمة</th><th>حالة الدفعة</th><th>حالة العقد</th><th></th></tr>${a.map(x=>`<tr class="click" data-edit="${esc(x.code)}"><td><b>${esc(x.code)}</b></td><td>${esc(x.building)}</td><td>${esc(x.flat)}</td><td>${esc(x.owner)}</td><td>${esc(x.tenant)}</td><td>${esc(x.cycle||'')}</td><td>${x.rent?nf(x.rent)+' '+cn(x):''}</td><td>${x.rent?nf(x.rent*12):''}</td><td>${fd(x.end)}</td><td>${nf(x.rec)}</td><td style="${x.owed>0?'color:var(--bad);font-weight:700':''}">${x.owed>0?nf(x.owed):''}</td><td>${fd(x.next)}</td><td>${pill(x.st)}</td><td>${pill(x.cst)}</td><td>${x.tenant&&x.phone?`<button class="b sec" data-wm="${esc(x.code)}">تذكير واتساب</button> `:''}${x.tenant?`<button class="b sec" data-ct="${esc(x.code)}">عقد إيجار PDF</button> `:''}${x.tenant&&x.end?`<button class="b sec" data-rn="${esc(x.code)}">تجديد العقد</button> `:''}${DL&&x.tenant?`<button class="b sec" data-xt="${esc(x.code)}">تصدير Excel</button>`:''}</td></tr>`).join('')||'<tr><td colspan="15" class="empty">لا توجد شقق بعد. اضغط «إضافة شقة».</td></tr>'}</table></div><p class="note">اضغط على أي سطر لتعديل الشقة أو تغيير المستأجر أو حذفها. عند تغيير المستأجر أو الإيجار اكتب بداية عقد جديدة وتاريخ أول دفعة مستحقة.</p>`}

function openEdit(code){
 const c=S.contracts.find(x=>x.code===code)||{code:'',building:'',owner:'',flat:'',tenant:'',phone:'',cycle:'',start:'',end:'',rent:'',firstDue:'',cur:'JOD',cc:''};
 const f=(k,l,t='text')=>t==='date'?`<div><label>${l}</label><input type="text" name="${k}" data-date inputmode="numeric" maxlength="10" placeholder="dd/mm/yyyy" dir="ltr" value="${esc(fd(c[k]))}"></div>`:`<div><label>${l}</label><input type="${t}" name="${k}" value="${esc(c[k])}"></div>`;
 $('#dlg').innerHTML=`<form id="cf" onsubmit="return false"><h2 style="margin-top:0">${code?'تعديل شقة':'شقة جديدة'}</h2><div class="form" style="border:0;padding:0">${f('code','رمز الشقة (فريد)')}<div><label>العمارة</label><select name="building">${opts(S.lists.buildings,c.building)}</select></div><div><label>المالك</label><select name="owner">${opts(S.lists.owners,c.owner)}</select></div>${f('flat','رقم الشقة')}${f('tenant','اسم المستأجر (اتركه فارغاً إذا الشقة فارغة)')}<div><label>هاتف المستأجر</label><div style="display:flex;flex-wrap:wrap;gap:6px" dir="ltr"><select name="cc" aria-label="رمز الدولة" style="width:auto;flex:1 1 130px;min-width:0">${CCS.map(([v,n])=>`<option value="${v}" ${v===ccOf(c)?'selected':''}>+${v} ${n}</option>`).join('')}<option value="other" ${CCS.some(([v])=>v===ccOf(c))?'':'selected'}>آخر</option></select><input name="ccx" inputmode="numeric" maxlength="5" placeholder="+000" aria-label="رمز الدولة" style="width:80px;flex:none" value="${CCS.some(([v])=>v===ccOf(c))?'':'+'+ccOf(c)}" ${CCS.some(([v])=>v===ccOf(c))?'hidden':''}><input type="tel" name="phone" value="${esc(c.phone)}" style="flex:1 1 100%;min-width:0"></div></div><div><label>عملة الدفع</label><select name="cur">${Object.entries(CURS).map(([k,n])=>`<option value="${k}" ${k===(c.cur||'JOD')?'selected':''}>${k==='JOD'?'دينار أردني':n}</option>`).join('')}</select></div><div><label>الدفع كل (أشهر)</label><select name="cycle">${opts(S.lists.cycles,c.cycle)}</select></div>${f('rent','الإيجار الشهري','number')}${f('start','بداية العقد','date')}${f('end','نهاية العقد','date')}${f('firstDue','تاريخ أول دفعة مستحقة','date')}</div><p class="note" id="err" style="color:var(--bad)"></p><div class="row"><button class="b" data-save="${esc(code)}">حفظ</button><button class="b sec" data-close>إلغاء</button>${code?`<button class="b del" data-delc="${esc(code)}">حذف الشقة</button>`:''}</div></form>`;
 $('#dlg').showModal()}
// تجديد العقد: تمديد تاريخ النهاية مع بقاء سجل الدفعات
const newEnd=(c,n)=>addM(c.end,12*n);
function renewAsk(code){const c=S.contracts.find(x=>x.code===code);if(!c||!c.end)return;
 $('#dlg').innerHTML=`<h2 style="margin-top:0">تجديد العقد ${esc(c.code)}</h2><p>المستأجر: ${esc(c.tenant)}<br>نهاية العقد الحالية: ${fd(c.end)}</p><label>مدة التجديد <select id="rny">${[1,2,3,4,5].map(n=>`<option value="${n}">${['سنة','سنتان','3 سنوات','4 سنوات','5 سنوات'][n-1]}</option>`).join('')}</select></label><div class="row" style="margin-top:12px"><button class="b" data-rnn="${esc(c.code)}">متابعة</button><button class="b sec" data-close>إلغاء</button></div>`;
 if(!$('#dlg').open)$('#dlg').showModal()}
function renewConfirm(code){const c=S.contracts.find(x=>x.code===code),n=+$('#rny').value;
 $('#dlg').innerHTML=`<h2 style="margin-top:0">هل أنت متأكد؟</h2><p>تجديد عقد ${esc(c.tenant)} (${esc(c.code)}) لمدة ${['سنة','سنتين','3 سنوات','4 سنوات','5 سنوات'][n-1]}.<br>من ${fd(c.end)} تصبح نهاية العقد <b>${fd(newEnd(c,n))}</b>.</p><div class="row"><button class="b" data-rnok="${esc(c.code)}" data-n="${n}">نعم، جدّد</button><button class="b sec" data-close>لا، إلغاء</button></div>`}
function renewDo(code,n){const c=S.contracts.find(x=>x.code===code);
 const t=new Date(c.end+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+1);
 c.renewFrom=t.toISOString().slice(0,10);c.end=newEnd(c,n);save();$('#dlg').close();render();toast('تم تجديد العقد حتى '+fd(c.end))}
function saveC(old){
 const fm=new FormData($('#cf')),c=Object.fromEntries(fm.entries());c.code=c.code.trim();
 const err=m=>{$('#err').textContent=m};
 for(const k of ['start','end','firstDue']){if(c[k]){const v=pd(c[k]);if(!v)return err('صيغة التاريخ غير صحيحة، اكتبه هكذا: dd/mm/yyyy');c[k]=v}}
 if(!c.code)return err('اكتب رمز الشقة');
 if(S.contracts.some(x=>x.code===c.code&&x.code!==old))return err('هذا الرمز مستخدم لشقة أخرى');
 if(c.start&&c.end&&c.end<=c.start)return err('نهاية العقد يجب أن تكون بعد البداية');
 if(c.cc==='other'){c.cc=c.ccx.replace(/\D/g,'').replace(/^00/,'');if(!/^[1-9]\d{0,3}$/.test(c.cc))return err('اكتب رمز الدولة، مثلاً +212')}delete c.ccx;
 const i=S.contracts.findIndex(x=>x.code===old);const prev=S.contracts[i];if(prev&&prev.renewFrom&&prev.start===c.start&&prev.end===c.end)c.renewFrom=prev.renewFrom;
 if(i>=0)S.contracts[i]=c;else S.contracts.push(c);
 $('#dlg').dataset.w2='';save();$('#dlg').close();render()}

// إظهار خانة رمز الدولة عند اختيار «آخر»
document.addEventListener('change',e=>{if(e.target.matches('#cf select[name=cc]'))e.target.form.ccx.hidden=e.target.value!=='other'});
