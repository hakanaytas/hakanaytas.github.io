const ui=id=>document.getElementById(id),footer=document.querySelector('footer')
let inMenu=true,music=true,activeTrack='',duel='',invited=/^#duel=([A-Z0-9]{6})([01])$/.exec(location.hash),unlocked=false
const tracks={},buffers={}
function unlock(){
 if(!ac&&window.AudioContext)ac=new AudioContext()
 ac?.resume().catch(()=>{})
 if(!unlocked&&ac){
 unlocked=true
 for(let key of ['menu','arena','punch','kick','block','power']){
 fetch(key+'.mp3').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>{buffers[key]=b;score()}).catch(()=>{})
 }}
}
function score(){
 const next=music&&!document.hidden?(inMenu?'menu':'arena'):''
 if(activeTrack===next)return
 if(activeTrack){let old=tracks[activeTrack],t=ac.currentTime;old.g.gain.cancelScheduledValues(t);old.g.gain.setTargetAtTime(0,t,.055);old.src.stop(t+.3);activeTrack=''}
 if(!buffers[next])return
 const src=ac.createBufferSource(),g=ac.createGain();src.buffer=buffers[next];src.loop=true
 g.gain.value=0;g.gain.setTargetAtTime(next==='menu'?.38:.28,ac.currentTime,.12)
 src.connect(g).connect(ac.destination);src.start();tracks[next]={src,g};activeTrack=next
}
function hitAudio(key){
 if(mute||!ac)return
 if(!buffers[key])return sound(key==='block'?650:175,.2)
 let src=ac.createBufferSource(),g=ac.createGain();src.buffer=buffers[key];src.playbackRate.value=.96+Math.random()*.1;g.gain.value=({block:1,punch:.85,kick:.58,power:.68})[key];src.connect(g).connect(ac.destination);src.start()
}
function toggleMusic(){music=!music;ui('musicBtn').textContent=music?'♫ Müzik açık':'♫ Müzik kapalı';vol.textContent=music?'♫ Açık':'♫ Kapalı';score()}
function toggleFx(){mute=!mute;ui('fx').textContent=ui('fxBtn').textContent=mute?'Efekt kapalı':'Efekt açık';if(!mute)hitAudio('block')}
addEventListener('pointerdown',unlock)
document.addEventListener('visibilitychange',()=>{score();if(!document.hidden)ac?.resume().catch(()=>{})})
function pick(i){
 me=i;ui('h').setAttribute('aria-pressed',i===0);ui('s').setAttribute('aria-pressed',i===1);try{localStorage.devlerSide=i}catch{}
 ui('hint').textContent=names[i]+' seçildi';if(unlocked&&inMenu)hitAudio('punch')
}
function renderMode(){ui('home').hidden=!inMenu;pad.hidden=footer.hidden=inMenu;score()}
function startGame(mode,code=''){
 if(!inMenu)return
 unlock();full();inMenu=false;started=true;pressed=latch=0;duel=code||(mode==='online'&&invited?'DVS'+invited[1]:'')
 reset();renderMode()
 if(mode==='bot'){show('Botla antrenman · '+names[me]+' sensin');return}
 show(duel?'Davet bekleniyor · Botla antrenman':'Rakip aranıyor · Botla antrenman');join()
}
function leaveGame(){
 inMenu=true;started=false;pressed=latch=0;disconnectGame();duel='';reset();renderMode();pick(me)
}
async function inviteFriend(){
 let id=Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>(x%36).toString(36)).join('').toUpperCase()
 const url=location.href.split('#')[0]+'#duel='+id+(1-me)
 try{
 if(navigator.share)await navigator.share({title:'Devler',text:'Diyarbakır surlarında düelloya var mısın?',url})
 else{await navigator.clipboard.writeText(url);ui('notice').textContent='Davet bağlantısı kopyalandı'}
 }catch(e){if(e.name==='AbortError')return;if(prompt('Davet bağlantısını kopyala',url)===null)return}
 startGame('online','DVS'+id)
}
if(invited){me=+invited[2];ui('quick').textContent='DAVETE KATIL';ui('invite').textContent='Yeni davet paylaş'}
pick(me)
