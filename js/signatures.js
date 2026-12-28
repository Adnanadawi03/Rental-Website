// تواقيع الملاك: صورة PNG صغيرة محفوظة مع البيانات
const sigOf=o=>{const g=(S.sigs||{})[o];return/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(g||'')?g:''};
// يقصّ الفراغ حول التوقيع ويصغّره
function sigTrim(cv){const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let a=cv.width,b=cv.height,x2=-1,y2=-1;
 for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(d[(y*cv.width+x)*4+3]>20){a=Math.min(a,x);x2=Math.max(x2,x);b=Math.min(b,y);y2=Math.max(y2,y)}
 if(x2<0)return'';const w=x2-a+1,h=y2-b+1,k=Math.min(1,400/w,160/h),o=document.createElement('canvas');o.width=Math.ceil(w*k);o.height=Math.ceil(h*k);o.getContext('2d').drawImage(cv,a,b,w,h,0,0,o.width,o.height);return o.toDataURL('image/png')}
function sigSave(i,g){if(!g)return toast('لم يظهر توقيع، حاول مرة ثانية');S.sigs=Object.assign({},S.sigs,{[S.lists.owners[i]]:g});save();render();toast('تم حفظ التوقيع')}
function sigPad(i){const d=$('#dlg');d.innerHTML=`<h2 style="margin-top:0">ارسم التوقيع</h2><p class="note">وقّع بإصبعك أو بالماوس داخل المربع.</p><canvas id="sigcv" width="600" height="260"></canvas><div class="row"><button class="b" type="button" id="sigok">حفظ</button><button class="b sec" type="button" id="sigclr">مسح</button><button class="b sec" type="button" data-close>إلغاء</button></div>`;d.showModal();
 const cv=$('#sigcv'),x=cv.getContext('2d');let on=false;x.lineWidth=4;x.lineCap=x.lineJoin='round';x.strokeStyle='#14213d';
 const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
 cv.onpointerdown=e=>{on=true;cv.setPointerCapture(e.pointerId);x.beginPath();const[a,b]=at(e);x.moveTo(a,b);x.lineTo(a+.1,b);x.stroke()};
 cv.onpointermove=e=>{if(on){x.lineTo(...at(e));x.stroke()}};cv.onpointerup=cv.onpointercancel=()=>on=false;
 $('#sigclr').onclick=()=>x.clearRect(0,0,cv.width,cv.height);
 $('#sigok').onclick=()=>{const g=sigTrim(cv);if(g)d.close();sigSave(i,g)}}
document.addEventListener('click',e=>{const t=e.target.closest('[data-sigdraw],[data-sigdel]');if(!t||DEMO)return;
 if(t.dataset.sigdraw!==undefined)sigPad(+t.dataset.sigdraw);else{const m=Object.assign({},S.sigs);delete m[S.lists.owners[+t.dataset.sigdel]];S.sigs=m;save();render()}});
// رفع صورة توقيع: الخلفية الفاتحة تصير شفافة
document.addEventListener('change',e=>{const t=e.target;if(!t.matches('[data-sigfile]')||!t.files[0]||DEMO)return;const i=+t.dataset.sigfile,u=URL.createObjectURL(t.files[0]),im=new Image();
 im.onload=()=>{const k=Math.min(1,1000/im.width,1000/im.height),cv=document.createElement('canvas');cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);const x=cv.getContext('2d');x.drawImage(im,0,0,cv.width,cv.height);
  const p=x.getImageData(0,0,cv.width,cv.height),d=p.data;for(let j=0;j<d.length;j+=4)if(d[j]*.3+d[j+1]*.59+d[j+2]*.11>150)d[j+3]=0;x.putImageData(p,0,0);URL.revokeObjectURL(u);sigSave(i,sigTrim(cv))};
 im.onerror=()=>{URL.revokeObjectURL(u);toast('تعذّر قراءة الصورة')};im.src=u});
