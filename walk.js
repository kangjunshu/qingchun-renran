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
 const light=new T.MeshBasicMaterial({color:0xfff6da}),sea=new T.MeshBasicMaterial({color:0x268cc8})
 obj(0,-13,0,500,1,500,sea);obj(27,-12.56,0,65,1.12,101,0x638866);obj(22,-12,0,66,1,90,0x70ab78)
 obj(22,-11.41,26,64,.075,4,0x526277)
 for(let x=-10;x<55;x+=1.8)obj(x,-11.36,26,.94,.04,.09,0xfff6de)
 obj(-9.4,-11.24,.2,2,.1,89,0xe8d9c1)
 for(let x of [-10.46,-8.32])obj(x,-11.12,0,.16,.32,89,0xaba69e)
 for(let k=0;k<26;k++){
 let x=-11.5-Math.random()*80,z=Math.random()*105-46
 obj(x,-12.28,z,.7,.24,1.68,0xfff0d8);obj(x,-11.78,z,.057,1.23,.057,0x363a47);obj(x+.14,-11.65,z,.25,.62,.052,0xffedcb)
 }
 for(let j=0;j<60;j++){
 let x=j-6;obj(x,-11.43,34,.05,.04,12,0xeed3b7)}
 for(let i=0;i<60;i++){
 let h=3+Math.random()*17,x=Math.random()*65-26,z=-50-Math.random()*34;obj(x,-12+h/2,z,4,h,5,0xece6d9)
 for(let j=1;j<h/2;j++)obj(x,-12+j*2,z+2.52,3.6,.8,.15,0x6d93b0)
 obj(-20-Math.random()*50,-12,Math.random()*80-40,2,.04,.1,light)
 }
 for(let k=0;k<4;k++){let x=12+k*10;obj(x,-6,0,8,13,38,0xf9e8c4);for(let j=0;j<4;j++)obj(x-4,-1-j*2.9,0,.1,1.5,36,0x467e99)}
 obj(5,-12,-68,78,1,45,0x91b8a6);let clouds=[]
 for(let i=0;i<22;i++)clouds.push(obj(Math.random()*56-28,10+Math.random()*10,Math.random()*27+18,4,1.6,3,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.075,depthWrite:false}),ball))
 const leaves=[]
 for(let i=0;i<18;i++){
 let z=22-i*2.4;obj(-6,-6,z,.35,10,.35,0x76583d)
 for(let j=0;j<6;j++)leaves.push(obj(-6+Math.random()*3,-2.5+Math.random()*3.2,z+Math.random(),1.5,1.8,1.4,[0x368675,0x73aa46,0xa6cb58][j%3],ball))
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
 // The same seaside panorama appears outside the studio and through the school windows.
 const panorama=new T.TextureLoader().load('coast.png');panorama.colorSpace=T.SRGBColorSpace;panorama.repeat.set(.364,.395);panorama.offset.set(.632,.602)
 const back=new T.MeshBasicMaterial({map:panorama,fog:false,side:T.DoubleSide})
 const sky=new T.Mesh(new T.CylinderGeometry(119,119,136,96,1,true,0,Math.PI*2),back)
 sky.position.y=-19;scene.add(sky)
 // Repeat the view as mirrored arcs around the coast.
 let uv=sky.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,1-Math.abs(uv.getX(i)*4%2-1))
 
 const glazing=new T.MeshPhongMaterial({color:0x6299b2,shininess:42})
 const trim=0x25556a
 for(let j=0;j<8;j++){
 let z=14-4*j
 obj(1.785,.12,z,.063,.16,4,trim);obj(1.803,1.18,z,.24,.086,3.38,cream)
 for(let k of [-1.54,1.54])obj(1.782,2,z+k,.08,1.66,.066,trim)
 for(let h of [1.26,2.45,2.76])obj(1.778,h,z,.061,.051,3.13,trim)
 for(let k=-1;k<2;k++)obj(1.772,2.14,z+k+.15,.025,.025,.22,0xcadce4)
 obj(1.77,2.45,z-1.82,.45,.235,.052,label(j===6?'广播站':'30'+(j+1),'#224860','white'))
 obj(-1.94,3.26,z-.66,.036,.036,1.63,brassTone())
 for(let j=0;j<7;j++)obj(-1.95,3.29,z-.2*j,.024,.1,.034,0xe5ad65)
 for(let k=0;k<9;k++)obj(-1.95,.46,z+k*.44,.035,.64,.035,trim)
 for(let k=-1;k<=1;k++)obj(k,.006,z,.012,.007,4,0x57798b)
 for(let k of [-1,1])obj(k*1.39,3.474,z,.043,.033,4,trim)
 if(j%2===1){
 obj(-1.48,.227,z,.473,.444,.449,0xbb6f48);obj(-1.48,.449,z,.51,.072,.496,0xf4ab6d)
 for(let i=0;i<18;i++){let a=i*2.4;const leaf=obj(-1.48+.179*Math.sin(a),.69+Math.random()*.24,z+.15*Math.cos(a),.084,.372,.085,i%2?0x377451:0x76b048,ball);leaf.rotation.z=-.81*Math.sin(a);leaf.rotation.x=.8*Math.cos(a)}
 }}
 function brassTone(){return 0xcc9350}
 for(let h of [.15,1.28,2.68,2.94])obj(.9,h,.085,1.78,.075,.042,0x713929,cube,door)
 for(let x of [.088,1.712])obj(x,1.48,.085,.09,2.94,.068,0x713929,cube,door)
 for(let i=0;i<13;i++)obj(.23+i*.11,.728,.071,.096,.982,.033,i%2?0x99532d:0x9f562d,cube,door)
 for(let i=0;i<7;i++)obj(.9,.505+i*.065,.11,.84,.042,.045,0x512f21,cube,door)
 for(let x of [.3,1.5])obj(x,2,.096,.031,1.19,.029,0xe9bc83,cube,door)
 obj(1.691,1.073,.109,.124,.37,.04,0x3c3943,cube,door)
 obj(1.596,1.133,.175,.381,.069,.092,0xeac780,cube,door)
 obj(.9,2.432,.091,1.39,.197,.028,0x9fbfca,cube,door)
 obj(-1.47,1.79,-10.895,.8,1.04,.048,0x794e43)
 obj(-1.47,1.79,-10.856,.728,.96,.035,0xffefd9)
 obj(-1.47,2.14,-10.82,.634,.172,.025,label('夏 日 征 稿','#167886','white'))
 for(let j=0;j<8;j++)obj(-1.49,1.938-j*.071,-10.825,.48+.057*Math.sin(j),.014,.011,trim)
 for(let i=0;i<4;i++){
 let x=12+i*10
 for(let j=0;j<4;j++){let y=-.84-j*2.91
 obj(x,y,19.07,7.69,1.61,.18,glazing);obj(x,y-.83,19.12,8,.19,.51,cream)
 for(let k=0;k<8;k++)obj(x-3.57+k,y,19.21,.11,1.69,.22,cream)
 for(let k=0;k<15;k++)obj(x-4.07,y,k*2.46-17,.18,1.68,.16,cream)}
 obj(x,.76,0,8.43,.2,38.44,cream)
 for(let side of [-1,1]){obj(x+4.03*side,1.07,0,.19,.55,38,0xc9d3d4);obj(x,1.07,18.98*side,8,.55,.23,0xc9d3d4)}
 for(let j=0;j<4;j++)for(let k=0;k<4;k++)obj(x-2.48+j*1.66,.97,3.3+k*2.02,1.55,.16,1.96,0x41637d).rotation.x=.07
 for(let k=-1;k<=1;k++)obj(x,1.07,k*13,2.6,.68,3.3,0x82a2b2)
 }
 for(let z=-16;z<16;z+=4){
 obj(2.04,-4,z+2,8,.27,4,0xe7d6b1);obj(2.04,-8,z+2,8,.27,4,0xe7d6b1)
 for(let j=0;j<3;j++){let y=-1.52-j*4;obj(6.02,y,z+2,.15,1.89,3.37,glazing);obj(-2.01,y,z,.26,4,.31,cream)}
 }
 for(let h=0;h<3;h++){let y=-1.84-h*3.86;obj(2,y,16.03,7.47,1.93,.1,glazing);for(let x=-1.5;x<6;x+=1.25)obj(x,y,16.12,.09,2.03,.15,cream)}
 for(let j=0;j<420;j++){
 let x=-11-Math.random()*52,z=Math.random()*93-46
 obj(x,-12.475,z,Math.random()*.72+.08,.01,.051,light)}
 const still=scene.children.filter(o=>o.geometry===cube&&!shadows.includes(o)&&!o.material.map)
 scene.updateMatrixWorld(true)
 for(let mat of new Set(still.map(o=>o.material))){let items=still.filter(o=>o.material===mat);if(items.length<4)continue
 let b=new T.InstancedMesh(cube,mat,items.length);items.forEach((o,i)=>{b.setMatrixAt(i,o.matrixWorld);scene.remove(o)});scene.add(b)}
 const dust=new T.BufferGeometry();dust.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:1500},(_,i)=>(Math.random()-(i%3===1?0:.5))*[4,3.4,28][i%3]),3));let dots=new T.Points(dust,new T.PointsMaterial({color:0xfff3bd,size:.025}));scene.add(dots)
 const initialZ=shadows.map(a=>a.position.z);let glide=0;let id,clock=performance.now(),u=0,v=0
 function draw(now){
 const t=now/1000;u+=(mx-u)*.075;v+=(my-v)*.075
 glide+=(pos-glide)*.16;let f=Math.min(1,(now-clock)/6800),s=f*f*(3-2*f),z=14+36*(1-s)-22.59*glide-4*opening
 cam.position.set(-10*(1-s)+u*.26,1.54+32*Math.pow(1-s,1.38)+Math.sin(pos*86)*.035,z)
 sky.position.y=-10-18*(1-s);cam.lookAt(u*.92,1.62+glide*.61-v*.35,-16+22*(1-s));cam.rotation.z=.05*(1-s)
 clouds.forEach(a=>a.visible=f<.93)
 door.rotation.y=opening*1.55;sun.position.z=-6+u*5
 dots.position.set(u*.3,Math.sin(t)*.15,t%4*.1)
 shadows.forEach((a,i)=>a.position.z=initialZ[i]+Math.sin(t+i*.01)*.055+u*.2)
 leaves.forEach((a,i)=>a.rotation.z=.12*Math.sin(t+i))
 curtains.forEach((a,i)=>{for(let k=0;k<a.count;k++){let x=a.getX(k),h=(1.44-a.getY(k))/2.88;a.setZ(k,.085*Math.cos(x*22)+h*h*(.66+.39*Math.sin(t*2-h*4+i+x*2)))}a.needsUpdate=true})
 r.render(scene,cam);if(f===1)landed=true;id=requestAnimationFrame(draw)}
 draw(clock);return ()=>{cancelAnimationFrame(id);window.removeEventListener('resize',resize);scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});r.dispose();host.replaceChildren()}
}
