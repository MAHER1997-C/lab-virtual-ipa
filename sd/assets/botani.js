// Detail geometris menempel pada pivot asli. Tidak ada timer atau simulasi kedua.
function botani(){
 const T=THREE, V=T.Vector3
 function grid(n,m,point){
  const coords=[],indices=[],g=new T.BufferGeometry()
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   coords.push(...point(i/n,j/m))
   const a=i*(m+1)+j,b=a+m+1
   if(i<n&&j<m)indices.push(a,a+1,b,b,a+1,b+1)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  g.setIndex(indices);g.computeVertexNormals();return g
 }
 function material(color){return new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.56})}
 function add(parent,geometry,mat,key,id){
  const mesh=new T.Mesh(geometry,mat);mesh.castShadow=true;parent.add(mesh)
  if(id)registerClickable(mesh,key,id)
  return mesh
 }
 function replace(mesh,g){
  mesh.geometry=g;mesh.material.side=T.DoubleSide;mesh.scale.setScalar(1)
 }
 const plant=moduleGroups.tumbuhan,flower=mod1Refs.flowerGroup
 flower.rotation.x=.91
 const gold=material(0xffb024),vein=material(0x9dd763)
 const pip=new T.SphereGeometry(.026,7,5)
 for(let i=0;i<30;i++){
  const r=.162*Math.sqrt(i/30),a=i*2.4
  add(flower,pip,gold,'tumbuhan','bunga').position.set(r*Math.cos(a),.25-r*.32,r*Math.sin(a))
 }
 for(const p of flower.children){
  if(p.userData.itemId!=='bunga'||p.scale.x<1.19||p.geometry.type!=='SphereGeometry')continue
  const outer=p.scale.x>1.3,L=outer?1.03:.76
  replace(p,grid(22,12,(t,u)=>{
   const v=u*2-1,r=Math.pow(Math.sin(Math.PI*t),.57)
   return [(t-.46)*L,(outer?.16:.27)*t*t+.088*v*v*r+.017*Math.cos(v*10)*r,
    v*(outer?.339:.236)*r*(.58+.68*t)]
  }))
 }
 for(const leaf of [...interactiveMeshes.tumbuhan].filter(o=>o.userData.itemId==='daun'&&o.geometry.parameters.radius===.78)){
  const sign=Math.sign(leaf.parent.position.x),length=.78*leaf.scale.x,width=.78*leaf.scale.z
  const point=(t,u)=>{
   const v=u*2-1,r=Math.sin(t*Math.PI)
   return [sign*(2*t-1)*length,.086*r-.054*v*v*r+.024*Math.sin(t*7)*v,
    v*width*Math.pow(r,.8)*(1+.024*Math.sin(t*72))]
  }
  replace(leaf,grid(40,10,point))
  for(const dot of leaf.parent.children){
   if(dot.geometry?.parameters?.radius!==.032)continue
   const t=(1+dot.position.x*sign/length)/2
   dot.position.set(...point(t,.5+dot.position.z/(2*width)))
  }
  const rib=leaf.parent.children.find(o=>o.geometry?.type==='CylinderGeometry')
  if(rib)replace(rib,new T.TubeGeometry(new T.CatmullRomCurve3(
   Array.from({length:11},(_,i)=>{const [x,y]=point(i/10,.5);return new V(y-.055,-x,0)})),18,.014,6))

  for(let k=1;k<7;k++)for(const d of [-1,1]){
   const path=[0,.45,.9].map(v=>new V(...point(k*.12+.16*v,.5+d*v*.5)).add(new V(0,.006,0)))
   add(leaf,new T.TubeGeometry(new T.CatmullRomCurve3(path),6,.007,4),vein)
  }
  const base=leaf.parent.localToWorld(new V(-sign*length,0,0))
  add(plant,new T.TubeGeometry(new T.LineCurve3(new V(0,base.y-.18,0),base),6,.035,6),material(0x328342),'tumbuhan','daun')
 }
 // Rumput dalam satu draw call.
 const grass=new T.InstancedMesh(new T.ConeGeometry(1,1,5),material(0xffffff),420),obj=new T.Object3D()
 for(let i=0;i<420;i++){
  const h=.05+.13*Math.abs(Math.sin(i*37))
  obj.position.set(4.39*((i*.618034)%1-.5),.19+h*.43,3.2*((i*.41329)%1-.5))
  obj.scale.set(.028,h,.014);obj.rotation.set(.31*Math.cos(i),i,.4*Math.sin(i));obj.updateMatrix()
  grass.setMatrixAt(i,obj.matrix);grass.setColorAt(i,new T.Color([0x3b9039,0x94cb3e,0x58b242][i%3]))
 }
 plant.add(grass)
 // Pola sayap asli dibuat dari rusuk dan sel warna, ikut mengepak pada pivot lama.
 const ink=material(0x17213d),amber=material(0xff861d),yellow=material(0xffc942),cream=material(0xfff5dd)
 for(const [wing,s] of [[mod2Refs.wingLeft,-1],[mod2Refs.wingRight,1]]){
  for(const old of [...wing.children]){
   wing.remove(old)
   const list=interactiveMeshes.metamorfosis,i=list.indexOf(old)
   if(i>=0)list.splice(i,1)
  }
  for(const front of [true,false]){
   function point(t,u,dy=0){
    const a=front?-.18+u*1.07:-1.58+u*1.54
    const r=t*(front?.87+.29*u+.19*Math.sin(u*Math.PI):.51+.25*Math.sin(Math.PI*u)+.12*u+.018*Math.sin(32*u))
    return [s*(.024+r*Math.cos(a)),.09*r*r+.03*Math.sin(u*Math.PI)*t+(front?.025:0)+dy,.03+r*Math.sin(a)]
   }
   const panel=(g,m)=>add(wing,g,m,'metamorfosis','imago')
   panel(grid(14,44,point),ink)
   for(let i=0;i<7;i++){
    const u=(i+.5)/7
    panel(grid(12,6,(x,y)=>point(.12+x*(.69-.058*Math.sin(Math.PI*u)),u+(y-.5)*.127*Math.pow(Math.sin(Math.PI*x),.28),.006)),i%3?amber:yellow)
    panel(pip,cream).position.set(...point(.902,u,.004))
   }
  }
 }
 for(const seg of mod2Refs.caterpillarSegs.slice(1)){
  const r=seg.geometry.parameters.radius
  for(const s of [-1,1]){
   const spot=add(seg,pip,ink,'metamorfosis','larva')
   spot.position.set(s*r*.88,r*.45,0)
  }
 }
 // Lapisan tepi piramida dan bulu primer mengikuti animasi setiap tingkat.
 const colors=[0x20945c,0x94c73b,0xf18a35,0xd44242]
 mod3Refs.tierGroups.forEach((tier,i)=>{
  const block=tier.children[0],p=block.geometry.parameters
  block.material.color.setHex(colors[i])
  const r=p.radiusBottom||p.radius
  const rim=add(tier,new T.CylinderGeometry(r*.98,r*1.006,.056,4),material([0x14694d,0x5b912a,0xca5527,0x9b2c46][i]))
  rim.rotation.y=Math.PI/4;rim.position.y=.03
 })
 for(const [wing,s] of [[mod3Refs.eagleWingL,-1],[mod3Refs.eagleWingR,1]]){
  for(const m of wing.children){
   m.geometry=new T.SphereGeometry(1,16,10)
   m.scale.set(Math.abs(m.position.x)<.6?.432:.217,.062,.196)
  }
  for(let i=0;i<10;i++){
   const feather=add(wing,new T.SphereGeometry(1,14,8),material(i%2?0x623725:0x482b25),'piramida','konsumen3')
   feather.position.set(s*(.14+.096*i),-.022,-.167+.012*i)
   feather.scale.set(.089,.033,.231+.075*Math.sin(i*.4));feather.rotation.y=-s*i*.118
  }
 }
}

