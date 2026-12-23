// INKLINE GP — static data: cups, tracks, kart roster, items.
// Every number shown on the title screen is read from here, so the
// screenshots can be checked against the source.
export const RULES = {
  karts: 8,
  laps: 3,
  inkLifeSec: 12,        // how long a painted grip line stays wet
  inkMax: 100,
  inkDrainPerSec: 26,    // drifting paints, and painting costs ink
  inkRegenPerSec: 4,
  gripBoost: 1.22,       // top-speed multiplier while riding any wet line
  itemRespawnSec: 7,
};

export const CUPS = [
  { id: 'pencil',  name: 'PENCIL CUP',  track: 0, aiSkill: 0.86, note: 'learn to paint' },
  { id: 'marker',  name: 'MARKER CUP',  track: 1, aiSkill: 0.92, note: 'rivals steal lines' },
  { id: 'fountain',name: 'FOUNTAIN CUP',track: 2, aiSkill: 0.97, note: 'erasers come out' },
  { id: 'sumi',    name: 'SUMI CUP',    track: 1, aiSkill: 1.01, note: 'wet lines, dry mercy' },
  { id: 'final',   name: 'FINAL INK',   track: 2, aiSkill: 1.05, note: 'the last page' },
];

// Control points are in a 1280x720 world. The centreline is a closed
// Catmull-Rom spline through them; width is the full track width.
export const TRACKS = [
  {
    name: 'Sketchbook Loop', width: 118, ground: '#20301f', ground2: '#27391f',
    paper: '#e8dfc8',
    points: [[300,520],[250,330],[360,180],[590,150],[760,240],[900,180],[1030,260],[1010,450],[860,540],[640,500],[470,580]],
  },
  {
    name: 'Margin Hairpins', width: 108, ground: '#1d2733', ground2: '#243242',
    paper: '#dfe6ea',
    points: [[280,540],[230,300],[420,190],[560,330],[720,200],[900,170],[1040,320],[930,500],[700,430],[540,560],[390,600]],
  },
  {
    name: 'Blot Circuit', width: 112, ground: '#2c2030', ground2: '#38273d',
    paper: '#ead9e2',
    points: [[320,500],[260,280],[470,170],[700,260],[850,160],[1040,250],[980,470],[760,560],[560,450],[430,590]],
  },
];

export const ROSTER = [
  { name: 'YOU',   color: '#ffd23f', dark: '#8a6d00', player: true },
  { name: 'SABLE', color: '#3fa7ff', dark: '#144a7a' },
  { name: 'POPPY', color: '#ff5a5a', dark: '#7a1f1f' },
  { name: 'MINT',  color: '#43e08a', dark: '#14663c' },
  { name: 'VIOLET',color: '#b07dff', dark: '#4a2a7a' },
  { name: 'PEACH', color: '#ffab6b', dark: '#7a4514' },
  { name: 'CYAN',  color: '#3fe0d8', dark: '#14665f' },
  { name: 'ROSE',  color: '#ff6bc1', dark: '#7a2452' },
];

export const ITEMS = {
  tank:   { label: 'INK TANK', glyph: 'INK', color: '#ffd23f' },
  eraser: { label: 'ERASER',   glyph: 'ERS', color: '#f2f2f2' },
  turbo:  { label: 'TURBO',    glyph: 'TBO', color: '#ff8a3f' },
};
