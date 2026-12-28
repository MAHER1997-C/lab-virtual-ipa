const fs=require("fs"),assert=require('assert'),THREE=require('three')
const file=fs.readdirSync('sd').find(f=>f.endsWith('tumbuhan_siklus_hidup.html'))
const h=fs.readFileSync('sd/'+file,'utf8'),old=require('child_process').execFileSync('git',['show','2b416476a73d5f5ebc3a2d47f4d91587256883f3:sd/'+file],{encoding:'utf8'})
const extract=s=>s.slice(s.indexOf('const MODULES_DATA'),s.indexOf('let scene,'))
assert(extract(h).length>10000);assert.equal(extract(h),extract(old))
const window={},document={},requestAnimationFrame=()=>{},html=[...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).sort((a,b)=>b.length-a.length)[0]
let innerWidth,innerHeight
eval(html+'\n'+fs.readFileSync('sd/assets/botani.js','utf8')+'\n'+`
scene=new THREE.Scene()
buildModuleTumbuhan();buildModuleMetamorfosis();buildModulePiramida();botani();alami()
assert.equal(interactiveMeshes.tumbuhan.filter(o=>o.geometry.type==='BufferGeometry'&&o.userData.itemId==='daun').length,4)
scene.traverse(o=>{if(o.isMesh)assert(o.geometry.attributes.position.array.every(Number.isFinite))})
for(const key of Object.keys(MODULES_DATA)){
 currentModuleKey=key
 const data=MODULES_DATA[key]
 console.log(key,data.items.length,'pins',interactiveMeshes[key].length,'meshes')
 for(const i of data.items)assert(interactiveMeshes[key].some(o=>o.userData.itemId===i.id),i.id)
 for(const [w,h,top,bottom,extra] of [[375,812,115,134,142],[1280,720,76,92,0],[844,390,108,84,0]]){
  innerWidth=w;innerHeight=h
  for(const stretch of [0,1]){
   mod3Refs.explodeFactor=stretch
   Object.assign(bingkai,{top,bottom,extra:key==='piramida'?extra:0,zoom:0})
   camera=new THREE.PerspectiveCamera(44,w/h,.1,120)
   camera.position.copy(data.defaultCamera.pos);camera.lookAt(data.defaultCamera.target);camera.updateMatrixWorld();bingkaiKamera(.016)
   for(const i of data.items){
    const v=getDynamicItemPos(i).project(camera),x=(v.x+1)*w/2,y=(1-v.y)*h/2
    assert(x>=17&&x<=w-17&&y>=top&&y<=h-bottom-bingkai.extra,i.id)
    assert(v.clone().unproject(camera).distanceTo(getDynamicItemPos(i))<1e-8)
   }
  }
 }
}

renderer={render(){scene.updateMatrixWorld()}}
controls={target:new THREE.Vector3(),update(){camera.lookAt(this.target);camera.updateMatrixWorld()}}
clock.getDelta=()=>1/60
for (const key of Object.keys(MODULES_DATA)){
 currentModuleKey=key
 for (const item of MODULES_DATA[key].items){
  selectedItemId=item.id
  const target=getDynamicItemPos(item)
  Object.assign(cameraAnim,{startPos:camera.position.clone(),startTarget:controls.target.clone(),endPos:target.clone().add(item.camOffset),endTarget:target,progress:0,active:true})
  for(let j=0;j<50;j++)animate()
  assert(!cameraAnim.active&&controls.target.distanceTo(target)<1e-6)
  assert(camera.projectionMatrix.elements.every(Number.isFinite))
  scene.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
 }
 const before=animTime
 isPlaying=false;animate();assert.equal(animTime,before);isPlaying=true
}
console.log("Camera focus and pause OK")
`)
