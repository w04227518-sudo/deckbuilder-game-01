// The descent map: 11 branching floors of rooms, then the Tyrant's throne.
// Node kinds: battle, elite, rest, shop, event, boss.

import { weightedPick } from './random.js';

export const MAP_FLOORS = 11; // floors 0..10, boss sits above floor 10
export const NODE_LABELS = {
  battle: 'Battle', elite: 'Elite', rest: 'Rest', shop: 'Shop', event: 'Mystery', boss: 'BOSS',
};

function kindForFloor(rng, floor, column) {
  if (floor === 0) return 'battle';
  if (floor === MAP_FLOORS - 1) return column === 1 ? 'rest' : weightedPick(rng, [['battle', 5], ['shop', 3], ['event', 2]]);
  if (floor === 5) return ['rest', 'shop', 'elite'][column % 3];
  if (floor < 3) return weightedPick(rng, [['battle', 7], ['event', 2], ['shop', 1]]);
  return weightedPick(rng, [['battle', 5], ['elite', 2], ['event', 2], ['rest', 1], ['shop', 1]]);
}

export function generateMap(rng) {
  const floors = [];
  for (let floor = 0; floor < MAP_FLOORS; floor++) {
    const width = floor === 0 ? 3 : 3;
    const nodes = [];
    for (let column = 0; column < width; column++) {
      nodes.push({
        id: `f${floor}c${column}`,
        floor, column,
        kind: kindForFloor(rng, floor, column),
        // slight horizontal jitter so routes read as a hand-drawn path, not a grid
        x: 0.22 + column * 0.28 + (rng() - 0.5) * 0.05,
        next: [],
        visited: false,
      });
    }
    floors.push(nodes);
  }
  // Connect each node to the same or neighbouring column on the floor above,
  // and make sure every node above has at least one way in.
  for (let floor = 0; floor < MAP_FLOORS - 1; floor++) {
    for (const node of floors[floor]) {
      const targets = [node.column];
      if (node.column > 0 && rng() < 0.65) targets.push(node.column - 1);
      if (node.column < 2 && rng() < 0.65) targets.push(node.column + 1);
      node.next = [...new Set(targets)].map((c) => floors[floor + 1][c].id);
    }
    for (const above of floors[floor + 1]) {
      const reachable = floors[floor].some((n) => n.next.includes(above.id));
      if (!reachable) {
        const nearest = floors[floor].reduce((best, n) =>
          Math.abs(n.column - above.column) < Math.abs(best.column - above.column) ? n : best);
        nearest.next.push(above.id);
      }
    }
  }
  const boss = { id: 'boss', floor: MAP_FLOORS, column: 1, kind: 'boss', x: 0.5, next: [], visited: false };
  for (const node of floors[MAP_FLOORS - 1]) node.next = ['boss'];
  return { floors, boss };
}

export function allNodes(map) {
  return [...map.floors.flat(), map.boss];
}

export function nodeById(map, id) {
  return allNodes(map).find((n) => n.id === id);
}

// Which nodes the player may step to right now.
export function reachableNodeIds(run) {
  if (!run.currentNodeId) return run.map.floors[0].map((n) => n.id);
  const current = nodeById(run.map, run.currentNodeId);
  return current ? current.next : [];
}
