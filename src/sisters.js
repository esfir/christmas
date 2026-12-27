;(()=>{
const main=document.querySelector('main'),section=main.querySelector('section')
const content=JSON.parse(document.querySelector('#greeting').textContent)
let seen=false,flight,raf,observer
function start(){
 const instant=seen||matchMedia('(prefers-reduced-motion: reduce)').matches
 seen=true
 main.classList.add('joined')
 if(instant)main.classList.add('done')
 flight=document.createElement('div')
 flight.id='flight'
 flight.innerHTML='<canvas></canvas><h2></h2><p></p>'
 main.insertBefore(flight,section)
 const [canvas,title,words]=flight.children,g=canvas.getContext('2d')
 title.textContent=content.sisters.replace(', ',',\n').replace(' сёстры!','\nсёстры!')
 words.textContent=content.years
 const clamp=v=>Math.min(1,Math.max(0,v)),ease=v=>v*v*(3-2*v)
 const windows=[[.272,.64],[.755,.63]]
 let elapsed=instant?12:0,last=performance.now(),w,h,r,cx,cy
 function shine(x,y,size,a){
  const light=g.createRadialGradient(x,y,0,x,y,size)
  light.addColorStop(0,'#fffde5');light.addColorStop(.12,'#ffecab');light.addColorStop(.35,'#ffc25288');light.addColorStop(1,'#ffae2900')
  g.globalAlpha=a;g.fillStyle=light;g.fillRect(x-size,y-size,size*2,size*2)
 }
 function frame(now){
  if(!flight)return
  elapsed+=Math.min(.1,(now-last)/1000);last=now
  const t=elapsed
  if(w!==main.clientWidth||h!==main.clientHeight){
   w=main.clientWidth;h=main.clientHeight
   const d=Math.min(devicePixelRatio,2)
   canvas.width=w*d;canvas.height=h*d;g.setTransform(d,0,0,d,0,0)
   cx=w/2;cy=h*.278;r=Math.min(.44*w,.208*h,274)
   title.style.cssText='top:'+(cy+.045*r)+'px;width:'+r*1.55+'px;font-size:'+r*.157+'px'
  }
  g.clearRect(0,0,w,h)
  const b=document.querySelector('#world').getBoundingClientRect()
  function point(i,u){
   const side=i?1:-1
   const x=b.left+b.width*windows[i][0],y=b.top+b.height*windows[i][1]
   if(u<3.6){
    const q=ease(clamp((u-.95-i*.22)/(2.65-i*.22)))
    return [x+(cx-x)*q+side*Math.sin(q*Math.PI*2)*r*.18,y+(cy-y)*q-Math.sin(q*Math.PI)*r*.3]
   }
   if(u<5.4){
    const q=(u-3.6)/1.8,ang=q*Math.PI*3
    return [cx+side*r*.35*Math.sin(ang)*Math.sin(q*Math.PI),cy+r*(.26*Math.sin(ang*2)*side*Math.sin(q*Math.PI)-.34*ease(q))]
   }
   const q=clamp((u-5.4)/2.35)
   const arc=(a,b,c,d,p)=>a*(1-p)**3+3*b*p*(1-p)**2+3*c*p*p*(1-p)+d*p**3
   const v=q<.5?q*2:q*2-1
   return [cx+side*r*(q<.5?arc(0,.39,1.04,.91,v):arc(.91,.82,.29,0,v)),cy+r*(q<.5?arc(-.34,-.99,-.67,-.08,v):arc(-.08,.32,.55,.88,v))]
  }
  for(let i=0;i<2;i++){
   const [x,y]=point(i,0)
   shine(x,y,b.width*.104,clamp((t-.3-i*.28)*2)*(.66+.1*Math.cos(t*2)))
   const end=Math.min(t,7.75)
   g.lineWidth=1.6;g.strokeStyle='#ffdf86';g.shadowBlur=8;g.shadowColor='#ffad30'
   g.beginPath()
   for(let v=Math.max(.94,t-.68);v<Math.min(end,5.4);v+=.016)g.lineTo(...point(i,v))
   g.globalAlpha=.7;g.stroke()
   if(end>=5.4){
    g.beginPath()
    for(let j=0;j<=96;j++)g.lineTo(...point(i,5.4+(end-5.4)*j/96))
    g.globalAlpha=1;g.stroke()
   }
   g.shadowBlur=0
   if(t>1)shine(...point(i,end),19,clamp(8.7-t))
   if(t>=5.4)for(let k=0;k<23;k++){
    const u=5.4+k*.104
    if(u<end)shine(...point(i,u),3.6,.6+.35*Math.sin(t*2+k*31))
   }
  }
  if(t>7.5)title.style.opacity=1
  if(t>9)words.style.opacity=1
  if(!instant)raf=requestAnimationFrame(frame)
 }
 frame(last)
 if(instant){observer=new ResizeObserver(()=>frame(last));observer.observe(main)}
}
new MutationObserver(()=>{
 if(!main.classList.contains('final')){
  observer?.disconnect();cancelAnimationFrame(raf);flight?.remove();flight=null;return
 }
 if(flight||document.querySelector('#together'))return
 if(seen){start();return}
 const btn=document.createElement('button')
 btn.id='together';btn.className='hint';btn.textContent=content.more
 section.append(btn)
}).observe(main,{attributes:true,attributeFilter:['class']})
main.addEventListener('click',e=>{
 if(!main.classList.contains('final')||flight||e.target.closest('#sound'))return
 e.stopImmediatePropagation()
 const btn=document.querySelector('#together')
 if(btn&&Number(getComputedStyle(btn).opacity)>.3)start()
},true)
})()
