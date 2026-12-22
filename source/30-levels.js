/* ================= LEVELS & PRIZES ================= */
// Every N cute things in a level wins the next plushie of that level. The 4th needs 4N.
const PLUSHIES = {
  kitty: { name: 'Gati the kitty', short: 'Gati' },
  capybara: { name: 'Capi the capybara', short: 'Capybara' },
  axolotl: { name: 'Axo the axolotl', short: 'Axolotl' },
  otter: { name: 'Nutri the sea otter', short: 'Sea otter', note: 'Sea otters eat mussels!' },
  redpanda: { name: 'Momo the red panda', short: 'Red panda', note: 'Red pandas love bamboo!' }, hedgehog: { name: 'Punxi the hedgehog', short: 'Hedgehog' },
  appa: { name: 'Appa the sky bison', short: 'Appa' }, chick: { name: 'Piu the chick', short: 'Piu' },
  penguin: { name: 'Pompom the penguin', short: 'Penguin' }, seal: { name: 'Nube the seal', short: 'Seal', note: 'A fluffy seal pup!' }, duckling: { name: 'Bubbles the duckling', short: 'Duckling', note: 'Ready for bath time!' },
  nigiri: { name: 'Nigiri', short: 'Nigiri' },
  bunny: { name: 'Lola the bunny', short: 'Bunny' }, sheep: { name: 'Cotton the sheep', short: 'Sheep', note: 'As soft as a cloud!' }, panda: { name: 'Bambu the panda', short: 'Panda' },
  porquicorn: { name: 'Porqui the porquicorn', short: 'Porquicorn', note: 'Half pig, half unicorn!' },
  pineapple: { name: 'Pinyi the pineapple', short: 'Pinyi' }, koala: { name: 'Kiwi the koala', short: 'Koala' }, dino: { name: 'Dina the dino', short: 'Dino', note: 'A gentle little dinosaur!' },
  avocado: { name: 'Caty the avocado', short: 'Caty' },
  cues: { name: 'Cues', short: 'Cues', says: 'Cues!' }   // lives only in the plushie room: she is in no level, so she is not one of the 20
};
// The plan: only level 1 is built; the others show on the shelf as gifts to come.
const LEVEL_PLAN = [
  { n: 1, name: 'Mussel Beach', N: 25, plush: ['kitty', 'capybara', 'axolotl', 'appa'] },
  { n: 2, name: 'Mushroom Forest', N: 30, plush: ['redpanda', 'hedgehog', 'otter', 'chick'] },
  { n: 3, name: 'Bubble Bath Palace', N: 30, plush: ['penguin', 'seal', 'duckling', 'nigiri'] },
  { n: 4, name: 'Candy Clouds', N: 35, plush: ['bunny', 'sheep', 'panda', 'avocado'] },
  { n: 5, name: 'Mussel Castle', N: 40, plush: ['pineapple', 'koala', 'dino', 'porquicorn'] }
];