// Sisakan ruang untuk kontrol tanpa menggeser koordinat klik atau pin.
const bingkai={top:0,bottom:0,zoom:0,x:0,y:0}
function tataLayar(){
 const header=document.querySelector('header'),footer=document.querySelector('footer')
 const badge=document.getElementById('pyramid-status-badge')
 const measure=()=>{
  bingkai.top=header.getBoundingClientRect().bottom+8
  document.documentElement.style.setProperty("--head-end",bingkai.top+"px")
  bingkai.bottom=innerHeight-footer.getBoundingClientRect().top+10
  document.documentElement.style.setProperty('--dock-height',bingkai.bottom+'px')
  bingkai.quiz=document.getElementById('quiz-panel').offsetHeight
  bingkai.extra=innerWidth<800&&innerHeight>innerWidth?badge.offsetHeight:0
 }
 measure()
 if(window.ResizeObserver){
  const observer=new ResizeObserver(measure)
  for(const node of [header,footer,badge,document.getElementById('quiz-panel'),document.documentElement])observer.observe(node)
 }
 window.addEventListener('resize',measure)
}
function bingkaiKamera(dt){
 const b=bingkai,plant=currentModuleKey==='tumbuhan',cycle=currentModuleKey==='metamorfosis'
 const spread=mod3Refs.explodeFactor
 const f=selectedItemId?1:0
 const bottom=b.bottom+(f?0:b.extra||0)
 const top=b.top+(quizMode && innerHeight>550 ? b.quiz||0 : 0)+(document.body?.classList.contains("mandiri")&&innerWidth<1280&&innerHeight>550&&!quizMode?40:0)
 const space=Math.max(.2,1-(top+bottom)/innerHeight)
 const width=plant?7.65:cycle?8.56:7.36
 const height=plant?7.9:cycle?5.7:6.32+2.2*spread
 const frame=plant?8.8:cycle?8.14:8.62
 const zoom=f?Math.min(1,camera.aspect*2.05):Math.min(1.12,space*frame/height,camera.aspect*frame/width)
 const x=f?0:plant?.95:cycle?0:.87
 const y=f?0:plant?.09:cycle?-.15:.82+spread*1.04
 const k=b.zoom ? 1-Math.exp(-Math.min(dt,.08)*8):1
 b.zoom+=(zoom-b.zoom)*k
 b.x+=(2*x*zoom/(camera.aspect*frame)-b.x)*k
 b.y+=((top-bottom)/innerHeight+2*y*zoom/frame-b.y)*k
 camera.zoom=b.zoom;camera.updateProjectionMatrix()
 camera.projectionMatrix.elements[8]+=b.x
 camera.projectionMatrix.elements[9]+=b.y
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
}

