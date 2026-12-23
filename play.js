const $=id=>document.getElementById(id),show=(id,b=true)=>$(id).hidden=!b
let mx=0,my=0,pos=0,opening=0,landed=false,mode='home',stopScene,ctx,muted=false,auto=false,timer,type,seq=0,down=0,heard=false,idx=0,answers=[],lines=[],writing=false,lastPic=-1,holdAt=0
let save={},key='renran.v1'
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
function later(){clearTimeout(timer);if(auto&&!lines[idx].opts&&lines[idx].end==null)timer=setTimeout(()=>{if(!$('panel').open)advance()},2400)}
function finish(){
 clearInterval(type);writing=false;let l=lines[idx];$('words').textContent=l.text;$('options').replaceChildren()
 if(l.opts)l.opts.forEach((s,j)=>{let b=document.createElement('button');b.textContent=s;b.onclick=()=>{answers.push(j);lines=story(answers);idx++;render()};$('options').append(b)})
 later()
}
function render(){
 let l=lines[idx],old=lines[idx-1];clearTimeout(timer);clearInterval(type)
 if(l.pic!==lastPic){fx(l.ch===4?'sea':old?.ch!==l.ch||idx===3?'rewind':'flash');picture(l.pic);lastPic=l.pic}
 if(idx===1){$('voice').currentTime=0;play('voice')}else $('voice').pause()
 $('chapter').textContent='0'+(l.ch+1)+'　/　'+chapters[l.ch]+(l.end?'　·　终':'')
 $('who').textContent=l.who;$('words').textContent='';$('options').replaceChildren();$('next').textContent=l.end?'结局　✧':l.opts?'请选择':'继续　▾';$('auto').textContent=auto?'停止':'自动'
 let j=0;writing=true;type=setInterval(()=>{if(++j>=l.text.length)finish();else $('words').textContent=l.text.slice(0,j)},34)
 save.run={idx,answers:answers.slice()};save.seen??={};save.seen[l.ch]??={idx,answers:answers.slice()}
 if(l.end){save.ends??={};save.ends[l.end]=true}persist()
}
function advance(){
 if(mode!=='novel'||$('panel').open)return
 if($('box').hidden){show('box');return}
 if(writing)return finish()
 if(lines[idx].opts)return
 if(lines[idx].end)return endPage()
 idx++;render()
}
function panel(title,desc,buttons=[]){
 clearTimeout(timer);$('content').innerHTML='<h2>'+title+'</h2><p>'+desc+'</p>';buttons.forEach(([s,fn])=>{let b=document.createElement('button');b.textContent=s;b.onclick=()=>{$('panel').close();fn()};$('content').append(b)});$('panel').showModal();$('panel').scrollTop=0
}
function album(){
 panel('回忆手册','已听见 '+Object.keys(save.ends||{}).length+' / 3 个结局　·　选择已解锁的章节重听。',chapters.map((s,i)=>[save.seen?.[i]?'0'+(i+1)+'　'+s:'◇　尚未收听',()=>save.seen?.[i]?launch(save.seen[i]):album()]).concat([['结局　'+ends.map(s=>save.ends?.[s]?s:'？？').join(' · '),album]]))
}
function endPage(){panel('终曲 · '+lines[idx].end,'感谢收听《青春荏苒》。<br>林澈　播音系　／　周屿　摄影系<br>北海 · 南湾大学广播站　FM 98.6',[['回到最后的选择',()=>launch({idx:lines.findLastIndex(x=>x.opts),answers:answers.slice(0,3)})],['回忆手册',album],['返回标题',back]])}
$('menu').onclick=()=>panel('青春荏苒','六月，北海。一盒卡住的磁带，一场迟到的告白。<br>滑动或点按前进，按住推门。对白可用空格键继续。进度自动保存在此浏览器。',[['回忆手册',album],['返回标题',back]])
$('album').onclick=album;$('close').onclick=()=>$('panel').close();$('panel').onclose=()=>{if(mode==='novel'&&!writing)later()}
$('log').onclick=()=>{panel('收听记录',lines.slice(0,idx+1).map(l=>'<b>'+l.who+'</b><br>'+l.text).join('<br><br>'));$('panel').scrollTop=$('panel').scrollHeight}
$('hide').onclick=()=>{auto=false;$('auto').textContent='自动';clearTimeout(timer);show('box',false)}
$('auto').onclick=()=>{auto=!auto;$('auto').textContent=auto?'停止':'自动';if(!writing)later()}
$('novel').onclick=e=>{if(!e.target.closest('button')||e.target===$('next'))advance()}
$('start').onclick=begin;$('skip').onclick=()=>launch();$('resume').onclick=()=>launch(save.run)
addEventListener('resize',()=>{if(mode==='novel')picture(lines[idx].pic)})
addEventListener('keydown',e=>{if($('panel').open||e.code!=='Space'||e.repeat)return;e.preventDefault();if(mode==='walk'&&pos>=.999)holdAt=performance.now();else if(mode==='walk')step(.15);else if(mode==='novel')advance();else if(mode==='home')begin()})
addEventListener('keyup',e=>{if(e.code==='Space')release()})