// Level builder: works on a grid of characters, so levels stay easy to read and change.
// Legend: # sand, R rock, = boardwalk (jump through), ~ cloud (jump through), G gift (3 cute things), H gift (a heart)
function buildLevel1() {
  const W = 214, H = 14, g = [];
  for (let r = 0; r < H; r++) g.push(new Array(W).fill('.'));
  const set = (x, y, ch) => { if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = ch; };
  const fill = (x0, x1, y0, y1, ch) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) set(x, y, ch); };
  const L = { W, H, items: [], enemies: [], springs: [], checks: [], decor: [], giftData: {}, start: [3, 10], goal: 205 };
  const item = (x, y, type) => L.items.push({ x, y, type });
  const arc = (x0, y0, n, type, h) => { for (let i = 0; i < n; i++) item(x0 + i, y0 - Math.round(Math.sin(i / (n - 1) * Math.PI) * (h || 1)), type); };
  const row = (x0, y, n, type) => { for (let i = 0; i < n; i++) item(x0 + i, y, type); };
  const enemy = (kind, x, y, range) => L.enemies.push({ kind, x, y, range: range || 0 });
  const decor = (kind, x, y, s, extra) => L.decor.push({ kind, x, y, s: s || 1, extra });
  const gift = (x, y, count, heart) => { set(x, y, 'G'); L.giftData[x + ',' + y] = { count: heart ? 1 : count, heart: !!heart }; };

  fill(0, W - 1, 11, 13, '#');                         // the beach
  // --- A: first steps
  decor('palm', 1.2, 11, 1); decor('sign', 6, 11, 1, 'GO!'); decor('castle', 11, 11, 0.9); decor('bucket', 13.3, 11, 1);
  arc(7, 9, 3, 'star', 1);
  gift(15, 7, 3);
  row(18, 8, 3, 'soap');
  decor('parasol', 21, 11, 1); decor('ball', 23, 11, 1);
  enemy('walk', 25, 10, 3);
  fill(28, 28, 10, 10, 'R'); fill(29, 30, 9, 10, 'R');
  item(29, 7, 'mushroom'); item(30, 7, 'mushroom');
  // --- B: first sea gap, boardwalks, a rock mound
  fill(33, 35, 11, 13, '.');
  arc(32, 8, 5, 'star', 2);
  fill(39, 43, 8, 8, '='); row(39, 7, 5, 'soap');
  fill(45, 48, 5, 5, '='); item(46, 4, 'mushroom'); item(47, 4, 'mushroom');
  enemy('walk', 41, 10, 3);
  decor('grass', 37, 11); decor('starfish', 44, 11);
  fill(51, 55, 9, 10, 'R'); fill(52, 54, 8, 8, 'R');
  enemy('hop', 53, 7, 0);
  item(53, 4, 'shell');
  fill(58, 59, 11, 13, '.'); enemy('leap', 58.5, 12, 0);
  arc(57, 9, 4, 'star', 1);
  // --- C: checkpoint, a flamingo float and the cloud road over the islands
  L.checks.push({ x: 63 }); decor('palm', 61, 11, 0.85);
  L.springs.push({ x: 66 });
  fill(69, 71, 11, 13, '.'); enemy('leap', 70, 12, 0);
  fill(76, 78, 11, 13, '.'); enemy('leap', 77, 12, 0);
  fill(79, 81, 10, 10, '#');
  fill(82, 84, 11, 13, '.'); enemy('leap', 83, 12, 0);
  item(73, 10, 'shell'); item(74, 10, 'shell'); item(80, 9, 'shell');
  fill(68, 72, 6, 6, '~'); row(69, 5, 4, 'star');
  fill(74, 78, 5, 5, '~'); row(75, 4, 4, 'mushroom');
  fill(80, 84, 6, 6, '~'); row(81, 5, 4, 'star');
  decor('weed', 72.5, 11); decor('weed', 75, 11);
  // --- D: rock pools
  decor('parasol', 87, 11, 0.9); decor('grass', 89, 11);
  fill(91, 92, 10, 10, 'R'); fill(93, 94, 9, 10, 'R'); fill(95, 101, 8, 10, 'R'); fill(102, 103, 9, 10, 'R');
  enemy('walk', 98, 7, 3);
  gift(98, 4, 1, true);
  arc(95, 6, 3, 'shell', 1); arc(100, 6, 2, 'shell', 0);
  decor('weed', 96, 8); decor('weed', 101.5, 8);
  L.checks.push({ x: 106 });
  fill(109, 113, 8, 8, '='); row(109, 7, 5, 'soap');
  fill(115, 118, 6, 6, '='); row(115, 5, 4, 'star');
  fill(120, 124, 8, 8, '='); row(120, 7, 5, 'mushroom');
  enemy('walk', 111, 10, 3); enemy('walk', 118, 10, 3); enemy('hop', 124, 10, 0);
  gift(127, 7, 2); gift(128, 7, 2);
  decor('castle', 131, 11, 0.8); decor('ball', 134, 11, 1);
  // --- E: the pier over the sea, with leaping mussels in the gaps
  L.checks.push({ x: 136 });
  fill(139, 165, 11, 13, '.');
  fill(139, 144, 9, 9, '='); fill(147, 151, 9, 9, '='); fill(154, 158, 9, 9, '='); fill(161, 165, 9, 9, '=');
  enemy('leap', 145.5, 12, 0); enemy('leap', 152.5, 12, 0); enemy('leap', 159.5, 12, 0);
  arc(144, 6, 4, 'star', 2); arc(151, 6, 4, 'shell', 2); arc(158, 6, 4, 'star', 2);
  enemy('walk', 149, 8, 2);
  // --- F: the dunes up to the plushie shop
  fill(169, 172, 10, 10, '#'); fill(173, 176, 9, 10, '#'); fill(177, 180, 8, 10, '#');
  enemy('walk', 175, 8, 1); enemy('walk', 179, 7, 1);
  row(170, 8, 2, 'mushroom'); row(174, 7, 2, 'soap'); row(178, 6, 2, 'star');
  L.springs.push({ x: 183 });
  fill(185, 190, 4, 4, '~'); row(185, 3, 6, 'star');
  enemy('hop', 189, 10, 0); enemy('hop', 194, 10, 0);
  gift(192, 7, 3);
  decor('palm', 199, 11, 0.9); decor('grass', 202, 11); decor('starfish', 210, 11); decor('palm', 212, 11, 0.8);
  L.grid = g.map(r => r.join(''));
  return L;
}
// Mushroom Forest. Legend as above; '#' is the forest floor, R mossy stone, = branch, ~ leafy treetop.
// Falling leaves drift down over the streams: she can ride them. Bad mushrooms: walk, hop and puff (sneezes spores).
function buildLevel2() {
  const W = 226, H = 14, g = [];
  for (let r = 0; r < H; r++) g.push(new Array(W).fill('.'));
  const set = (x, y, ch) => { if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = ch; };
  const fill = (x0, x1, y0, y1, ch) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) set(x, y, ch); };
  const L = { W, H, items: [], enemies: [], springs: [], checks: [], decor: [], leaves: [], giftData: {}, start: [3, 10], goal: 218 };
  const item = (x, y, type) => L.items.push({ x, y, type });
  const arc = (x0, y0, n, type, h) => { for (let i = 0; i < n; i++) item(x0 + i, y0 - Math.round(Math.sin(i / (n - 1) * Math.PI) * (h || 1)), type); };
  const row = (x0, y, n, type) => { for (let i = 0; i < n; i++) item(x0 + i, y, type); };
  const enemy = (kind, x, y, range) => L.enemies.push({ kind, x, y, range: range || 0 });
  const decor = (kind, x, y, s, extra) => L.decor.push({ kind, x, y, s: s || 1, extra });
  const gift = (x, y, count, heart) => { set(x, y, 'G'); L.giftData[x + ',' + y] = { count: heart ? 1 : count, heart: !!heart }; };
  const leaves = (x, n) => L.leaves.push({ x, n: n || 4 });

  fill(0, W - 1, 11, 13, '#');                         // the forest floor
  // --- A: a first walk in the woods
  decor('tree', 1.5, 11, 1.05, true); decor('sign', 6, 11, 1, 'GO!'); decor('flower', 8.3, 11, 1); decor('bush', 10.6, 11, 1);
  decor('shroomhouse', 13.2, 11, 0.9); decor('fern', 16.8, 11, 1); decor('flower', 17.6, 11, 1, '#ffffff');
  arc(7, 9, 3, 'acorn', 1);
  gift(15, 7, 3);
  row(18, 9, 3, 'strawberry');
  fill(19, 22, 8, 8, '='); row(19, 7, 4, 'acorn');
  enemy('walk', 25, 10, 3);
  decor('stump', 26.8, 11, 0.9);
  fill(28, 28, 10, 10, 'R'); fill(29, 30, 9, 10, 'R');
  item(29, 7, 'clover'); item(30, 7, 'clover');
  // --- B: the first streams, branches and a puffball
  fill(33, 35, 11, 13, '.');
  arc(32, 8, 5, 'acorn', 2);
  enemy('walk', 37.5, 10, 1);
  decor('fern', 36.5, 11); decor('bigshroom', 41, 11, 0.85);
  fill(39, 43, 8, 8, '='); row(39, 7, 5, 'strawberry');
  enemy('puff', 45, 10);
  fill(46, 49, 5, 5, '='); item(47, 4, 'goodshroom'); item(48, 4, 'goodshroom');
  decor('flower', 44, 11, 1, '#ffffff'); decor('bush', 49.5, 11, 0.9);
  fill(51, 55, 9, 10, 'R'); fill(52, 54, 8, 8, 'R');
  enemy('hop', 53, 7, 0);
  item(53, 4, 'clover');
  fill(58, 59, 11, 13, '.');
  arc(57, 9, 4, 'strawberry', 1);
  // --- C: a lantern, a bouncy mushroom and the first falling leaves over a wide stream
  L.checks.push({ x: 62 }); decor('bush', 60.3, 11, 0.9);
  L.springs.push({ x: 65 });
  fill(67, 71, 5, 5, '~'); row(67, 4, 5, 'goodshroom');
  decor('fern', 69.5, 11); decor('flower', 70.6, 11, 1);
  fill(72, 81, 11, 13, '.');
  leaves(74.5); leaves(78.5);
  item(74, 8, 'acorn'); item(75, 8, 'acorn'); item(76.5, 9, 'clover'); item(78, 7, 'acorn'); item(79, 7, 'acorn');
  decor('tree', 84.5, 11, 0.9);
  enemy('walk', 86, 10, 2);
  enemy('hop', 89, 10, 0);
  // --- D: a mossy hill with a hidden heart, then branches
  fill(90, 91, 10, 10, 'R'); fill(92, 93, 9, 10, 'R'); fill(94, 100, 8, 10, 'R'); fill(101, 102, 9, 10, 'R');
  enemy('walk', 95, 7, 2); enemy('puff', 99, 7);
  gift(97, 4, 1, true);
  arc(94, 6, 3, 'clover', 1); arc(100, 6, 2, 'clover', 0);
  L.checks.push({ x: 106 }); decor('log', 104.6, 11, 0.9);
  fill(109, 113, 8, 8, '='); row(109, 7, 5, 'strawberry');
  fill(115, 118, 6, 6, '='); row(115, 5, 4, 'acorn');
  fill(120, 124, 8, 8, '='); row(120, 7, 5, 'goodshroom');
  enemy('walk', 111, 10, 3); enemy('puff', 117, 10); enemy('hop', 124, 10, 0);
  decor('fern', 114, 11); decor('bigshroom', 119, 11, 0.7);
  gift(127, 7, 3);
  decor('tree', 130.5, 11, 0.95, true); decor('bush', 133.4, 11, 1);
  // --- E: the big stream: logs, falling leaves and a bouncy mushroom up to the treetops
  L.checks.push({ x: 135 }); decor('fern', 136.7, 11);
  fill(138, 169, 11, 13, '.');
  fill(138, 142, 9, 9, '='); fill(149, 152, 9, 9, '='); fill(160, 163, 9, 9, '=');
  leaves(145.5); leaves(156); leaves(166.5);
  L.springs.push({ x: 140 });
  fill(143, 147, 4, 4, '~'); row(143, 3, 5, 'clover');
  arc(143, 7, 6, 'acorn', 2); arc(153, 7, 7, 'strawberry', 2);
  row(149, 8, 4, 'clover');
  item(165, 7, 'goodshroom'); item(166, 7, 'goodshroom'); item(167, 7, 'goodshroom'); item(168, 7, 'goodshroom');
  enemy('walk', 150.5, 8, 1); enemy('hop', 161.5, 8, 0);
  // --- F: up the hill to the tree shop
  enemy('puff', 171.5, 10);
  fill(173, 176, 10, 10, '#'); fill(177, 180, 9, 10, '#'); fill(181, 184, 8, 10, '#');
  enemy('walk', 175, 9, 1); enemy('walk', 179, 8, 1);
  row(174, 8, 2, 'strawberry'); row(178, 7, 2, 'acorn'); row(182, 6, 2, 'clover');
  gift(183, 4, 3);
  decor('flower', 185.6, 11, 1, '#ffffff');
  L.springs.push({ x: 187 });
  fill(189, 195, 4, 4, '~'); row(189, 3, 7, 'goodshroom');
  enemy('puff', 192, 10); enemy('hop', 197, 10, 0); enemy('puff', 200, 10); enemy('hop', 204, 10, 0);
  gift(202, 7, 3);
  decor('bigshroom', 194.5, 11, 0.8); decor('bush', 198.5, 11, 0.9);
  arc(205, 9, 4, 'strawberry', 1);
  enemy('walk', 208, 10, 2);
  decor('shroomhouse', 211, 11, 1); decor('sign', 214.2, 11, 1, 'SHOP'); decor('tree', 224.5, 11, 1);
  L.grid = g.map(r => r.join(''));
  return L;
}

