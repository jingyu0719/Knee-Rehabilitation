import * as T from './vendor/three.module.min.js';
export function createDevice(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor(0,0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,3,-3,.1,80);camera.position.set(5,3.4,6);camera.lookAt(0,-.45,0);scene.add(new T.HemisphereLight(0xf9fff2,0x64776b,3));const key=new T.DirectionalLight(0xfffcf0,4);key.position.set(-3,8,5);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-5;key.shadow.camera.right=5;key.shadow.camera.top=5;key.shadow.camera.bottom=-5;key.shadow.bias=-.0005;scene.add(key);const fill=new T.DirectionalLight(0xcbdad7,2);fill.position.set(5,2,-3);scene.add(fill);
 const metal=new T.MeshStandardMaterial({color:0xadb9b4,metalness:.52,roughness:.35}),dark=new T.MeshStandardMaterial({color:0x40534c,metalness:.6,roughness:.4}),pad=new T.MeshStandardMaterial({color:0x7f9c87,metalness:.02,roughness:.82}),strap=new T.MeshStandardMaterial({color:0xb8c6b6,roughness:.83}),bolt=new T.MeshStandardMaterial({color:0x687970,metalness:.8,roughness:.24});
 const root=new T.Group();scene.add(root);
 function mesh(g,mat,parent,x=0,y=0,z=0){let m=new T.Mesh(g,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
 function box(p,w,h,d,x,y,z,m=metal){return mesh(new T.BoxGeometry(w,h,d),m,p,x,y,z)}
 function cyl(p,r,h,x,y,z,m=bolt){let o=mesh(new T.CylinderGeometry(r,r,h,36),m,p,x,y,z);o.rotation.z=Math.PI/2;return o}
 function trough(p,r,thick,len,z,y,mat){let sh=new T.Shape();sh.absarc(0,0,r,Math.PI,2*Math.PI,false);sh.lineTo(r-thick,0);sh.absarc(0,0,r-thick,0,-Math.PI,true);sh.closePath();return mesh(new T.ExtrudeGeometry(sh,{depth:len,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:2,steps:1,curveSegments:40}),mat,p,0,y,z)}
 function band(p,r,z,mat){let sh=new T.Shape();sh.absarc(0,0,r,0,Math.PI,false);sh.lineTo(-r+.10,0);sh.absarc(0,0,r-.10,Math.PI,0,true);sh.closePath();let m=mesh(new T.ExtrudeGeometry(sh,{depth:.16,bevelEnabled:true,bevelSize:.025,bevelThickness:.02,bevelSegments:2,curveSegments:32}),mat,p,0,-.05,z);m.scale.y=.58;return m}
 // Fixed thigh cradle, pneumatic liner, double straps, bilateral mounting brackets.
 trough(root,.94,.08,1.85,-2.05,0,metal);const thighAir=new T.Group();root.add(thighAir);trough(thighAir,.85,.14,1.65,-1.94,.02,pad);band(thighAir,.88,-1.65,strap);band(thighAir,.88,-.55,strap);
 for(let side of [-1,1]){let x=side*1.11;box(root,.13,.92,1.72,x,-.42,-.95);box(root,.58,.12,2.05,x,-.93,-.93);box(root,.18,.72,.42,x,-.2,-.04,dark);cyl(root,.36,.18,x,0,0,dark);cyl(root,.26,.22,x+side*.04,0,0,metal);cyl(root,.11,.25,x+side*.07,0,0,bolt);for(let z of [-1.55,-1.1,-.65]){cyl(root,.045,.145,x+side*.02,-.18,z,bolt);cyl(root,.045,.145,x+side*.02,-.59,z,bolt)}for(let j=0;j<8;j++){let a=j*Math.PI/4;cyl(root,.027,.25,x+side*.07,.22*Math.sin(a),.22*Math.cos(a),bolt)}}
 const calf=new T.Group();root.add(calf);for(let side of [-1,1]){box(calf,.12,.16,2.65,side*.77,-.18,1.28,dark);box(calf,.18,.12,1.55,side*.78,-.04,1.55,metal);cyl(calf,.20,.17,side*.91,0,.04,metal);box(calf,.13,.14,.8,side*.96,-.05,.42,metal)}
 const slide=new T.Group();calf.add(slide);trough(slide,.67,.065,1.55,.75,-.04,metal);box(slide,1.65,.13,.19,0,-.35,2.36,metal);box(slide,1.65,.13,.19,0,-.35,.72,metal);
 const calfAir=new T.Group();slide.add(calfAir);trough(calfAir,.60,.11,1.40,.81,-.01,pad);band(calfAir,.64,.96,strap);band(calfAir,.64,1.91,strap);
 for(let side of [-1,1])for(let z of [.85,1.12,1.39,1.66,1.93,2.20])cyl(slide,.025,.2,side*.78,-.02,z,bolt);
 const ghost=calf.clone(true);ghost.traverse(o=>{if(o.isMesh){o.material=new T.MeshBasicMaterial({color:0x87a371,transparent:true,opacity:.12,depthWrite:false});o.castShadow=false;o.receiveShadow=false}});root.add(ghost);
 const floor=mesh(new T.PlaneGeometry(200,200),new T.ShadowMaterial({opacity:.045}),scene,0,-3.2,0);floor.rotation.x=-Math.PI/2;key.shadow.radius=5;
 let lastW=0,lastH=0;
 function project(v){let p=v.clone().project(camera);return [(p.x*.5+.5)*900,(-p.y*.5+.5)*470]}
 function loc(group,v){return project(group.localToWorld(new T.Vector3(...v)))}
 function update(angle,travel,thigh,calfInflation,target=angle){let w=canvas.clientWidth,h=canvas.clientHeight;if(w!==lastW||h!==lastH){lastW=w;lastH=h;renderer.setSize(w,h,false);let size=5.1;camera.left=-size*w/h/2;camera.right=size*w/h/2;camera.top=size/2;camera.bottom=-size/2;camera.updateProjectionMatrix()}
 calf.rotation.x=angle*Math.PI/180;ghost.rotation.x=target*Math.PI/180;ghost.visible=Math.abs(angle-target)>1;slide.position.z=travel*.013;thighAir.scale.set(1,.66+.34*thigh,1);calfAir.scale.set(1,.66+.34*calfInflation,1);scene.updateMatrixWorld(true);renderer.render(scene,camera);
 return {thigh:loc(root,[0,.36,-1.25]),joint:loc(root,[1.13,0,0]),calf:loc(slide,[.0,.15,1.5]),travel:loc(slide,[.8,-.1,2.2]),arc:Array.from({length:25},(_,i)=>{let a=(8+i*3.7)*Math.PI/180;return loc(root,[1.4,-1.65*Math.sin(a),1.65*Math.cos(a)])})};}
 return {update,cameraView(v){camera.position.set(...(v==='side'?[7,1,0.8]:[5,3.4,6]));camera.lookAt(0,-.45,0)},dispose(){renderer.dispose()},calf,thighAir,slide};
}
