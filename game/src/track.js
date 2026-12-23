export const TRACKS = [
  { name: 'NIGHT HARBOR', subtitle: 'container lights / salt air', theme: 'harbor' },
  { name: 'NEON INFINITY', subtitle: 'electric crossover', theme: 'neon' },
  { name: 'CANYON SWITCHBACKS', subtitle: 'red rock / hard braking', theme: 'canyon' }
];

export function trackPoint(track, t) {
  t = ((t % 1) + 1) % 1;
  if (track === 0) {
    const a = t * Math.PI * 2;
    return { x: 0, y: 0, px: 860 + Math.cos(a) * 610, py: 520 + Math.sin(a) * 320 };
  }
  if (track === 1) {
    const a = t * Math.PI * 2;
    const s = Math.sin(a), c = Math.cos(a);
    return { x: 0, y: 0, px: 860 + 540 * s, py: 520 + 270 * s * c };
  }
  const p = [
    [380,350],[690,250],[1120,310],[1370,560],[1120,790],[690,820],[380,690],[580,520],
    [920,520],[1120,350],[1270,470],[1050,690],[720,640],[430,760],[250,560]
  ];
  const z = t * p.length, i = Math.floor(z) % p.length, f = z - Math.floor(z);
  const a = p[i], b = p[(i + 1) % p.length];
  return { x: 0, y: 0, px: a[0] + (b[0]-a[0])*f, py: a[1] + (b[1]-a[1])*f };
}

export function tangent(track, t) {
  const a = trackPoint(track, t - .002), b = trackPoint(track, t + .002);
  const dx = b.px-a.px, dy=b.py-a.py, l=Math.hypot(dx,dy)||1;
  return { x: dx/l, y: dy/l, angle: Math.atan2(dy,dx) };
}

export function buildTrack(track) {
  const pts = [];
  for (let i=0;i<240;i++) { const p=trackPoint(track,i/240); pts.push({x:p.px,y:p.py}); }
  const items = [.06,.17,.29,.42,.55,.68,.82,.93].map((t,i)=>{ const p=trackPoint(track,t), q=tangent(track,t); return {x:p.px,y:p.py, t, phase:i}; });
  return { pts, items, width: 220, world: { w: 1900, h: 1150 } };
}

export function nearestProgress(track, x, y) {
  let best={d:Infinity,t:0,x:0,y:0};
  for(let i=0;i<160;i++){ const t=i/160,p=trackPoint(track,t),d=Math.hypot(x-p.px,y-p.py); if(d<best.d)best={d,t,x:p.px,y:p.py}; }
  return best;
}
