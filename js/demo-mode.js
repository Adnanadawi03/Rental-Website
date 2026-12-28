// وضع التجربة: بيانات وهمية في الذاكرة فقط، لا تُحفظ في المتصفح ولا في السحابة
let DEMO=false;
function startDemo(){
 showLanding(false);DEMO=true;cloudReady=false;const t=today(),y=+t.slice(0,4);
 S=JSON.parse(JSON.stringify(DEF));S.lists.buildings=['عمارة الياسمين','عمارة النخيل','مجمع الزيتون'];S.lists.owners=['أبو سامر','أم ليث','خالد النمر'];S.payments=[];
 const names=['سامي العلي','رنا حداد','محمود الزعبي','ليلى منصور','عمر الشريف','دانا خوري','يزن القاسم','','هبة العمري',''];
 S.contracts=names.map((n,i)=>{const b=i%3,code=['YS','NK','ZT'][b]+String(i+1).padStart(2,'0'),rent=[250,300,220,350,280,400,260,0,320,0][i],cyc=[1,1,3,1,2,1,3,0,1,0][i];
  const c={code,building:S.lists.buildings[b],owner:S.lists.owners[b],flat:String(101+i),tenant:n,phone:n?'07900000'+String(10+i):'',cycle:n?String(cyc):'',rent:n?String(rent):'',start:n?addM(t,-8):'',end:n?addM(t,i===3?1:10+i):'',firstDue:''};
  if(n){const late=i===2||i===4,soon=i===5,back=soon?6:late?7:6;c.firstDue=addM(t,-back);
   const paid=late?Math.ceil(back/cyc)-1:Math.floor(back/cyc)+(soon?0:1);
   for(let k=0;k<paid;k++)S.payments.push({code,date:addM(c.firstDue,k*cyc),amount:String(rent*cyc),method:S.lists.methods[(i+k)%4],note:''})}
  return c});
 if($('#lg').open)$('#lg').close();$('#xo').hidden=false;$('#dbar').hidden=false;$('#mail').textContent='demo@renty.jo';sync('');tab='dash';render();scrollTo(0,0)}
