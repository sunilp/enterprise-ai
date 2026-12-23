// the address is not in the page: it is put together only when someone asks for it
document.querySelectorAll('.mail').forEach(a=>a.addEventListener('click',e=>{if(a.dataset.open)return;e.preventDefault();const m=atob('bW9jLmhzYWthcnBsaW51c0BsaW51cw==').split('').reverse().join('');a.dataset.open='1';a.href='mailto:'+m;a.textContent=m;location.href=a.href}));
