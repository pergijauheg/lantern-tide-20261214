// LANTERN TIDE — catalogue data: 24 fish, 6 piers, 9 baits, 3 leviathans.
// Every species carries its own silhouette, palette, hours, home piers and
// the baits it cannot resist, so where and when you cast really matters.

export const PHASES = [
  { id: 'dawn',  name: 'Dawn',  sky: ['#2b3a67', '#e8907c', '#ffd9a0'], water: ['#274b73', '#12283f'], sun: 0.16 },
  { id: 'day',   name: 'Day',   sky: ['#3d7ac2', '#7fb6e4', '#cfeaf7'], water: ['#2e6b96', '#16395a'], sun: 0.85 },
  { id: 'dusk',  name: 'Dusk',  sky: ['#33254f', '#b5526b', '#ffb36b'], water: ['#2c3f6e', '#101f38'], sun: 0.10 },
  { id: 'night', name: 'Night', sky: ['#060b24', '#101c42', '#1d2c5c'], water: ['#10294d', '#050f22'], sun: 0.0 },
];

// rarity: 0 common, 1 uncommon, 2 rare, 3 epic, 4 leviathan
// shape: body depth / tail fork / pattern drawn by fish-art.js
const F = (id, name, rarity, kg, coins, piers, phases, baits, body, belly, fin, pattern, depth, fight) =>
  ({ id, name, rarity, kg, coins, piers, phases, baits, body, belly, fin, pattern, depth, fight });

