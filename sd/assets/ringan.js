// Jalur CPU untuk perangkat tanpa WebGL. Proyeksi, objek, pin dan interaksi tetap sama.
function buatRenderer(){
 const canvas=document.createElement('canvas'),opt={antialias:true,alpha:true,powerPreference:'high-performance'}
 const gl=canvas.getContext('webgl2',opt)||canvas.getContext('webgl',opt)
 if(gl)return new THREE.WebGLRenderer({...opt,canvas,context:gl})
 const ctx=canvas.getContext('2d'),T=THREE,cache=new WeakMap()
 let w,h,img,depth,last=-1
 function size(x,y){
  const scale=Math.min(1,Math.sqrt(580000/(x*y)))
  w=canvas.width=Math.round(x*scale);h=canvas.height=Math.round(y*scale)
  canvas.style.width=x+'px';canvas.style.height=y+'px'
  img=ctx.createImageData(w,h);depth=new Float32Array(w*h)
 }
 function draw(o,mat){
  const m=o.material
  if(!m.color||!m.visible||o.isInstancedMesh||m.opacity<.08)return
  let g=o.geometry
  if(g.type==='SphereGeometry'&&g.parameters.widthSegments>10){
   if(!cache.has(g))cache.set(g,new T.SphereGeometry(g.parameters.radius,10,8))
   g=cache.get(g)
  }
  const p=g.attributes.position,n=g.attributes.normal,idx=g.index?.array
  if(!p||!n)return
  const points=new Float32Array(p.count*4),normal=new T.Matrix3().getNormalMatrix(o.matrixWorld)
  const v=new T.Vector3()
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(mat)
   points[i*4]=(v.x+1)*w*.5;points[i*4+1]=(1-v.y)*h*.5;points[i*4+2]=v.z
   v.fromBufferAttribute(n,i).applyNormalMatrix(normal)
   points[i*4+3]=m.isMeshBasicMaterial?1:.66+.48*Math.max(0,.42*v.x+.82*v.y+.36*v.z)
  }
  const data=img.data,c=m.color,a=m.opacity
  for(let i=0;i<(idx?idx.length:p.count);i+=3){
   const A=4*(idx?idx[i]:i),B=4*(idx?idx[i+1]:i+1),C=4*(idx?idx[i+2]:i+2)
   const x=points[A],y=points[A+1],x1=points[B],y1=points[B+1],x2=points[C],y2=points[C+1]
   const area=(x1-x)*(y2-y)-(x2-x)*(y1-y)
   if(Math.abs(area)<.025||area>0&&m.side===T.FrontSide)continue
   const l=Math.max(0,Math.ceil(Math.min(x,x1,x2))),r=Math.min(w-1,Math.max(x,x1,x2))
   const t=Math.max(0,Math.ceil(Math.min(y,y1,y2))),b=Math.min(h-1,Math.max(y,y1,y2))
   for(let j=t;j<=b;j++)for(let k=l;k<=r;k++){
    const u=((k-x)*(y2-y)-(j-y)*(x2-x))/area,v=((j-y)*(x1-x)-(k-x)*(y1-y))/area,s=1-u-v
    if(u<0||v<0||s<0)continue
    const z=s*points[A+2]+u*points[B+2]+v*points[C+2],q=j*w+k
    if(z< -1||z>=depth[q])continue
    depth[q]=z
    const grain=o.userData.natural?.68+.35*((Math.imul(q^(q>>>7),2654435761)>>>23)/512):1
    const light=255*grain*(points[A+3]*s+points[B+3]*u+points[C+3]*v)
    const d=q*4,alpha=a+(1-a)*data[d+3]/255,f=a/alpha
    data[d]=data[d]*(1-f)+light*c.r*f
    data[d+1]=data[d+1]*(1-f)+light*c.g*f
    data[d+2]=data[d+2]*(1-f)+light*c.b*f
    data[d+3]=255*alpha
   }
  }
 }
 function render(scene,cam){
  scene.updateMatrixWorld();cam.updateMatrixWorld()
  if(performance.now()-last<40)return
  last=performance.now()
  const vp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),mat=new T.Matrix4(),glass=[]
  img.data.fill(0);depth.fill(1)
  scene.traverseVisible(o=>{
   if(!o.isMesh)return
   if(o.material.transparent)glass.push(o)
   else draw(o,mat.multiplyMatrices(vp,o.matrixWorld))
  })
  glass.sort((a,b)=>b.material.opacity-a.material.opacity).forEach(o=>draw(o,mat.multiplyMatrices(vp,o.matrixWorld)))
  ctx.putImageData(img,0,0)
 }
 document.body.dataset.renderer='cpu'
 return {domElement:canvas,setSize:size,shadowMap:{},setPixelRatio(){},render}
}
