function campus(host){
 const T=THREE, scene=new T.Scene(), cam=new T.PerspectiveCamera(66,1,.05,360), r=new T.WebGLRenderer({antialias:true})
 r.setPixelRatio(Math.min(1.6,devicePixelRatio));host.append(r.domElement)
 function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();r.setSize(innerWidth,innerHeight)}
 resize();window.addEventListener('resize',resize)
 scene.background=new T.Color(0x77cefa);scene.fog=new T.FogExp2(0xc9edff,.011)
 const sun=new T.DirectionalLight(0xffe3af,2.3);sun.position.set(-15,19,-6);scene.add(sun,new T.HemisphereLight(0xfffaff,0x92bbff,1.94))
 const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0),mats={}
 function obj(x,y,z,w,h,d,c,g=cube,parent=scene){
 let m=typeof c=='object'?c:(mats[c]??=new T.MeshLambertMaterial({color:c}))
 let a=new T.Mesh(g,m);a.position.set(x,y,z);a.scale.set(w,h,d);parent.add(a);return a}
 function label(txt,bg,fg){let c=document.createElement('canvas');c.width=512;c.height=148;let a=c.getContext('2d');a.fillStyle=bg;a.fillRect(0,0,512,148);a.fillStyle=fg;a.textAlign='center';a.font='bold 72px sans-serif';a.fillText(txt,256,102);let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map})}
 const light=new T.MeshBasicMaterial({color:0xfff6da}),sea=new T.MeshBasicMaterial({color:0x229ed3})
 obj(0,-13,0,500,1,500,sea);obj(22,-12,0,66,1,90,0x70ab78)
 for(let i=0;i<60;i++){
 let h=3+Math.random()*17;obj(Math.random()*65-26,-12+h/2,-50-Math.random()*34,4,h,5,0xd1dedd)
 obj(-20-Math.random()*50,-12,Math.random()*80-40,2,.04,.1,light)
 }
 for(let k=0;k<4;k++){let x=12+k*10;obj(x,-6,0,8,13,38,0xf9e8c4);for(let j=0;j<4;j++)obj(x-4,-1-j*2.9,0,.1,1.5,36,0x467e99)}
 obj(5,-12,-68,78,1,45,0x91b8a6);let clouds=[]
 for(let i=0;i<44;i++)clouds.push(obj(Math.random()*56-28,10+Math.random()*10,Math.random()*27+18,4,1.6,3,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.48,depthWrite:false}),ball))
 const leaves=[]
 for(let i=0;i<18;i++){
 let z=22-i*2.4;obj(-6,-6,z,.35,10,.35,0x76583d)
 for(let j=0;j<6;j++)leaves.push(obj(-6+Math.random()*3,-2+Math.random()*4,z+Math.random(),1.5,1.8,1.4,[0x368675,0x73aa46,0xa6cb58][j%3],ball))
 }
 const floor=0x94b7bf,wood=0xad6234,teal=0x246275,cream=0xffedce
 obj(2,-6.15,0,8,12,32,cream);obj(0,-.09,0,4,.17,32,floor);obj(2,3.6,0,8,.2,32,cream)
 obj(2,1.8,0,.15,3.6,32,cream);obj(1.9,.48,0,.12,.96,32,0x65a6a2)
 obj(-2,.36,0,.12,.72,32,cream);obj(-2,.78,0,.2,.08,32,teal)
 const curtains=[],shadows=[]
 for(let j=0;j<8;j++){
 let z=14-j*4
 obj(-2,1.8,z,.25,3.6,.3,cream);obj(0,3.42,z,4,.22,.38,cream)
 obj(0,3.42,z-2,1.4,.09,.32,light)
 obj(1.88,2,z,.06,1.53,3.15,teal);obj(1.84,2,z,.05,1.4,3,0x579ab0)
 for(let a=-1;a<=1;a++)obj(1.8,2,z+a,.05,1.45,.05,cream)
 for(let a=0;a<4;a++)obj(0,.001,z+a-2,4,.009,.012,0x638895)
 let beam=obj(0,.009,z,4.8,.008,2.45,new T.MeshBasicMaterial({color:0xffe7aa,transparent:true,opacity:.64}));beam.rotation.y=-.49;shadows.push(beam)
 for(let a=0;a<16;a++)shadows.push(obj(Math.random()*3-1.8,.018,z+Math.random()*2-1,.19,.004,.12,floor,ball))
 let g=new T.PlaneGeometry(1.28,2.88,16,20),cloth=new T.Mesh(g,new T.MeshBasicMaterial({color:0xfffdf4,side:T.DoubleSide,transparent:true,opacity:.78}))
 cloth.rotation.y=Math.PI/2;cloth.position.set(-1.81,1.96,z-.77);scene.add(cloth);curtains.push(g.attributes.position)
 }
 obj(0,1.8,-16,4,3.6,.18,teal);obj(-1.47,1.8,-11,1.15,3.6,.15,cream);obj(1.47,1.8,-11,1.15,3.6,.15,cream);obj(0,3.25,-11,2,.7,.15,cream)
 obj(0,3.18,-10.9,1.2,.34,.05,label('广 播 室','#126077','white'))
 let door=new T.Group();scene.add(door);door.position.set(-.9,0,-11)
 obj(.9,1.47,0,1.8,2.94,.1,wood,cube,door);obj(.9,2,.07,1.43,1.16,.04,0x7eb5c0,cube,door)
 obj(.9,2,.1,.94,.27,.04,label('试 音 中','#bc462f','white'),cube,door);obj(1.59,1.13,.14,.35,.065,.11,0xffcc6a,cube,door)
 obj(0,.83,-14,3,.2,1,wood);obj(0,1.22,-14,.95,.6,.13,0x0b334a);obj(-.77,1.23,-14,.06,.68,.06,teal);obj(-.77,1.6,-14,.16,.26,.16,0x283741,ball)
 const dust=new T.BufferGeometry();dust.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:1500},(_,i)=>(Math.random()-(i%3===1?0:.5))*[4,3.4,28][i%3]),3));let dots=new T.Points(dust,new T.PointsMaterial({color:0xfff3bd,size:.025}));scene.add(dots)
 const initialZ=shadows.map(a=>a.position.z);let id,clock=performance.now(),u=0,v=0
 function draw(now){
 const t=now/1000;u+=(mx-u)*.075;v+=(my-v)*.075
 let f=Math.min(1,(now-clock)/5600),s=f*f*(3-2*f),z=14+26*(1-s)-23.1*pos-4*opening
 cam.position.set(14*(1-s)+u*.32,1.54+32*(1-s)+Math.sin(pos*86)*.035,z)
 cam.lookAt(u*.92,1.62-v*.58,-16+22*(1-s));cam.rotation.z=.05*(1-s)
 clouds.forEach(a=>a.visible=f<.93)
 door.rotation.y=opening*1.55;sun.position.z=-6+u*5
 dots.position.set(u*.3,Math.sin(t)*.15,t%4*.1)
 shadows.forEach((a,i)=>a.position.z=initialZ[i]+Math.sin(t+i*.01)*.055+u*.2)
 leaves.forEach((a,i)=>a.rotation.z=.12*Math.sin(t+i))
 curtains.forEach((a,i)=>{for(let k=0;k<a.count;k++){let x=a.getX(k),h=(1.44-a.getY(k))/2.88;a.setZ(k,.085*Math.cos(x*22)+h*h*(.66+.39*Math.sin(t*2-h*4+i+x*2)))}a.needsUpdate=true})
 r.render(scene,cam);if(f===1)landed=true;id=requestAnimationFrame(draw)}
 draw(clock);return ()=>{cancelAnimationFrame(id);window.removeEventListener('resize',resize);scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});r.dispose();host.replaceChildren()}
}
