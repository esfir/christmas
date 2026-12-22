import '@fontsource/cormorant-garamond/cyrillic-500.css'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/manrope/cyrillic-500.css'
import '@fontsource/manrope/latin-500.css'
import '@fontsource/marck-script/cyrillic-400.css'
import './style.css'
import t from './content'
import {config as c} from './settings'
import * as music from './music'
const $=(s:string)=>document.querySelector<HTMLElement>(s)!
const root=$('main'),world=$('#world'),star=$('#star'),section=$('section'),sound=$('#sound')
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let scene='',active=-1,ready=0,opened=false,returning=false
const lit=new Set<number>()
const layers=Array.from({length:14},(_,i)=>{
 const img=new Image();img.src=i===13?'./town.webp':'./'+i+'.webp';world.append(img);return img
})
const spots=c.points.map(([x,y],i)=>{
 const b=document.createElement('button');b.className='spot';b.style.left=x+'%';b.style.top=y+'%';b.ariaLabel=t.titles[i];b.hidden=true;world.append(b);return b
})
star.ariaLabel=t.touch
function audioIcon(){
 sound.ariaLabel=t.audio[+music.muted]
 sound.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-5v16l-5-5H3z M'+(music.muted?'16 10l5 5m0-5-5 5':'16 8q4 4 0 8m3-11q7 7 0 14')+'"/></svg>'
}
sound.onclick=e=>{e.stopPropagation();music.toggle();audioIcon()}
let clock=0,last=performance.now(),jobs:{at:number,fn:()=>void}[]=[]
function after(ms:number,fn:()=>void){jobs.push({at:clock+ms,fn})}
function paint(i:number){layers[i].classList.add('on')}
const p=(s:string,d=0)=>'<p style="animation-delay:'+d+'s">'+s+'</p>'
const hint=(s=t.next)=>'<button class="hint">'+s+'</button>'
const quote=(s:string,r:string)=>p(s)+'<small>'+r+'</small>'+hint(t.more)
if(t.extra)root.dataset.extended="true"

