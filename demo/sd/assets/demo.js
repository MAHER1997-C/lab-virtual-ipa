document.getElementById('demo-full-access').onclick=()=>location.assign('/');
window.addEventListener('load',()=>{
 const key=new URLSearchParams(location.search).get('modul');
 if(['tatasurya','gerhana','siklusair'].includes(key))window.switchModule(key);
});