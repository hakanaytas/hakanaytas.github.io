'use strict';
const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog'),sky=$('#sky'),key='ordinal.zincir.1',day=()=>{let t=new Date;return Math.floor((+t-t.getTimezoneOffset()*60000)/86400000)},copy=x=>JSON.parse(JSON.stringify(x));
let db={stars:{},coins:0,max:1,lang:'tr',skin:0,skins:[0],best:0,music:true,sfx:true,low:matchMedia('(prefers-reduced-motion: reduce)').matches,trail:0,wins:0,weekly:0,week:0,daily:{},record:0};
try{Object.assign(db,JSON.parse(localStorage.getItem(key))||{})}catch{}
let game,screen='',locked=false,drag=null,selected=-1,tip=null,flash,ctx,unit,board,swap=false,world=0;
const tr=(a,b)=>db.lang==='tr'?a:b,stars=()=>Object.values(db.stars).reduce((a,b)=>a+b,0),week=()=>Math.floor((day()+3)/7);
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{toast(tr('Kayıt alanı dolu','Storage unavailable'))}}
function toast(t){let e=$('#toast');e.textContent=t;e.className='show';clearTimeout(flash);flash=setTimeout(()=>e.className='',2100)}
const track=new Audio('loop.mp3');track.loop=true;track.volume=.22;
function sound(){if(db.music&&track.paused&&!document.hidden)track.play().catch(()=>{});try{if(db.sfx){ctx??=new AudioContext;ctx.resume()}}catch{}}
function ping(h=520,delay=0){if(!ctx||!db.sfx)return;let o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+delay;o.frequency.value=h;o.connect(v);v.connect(ctx.destination);v.gain.setValueAtTime(.001,t);v.gain.exponentialRampToValueAtTime(.085,t+.01);v.gain.exponentialRampToValueAtTime(.001,t+.18);o.start(t);o.stop(t+.2)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)track.pause();else sound()});
const paths={
star:'M12 2l3 6.5 7.1 1-5.2 5 1.3 7-6.2-3.4-6.2 3.4 1.3-7-5.2-5 7.1-1Z',
coin:'M12 2a10 10 0 1 0 .01 0M12 6l4 6-4 6-4-6Z',
play:'M6 3L21 12 6 21Z',back:'M15 4l-8 8 8 8',next:'M9 4l8 8-8 8',pause:'M8 5v14m8-14v14',
map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15m6-12v15',
daily:'M4 6h16v15H4ZM8 3v5m8-5v5M4 11h16m-12 5 3 2 5-4',
infty:'M12 12C3-4-3 24 8 16l8-8c11-8 5 20-4 4Z',
gear:'M4 7h16M4 17h16M9 4v6m6 4v6',
gift:'M3 9h18v4H3ZM5 13v8h14v-8m-7-4v12m0-12C-1 8 8-4 12 9c4-13 13-1 0 0',
trophy:'M6 3h12v6q0 7-6 7T6 9ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7M12 16v5m-5 0h10',
gem:'M2 9l5-6h10l5 6-10 12ZM2 9h20M7 3l5 18 5-18',
full:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
undo:'M4 10h10a6 6 0 0 1 0 12m-4-18-6 6 6 6',
hint:'M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4Zm1 4h4',
swap:'M3 7h17l-4-4m5 14H4l4 4',help:'M12 2a10 10 0 1 0 .01 0M9 9q0-3 3-3c4 0 4 5 1 6l-1 2m0 3v.4',
pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13Zm0-16a3 3 0 1 0 .01 0',
reset:'M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6'};
const ic=k=>k?'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(['star','play'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>':'';
const btn=(id,k='',label='',cls='',off=false)=>'<button data-id="'+id+'" class="'+cls+'" aria-label="'+(label.replace(/<[^>]*>/g,' ')||id)+'" '+(off?'disabled':'')+'>'+ic(k)+label+'</button>';
const worlds=()=>tr(['Zümrüt Vadisi','Buz Krallığı','Lav Adası','Kayıp Tapınak','Okyanus','Şeker Diyarı','Mekanik Şehir','Uzay','Büyülü Orman','Elmas Sarayı'],['Emerald Valley','Ice Kingdom','Lava Island','Lost Temple','Ocean','Candy Land','Clockwork City','Space','Enchanted Forest','Diamond Palace']);
const hues=[0,35,165,203,18,97,237,58,292,322];
const colors=[['68eaff','2197ee','1751ae'],['66ffce','0ac8a1','087778'],['ffdc66','ff8b24','bf4912'],['d7a1ff','9951ed','5634a1'],['ff9aae','f04476','a32062']];
function paint(k,skin=db.skin){let [a,b,c]=colors[(k+skin)%5];return '--c:#'+a+';--d:#'+b+';--b:#'+c+';'+(skin===1?'border-radius:50%;':skin===2?'border-radius:9%;border-width:3px;':skin===3?'border-radius:32% 10%;':'')}
function scenery(){
let r=random(16),v='<svg viewBox="0 0 480 960" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="halo"><stop stop-color="#c9ffff" stop-opacity=".65"/><stop offset="1" stop-color="#6ecfff" stop-opacity="0"/></radialGradient><linearGradient id="water" x2="0" y2="1"><stop stop-color="#aaffed"/><stop offset=".45" stop-color="#3097ca"/><stop offset="1" stop-color="#18235c"/></linearGradient></defs><circle cx="250" cy="415" r="310" fill="url(#halo)"/>';
for(let i=0;i<105;i++){let x=r()*480,y=r()*490,s=r()*1.7+.6;v+='<circle fill="#fff" opacity="'+(.28+r()*.7)+'" cx="'+x+'" cy="'+y+'" r="'+s+'"/>';if(i%9===0)v+='<path fill="white" style="animation:flicker '+(2+r()*3)+'s infinite" transform="translate('+x+' '+y+')" d="M0-9Q1 0 7 0Q1 1 0 9Q-1 1-7 0Q-1 0 0-9"/>'}
v+='<path fill="#99dbff" d="M0 451L57 390 155 514 204 458 255 485 355 354 480 505V610H0Z"/><path fill="#f3ffff" d="M292 436l63-82 65 79-51-32 1 19-23-33-14 29-5-9ZM20 430l37-40 47 60-47-35-12 15-1-12Z"/><path fill="#629acb" d="M0 366l120 124 58-24 77 89 128-77 97-96v212H0Z"/><path fill="#377ca5" d="M0 426l85 42 65 76 127 28 100-47 103-88v164H0Z"/><path fill="url(#water)" d="M0 574h480v386H0Z"/>';
for(let i=0;i<80;i++){let x=r()*470,y=574+r()*190;v+='<rect fill="#fff" opacity=".33" x="'+x+'" y="'+y+'" width="'+(5+r()*40)+'" height="2"/>'}
for(let j=0;j<3;j++)for(let side=0;side<2;side++){
v+='<g fill="'+['#21627f','#144260','#0a2348'][j]+'" transform="'+(side?'translate(480 0) scale(-1 1)':'')+'"><path d="M0 '+(480+50*j)+' Q80 '+(555+45*j)+' '+(187-j*24)+' '+(588+j*60)+'H0Z"/>';
for(let i=0;i<27;i++){let x=r()*(165-j*22),y=503+j*51+x*.55,z=(.25+r())*(1+j*.4);v+='<path transform="translate('+x+' '+y+') scale('+z+')" d="M0-105l-13 39 7-1-15 32 11-4-18 39H28L10-39l11 4-15-32 7 1Z"/>'}
v+='</g>'}
sky.innerHTML=v+'</svg>'}
function theme(w){sky.style.setProperty('--hue',hues[w]+'deg');sky.className=screen==='home'?'':'dim';track.playbackRate=[1,.94,1.08,.97,.92,1.06,1.02,.9,.96,1.04][w];document.body.classList.toggle('low',db.low)}
const wallet=()=>'<span class="pill gold">'+ic('coin')+db.coins+'</span>';
function home(){
screen='home';game=null;world=Math.floor((db.max-1)/50);theme(world);
let cur=db.run?.l||db.max;
main.innerHTML='<header><span class="pill">'+ic('star')+stars()+'</span>'+wallet()+'<div class="grow"></div>'+btn('full','full')+btn('settings','gear')+'</header><div class="hero"><div class="logo">'+[0,1,2].map(i=>'<i style="'+paint(i)+'">'+(i+1)+'</i>').join('')+'</div><h1>ORDINAL</h1><div class="subtitle">'+tr('ZİNCİR','CHAIN')+'</div></div><div class="home"><div class="location">'+ic('pin')+worlds()[Math.floor((cur-1)/50)]+'</div>'+btn('play','play','<span>'+(db.run?tr('Devam et','Continue'):tr('Oyna','Play'))+'<small>'+tr('BÖLÜM ','LEVEL ')+cur+' / 500</small></span>','play')+'<div class="bar">'+btn('map','map',tr('Bölümler','Levels'))+btn('daily','daily',tr('Günlük','Daily'))+btn('endless','infty',tr('Sonsuz','Endless'))+'</div></div><footer>'+btn('rewards','gift',tr('Ödüller','Rewards'))+btn('skins','gem',tr('Koleksiyon','Collection'))+btn('stats','trophy',tr('Başarılar','Badges'))+btn('help','help',tr('Kurallar','Rules'))+'</footer>'}
function map(w){world=w;screen='map';theme(w);
let first=w*50+1,html='';for(let i=first;i<first+50;i++)html+=btn('level'+i,'',i>db.max?'·':i+'<small>'+('★'.repeat(db.stars[i]||0)|| (i%10===0?'◆':'–'))+'</small>',i===db.max?'current':'',i>db.max);
main.innerHTML='<header>'+btn('home','back')+'<h2>'+tr('Bölümler','Levels')+'</h2>'+wallet()+'</header><div class="row panel">'+btn('prev','back','','round',!w)+'<div class="center"><small>'+tr('DÜNYA ','WORLD ')+(w+1)+' / 10</small><h3>'+worlds()[w]+'</h3></div>'+btn('next','next','','round',w===9)+'</div><div class="map">'+html+'</div><div class="center">'+tr('Toplam yıldız ','Total stars ')+'<span class="gold">★ '+stars()+' / 1500</span></div>';
$('.map .current')?.scrollIntoView({block:'nearest'})}
const title=()=>game.mode==='daily'?tr('Günlük bulmaca','Daily puzzle'):game.mode==='endless'?tr('Sonsuz · ','Endless · ')+game.wave:tr('Bölüm ','Level ')+game.l;
function start(l,mode='story',resume=false,wave=1,bank=0,existing=null){
game=existing?existing:resume?copy(db.run):Object.assign(mode==='daily'?puzzle(35,day()+700,day()%9):mode==='endless'?puzzle(Math.min(499,wave+5),Date.now()%999999,Math.floor((wave-1)/5)%9):puzzle(l),{mode,wave,bank,used:false});
screen='game';theme(game.world);locked=false;tip=null;swap=false;selected=-1;drag=null;
main.innerHTML='<header>'+btn('pause','pause')+'<div class="center"><small>'+worlds()[game.world]+'</small><h2>'+title()+'</h2></div>'+btn('full','full')+'</header><div class="stats"><div><small>'+tr('HAMLE','MOVES')+'</small><span id="moves"></span></div><div class="gold"><small>'+tr('HEDEF','TARGET')+'</small>★ '+game.par+'</div><div><small>'+tr('PUAN','SCORE')+'</small><span class="mint" id="score"></span></div></div><div id="area"><div id="board"></div></div><div id="note"></div><div class="tools">'+btn('undo','undo',tr('Geri al','Undo'))+btn('hint','hint',tr('İpucu','Hint'))+btn('swap','swap',tr('Portal','Portal'))+btn('reset','reset',tr('Yenile','Reset'))+'</div>';
board=$('#board');board.onpointerdown=down;board.onpointermove=move;board.onpointerup=up;board.onpointercancel=cancel;
if(game.l===1&&!game.moves)tip=[3,2];render();persist()}
function persist(){if(game.mode==='story'&&game.a.length)db.run=copy(game);save()}
function coords(i){return [unit*(i%game.w+.145),unit*(Math.floor(i/game.w)+.13)]}
function position(e,i){let [x,y]=coords(i);e.style.transform='translate('+x+'px,'+y+'px)'}
function value(v){return game.nums[v-1]}
function instruction(){let g=game;
if(swap)return selected<0?tr('Yerlerini değiştireceğin iki taşa dokun.','Tap two tiles to swap them.'):tr('İkinci taşı seç.','Choose the second tile.');
if(tip)return tr(value(g.a[tip[0]])+' taşını kesik çizgili yere kaydır.', 'Slide '+value(g.a[tip[0]])+' to the dashed spot.');
if(g.rule===7)return tr("Büyükten küçüğe sırala.","Sort from highest to lowest.");if(g.a.includes(g.f))return tr('Kar taneli taşı tutamazsın. Diğerlerini kaydır.','The snowflake is frozen. Move the other tiles.');
if(g.rule===7)return tr('Büyükten küçüğe sırala.','Sort from highest to lowest.');
if(g.rule===2&&!g.fire&&g.a.includes(g.w))return tr('Alevli taşı yerine getir, 50 bonus puan kazan.','Place the fire tile for 50 bonus points.');
if(g.rule===8)return tr('Ormanda taşlara dokunarak sayılarını gör.','Tap forest tiles to see the numbers.');if(g.rule===5)return tr('Tek sayıları küçükten büyüğe sırala.','Arrange odd numbers in ascending order.');
if(g.rule===6)return tr('Üçün katlarını sırala.','Arrange the multiples of three.');
if(g.boss)return tr('Ustalık turu · Hedefi tuttur, iki kat altın kazan.','Master round · Hit the target for double gold.');
return tr('Soldan sağa, yukarıdan aşağıya sırala.','Sort from left to right, top to bottom.')}
function hud(){
$('#moves').textContent=game.moves;$('#score').textContent=game.points+game.bank;$('#note').textContent=instruction();
$('[data-id=undo]').disabled=!game.history.length;$('[data-id=swap]').disabled=game.used;$('[data-id=swap]').classList.toggle('chosen',swap)}
function render(){
let g=game,r=$('#area').getBoundingClientRect(),h=g.a.length/g.w;
unit=Math.min(r.width/(g.w+.19),r.height/(h+.23),r.width/3.18);
board.style.width=unit*(g.w+.19)+'px';board.style.height=unit*(h+.23)+'px';board.innerHTML='';
g.a.forEach((v,i)=>{let e=document.createElement('div'),k=Math.floor((v-1)/g.w);
e.className='tile'+(v===g.f?' frozen':'');e.id='v'+v;e.dataset.i=i;e.style.cssText=paint(k)+';width:'+unit*.89+'px;height:'+unit*.84+'px;font-size:'+unit*.415+'px';
e.innerHTML=(g.rule===8&&v%4===0&&selected!==i&&!tip&&!swap?'?':value(v))+(v===g.f?'<em>❄</em>':g.rule===2&&v===g.w?'<em>♨</em>':'');position(e,i);board.append(e)});layout();hud()}
function tile(i){return $('#v'+game.a[i])}
function layout(a=game.a){for(let [j,v] of a.entries()){let e=$('#v'+v);position(e,j);e.classList.toggle('tip',v===game.a[selected]||v===game.a[tip?.[0]]);e.classList.toggle('target',v===game.a[tip?.[1]]);e.classList.toggle('link',j%game.w!==game.w-1&&a[j+1]===v+1&&v%game.w!==0)}}
function indexAt(e){let r=board.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/unit-.09),y=Math.floor((e.clientY-r.top)/unit-.09);return Math.max(0,Math.min(game.w-1,x))+Math.max(0,Math.min(game.a.length/game.w-1,y))*game.w}
function down(e){if(locked||drag||!e.target.closest('.tile'))return;sound();let i=+e.target.closest('.tile').dataset.i;
if(game.a[i]===game.f&&(selected<0||swap)){toast(tr('Buzlu taşı diğer taşlarla kaydır.','Shift frozen tiles indirectly.'));return}
board.setPointerCapture(e.pointerId);drag={id:e.pointerId,i,x:e.clientX,y:e.clientY,j:i};ping(330)}
function move(e){if(!drag||drag.id!==e.pointerId||swap||game.a[drag.i]===game.f)return;
let {i,x,y}=drag,dx=e.clientX-x,dy=e.clientY-y;if(!drag.active&&Math.hypot(dx,dy)<6)return;
drag.active=true;let j=indexAt(e);if(j!==drag.j)ping(410+j*9);drag.j=j;tip=null;selected=-1;layout(insert(game.a,i,j));let el=tile(i),[l,t]=coords(i);el.classList.add('lift');el.style.transform='translate('+(l+dx)+'px,'+(t+dy-unit*.14)+'px) scale(1.12)'}
function cancel(){if(drag){drag=null;render()}}
function up(e){if(!drag||drag.id!==e.pointerId)return;let {active,i,j}=drag;drag=null;
if(!active){if(selected<0){selected=i;tip=null;render();return}j=i;i=selected}
selected=-1;tip=null;if(i===j){render();return}commit(i,j)}
function particles(rect,col){if(db.low)return;for(let n=0;n<9;n++){let p=document.createElement('i');p.className='particle';p.style.cssText='--c:'+col+';left:'+(rect.left+rect.width*.5)+'px;top:'+(rect.top+rect.height*.5)+'px';document.body.append(p);let a=Math.random()*6.28,d=40+Math.random()*95;p.animate([{transform:'scale(1.5)'},{transform:'translate('+Math.cos(a)*d+'px,'+(Math.sin(a)*d+45)+'px) rotate(220deg)',opacity:0}],{duration:440+Math.random()*260,easing:'ease-out'}).onfinish=()=>p.remove()}}
const wait=ms=>new Promise(done=>setTimeout(done,db.low?10:ms));
async function commit(i,j){
let g=game;locked=true;tile(i).classList.remove('lift');
g.history.push({a:g.a,moves:g.moves,points:g.points,used:g.used,chain:g.chain,bestChain:g.bestChain,fire:g.fire||false});if(g.history.length>32)g.history.shift();
let b=g.a.slice();if(swap){[b[i],b[j]]=[b[j],b[i]];g.used=true;swap=false}else b=insert(b,i,j);
g.moves++;layout(b);g.a=b;let rows=cleared(b,g.w);g.chain=rows.length?g.chain+rows.length:0;g.bestChain=Math.max(g.bestChain,g.chain);g.points+=rows.length*100*g.chain;
if(g.rule===2&&!g.fire&&b.indexOf(g.w)>=0&&b.indexOf(g.w)===sorted(b).indexOf(g.w)){g.points+=50;g.fire=true}
hud();ping(460);await wait(195);
if(rows.length){
$('#note').textContent=(g.chain>1?g.chain+tr('× Zincir! ','× Chain! '):tr('Harika! ','Nice! '))+'+'+rows.length*100*g.chain;
if(db.sfx)navigator.vibrate?.(18);
rows.forEach((r,k)=>{ping(680+k*110,k*.075);for(let n=0;n<g.w;n++){let el=tile(r*g.w+n);particles(el.getBoundingClientRect(),colors[r%5][0].replace(/^/,'#'));el.classList.add('burst')}});
await wait(425);g.a=remove(b,g.w,rows)}
locked=false;if(!g.a.length)win();else{render();persist()}}
window.addEventListener('resize',()=>{if(screen==='game'&&!locked&&game.a.length){drag=null;render()}});
function show(html){modal.innerHTML=html;if(!modal.open)modal.showModal()}
const closeBtn=()=>btn('close','',tr('Kapat','Close'));
function win(){
let g=game,count=g.moves<=g.par?3:g.moves<=g.par+Math.ceil(g.par*.5)?2:1,earn=0,action='resumeNext';
screen='win';g.points+=count*50;db.wins++;db.best=Math.max(db.best,g.bestChain);
if(db.week!==week()){db.week=week();db.weekly=0;db.claimWeek=false}db.weekly++;
if(g.mode==='story'){
let prev=db.stars[g.l]||0;earn=Math.max(0,count-prev)*5*(g.boss&&count===3?2:1);db.stars[g.l]=Math.max(count,prev);db.max=Math.max(db.max,Math.min(500,g.l+1));delete db.run;if(g.l===500)action='home'
}else if(g.mode==='daily'){if(!db.daily[day()])earn=40;db.daily[day()]=true;action='home'}
else{db.record=Math.max(db.record,g.points+g.bank);earn=3}
db.coins+=earn;save();ping(710);ping(910,.11);ping(1130,.22);
show('<div class="stars">'+'★'.repeat(count)+'☆'.repeat(3-count)+'</div><h2>'+(count===3?tr('Kusursuz!','Perfect!'):tr('Tamamlandı!','Completed!'))+'</h2><p>'+title()+' · '+g.moves+tr(' hamle',' moves')+'<br>'+tr('Puan ','Score ')+(g.points+g.bank)+' · '+tr('Zincir ','Chain ')+g.bestChain+'×</p><h3 class="gold">+'+earn+' '+tr('altın','gold')+'</h3>'+btn(action,'play',action==='home'?tr('Ana menü','Home'):tr('Devam et','Continue'),'play')+btn('reset','reset',tr('Tekrar oyna','Replay'))+(action==='home'?'':btn('home','',tr('Ana menü','Home'))))}
function settings(){show('<h2>'+tr('Ayarlar','Settings')+'</h2>'+['music','sfx','low'].map((k,i)=>btn(k,'',tr(['Müzik','Ses ve titreşim','Düşük hareket'][i],['Music','Sound & vibration','Reduced motion'][i])+' · '+(db[k]?tr('Açık','On'):tr('Kapalı','Off')),db[k]?'chosen':'')).join('')+btn('lang','',tr('Dil · Türkçe','Language · English'))+'<div class="options">'+btn('backup','',tr('Yedekle','Backup'))+btn('restore','',tr('Geri yükle','Restore'))+'</div>'+closeBtn())}
function rewards(){
let done=db.last===day(),can=db.week===week()&&db.weekly>=7&&!db.claimWeek;
show('<h2>'+tr('Ödüller','Rewards')+'</h2><p>'+tr('7 günlük seri','7-day streak')+' · '+db.trail+'/7</p><div class="meter"><i style="width:'+db.trail/7*100+'%"></i></div>'+btn('claim','gift',done?tr('Bugün alındı','Claimed today'):tr('Günlük altını al','Collect daily gold'),'gold',done)+'<p>'+tr('Bu hafta 7 bulmaca çöz','Solve 7 puzzles this week')+' · '+(db.week===week()?Math.min(7,db.weekly):0)+'/7</p>'+btn('weekly','coin',tr('Haftalık ödül · 50','Weekly reward · 50'),'gold',!can)+closeBtn())}
function skins(){
show('<h2>'+tr('Taş koleksiyonu','Tile collection')+'</h2><p class="gold">'+ic('coin')+' '+db.coins+'</p>'+[0,1,2,3].map((k)=>'<div class="row"><div class="skins">'+[0,1,2].map(i=>'<span class="sample" style="'+paint(i,k)+'">'+(i+1)+'</span>').join('')+'</div>'+btn('skin'+k,'',tr(['Kristal','İnci','Neon','Yaprak'][k],['Crystal','Pearl','Neon','Leaf'][k])+(db.skins.includes(k)?'':' · '+(k*60)),db.skin===k?'chosen':'',!db.skins.includes(k)&&db.coins<k*60)+'</div>').join('')+closeBtn())}
function stats(){show('<h2>'+tr('Başarılar','Achievements')+'</h2><p>'+tr('Sonsuz rekoru','Endless record')+' · '+db.record+'</p>'+[[db.wins,10,tr('İlk 10 zafer','10 wins')],[db.best,4,tr('Dörtlü zincir','Four in a row')],[Object.values(db.stars).filter(v=>v===3).length,50,tr('Kusursuz bölümler','Perfect levels')],[Object.keys(db.daily).length,7,tr('Günlük usta','Daily master')],[stars(),1500,tr('Yıldız koleksiyonu','Stars')]].map(([n,t,label])=>'<div class="'+(n>=t?'gold':'')+'">'+(n>=t?'★ ':'')+label+' · '+Math.min(n,t)+' / '+t+'<div class="meter"><i style="width:'+Math.min(100,n/t*100)+'%"></i></div></div>').join('')+closeBtn())}
function help(){show('<h2>'+tr('Nasıl oynanır?','How to play')+'</h2><div class="skins">'+[1,3,2].map(n=>'<span class="sample" style="'+paint(0)+'">'+n+'</span>').join('')+'</div><p>'+tr('2’yi 3’ün önüne sürükle. İstersen önce 2’ye sonra 3’e dokun. Diğer taşlar kayarak yer açar.','Slide 2 before 3, or tap 2 and then 3. Other tiles shift to make room.')+'</p><p>'+tr('En küçük sayı sol üstte olsun. Soldan sağa sıralanan bir satır, üstünde daha büyük veya altında daha küçük taş kalmayınca patlar.','Start with the smallest number at top left. An ordered row clears when all smaller tiles are above and larger tiles below.')+'</p><p>'+tr('Arka arkaya satır temizle, puanını katla. Üç yıldız için hamle hedefine ulaş. Portal her bölümde bir kez iki taşı takas eder.','Chain clears to multiply points. Meet the move target for three stars. Portal swaps two tiles once per board.')+'</p>'+closeBtn())}
function pause(){show('<h2>'+title()+'</h2>'+btn('close','play',tr('Devam et','Continue'),'play')+btn('help','help',tr('Kurallar','Rules'))+btn('settings','gear',tr('Ayarlar','Settings'))+btn('home','back',tr('Ana menü','Home')))}
function reset(){let g=game;start(g.l,g.mode,false,g.wave,g.bank);if(g.mode==='endless'){game=Object.assign(puzzle(g.l,g.seed,g.world),{mode:g.mode,wave:g.wave,bank:g.bank,used:false});render()}}
modal.oncancel=e=>{if(screen==='win')e.preventDefault()};
document.addEventListener('click',async e=>{
let b=e.target.closest('button');if(!b||locked||drag||b.disabled)return;
let id=b.dataset.id; sound();ping(390);if(modal.open)modal.close();
if(id==='close')return;
if(id==='home')home();
if(id==='play')start(db.max,'story',!!db.run);
if(id==='daily')start(1,'daily');
if(id==='endless')start(1,'endless');
if(id==='map')map(Math.floor((db.max-1)/50));
if(id==='prev'||id==='next')map(world+(id==='prev'?-1:1));
if(id.startsWith('level'))start(+id.slice(5));
if(id==='pause')pause();
if(id==='help')help();
if(id==='reset')reset();
if(id==='resumeNext'){let g=game;start(g.l+1,g.mode,false,g.wave+1,g.bank+g.points)}
if(id==='hint'){swap=false;selected=-1;tip=advice(game.a,game.w,game.f);render()}
if(id==='undo'&&game.history.length){Object.assign(game,game.history.pop());selected=-1;tip=null;swap=false;render();persist()}
if(id==='swap'){swap=!swap;selected=-1;tip=null;render()}
if(id==='full'){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast(tr('Bu tarayıcıda tam ekran kullanılamıyor.','Fullscreen unavailable.'))}}
if(id==='settings')settings();
if(['sfx','music','low','lang'].includes(id)){
if(id==='lang')db.lang=tr('en','tr');else db[id]=!db[id];save();
if(!db.music)track.pause();else sound();
if(screen==='home')home();else if(screen==='game'){let old=game;start(old.l,old.mode,false,old.wave,old.bank,old)}settings()}
if(id==='stats')stats();
if(id==='skins')skins();
if(/^skin[0-3]$/.test(id)){let k=+id.slice(-1);if(!db.skins.includes(k)&&db.coins>=60*k){db.skins.push(k);db.coins-=60*k}if(db.skins.includes(k))db.skin=k;save();home();skins()}
if(id==='rewards')rewards();
if(id==='claim'&&db.last!==day()){db.trail=db.last===day()-1?db.trail%7+1:1;db.last=day();db.coins+=5*db.trail;save();home();rewards()}
if(id==='weekly'&&!db.claimWeek&&db.week===week()&&db.weekly>=7){db.coins+=50;db.claimWeek=true;save();home();rewards()}
if(id==='backup'){localStorage.setItem(key+'.backup',JSON.stringify(db));toast(tr('Bu cihazda yedek oluşturuldu.','Backup saved on this device.'))}
if(id==='restore'){if(localStorage.getItem(key+'.backup'))show('<p>'+tr('Mevcut ilerlemenin yerine bu cihazdaki yedek yüklensin mi?','Replace progress with the local backup?')+'</p>'+btn('confirm','',tr('Yükle','Restore'))+closeBtn());else toast(tr('Yedek bulunamadı.','No backup.'))}
if(id==='confirm'){db=JSON.parse(localStorage.getItem(key+'.backup'));save();if(!db.music)track.pause();home()}
});
scenery();home();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
