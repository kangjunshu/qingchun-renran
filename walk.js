document.getElementById('start')?.addEventListener('click',()=>{
 for(const src of ['horizon.png','grove.png']){
 const image=new Image();image.crossOrigin='anonymous';image.src=src
 }
},{once:true})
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
 // Infinite horizon. The sky and the specular path use the same world bearing.
 const horizon=new T.TextureLoader().load('horizon.png')
 const seaShader=new T.ShaderMaterial({
 uniforms:{view:{value:cam.matrixWorld},clock:{value:0},lens:{value:new T.Vector2()},pan:{value:horizon},ready:{value:0}},
 depthWrite:false,depthTest:false,
 vertexShader:`varying vec2 v;void main(){v=position.xy;gl_Position=vec4(v,1.,1.);}`,
 fragmentShader:`
 varying vec2 v;
 uniform mat4 view;
 uniform vec2 lens;
 uniform sampler2D pan;
 uniform float clock,ready;
 float hash(vec2 p){
 vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 vec3 d=normalize(mat3(view)*vec3(v*lens,-1.));
 float az=atan(d.x,-d.z),el=asin(d.y);
 vec2 uv=vec2(.68+az*.47,.203+el*1.18);
 uv.x=1.-abs(1.-abs(uv.x));
 vec3 sky=mix(vec3(.48,.8,1.),texture2D(pan,clamp(uv,.002,.998)).rgb,ready);
 vec3 col=sky;
 if(d.y<-.006){
 float distanceToSea=(cameraPosition.y+12.5)/max(.001,-d.y);
 vec2 p=cameraPosition.xz+d.xz*distanceToSea;
 float t=clock*.8;
 float a=noise(p*vec2(.11,.37)+vec2(.2,t*.32));
 float b=noise(p*vec2(.44,1.67)+vec2(a*.74,t*.74));
 float c=noise(p*vec2(1.22,4.5)+vec2(t*.4,-t+b));
 float detail=1.-smoothstep(58.,245.,distanceToSea);
 float wave=a*.36+b*.41+c*.23;
 float shore=smoothstep(-62.,-10.,p.x+3.*a);
 vec3 water=mix(vec3(.018,.40,.72),vec3(.018,.76,.8),shore*(.68+.32*a));
 water+=vec3(.18,.22,.19)*(wave-.48)*1.32;
 water+=vec3(.06,.16,.14)*smoothstep(.62,.8,wave)*detail;
 float glint=exp(-pow(abs(az+1.29)*2.7,2.));
 float sparkle=smoothstep(.73-.21*glint,.79-.18*glint,.66*c+.34*b);
 water+=vec3(1.,.98,.8)*((.31+glint)*sparkle*detail+.22*glint);
 water+=vec3(.62,.8,.75)*(1.-smoothstep(.02,.22,abs(sin(p.x*1.6+a*3.+t))))*smoothstep(-15.,-10.,p.x)*.62;
 col=mix(water,sky,smoothstep(110.,420.,distanceToSea));
 }
 gl_FragColor=vec4(col,1.);
 }`})
 const vault=new T.Mesh(new T.PlaneGeometry(2,2),seaShader);vault.frustumCulled=false;vault.renderOrder=-100;scene.add(vault)
 const light=new T.MeshBasicMaterial({color:0xfff6da})
 
 let seed=914
 function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
 const white=0xfff2dc,blue=0x245879,slate=0x244560,roof=0xd06242
 // The stone sea wall, promenade and avenue continue under the flight path.
 obj(38,-12.46,-10,96,1.92,168,0x84aa55)
 obj(-10.1,-12.25,-10,.4,1.67,168,0x7e98a5)
 obj(-8.15,-11.4,-10,4.05,.17,168,0xeed4ae)
 obj(-3.25,-11.37,37,5.7,.19,74,0x637583)
 obj(32,-11.33,32,70,.2,5.2,0x637583)
 for(let j=-32;j<38;j++){
 let z=j*1.95
 obj(-10.2,-10.94,z,.074,.84,.075,white)
 obj(-8,-11.307,z,3.8,.01,.028,0xc4aa95)
 if(j>0)obj(-3.25,-11.26,z,.065,.03,.91,white)
 }
 for(let y of [-10.54,-10.87])obj(-10.2,y,0,.07,.055,150,white)
 for(let i=0;i<11;i++)obj(-5.4+i*.44,-11.205,28,.22,.02,2.35,white)
 for(let j=-3;j<7;j++){
 let z=j*10+3
 obj(-6.27,-8.83,z,.083,5,.083,slate);obj(-6.68,-6.34,z,.97,.074,.08,slate)
 obj(-7.09,-6.41,z,.62,.12,.32,white)}
 const grove=new T.TextureLoader().load('grove.png');grove.colorSpace=T.SRGBColorSpace
 let trees=[]
 const treeGeos=[[.002,.303],[.308,.65],[.66,.999]].map(([l,h])=>{
 let g=new T.PlaneGeometry(1,1);let uv=g.attributes.uv
 for(let i=0;i<4;i++)uv.setXY(i,l+(h-l)*uv.getX(i),.079+.917*uv.getY(i));return g})
 const greens=new T.MeshBasicMaterial({map:grove,alphaTest:.55,side:T.DoubleSide})
 function tree(x,z,h,k){
 let a=obj(x,-11.55+h/2,z,h*(k===0?.55:.78),h,1,greens,treeGeos[k]);trees.push(a)
 }
 for(let i=0;i<28;i++){
 let z=-48+i*4.4
 tree(-7.7,z,8+rand()*4.7,0)
 tree(-5.2,z-.7,7+rand()*5,i%4===1?2:1)
 tree(7.9,z,9+rand()*4,i%3?1:2)
 if(z>20||z<-20)tree(3.7,z,8+rand()*3,1)
 }
 for(let j=0;j<64;j++)tree(rand()*54,-23-rand()*47,8+rand()*8,j%3)
 for(let j=0;j<25;j++)tree(6+rand()*58,21+rand()*8,6+rand()*5,j%3)
 // Recessed balconies, gridded glazing, clay tile canopies.
 function wing(x,z,w,d,top){
 let y=-11.45, levels=Math.round((top-y)/3.55)
 obj(x,(top+y)/2,z,w,top-y,d,white)
 for(let j=0;j<levels;j++){
 let f=y+(top-y)*j/levels
 obj(x,f+1.88,z+d/2+.025,w-.6,2.22,.09,blue)
 obj(x-w/2-.03,f+1.88,z,.12,2.22,d-.59,blue)
 for(let b=0;b<w-1;b+=1.19)obj(x-w/2+.68+b,f+1.91,z+d/2+.11,.082,2.37,.15,white)
 for(let b=0;b<d-1;b+=1.23)obj(x-w/2-.11,f+1.91,z-d/2+.62+b,.18,2.33,.085,white)
 for(let h of [.75,2.57,3.05]){
 obj(x,f+h,z+d/2+.13,w,.094,h>3?.71:.18,white)
 obj(x-w/2-.13,f+h,z,h>3?.71:.16,.094,d,white)}
 obj(x-w/2-.62,f+.29,z,1.42,.18,d+.28,white)
 obj(x-w/2-1.21,f+1.32,z,.1,.1,d,blue)
 for(let i=0;i<d;i+=2.96)obj(x-w/2-1.21,f+1.91,z-d/2+i,.18,3.73,.18,white)
 }
 obj(x,top+.06,z,w+.91,.32,d+.82,0xffd59b)
 obj(x,top+.29,z,w+.42,.15,d+.5,roof)
 for(let side of [-1,1]){
 let a=obj(x+side*w*.25,top+1.05,z,w*.54,.21,d+.72,roof)
 a.rotation.z=-side*Math.atan(3/w)
 for(let j=0;j<d;j+=.69){let bar=obj(x+side*w*.25,top+1.17,z+j-d/2,w*.54,.064,.085,0xf19362);bar.rotation.z=a.rotation.z}
 }
 obj(x,top+1.87,z,.22,.23,d+.97,0x984130)
 }
 wing(16,0,11,35,2.7);wing(33,-7,13,44,6.15);wing(49,9,10,17,-.66)
 wing(10,-43,18,12,4.31);wing(28,-55,11,25,1.23)
 for(let i=0;i<18;i++)tree(-5+3.6*i,-57-5*Math.sin(i),10+2.6*Math.sin(i*5),i%3)
 // Bell tower and clock hands at 18:05, the programme's broadcast time.
 const tx=8,tz=-17.7
 obj(tx,-.32,tz,4.35,22,4.35,white)
 for(let h of [2.8,3.4,7.58,10.7])obj(tx,h,tz,4.94,.21,4.94,0xf4be80)
 for(let i=-1;i<=1;i++)obj(tx+.99*i,9.26,tz+2.195,.78,2.15,.09,slate)
 let cap=obj(tx,11.78,tz,3.94,2.12,3.94,roof,new T.ConeGeometry(1,1,4));cap.rotation.y=Math.PI/4
 obj(tx,13.5,tz,.065,1.89,.065,slate)
 let dial=obj(tx,5.58,tz+2.21,1.49,.14,1.49,blue,new T.CylinderGeometry(1,1,1,48));dial.rotation.x=1.571
 for(let j=0;j<12;j++){let a=j*Math.PI/6;obj(tx+1.24*Math.sin(a),5.58+1.24*Math.cos(a),tz+2.3,.07,.19,.08,white).rotation.z=-a}
 obj(tx+.28,6.05,tz+2.34,.087,1.13,.067,white).rotation.z=-.524
 obj(tx-.024,5.23,tz+2.34,.13,.77,.07,white).rotation.z=-.07
 // Seaward elevation of the broadcast building.
 for(let j=0;j<3;j++){
 let y=-1.98-j*3.91
 obj(-2.09,y,0,.21,2.37,31.46,blue)
 for(let k=-15;k<=15;k+=1.17)obj(-2.22,y,k,.14,2.49,.076,white)
 for(let k=-16;k<=16;k+=4)obj(-2.34,y,k,.53,3.92,.32,white)
 for(let h of [-1.24,.68,1.32])obj(-2.24,y+h,0,.51,.12,32,white)}
 obj(4.05,1.88,16.035,3.56,2.04,.08,blue)
 for(let x=2.47;x<6;x+=.72)obj(x,1.88,16.13,.066,2.23,.12,white)
 for(let h of [.89,2.46,2.93])obj(4.04,h,16.11,3.73,.098,.21,white)
 obj(2,3.77,0,8.66,.18,32.9,white)
 for(let s of [-1,1])obj(2+s*3.94,4.18,0,.19,.78,32,white)
 obj(2,4.16,16,8,.77,.18,white)
 obj(4,4.89,-8,3.35,2.11,6.35,white);obj(4,6,-8,3.79,.24,6.6,roof)
 for(let i=0;i<4;i++){obj(4,4.31,i*2.47,2.46,.93,1.65,0x98b2b5);for(let j=0;j<7;j++)obj(4,3.99+j*.1,i*2.47+.83,2.21,.046,.034,blue)}
 obj(1,6.84,-7,.088,6.37,.085,slate)
 for(let j=0;j<5;j++)obj(1,7.62+j*.5,-7,2.46-j*.31,.038,.045,slate)
 // Dinghies with separate hulls and split triangular sails.
 for(let j=0;j<8;j++){
 let x=-26-rand()*69,z=31-j*16+rand()*7,k=.47+rand()*.71
 const a=new T.Group();a.position.set(x,-12.42,z);a.scale.setScalar(k);a.rotation.y=(rand()-.5)*1.8;scene.add(a)
 obj(0,0,0,2.97,.51,.83,white,ball,a);obj(0,2.77,0,.045,5.6,.046,slate,cube,a)
 for(let s of [-1,1]){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([s*.13,.84,0,s*.13,s===1?5.51:4.62,0,s*2.43,.71,0],3))
 obj(0,0,0,1,1,1,new T.MeshBasicMaterial({color:s<0&&j%3===0?0xff8155:0xfff9df,side:T.DoubleSide}),g,a)}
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
 const glazing=blue,trim=0x25556a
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
 for(let h=0;h<3;h++){let y=-1.84-h*3.86;obj(2,y,16.03,7.47,1.93,.1,glazing);for(let x=-1.5;x<6;x+=1.25)obj(x,y,16.12,.09,2.03,.15,cream)}
 const still=scene.children.filter(o=>o.geometry===cube&&!shadows.includes(o)&&!o.material.map)
 scene.updateMatrixWorld(true)
 for(let mat of new Set(still.map(o=>o.material))){let items=still.filter(o=>o.material===mat);if(items.length<4)continue
 let b=new T.InstancedMesh(cube,mat,items.length);items.forEach((o,i)=>{b.setMatrixAt(i,o.matrixWorld);scene.remove(o)});scene.add(b)}
 const dust=new T.BufferGeometry();dust.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:1500},(_,i)=>(Math.random()-(i%3===1?0:.5))*[4,3.4,28][i%3]),3));let dots=new T.Points(dust,new T.PointsMaterial({color:0xfff3bd,size:.025}));scene.add(dots)
 // A real folded glider, banked into a turn as it leaves the viewer at the school.
 const glider=new T.Group();scene.add(glider)
 for(let s of [-1,1]){
 for(let [xyz,c] of [[[0,.03,-.73,s*.65,.14,.47,s*.061,0,.43],0xfff8e5],[[0,.03,-.73,s*.061,0,.43,0,-.19,.36],s===1?0x80aadb:0xbdd9f4],[[s*.65,.14,.47,s*.32,.09,.295,s*.42,.035,.67],0xedb789]]){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 glider.add(new T.Mesh(g,new T.MeshBasicMaterial({color:c,side:T.DoubleSide}))) }}
 const V=T.Vector3,clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
 // Hermite curves preserve both position and velocity through the bank.
 function track(points,f){
 let i=0;while(i<points.length-2&&points[i+1][0]<f)i++
 let p=points[i],q=points[i+1],a=points[i-1]||p,b=points[i+2]||q
 let dt=q[0]-p[0],u=clamp((f-p[0])/dt),v=1-u
 return p.slice(1).map((n,k)=>{let j=k+1
 const incoming=i===0?0:(q[j]-a[j])/(q[0]-a[0]),outgoing=b===q?0:(b[j]-p[j])/(b[0]-p[0])
 return n+(q[j]-n)*ease(u)+dt*u*v*(v*incoming-u*outgoing)})
 }
 const path=[[0,-54,9,75,.065,.012,0],[.14,-44,10,64,.3,.095,-.027],[.34,-26,9.2,49,.565,.16,-.055],[.54,-10.5,6.5,35,.48,.202,-.04],[.71,-2.3,3.3,25,.204,.138,.018],[.85,-.27,1.76,18.9,.044,.034,.012],[.965,0,1.54,14.43,0,-.0027,0],[1,0,1.54,14,0,-.0027,0]]
 let firstFrame=0,startTime=0
 const sunray=new T.Vector3()
 function pilot(now){
 if(!firstFrame)firstFrame=now
 let ready=horizon.image&&grove.image
 if(!startTime&&(ready||now-firstFrame>2100))startTime=now
 const elapsed=startTime?now-startTime:0
 const f=clamp(elapsed/8550),[x,y,z,yaw,pitch,roll]=track(path,f),blend=ease((f-.86)/.14)
 const aspect=cam.aspect,wide=aspect>1
 cam.fov=(wide?52:66)+blend*(wide?14:0);cam.updateProjectionMatrix()
 cam.position.set(x+u*.26*blend,y+Math.sin(pos*86)*.035,z-22.59*glide-4*opening)
 if(f<1){
 cam.rotation.set(-pitch-v*.009,-yaw-u*.012,roll,'YXZ')
 if(blend>0){
 let q=cam.quaternion.clone();cam.lookAt(u*.92,1.62+glide*.61-v*.35,-16)
 cam.quaternion.slerp(q,1-blend)
 }
 }else cam.lookAt(u*.92,1.62+glide*.61-v*.35,-16)

 vault.visible=true

 seaShader.uniforms.clock.value=now/1000;seaShader.uniforms.ready.value=horizon.image?1:0
 let a=Math.tan(cam.fov*Math.PI/360);seaShader.uniforms.lens.value.set(a*aspect,a)
 for(let tree of trees){tree.visible=Boolean(grove.image);tree.rotation.y=Math.atan2(x-tree.position.x,z-tree.position.z)}
 glider.visible=f<.725
 if(glider.visible){
 let side=-.17+.37*Math.sin(f*7.86)-1.33*ease((f-.52)/.19),up=-.12-.125*Math.sin(f*12)+.53*ease((f-.53)/.2)
 let depth=3.1+6.1*ease(f/.6)
 sunray.set(side*a*depth*Math.min(aspect,1.45),up*a*depth,-depth).applyQuaternion(cam.quaternion)
 glider.position.copy(cam.position).add(sunray)
 glider.scale.setScalar((wide?.62:.47)*(1-.8*ease((f-.565)/.16)))
 glider.rotation.set(.24+up*.45,-yaw+.18-.28*Math.cos(f*8)+.88*ease((f-.51)/.18),.12-.38*Math.cos(f*10)+.61*ease((f-.51)/.21),'YXZ')
 }
 return f
 }
 const initialZ=shadows.map(a=>a.position.z);let glide=0;let id,clock=performance.now(),u=0,v=0
 function draw(now){
 const t=now/1000;u+=(mx-u)*.075;v+=(my-v)*.075
 glide+=(pos-glide)*.16;let f=pilot(now)
 door.rotation.y=opening*1.55;sun.position.z=-6+u*5
 dots.position.set(u*.3,Math.sin(t)*.15,t%4*.1)
 shadows.forEach((a,i)=>a.position.z=initialZ[i]+Math.sin(t+i*.01)*.055+u*.2)

 curtains.forEach((a,i)=>{for(let k=0;k<a.count;k++){let x=a.getX(k),h=(1.44-a.getY(k))/2.88;a.setZ(k,.085*Math.cos(x*22)+h*h*(.66+.39*Math.sin(t*2-h*4+i+x*2)))}a.needsUpdate=true})
 r.render(scene,cam);if(f===1)landed=true;id=requestAnimationFrame(draw)}
 draw(clock);return ()=>{cancelAnimationFrame(id);window.removeEventListener('resize',resize);scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});horizon.dispose();r.dispose();host.replaceChildren()}
}
