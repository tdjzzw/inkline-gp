export class InkSystem {
  constructor() { this.trails=[]; this.bombs=[]; }
  add(kart, now) {
    const back = 26, x=kart.x-Math.cos(kart.angle)*back, y=kart.y-Math.sin(kart.angle)*back;
    const last=this.trails[this.trails.length-1];
    if (!last || last.kartId!==kart.id || Math.hypot(last.x-x,last.y-y)>8) this.trails.push({x,y,angle:kart.angle,kartId:kart.id,color:kart.color,born:now});
  }
  addBomb(kart, now) { this.bombs.push({x:kart.x-Math.cos(kart.angle)*36,y:kart.y-Math.sin(kart.angle)*36,born:now,owner:kart.id}); }
  cleanup(now) { this.trails=this.trails.filter(s=>now-s.born<12000); this.bombs=this.bombs.filter(b=>now-b.born<15000); }
  onInk(x,y,now) { for(const s of this.trails) if(now-s.born<12000 && Math.hypot(x-s.x,y-s.y)<34) return true; return false; }
  draw(ctx, camera, now) {
    ctx.save(); ctx.lineCap='round';
    const grouped=new Map(); for(const s of this.trails){ if(!grouped.has(s.kartId))grouped.set(s.kartId,[]); grouped.get(s.kartId).push(s); }
    for(const segs of grouped.values()) { for(let i=1;i<segs.length;i++){const a=segs[i-1],b=segs[i],age=(now-b.born)/12000,alpha=Math.max(0,1-age)*.62,w=18*(1-age*.55);
      const ax=a.x-camera.x,ay=a.y-camera.y,bx=b.x-camera.x,by=b.y-camera.y;
      ctx.strokeStyle=a.color+'33';ctx.lineWidth=w*2.6;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke();
      ctx.strokeStyle=a.color+Math.round(alpha*255).toString(16).padStart(2,'0');ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke();
      ctx.strokeStyle='#ffffff'+Math.round(alpha*.32*255).toString(16).padStart(2,'0');ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ax-2,ay-2);ctx.lineTo(bx-2,by-2);ctx.stroke(); }
    }
    for(const b of this.bombs){ const x=b.x-camera.x,y=b.y-camera.y; ctx.shadowBlur=20;ctx.shadowColor='#ff2b9a';ctx.fillStyle='#ff2b9a';ctx.beginPath();ctx.arc(x,y,12,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#ffe4fb';ctx.beginPath();ctx.arc(x-3,y-3,3,0,Math.PI*2);ctx.fill(); }
    ctx.restore();
  }
}
