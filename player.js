const $=id=>document.getElementById(id),show=(id,b=true)=>$(id).hidden=!b
let mx=0,my=0,pos=0,opening=0,landed=false,mode='home',stopScene,ctx,muted=false,auto=false,timer,type,seq=0,down=0,heard=false,idx=0,answers=[],lines=[],writing=false,lastPic=-1,holdAt=0
let save={},key='renran.directors.2'
try{save=JSON.parse(localStorage.getItem(key))||{}}catch{}
function persist(){try{localStorage.setItem(key,JSON.stringify(save))}catch{}}
show('resume',!!save.run)
for(let i=0;i<52;i++){let e=document.createElement('i'),s=Math.random()*4+1;e.style.cssText='width:'+s+'px;height:'+s+'px;left:'+Math.random()*100+'%;top:'+Math.random()*115+'%;animation-delay:-'+Math.random()*9+'s';$('motes').append(e)}
function soundInit(){
 if(window.AudioContext){ctx??=new AudioContext();ctx.resume()}
 $('music').volume=.27;$('voice').volume=.65
}
function noise(d=.35){
 if(!ctx||muted)return
 let n=ctx.createBufferSource(),g=ctx.createGain(),b=ctx.createBuffer(1,Math.floor(d*ctx.sampleRate),ctx.sampleRate)
 let f=b.getChannelData(0);for(let j=0;j<f.length;j++)f[j]=(Math.random()-.5)*(.1+.08*Math.cos(j/2300))
 n.buffer=b;g.gain.setValueAtTime(.55,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+d);n.connect(g).connect(ctx.destination);n.start()
}
function play(id){$(id).play().catch(()=>{})}
$('sound').onclick=()=>{soundInit();muted=!muted;$('sound').classList.toggle('off',muted);$('music').muted=$('voice').muted=muted;if(!muted&&mode==='novel')play('music')}
function fx(name){$('wipe').className='';void $('wipe').offsetHeight;$('wipe').className=name;noise(.42)}
function begin(){
 soundInit();mode='tune';show('home',false);show('intro');show('art',false);show('dial');show('walk',false);show('hold',false);show('skip');$('world').style.background='#092846';noise(2.3)
 pos=opening=holdAt=0;landed=heard=false;let now=performance.now()
 function tune(t){
 if(mode!=='tune')return
 let dt=t-now;$('hz').textContent='FM '+(dt>1250?98.6:88+Math.random()*18).toFixed(1)
 if(dt<1750)return requestAnimationFrame(tune)
 mode='walk';show('dial',false);fx('flash')
 try{stopScene=campus($('world'))}catch(e){console.warn(e);landed=true;$('world').style.background='url(cover.png) 70% center/cover'}
 requestAnimationFrame(approach)}
 requestAnimationFrame(tune)
}
function approach(t){
 if(mode!=='walk')return
 show('walk',landed&&pos<.999);show('hold',pos>=.999)
 if(pos>.56&&!heard){heard=true;$('voice').currentTime=0;play('voice')}
 if(heard)$('voice').volume=.21+Math.min(1,Math.max(0,(pos-.56)/.38))*.77
 if(holdAt){
 let a=Math.min(1,(t-holdAt)/950);$('hold').style.setProperty('--p',a*100+'%')
 if(a>=1){mode='enter';show('hold',false);show('skip',false);let start=t;noise(.7);play('music')
 function enter(now){if(mode!=='enter')return;opening=Math.min(1,(now-start)/1300);if(opening<1)requestAnimationFrame(enter);else launch()}
 return requestAnimationFrame(enter)}}
 requestAnimationFrame(approach)
}
function step(d){if(mode==='walk'&&landed&&!holdAt&&!$('panel').open)pos=Math.max(0,Math.min(1,pos+d))}
$('walk').onclick=()=>step(.2)
addEventListener('wheel',e=>step(Math.sign(e.deltaY)*Math.min(.1,Math.abs(e.deltaY)*.00065)))
addEventListener('pointerdown',e=>down=e.clientY)
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1
 if(e.buttons&&e.pointerType!=='mouse'){step((down-e.clientY)/innerHeight*.75);down=e.clientY}
 $('motes').style.transform='translate('+mx*8+'px,'+my*7+'px)'})
