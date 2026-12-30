try{if(localStorage.getItem('renty-theme')==='dark')document.documentElement.dataset.theme='dark'}catch(e){}
// منع عرض الموقع داخل إطار من موقع آخر
if(window.top!==window.self){document.documentElement.style.display='none';try{window.top.location=window.self.location.href}catch(e){}}
