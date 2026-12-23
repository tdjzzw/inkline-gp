import { drawKart } from './kart.js';
import { TRACKS, trackPoint } from './track.js';
export function makeRenderer(canvas){
  const ctx=canvas.getContext('2d');
  function drawBackdrop(track,camera,now){
    const g=ctx.createLinearGradient(0,0,0,720);g.addColorStop(0,'#071425');g.addColorStop(1,'#020611');ctx.fillStyle=g;ctx.fillRect(0,0,1280,720);
    ctx.save();ctx.translate(-camera.x*.16,-camera.y*.16);for(let i=0;i<35;i++){const x=(i*317)%2000,y=(i*173)%1100;ctx.fillStyle=i%3?'#11253c':'#1b2d48';ctx.fillRect(x,y,80+(i%4)*32,8);ctx.fillStyle='#32d9ff77';ctx.fillRect(x+12,y-5,3,3);ctx.fillStyle='#f63cb377';ctx.fillRect(x+55,y-5,3,3);}ctx.restore();
    ctx.save();ctx.translate(-camera.x,-camera.y);ctx.lineCap='round'; const pts=track.pts; ctx.strokeStyle='#00000099';ctx.lineWidth=260;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.stroke();
    ctx.strokeStyle='#111a2a';ctx.lineWidth=228;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.stroke();
    ctx.strokeStyle='#1c2d43';ctx.lineWidth=192;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.stroke();
    ctx.strokeStyle=TRACKS[track.index].theme==='canyon'?'#ff5b7870':'#26dfff88';ctx.shadowBlur=22;ctx.shadowColor=TRACKS[track.index].theme==='neon'?'#e839ff':'#16dfff';ctx.lineWidth=7;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.stroke();ctx.shadowBlur=0;
    ctx.strokeStyle='#f748b566';ctx.lineWidth=3;ctx.setLineDash([8,16]);ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.stroke();ctx.setLineDash([]);
    for(const it of track.items){ const pulse=1+Math.sin(now*.004+it.phase)*.12;ctx.save();ctx.translate(it.x,it.y);ctx.rotate(now*.001+it.phase);ctx.shadowBlur=18;ctx.shadowColor='#ffe45c';ctx.fillStyle='#ffe45c';ctx.fillRect(-12*pulse,-12*pulse,24*pulse,24*pulse);ctx.fillStyle='#432f61';ctx.fillRect(-7,-7,14,14);ctx.fillStyle='#fff3a6';ctx.fillRect(-3,-3,6,6);ctx.restore(); }
    const start=trackPoint(track.index,.002);ctx.save();ctx.translate(start.px,start.py);ctx.rotate(Math.atan2(trackPoint(track.index,.006).py-start.py,trackPoint(track.index,.006).px-start.px));for(let i=-3;i<4;i++){ctx.fillStyle=i%2?'#f5efff':'#18253d';ctx.fillRect(-10,i*18,20,18);}ctx.restore();
    ctx.restore();
  }
  function overlayVignette(){const g=ctx.createRadialGradient(640,360,260,640,360,760);g.addColorStop(0,'#0000');g.addColorStop(1,'#01030dcc');ctx.fillStyle=g;ctx.fillRect(0,0,1280,720);}
  return {ctx,drawBackdrop,overlayVignette};
}
