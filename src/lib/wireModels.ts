// Wireframe models for the project shelf. Every model is compiled to the same number of line segments,
// so any model can turn into any other (or into the floor pattern) by moving its lines.
// Each model also has an act: a small performance of what its project does.

/** How far a model is into its act */
export interface Act {
  /** 0 at rest, 1 while its card has the visitor's attention */
  a: number;
  /** Seconds since the act started */
  since: number;
  /** Finished repetitions of the model's cycle; whole numbers are resting positions */
  turns: number;
}

type Vec = [number, number, number];
/** x1, y1, z1, x2, y2, z2, accent (0 or 1), part */
type Segment = [number, number, number, number, number, number, number, number];

interface ModelSource {
  segments: Segment[];
  scale: number;
  /** Gap between the model and the floor at rest */
  float: number;
  /** Seconds per repetition */
  cycle: number;
  /** Moves a point of the given part, in place */
  pose: (v: Vec, part: number, act: Act) => void;
  accent?: (part: number, act: Act) => number;
  /** Loose particles for the act, pushed as x, y, z, alpha in the model's upright space */
  sparks?: (act: Act, out: number[]) => void;
}

export interface WireModel {
  cycle: number;
  /** Writes the posed lines and their accent flags; y = 0 is the floor */
  write: (lines: Float32Array, accents: Uint8Array, act: Act) => void;
  /** Writes the act's loose particles as x, y, z, alpha and returns how many there are */
  sparks: (out: Float32Array, act: Act) => number;
}

/** Most loose particles a model can have */
export const SPARKS = 48;

const TAU = Math.PI * 2;
export const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Progress through the current repetition: moves for `share` of it, then holds */
const beat = (turns: number, share: number) => ease(clamp((turns - Math.floor(turns)) / share));

const line = (points: Vec[], accent = 0, part = 0): Segment[] =>
  points.slice(1).map((p, i) => [...points[i], ...p, accent, part] as Segment);

const arc = (r: number, from: number, to: number, steps: number, z = 0, cx = 0, cy = 0): Vec[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / steps;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a), z];
  });

/** Horizontal ring around the y axis */
const ring = (r: number, y: number, steps: number): Vec[] => arc(r, 0, TAU, steps).map(([x, z]) => [x, y, z]);

/** A flat outline given thickness: front, back and the edges between them */
const extrude = (outline: [number, number][], depth: number, accent = 0, part = 0): Segment[] => {
  const closed = [...outline, outline[0]];
  return [
    ...line(closed.map(([x, y]) => [x, y, depth]), accent, part),
    ...line(closed.map(([x, y]) => [x, y, -depth]), accent, part),
    ...outline.flatMap(([x, y]) => line([[x, y, depth], [x, y, -depth]], accent, part))
  ];
};

/** Seven-segment digits: bit n is bar n, in the order a b c d e f g */
const SEVEN = [0b0111111, 0b0000110, 0b1011011, 0b1001111, 0b1100110, 0b1101101, 0b1111101, 0b0000111, 0b1111111, 0b1101111];

/** The seven bars of a digit w wide and h tall on each side of its centre: a b c d e f g */
const sevenBars = (w: number, h: number): [number, number, number, number][] => [
  [-w, h, w, h], [w, h, w, 0], [w, 0, w, -h], [-w, -h, w, -h], [-w, 0, -w, -h], [-w, h, -w, 0], [-w, 0, w, 0]
];

/** Rotates two of a point's coordinates */
const turn = (v: Vec, i: number, j: number, angle: number) => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const [a, b] = [v[i], v[j]];
  v[i] = a * c - b * s;
  v[j] = a * s + b * c;
};

