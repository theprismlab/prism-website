/**
 * Label layout for point labels: places each label beside its point so that
 * labels never overlap each other or another labelled point. The approach is
 * the one ScatterGrid.vue uses (kept as a separate copy, since that component
 * is self-contained), with real text widths and per-point radii.
 *
 * Each label tries a list of candidate spots, cheapest first: right of its
 * point (the default), left of it, directly above or below, then beside it
 * nudged up or down a line at a time. Labels are placed greedily at their
 * cheapest clear spot and then refined for a few passes, in which each label
 * may move to a cheaper spot given all the others; that untangles connectors.
 * A label with no clear spot is dropped, unless it is `pinned`, which is
 * placed first and always drawn.
 */

// Gap in pixels between a point's edge and its label
const LABEL_GAP = 3;
// Lines a label may be nudged up or down from its point
const NUDGE_STEPS = [0, 1, 2, 3, 4, 5, 6];
// Cost of the spots above and below a point; just over a clear spot beside it
const VERTICAL_COST = 2;
// A point counts towards how crowded a side is when it lies within this many
// pixels of the point horizontally, and this many vertically
const SIDE_REACH = 70;
const SIDE_BAND = 30;
// Cost per point on a crowded side, and the left side's standing handicap
const SIDE_COST = 6;
const LEFT_COST = 4;
// Added to a spot's cost when its connector crosses another connector, or
// runs through a point or a label
const CROSS_CONNECTOR = 40;
const CROSS_OBSTACLE = 20;
// Refinement passes after the greedy placement
const PASSES = 4;

const overlaps = (a, b) => !(a.x1 < b.x0 || a.x0 > b.x1 || a.y1 < b.y0 || a.y0 > b.y1);
const orient = (p, q, r) => Math.sign((q.y - p.y) * (r.x - q.x) - (q.x - p.x) * (r.y - q.y));
const segmentsCross = (a, b) =>
  orient(a.p, a.q, b.p) !== orient(a.p, a.q, b.q) &&
  orient(b.p, b.q, a.p) !== orient(b.p, b.q, a.q);
const inside = (p, b) => p.x >= b.x0 && p.x <= b.x1 && p.y >= b.y0 && p.y <= b.y1;
const segmentHitsBox = (s, b) => {
  if (inside(s.p, b) || inside(s.q, b)) return true;
  const corners = [
    { x: b.x0, y: b.y0 },
    { x: b.x1, y: b.y0 },
    { x: b.x1, y: b.y1 },
    { x: b.x0, y: b.y1 },
  ];
  return corners.some((p, i) => segmentsCross(s, { p, q: corners[(i + 1) % 4] }));
};

// Candidate spots for one label, as `{ x, y, anchor, cost }` with `anchor` the
// text-anchor and (x, y) the anchor point at the label's vertical centre.
// `side` penalises the busier side so labels spread away from a cluster.
function candidates(item, side) {
  const gap = item.r + LABEL_GAP;
  const line = item.h + 1;
  const list = [];
  for (const step of NUDGE_STEPS) {
    for (const dy of step ? [-step * line, step * line] : [0]) {
      const cost = Math.abs(dy);
      list.push({ x: item.cx + gap, y: item.cy + dy, anchor: 'start', cost: cost + side.start });
      list.push({ x: item.cx - gap, y: item.cy + dy, anchor: 'end', cost: cost + side.end });
    }
    // After the two spots beside the point, before any nudged one
    if (!step) {
      const dy = gap + item.h / 2;
      list.push({ x: item.cx, y: item.cy - dy, anchor: 'middle', cost: VERTICAL_COST });
      list.push({ x: item.cx, y: item.cy + dy, anchor: 'middle', cost: VERTICAL_COST });
    }
  }
  return list;
}

// A candidate spot as the box its text covers and, when the label was nudged
// away from its point, the connector from the point's edge to the label
function placement(item, c) {
  const x0 = c.anchor === 'start' ? c.x : c.anchor === 'end' ? c.x - item.w : c.x - item.w / 2;
  const box = { x0, x1: x0 + item.w, y0: c.y - item.h / 2, y1: c.y + item.h / 2 };
  const nudged = c.anchor !== 'middle' && Math.abs(c.y - item.cy) > item.h / 2;
  let connector = null;
  if (nudged) {
    const q = { x: c.anchor === 'start' ? c.x - 2 : c.x + 2, y: c.y };
    const length = Math.hypot(q.x - item.cx, q.y - item.cy) || 1;
    const p = {
      x: item.cx + ((q.x - item.cx) / length) * item.r,
      y: item.cy + ((q.y - item.cy) / length) * item.r,
    };
    connector = { p, q };
  }
  return { key: item.key, box, connector, c };
}

