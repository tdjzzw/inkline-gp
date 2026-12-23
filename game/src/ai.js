import { trackPoint, tangent } from './track.js';
export function updateAI(k, trackIndex, dt, game, rng) {
  if(k.finished)return;
  const look=.006 + k.speed/95000; const target=(k.progress+look)%1; const p=trackPoint(trackIndex,target),q=tangent(trackIndex,target);
  const wobble=Math.sin(game.time*.001*(1+k.id)+k.id*3)*24; const desiredX=p.px-q.y*wobble,desiredY=p.py+q.x*wobble;
  const desired=Math.atan2(desiredY-k.y,desiredX-k.x); let da=((desired-k.angle+Math.PI*3)%(Math.PI*2))-Math.PI;
  k.angle+=Math.max(-.11,Math.min(.11,da))*dt*8; const corner=Math.abs(da)>.035; k.drifting=corner && k.speed>170;
  const ink=game.ink.onInk(k.x,k.y,game.time); const rubber=1+(game.player.progress-k.progress)*.16; const max=330*k.skill*rubber+(ink?44:0)+(k.boost?150:0);
  k.speed += (max-k.speed)*dt*2.6; if(k.boost)k.boost-=dt*1000;
  k.x+=Math.cos(k.angle)*k.speed*dt; k.y+=Math.sin(k.angle)*k.speed*dt;
  const near=(game.nearest(trackIndex,k.x,k.y)); if(near.d>118) {k.speed*=.92; k.angle+=da*.08;}
  const old=k.progress; k.progress=near.t; if(old>.85&&k.progress<.15)k.lap++; if(k.lap>=3&&!k.finished){k.finished=true;k.finishTime=game.time;}
  if(k.drifting){game.ink.add(k,game.time);k.inkLaid++; if(!k._drift)k.drifts++; k._drift=true;}else k._drift=false;
  if(!k.item && rng()<dt*.055) k.item=['turbo','eraser','bomb'][Math.floor(rng()*3)];
  if(k.item && rng()<dt*.012) game.useItem(k);
}