// Capsule Tahawul, a training platform: the capsule opens, and out of its middle comes something
// different each time: a graduation cap, a book, an idea, a certificate
const capsule = (): ModelSource => {
  const [TOP, BOTTOM, ITEM] = [0, 1, 2];
  const ITEMS = 4;
  const r = 0.46;
  const half = 0.52;
  const open = 0.34;
  const segments: Segment[] = [];
  for (const [part, dir] of [[TOP, 1], [BOTTOM, -1]]) {
    const dome: [number, number][] = [[r, 0.03]];
    for (let i = 6; i >= 0; i--) {
      const a = (i / 6) * (Math.PI / 2);
      dome.push([r * Math.sin(a), half + r * Math.cos(a)]);
    }
    for (let m = 0; m < 12; m++) {
      const a = (m / 12) * TAU;
      segments.push(...line(dome.map(([x, y]) => [x * Math.cos(a), y * dir, x * Math.sin(a)]), 0, part));
    }
    for (const i of [1, 3, 5]) segments.push(...line(ring(dome[i][0], dome[i][1] * dir, 24), 0, part));
    segments.push(...line(ring(r, 0.03 * dir, 30), 1, part));
  }
  // Each item is centred on the origin, about 0.36 across, so it fits the gap the open capsule leaves
  const item = (k: number, segs: Segment[]) => segments.push(...segs.map((x) => [x[0], x[1], x[2], x[3], x[4], x[5], 1, ITEM + k] as Segment));
  // Graduation cap
  const board: Vec[] = [[0, 0.05, -0.2], [0.2, 0.05, 0], [0, 0.05, 0.2], [-0.2, 0.05, 0], [0, 0.05, -0.2]];
  item(0, [...line(board), ...line(ring(0.11, 0.04, 14)), ...line(ring(0.11, -0.08, 14)),
    ...[0, 1, 2, 3].flatMap((i) => line([[0.11 * Math.cos(i * 1.57 + 0.4), 0.04, 0.11 * Math.sin(i * 1.57 + 0.4)], [0.11 * Math.cos(i * 1.57 + 0.4), -0.08, 0.11 * Math.sin(i * 1.57 + 0.4)]])),
    ...line([[0, 0.05, 0], [0.15, 0.05, 0.06], [0.17, -0.06, 0.07]])]);
  // Open book
  item(1, [...[-1, 1].flatMap((side) => [
    ...line([[0, -0.1, -0.12], [side * 0.2, -0.04, -0.12], [side * 0.2, -0.04, 0.12], [0, -0.1, 0.12], [0, -0.1, -0.12]]),
    ...[-0.05, 0.02].flatMap((z) => line([[side * 0.04, -0.085, z], [side * 0.16, -0.05, z]]))
  ])]);
  // Light bulb: an idea
  item(2, [...line(arc(0.13, -0.6, Math.PI + 0.6, 16, 0, 0, 0.04)), ...line(arc(0.13, -0.6, Math.PI + 0.6, 16).map(([x, y]) => [0, y + 0.04, x])),
    ...line([[-0.07, -0.06, 0], [-0.06, -0.12, 0], [0.06, -0.12, 0], [0.07, -0.06, 0]]), ...line([[-0.055, -0.15, 0], [0.055, -0.15, 0]]),
    ...line([[-0.03, -0.06, 0], [-0.03, 0.02, 0], [0, 0.06, 0], [0.03, 0.02, 0], [0.03, -0.06, 0]])]);
  // Certificate with a seal
  item(3, [...line([[-0.18, -0.13, 0], [0.18, -0.13, 0], [0.18, 0.13, 0], [-0.18, 0.13, 0], [-0.18, -0.13, 0]]),
    ...[0.07, 0.02, -0.03].flatMap((y, i) => line([[-0.12, y, 0], [i ? 0.06 : 0.12, y, 0]])),
    ...line(arc(0.04, 0, TAU, 10, 0, 0.1, -0.07)), ...line([[0.08, -0.1, 0], [0.07, -0.17, 0]]), ...line([[0.12, -0.1, 0], [0.13, -0.17, 0]])]);

  return {
    segments, scale: 0.94, float: 0.4, cycle: 1.9,
    pose: (v, part, { a, since, turns }) => {
      if (part >= ITEM) {
        // Only the current item shows; it grows out of the exact centre of the gap and turns slowly
        const k = Math.floor(turns + 1e-6);
        const t = beat(turns, 0.35);
        const shown = (n: number) => (n % ITEMS === part - ITEM ? 1 : 0);
        const size = mix(shown(k), shown(k + 1), t) * ease(clamp((since - 0.15) / 0.45)) * a;
        turn(v, 0, 2, since * 0.9);
        v[0] *= size * 1.5;
        v[1] *= size * 1.5;
        v[2] *= size * 1.5;
        return;
      }
      v[1] += (part === TOP ? open : -open) * a;
      turn(v, 0, 1, -0.5);
    }
  };
};

