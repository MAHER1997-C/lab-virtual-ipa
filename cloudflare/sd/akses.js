const $=id=>document.getElementById(id)
let key=''
async function post(action,data={}){
 const r=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json',...(key?{Authorization:'Bearer '+key}:{})},body:JSON.stringify(data)})
 const out=await r.json()
 if(!r.ok)throw Error(out.message||'Permintaan gagal.')
 return out
}
function bind(id,fn){
 const item=$(id)
 if(!item)return
 item.addEventListener(item.tagName==='FORM'?'submit':'click',async e=>{
  e.preventDefault();const btn=e.submitter||item
  if(btn.disabled)return
  btn.disabled=true;$('msg').textContent=''
  try{await fn()}catch(err){$('msg').textContent=err.message;$('msg').scrollIntoView({block:'nearest'})}finally{btn.disabled=false}
 })
}
if($('activate')){
 fetch('/api/me').then(r=>r.json()).then(x=>{if(x.id){$('identity').textContent='Lisensi aktif untuk '+x.holder;$('active').hidden=false;$('activate').hidden=true}})
 bind('activate',async()=>{await post('activate',{code:$('code').value});location.replace(location.pathname==='/aktivasi'?'/':location.href)})
 bind('logout',async()=>{await post('logout');location.replace('/aktivasi')})
}
