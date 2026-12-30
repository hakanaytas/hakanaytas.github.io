const ctx=c.getContext('2d'),names=['HAKAN','ŞÜKRAN'],colors=['#ff8935','#cd8aff'],images=['hakan','sukran','sur'].map(n=>{let i=new Image;i.src=n+'.png';return i}),statusEl=document.querySelector('#status')
let me=location.hash==='#sukran'?1:location.hash==='#hakan'?0:(()=>{try{return +localStorage.devlerSide||0}catch{return 0}})(),live=false,host=false,remote=0,pressed=0,latch=0,ac,mute=false,started=false,world,particles=[],shake=0,ai=0,think=0,clock=0
async function full(){try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();await screen.orientation.lock('landscape')}catch{}}
function wake(){if(!started||!window.tapped){started=true;window.tapped=true;full()}if(!ac&&window.AudioContext)ac=new AudioContext();ac?.resume()}
function sound(f,len){if(!ac||mute)return;let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(34,t+len);g.gain.setValueAtTime(.33,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(ac.destination);o.start();o.stop(t+len)}
vol.onclick=()=>{mute=!mute;vol.textContent=mute?'Ses kapalı':'Ses açık'}
swap.onclick=()=>{if(!live){me=1-me;try{localStorage.devlerSide=me}catch{};reset()}}
addEventListener('pointerdown',wake)
const keys={ArrowLeft:1,ArrowRight:2,ArrowUp:4,a:1,d:2,w:4,j:8,k:16,l:32,' ':64}
function down(k){pressed|=k;latch|=k}
for(let el of pad.children){let k=+el.dataset.k;el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);down(k);el.classList.add('on')};el.onlostpointercapture=()=>{pressed&=~k;el.classList.remove('on')}}
onkeydown=e=>{if(keys[e.key]){e.preventDefault();wake();down(keys[e.key])}}
onkeyup=e=>pressed&=~keys[e.key]
onblur=()=>pressed=latch=0
function reset(wins=[0,0]){world={p:[365,835].map(x=>({x,y:0,v:0,h:100,e:30,f:0,a:0,t:0,stun:0,hit:false})),time:60,intro:1.9,end:0,wins,win:-1,shots:[],event:0};ai=think=0;particles=[]}
reset()
function impact(i,damage,block){
 let w=world,p=w.p[i],q=w.p[1-i],s=i?1:-1
 p.h=Math.max(0,p.h-(block?1:damage));p.x=Math.max(122,Math.min(1078,p.x+s*(block?10:damage*3)))
 p.e=Math.min(100,p.e+9);q.e=Math.min(100,q.e+(block?5:18))
 if(!block){p.stun=.22;p.t=p.a=0;p.f=6}
 w.event++;w.fx=[p.x-54*s,352-p.y,i,block,damage];burst(w.fx)
}
function burst([x,y,i,b,d]){
 shake=b?2:d*.6;sound(b?650:175,.2)
 for(let n=0;n<26;n++){let a=Math.random()*6.28,r=Math.random()*500;particles.push({x,y,dx:r*Math.cos(a),dy:r*Math.sin(a),l:.15+Math.random()*.25,col:b?'#adffff':n%2?colors[1-i]:'#fff6a0'})}
}
function step(dt){
 let w=world,[a,b]=w.p,gap=b.x-a.x
 if(w.end>0){if((w.end-=dt)<=0)reset(Math.max(...w.wins)>=2?[0,0]:w.wins);return}
 if(w.intro>0){w.intro-=dt;return}
 w.time-=dt
 if(!live&&(think-=dt)<=0){
 let r=Math.random();think=.19+r*.24;ai=!started?0:w.p[1-me].e>=100?64:gap>205?(me?2:1)|(r<.1?4:0):r<.25?32:r<.52?8:r<.78?16:r<.88?(me?1:2):0}
 let inputs=[0,0];inputs[me]=pressed|latch;latch=0;inputs[1-me]=live?remote:ai
 w.p.forEach((p,i)=>{
 let m=inputs[i],dir=i?-1:1,move=!!(m&2)-!!(m&1)
 p.y=Math.max(0,p.y+p.v*dt);p.v=p.y?p.v-1690*dt:0
 p.stun-=dt;p.t=Math.max(0,p.t-dt);p.e=Math.min(100,p.e+dt*2)
 if(p.stun>0)return
 if(!p.t){
 p.a=0
 if(m&32&&!p.y){p.f=5;return}
 if((m&4)&&!p.y){p.v=695;p.y=1}
 p.a=(m&64)&&p.e>=100?7:m&16?4:m&8?3:0
 if(p.a){p.t=p.a===7?.69:p.a===4?.52:.34;p.hit=false;if(p.a===7)p.e=0}
 else{p.x+=move*dt*305;p.f=p.y?2:move&&Math.sin(clock*18)>-.2?1:0;return}
 }
 p.f=p.a
 if(!p.hit&&p.t<({3:.25,4:.34,7:.51})[p.a]){
 p.hit=true
 if(p.a===7)w.shots.push({x:p.x+100*dir,y:p.y+141,i})
 else if(gap<=(p.a===3?185:227)&&Math.abs(a.y-b.y)<112)impact(1-i,p.a===3?9:15,w.p[1-i].f===5)
 }
 })
 a.x=Math.max(122,Math.min(945,a.x));b.x=Math.max(255,Math.min(1078,b.x))
 if(b.x-a.x<133){a.x=(a.x+b.x-133)/2;b.x=a.x+133}
 w.shots=w.shots.filter(o=>{o.x+=(o.i?-1:1)*700*dt;let p=w.p[1-o.i];if(Math.abs(o.x-p.x)<60&&o.y>p.y&&o.y<p.y+295){impact(1-o.i,28,p.f===5);return false}return o.x>0&&o.x<1200})
 if(!a.h||!b.h||w.time<=0){w.win=a.h===b.h?-1:+(b.h>a.h);if(w.win>=0){w.wins[w.win]++;w.p[w.win].f=8;w.p[1-w.win].f=6}w.end=3.4}
}
const C=ctx
function label(s,x,y,size,col='white',align='center'){
 C.font='italic 1000 '+size+'px Arial';C.textAlign=align;C.lineJoin='round';C.lineWidth=6;C.strokeStyle='#180e20';C.strokeText(s,x,y);C.fillStyle=col;C.fillText(s,x,y)}