// Bubble Bath Palace. '#' palace floor, W wet floor (she slides), R wall tiles, = towel on a golden rail, ~ bath foam.
// Bubbles rise from the baths: she can ride them up until they pop. Mucus: slide (leaves a sticky trail) and wobble.
// Taps drip mucus when she walks under them.
function buildLevel3() {
  const W = 228, H = 14, g = [];
  for (let r = 0; r < H; r++) g.push(new Array(W).fill('.'));
  const set = (x, y, ch) => { if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = ch; };
  const fill = (x0, x1, y0, y1, ch) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) set(x, y, ch); };
  const L = { W, H, items: [], enemies: [], springs: [], checks: [], decor: [], leaves: [], bubbles: [], taps: [], giftData: {}, start: [3, 10], goal: 221 };
  const item = (x, y, type) => L.items.push({ x, y, type });
  const arc = (x0, y0, n, type, h) => { for (let i = 0; i < n; i++) item(x0 + i, y0 - Math.round(Math.sin(i / (n - 1) * Math.PI) * (h || 1)), type); };
  const row = (x0, y, n, type) => { for (let i = 0; i < n; i++) item(x0 + i, y, type); };
  const enemy = (kind, x, y, range) => L.enemies.push({ kind, x, y, range: range || 0 });
  const decor = (kind, x, y, s, extra) => L.decor.push({ kind, x, y, s: s || 1, extra });
  const gift = (x, y, count, heart) => { set(x, y, 'G'); L.giftData[x + ',' + y] = { count: heart ? 1 : count, heart: !!heart }; };
  const bubbles = (x, top, n) => L.bubbles.push({ x, top, n: n || 3 });
  const tap = (x, y) => L.taps.push({ x, y });

  fill(0, W - 1, 11, 13, '#');                         // the palace floor
  // --- A: the entrance hall
  decor('column', 0.9, 11, 1); decor('plant', 4.8, 11, 1); decor('sign', 7.4, 11, 1, 'GO!'); decor('towels', 11, 11, 1); decor('candles', 18.6, 11, 1);
  arc(7, 9, 3, 'duck', 1);
  gift(14, 7, 3);
  row(16, 9, 3, 'soap');
  fill(20, 23, 8, 8, '='); row(20, 7, 4, 'bathbomb');
  enemy('slide', 26, 10, 3);
  fill(29, 29, 10, 10, 'R'); fill(30, 31, 9, 10, 'R'); item(30, 7, 'sponge'); item(31, 7, 'sponge');
  // --- B: the first bath, a wet floor and dripping taps
  fill(34, 36, 11, 13, '.'); arc(33, 8, 5, 'duck', 2);
  decor('shampoo', 37.5, 11, 1);
  fill(38, 47, 11, 11, 'W');
  tap(41, 6); tap(45, 6);
  row(39, 9, 3, 'soap'); row(43, 9, 3, 'bathbomb');
  enemy('slide', 42, 10, 2); enemy('wobble', 47, 10, 0);
  fill(49, 52, 8, 8, '='); row(49, 7, 4, 'duck');
  fill(54, 58, 9, 10, 'R'); fill(55, 57, 8, 8, 'R'); enemy('wobble', 56, 7, 0); item(56, 4, 'sponge');
  fill(61, 62, 11, 13, '.'); arc(60, 9, 4, 'soap', 1);
  // --- C: a shower, then a wide bath: ride the bubbles up to the towel
  L.checks.push({ x: 65 }); decor('plant', 67.6, 11, 0.9);
  fill(70, 81, 11, 13, '.');
  bubbles(73, 4); bubbles(78, 4);
  fill(75, 76, 7, 7, '=');
  item(73, 8, 'soap'); item(73, 6, 'soap'); row(75, 6, 2, 'duck');
  decor('tub', 84.6, 11, 0.85);
  // --- D: taps, sliders, a bath puff up to the foam, a hidden heart, a wet corridor
  enemy('slide', 87, 10, 2);
  tap(89, 6); tap(93, 6);
  row(87, 9, 3, 'duck'); row(91, 9, 3, 'soap');
  enemy('slide', 94, 10, 1);
  L.springs.push({ x: 96 });
  fill(97, 101, 4, 4, '~'); row(97, 3, 5, 'bathbomb');
  fill(100, 101, 10, 10, 'R'); fill(102, 106, 8, 10, 'R');
  gift(104, 4, 1, true); enemy('wobble', 104, 7, 0);
  L.checks.push({ x: 109 });
  fill(111, 120, 11, 11, 'W');
  fill(112, 116, 8, 8, '='); row(112, 7, 5, 'duck');
  fill(118, 121, 6, 6, '='); row(118, 5, 4, 'soap');
  fill(123, 127, 8, 8, '='); row(123, 7, 5, 'bathbomb');
  enemy('slide', 114, 10, 3); enemy('slide', 117.5, 10, 1); enemy('wobble', 121, 10, 0); enemy('slide', 126, 10, 2);
  gift(130, 7, 3); decor('candles', 128.3, 11, 1);
  enemy('wobble', 133, 10, 0); decor('column', 135, 11, 1);
  // --- E: the great bath: towels over the water, bubbles in the gaps, foam up high
  L.checks.push({ x: 137 });
  fill(140, 171, 11, 13, '.');
  fill(140, 144, 9, 9, '='); fill(151, 154, 9, 9, '='); fill(162, 165, 9, 9, '=');
  bubbles(147.5, 4); bubbles(158, 4); bubbles(168, 4);
  fill(150, 153, 4, 4, '~'); row(150, 3, 4, 'duck');
  fill(161, 164, 4, 4, '~'); row(161, 3, 4, 'soap');
  arc(145, 7, 6, 'bathbomb', 2); arc(155, 7, 7, 'duck', 2); row(166, 7, 2, 'soap');
  enemy('wobble', 152.5, 8, 0); enemy('slide', 163.5, 8, 1);
  // --- F: steps up, a bath puff to the high foam, and the palace
  enemy('slide', 174, 10, 2);
  fill(176, 179, 10, 10, 'R'); fill(180, 183, 9, 10, 'R'); fill(184, 187, 8, 10, 'R');
  enemy('wobble', 178, 9, 0); enemy('slide', 182, 8, 1);
  row(177, 8, 2, 'soap'); row(181, 7, 2, 'duck'); row(185, 6, 2, 'bathbomb');
  gift(186, 4, 3);
  L.springs.push({ x: 190 });
  fill(192, 198, 4, 4, '~'); row(192, 3, 7, 'duck');
  enemy('wobble', 196, 10, 0); tap(200, 6); enemy('slide', 202, 10, 2);
  gift(204, 7, 3); decor('towels', 198.5, 11, 0.9);
  enemy('wobble', 207, 10, 0); tap(210, 6);
  arc(208, 9, 3, 'soap', 1);
  enemy('slide', 213, 10, 2);
  decor('plant', 211.6, 11, 1); decor('shampoo', 215.4, 11, 1, 'blue'); decor('sign', 217.4, 11, 1, 'SHOP');
  L.grid = g.map(r => r.join(''));
  return L;
}