// Bintik klorofil, serat mahkota dan butir tanah pada permukaan geometri.
function alami(){
 const T=THREE
 function warna(mesh,fn){
  const g=mesh.geometry,p=g.attributes.position,colors=[]
  for(let i=0;i<p.count;i++)colors.push(...fn(p.getX(i),p.getY(i),p.getZ(i),i))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));mesh.material.vertexColors=true
 }
 const plant=moduleGroups.tumbuhan
 for(const m of interactiveMeshes.tumbuhan){
  if(m.geometry.type!=='BufferGeometry')continue
  if(m.userData.itemId==='bunga')warna(m,(x,y,z)=>{
   const l=.65+.24*Math.sin(56*z+2*x)+.1*Math.cos(112*z)
   return [1,Math.max(.24,l+x*.55),Math.max(.26,l+.14+x*.39)]
  })
  if(m.userData.itemId==='daun')warna(m,(x,y,z)=>{
   const l=.71+.17*Math.cos(x*26+Math.abs(z)*19)+.075*Math.sin(z*71)
   return [l+.21,l,.48*l]
  })
 }
 for(const obj of interactiveMeshes.tumbuhan)if(obj.userData.itemId==='akar')obj.material.color.setHex(0xffc276)
 mod1Refs.sunMat.color.setHex(0xffeb95)
 for(const ray of mod1Refs.sunRaysGroup.children){
  ray.material=new T.MeshBasicMaterial({color:0xffed9b,transparent:true,opacity:.43,depthWrite:false})
  ray.scale.set(.25,1.7,.25)
 }
 const dirt=plant.children[0]
 dirt.geometry=new T.BoxGeometry(4.4,2.2,3.2,54,30,40)
 warna(dirt,(x,y,z,i)=>{
  const u=.8+.15*Math.sin(14*y+x+z)+.19*Math.sin(i*79.12)+.08*Math.cos(i*2)
  return [u*1.23,u*.95,u*.78]
 })
 const rock=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:1}),85)
 const point=new T.Object3D()
 for(let i=0;i<85;i++){
  const a=i*2.39996,r=.38+1.74*(i%23)/23,s=.027+.06*((i*13)%17)/17
  point.position.set(r*Math.cos(a),.204,r*.74*Math.sin(a));point.scale.set(1.25*s,.58*s,s);point.rotation.y=a;point.updateMatrix()
  rock.setMatrixAt(i,point.matrix);rock.setColorAt(i,new T.Color([0x907354,0xb19772,0x8d9070][i%3]))
 }
 plant.add(rock)
 const disc=moduleGroups.metamorfosis.children[1]
 disc.material.color.setHex(0x649542)
 const turf=plant.children[2]
 turf.material.color.setHex(0x649e36)
 // Vegetasi bertekstur. Distribusi tetap saat berpindah modul.
 const pixels=new Uint8Array(256*256*3)
 for(let i=0;i<65536;i++){
  const t=.5+.5*Math.sin(211.34*i)*Math.cos(i*.41)
  pixels.set([108+147*t,139+116*t,80+149*t],3*i)
 }
 const map=new T.DataTexture(pixels,256,256,T.RGBFormat)
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearFilter;map.needsUpdate=true
 for(const m of [turf,disc,dirt,moduleGroups.metamorfosis.children[0],...mod3Refs.tierGroups.map(t=>t.children[0])]){
  m.material.map=map;m.userData.natural=true
 }
 const ground=new T.PlaneGeometry(2,2)
 for(const [k,group] of Object.entries(moduleGroups)){
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 v;void main(){float s=1.-smoothstep(.12,.5,length(v-.5));gl_FragColor=vec4(.07,.09,.025,.43*s);}'})
  const floor=new T.Mesh(ground,mat);floor.rotation.x=-Math.PI/2
  floor.position.y=k==='tumbuhan'?-2.22:k==='metamorfosis'?-.48:-.04
  floor.scale.setScalar(k==='metamorfosis'?5.25:4.3);group.add(floor)
 }
}