const lamps=[[22,76,15,14],[73,76,15,14],[29,68,8,7],[63,68,8,7],[35,64,6,5],[57.5,64,6,5]]
let roadStart=0
function prepareRoad(){
 if(!t.road||document.querySelector('#road'))return
 const road=document.createElement('div')
 road.id='road'
 for(const [x,y,w,h] of lamps){
 const shadow=document.createElement('i')
 shadow.style.maskImage='radial-gradient(ellipse '+w+'% '+h+'% at '+x+'% '+y+'%,black 42%,transparent)'
 road.append(shadow)
 }
 world.append(road)
}
const again='<div id="again"><button>'+t.read+'</button><button>'+t.restart+'</button></div>'
if(t.road)root.dataset.journey='true'
const screens={
 load:'<h2>'+t.for+'</h2>'+p(t.warm),
 intro:'<h1>'+t.intro+'</h1>'+p(t.gift)+hint(t.touch),
 john:quote(t.john,t.jref),story:p(t.story[0])+p(t.story[1],.55)+hint(t.more),
 lights:p(t.thanks)+'<small>'+t.light+'</small>',
 cascade:'',reflection:p(t.shine)+p(t.heart,2.8)+hint(t.more),
 gratitude:p(t.gratitude)+hint(t.more),
 matt:quote(t.matt,t.mref),
 envelope:'<div class="paper" id="mail"><strong class="paper"></strong><i></i><b></b><em></em><img src="./fir.webp" class="fir"><span>'+t.to+'<small>'+t.love+'</small></span><button aria-label="'+t.open+'"></button></div><br>'+hint(t.open),
 letter:'<article class="paper" tabindex="0"><img class="fir" src="./fir.webp">'+t.letter.map(s=>p(s)).join('')+'<button><img src="./star.svg" alt="">'+t.wish+'</button></article>',
 bless:t.bless.map((s,i)=>p(s,i*1.6)).join('')+'<small style="animation-delay:'+(t.road?5.8:3.7)+'s">'+t.ref+'</small>'+hint(),
 final:'<h1>'+t.final+'</h1>'+p(t.home)+(t.extra?p(t.extra,3):'')+'<div class="signature">'+t.signature+'</div>'+(t.road?hint(t.more):again),
 prayer:p(t.prayer)+hint(t.more),
 road:p(t.road,6.6)+'<h2 style="animation-delay:10s">'+t.welcome+'</h2>'+p(t.embrace,11.5)+again
}
function show(name:string){
 scene=name;root.className=name;section.className=''
 star.toggleAttribute('disabled',name!=='intro')
 section.innerHTML=name==='message'?'<h2>'+t.titles[active]+'</h2>'+p(t.messages[active])+hint():screens[name]
 ready=clock+(reduced?150:name==='reflection'?3600:name==='bless'?4200:700)
 if(['bless','reflection'].includes(name))section.lastElementChild!.setAttribute('style','animation-delay:'+(name==='bless'?4:3.2)+'s')
 spots.forEach(b=>b.hidden=name!=='lights')
 if(name==='bless'&&t.road){
 prepareRoad()
 section.lastElementChild!.setAttribute('style','animation-delay:6.2s')
 if(!reduced)ready=clock+6600
 }
 if(name==='road'){
 music.volume(true);roadStart=clock
 if(!reduced&&!returning)ready=clock+12000
 const road=$('#road')
 if(!returning){
 Array.from(road.children).forEach((lamp,i)=>after(reduced?0:1600+i*670,()=>{
 lamp.classList.add('kindled')
 if(scene==='road'&&!reduced)music.chime([67,71,74,76,79,83][i])
 }))
 }else root.classList.add('revisit')
 }
 if(name==='cascade')cascade()
 if(name==='letter'){music.volume(true);$('article').focus({preventScroll:true})}
 if(name==='final')music.volume()
}
function go(name:string,delay=c.transition){
 ready=Infinity;section.className='out';spots.forEach(b=>b.hidden=true)
 after(reduced?80:delay,()=>show(name))
}
function light(i:number){
 active=i;let [x,y]=c.points[i];world.style.transformOrigin=x+'% '+y+'%';world.style.transform='scale('+c.zoom+')'
 if(!lit.has(i)){
 lit.add(i);spots[i].classList.add('lit');music.chime(c.notes[i]);burst(x,y)
 if(i===0)paint(5)
 else{paint(i===1?7:8);after(750,()=>paint(i===1?6:9))}
 }
 go('message',850)
}
let startLight=0
function cascade(){
 startLight=clock
 music.volume(false,true)
 c.points.forEach(([x,y],i)=>after(1000+i*260,()=>burst(x,y,35,true)))
 c.chain.forEach((time,i)=>after(time,()=>{
 if(i<4){paint(10+i);music.chime([72,76,79,84][i]);const [x,y]=[[20,71],[67,48],[29,56],[50,83]][i];burst(x,y)}
 else if(i===4)star.classList.add('bright')
 else{show('reflection');star.classList.remove('bright')}
 }))
}
root.onclick=e=>{
 if(clock<ready)return
 const target=(e.target as Element).closest('button')
 switch(scene){
 case 'intro':
 if(target!==star&&!target?.classList.contains('hint'))return
 music.begin();audioIcon();sound.hidden=false;music.chime(84);star.classList.add('bright');burst(50,13,70)
 after(1200,()=>star.classList.remove('bright'));go('john',1100);break
 case 'john':go('story');break
 case 'story':go('lights');break
 case 'lights':if(target&&spots.includes(target))light(spots.indexOf(target));break
 case 'message':world.style.transform='';go(lit.size===3?'cascade':'lights');break
 case 'reflection':go(t.gratitude?'gratitude':'matt');break
 case 'gratitude':go('matt');break
 case 'matt':go('envelope');break
 case 'envelope':
 if(!target||opened)return
 opened=true;ready=Infinity;music.rustle();$('#mail').classList.add('open');$('.hint').style.visibility='hidden'
 after(reduced?100:c.open,()=>show('letter'));break
 case 'letter':if(target){music.chime(79);music.volume();burst(50,55,110,true);go(returning?(t.road?'road':'final'):'bless',1100)}break
 case 'bless':go(t.prayer?'prayer':'final');break
 case 'prayer':go('final');break
 case 'final':if(t.road){go('road');break}
 case 'road':if(target){if(target===$('#again button')){returning=true;go('letter')}else location.reload()}
 }
}
show('load')
Promise.all([...layers.slice(0,5).map(img=>img.decode()),document.fonts.ready]).then(()=>{
 layers.slice(0,5).forEach((_,i)=>paint(i));after(c.load,()=>go('intro'))
})
const canvas=document.querySelector('canvas')!,g=canvas.getContext('2d')!
let w=0,h=0
function size(){
 w=root.clientWidth;h=root.clientHeight;let d=Math.min(devicePixelRatio,2)
 canvas.width=w*d;canvas.height=h*d;g.scale(d,d)
}
new ResizeObserver(size).observe(root);size()
const rnd=Math.random
const snow=c.snow.flatMap((n,i)=>Array.from({length:reduced?0:n},()=>({x:rnd(),y:rnd(),v:(10+i*20)*(1+rnd()),r:[.65,1.35,2.7][i]*(.7+rnd()*.65),a:rnd()})))
const sparks:any[]=[]
function burst(x:number,y:number,n=28,rise=false){
 if(reduced)return
 const box=world.getBoundingClientRect()
 for(let i=0;i<n;i++)sparks.push({x:box.left+box.width*x/100,y:box.top+box.height*y/100,t:clock,angle:rnd()*6.28,r:rnd()*110,d:c.rise*(1+rnd()),rise})
}
function glow(x:number,y:number,r:number,a:number,color='255,185,69'){
 let grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,'rgba('+color+','+a+')');grad.addColorStop(1,'rgba('+color+',0)');g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r)
}
function frame(now:number){
 requestAnimationFrame(frame)
 let dt=Math.min(220,now-last);last=now;if(document.hidden||!w||!h)return
 clock+=dt;const due=jobs.filter(j=>j.at<=clock);jobs=jobs.filter(j=>j.at>clock);due.forEach(j=>j.fn())
 g.clearRect(0,0,w,h)
 const b=world.getBoundingClientRect(),X=x=>b.left+x*b.width/100,Y=y=>b.top+y*b.height/100,s=reduced?0:clock/1000
 for(let i=0;i<42;i++)glow((i*177.37)%w,(i*93.9)%(h*.32),1.9,.55+.42*Math.sin(s*1.5+i),'255,244,204')
 if(scene==='road'){
 const r=$('#road').getBoundingClientRect(),rx=x=>r.left+r.width*x/100,ry=y=>r.top+r.height*y/100
 for(let k=0;k<11;k++){const q=(s/7+k/11)%1;glow(rx(69+q*7+Math.sin(q*7)*1.3),ry(29-q*11),r.width*(.013+.063*q),.12*(1-q),'227,235,255')}
 lamps.forEach(([x,y],i)=>{if(reduced||returning||clock-roadStart>1600+670*i)glow(rx(x),ry(y-.7),r.width*.067,.3+.06*Math.sin(s*2+i))})
 }else for(const i of lit){
 let [x,y]=c.points[i];glow(X(x),Y(y),b.width*.15,.22+.06*Math.sin(s*2+i))
 glow(X(x),Y(i===0?82:75),b.width*.14,.25)
 if(i===1)for(let k=0;k<8;k++){let q=(s/6+k/8)%1;glow(X(89+q*7+Math.sin(q*7)*2),Y(48-q*12),b.width*(.02+.06*q),.13*(1-q),'225,231,236')}
 if(i===2)for(let j=0;j<29;j++)glow(X(46+Math.sin(j*47)*j*.37),Y(48+j*.82),4,.5+.48*Math.sin(s*2+j))
 }

 if(scene==='cascade'&&!reduced){
 const paths=[...c.points,[20,71],[67,48],[29,56],[50,83],[50,9]]
 for(let j=0;j<7;j++){
 let [x,y]=paths[j],[u,v]=paths[Math.max(3,j+1)]
 for(let k=0;k<19;k++){
 let q=(clock-startLight-1000-2000*Math.max(0,j-2)-k*27)/2000
 if(q<0||q>1)continue
 let a=X(x+(u-x)*q),b=Y(y+(v-y)*q-11*Math.sin(q*Math.PI)+.3*Math.sin(q*33+k))
 glow(a,b,k?4:12,1-k/19);glow(a,b,2,1-k/19,'255,255,215')
 }
 }
 }
 for(const f of snow){
 f.y+=dt*f.v/1000/h;if(f.y>1.01)f.y=-.01
 const x=f.x*w+Math.sin(s*.64+f.a*85)*15,y=f.y*h
 let warm=false
 for(const i of lit){let [u,v]=c.points[i];if(Math.abs(X(u)-x)<65&&Math.abs(Y(v)-y)<90)warm=true}
 if(f.r>2)glow(x,y,f.r*1.6,.47,warm?'255,206,92':'234,246,255')
 else{g.fillStyle=warm?'#ffde88':'#f1faff';g.globalAlpha=.34+.59*f.a;g.beginPath();g.arc(x,y,f.r,0,6.29);g.fill();g.globalAlpha=1}
 }
 for(let i=sparks.length-1;i>=0;i--){
 let a=sparks[i],q=(clock-a.t)/a.d;if(q>1){sparks.splice(i,1);continue}
 let x=a.x+Math.cos(a.angle)*a.r*q,y=a.y+Math.sin(a.angle)*a.r*q-(a.rise?180:35)*q
 glow(x,y,5,1-q);glow(x,y,2,1-q,'255,255,215')
 }
}
requestAnimationFrame(frame)