function release(){holdAt=0;$('hold').style.setProperty('--p','0%')}
$('hold').onpointerdown=e=>{e.preventDefault();holdAt=performance.now()}
addEventListener('pointerup',release);addEventListener('pointercancel',release)
function clean(){
 signal++;press=0;busy=false;show('stage',false);show('action',false);stopBrowse();sc?.dispose();sc=null
 clearTimeout(timer);clearInterval(type);seq++;stopScene?.();stopScene=null;$('world').style.background='';$('voice').pause();release();show('intro',false);show('art');show('home',false);show('novel',false);show('box');$('panel').close()
}
function launch(run){
 soundInit();clean();mode='novel';show('novel');play('music');idx=run?.idx||0;answers=run?.answers?.slice()||[];lines=story(answers);lastPic=-1;auto=false;render()
}
function back(){clean();mode='home';$('art').className='';$('music').pause();$('plate').removeAttribute('style');$('plate').firstChild.style.display='';show('home');show('resume',!!save.run)}
function picture(pic){
 let el=$('plate');$('art').className='';el.removeAttribute('style');el.firstChild.style.display=pic===4?'':'none'
 if(pic!==4){let x=[68,51,49,64][pic];el.style.cssText='background-image:url(film.png);background-size:200% 200%;background-position:'+(pic%2*100)+'% '+(pic>1?100:0)+'%;left:'+x+'%;translate:-'+x+'% -50%'}
 if(innerWidth<innerHeight&&pic!==0&&pic!==4){el.style.width=pic===2?'147vw':pic===1?'170vw':'max(100vw,112dvh)';el.style.height=pic===2?'82.74vw':pic===1?'95.69vw':'max(56.28vw,63dvh)';el.style.top=pic===3?'40%':'34%';$('art').className='portrait p'+pic;$('art').style.background=['','#38769a','#1d2949','#97587a'][pic]}
 else $('art').style.background=''
}
function later(){clearTimeout(timer);if(!busy&&mode==='novel'&&!$('panel').open&&!lines[idx].task&&auto&&!lines[idx].opts&&lines[idx].end==null)timer=setTimeout(()=>{if(!$('panel').open)advance()},Math.max(1450,lines[idx].text.length*103-730))}
function finish(){
 clearInterval(type);writing=false;let l=lines[idx];$('words').textContent=l.text;$('options').replaceChildren()
 if(l.task)prepareTask(l.task)
 if(l.opts)l.opts.forEach((s,j)=>{let b=document.createElement('button');b.textContent=s;b.onclick=()=>{answers.push(j);lines=story(answers);idx++;render()};$('options').append(b)})
 later()
}
function render(){
 let l=lines[idx],old=lines[idx-1];clearTimeout(timer);clearInterval(type)
 signal++;taskDone=false;busy=false;press=0;show('action',false);actionValue=0
 changeShot(l,old);caption(l)
 if(l.text.startsWith('喂，喂。')){if($('voice').paused){$('voice').currentTime=0;play('voice')}}else $('voice').pause()
 $('who').textContent=l.who;$('words').textContent='';$('options').replaceChildren();$('next').textContent=l.end?'结局　✧':l.task?'操作道具':l.opts?'请选择':'继续　▾';$('auto').textContent=auto?'停止':'自动'
 let j=0;writing=true;type=setInterval(()=>{if(++j>=l.text.length)finish();else $('words').textContent=l.text.slice(0,j)},34)
 save.run={idx,answers:answers.slice()};save.seen??={};save.seen[l.ch]??={idx,answers:answers.slice()}
 if(l.end){save.ends??={};save.ends[l.end]=true}persist()
}
function advance(){
 if(mode!=='novel'||$('panel').open||document.hidden)return
 if($('novel').className){stopBrowse();return}
 if(busy)return
 if(writing)return finish()
 if(lines[idx].opts||lines[idx].task)return
 if(lines[idx].end)return endPage()
 idx++;render()
}
function panel(title,desc,buttons=[]){
 clearTimeout(timer);$('content').innerHTML='<h2>'+title+'</h2><p>'+desc+'</p>';buttons.forEach(([s,fn])=>{let b=document.createElement('button');b.textContent=s;b.onclick=()=>{$('panel').close();fn()};$('content').append(b)});$('panel').showModal();$('panel').scrollTop=0
}
function endPage(){panel('终曲 · '+lines[idx].end,'感谢收听《青春荏苒》。<br>林澈　播音系　／　周屿　摄影系<br>北海 · 南湾大学广播站　FM 98.6',[['回到最后的选择',()=>launch({idx:lines.findLastIndex(x=>x.opts),answers:answers.slice(0,7)})],['回忆手册',album],['返回标题',back]])}
$('menu').onclick=()=>panel('青春荏苒','九章　／　三种终曲　／　约 15–20 分钟<br>滑动或点按前进，按住推门。点按、上推或长按画面中的道具。空格键可继续对白或完成操作。进度自动保存在此浏览器。',[['回忆手册',album],['返回标题',back]])
$('album').onclick=album;$('close').onclick=()=>$('panel').close();$('panel').onclose=()=>{if(mode==='novel'&&!writing)later()}
$('log').onclick=()=>{panel('收听记录',lines.slice(0,idx+1).map(l=>'<b>'+l.who+'</b><br>'+l.text).join('<br><br>'));$('panel').scrollTop=$('panel').scrollHeight}
$('hide').onclick=()=>{auto=false;$('auto').textContent='自动';clearTimeout(timer);$('novel').className='clear'}
$('auto').onclick=()=>{auto=!auto;$('auto').textContent=auto?'停止':'自动';if(!writing)later()}
$('novel').onclick=e=>{if($('novel').className==='browse'&&travel>6){travel=0;return}if(!e.target.closest('button')||e.target===$('next'))advance()}
$('start').onclick=begin;$('skip').onclick=()=>launch();$('resume').onclick=()=>launch(save.run)
addEventListener('resize',()=>{if(mode==='novel'&&typeof lines[idx].pic==='number')picture(lines[idx].pic)})
addEventListener('keydown',e=>{if($('panel').open||e.code!=='Space'||e.repeat)return;e.preventDefault();if(mode==='walk'&&pos>=.999)holdAt=performance.now();else if(mode==='walk')step(.15);else if(mode==='novel'){if(!$('action').hidden&&!$('novel').className)completeTask();else advance()}else if(mode==='home')begin()})
addEventListener('keyup',e=>{if(e.code==='Space')release()})