// MotriLog: ignition. The needle sweeps the dial and lights the marks it passes, and the odometer counts on
const gauge = (): ModelSource => {
  const [NEEDLE, MARKS, DIGITS] = [1, 10, 30];
  const low = Math.PI * 1.25;
  const high = -Math.PI * 0.25;
  const rest = Math.PI * 0.3;
  const START = 4817;
  const segments: Segment[] = [];
  for (const z of [-0.12, 0.12]) segments.push(...line(arc(1, high, low, 44, z)));
  segments.push(...line(arc(0.88, high, low, 40, 0.12)));
  const markAngle = (i: number) => low + ((high - low) * i) / 12;
  for (let i = 0; i <= 12; i++) {
    const [c, s] = [Math.cos(markAngle(i)), Math.sin(markAngle(i))];
    const inner = i % 3 ? 0.74 : 0.64;
    segments.push(...line([[c, s, -0.12], [c, s, 0.12]]), ...line([[c * 0.84, s * 0.84, 0.12], [c * inner, s * inner, 0.12]], 0, MARKS + i));
  }
  segments.push(...line([[0, -0.07, 0.16], [0.72, 0, 0.16], [0, 0.07, 0.16], [-0.16, 0, 0.16], [0, -0.07, 0.16]], 1, NEEDLE));
  segments.push(...line(arc(0.1, 0, TAU, 14, 0.16), 1));

  // Odometer: a flat window in the gap at the bottom of the dial, four digits wide
  const [left, right, bottom, top] = [-0.3, 0.3, -0.66, -0.48];
  const cell = (right - left) / 4;
  const middle = (bottom + top) / 2;
  segments.push(...line([[left, bottom, 0.12], [right, bottom, 0.12], [right, top, 0.12], [left, top, 0.12], [left, bottom, 0.12]]));
  for (let d = 1; d < 4; d++) segments.push(...line([[left + d * cell, bottom, 0.12], [left + d * cell, top, 0.12]]));
  const bars = sevenBars(0.042, 0.058);
  for (let d = 0; d < 4; d++) {
    bars.forEach(([x1, y1, x2, y2], b) => {
      const x = left + (d + 0.5) * cell;
      segments.push(...line([[x + x1, middle + y1, 0.13], [x + x2, middle + y2, 0.13]], 0, DIGITS + d * 7 + b));
    });
  }

  const needle = ({ a, since }: Act) => {
    const sweep = since < 0.5
      ? mix(rest, low, ease(since / 0.5))
      : since < 1.2
        ? mix(low, high, ease((since - 0.5) / 0.7))
        : since < 1.9 ? mix(high, rest, ease((since - 1.2) / 0.7)) : rest + 0.05 * Math.sin((since - 1.9) * 4);
    return mix(rest, sweep, a);
  };
  return {
    segments, scale: 1, float: 0.12, cycle: 0.22,
    pose: (v, part, act) => {
      if (part === NEEDLE) turn(v, 0, 1, needle(act));
      else if (part >= DIGITS) {
        const d = Math.floor((part - DIGITS) / 7);
        const b = (part - DIGITS) % 7;
        const k = Math.floor(act.turns + 1e-6);
        const shown = (n: number) => (SEVEN[Math.floor((START + n) / 10 ** (3 - d)) % 10] >> b) & 1;
        const size = mix(shown(k), shown(k + 1), beat(act.turns, 0.7));
        const [x1, y1, x2, y2] = bars[b];
        const x = left + (d + 0.5) * cell;
        v[0] = mix(x + (x1 + x2) / 2, v[0], size);
        v[1] = mix(middle + (y1 + y2) / 2, v[1], size);
      }
    },
    accent: (part, act) => (part === NEEDLE || (part >= MARKS && part < DIGITS && act.a > 0.4 && markAngle(part - MARKS) >= needle(act)) ? 1 : 0)
  };
};