// Candy Clouds: cake islands in the sky. '#' cake, R chocolate, = candy cane, ~ cotton-candy cloud, M a cloud that
// melts a moment after she stands on it. Falling down means a soft landing in the clouds below (a heart lost).
// Wind blowers push her with gusts. Pigeons: strut, flap (fly in waves), dive (swoop from a lollipop), thief (has a cupcake).
function buildLevel4() {
  const W = 250, H = 14, g = [];
  for (let r = 0; r < H; r++) g.push(new Array(W).fill('.'));
  const set = (x, y, ch) => { if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = ch; };
  const fill = (x0, x1, y0, y1, ch) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) set(x, y, ch); };
  const L = { W, H, items: [], enemies: [], springs: [], checks: [], decor: [], winds: [], giftData: {}, start: [3, 10], goal: 242 };
  const item = (x, y, type) => L.items.push({ x, y, type });
  const arc = (x0, y0, n, type, h) => { for (let i = 0; i < n; i++) item(x0 + i, y0 - Math.round(Math.sin(i / (n - 1) * Math.PI) * (h || 1)), type); };
  const row = (x0, y, n, type) => { for (let i = 0; i < n; i++) item(x0 + i, y, type); };
  const enemy = (kind, x, y, range) => L.enemies.push({ kind, x, y, range: range || 0 });
  const decor = (kind, x, y, s, extra) => L.decor.push({ kind, x, y, s: s || 1, extra });
  const gift = (x, y, count, heart) => { set(x, y, 'G'); L.giftData[x + ',' + y] = { count: heart ? 1 : count, heart: !!heart }; };
  const island = (x0, x1) => fill(x0, x1, 11, 13, '#');
  const wind = (x0, x1, dir, by, on, off, phase) => L.winds.push({ x0, x1, dir, by, on, off, phase });
  const perch = (x) => { decor('lolly', x + 0.5, 11, 1, 98); enemy('dive', x, 7); };   // a pigeon on a lollipop tree

  // --- A: the first cake islands
  island(0, 20);
  decor('cottontree', 1.5, 11, 1); decor('sign', 6, 11, 1, 'GO!'); decor('gumdrops', 9.6, 11, 1); decor('icecream', 19, 11, 1);
  arc(7, 9, 3, 'candy', 1);
  gift(13, 7, 3);
  enemy('strut', 15, 10, 3);
  row(16, 9, 3, 'cupcake');
  fill(21, 24, 11, 11, '='); arc(21, 8, 4, 'lollipop', 1);          // a candy-cane bridge
  island(25, 34);
  decor('balloon', 26.4, 11, 1); decor('rainbow', 33, 11, 0.8);
  fill(28, 29, 10, 10, 'R'); row(28, 8, 2, 'macaron');
  enemy('strut', 31, 10, 2);
  // --- B: clouds that melt, over the first big gap
  fill(37, 38, 10, 10, 'M'); fill(41, 42, 9, 9, 'M');
  arc(36, 7, 8, 'candy', 2);
  enemy('flap', 40, 4, 4);
  island(45, 80);
  decor('gumdrops', 46.5, 11, 1);
  row(48, 9, 3, 'lollipop');
  enemy('strut', 52, 10, 3);
  fill(55, 56, 10, 10, 'R'); fill(57, 58, 9, 10, 'R'); row(55, 8, 2, 'macaron'); row(57, 7, 2, 'cupcake');
  gift(60, 6, 3);
  perch(63);
  enemy('strut', 66, 10, 2); decor('cottontree', 68, 11, 0.9);
  // --- C: a pinwheel, then a windy gap: candy canes over the clouds, gusts blowing against her
  L.checks.push({ x: 71 });
  row(73, 9, 3, 'candy'); row(73, 6, 3, 'lollipop'); enemy('strut', 77, 10, 2); decor('icecream', 79.4, 11, 0.9);
  fill(83, 84, 10, 10, '='); fill(87, 88, 10, 10, '='); fill(91, 92, 10, 10, '=');
  wind(81, 94, -1, 3, 1.5, 1.3, 0);
  row(83, 8, 2, 'lollipop'); row(87, 8, 2, 'candy'); row(91, 8, 2, 'macaron'); row(85, 7, 2, 'cupcake'); row(89, 7, 2, 'cupcake');
  enemy('flap', 89, 5, 3);
  island(95, 120);
  row(96, 9, 2, 'macaron'); item(97, 7, 'macaron');
  L.springs.push({ x: 99 });
  fill(101, 110, 4, 4, '~'); row(102, 3, 8, 'lollipop');
  perch(104); row(106, 9, 3, 'cupcake'); perch(111);
  enemy('strut', 115, 10, 3);
  gift(117, 7, 3); decor('balloon', 119.4, 11, 1, '#c9b0ff');
  // --- D: a cheeky pigeon with a cupcake, a chocolate tower with a hidden heart
  island(124, 150);
  L.checks.push({ x: 126 });
  row(128, 9, 3, 'macaron'); enemy('strut', 131, 10, 2);
  enemy('thief', 135, 5, 7); row(133, 7, 3, 'lollipop');
  fill(137, 140, 8, 10, 'R'); fill(138, 139, 7, 7, 'R'); row(138, 5, 2, 'cupcake'); gift(139, 3, 1, true);
  arc(141, 8, 4, 'candy', 1); row(144, 9, 3, 'lollipop'); enemy('strut', 146, 10, 3);
  decor('rainbow', 133, 11, 0.9); decor('gumdrops', 148.6, 11, 1);
  // --- E: a long glide over the clouds: melting clouds, the wind at her back, a cloud road up high
  fill(153, 155, 10, 10, 'M'); fill(159, 161, 9, 9, 'M'); fill(165, 167, 10, 10, 'M'); row(160, 7, 2, 'candy');
  fill(157, 164, 6, 6, '~'); row(157, 5, 8, 'macaron');
  wind(151, 171, 1, 3, 2.0, 1.0, 0.5);
  arc(152, 8, 3, 'candy', 1); arc(162, 8, 3, 'cupcake', 1); arc(168, 8, 4, 'candy', 1);
  enemy('flap', 158, 8, 3); enemy('flap', 167, 4, 3);
  // --- F: chocolate steps, a marshmallow to the clouds, and the cake castle
  island(172, 249);
  enemy('strut', 176, 10, 2);
  fill(179, 182, 10, 10, 'R'); fill(183, 186, 9, 10, 'R'); fill(187, 190, 8, 10, 'R');
  enemy('strut', 181, 9, 1); enemy('strut', 185, 8, 1);
  row(180, 8, 2, 'candy'); row(184, 7, 2, 'lollipop'); row(188, 6, 2, 'cupcake');
  gift(189, 4, 3);
  L.springs.push({ x: 194 });
  fill(196, 203, 4, 4, '~'); row(196, 3, 8, 'macaron');
  enemy('flap', 200, 7, 4);
  perch(207); enemy('strut', 211, 10, 3);
  gift(215, 7, 3); row(218, 9, 3, 'candy');
  perch(222); enemy('strut', 227, 10, 2); arc(229, 9, 4, 'lollipop', 1); enemy('strut', 233, 10, 2); row(234, 9, 3, 'cupcake');
  decor('balloon', 236.2, 11, 1, '#9fd4ff'); decor('sign', 238.2, 11, 1, 'SHOP'); decor('cottontree', 248, 11, 1);
  L.grid = g.map(r => r.join(''));
  return L;
}