export const SPECIES = [
  F('moon-minnow',   'Moon Minnow',    0, [0.05, 0.3],  4,   [0, 1],    [0, 2, 3],    ['bread', 'bread'],        '#c9d6e8', '#f2f6fc', '#8fa8c8', 'plain',   0.30, 0.35),
  F('lantern-perch', 'Lantern Perch',  0, [0.2, 0.9],   9,   [0, 1, 2], [2, 3],       ['glowworm', 'bread'],     '#f2b04e', '#ffe3ae', '#d97e2b', 'stripes', 0.52, 0.5),
  F('reed-darter',   'Reed Darter',    0, [0.1, 0.5],   7,   [1],       [0, 1],       ['cricket', 'bread'],      '#7fae5a', '#dcebb8', '#4e7d38', 'stripes', 0.34, 0.45),
  F('cinder-trout',  'Cinder Trout',   1, [0.4, 1.6],   18,  [2, 3],    [0, 2],       ['emberfly', 'cricket'],   '#b85c48', '#f4c9a8', '#7e3428', 'spots',   0.42, 0.75),
  F('glass-eel',     'Glass Eel',      1, [0.3, 1.2],   22,  [0, 3, 4], [3],          ['glowworm', 'shrimp'],    '#a8d8d0', '#eefcf8', '#5f9a94', 'plain',   0.20, 0.8),
  F('velvet-carp',   'Velvet Carp',    1, [1.0, 4.5],   26,  [1, 2],    [1, 2],       ['bread', 'bread'],        '#8a5aa8', '#d9c2ec', '#5c3a78', 'scales',  0.55, 0.85),
  F('star-pike',     'Star Pike',     2, [1.5, 6.0],   48,  [3, 4],    [3, 0],       ['minnow', 'shrimp'],      '#3e5f8a', '#bcd2ea', '#27405f', 'stars',   0.32, 1.2),
  F('ember-koi',     'Ember Koi',     2, [0.8, 3.2],   55,  [0, 2],    [2, 3],       ['emberfly', 'moth'],      '#e86a3a', '#fff1d6', '#b03e1e', 'patches', 0.46, 1.0),
  F('mist-bass',     'Mist Bass',     1, [0.6, 2.8],   30,  [3],       [0, 3],       ['minnow', 'cricket'],     '#6b7f8e', '#cfdbe2', '#42525e', 'stripes', 0.50, 1.0),
  F('pearl-mullet',  'Pearl Mullet',  0, [0.3, 1.1],   11,  [0, 1, 4], [1, 0],       ['bread', 'shrimp'],       '#d8dce2', '#ffffff', '#9aa4ae', 'scales',  0.40, 0.55),
  F('dusk-catfish',  'Dusk Catfish',  1, [1.2, 5.5],   34,  [1, 3],    [2, 3],       ['shrimp', 'glowworm'],    '#4a4e6e', '#9a9ec2', '#2e3150', 'plain',   0.44, 1.1),
  F('solar-bream',   'Solar Bream',   1, [0.5, 2.0],   24,  [2, 4],    [1],          ['cricket', 'emberfly'],   '#f4d35e', '#fff3c4', '#d9a441', 'stripes', 0.62, 0.7),
  F('abyss-ling',    'Abyss Ling',    2, [2.0, 8.0],   70,  [4, 5],    [3],          ['squid', 'minnow'],       '#232946', '#5a6690', '#12172e', 'spots',   0.30, 1.5),
  F('coral-drum',    'Coral Drum',    1, [0.7, 3.0],   28,  [2, 4],    [1, 2],       ['shrimp', 'bread'],       '#e88ca0', '#ffd9e2', '#c25a74', 'stripes', 0.56, 0.9),
  F('frost-salmon',  'Frost Salmon',  2, [1.8, 7.5],   64,  [3, 5],    [0, 1],       ['minnow', 'emberfly'],    '#9fc6d8', '#f0f8fc', '#5f8aa4', 'spots',   0.40, 1.45),
  F('gilded-sturgeon','Gilded Sturgeon',3,[4.0, 14.0], 140, [4, 5],    [2, 3],       ['squid', 'shrimp'],       '#c9a24e', '#f6e3ae', '#8a6c28', 'scales',  0.36, 1.9),
  F('phantom-ray',   'Phantom Ray',   3, [3.0, 11.0],  125, [4],       [3],          ['squid', 'glowworm'],     '#5a6ea8', '#c2cfee', '#36477a', 'stars',   0.18, 1.7),
  F('tide-serpent',  'Tide Serpent',  3, [2.5, 9.0],   110, [5, 3],    [3, 2],       ['squid', 'moth'],         '#2e8a7a', '#b2e6da', '#1a5a4e', 'stripes', 0.22, 1.8),
  F('honey-gourami', 'Honey Gourami', 0, [0.15, 0.6],  8,   [1],       [1, 2],       ['moth', 'bread'],         '#e8a84e', '#ffe8c2', '#b87828', 'stripes', 0.58, 0.4),
  F('ink-squidling', 'Ink Squidling', 1, [0.4, 1.8],   32,  [4, 0],    [3, 2],       ['glowworm', 'shrimp'],    '#3a2e5c', '#8a7ab8', '#241a40', 'spots',   0.38, 0.95),
  F('aurora-wrasse', 'Aurora Wrasse', 2, [0.6, 2.6],   58,  [2, 5],    [0, 3],       ['moth', 'emberfly'],      '#3ec6a8', '#d2f6ec', '#7a5ac8', 'patches', 0.44, 1.05),
  F('old-brass-carp','Old Brass Carp',3, [5.0, 16.0],  160, [1, 2],    [0, 2],       ['bread', 'bread'],        '#a87c3a', '#ecd2a0', '#6e4e1e', 'scales',  0.58, 2.0),
  F('willow-bleak', 'Willow Bleak',  0, [0.08, 0.4],  6,   [1, 0],    [0, 1],       ['bread', 'cricket'],      '#b8cc9a', '#f0f6dc', '#7a945e', 'plain',   0.32, 0.4),
  F('cobalt-mackerel','Cobalt Mackerel',1,[0.5, 2.4], 27,  [4, 2],    [1, 0],       ['minnow', 'shrimp'],      '#2a5aa8', '#c2dcf6', '#173a6e', 'stripes', 0.34, 0.95),
  F('leviathan-ash', 'Ashmaw Leviathan',4,[40, 90],    900, [5],       [3],          ['heart', 'squid'],        '#4e3a3a', '#a87a6a', '#2a1c1c', 'patches', 0.42, 3.2),
  F('leviathan-lume','Lume Leviathan', 4, [35, 80],    850, [5, 4],    [3, 2],       ['heart', 'glowworm'],     '#2a4a7a', '#8ac6e8', '#16283f', 'stars',   0.40, 3.0),
  F('leviathan-thorn','Thornback Leviathan',4,[45,100],1000,[5],       [3, 0],       ['heart', 'minnow'],       '#3a5a3a', '#a8c69a', '#1e301e', 'stripes', 0.46, 3.4),
];

export const RARITY = [
  { name: 'Common',    color: '#b8c4d4', weight: 100 },
  { name: 'Uncommon',  color: '#7ed491', weight: 42 },
  { name: 'Rare',      color: '#5ab0f0', weight: 15 },
  { name: 'Epic',      color: '#c07ef0', weight: 4.5 },
  { name: 'LEVIATHAN', color: '#ffb03a', weight: 0.55 },
];