// ghos: the key drops into the star below it and turns
const key = (): ModelSource => {
  const segments: Segment[] = [];
  for (const z of [-0.08, 0.08]) {
    segments.push(...line(arc(0.42, 0, TAU, 32, z, 0, 0.72)), ...line(arc(0.22, 0, TAU, 20, z, 0, 0.72), 1));
  }
  for (let i = 0; i < 12; i++) {
    const [c, s] = [0.42 * Math.cos((i / 12) * TAU), 0.72 + 0.42 * Math.sin((i / 12) * TAU)];
    segments.push(...line([[c, s, -0.08], [c, s, 0.08]]));
  }
  segments.push(...extrude([
    [-0.085, 0.31], [-0.085, -1.02], [0, -1.1], [0.085, -1.02], [0.085, -0.97], [0.34, -0.97], [0.34, -0.82],
    [0.21, -0.82], [0.21, -0.7], [0.4, -0.7], [0.4, -0.52], [0.085, -0.52], [0.085, 0.31]
  ], 0.07));
  segments.push(...extrude([[-0.15, 0.2], [0.15, 0.2], [0.15, 0.12], [-0.15, 0.12]], 0.11));
  return {
    segments, scale: 0.92, float: 0.3, cycle: 1,
    pose: (v, _part, { a, since }) => {
      turn(v, 0, 2, Math.PI * ease(clamp((since - 0.4) / 0.75)) * a);
      v[1] -= 0.36 * ease(clamp(since / 0.4)) * a;
    }
  };
};

// Mustahabbat Wa Sunan: an Arabic book, so its pages turn from left to right
const book = (): ModelSource => {
  const PAGE = 1;
  const width = 1.05;
  const curve = (u: number) => 0.28 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1)) * (1 - u * 0.35);
  const steps = (n: number, from = 0, to = 1) => Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);
  const segments: Segment[] = [];
  /** One sheet: its edges and its lines of text, at (u along the page, z down the page) */
  const sheet = (put: (u: number, z: number) => Vec, part = 0, accent = 0) => {
    for (const z of [-0.72, 0.72]) segments.push(...line(steps(12).map((u) => put(u, z)), accent, part));
    segments.push(...line([put(1, -0.72), put(1, 0.72)], accent, part));
    for (let row = 0; row < 7; row++) {
      segments.push(...line(steps(5, row === 6 ? 0.42 : 0.16, 0.88).map((u) => put(u, -0.5 + row * 0.165)), accent, part));
    }
  };
  for (const side of [-1, 1]) {
    sheet((u, z) => [side * u * width, curve(u) + 0.1, z]);
    for (const lift of [0, 0.05]) {
      segments.push(...line(steps(8).map((u) => [side * u * width, curve(u) + lift, 0.72])), ...line([[side * width, curve(1) + lift, -0.72], [side * width, curve(1) + lift, 0.72]]));
    }
    segments.push(...line([[0, -0.02, -0.78], [side * 1.12, 0.03, -0.78], [side * 1.12, 0.03, 0.78], [0, -0.02, 0.78]]));
  }
  sheet((u, z) => [u * width, 0, z], PAGE);
  segments.push(...line([[0, curve(0) + 0.11, -0.72], [0, curve(0) + 0.11, 0.72], [0.02, -0.04, 0.96], [0.07, -0.1, 1.12]], 1));
  return {
    segments, scale: 1.02, float: 0.24, cycle: 1.5,
    pose: (v, part, { turns }) => {
      if (part === PAGE) {
        const u = v[0] / width;
        const progress = beat(turns, 0.82);
        const angle = Math.PI * (1 - progress);
        const raised = Math.sin(angle);
        v[0] = v[0] * Math.cos(angle) + Math.sin(Math.PI * u) * 0.26 * raised;
        v[1] = curve(u) * Math.abs(Math.cos(angle)) + u * width * raised * 0.92 + 0.11;
      }
      turn(v, 2, 1, -0.72);
    }
  };
};

