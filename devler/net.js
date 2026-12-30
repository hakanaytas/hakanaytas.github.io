firebase.initializeApp({
  projectId: "cephe-fps",
  apiKey: "AIzaSyB_c89l6-ScLQ0TxnUx9cpBAxAX1QzKGjo",
  authDomain: "cephe-fps.firebaseapp.com",
  appId: "1:1012108291406:web:7d41e605d554e19f10421f",
  databaseURL:
    "https://cephe-fps-default-rtdb.europe-west1.firebasedatabase.app",
});


let db,uid,ref,playerRef,peer='',epoch=0,offset=0,side=me,waiting=false,sending=false,ts=0,prev=-1,gen=0
const show=s=>statusEl.textContent=s
function solo(){if(live){live=false;me=side;reset()}peer='';remote=0}
function disconnectGame(){
 ++gen;clearTimeout(epoch);ref?.off();(host?ref:playerRef)?.remove().catch(()=>{});playerRef=ref=null;solo();host=false;ts=0
}
function retry(){
 disconnectGame();if(inMenu)return;show('Bağlantı bekleniyor · Bot');clearTimeout(epoch);epoch=setTimeout(join,2300+Math.random()*600)
}
function packet(k){return JSON.stringify([side,k,Date.now()+offset])}
async function join(){
 const id=++gen
 try{
 if(!db){db=firebase.database();db.ref('.info/connected').on('value',s=>{if(!s.val()&&ref)retry()});db.ref('.info/serverTimeOffset').on('value',s=>offset=s.val()||0)}
 if(!uid){const auth=firebase.auth();await auth.setPersistence('none');uid=(await auth.signInAnonymously()).user.uid}
 for(let slot=0;slot<(duel?1:60);slot++){
 let r=db.ref('rooms/'+(duel||'DEVHS'+String(slot).padStart(4,'0'))),data=(await r.get()).val()
 if(gen!==id)return
 if(!data){
 try{await r.set({u:uid,t:firebase.database.ServerValue.TIMESTAMP,config:{game:'devler'}})}catch{data=(await r.get()).val();if(!data)throw Error()}
 if(!data)data=(await r.get()).val()
 }
 if(id!==gen)return; if(data.config?.game!=='devler'||Date.now()+offset-data.t>1690000||Object.keys(data.p||{}).length>=2&&!data.p?.[uid])continue
 host=data.u===uid;ref=r;side=me
 playerRef=r.child('p/'+uid)
 await (host?r:playerRef).onDisconnect().remove()
 if(id!==gen)return;await playerRef.set(packet(0));if(id!==gen)return
 r.on('value',snap=>{
 if(gen!==id)return
 const v=snap.val()
 if(!v||v.u!==data.u)return retry()
 const other=Object.keys(v.p||{}).filter(k=>k!==v.u).sort()[0]
 if(!host&&other!==uid)return retry()
 if(!other||!v.p?.[v.u]){solo();show(duel?'Davet · Rakip bekleniyor · Bot':'1 aktif oyuncu · Botla antrenman');return}
 try{
 let [pref,k,time]=JSON.parse(v.p[other]),[first]=JSON.parse(v.p[v.u])
 if(![0,1].includes(first)||!Number.isInteger(k)||k<0||k>127)return
 if(peer!==other){side=me;peer=other;me=host?first:1-first;live=true;started=true;reset();prev=-1;ts=0}
 remote=k;show('2 aktif oyuncu · '+names[me]+' sensin')
 if(!host&&v.s){let [to,state]=JSON.parse(v.s);if(to===uid&&state.p?.length===2){if(state.event>world.event&&state.fx)burst(state.fx);world=state}}
 }catch{}
 },retry)
 return
 }
 retry()
 }catch{if(id===gen)retry()}
}
setInterval(()=>{
 if(!playerRef||!ref)return
 let now=Date.now(),k=pressed|latch
 if(!live){if(side===me&&now-ts<4000)return;side=me}
 else if(!host){if(prev===k&&now-ts<750)return;latch=0}
 ts=now;prev=k
 let op=live&&host?ref.child('s').set(JSON.stringify([peer,world],(a,v)=>typeof v==='number'?Math.round(v*1000)/1000:v)):playerRef.set(packet(k))
 const token=gen;op.catch(()=>{if(token===gen)retry()})
},50)
addEventListener('pagehide',()=>{ref?.off();(host?ref:playerRef)?.remove().catch(()=>{})})
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})