function glow(x,y,r,col){let g=C.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'white');g.addColorStop(.27,col);g.addColorStop(1,col+'00');C.fillStyle=g;C.fillRect(x-r,y-r,r*2,r*2)}
function fighter(p,i){
 let f=p.f,s=i?-1:1,bottom=(i?[407,407,407,820,820,820,1254,1254,1254]:[405,405,405,804,804,804,1254,1254,1254])[f],top=f<3?0:f<6?412:i?825:805
 let pivot=(i?[196,635,1021,181,569,1047,192,603,1045]:[201,624,1024,198,558,1039,211,601,1052])[f]
 let x=f%3*418,h=bottom-top
 C.save();C.translate(p.x,499);C.fillStyle='#1a0929ad';C.beginPath();C.ellipse(0,0,116,15,0,0,7);C.fill()
 C.translate(0,-p.y);C.scale(s,1)
 if(world.end&&world.win===1-i){let k=Math.min(1,(3.4-world.end)*2.6);C.translate(100*k,-62*k);C.rotate(-1.53*k)}
 let scale=Math.min(.93,innerHeight/innerWidth*1.59),sy=.795
 C.scale(scale,sy);if(images[i].naturalWidth)C.drawImage(images[i],x,top,418,h,x-pivot,-h,418,h)
 if(f===5){C.strokeStyle='#a8faff';C.lineWidth=6;C.beginPath();C.arc(-25,-223,175,-.85,.85);C.stroke()}
 if(p.e>=100||f===7)glow(f===7?144:55,-274,48+Math.sin(clock*13)*6,colors[i])
 C.restore()
 if(!world.end&&i===me&&p.y<25)label('SEN ▾',p.x,143-p.y,20,'#fff3a3')
}
let last=performance.now()
function frame(t){
 let dt=Math.min(.06,(t-last)/1000);last=t;clock+=dt
 if((started||live)&&(!live||host)){let n=Math.ceil(dt*90);for(let i=0;i<n;i++)step(dt/n)}
 let w=world
 C.save();shake*=.83;C.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake)
 if(images[2].naturalWidth)C.drawImage(images[2],0,0,1200,600)
 let g=C.createLinearGradient(0,0,0,600);g.addColorStop(0,'#100919ee');g.addColorStop(.24,'#18082411');g.addColorStop(.69,'#140b1600');g.addColorStop(1,'#10091fcc');C.fillStyle=g;C.fillRect(0,0,1200,600)
 for(let i=1;i<=50;i++){C.fillStyle='#ffdf8fbb';C.fillRect((i*671+clock*25)%1200,530-(i*23+clock*(20+i))%480,3,3)}
 w.p.forEach(fighter)
 for(let o of w.shots){for(let j=5;j>=0;j--)glow(o.x+(o.i?1:-1)*j*13,499-o.y,55-j*7,colors[o.i])}
 particles=particles.filter(o=>{o.x+=o.dx*dt;o.y+=o.dy*dt;o.dy+=500*dt;C.strokeStyle=o.col;C.lineWidth=4;C.beginPath();C.moveTo(o.x,o.y);C.lineTo(o.x+o.dx*.04,o.y+o.dy*.04);C.stroke();return(o.l-=dt)>0})
 C.restore()
 w.p.forEach((p,i)=>{
 let x=i?1162:38;label(names[i],x,43,34,'#fff6e0',i?'right':'left')
 C.save();C.translate(x,55);C.scale(i?-1:1,1)
 C.fillStyle='#170f20';C.fillRect(-3,-4,493,36);C.fillRect(-3,33,328,14)
 C.fillStyle=colors[i];C.fillRect(1,0,p.h*4.85,27);C.fillStyle='#ffffff70';C.fillRect(1,1,p.h*4.85,5)
 C.fillStyle='#ffde73';C.fillRect(0,35,p.e*3.2,9)
 for(let j=0;j<2;j++){C.fillStyle=w.wins[i]>j?'#ffcf53':'#261329';C.beginPath();C.arc(469-j*28,-22,10,0,7);C.fill();C.strokeStyle='#ffeaba';C.lineWidth=2;C.stroke()}
 C.restore()
 })
 label(Math.max(0,Math.ceil(w.time)),600,75,68,'#ffe798')
 label('RAUNT '+(1+w.wins[0]+w.wins[1]),600,105,18)
 special.classList.toggle('ready',w.p[me].e>=100)
 if(!started){label('DEVLER',600,235,72,'#ffe890');label('DİYARBAKIR  •  SUR',600,267,21);label('Başlamak için dokun',600,345,25)}
 else if(w.end){label(w.win<0?'BERABERE':names[w.win]+' KAZANDI',600,253,56,'#ffe194');label(Math.max(...w.wins)>=2?'MAÇ BİTTİ  •  RÖVANŞ':'RAUNT SONU',600,299,25)}
 else if(w.intro>0)label(w.intro>.55?Math.ceil(w.intro+.45):'DÖVÜŞ!',600,280,74,'#ffe194')
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
