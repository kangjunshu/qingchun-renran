// Scene units are metres. Camera rigs share a centre of interest and a portrait focus.
function theatre(host){
 const T=THREE,V=T.Vector3,pi=Math.PI,renderer=new T.WebGLRenderer({antialias:true,alpha:true}),cam=new T.PerspectiveCamera(44,1,.025,150)
 host.append(renderer.domElement)
 let night=false,pin=null;let scenes={},scene,rig,stage,move=0,look=new V(),from=new V(),startLook=new V(),h=0,v=0,frame,actor,focus='',now=0
 const geo={box:new T.BoxGeometry(),round:new T.CylinderGeometry(1,1,1,32),plane:new T.PlaneGeometry(),orb:new T.SphereGeometry(1,20,14)},tex=new T.TextureLoader(),coast=tex.load('coast.png'),cast=tex.load('cast.png'),film=tex.load('film.png'),cover=tex.load('cover.png')
 const ink=0x182437,metal=0x556277,steel=0xacb6bd,brass=0xe8b769,ivory=0xffedcf,red=0xd94432,teal=0x227587,oak=0x9c583c
 function resize(){cam.aspect=innerWidth/innerHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth>1200?1.3:1.65));renderer.setSize(innerWidth,innerHeight)}
 resize();addEventListener('resize',resize)
 function mapMat(map,transparent=false){map.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map,transparent,side:T.DoubleSide,depthWrite:!transparent})}
 function region(t,x,y,w,d,alpha=false){let m=t.clone();if(!t.image){let tries=0;let poll=setInterval(()=>{if(t.image){m.image=t.image;m.needsUpdate=true;clearInterval(poll)}else if(++tries>400)clearInterval(poll)},80)}m.repeat.set(w-.004,d-.004);m.offset.set(x+.002,y+.002);if(t.image)m.needsUpdate=true;return mapMat(m,alpha)}
 function tile(t,n){return region(t,n%2*.5,n<2?.5:0,.5,.5)}
 function canvas(w,h,paint){let c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);return new T.CanvasTexture(c)}
 function banner(text,bg,fg=ivory){return mapMat(canvas(768,160,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg===ivory?'#fff0ca':fg;c.font='bold '+Math.min(96,630/text.length)+'px sans-serif';c.textAlign='center';c.fillText(text,w/2,114)}))}
 const grain=canvas(1024,512,(c,w,h)=>{c.fillStyle='#bb7147';c.fillRect(0,0,w,h);for(let i=0;i<5200;i++){c.fillStyle=Math.random()<.5?'#ffcd851c':'#4c1f1319';c.fillRect(Math.random()*w-60,Math.random()*h,10+Math.random()*340,Math.random()*2)}})
 grain.colorSpace=T.SRGBColorSpace;const wood=new T.MeshStandardMaterial({map:grain,roughness:.65})
 const radial=canvas(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'white');g.addColorStop(.46,'#ffffff55');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,128,128)})
 function fixed(g,m,x,y,z,w,b,d,p=scene){
 if(typeof m==='number')m=scene.mats[m]??=new T.MeshPhongMaterial({color:m,shininess:[metal,steel,brass].includes(m)?55:10})
 let a=new T.Mesh(g,m);a.position.set(x,y,z);a.scale.set(w,b,d);p.add(a);return a}
 function box(x,y,z,w,b,d,m,p){return fixed(geo.box,m,x,y,z,w,b,d,p)}
 function cylinder(x,y,z,r,b,m,p){return fixed(geo.round,m,x,y,z,r,b,r,p)}
 function ball(x,y,z,w,b,d,m,p){return fixed(geo.orb,m,x,y,z,w,b,d,p)}
 function plane(x,y,z,w,b,m,p){return fixed(geo.plane,m,x,y,z,w,b,1,p)}
 function group(x,y,z,p=scene){let a=new T.Group();a.position.set(x,y,z);p.add(a);return a}
 function tube(points,r,m,p){return fixed(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new V(...a))),40,r,8,false),m,0,0,0,1,1,1,p)}
 function ring(x,y,z,r,b,m,p){return fixed(new T.TorusGeometry(r,b,8,48),m,x,y,z,1,1,1,p)}
 function rod(a,b,r,m,p){let u=new V(...a),q=new V(...b),mid=u.clone().lerp(q,.5),o=cylinder(...mid,r,u.distanceTo(q),m,p);o.quaternion.setFromUnitVectors(new V(0,1,0),q.sub(u).normalize());return o}
 function light(x,y,z,color,power,reach){let a=new T.PointLight(color,power,reach);a.position.set(x,y,z);scene.add(a)}
 function glow(x,y,z,w,c){let a=new T.Sprite(new T.SpriteMaterial({map:radial,color:c,opacity:.64,blending:T.AdditiveBlending,depthWrite:false}));a.position.set(x,y,z);a.scale.setScalar(w);scene.add(a);return a}
 function shade(x,y,z,w,d){plane(x,y,z,w,d,new T.MeshBasicMaterial({color:0x190f23,map:radial,transparent:true,opacity:.84,depthWrite:false})).rotation.x=-pi/2}
 function shine(color){return new T.MeshBasicMaterial({color})}
 function rigAt(key,c,l,span=0){scene.views[key]={c:new V(...c),l:new V(...l),span}}
 function update(fn){scene.moves.push(fn)}
 function particles(rain){
 let ar=[],count=rain?700:150
 for(let i=0;i<count;i++){let x=Math.random()*13-6.5,y=Math.random()*6,z=rain?-1-Math.random()*5:Math.random()*6-4;ar.push(x,y,z);if(rain)ar.push(x+.024,y+.16,z)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ar,3))
 let o=rain?new T.LineSegments(g,new T.LineBasicMaterial({color:0xc5eaff,transparent:true,opacity:.35})):new T.Points(g,new T.PointsMaterial({color:0xffe7b0,transparent:true,opacity:.75,size:.013,map:radial,depthWrite:false}))
 scene.add(o);update(t=>{if(rain){let a=g.attributes.position;for(let j=0;j<a.count;j+=2){let y=(ar[j*3+1]+60000-t*5%6)%6;a.setY(j,y);a.setY(j+1,y+.16)}a.needsUpdate=true}else{o.position.y=Math.sin(t*.4)*.16;o.position.x=.18*Math.cos(t*.33)}})
 }
 function print(x,y,z,w,n,rot=0){let p=group(x,y,z);p.rotation.z=rot;box(0,0,0,w,w*.71,.009,ivory,p);plane(0,w*.045,.006,w*.94,w*.53,n===4?mapMat(cover):tile(film,n),p);return p}
 function rail(z,length,y=1.1){
 for(let i=-length;i<=length;i+=.6)cylinder(i,y/2,z,.026,y,metal)
 for(let b of [.14,y-.14,y])rod([-length,b,z],[length,b,z],b===y?.04:.016,steel)
 }
 function actorPair(x,y,z,scale=1){
 scene.screen=group(x,y-.69*scale,z+.13)
 let bg=stage==='stop'?0x354958:stage==='pier'?0x72677c:stage==='lab'?oak:teal
 box(0,-.45,0,3.84,1,.105,bg,scene.screen)
 box(0,.066,0,3.87,.061,.133,stage==='lab'?wood:steel,scene.screen)
 for(let i=0;i<19;i++)box(-1.8+i*.2,-.42,.061,.008,.91,.011,metal,scene.screen)
 scene.screen.visible=false
 for(let i=0;i<2;i++){
 const m=region(cast,i*.5,0,.5,1,true);m.alphaTest=.02;m.depthWrite=true
 m.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>','diffuseColor.a *= smoothstep(0.0, 0.038, vMapUv.y);\n#include <alphatest_fragment>')}
 let a=plane(x+(i?.39:-.39)*scale,y,z+i*.015,.74*scale,1.48*scale,m)
 scene.actors.push(a);update(t=>{a.scale.y=(1.48+.006*Math.sin(2*t+i))*scale;a.position.y=y+.004*Math.sin(2*t+i)})
 }}
 function deck(x,y,z){
 let a=group(x,y,z);a.rotation.x=-.1
 box(0,0,0,1.18,.62,.32,ink,a);box(0,.01,.165,1.13,.57,.025,metal,a)
 for(let s of [-1,1])box(.588*s,0,0,.05,.65,.37,wood,a)
 box(-.155,.06,.191,.714,.416,.03,0x101622,a)
 box(-.155,.06,.212,.66,.374,.022,0xffcb83,a)
 plane(-.155,.177,.227,.594,.078,banner('南湾广播  /  06.26','#ebdfc2','#253852'),a)
 box(-.155,.045,.23,.58,.169,.012,ink,a)
 for(let s of [-1,1]){
 let q=group(-.155+s*.162,.05,.24,a)
 for(let [r,c] of [[.076,ivory],[.055,0x171825],[.041,steel],[.022,ink]])cylinder(0,0,.08-r,r,.008,c,q).rotation.x=pi/2
 for(let j=0;j<6;j++){let k=j*pi/3;box(Math.cos(k)*.034,Math.sin(k)*.034,.052,.011,.012,.01,ink,q)}
 update(t=>q.rotation.z=-t*(focus==='tape'?1.55:.32))
 for(let u of [-1,1])cylinder(-.155+s*.305,.06+.16*u,.231,.009,.012,metal,a).rotation.x=pi/2
 }
 plane(-.155,-.076,.229,.535,.048,banner('STEREO    •    60    /    TYPE I','#db6b38'),a)
 for(let j=0;j<6;j++)box(-.445+j*.115,-.211,.222,.103,.076,.069,[steel,steel,red,ivory,ivory,ink][j],a)
 for(let j=0;j<2;j++){
 let q=.145-j*.102;box(.373,q,.202,.298,.091,.027,ink,a)
 for(let i=0;i<14;i++){let m=shine(i>10?0xff6b45:0xffd566);box(.25+i*.019,q,.218,.012,.046,.01,m,a);update(t=>m.color.setScalar(i<8+Math.sin(t*6+j)*4?1:.08).multiply(new T.Color(i>10?0xff5030:0xffcf56)))}
 }
 cylinder(.375,-.135,.232,.107,.091,steel,a).rotation.x=pi/2
 cylinder(.375,-.135,.281,.089,.013,ink,a).rotation.x=pi/2
 box(.411,-.093,.29,.012,.065,.01,ivory,a).rotation.z=-.7
 shade(x,y-.318,z,1.7,.73)
 }
 function consoleDesk(){
 box(.03,.912,.85,1.79,.21,.86,ink)
 for(let s of [-1,1])box(.03+s*.91,.926,.85,.056,.222,.874,wood)
 for(let j=0;j<12;j++){
 let x=-.755+j*.143
 box(x,1.02,.85,.133,.015,.818,j>9?0x374a52:0x293444)
 for(let k=0;k<3;k++){let z=.507+k*.105;cylinder(x,1.057,z,.036,.06,[red,teal,steel][k]);box(x,1.09,z-.019,.005,.004,.028,ivory)}
 box(x,1.035,1.02,.012,.01,.37,0x080c13)
 let y=group(x,1.07,.94+Math.random()*.2);box(0,0,0,.092,.054,.086,j===10?red:ivory,y);box(0,.028,0,.084,.004,.01,ink,y)
 if(j===10)update(t=>y.position.z=focus==='fade'?1.1-.24*actionValue:1.1)
 box(x,1.04,.789,.074,.026,.046,shine(j%3?0xfbae50:0xe75f4a))
 }
 shade(.03,.82,.85,2.4,1.4)
 }
 function mic(x,y,z){
 cylinder(x,y,z,.144,.047,ink);cylinder(x,y+.28,z,.025,.54,metal)
 for(let d of [-.028,.028]){rod([x+d,y+.54,z],[x+.36+d,y+1.01,z],.015,ink);rod([x+.36+d,y+1.01,z],[x+.83+d,y+.93,z],.016,metal)}
 for(let [u,b] of [[0,.54],[.36,1.01],[.83,.93]])cylinder(x+u,y+b,z,.047,.09,ink).rotation.x=pi/2
 let q=group(x+.83,y+.726,z);q.rotation.z=-.17
 cylinder(0,0,0,.077,.26,ink,q);cylinder(0,.12,0,.083,.024,brass,q);ball(0,-.141,0,.081,.07,.081,metal,q)
 for(let j=0;j<10;j++)cylinder(0,-.104+j*.014,0,.079,.005,steel,q)
 for(let j of [-1,1])ring(0,j*.076,0,.119,.008,metal,q).rotation.x=pi/2
 for(let i=0;i<8;i++)rod([.118*Math.cos(i*pi/4),.076,.118*Math.sin(i*pi/4)],[.118*Math.cos(i*pi/4+.78),-.076,.118*Math.sin(i*pi/4+.78)],.004,ink,q)
 tube([[x+.83,y+.89,z],[x+.74,y+1.09,z],[x+.31,y+1.04,z],[x-.09,y+.43,z],[x,y+.056,z],[x+.35,y+.036,z+.17],[x+.49,y+.04,z+.42]],.012,ink)
 }
 function studio(){
 box(0,.74,0,5.6,.14,2.8,wood)
 for(let j of [-1,1]){box(j*2.36,.36,0,.14,.72,2.6,oak);box(j*3,2,-1,.15,4,8,0x525060)}
 for(let j=0;j<22;j++)box(0,-.02,-3.8+j*.39,6,.05,.38,wood)
 box(0,.38,-2,6,.76,.15,teal);box(0,.77,-2,6,.08,.41,wood)
 for(let x=-3;x<3.1;x+=1.2){box(x,2.34,-2,.066,3.24,.13,ink);box(x-.037,2.34,-1.93,.01,3.2,.018,brass)}
 for(let y of [.86,2.98,3.52])box(0,y,-2,6,.06,.16,ink)
 for(let j=0;j<9;j++)box(0,3.7-j*.067,-1.87,6,.024,.13,wood).rotation.x=.34
 for(let side of [-1,1]){
 let x=side*2.47
 for(let b=0;b<5;b++){let y=.904+b*.539;box(x,y,-.9,.96,.042,.62,wood)
 for(let k=0;k<12;k++){let h=.24+Math.random()*.22;let u=x-.39+k*.07;box(u,y+h/2+.02,-.89,.064,h,.39,[0x334455,0xdcb579,0x634440,0x5d797a][k%4]);box(u,y+h*.75,-.69,.055,.048,.012,ivory)}}
 for(let j of [-1,1])box(x+j*.47,1.93,-.9,.042,2.74,.64,oak)
 }
 for(let side of [-1,1]){
 let x=side*1.43
 box(x,1.203,-.67,.51,.8,.45,wood);box(x,1.2,-.433,.47,.75,.039,ink)
 for(let [y,r] of [[1.094,.19],[1.432,.079]]){
 cylinder(x,y,-.4,r,.04,metal).rotation.x=pi/2;ring(x,y,-.368,r*.83,.021,0x101729);ball(x,y,-.36,r*.46,r*.46,.04,ink)
 }
 shade(x,.814,-.58,.93,.88)}
 deck(-.16,1.136,-.07);consoleDesk();mic(-1.46,.837,.34)
 for(let j=0;j<5;j++)box(1.25,.828+j*.034,.15,.45,.031,.29,j%2?metal:teal).rotation.y=.04*j
 let photo=print(1.39,.84,.8,.62,1,-.14);photo.rotation.x=-1.52;shade(1.4,.82,.8,.91,.65)
 let cup=group(-1.48,1.00,1.02);cylinder(0,0,0,.117,.348,ivory,cup);cylinder(0,.176,0,.106,.005,oak,cup);ring(-.128,0,0,.072,.019,ivory,cup);shade(-1.48,.815,1.02,.55,.53)
 plane(.89,2.59,-1.82,.92,.207,banner('正在播音','#dc412a'));glow(.89,2.59,-1.76,1,0xe75426)
 for(let i=0;i<9;i++){let x=1.72+i*.128;let pts=[];for(let j=0;j<7;j++){let y=3.68-j*(.16+.023*i);pts.push([x+.055*Math.sin(j),y,-1.68]);ball(x+.073*Math.cos(j),y,-1.69,.059,.098,.035,j%2?0x568353:0x91a44f).rotation.z=Math.sin(j*2)}tube(pts,.008,teal)}
 light(-1.4,2.5,-1.25,0xff974e,6,5);light(1.7,1.81,1.28,0xffd196,2,3);glow(-.87,2.29,-1.86,2.55,0xffab50)
 actorPair(.1,1.69,-.86,1.27)
 rigAt('wide',[1.1,2.04,3.9],[0,1.37,-.05],3.9)
 rigAt('talk',[.16,1.98,2.38],[.09,1.84,-.82],1.98)
 rigAt('tape',[-.49,1.65,1.54],[-.17,1.17,.12],1.39)
 rigAt('fade',[.72,2.49,1.84],[.2,.89,.98],1.76)
 rigAt('mic',[-.29,1.77,1.41],[-.64,1.4,.36],.83)
 rigAt('photo',[1.56,1.96,1.31],[1.4,.811,.86],.88)
 }
 function roof(){
 for(let j=0;j<21;j++)box(0,-.055,6-j*.62,14,.1,.613,j%2?0x96b3c2:0xa5bbbf)
 rail(-2.6,7,1.23)
 for(let i=-6;i<=6;i+=2){cylinder(i,1.65,-2.69,.036,3.3,teal);ball(i,3.32,-2.69,.055,.055,.055,steel)}
 for(let j=0;j<4;j++)tube([[-6,3.29,-2.6+j*.072],[0,2.71+.08*j,-2.6],[6,3.29,-2.6]],.011,ink)
 for(let j=0;j<10;j++){let x=-3.5+.73*j,y=2.72+.016*x*x;let p=print(x,y-.21,-2.55,.61,[4,0,1,2][j%4],.06*Math.sin(j));box(x,y,-2.54,.05,.134,.04,wood);update(t=>p.rotation.x=.14*Math.sin(t*1.75+j))}
 for(let s of [-1,1]){let x=s*4.77;cylinder(x,1.26,-.43,.9,2.5,steel);for(let j=0;j<7;j++)ring(x,.22+j*.33,-.43,.9,.033,metal).rotation.x=pi/2;tube([[x,2.52,-.43],[x,2.8,-.46],[x-s*1.26,2.74,-.46],[x-s*1.34,.12,-.46]],.065,metal)}
 // bicycle
 for(let b=0;b<2;b++){
 let a=group(-1.6-b*.39,0,.06-b*.83);a.rotation.y=.19+b*.23;let c=b?red:teal
 for(let s of [-1,1]){
 let x=s*.606;ring(x,.385,0,.352,.034,ink,a);ring(x,.385,0,.316,.012,steel,a);cylinder(x,.385,0,.038,.17,steel,a).rotation.x=pi/2
 for(let j=0;j<24;j++)rod([x,.385,.036*(j%2?1:-1)],[x+Math.cos(j*pi/12)*.32,.385+Math.sin(j*pi/12)*.32,0],.003,steel,a)
 }
 let p=[-.15,.96,0],q=[0,.35,0],f=[.47,.93,0],e=[-.606,.385,0]
 for(let [u,w] of [[e,p],[p,q],[p,f],[q,f],[e,q],[f,[.606,.385,0]],[f,[.422,1.13,0]]])rod(u,w,.021,c,a)
 ball(-.16,1,0,.146,.047,.088,oak,a);ring(0,.35,.076,.104,.014,metal,a)
 tube([[.35,1.19,.29],[.44,1.12,.12],[.44,1.12,-.12],[.35,1.19,-.29]],.021,steel,a)
 ball(.39,1.203,.193,.055,.04,.055,brass,a)
 shade(-1.6-b*.39,.006,.06-b*.83,2.6,.49)}
 box(.7,.714,.6,2.37,.091,1.04,wood)
 for(let s of [-1,1])box(.7+s,.35,.6,.059,.7,.91,teal)
 let p=print(.32,.778,.75,.59,4,.14);p.rotation.x=-1.55
 box(.98,.938,.69,.51,.324,.24,ink);box(.98,1.105,.69,.46,.05,.21,steel)
 for(let i=0;i<7;i++)cylinder(1,.94,.82+i*.038,i===6?.124:.115,.038,i%2?metal:ink).rotation.x=pi/2
 cylinder(1,.94,1.07,.098,.017,teal).rotation.x=pi/2;shade(1,.766,.7,.96,.8)
 actorPair(.56,1.345,-.36,1.14)
 rigAt('wide',[2.6,1.88,4.7],[-.22,1.33,-.56],4)
 rigAt('talk',[.45,1.72,2.26],[.56,1.51,-.35],1.78)
 rigAt('bell',[-.76,1.49,1.18],[-1.21,1.01,.137],.94)
 rigAt('lens',[1.35,1.21,1.97],[.91,.877,.77],1.08)
 rigAt('line',[.16,2.4,-.86],[.13,2.39,-2.54],1.68)
 }
 function stop(){
 box(0,-.075,0,16,.15,6,0x35445f);box(0,3.09,.15,8,.17,3.51,metal)
 for(let x of [-3.55,-1.52,1.52,3.55])box(x,1.53,-.64,.102,3.06,.14,metal)
 for(let j=-5;j<=5;j++)box(.67*j,2.967,.12,.074,.1,3.46,ink)
 box(0,2.88,.39,3.13,.065,.14,shine(0xffe29a));light(0,2.78,.48,0xffb755,5,5)
 for(let j=-1;j<=1;j++){glow(j,2.872,.44,1.82,0xffbf68);box(0,.49,j*.16+.03,4.93,.082,.15,wood);box(0,.82+j*.152,-.27,4.93,.14,.068,wood)}
 for(let j of [-2,0,2])box(j,.22,0,.127,.44,.49,metal)
 shade(0,.012,.1,6,1.87)
 box(-2.53,1.77,-.54,1.72,1.99,.14,ink)
 let m=mapMat(canvas(620,720,(c,w,h)=>{c.fillStyle='#eee4c4';c.fillRect(0,0,w,h);c.fillStyle='#17657b';c.fillRect(0,0,w,137);c.fillStyle='white';c.font='bold 68px sans-serif';c.fillText('03   南湾大学',54,98);c.fillStyle='#133655';c.font='40px sans-serif';['始发   06:30     末班   22:10','① 海堤路   →   ② 老街','③ 南湾大学   ·   本站','④ 市电台   →   ⑤ 车站','往火车站方向    票价 2 元'].forEach((s,i)=>c.fillText(s,36,230+i*96))}))
 plane(-2.53,1.77,-.46,1.59,1.86,m)
 plane(2.52,1.93,-.56,1.83,.46,banner('南 湾 大 学','#164c68'))
 for(let i=0;i<23;i++)box(i*.37-4,.01,1.56,.33,.015,.32,brass)
 let a=group(1.55,.59,.28);a.rotation.z=-.16
 rod([0,0,0],[0,1.54,0],.015,steel,a)
 tube([[0,.21,0],[0,.025,0],[.122,0,0],[.153,.08,0]],.024,ink,a)
 let canopy=fixed(new T.SphereGeometry(.88,32,8,0,pi*2,0,pi/2),new T.MeshPhongMaterial({color:0xb7d9ff,transparent:true,opacity:.29,side:T.DoubleSide}),0,1.22,0,1,.53,1,a)
 for(let j=0;j<8;j++){let x=Math.cos(j*pi/4),z=Math.sin(j*pi/4);tube([[0,1.69,0],[.62*x,1.55,.62*z],[.88*x,1.22,.88*z]],.006,steel,a)}
 for(let i=0;i<18;i++)ring(Math.random()*8-4,.014,Math.random()*2.5-2.8,.08+Math.random()*.16,.004,steel).rotation.x=pi/2
 const bus=group(9,0,-2.45);box(0,1.26,0,6.5,2.31,1.71,teal,bus);for(let i=0;i<6;i++)box(-2.58+i*1.01,1.66,.876,.923,1,.028,shine(0xffc77a),bus)
 box(0,.77,.87,6.5,.17,.028,ivory,bus);update(t=>{bus.position.x=12-(t%24)*1.45})
 actorPair(-.28,1.26,.58,1.04)
 rigAt('wide',[-1.57,1.49,4.75],[-.55,1.38,-.31],4.45)
 rigAt('talk',[-.24,1.59,2.95],[-.23,1.42,.58],1.65)
 rigAt('route',[-2.19,1.72,2.54],[-2.53,1.54,-.44],1.94)
 rigAt('rain',[1.98,1.18,2.52],[1.7,1.14,.19],1.67)
 }
 function pier(){
 for(let j=0;j<35;j++)box(j*.72-12,-.1,.35,.708,.2,4.1,0x8c8190)
 for(let j=0;j<21;j++)box(j*1.2-12,.337,-1.53,1.185,.674,.68,0x72677c)
 for(let j=-10;j<11;j++)box(j*1.2,.706,-1.53,1.19,.067,.712,0xe5c3ab)
 for(let j=-22;j<23;j++){let p=group(j*.67,.01,-2.69-Math.random());p.rotation.set(j,j*.17,j*.65)
 for(let g of [[1,1,1],[-1,-1,1],[1,-1,-1],[-1,1,-1]])rod([0,0,0],g.map(q=>q*.59),.265,metal,p)}
 for(let x of [-6,-3,3,6]){cylinder(x,.25,-.66,.129,.5,ink);cylinder(x,.498,-.66,.169,.091,brass);shade(x,.01,-.66,.93,.76)}
 for(let x of [-9,-4.6,4.6,9]){cylinder(x,1.59,1.66,.053,3.18,metal);cylinder(x,3.28,1.66,.145,.39,shine(0xffedbc));glow(x,3.29,1.7,1.52,0xffca79)}
 tube([[-6,.38,-.68],[-4.52,.12,-.71],[-3,.38,-.68],[-2.52,.09,-.66],[-2.02,.04,-.47]],.044,oak)
 box(.84,.787,-1.48,.267,.082,.373,ink);box(.84,.832,-1.48,.23,.015,.26,steel)
 for(let s of [-1,1]){let q=cylinder(.84+.065*s,.792,-1.71,.039,.164,metal);q.rotation.set(pi/2,s*.57,0)}
 tube([[.84,.78,-1.28],[.75,.77,-1.23],[.6,.77,-1.34],[.48,.767,-1.38]],.008,ink)
 let p=print(.18,.754,-1.49,.39,4,.16);p.rotation.x=-pi/2
 for(let i=0;i<28;i++){let q=group(0,0,-6-(i%3));for(let d of [-1,1])rod([0,0,0],[d*.13,.062,0],.009,metal,q)
 update(t=>{q.position.set((i*3.7+t*.51)%24-12,2.11+Math.cos(i*7)*1.01+Math.sin(t+i)*.17,q.position.z);q.rotation.z=.3*Math.sin(t+i)})}
 light(1,1.48,-.87,0xffad87,1.3,3);actorPair(-.24,1.4,-.71,1.18)
 rigAt('wide',[-2.02,1.6,3.88],[.1,1.18,-1.4],4.5)
 rigAt('talk',[-.62,1.67,1.96],[-.24,1.56,-.71],1.86)
 rigAt('rec',[1.06,1.72,-.63],[.66,.75,-1.48],1.02)
 rigAt('sun',[.31,1.36,-.64],[-1.03,1.65,-6],1)
 }
 function lab(){
 for(let j=0;j<19;j++)box(0,.001,j*.38-3,7,.03,.37,wood)
 box(0,1.64,-2.32,7,3.3,.16,ink)
 for(let j=0;j<24;j++)box(j*.28-3.26,1.62,-2.2,.04,3.24,.07,metal)
 for(let i=-1;i<=1;i++){
 tube([[-3,2.04+.63*i,-1.86],[0,1.82+.63*i,-1.84],[3,2.04+.63*i,-1.86]],.01,brass)
 for(let j=-3;j<=3;j++){let x=.73*j,y=1.82+.63*i+.024*x*x;print(x,y-.226,-1.78,.597,(j+4+i)%5,.075*Math.sin(i*3+j*3));box(x,y,-1.76,.037,.14,.04,wood)}
 }
 box(0,.78,-.16,5.16,.122,1.38,wood)
 for(let s of [-1,1])box(s*2.41,.36,-.15,.15,.72,1,metal)
 for(let i=-1;i<=1;i++){
 let x=i*.947;box(x,.88,0,.892,.061,.632,i?red:ivory)
 for(let s of [-1,1]){box(x+.436*s,.944,0,.028,.134,.632,ivory);box(x,.944,.307*s,.892,.134,.026,ivory)}
 let p=print(x,.924,0,.692,i===0?4:i===1?1:0,0);p.rotation.x=-pi/2
 if(!i)update(t=>{p.position.y=.935+actionValue*.26;p.rotation.x=-1.57+actionValue*.47})
 }
 for(let j=0;j<6;j++){let x=1.44+j*.168;cylinder(x,1.03,-.53,.068,.37,oak);cylinder(x,1.25,-.53,.044,.09,ink);cylinder(x,1.035,-.53,.069,.163,ivory)}
 cylinder(-1.63,1.63,-.6,.041,1.52,steel);box(-1.63,2,-.16,.51,.49,.5,ink);cylinder(-1.63,1.7,-.16,.126,.13,metal)
 for(let x of [-1.25,1.25]){cylinder(x,2.8,.04,.102,.35,shine(0xf6432a));glow(x,2.72,.04,1.86,0xff3421);light(x,2.31,.02,0xff2920,4,4)}
 actorPair(.35,1.52,-.98,1.13)
 rigAt('wide',[1.37,1.8,3.62],[0,1.38,-.47],3.8)
 rigAt('talk',[.46,1.75,2.05],[.35,1.66,-.96],1.79)
 rigAt('tray',[.08,2.18,.73],[0,.98,.04],1.05)
 rigAt('roll',[-.3,1.57,-.47],[.03,1.48,-1.73],1.07)
 }
 function build(k){
 scene=new T.Scene();scene.mats={};scene.moves=[];scene.views={};scene.actors=[]
 let n=['studio','roof','stop','pier','lab'].indexOf(k)
 scene.background=new T.Color([0xffb686,0x87cefa,0x273751,0xe2b8ba,0x261421][n])
 scene.add(new T.HemisphereLight([0xffe2ca,0xf5fcff,0x92bfff,0xffdddd,0xff8777][n],0x917f9b,n===4?.66:1.66))
 let sun=new T.DirectionalLight([0xffbd7a,0xffffec,0x96baff,0xffb090,0xff7664][n],n===4?.7:2);sun.position.set(-4,6,2);scene.add(sun)
 if(n!==4){
 let a=plane(0,2,-16,38,21.37,tile(coast,n));a.material.fog=false
 let g=a.geometry=new T.PlaneGeometry(1,1,64,1)
 let uv=g.attributes.uv,pt=g.attributes.position
 for(let i=0;i<pt.count;i++){
 let u=pt.getX(i);pt.setX(i,2.5*u);uv.setX(i,1-Math.abs(((2.5*u+2.5)%2)-1))}
 
 scene.sky=a
 }
 ;[studio,roof,stop,pier,lab][n]();particles(n===2)
 // Batch repeated fittings and timbers in world space, leaving moving parts independent.
 scene.updateMatrixWorld(true)
 let buckets={}
 for(let o of scene.children)if(o.isMesh&&Object.values(geo).includes(o.geometry)&&(o.material.isMeshStandardMaterial||o.material.isMeshPhongMaterial)){
 let k=o.geometry.id+'-'+o.material.id;(buckets[k]??=[]).push(o)}
 for(let a of Object.values(buckets))if(a.length>3){let b=new T.InstancedMesh(a[0].geometry,a[0].material,a.length);a.forEach((m,i)=>{b.setMatrixAt(i,m.matrixWorld);scene.remove(m)});scene.add(b)}
 scenes[k]=scene;return scene
 }
 function draw(t){
 frame=requestAnimationFrame(draw)
 if(host.hidden||document.hidden||!rig||t-now<31)return;now=t
 let f=Math.min(1,(t-move)/1150);f=f*f*(3-2*f);h+=(mx-h)*.055;v+=(my-v)*.055
 cam.position.lerpVectors(from,rig.c,f);look.lerpVectors(startLook,rig.l,f)
 let d=cam.position.distanceTo(look),a=cam.aspect
 let width=rig.span/(2*Math.max(.3,d)*a)
 cam.fov=Math.min(78,Math.max(44,Math.atan(width)*360/pi))
 cam.updateProjectionMatrix()
 cam.position.x+=h*d*.062;cam.position.y+=v*d*.028+Math.sin(t*.00084)*.006
 cam.lookAt(look);cam.rotateX(-(focus==='talk'?(a<.85?.14:.048):.084))
 if(scene.sky){let p=scene.sky;p.position.x=cam.position.x+(look.x-cam.position.x)*1.85;p.position.y=1.4+(look.y-1.3)*.26;p.scale.set(Math.max(43,a*26),Math.max(25,a*14.6),1)}
 for(let fn of scene.moves)fn(t*.001)
 cam.rotateY(panX*.62);cam.rotateX(panY*.64);renderer.render(scene,cam);if(pin)placeAction(pin.clone().project(cam))
 }
 function view(key,speaker){
 let [k,id]=key.split('.'),jump=k!==stage;stage=k;focus=id
 scene=scenes[k]||build(k)
 scene.screen.visible=id==='talk'&&k!=='studio'
 if(k==='studio'){
 let ch=lines[idx]?.ch??0;night=ch>=7
 scene.sky.material.color.set(night?0x46588f:ch===0?0xffffff:0xfff2db)
 scene.sky.material.map.offset.x=ch===1||ch===2?.502:.002
 scene.children.filter(o=>o.isDirectionalLight).forEach(o=>{o.intensity=night?.45:2;o.color.set(night?0x7b91ff:ch===0?0xffbd7a:0xffefd3)})
 scene.children.filter(o=>o.isHemisphereLight).forEach(o=>o.intensity=night?.68:1.66)
 }
 scene.actors.forEach((o,i)=>{o.visible=id==='talk';o.material.color.set(speaker===(i?'林澈':'周屿')?0xceced8:k==='stop'?0xffe0c8:0xffffff)})
 let target=scene.views[id];if(!target)throw Error(key)
 if(target===rig&&!jump)return
 rig=target;from.copy(jump?rig.c:cam.position);startLook.copy(jump?rig.l:look)
 if(jump){from.z+=.32;from.y+=.08}
 move=performance.now();if(!frame)draw(move)
 }
 function dispose(){
 cancelAnimationFrame(frame);removeEventListener('resize',resize);for(let s of Object.values(scenes))s.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()})
 renderer.dispose();host.replaceChildren()
 }
 return {view,dispose,pin:p=>pin=p?new V(...p):null}
}
