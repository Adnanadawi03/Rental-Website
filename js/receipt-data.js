function dlBlob(b,n){const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000)}
const MN=['كانون الثاني','شباط','آذار','نيسان','أيار','حزيران','تموز','آب','أيلول','تشرين الأول','تشرين الثاني','كانون الأول'];
const mlabel=d=>MN[+d.slice(5,7)-1]+' '+d.slice(0,4);
function mword(n){const r=Math.round(n*100)/100;return r===1?'شهر واحد':r===2?'شهرين':Number.isInteger(r)&&r>=3&&r<=10?r+' أشهر':Number.isInteger(r)?r+' شهراً':nf(r)+' شهر'}
function rinfo(c,i){
 const p=S.payments[i],rent=+c.rent||0;
 const list=S.payments.map((x,k)=>({...x,k})).filter(x=>x.code===c.code&&(!c.start||x.date>=c.start)).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:a.k-b.k);
 let before=0;for(const x of list){if(x.k===i)break;before+=+x.amount}
 const amount=+p.amount,after=before+amount,L=ledgerAt(c,p.date,after),covered=[];let partial=0;
 if(L){const a0=Math.floor(before/rent+1e-9),b0=Math.floor(after/rent+1e-9);for(let m=a0;m<b0;m++)covered.push(mlabel(addM(c.firstDue,m)));partial=after-b0*rent}
 return {p,rent,before,after,amount,L,covered,partial,months:rent?amount/rent:0}}
function rctx(c,i){const R=rinfo(c,i),L=R.L,p=R.p;
 return {name:c.tenant,building:c.building,flat:c.flat,code:c.code,amount:nf(p.amount),date:fd(p.date),method:p.method||'',months:R.rent?mword(R.months):'',covered:R.covered.length?R.covered.join('، '):'-',owed:nf(L?L.owed:0),advance:nf(L?L.advance:0),next:fd(c.next)}}
