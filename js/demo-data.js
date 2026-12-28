function demo(){
 const t=today(),y=+t.slice(0,4);
 S.lists.buildings=['عمارة الشميساني','خلدا'];S.lists.owners=['المصري','النابلسي'];
 S.contracts=[
 {code:'SH01',building:'عمارة الشميساني',owner:'المصري',flat:'101',tenant:'أحمد فاروق',phone:'0796303473',cycle:'3',rent:'300',start:y+'-01-01',end:(y+1)+'-12-31',firstDue:addM(t,-1)},
 {code:'SH02',building:'عمارة الشميساني',owner:'النابلسي',flat:'121',tenant:'بلال الخطيب',phone:'0797249826',cycle:'1',rent:'300',start:y+'-01-01',end:addM(t,1),firstDue:addM(t,1)},
 {code:'KH01',building:'خلدا',owner:'المصري',flat:'112',tenant:'حسن أيوب',phone:'0777760158',cycle:'2',rent:'300',start:y+'-01-01',end:'',firstDue:addM(t,0)},
 {code:'KH02',building:'خلدا',owner:'النابلسي',flat:'122',tenant:'',phone:'',cycle:'',rent:'',start:'',end:'',firstDue:''}];
 S.payments=[{code:'KH01',date:t,amount:'600',method:'نقداً',note:''}];save();render()}
