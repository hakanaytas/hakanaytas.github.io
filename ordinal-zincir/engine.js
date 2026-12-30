'use strict';
function random(seed){let a=seed|0;return ()=>{a=Math.imul(a,1664525)+1013904223|0;return (a>>>0)/4294967296}}
function insert(a,i,j){let b=a.slice();b.splice(j,0,b.splice(i,1)[0]);return b}
function sorted(a){return a.slice().sort((x,y)=>x-y)}
function cleared(a,w){let t=sorted(a),rows=[];for(let i=0;i<a.length;i+=w)if(a.slice(0,i).every(v=>v<t[i])&&a.slice(i,i+w).every((x,j)=>x===t[i+j]))rows.push(i/w);return rows}
function remove(a,w,rows){return a.filter((_,i)=>!rows.includes(Math.floor(i/w)))}
// Each untouched subsequence remains in order. When a tile is frozen it must belong to it.
function lis(a){let q=[];for(let x of a){let i=q.findIndex(y=>y>x);q[i<0?q.length:i]=x}return q.length}
function cost(a,f){let k=a.indexOf(f);return a.length-(k<0?lis(a):1+lis(a.slice(0,k).filter(x=>x<f))+lis(a.slice(k+1).filter(x=>x>f)))}
function advice(a,w,f){let goal=cost(a,f)-1,pick,high=-1;for(let i=0;i<a.length;i++)if(a[i]!==f)for(let j=0;j<a.length;j++)if(i!==j){let b=insert(a,i,j);if(cost(b,f)!==goal)continue;let t=sorted(b),score=cleared(b,w).length*1000+b.filter((v,k)=>v===t[k]).length*10-Math.abs(i-j)*.01;if(score>high){high=score;pick=[i,j]}}return pick}
function puzzle(l,seed=l,world=Math.floor((l-1)/50)){
let rng=random(seed*13579+918),stage=(l-1)%50+1,boss=stage%10===0;
let w=l<4?3:l<15?4:boss||stage>26?5:4,h=l<3?2:l<9?3:boss?5:stage<6?3:4;
let n=w*h,base=Array.from({length:n},(_,i)=>i+1),a,f=0;
let rule=world===9?[1,2,3,4,5,6,7,8][(l-1)%8]:world;
let steps=1+Math.min(n-w,Math.floor((l<50?l:stage+14)/4)+Math.floor(world/2)+(boss?4:0));
if(rule===1||world===9)f=1+Math.floor(rng()*n);
if(l===1)a=[1,2,4,3,5,6];else if(l===2)a=[1,4,2,5,3,6];else{
for(let trial=0;trial<200;trial++){
a=base.slice();let tries=0;
while(cost(a,f)<steps&&tries++<100){let i=Math.floor(rng()*n),j=Math.floor(rng()*n);if(a[i]===f)continue;let b=insert(a,i,j);if(cost(b,f)>cost(a,f))a=b}
if(!cleared(a,w).length)break}
if(cleared(a,w).length)a=base.slice(1).concat(1)
}
let nums=base.map(x=>rule===3?x*2:rule===6?x*3:rule===7?n+1-x:rule===4?x+10:rule===5?x*2-1:x)
return {l,world,rule,w,h,f,a,nums,par:cost(a,f),moves:0,chain:0,bestChain:0,points:0,history:[],boss,seed}
}
