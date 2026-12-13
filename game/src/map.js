// The descent map: 12 floors of branching rooms, then the Tyrant's throne.
// Columns are floors; each node links to 1-2 nodes on the next floor.

export const FLOORS = 12;
const LANES = 3;

function kindFor(rng, floor) {
  if (floor === 1) return 'battle';
  if (floor === FLOORS) return rng.chance(0.5) ? 'rest' : 'shop';
  return rng.weighted([
    ['battle', 46], ['elite', 13], ['rest', 12], ['shop', 10], ['event', 19],
  ]);
}

export function generateMap(rng) {
  const columns = [];
  for (let floor = 1; floor <= FLOORS; floor++) {
    const lanes = floor === 1 ? [1] : [0, 1, 2].filter(() => rng.chance(0.88));
    if (!lanes.length) lanes.push(1);
    columns.push(lanes.map((lane) => ({
      id: `f${floor}l${lane}`, floor, lane,
      kind: kindFor(rng, floor), next: [], done: false,
    })));
  }
  // Guarantee at least two elites and two rests somewhere in the middle.
  const mid = columns.slice(3, 10).flat();
  const ensure = (kind, count) => {
    let have = mid.filter((n) => n.kind === kind).length;
    let guard = 0;
    while (have < count && guard++ < 60) {
      const node = rng.pick(mid);
      if (node.kind === 'battle' || node.kind === 'event') {
        node.kind = kind;
        have++;
      }
    }
  };
  ensure('elite', 2);
  ensure('rest', 2);

  for (let f = 0; f < columns.length - 1; f++) {
    for (const node of columns[f]) {
      const targets = columns[f + 1]
        .filter((n) => Math.abs(n.lane - node.lane) <= 1);
      const pool = targets.length ? targets : columns[f + 1];
      node.next = [rng.pick(pool).id];
      if (pool.length > 1 && rng.chance(0.45)) {
        const extra = rng.pick(pool).id;
        if (!node.next.includes(extra)) node.next.push(extra);
      }
    }
    // Every node on the next floor must be reachable from somewhere.
    for (const node of columns[f + 1]) {
      if (!columns[f].some((n) => n.next.includes(node.id))) {
        const from = columns[f].reduce((best, n) =>
          Math.abs(n.lane - node.lane) < Math.abs(best.lane - node.lane) ? n : best);
        from.next.push(node.id);
      }
    }
  }
  const boss = { id: 'boss', floor: FLOORS + 1, lane: 1, kind: 'boss', next: [], done: false };
  for (const node of columns[FLOORS - 1]) node.next = ['boss'];
  return { columns, boss };
}

export function nodeById(map, id) {
  if (id === 'boss') return map.boss;
  for (const col of map.columns) {
    const found = col.find((n) => n.id === id);
    if (found) return found;
  }
  return null;
}

export function reachableFrom(map, currentId) {
  if (!currentId) return map.columns[0].map((n) => n.id);
  const node = nodeById(map, currentId);
  return node ? node.next.slice() : [];
}
