// Kemajuan penjelajahan terpisah dari nilai kuis dan tersimpan di perangkat ini.
const jelajah=(()=>{
 const $=id=>document.getElementById(id), store='maheer.ipas.botani.v1'
 let kid=false, ready=false
 const visited={}
 const intro={
  tumbuhan:'Dari mana bunga mendapat air?',
  metamorfosis:'Bagaimana telur kecil menjadi kupu-kupu?',
  piramida:'Dari mana elang mendapat energi?'
 }
 function items(){return MODULES_DATA[currentModuleKey].items}
 function count(){return visited[currentModuleKey]}
 function save(){
  try{localStorage.setItem(store,JSON.stringify({kid,seen:Object.fromEntries(Object.keys(visited).map(k=>[k,[...visited[k]]]))}))}catch{}
 }
 function render(){
  if(!ready)return
  document.body.dataset.habitat=currentModuleKey
  document.body.classList.toggle('mandiri',kid)
  for(const id of ['guru','anak'])$(id).setAttribute('aria-pressed',String(kid===(id==='anak')))
  $('misi').hidden=!kid||quizMode
  $('cara').hidden=kid||quizMode
  $('jelajah-detail').hidden=!kid
  const seen=count(),next=items().find(i=>!seen.has(i.id))
  $('hasil').textContent='★ '+seen.size+'/'+items().length
  $('tujuan').textContent=next?'Temukan '+next.name.split(' (')[0].replace(/^Tahap \d+: /,''):'Semua ditemukan!'
  $('tujuan').title=next?'Sorot lokasi':'Mulai kuis'
  $('tujuan').onclick=()=>{
   if(!next){toggleQuizMode();return}
   resetCameraView()
   if(!showPins)togglePins()
   const pin=pinElements[next.id]
   pin?.classList.add('hint')
   setTimeout(()=>pin?.classList.remove('hint'),2500)
  }
  items().forEach(item=>{
   const el=pinElements[item.id]
   if(!el)return
   el.classList.toggle('seen',kid&&!quizMode&&seen.has(item.id))
   el.classList.toggle('goal',kid&&!quizMode&&item===next)
   el.setAttribute('aria-label',quizMode?'Titik '+item.number:item.name)
  })
 }
 function select(item){
  if(!ready||!kid||quizMode)return
  const seen=count()
  if(!seen.has(item.id)){
   seen.add(item.id);save()
   if(seen.size===items().length){spawnConfettiBurst();window.LabVirtualShared?.SFX.fanfare()}
   else window.LabVirtualShared?.SFX.correct()
  }
  $('ringkas').textContent=item.desc.split(/(?<=\.)\s/)[0]
  $('info-card').classList.remove('luas')
  $('baca').textContent='Selengkapnya'
  $('lanjut').textContent=seen.size===items().length?'Kuis ★':'Lanjut ›'
  render()
 }
 function popup(summary=false){
  const d=$('panduan-alam')
  $('judul-alam').textContent=summary?'Catatan eksplorasi':kid?intro[currentModuleKey]:'Panduan Guru Mengajar'
  $('teks-alam').textContent=summary?'Jumlah bagian yang telah disentuh. Nilai kuis dihitung terpisah.':kid?'Sentuh titik berkilau, lalu cari bagian lainnya.':'Ajak siswa mengamati gambar utuh dan membuat dugaan. Putar model, sentuh pin, lalu bandingkan perubahan dengan penggeser. Akhiri dengan kuis.'
  $('rekap').replaceChildren()
  if(summary)for(const [k,data] of Object.entries(MODULES_DATA)){
   const row=document.createElement('li')
   row.textContent=data.title+' · '+visited[k].size+'/'+data.items.length
   $('rekap').append(row)
  }
  $('ulang-alam').hidden=!summary
  $('mulai-alam').textContent=summary?'Kembali':kid?'Mulai jelajah ›':'Mengerti'
  if(!d.open)d.showModal()
 }
 function mode(child){
  if(quizMode)toggleQuizMode()
  kid=child;resetCameraView()
  if(kid&&!showPins)togglePins()
  save();render()
  if(kid)popup()
 }
 function init(){
  let data={}
  try{data=JSON.parse(localStorage.getItem(store))||{}}catch{}
  for(const [k,module] of Object.entries(MODULES_DATA)){
   const ids=data.seen?.[k]
   visited[k]=new Set(module.items.filter(i=>Array.isArray(ids)&&ids.includes(i.id)).map(i=>i.id))
  }
  ready=true;kid=data.kid===true
  $('guru').onclick=()=>mode(false);$('anak').onclick=()=>mode(true)
  $('hasil').onclick=()=>popup(true);$('cara').onclick=()=>popup()
  $('mulai-alam').onclick=()=>$('panduan-alam').close()
  $('ulang-alam').onclick=()=>{count().clear();save();resetCameraView();render();$('panduan-alam').close()}
  $('baca').onclick=()=>{$('baca').textContent=$('info-card').classList.toggle('luas')?'Ringkas':'Selengkapnya'}
  $('lanjut').onclick=()=>{if(count().size===items().length)toggleQuizMode();else resetCameraView()}
  const sound=()=>{$("bunyi").innerHTML=$("lab-sfx-btn")?.innerHTML||"♫"}
  $('bunyi').onclick=()=>{$('lab-sfx-btn')?.click();sound()}
  setTimeout(()=>{if($("lab-sfx-btn"))new MutationObserver(sound).observe($("lab-sfx-btn"),{childList:true});sound()},0)
  sound();render()
 }
 return {init,render,select}
})()
