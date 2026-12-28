/* كل تبويب صار صفحة HTML مستقلة */
const PAGE=document.body.dataset.page,PAGES={dash:'./',con:'contracts.html',pay:'payments.html',own:'owner.html',set:'settings.html'};
async function go(t){await cloudFlush();location.href=PAGES[t]}
// ما نسمح بالتعديل قبل ما توصل البيانات من السحابة
document.addEventListener('click',e=>{if(CL&&!cloudReady&&!DEMO&&e.target.closest('#app [data-addpay],#app [data-delp],#dlg [data-save],#dlg [data-delc],#dlg [data-rnok]')){e.stopImmediatePropagation();e.preventDefault();toast('جارٍ تحميل بياناتك، حاول بعد لحظة')}},true);
function render(){
 if(tab==='set'&&!admOk())tab='dash';
 if(tab!==PAGE){go(tab);return}
 $('#nav').innerHTML=[['dash','📊','لوحة التحكم'],['con','📄','العقود'],['pay','💵','الدفعات'],['own','👤','كشف المالك'],['set','⚙️','الإعدادات']].map(([k,i,t])=>`<button class="${tab===k?'on':''}" data-tab="${k}"><i>${i}</i><span>${t}</span></button>`).join('');
 $('#app').innerHTML=({dash,con,pay,own,set})[tab]();
 mobilize();
}
/* يحوّل الجداول لبطاقات على الجوال: يضع اسم العمود على كل خلية */
function mobilize(){
 document.querySelectorAll('#app table').forEach(t=>{
  const h=[...t.rows[0].cells].map(c=>c.textContent.trim());
  [...t.rows].forEach(r=>{
   if(r.cells[0]&&r.cells[0].tagName==='TH'){r.classList.add('hd');return}
   [...r.cells].forEach((c,j)=>{if(!c.hasAttribute('colspan'))c.dataset.l=h[j]||''})})});
 document.querySelectorAll('#app .ct tr.click').forEach(r=>{const c=r.insertCell();c.className='ed';c.dataset.l='';const b=document.createElement('button');b.className='b';b.dataset.edit=r.dataset.edit;b.textContent='تعديل الشقة';c.append(b)})}
// على الجوال: الضغط على كرت العقد يفتح تفاصيله
document.addEventListener('click',e=>{const r=e.target.closest('.ct tr.click');if(!r||e.target.closest('button')||!matchMedia('(max-width:640px)').matches)return;e.stopPropagation();r.classList.toggle('open')},true);
