// Optional WebGL enhancement. Static SVG remains available on failure.
const stage=document.querySelector('.clarity-stage');
if(stage && !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData){
  init().catch(()=>{stage.classList.remove('ready');const button=stage.parentElement.querySelector('.clarity-control');if(button)button.hidden=true});
}
async function init(){
 const T=await import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js');
 const scene=new T.Scene();
 const camera=new T.PerspectiveCamera(36,1,.1,100);
 camera.position.set(6,4.5,8.5);camera.lookAt(0,0,0);
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:matchMedia('(pointer:coarse)').matches?'low-power':'high-performance'});
 renderer.setClearColor(0,0);const mobile=matchMedia('(pointer:coarse)').matches;renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio,mobile?1:2),mobile?2:3));renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;
 renderer.domElement.setAttribute('aria-hidden','true');stage.append(renderer.domElement);
 scene.add(new T.HemisphereLight(0xc5d8ff,0x27201a,2.1));
 const key=new T.DirectionalLight(0xffe1c6,3.4);key.position.set(-4,8,5);scene.add(key);
 const rim=new T.DirectionalLight(0x789acb,2.8);rim.position.set(5,2,-5);scene.add(rim);
 const group=new T.Group();scene.add(group);
 const glow=new T.PointLight(0xff7938,12,7,2);group.add(glow);
 // Rounded edges catch light without changing the overall cube silhouette.
 const geometry=new T.BoxGeometry(.78,.78,.78,8,8,8);
 const pos=geometry.attributes.position;const half=.39,bevel=.025;
 const v=new T.Vector3(),inner=new T.Vector3();
 for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i);inner.copy(v).clampScalar(-half+bevel,half-bevel);v.sub(inner).normalize().multiplyScalar(bevel).add(inner);pos.setXYZ(i,v.x,v.y,v.z)}
 geometry.computeVertexNormals();
 const materials=[0x343b47,0x626b79,0x202631,0x9ca4af].map(color=>new T.MeshStandardMaterial({color,metalness:.38,roughness:.28}));
 const orange=new T.MeshStandardMaterial({color:0xff9955,emissive:0xff6920,emissiveIntensity:.32,metalness:.2,roughness:.32});
 const edgeGeo=new T.EdgesGeometry(geometry),edgeMat=new T.LineBasicMaterial({color:0x9ba8bc,transparent:true,opacity:.10});
 const blocks=[];
 for(let y=0;y<3;y++)for(let x=0;x<3;x++)for(let z=0;z<3;z++){
  if(x===1&&y===1&&z===1)continue;
  const i=blocks.length,mesh=new T.Mesh(geometry,materials[(x+y*2+z)%4]);
  mesh.add(new T.LineSegments(edgeGeo,edgeMat));
  const end=new T.Vector3((x-1)*1.02,(y-1)*1.02,(z-1)*1.02);
  const start=end.clone().multiplyScalar(1.6).add(new T.Vector3(Math.sin(i*2.4)*.48,Math.cos(i*1.7)*.42,Math.sin(i*1.2)*.4));
  group.add(mesh);blocks.push({mesh,start,end,angle:Math.sin(i*1.7)*.7});
 }
 const core=new T.Mesh(new T.SphereGeometry(.34,64,48),orange);group.add(core);
 const ringMat=new T.LineBasicMaterial({color:0xff9955,transparent:true,opacity:.38});
 for(let i=0;i<3;i++){const pts=[];for(let j=0;j<=240;j++){const a=j/240*Math.PI*2;pts.push(new T.Vector3(Math.cos(a)*2.45,0,Math.sin(a)*2.45))}const ring=new T.Line(new T.BufferGeometry().setFromPoints(pts),ringMat);ring.rotation.x=i*Math.PI/3;ring.rotation.z=i*.35;group.add(ring)}
 const linksGeo=new T.BufferGeometry();
 const positions=new Float32Array(blocks.length*6);
 linksGeo.setAttribute('position',new T.BufferAttribute(positions,3));
 const linksMat=new T.LineBasicMaterial({color:0xff9955,transparent:true,opacity:.15});
 const links=new T.LineSegments(linksGeo,linksMat);links.frustumCulled=false;group.add(links);
 const rings=group.children.filter(o=>o.isLine&&!o.isLineSegments);
 const control=stage.parentElement.querySelector('.clarity-control');
 const status=stage.parentElement.querySelector('.clarity-status');
 let manual=null,visible=true,raf=0,px=0,py=0,tx=0,ty=0,progress=0,last=0,elapsed=0,phase=-1;
 if(control){control.hidden=false;control.addEventListener('click',()=>{manual=manual===null?progress<.8:!manual;control.setAttribute('aria-pressed',String(manual));control.textContent=manual?'Desconstruir estrutura':'Organizar estrutura';wake()})}
 function updateStatus(p){const next=p<.25?0:p<.8?1:2;if(next!==phase){phase=next;stage.dataset.phase=String(next);if(status)status.textContent=['01 / Complexidade','02 / Conexões','03 / Clareza'][next]}}
 const hero=stage.closest('.hero');
 function resize(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio,mobile?1:2),mobile?2:3,Math.sqrt(3000000/(w*h))));renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov= camera.aspect<1.15?40:36;camera.updateProjectionMatrix();renderer.render(scene,camera)}
 function frame(t){raf=0;if(!visible||document.hidden)return;const dt=Math.min((t-last)/1000||.016,.05);last=t;
  elapsed+=dt;
  const rect=hero.getBoundingClientRect();const sticky=hero.querySelector('.hero-grid');const top=parseFloat(getComputedStyle(sticky).top)||0;const travel=Math.max(1,rect.height-sticky.offsetHeight);const target=Math.max(0,Math.min(1,(top-rect.top)/travel));
  progress+=(target-progress)*Math.min(1,dt*12);px+=(tx-px)*dt*4;py+=(ty-py)*dt*4;
  const eased=progress*progress*(3-2*progress);updateStatus(progress);
  blocks.forEach(({mesh,start,end,angle},i)=>{const local=Math.max(0,Math.min(1,(eased-i*.009)/.775));const q=local*local*(3-2*local);mesh.position.lerpVectors(start,end,q);mesh.position.y+=Math.sin(elapsed*.65+i)*.075*(1-q);mesh.rotation.set(angle*(1-q),angle*.7*(1-q),angle*.4*(1-q));positions.set([0,0,0,mesh.position.x,mesh.position.y,mesh.position.z],i*6)});
  linksGeo.attributes.position.needsUpdate=true;linksMat.opacity=.08+Math.sin(eased*Math.PI)*.34;ringMat.opacity=.32*(1-eased)+.08; rings.forEach((ring,i)=>{ring.rotation.z=i*.35+elapsed*.035*(1-eased)});glow.intensity=8+eased*10;core.scale.setScalar(1+.1*Math.sin(elapsed*2)*(1-eased));
  group.rotation.y=.25+Math.sin(elapsed*.45)*.14*(1-eased)+eased*.42+px*.23;group.rotation.x=py*.13;
  renderer.render(scene,camera);raf=requestAnimationFrame(frame)
 }
 function wake(){if(!raf&&visible&&!document.hidden){last=performance.now();raf=requestAnimationFrame(frame)}}
 function sleep(){cancelAnimationFrame(raf);raf=0}
 if(matchMedia('(pointer:fine)').matches){hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();tx=(e.clientX-r.left)/r.width*2-1;ty=(e.clientY-r.top)/r.height*2-1},{passive:true});hero.addEventListener('pointerleave',()=>{tx=ty=0})}
 new ResizeObserver(resize).observe(stage);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;visible?wake():sleep()},{rootMargin:'50px'}).observe(stage);
 document.addEventListener('visibilitychange',()=>document.hidden?sleep():wake());
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();sleep();stage.classList.remove('ready')});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{resize();stage.classList.add('ready');if(control)control.hidden=false;wake()});
 resize();stage.classList.add('ready');wake();
}