// Musbihati: 33 beads that pass through the lead bead one at a time
const beads = (): ModelSource => {
  const BEADS = 33;
  const segments: Segment[] = [];
  for (let i = 0; i < BEADS; i++) {
    const circle = arc(0.074, 0, TAU, 7);
    segments.push(...line(circle, 0, i + 1), ...line(circle.map(([x, y]) => [x, 0, y]), 0, i + 1));
  }
  segments.push(...line(arc(0.13, 0, TAU, 14, 0, 0, -0.76), 1), ...line(arc(0.13, 0, TAU, 14).map(([x, z]) => [x, -0.76, z]), 1));
  for (let i = 0; i < 9; i++) {
    const [c, s] = [Math.cos((i / 9) * TAU), Math.sin((i / 9) * TAU)];
    segments.push(...line([[0, -0.89, 0], [0.04 * c, -0.95, 0.04 * s], [0.1 * c, -1.14, 0.1 * s]], 1));
  }
  const place = (part: number, turns: number) => (part - 1 + Math.floor(turns) + beat(turns, 0.6)) % BEADS;
  return {
    segments, scale: 0.96, float: 0.12, cycle: 0.55,
    pose: (v, part, { turns }) => {
      if (!part) return;
      const at = place(part, turns);
      // The bead being counted crosses two places: behind the lead bead and out the other side
      const slot = at > BEADS - 1 ? BEADS + 2 * (at - BEADS + 1) : at + 1;
      const angle = -Math.PI / 2 + (slot / (BEADS + 1)) * TAU;
      v[0] += 0.86 * Math.cos(angle);
      v[1] += 0.86 * Math.sin(angle) + 0.1;
    },
    accent: (part, { turns }) => {
      const at = place(part, turns);
      return !part || at > BEADS - 1 || at < 0.5 ? 1 : 0;
    }
  };
};

// Numbers Game: plays itself. New numbers each round, and the higher card wins and rises
const cards = (): ModelSource => {
  const ROUNDS = [[3, 9], [8, 2], [5, 7], [6, 1]];
  const bars = sevenBars(0.17, 0.3);
  const centre = (side: number) => (side ? 0.5 : -0.5);
  const segments: Segment[] = [];
  for (const side of [0, 1]) {
    const [cw, ch, c] = [0.4, 0.62, 0.1];
    segments.push(...extrude([
      [-cw + c, -ch], [cw - c, -ch], [cw, -ch + c], [cw, ch - c], [cw - c, ch], [-cw + c, ch], [-cw, ch - c], [-cw, -ch + c]
    ], 0.07, 0, side * 10));
    bars.forEach(([x1, y1, x2, y2], i) => {
      for (const z of [0.07, 0.1]) segments.push(...line([[x1, y1, z], [x2, y2, z]], 0, side * 10 + 1 + i));
    });
  }
  const round = (turns: number) => Math.floor(turns + 1e-6);
  const wins = (r: number, side: number) => (ROUNDS[r % 4][side] > ROUNDS[r % 4][1 - side] ? 1 : 0);
  return {
    segments, scale: 1.12, float: 0.26, cycle: 1.4,
    pose: (v, part, { turns }) => {
      const side = part >= 10 ? 1 : 0;
      const bar = (part % 10) - 1;
      const r = round(turns);
      const t = beat(turns, 0.42);
      if (bar >= 0) {
        const shown = (n: number) => (SEVEN[ROUNDS[n % 4][side]] >> bar) & 1;
        const size = mix(shown(r), shown(r + 1), t);
        const [x1, y1, x2, y2] = bars[bar];
        v[0] = mix((x1 + x2) / 2, v[0], size);
        v[1] = mix((y1 + y2) / 2, v[1], size);
      }
      v[0] += centre(side);
      v[1] += 0.2 * mix(wins(r, side), wins(r + 1, side), t) + 0.06 * Math.sin(Math.PI * t);
      v[2] += side ? 0.1 : -0.1;
    },
    accent: (part, { turns }) => wins(round(turns) + (beat(turns, 0.42) > 0.5 ? 1 : 0), part >= 10 ? 1 : 0)
  };
};