/**
 * @param {Array} items  One per label: `{ key, cx, cy, r, w, h, pinned }`, with
 *   (cx, cy) the point's centre and `r` its radius, `w` and `h` the label's
 *   text size, all in pixels. A `pinned` label is placed first and never
 *   dropped. Items are otherwise placed in the order given, so earlier ones
 *   get the better spots.
 * @param {{ width: number, height: number }} bounds  The area labels must stay
 *   inside, with its origin at the coordinates' origin.
 * @returns {Map} key → `{ x, y, anchor, connector }` for every label that was
 *   placed; `connector` is `{ x1, y1, x2, y2 }` or null. Dropped labels are
 *   left out.
 */
export function placeLabels(items, bounds) {
  const obstacles = items.map((p) => ({
    key: p.key,
    x0: p.cx - p.r,
    x1: p.cx + p.r,
    y0: p.cy - p.r,
    y1: p.cy + p.r,
  }));
  // How crowded each side of a point is, to prefer the emptier side
  const sideFor = (item) => {
    const near = (o, lo, hi) => {
      const ox = (o.x0 + o.x1) / 2;
      const oy = (o.y0 + o.y1) / 2;
      return (
        o.key !== item.key &&
        ox > item.cx + lo &&
        ox <= item.cx + hi &&
        Math.abs(oy - item.cy) < SIDE_BAND
      );
    };
    const right = obstacles.filter((o) => near(o, 0, SIDE_REACH)).length;
    const left = obstacles.filter((o) => near(o, -SIDE_REACH, 0)).length;
    return { start: right * SIDE_COST, end: LEFT_COST + left * SIDE_COST };
  };
  const inBounds = (box) =>
    box.x0 >= 0 && box.x1 <= bounds.width && box.y0 >= 0 && box.y1 <= bounds.height;
  // Cost of a placement against the others, or Infinity when it collides
  const score = (item, pl, others) => {
    const { box, connector } = pl;
    if (!inBounds(box)) return Infinity;
    if (others.some((o) => overlaps(box, o.box))) return Infinity;
    if (obstacles.some((o) => o.key !== item.key && overlaps(box, o))) return Infinity;
    let cost = pl.c.cost;
    if (connector) {
      for (const o of others) {
        if (o.connector && segmentsCross(connector, o.connector)) cost += CROSS_CONNECTOR;
        if (segmentHitsBox(connector, o.box)) cost += CROSS_OBSTACLE;
      }
      for (const o of obstacles) {
        if (o.key !== item.key && segmentHitsBox(connector, o)) cost += CROSS_OBSTACLE;
      }
    }
    // A label box that another connector runs through is penalised too
    for (const o of others) {
      if (o.connector && segmentHitsBox(o.connector, box)) cost += CROSS_OBSTACLE;
    }
    return cost;
  };
  const best = (item, others) => {
    let found = null;
    for (const c of candidates(item, sideFor(item))) {
      const pl = placement(item, c);
      const cost = score(item, pl, others);
      if (cost < (found ? found.cost : Infinity)) found = { ...pl, cost };
    }
    return found;
  };
  // A pinned label with no clear spot is drawn beside its point regardless, on
  // whichever side keeps it inside the bounds
  const fallback = (item) => {
    const [right, left] = candidates(item, { start: 0, end: 0 }).map((c) => placement(item, c));
    return { ...(inBounds(right.box) || !inBounds(left.box) ? right : left), cost: Infinity };
  };

  const ordered = [...items.filter((item) => item.pinned), ...items.filter((item) => !item.pinned)];
  const chosen = new Map();
  for (const item of ordered) {
    const pl = best(item, [...chosen.values()]) ?? (item.pinned ? fallback(item) : null);
    if (pl) chosen.set(item.key, pl);
  }
  for (let pass = 0; pass < PASSES; pass++) {
    let moved = false;
    for (const item of ordered) {
      const current = chosen.get(item.key);
      const others = [...chosen.values()].filter((o) => o.key !== item.key);
      const pl = best(item, others);
      if (pl && (!current || pl.cost < current.cost - 1)) {
        chosen.set(item.key, pl);
        moved = true;
      }
    }
    if (!moved) break;
  }

  const result = new Map();
  for (const [key, { c, connector }] of chosen) {
    result.set(key, {
      x: c.x,
      y: c.y,
      anchor: c.anchor,
      connector: connector && {
        x1: connector.p.x,
        y1: connector.p.y,
        x2: connector.q.x,
        y2: connector.q.y,
      },
    });
  }
  return result;
}