let actionValue=0,sc=null,disabled=false,taskDone=false,busy=false,drag=0,press=0,origin=0,panX=0,panY=0,travel=0,signal=0
const tasks={
 fade:['↑','向上推起红色推子','drag',[.67,1.1,1.09]],
 play:['▶','按下播放键 · A 面','tap',[-.22,.93,.19]],
 cue:['↗','打开耳机返送','tap',[.67,1.12,.78]],
 tray:['↑','向上提起相纸','drag',[0,1,.05]],
 shutter:['◎','按下快门','tap',[1,1,.95]],
 bell:['♪','拨动车铃','tap',[-1.2,1.21,.11]],
 flip:['↻','按住倒带 · B 面','hold',[-.14,1.21,.19]],
 record:['●','按住录下清晨的海','hold',[.88,.92,-1.44]]
}
const locations={studio:'广播室',roof:'摄影楼天台',lab:'暗房',pier:'防波堤',stop:'南湾大学站'}
function placeAction(pt){
 if($('action').hidden)return
 let x=innerWidth*(.5+pt.x*.5),y=innerHeight*(.5-pt.y*.5)
 $('action').style.left=Math.max(109,Math.min(innerWidth-109,x))+'px'
 $('action').style.top=Math.max(99,Math.min($('box').getBoundingClientRect().top-67,y))+'px'
}
function prepareTask(id){
 let [symbol,label]=tasks[id];$('action').innerHTML='<i data-symbol="'+symbol+'"></i><em>'+label+'</em>'
 $('action').style.left='50%';$('action').style.top='40%';show('action');progress(0)
 if(!disabled)sc?.pin(tasks[id][3])
}
function progress(n){actionValue=Math.max(0,Math.min(1,n));$('action').style.setProperty('--p',actionValue*100+'%')}
function tone(freq,length,delay=0,vol=.048){
 if(!ctx||muted)return
 const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;o.frequency.value=freq;o.connect(g).connect(ctx.destination);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+length);o.start(t);o.stop(t+length+.01)
}
function chime(){
 if(answers[1]){for(let d of [0,.29]){tone(680,.25,d);tone(1348,.17,d,.018)}}
 else [1398,1771,2088].forEach((f,i)=>tone(f,.49,.16*i))
}
function ocean(){
 if(!ctx||muted)return
 let n=ctx.createBufferSource(),g=ctx.createGain(),b=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),f=b.getChannelData(0),z=0
 for(let i=0;i<f.length;i++){z=z*.976+.024*(Math.random()-.5);f[i]=z*Math.sin(piWave(i/f.length))*.96}
 n.buffer=b;g.gain.value=1;n.connect(g).connect(ctx.destination);n.start()
}
function piWave(x){return Math.PI*x}
function completeTask(){
 if(busy||taskDone||$('action').hidden)return
 busy=true;let id=lines[idx].task,c=++signal
 progress(1);show('action',false);noise(.18)
 if(id==='bell'){tone(1350,1.42,.49);tone(2736,1.04,.53,.025)}
 if(id==='cue')chime()
 if(id==='fade'||id==='flip')noise(1.67)
 if(id==='shutter'){fx('flash');tone(200,.1)}
 if(id==='record')ocean()
 if(id==='tray')tone(570,.41)
 if(id==='play'){$('voice').currentTime=0;$('voice').volume=.92;play('voice')}
 setTimeout(()=>{if(c!==signal)return;busy=false;taskDone=true;idx++;render()},id==='play'?480:id==='tray'||id==='bell'?1160:750)
}
function pressTask(y){
 if($('action').hidden||busy||$('panel').open)return
 origin=y;press=performance.now();let task=tasks[lines[idx].task]
 if(task[2]==='tap'){completeTask();return}
 let token=signal
 function tick(t){if(token!==signal||!press||busy||$('panel').open)return
 if(task[2]==='hold')progress((t-press)/1250)
 if(actionValue>=.98)completeTask();else requestAnimationFrame(tick)}
 requestAnimationFrame(tick)
}
$('action').onpointerdown=e=>{e.preventDefault();$('action').setPointerCapture(e.pointerId);pressTask(e.clientY)}
$('action').onpointermove=e=>{if(press&&!busy&&!$('action').hidden&&tasks[lines[idx].task][2]==='drag'){
 progress((origin-e.clientY)/Math.min(108,innerHeight*.16));if(actionValue>=.98)completeTask()}}