const sources: Record<string, ModelSource> = {
  'capsule-tahawul': capsule(),
  motrilog: gauge(),
  ghos: key(),
  sunan: book(),
  musbihati: beads(),
  'numbers-game': cards()
};

/** Lines per model */
export const LINES = Math.max(...Object.values(sources).map((s) => s.segments.length));

/** Splits the longest segments in half until there are LINES of them; the shape does not change */
const pad = (segments: Segment[]): Segment[] => {
  const length = (s: Segment) => Math.hypot(s[3] - s[0], s[4] - s[1], s[5] - s[2]);
  const out = segments.map((s) => ({ s, l: length(s) }));
  while (out.length < LINES) {
    let longest = 0;
    for (let i = 1; i < out.length; i++) if (out[i].l > out[longest].l) longest = i;
    const { s, l } = out[longest];
    const mid = [(s[0] + s[3]) / 2, (s[1] + s[4]) / 2, (s[2] + s[5]) / 2];
    out[longest] = { s: [s[0], s[1], s[2], mid[0], mid[1], mid[2], s[6], s[7]], l: l / 2 };
    out.push({ s: [mid[0], mid[1], mid[2], s[3], s[4], s[5], s[6], s[7]], l: l / 2 });
  }
  return out.map(({ s }) => s);
};

const compile = ({ segments, scale, float, cycle, pose, accent, sparks }: ModelSource): WireModel => {
  const v: Vec = [0, 0, 0];
  const still: Act = { a: 0, since: 0, turns: 0 };
  const posed = pad(segments).map((s) => {
    const ends = [0, 3].map((k) => {
      v[0] = s[k];
      v[1] = s[k + 1];
      v[2] = s[k + 2];
      pose(v, s[7], still);
      return [...v] as Vec;
    });
    return { s, ends, angle: Math.atan2(ends[0][1] + ends[1][1], ends[0][0] + ends[1][0]) };
  });
  // Lines are ordered around the model, so they keep their side when one model becomes another
  posed.sort((a, b) => a.angle - b.angle);
  const lift = float - scale * Math.min(...posed.flatMap(({ ends }) => ends.map((p) => p[1])));

  const loose: number[] = [];

  return {
    cycle,
    sparks: (out, act) => {
      if (!sparks) return 0;
      loose.length = 0;
      sparks(act, loose);
      const count = Math.min(SPARKS, loose.length / 4);
      for (let i = 0; i < count; i++) {
        out[i * 4] = loose[i * 4] * scale;
        out[i * 4 + 1] = loose[i * 4 + 1] * scale + lift;
        out[i * 4 + 2] = loose[i * 4 + 2] * scale;
        out[i * 4 + 3] = loose[i * 4 + 3];
      }
      return count;
    },
    write: (lines, accents, act) => {
      for (let i = 0; i < LINES; i++) {
        const { s } = posed[i];
        for (const k of [0, 3]) {
          v[0] = s[k];
          v[1] = s[k + 1];
          v[2] = s[k + 2];
          pose(v, s[7], act);
          lines[i * 6 + k] = v[0] * scale;
          lines[i * 6 + k + 1] = Math.max(0, v[1] * scale + lift);
          lines[i * 6 + k + 2] = v[2] * scale;
        }
        accents[i] = accent ? Math.max(accent(s[7], act), s[6]) : s[6];
      }
    }
  };
};

export const wireModels: Record<string, WireModel> = Object.fromEntries(
  Object.entries(sources).map(([id, source]) => [id, compile(source)])
);
