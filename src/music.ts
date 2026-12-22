import {config as c} from './settings'
let ctx:AudioContext,master:GainNode,next=0,bar=0
export let muted=false
let quiet=false,rich=false
const tune=[
'67:3 69 67:2 64:6','67:3 69 67:2 64:6','74:4 74:2 71:6','72:4 72:2 67:6',
'69:4 69:2 72:3 71 69:2','67:3 69 67:2 64:6','69:4 69:2 72:3 71 69:2','67:3 69 67:2 64:6',
'74:4 74:2 77:3 74 71:2','72:6 76:6','72:3 67 64:2 67:3 65 62:2','60:10']
const chords=[[48,55,64],[48,55,64],[43,55,62],[48,55,64],[41,53,60],[48,55,64],[41,53,60],[48,55,64],[43,55,62],[48,55,64],[48,55,64],[48,55,64]]
function tone(n:number,t:number,d:number,a:number,attack=.012,ratio=1){
 const o=ctx.createOscillator(),g=ctx.createGain()
 o.frequency.value=440*2**((n-69)/12)*ratio
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+attack);g.gain.exponentialRampToValueAtTime(.00001,t+d)
 o.connect(g).connect(master);o.start(t);o.stop(t+d+.02)
}
function schedule(){
 if(ctx.state!=='running'||next>ctx.currentTime+.5)return
 next=Math.max(next,ctx.currentTime+.03)
 let t=next,b=c.beat
 for(const s of tune[bar].split(' ')){
 const [n,d=1]=s.split(':').map(Number)
 tone(n,t,2.2+d*b,.22);tone(n+12,t,1.3,.039);tone(n,t,1,.02,.008,3.01)
 if(rich||bar%3===0)tone(n+12,t,3,.023,.04,1.002)
 t+=d*b
 }
 const chord=chords[bar]
 ;[0,1,2,1,2,1,0,1,2,1,2,1].forEach((j,i)=>tone(bar===10&&i>=6?[43,55,62][j]:chord[j],next+i*b,2.9,j?.053:.105))
 for(let n of chord)for(let q of [.997,1.003])tone(n,next,8,rich?.061:.025,1.5,q)
 next+=12*b;bar=(bar+1)%12
}
export function volume(low=false,full=false){
 quiet=low;rich=full
 master?.gain.setTargetAtTime(muted?0:c.volume*(low?.42:full?1.18:1),ctx.currentTime,.12)
}
export function toggle(){muted=!muted;volume(quiet,rich)}
function noise(d:number,hz:number,a:number,loop=false){
 const buf=ctx.createBuffer(1,Math.floor(ctx.sampleRate*d),ctx.sampleRate),data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(loop?1:Math.sin(Math.PI*i/data.length)**2*(.55+.45*Math.sin(i*.00041)))
 const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain()
 s.buffer=buf;s.loop=loop;f.frequency.value=hz;g.gain.value=a;s.connect(f).connect(g).connect(master);s.start()
}
export function begin(){
 ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination);volume();ctx.resume();noise(4,320,.046,true)
 setInterval(schedule,180);document.addEventListener('visibilitychange',()=>document.hidden?ctx.suspend():ctx.resume())
}
export function chime(n:number){if(!ctx)return;[1,2.01,3.98].forEach((q,i)=>tone(n,ctx.currentTime+.01,3-i*.5,.14/(i+1),.01,q))}
export function rustle(){noise(1.45,3900,.14)}
