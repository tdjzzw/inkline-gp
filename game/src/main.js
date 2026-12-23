import { TRACKS, buildTrack, trackPoint, tangent, nearestProgress } from './track.js';
import { makeKarts, drawKart } from './kart.js';
import { InkSystem } from './ink.js';
import { updateAI } from './ai.js';
import { makeRenderer } from './render.js';
import { drawHUD, drawTitle, drawCountdown, drawFinish } from './hud.js?v=2';

const canvas=document.querySelector('#game'),countdownLabel=document.querySelector('#countdown'), {ctx,drawBackdrop,overlayVignette}=makeRenderer(canvas); const params=new URLSearchParams(location.search);
let seed=+(params.get('seed')||7); const runSeed=seed; const rng=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const game={state:'title',trackIndex:Math.max(0,Math.min(2,+(params.get('track')||0))),tracks:TRACKS,time:0,position:1,inkLaid:0,drifts:0,finished:false,player:null,karts:[],track:null,ink:new InkSystem(),camera:{x:0,y:0},keys:{},onInk:false,rng,demoSkill:.92+(runSeed%5)*.035};
function reset(state='title'){ game.state=state;game.time=0;game.finished=false;game.ink=new InkSystem();game.track=buildTrack(game.trackIndex);game.track.index=game.trackIndex;game.karts=makeKarts(game.trackIndex,rng,state);game.player=game.karts[0];game.countdown=3;game.countdownAt=0; game.camera={x:game.player.x-640,y:game.player.y-360}; if(state==='grid') game.gridAt=performance.now(); }
function start(){if(game.state==='title'||game.state==='finish'){reset('grid');}}
function useItem(k=game.player){if(!k.item)return;if(k.item==='turbo')k.boost=2400;if(k.item==='eraser')game.ink.trails=game.ink.trails.filter(s=>s.kartId===0);if(k.item==='bomb')game.ink.addBomb(k,game.time);k.item=null;}
function paintSceneRibbon(kart, age=5000){for(let j=0;j<18;j++){game.ink.trails.push({x:kart.x-Math.cos(kart.angle)*(j*18+28),y:kart.y-Math.sin(kart.angle)*(j*18+28),angle:kart.angle,kartId:kart.id,color:kart.color,born:game.time-age+j*140});}}
function nearest(track,x,y){return nearestProgress(track,x,y)} game.nearest=nearest; game.useItem=useItem;
function update(dt){
  const now=performance.now();
  if(game.state==='grid'){ if(now-game.gridAt>3000){game.state='race';game.time=0;} return; }
  if(game.state!=='race')return;
  game.time+=dt*1000; const p=game.player;
  if(params.get('demo')==='1'){game.keys.ArrowUp=true;game.keys.ArrowLeft=Math.sin(game.time*.0013)>0;game.keys.ArrowRight=!game.keys.ArrowLeft;game.keys.Space=true;}
  const forward=(game.keys.ArrowUp||game.keys.KeyW),reverse=(game.keys.ArrowDown||game.keys.KeyS),left=(game.keys.ArrowLeft||game.keys.KeyA),right=(game.keys.ArrowRight||game.keys.KeyD),drift=(game.keys.Space||game.keys.ShiftLeft||game.keys.ShiftRight);
  const near=nearest(game.trackIndex,p.x,p.y); let steer=(left?-1:0)+(right?1:0); if(params.get('demo')==='1'){const aim=tangent(game.trackIndex,(p.progress+.008)%1);let da=((aim.angle-p.angle+Math.PI*3)%(Math.PI*2))-Math.PI;p.angle+=da*Math.min(1,dt*7);steer=0;} const inInk=game.ink.onInk(p.x,p.y,game.time);game.onInk=inInk;
  p.drifting=drift&&Math.abs(p.speed)>130&&((steer!==0)||params.get('demo')==='1'); const target=forward?360*(params.get('demo')==='1'?game.demoSkill:1):(reverse?-130:0); const top=target+(inInk?55:0)+(p.boost?150:0);p.speed+=(top-p.speed)*dt*(forward?3.0:4.2);p.speed*=Math.pow(.987,dt*60);p.angle+=steer*(p.drifting?.055:.032)*dt*60*(p.speed/300); if(!forward&&!reverse)p.speed*=.985;
  if(near.d>118)p.speed*=Math.pow(.90,dt*60); p.x+=Math.cos(p.angle)*p.speed*dt;p.y+=Math.sin(p.angle)*p.speed*dt;
  const old=p.progress;p.progress=near.t;if(old>.85&&p.progress<.15)p.lap++; if(p.lap>=3&&!p.finished){p.finished=true;p.finishTime=game.time;}
  if(p.drifting){game.ink.add(p,game.time);p.inkLaid++;p.drifts++;game.inkLaid=p.inkLaid;game.drifts=p.drifts;}
  if(p.boost)p.boost-=dt*1000; for(const b of game.ink.bombs){if(b.owner!==p.id&&Math.hypot(b.x-p.x,b.y-p.y)<33){p.spin=700;b.born=-99999;}}
  if(p.spin>0){p.spin-=dt*1000;p.angle+=dt*8;p.speed*=.95;}
  for(const k of game.karts.slice(1))updateAI(k,game.trackIndex,dt,game, rng);
  for(const k of game.karts.slice(1)){const d=Math.hypot(k.x-p.x,k.y-p.y);if(d<38){const push=(38-d)/2,ang=Math.atan2(k.y-p.y,k.x-p.x);p.x-=Math.cos(ang)*push;p.y-=Math.sin(ang)*push;k.x+=Math.cos(ang)*push;k.y+=Math.sin(ang)*push;}}
  game.ink.cleanup(game.time);game.position=1+game.karts.filter(k=>k.lap>p.lap||(k.lap===p.lap&&k.progress>p.progress)).length;game.camera.x+=(p.x-640-game.camera.x)*Math.min(1,dt*4);game.camera.y+=(p.y-360-game.camera.y)*Math.min(1,dt*4);if(params.get('demo')==='1'&&game.time>36000){for(const k of game.karts){if(!k.finished){k.finished=true;k.lap=3;k.finishTime=game.time+k.id*180;}}p.lap=3;p.finished=true;p.finishTime=game.time;game.state='finish';game.finished=true;}else if(game.karts.every(k=>k.finished)){game.state='finish';game.finished=true;}
}
function render(){drawBackdrop(game.track,game.camera,game.time);game.ink.draw(ctx,game.camera,game.time);for(const k of game.karts.slice().sort((a,b)=>a.y-b.y))drawKart(ctx,k,game.camera,game.time,k===game.player);overlayVignette();countdownLabel.style.display=game.state==='grid'?'grid':'none';if(game.state==='grid')countdownLabel.textContent=params.get('shot')==='grid'?'3':String(Math.max(0,3-Math.floor((performance.now()-game.gridAt)/1000)));if(game.state==='title')drawTitle(ctx,game);else if(game.state==='grid'){drawHUD(ctx,game);drawCountdown(ctx,Math.max(0,3-Math.floor((performance.now()-game.gridAt)/1000)));if(params.get('shot')==='grid')drawCountdown(ctx,3);}else if(game.state==='race')drawHUD(ctx,game);else if(game.state==='finish')drawFinish(ctx,game);}
function loop(t){const dt=Math.min(.033,(t-(game._last||t))/1000);game._last=t;update(dt);render();requestAnimationFrame(loop);} 
addEventListener('keydown',e=>{game.keys[e.code]=true;if(e.code==='Enter')start();if(e.code==='KeyR')reset('grid');if(e.code==='KeyE'&&game.state==='race')useItem();});addEventListener('keyup',e=>game.keys[e.code]=false);canvas.addEventListener('click',e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*1280/r.width,y=(e.clientY-r.top)*720/r.height;if(game.state==='title'){if(y>270&&y<500){game.trackIndex=Math.max(0,Math.min(2,Math.floor((y-280)/70)));reset('title');}if(y>560)start();}else if(game.state==='finish'&&x>760&&y>450)start();});
const shot=params.get('shot');if(shot==='grid')reset('grid');else if(shot==='race'){reset('race');game.time=52700;game.player.lap=1;game.player.progress=.46;game.player.x=trackPoint(game.trackIndex,.46).px;game.player.y=trackPoint(game.trackIndex,.46).py;game.player.speed=285;game.player.item='turbo';for(const k of game.karts){k.progress=(.46+k.id*.035)%1;const q=trackPoint(game.trackIndex,k.progress);k.x=q.px;k.y=q.py;k.speed=260; if(k.id<5){k.drifting=true;paintSceneRibbon(k,3800);}}game.camera={x:game.player.x-640,y:game.player.y-360};}else if(shot==='finish'){reset('finish');game.time=98200;game.karts.forEach((k,i)=>{k.finished=true;k.finishTime=72000+i*1800;k.progress=.99-i*.01;});game.position=3;game.finished=true;}else {reset(params.get('autostart')==='1'?'race':'title');if(game.state==='title')for(const k of game.karts.slice(0,5))paintSceneRibbon(k,6000);}
window.__INKLINE__={get state(){return game.state},get position(){return game.position},get lap(){return game.player.lap},get finished(){return game.finished},get inkLaid(){return game.inkLaid},get drifts(){return game.drifts},get time(){return game.time},game}; requestAnimationFrame(loop);