function cancelPress(){press=0;if(!busy&&!$('action').hidden)progress(0)}
addEventListener('pointerup',cancelPress);addEventListener('pointercancel',cancelPress)
$('action').onclick=e=>{if(e.detail===0)completeTask()}
function stopBrowse(){
 $('novel').className='';panX=panY=0;drag=0
 if(mode==='novel')caption(lines[idx])
}
function caption(l){$('chapter').textContent='0'+(l.ch+1)+'　/　'+chapters[l.ch]+(typeof l.pic==='string'?'　·　'+locations[l.pic.split('.')[0]]:'')+(l.end?'　·　终':'')}
function explore(){
 if(busy)return
 auto=false;clearTimeout(timer);$('auto').textContent='自动'
 $('novel').className='browse';$('chapter').textContent='拖动环视　·　轻触回到故事'
}
$('inspect').onclick=explore
$('novel').onpointerdown=e=>{if($('novel').className==='browse'){drag=[e.clientX,e.clientY];travel=0}}
$('novel').onpointermove=e=>{if(drag){let x=e.clientX-drag[0],y=e.clientY-drag[1];travel+=Math.abs(x)+Math.abs(y);drag=[e.clientX,e.clientY];panX=Math.max(-.75,Math.min(.75,panX+x/innerWidth));panY=Math.max(-.45,Math.min(.45,panY+y/innerHeight))}}
addEventListener('pointerup',()=>drag=0)
function changeShot(l,old){
 let key=l.pic,is3=typeof key==='string'&&!disabled,prev=old?.pic
 if(key!==lastPic){
 if(l.ch===8&&old?.ch!==8)fx('sea')
 else if(l.ch!==old?.ch)fx('rewind')
 else if(!is3||typeof prev!=='string'||prev.split('.')[0]!==key.split('.')[0])fx('flash')
 lastPic=key
 }
 if(is3)try{
 sc??=theatre($('stage'));sc.view(key,l.who);sc.pin(null)
 }catch(e){console.warn(e);disabled=true;is3=false}
 show('stage',is3);show('art',!is3);show('inspect',is3)
 if(!is3)picture(typeof key==='string'?({studio:0,roof:4,stop:2,pier:3,lab:1})[key.split('.')[0]]:key)
 if(l.text.startsWith('塑料凳蹭')||l.text.startsWith('第一层是浪'))ocean()
 if(l.text.includes('一声迟到的车铃'))tone(1350,1.5,.65)
}
$('music').onended=()=>{$('music').src=$('music').src.endsWith('summer.mp3')?'after.mp3':'summer.mp3';if(mode==='novel')play('music')}
function album(){
 let list=chapters.map((s,i)=>['0'+(i+1)+'　'+(save.seen?.[i]?s:'尚未收听'),()=>launch(save.seen[i])])
 panel('回忆手册','九章　·　'+Object.keys(save.ends||{}).length+' / 3 个结局<br>选择已收听的章节，从当时的选择重新开始。',list)
 let cards=document.createElement('div');cards.className='cards'
 $('content').querySelectorAll('button').forEach((b,i)=>{
 let img=[0,4,0,4,3,1,2,0,3][i]
 b.disabled=!save.seen?.[i]
 b.style.backgroundImage='linear-gradient(0deg,#01152cea,transparent 90%),url('+(img===4?'cover':'film')+'.png)'
 b.style.backgroundSize='100% 100%, '+(img===4?'cover':'200% 200%')
 b.style.backgroundPosition='center,'+(img===4?'68% center':(img%2?100:0)+'% '+(img>1?100:0)+'%')
 cards.append(b)
 })
 $('content').append(cards)
 let p=document.createElement('p');p.textContent=ends.map(s=>save.ends?.[s]?'✦ '+s:'◇ 未解锁').join('　');$('content').append(p)
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){clearTimeout(timer);$('music').pause();$('voice').pause()}
 else if(mode==='novel'){play('music');if(!writing)later()}
})