// Mussel Castle, at night. '#' castle stones, R coral blocks, = wooden ledge, ~ pearly shell. The moat has leaping
// mussels; knights wear a helmet (two bounces). The throne room at the end: the gates close, the cuttlefish fights,
// and when it is happy again the far gate opens to the last shop.
function buildLevel5() {
  const W = 245, H = 14, g = [];
  for (let r = 0; r < H; r++) g.push(new Array(W).fill('.'));
  const set = (x, y, ch) => { if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = ch; };
  const fill = (x0, x1, y0, y1, ch) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) set(x, y, ch); };
  const L = { W, H, items: [], enemies: [], springs: [], checks: [], decor: [], giftData: {}, start: [3, 10], goal: 239 };
  const item = (x, y, type) => L.items.push({ x, y, type });
  const arc = (x0, y0, n, type, h) => { for (let i = 0; i < n; i++) item(x0 + i, y0 - Math.round(Math.sin(i / (n - 1) * Math.PI) * (h || 1)), type); };
  const row = (x0, y, n, type) => { for (let i = 0; i < n; i++) item(x0 + i, y, type); };
  const enemy = (kind, x, y, range) => L.enemies.push({ kind, x, y, range: range || 0 });
  const decor = (kind, x, y, s, extra) => L.decor.push({ kind, x, y, s: s || 1, extra });
  const gift = (x, y, count, heart) => { set(x, y, 'G'); L.giftData[x + ',' + y] = { count: heart ? 1 : count, heart: !!heart }; };

  fill(0, W - 1, 11, 13, '#');                         // the castle grounds
  // --- A: the path to the castle
  decor('lamp', 1.2, 11, 1); decor('sign', 6, 11, 1, 'GO!'); decor('coral', 9.5, 11, 1); decor('tower', 15, 11, 0.8, 160); decor('seaweed', 19.5, 11, 1);
  arc(7, 9, 3, 'pearl', 1);
  gift(12, 7, 3);
  row(16, 9, 3, 'starfish');
  enemy('walk', 21, 10, 3); row(23, 9, 2, 'shell');
  enemy('knight', 27, 10, 2);
  fill(30, 33, 11, 13, '.'); enemy('leap', 31.5, 12, 0); arc(29, 8, 6, 'seaglass', 2); arc(34, 9, 3, 'pearl', 1);
  // --- B: the outer wall and a moat with a ledge in the middle
  fill(37, 38, 10, 10, 'R'); fill(39, 40, 9, 10, 'R'); fill(41, 48, 8, 10, 'R'); fill(49, 50, 9, 10, 'R'); row(37, 9, 2, 'starfish');
  row(41, 7, 3, 'shell'); enemy('knight', 45, 7, 2); row(46, 7, 3, 'shell');
  gift(44, 4, 3);
  enemy('hop', 50, 8, 0);
  fill(53, 58, 11, 13, '.'); fill(55, 56, 9, 9, '='); enemy('leap', 54, 12, 0); enemy('leap', 57.5, 12, 0); row(55, 8, 2, 'seaglass');
  arc(53, 7, 6, 'pearl', 2);
  row(60, 9, 3, 'seaglass'); enemy('walk', 63, 10, 3); row(64, 7, 3, 'starfish');
  decor('lamp', 66.5, 11, 1); decor('coral', 68.5, 11, 1, '#9fd4ff');
  // --- C: a jellyfish up to the shells, then a wide moat with shell stepping stones
  L.checks.push({ x: 71 });
  L.springs.push({ x: 75 });
  fill(77, 82, 5, 5, '~'); row(77, 4, 6, 'seaglass');
  fill(79, 90, 11, 13, '.');
  fill(82, 83, 9, 9, '~'); fill(86, 87, 9, 9, '~');
  enemy('leap', 80.5, 12, 0); enemy('leap', 84.5, 12, 0); enemy('leap', 88.5, 12, 0);
  row(82, 7, 2, 'starfish'); row(86, 7, 2, 'starfish'); row(84, 8, 2, 'pearl'); row(88, 8, 2, 'pearl');
  row(92, 9, 3, 'pearl'); enemy('knight', 94, 10, 3); enemy('hop', 98, 10, 0);
  gift(100, 7, 3); enemy('walk', 103, 10, 2); row(104, 9, 3, 'shell');
  decor('tower', 107.5, 11, 0.85, 170); decor('seaweed', 110, 11, 1);
  // --- D: the ramparts, with a heart hidden up high
  L.checks.push({ x: 112 });
  fill(115, 119, 8, 8, '='); row(115, 7, 5, 'pearl');
  fill(121, 124, 6, 6, '='); row(121, 5, 4, 'starfish'); gift(122, 2, 1, true);
  fill(126, 130, 8, 8, '='); row(126, 7, 5, 'seaglass');
  enemy('walk', 117, 10, 3); enemy('knight', 123, 10, 2); enemy('hop', 129, 10, 0); row(116, 9, 3, 'shell');
  fill(133, 136, 11, 13, '.'); enemy('leap', 134.5, 12, 0); arc(132, 8, 6, 'pearl', 2);
  row(138, 9, 3, 'shell'); enemy('knight', 141, 10, 3); enemy('walk', 146, 10, 2); row(144, 7, 3, 'seaglass'); decor('lamp', 149, 11, 1);
  // --- E: the great hall
  L.checks.push({ x: 152 });
  for (const bx of [155, 163, 171, 186, 194, 204]) decor('banner', bx, 1.4, 1);
  row(155, 9, 3, 'starfish'); enemy('knight', 157, 10, 3);
  fill(160, 161, 10, 10, 'R'); fill(162, 163, 9, 10, 'R'); row(162, 7, 2, 'pearl');
  gift(166, 7, 3); row(164, 9, 3, 'seaglass'); enemy('hop', 168, 10, 0); enemy('walk', 171, 10, 2); row(170, 7, 3, 'starfish');
  L.springs.push({ x: 175 });
  fill(177, 183, 4, 4, '~'); row(177, 3, 7, 'seaglass');
  enemy('knight', 180, 10, 3); enemy('hop', 185, 10, 0);
  fill(188, 190, 9, 10, 'R'); row(188, 8, 3, 'shell'); gift(189, 5, 3); row(191, 9, 3, 'pearl');
  fill(196, 199, 11, 13, '.'); enemy('leap', 197.5, 12, 0); arc(195, 8, 6, 'starfish', 2);
  row(201, 9, 3, 'pearl'); enemy('knight', 204, 10, 3); enemy('walk', 209, 10, 2); row(206, 7, 3, 'shell');
  decor('lamp', 211.6, 11, 1);
  // --- F: the throne room and the cuttlefish
  L.arena = { x0: 214, x1: 231, poolX0: 220, poolX1: 225 };
  L.gates = [{ x: 213, y0: 0, y1: 10, role: 'in' }, { x: 232, y0: 0, y1: 10, role: 'out', closed: true }];
  L.boss = { x: 222.5 };
  L.checks.push({ x: 215 });
  fill(220, 225, 11, 13, '.');
  fill(218, 220, 8, 8, '='); fill(225, 227, 8, 8, '='); row(215, 9, 2, 'pearl'); row(229, 9, 2, 'shell');
  decor('banner', 216.5, 1.4, 1); decor('banner', 228.5, 1.4, 1); decor('throne', 229.8, 11, 0.9);
  row(233, 9, 3, 'pearl'); decor('lamp', 234.8, 11, 1);
  L.grid = g.map(r => r.join(''));
  return L;
}

