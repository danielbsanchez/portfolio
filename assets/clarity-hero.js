// Optional WebGL enhancement. Static SVG remains available on failure.
const stage=document.querySelector('.clarity-stage');
if(stage && !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData){
  init().catch(()=>{stage.classList.remove('ready')});
}
async function init(){
 const T=await import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js');
 const scene=new T.Scene();
 const camera=new T.PerspectiveCamera(36,1,.1,100);
 camera.position.set(7,5.5,10);camera.lookAt(0,0,0);
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setClearColor(0,0);renderer.setPixelRatio(Math.min(devicePixelRatio,matchMedia('(pointer:coarse)').matches?1.35:1.8));
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;
 renderer.domElement.setAttribute('aria-hidden','true');stage.append(renderer.domElement);
 scene.add(new T.HemisphereLight(0xc5d8ff,0x27201a,2.1));
 const key=new T.DirectionalLight(0xffe1c6,3.4);key.position.set(-4,8,5);scene.add(key);
 const rim=new T.DirectionalLight(0x789acb,2.8);rim.position.set(5,2,-5);scene.add(rim);
 const group=new T.Group();scene.add(group);
 const geometry=new T.BoxGeometry(.78,.78,.78);
 const materials=[0x343b47,0x626b79,0x202631,0x9ca4af].map(color=>new T.MeshStandardMaterial({color,metalness:.58,roughness:.32}));
 const orange=new T.MeshStandardMaterial({color:0xff9955,emissive:0xff6920,emissiveIntensity:.32,metalness:.2,roughness:.32});
 const edgeGeo=new T.EdgesGeometry(geometry),edgeMat=new T.LineBasicMaterial({color:0x9ba8bc,transparent:true,opacity:.23});
 const blocks=[];
 for(let y=0;y<3;y++)for(let x=0;x<3;x++)for(let z=0;z<3;z++){
  if(x===1&&y===1&&z===1)continue;
  const i=blocks.length,mesh=new T.Mesh(geometry,materials[(x+y*2+z)%4]);
  mesh.add(new T.LineSegments(edgeGeo,edgeMat));
  const end=new T.Vector3((x-1)*.91,(y-1)*.91,(z-1)*.91);
  const start=end.clone().multiplyScalar(1.6).add(new T.Vector3(Math.sin(i*2.4)*.48,Math.cos(i*1.7)*.42,Math.sin(i*1.2)*.4));
  group.add(mesh);blocks.push({mesh,start,end,angle:Math.sin(i*1.7)*.7});
 }
 const core=new T.Mesh(new T.SphereGeometry(.34,32,20),orange);group.add(core);
 const ringMat=new T.LineBasicMaterial({color:0xff9955,transparent:true,opacity:.38});
 for(let i=0;i<3;i++){const pts=[];for(let j=0;j<=100;j++){const a=j/100*Math.PI*2;pts.push(new T.Vector3(Math.cos(a)*2.45,0,Math.sin(a)*2.45))}const ring=new T.Line(new T.BufferGeometry().setFromPoints(pts),ringMat);ring.rotation.x=i*Math.PI/3;ring.rotation.z=i*.35;group.add(ring)}
 let visible=true,raf=0,px=0,py=0,tx=0,ty=0,progress=0,last=0;
 const hero=stage.closest('.hero');
 function resize(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.render(scene,camera)}
 function frame(t){raf=0;if(!visible||document.hidden)return;const dt=Math.min((t-last)/1000||.016,.05);last=t;
  const rect=hero.getBoundingClientRect();const target=Math.max(0,Math.min(1,-rect.top/(rect.height*.65)));
  progress+=(target-progress)*Math.min(1,dt*5);px+=(tx-px)*dt*4;py+=(ty-py)*dt*4;
  const eased=progress*progress*(3-2*progress);
  blocks.forEach(({mesh,start,end,angle},i)=>{mesh.position.lerpVectors(start,end,eased);mesh.position.y+=Math.sin(t*.00065+i)*.075*(1-eased);mesh.rotation.set(angle*(1-eased),angle*.7*(1-eased),angle*.4*(1-eased))});
  group.rotation.y=t*.00012+px*.23;group.rotation.x=py*.13;
  renderer.render(scene,camera);raf=requestAnimationFrame(frame)
 }
 function wake(){if(!raf&&visible&&!document.hidden){last=performance.now();raf=requestAnimationFrame(frame)}}
 function sleep(){cancelAnimationFrame(raf);raf=0}
 if(matchMedia('(pointer:fine)').matches){hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();tx=(e.clientX-r.left)/r.width*2-1;ty=(e.clientY-r.top)/r.height*2-1},{passive:true});hero.addEventListener('pointerleave',()=>{tx=ty=0})}
 new ResizeObserver(resize).observe(stage);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;visible?wake():sleep()},{rootMargin:'50px'}).observe(stage);
 document.addEventListener('visibilitychange',()=>document.hidden?sleep():wake());
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();sleep();stage.classList.remove('ready')});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{resize();stage.classList.add('ready');wake()});
 resize();stage.classList.add('ready');wake();
}
