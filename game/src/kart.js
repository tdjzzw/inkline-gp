import { trackPoint, tangent } from './track.js';
export const KART_COLORS=['#5ce1ff','#ff3fa4','#ffe15a','#72ff92','#a982ff','#ff844f','#4d8dff','#e7eefb'];
export const KART_NAMES=['NOVA','JAX','MICA','RUNE','VOLT','KORI','SABLE','ECHO'];
export function makeKarts(track, rng, scene='race') {
  const arr=[];
  for(let i=0;i<8;i++){ const gridT=.002-i*.006; const p=trackPoint(track,gridT), q=tangent(track,gridT); const side=(i%2===0?-1:1)*44, x=p.px-q.y*side,y=p.py+q.x*side;
    arr.push({id:i,name:KART_NAMES[i],color:KART_COLORS[i],x,y,angle:q.angle,progress:gridT,lap:0,speed:0,skill:.94+(rng()*.11),offset:side,drifting:false,inkLaid:0,drifts:0,item:null,spin:0,boost:0,finished:false,finishTime:0}); }
  return arr;
}
export function drawKart(ctx,k,camera,now,player=false){
  const x=k.x-camera.x,y=k.y-camera.y; ctx.save();ctx.translate(x,y);ctx.rotate(k.angle);
  ctx.globalAlpha=.34;ctx.fillStyle='#000';ctx.filter='blur(7px)';ctx.beginPath();ctx.ellipse(-3,8,28,13,0,0,Math.PI*2);ctx.fill();ctx.filter='none';ctx.globalAlpha=1;
  ctx.shadowBlur=player?24:12;ctx.shadowColor=k.color;ctx.fillStyle=k.color+'44';ctx.beginPath();ctx.moveTo(28,0);ctx.lineTo(13,-13);ctx.lineTo(-18,-13);ctx.lineTo(-25,-6);ctx.lineTo(-25,6);ctx.lineTo(-18,13);ctx.lineTo(13,13);ctx.closePath();ctx.fill();ctx.shadowBlur=0;
  ctx.fillStyle='#172337';ctx.fillRect(-17,-16,9,6);ctx.fillRect(-17,10,9,6);ctx.fillRect(10,-16,9,6);ctx.fillRect(10,10,9,6);
  ctx.fillStyle=k.color;ctx.beginPath();ctx.moveTo(28,0);ctx.lineTo(14,-11);ctx.lineTo(-17,-10);ctx.lineTo(-23,0);ctx.lineTo(-17,10);ctx.lineTo(14,11);ctx.closePath();ctx.fill();
  ctx.fillStyle='#0b1221';ctx.beginPath();ctx.ellipse(-1,0,11,8,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#425a73';ctx.beginPath();ctx.ellipse(-2,-1,7,5,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#e9f6ff';ctx.beginPath();ctx.arc(18,-5,2.5,0,Math.PI*2);ctx.arc(18,5,2.5,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#101929';ctx.fillRect(-24,-4,6,8);ctx.fillStyle=k.color;ctx.fillRect(-22,-7,4,14);
  ctx.restore();
  ctx.save();ctx.globalAlpha=.18;ctx.translate(x+Math.cos(k.angle)*35,y+Math.sin(k.angle)*35);ctx.rotate(k.angle);ctx.fillStyle='#c7f7ff';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(34,-15);ctx.lineTo(34,15);ctx.closePath();ctx.fill();ctx.restore();
}