// How each level looks and what lives there
const THEMES = {
  beach: {
    foe: 'mussel', foeName: 'Mussels', drop: 'pearl', giftItems: ['star', 'soap', 'mushroom', 'shell'], song: 'beach',
    says: ['Eww, mussels!', 'Nooo!', 'Yuck!', 'Mussels?!', 'Go away!', 'Eek!'],
    watch: 'Watch out for the mussels!',
    water: ['rgba(110,215,245,0.92)', 'rgba(40,140,205,0.97)'],
    check(c, ch, t) {
      DECOR.parasol(c, ch.x, ch.y, t, 0.9, ch.on ? Math.max(0.05, ch.open) : false);
      if (ch.on) { heartPath(c, ch.x + 18, ch.y - 70 + Math.sin(t * 3) * 3, 7); fillStroke(c, '#ff6f9f', '#c4527e', 1.4); }
    },
    goal(c, x, y, t) { DECOR.shop(c, x, y, t); },
    spring: (c, x, y, sq, t) => drawSpring(c, x, y, sq, t),
    introFoe(c, x, y, t) { drawMussel(c, x, y, 1.3, { kind: 'walk', facing: 1, open: (Math.sin(t * 8) + 1) / 2, t }); }
  },
  forest: {
    foe: 'shroom', foeName: 'Bad mushrooms', drop: 'goodshroom', giftItems: ['acorn', 'strawberry', 'clover', 'goodshroom'], song: 'forest',
    says: ['Bad mushrooms!', 'Eek!', 'So grumpy!', 'Nooo!', 'Go away!', 'Not those ones!'],
    watch: 'Watch out for the bad mushrooms!',
    water: ['rgba(125,222,212,0.92)', 'rgba(40,150,160,0.97)'],
    check: (c, ch, t) => checkLantern(c, ch, t),
    goal: (c, x, y, t) => drawTreeShop(c, x, y, t),
    spring: (c, x, y, sq, t) => drawBouncyShroom(c, x, y, sq, t),
    introFoe(c, x, y, t) { drawShroom(c, x, y, 1.3, { kind: 'walk', facing: 1, t, walking: true }); }
  },
  bath: {
    foe: 'mucus', foeName: 'Mucus', drop: 'soap', giftItems: ['soap', 'duck', 'bathbomb', 'sponge'], song: 'bath',
    says: ['Ew, mucus!', 'Yuck!', 'Bless you!', 'Gross!', 'Nooo!', 'Go away!'],
    watch: 'Watch out for the mucus!',
    water: ['rgba(190,218,255,0.92)', 'rgba(125,155,235,0.97)'], foam: true,
    check: (c, ch, t) => checkShower(c, ch, t),
    goal: (c, x, y, t) => drawPalaceShop(c, x, y, t),
    spring: (c, x, y, sq, t) => drawPuff(c, x, y, sq, t),
    introFoe(c, x, y, t) { drawMucus(c, x, y, 1.3, { kind: 'slide', facing: 1, t }); }
  },
  candy: {
    foe: 'pigeon', foeName: 'Pigeons', drop: 'candy', giftItems: ['candy', 'cupcake', 'lollipop', 'macaron'], song: 'candy',
    says: ['Pigeons!', 'Shoo!', 'Eek!', 'Not my candy!', 'Go away!', 'Coo?!'],
    watch: 'Watch out for the pigeons!',
    sea: 'clouds', splash: '#ffd6ea',
    check: (c, ch, t) => checkPinwheel(c, ch, t),
    goal: (c, x, y, t) => drawCakeShop(c, x, y, t),
    spring: (c, x, y, sq, t) => drawMarshmallow(c, x, y, sq, t),
    introFoe(c, x, y, t) { drawPigeon(c, x, y, 1.3, { kind: 'strut', facing: 1, t, walking: true }); }
  },
  castle: {
    foe: 'mussel', foeName: 'Mussels', drop: 'pearl', giftItems: ['pearl', 'shell', 'starfish', 'seaglass'], song: 'castle',
    says: ['Mussels again!', 'Eek!', 'A knight?!', 'Nooo!', 'Go away!', 'Yuck!'],
    watch: 'Knight mussels need two bounces!',
    water: ['rgba(90,120,210,0.9)', 'rgba(40,60,150,0.97)'],
    check: (c, ch, t) => checkPearlLamp(c, ch, t),
    goal: (c, x, y, t) => drawRoyalShop(c, x, y, t),
    spring: (c, x, y, sq, t) => drawJelly(c, x, y, sq, t),
    introFoe(c, x, y, t) { drawMussel(c, x, y, 1.3, { kind: 'knight', facing: 1, open: (Math.sin(t * 8) + 1) / 2, t, walking: true, helmet: true }); }
  }
};
const LEVELS = [
  { id: 'beach', n: 1, name: 'Mussel Beach', N: 25, plush: ['kitty', 'capybara', 'axolotl', 'appa'], build: buildLevel1, theme: 'beach' },
  { id: 'forest', n: 2, name: 'Mushroom Forest', N: 30, plush: ['redpanda', 'hedgehog', 'otter', 'chick'], build: buildLevel2, theme: 'forest' },
  { id: 'bath', n: 3, name: 'Bubble Bath Palace', N: 30, plush: ['penguin', 'seal', 'duckling', 'nigiri'], build: buildLevel3, theme: 'bath' },
  { id: 'candy', n: 4, name: 'Candy Clouds', N: 35, plush: ['bunny', 'sheep', 'panda', 'avocado'], build: buildLevel4, theme: 'candy' },
  { id: 'castle', n: 5, name: 'Mussel Castle', N: 40, plush: ['pineapple', 'koala', 'dino', 'porquicorn'], build: buildLevel5, theme: 'castle' }
];
const levelUnlocked = i => i === 0 || !!(save.best[LEVELS[i - 1].id]);