// 6 piers: depth + current change the fight; deeper piers hold rarer fish.
export const PIERS = [
  { id: 'lantern',  name: 'Lantern Pier',   depth: 'Shallow', current: 0.2, unlock: 0,    blurb: 'Warm light, gentle fish. Where every keeper starts.' },
  { id: 'reed',     name: 'Reed Shallows',  depth: 'Shallow', current: 0.1, unlock: 60,   blurb: 'Carp and gourami drift between the reeds at dawn.' },
  { id: 'stone',    name: 'Stone Jetty',    depth: 'Mid',     current: 0.4, unlock: 180,  blurb: 'Trout and koi ride the jetty current at dusk.' },
  { id: 'mistfall', name: 'Mistfall Dock',  depth: 'Mid',     current: 0.55,unlock: 420,  blurb: 'Mist hides bass, pike and frost salmon.' },
  { id: 'buoy',     name: 'Deepwater Buoy', depth: 'Deep',    current: 0.75,unlock: 900,  blurb: 'Abyss fish rise only after dark. Bring a strong line.' },
  { id: 'trench',   name: 'Leviathan Trench',depth: 'Abyss',  current: 1.0, unlock: 1800, blurb: 'Three leviathans circle below. Heart bait, night, nerve.' },
];

// 9 baits: the right bait multiplies a species' bite chance.
export const BAITS = [
  { id: 'bread',    name: 'Bread Ball',    cost: 0,  pack: 0,  blurb: 'Free forever. Carp love it.' },
  { id: 'cricket',  name: 'Cricket',       cost: 4,  pack: 5,  blurb: 'Day fish strike the legs.' },
  { id: 'glowworm', name: 'Glow Worm',     cost: 6,  pack: 5,  blurb: 'A living lantern. Night fish swarm it.' },
  { id: 'shrimp',   name: 'Brine Shrimp',  cost: 7,  pack: 5,  blurb: 'Catfish and drum cannot resist.' },
  { id: 'moth',     name: 'Night Moth',    cost: 8,  pack: 5,  blurb: 'Wrasse and koi hunt the flutter.' },
  { id: 'emberfly', name: 'Ember Fly',     cost: 10, pack: 5,  blurb: 'Trout rise for the spark.' },
  { id: 'minnow',   name: 'Silver Minnow', cost: 12, pack: 5,  blurb: 'Predators see a meal, not a hook.' },
  { id: 'squid',    name: 'Pearl Squid',   cost: 16, pack: 5,  blurb: 'Deep fish food. Rays and ling.' },
  { id: 'heart',    name: 'Leviathan Heart',cost: 60,pack: 1,  blurb: 'One cast. One legend. Night only.' },
];

// 4 gear tracks x 5 levels: gear changes the cast, the fight and the odds.
export const GEAR = [
  { id: 'rod',     name: 'Rod',     icon: '🎣', prices: [40, 90, 180, 340, 600],  blurb: 'Wider hook window, longer casts' },
  { id: 'reel',    name: 'Reel',    icon: '⚙️', prices: [40, 90, 180, 340, 600],  blurb: 'Reel faster, drain stamina sooner' },
  { id: 'line',    name: 'Line',    icon: '🧵', prices: [35, 80, 160, 300, 540],  blurb: 'Higher tension before the snap' },
  { id: 'lantern', name: 'Lantern', icon: '🏮', prices: [50, 110, 220, 420, 750],blurb: 'Rarer fish find your light' },
];

export const FEATS = [
  { id: 'first',   name: 'First Light',      goal: 'Catch your first fish',        test: s => s.caughtTotal >= 1 },
  { id: 'ten',     name: 'Busy Creel',       goal: 'Catch 10 fish',                test: s => s.caughtTotal >= 10 },
  { id: 'species8',name: 'Field Guide',      goal: 'Log 8 species',                test: s => Object.keys(s.log).length >= 8 },
  { id: 'species16',name:'Tide Scholar',     goal: 'Log 16 species',               test: s => Object.keys(s.log).length >= 16 },
  { id: 'epic',    name: 'Epic Landing',     goal: 'Land an Epic fish',            test: s => s.bestRarity >= 3 },
  { id: 'levi',    name: 'Leviathan Keeper', goal: 'Land a Leviathan',             test: s => s.bestRarity >= 4 },
  { id: 'rich',    name: 'Lantern Baron',    goal: 'Earn 2,000 coins in a day',    test: s => s.earnedToday >= 2000 },
];
