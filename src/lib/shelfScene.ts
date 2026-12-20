import { clamp, ease, KHATAM_TILE, LINES, SPARKS, wireModels, type Act, type WireModel } from './wireModels';

// Draws the project shelf: above every row of cards runs one khatam floor, and each project's
// wireframe stands on it right above its own card. A model forms from particles that rise out of the floor.
// Plain 2D canvas, no 3D library.

type Theme = 'dark' | 'light';

const PALETTE = {
  dark: { line: '231, 229, 228', accent: '124, 159, 217', ground: '18, 17, 16', floor: 0.17, shadow: 0.35 },
  light: { line: '41, 37, 36', accent: '47, 95, 196', ground: '250, 249, 247', floor: 0.2, shadow: 0.08 }
};

/** Distance of the camera, in model units: long enough to keep the outer models straight */
const CAMERA = 22;
const PITCH = 0.3;
const COS = Math.cos(PITCH);
const SIN = Math.sin(PITCH);
/** Extra canvas above the cards' shelf space, for the far end of the floor */
const HEADROOM = 26;
const DEPTHS = 5;
const RING = 0.34;
const RINGS = 10;
const RISE_MS = 2200;
const MORPH_MS = 1600;
/** Particles each line breaks into while it travels */
const BITS = 3;

const pose = new Float32Array(LINES * 6);
const poseAccents = new Uint8Array(LINES);
const screen = new Float32Array(LINES * 4);
const bucket = new Uint8Array(LINES);
const loose = new Float32Array(SPARKS * 4);
/** Fixed random offsets, so each particle keeps its own path */
const scatter = Float32Array.from({ length: LINES * BITS * 3 }, (_, i) => (((Math.sin(i * 12.9898) * 43758.5453) % 1) + 1) % 1 - 0.5);
const point: [number, number] = [0, 0];

class Slot {
  id: string | null = null;
  model: WireModel | null = null;
  /** Place in the grid, in px */
  x = 0;
  top = 0;
  width = 0;
  height = 0;
  row = -1;
  column = 0;

  lines = new Float32Array(LINES * 6);
  /** How far each line is on its way: lines travel as particles in between */
  progress = new Float32Array(LINES).fill(1);
  accents = new Uint8Array(LINES);
  from = new Float32Array(LINES * 6);
  fromAccents = new Uint8Array(LINES);
  moveStart = 0;
  moveMs = 0;
  moving = false;
  /** True once its lines have left the floor */
  risen = false;

  active = false;
  act: Act = { a: 0, since: 0, turns: 0 };
  yaw = 0;
  aim = 0;
  spin = 0;
  held = false;
  looseUntil = 0;
  light = 0.8;
  ripple = 9;
  shift = 0;
  /** How much of the yaw applies: none while the lines still lie in the floor pattern */
  turned = 0;

  rings: Path2D[] = [];
}

interface Row {
  top: number;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  floor: HTMLCanvasElement;
  width: number;
  height: number;
  visible: boolean;
  seen: boolean;
}

export class ShelfScene {
  /** Set when a press turned a model, so the click that follows does not open the project */
  dragged = false;

  private host: HTMLElement;
  private grid: HTMLElement;
  private still: boolean;
  private theme: Theme = 'dark';
  private ids: string[] = [];
  private slots: Slot[] = [];
  private rows: Row[] = [];
  private patch = new Float32Array(LINES * 6);
  private scale = 76;
  private tile = 0.87;
  private bleed = 0;
  private shelf = 236;
  private clock = 0;
  private last = 0;
  private frame = 0;
  private touch = window.matchMedia('(hover: none)');
  private press: { slot: Slot; x: number; moved: number } | null = null;
  private resize: ResizeObserver;
  private watch: IntersectionObserver;
  private flip: MutationObserver;

  constructor(host: HTMLElement, grid: HTMLElement, still: boolean) {
    this.host = host;
    this.grid = grid;
    this.still = still;
    this.resize = new ResizeObserver(() => this.layout());
    this.resize.observe(grid);
    this.watch = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const row = this.rows.find((r) => r.canvas === entry.target);
        if (!row) continue;
        row.visible = entry.isIntersecting;
        if (entry.intersectionRatio > 0.55 && !row.seen) {
          row.seen = true;
          for (const slot of this.inRow(row)) this.send(slot, RISE_MS, 120 + slot.column * 170);
        }
      }
      this.run();
    }, { threshold: [0, 0.6] });

    // Switching between Arabic and English mirrors the cards without changing the grid's size
    this.flip = new MutationObserver(() => requestAnimationFrame(() => this.layout()));
    this.flip.observe(document.documentElement, { attributeFilter: ['dir'] });

    grid.addEventListener('pointermove', this.onMove);
    grid.addEventListener('pointerleave', this.onLeave);
    grid.addEventListener('pointerdown', this.onDown);
    window.addEventListener('pointerup', this.onUp);
    window.addEventListener('pointercancel', this.onUp);
    grid.addEventListener('focusin', this.onFocus);
    grid.addEventListener('focusout', this.onLeave);
    document.addEventListener('visibilitychange', this.run);
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.resize.disconnect();
    this.watch.disconnect();
    this.flip.disconnect();
    this.grid.removeEventListener('pointermove', this.onMove);
    this.grid.removeEventListener('pointerleave', this.onLeave);
    this.grid.removeEventListener('pointerdown', this.onDown);
    window.removeEventListener('pointerup', this.onUp);
    window.removeEventListener('pointercancel', this.onUp);
    this.grid.removeEventListener('focusin', this.onFocus);
    this.grid.removeEventListener('focusout', this.onLeave);
    document.removeEventListener('visibilitychange', this.run);
    this.host.replaceChildren();
  }

  setTheme(theme: Theme) {
    this.theme = theme;
    for (const row of this.rows) this.drawFloor(row);
    this.paint();
  }

  /** The projects now on the page, in order. Lines of the old ones become the new ones, place by place */
  show(ids: string[]) {
    this.ids = ids;
    this.layout();
    // Cards that are leaving are taken out of the flow during this frame; measure again after it
    requestAnimationFrame(() => this.layout());
  }

  // ---- Layout -------------------------------------------------------------------------------

  private layout() {
    const cells = this.ids.map((id) => this.grid.querySelector<HTMLElement>(`[data-project="${id}"]`));
    const first = cells[0];
    if (!first || cells.some((c) => !c) || !first.offsetWidth) return;

    const gap = parseFloat(getComputedStyle(this.grid).columnGap) || 36;
    const step = (first.offsetWidth + gap) / 2;
    this.shelf = parseFloat(getComputedStyle(first).paddingTop);
    this.scale = this.shelf * 0.325;
    // A whole number of tiles fits between cards, so every model stands on the centre of a star
    this.tile = step / Math.max(1, Math.round(step / 66)) / this.scale;
    this.bleed = clamp((document.documentElement.clientWidth - this.grid.offsetWidth) / 2, 0, 150);

    const tops = [...new Set(cells.map((c) => c!.offsetTop))].sort((a, b) => a - b);
    while (this.rows.length > tops.length) {
      const row = this.rows.pop()!;
      this.watch.unobserve(row.canvas);
      row.canvas.remove();
    }
    tops.forEach((top, i) => this.placeRow(i, top));
    this.makePatch();

    cells.forEach((cell, i) => {
      const top = cell!.offsetTop;
      const x = cell!.offsetLeft + cell!.offsetWidth / 2;
      const slot = this.slots[i] ?? (this.slots[i] = this.newSlot());
      const index = tops.indexOf(top);
      const row = this.rows[index];
      // A model that changes place in its row slides there instead of jumping
      if (slot.row !== index) slot.risen = false;
      else if (slot.risen) slot.shift += (slot.x - x) / this.scale;
      Object.assign(slot, { x, top, row: index, width: cell!.offsetWidth, height: cell!.offsetHeight, column: cells.slice(0, i).filter((c) => c!.offsetTop === top).length });

      if (slot.id !== this.ids[i]) {
        slot.id = this.ids[i];
        slot.model = wireModels[this.ids[i]] ?? null;
        slot.act = { a: 0, since: 0, turns: 0 };
        if (row.seen) this.send(slot, slot.risen ? MORPH_MS : RISE_MS, slot.column * 90);
      } else if (!slot.risen && row.seen && !slot.moving) this.send(slot, RISE_MS, slot.column * 120);
      if (!slot.risen && !slot.moving) slot.lines.set(this.patch);
    });

    // Places without a project: their lines go back into the floor
    for (let i = this.ids.length; i < this.slots.length; i++) {
      const slot = this.slots[i];
      if (slot.id === null) continue;
      slot.id = null;
      slot.model = null;
      slot.active = false;
      if (slot.risen && slot.row < this.rows.length && !this.still) this.send(slot, MORPH_MS, 0);
      else slot.risen = slot.moving = false;
    }
    while (this.slots.length > this.ids.length && !this.slots[this.slots.length - 1].moving) this.slots.pop();

    for (const row of this.rows) {
      this.drawFloor(row);
      for (const slot of this.inRow(row)) this.drawRings(row, slot);
    }
    this.run();
    this.paint();
  }

  private newSlot() {
    const slot = new Slot();
    slot.lines.set(this.patch);
    return slot;
  }

  private inRow(row: Row) {
    return this.slots.filter((s) => this.rows[s.row] === row);
  }

  private placeRow(index: number, top: number) {
    let row = this.rows[index];
    if (!row) {
      const canvas = document.createElement('canvas');
      row = { top, canvas, ctx: canvas.getContext('2d')!, floor: document.createElement('canvas'), width: 0, height: 0, visible: false, seen: this.still };
      this.rows.push(row);
      this.host.append(canvas);
      this.watch.observe(canvas);
    }
    row.top = top;
    row.width = this.grid.offsetWidth + this.bleed * 2;
    row.height = this.shelf + HEADROOM;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    Object.assign(row.canvas.style, { top: `${top - HEADROOM}px`, left: `${-this.bleed}px`, width: `${row.width}px`, height: `${row.height}px` });
    for (const c of [row.canvas, row.floor]) {
      const [w, h] = [Math.round(row.width * ratio), Math.round(row.height * ratio)];
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
      }
      c.getContext('2d')!.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
  }

  // ---- Camera -------------------------------------------------------------------------------

  private project(row: Row, x: number, y: number, z: number): [number, number] {
    const k = (CAMERA / (CAMERA - (y * SIN + z * COS))) * this.scale;
    return [row.width / 2 + x * k, row.height - this.scale * 0.5 - (y * COS - z * SIN) * k];
  }

  private worldX(row: Row, slot: Slot) {
    return (slot.x + this.bleed - row.width / 2) / this.scale;
  }

  // ---- Floor --------------------------------------------------------------------------------

  private drawFloor(row: Row) {
    const ctx = row.floor.getContext('2d')!;
    const { line, floor } = PALETTE[this.theme];
    const t = this.tile;
    const edge = row.width / 2 / this.scale;
    const columns = Math.ceil((edge * 1.35) / t);
    const levels = 8;
    const paths = Array.from({ length: levels }, () => new Path2D());
    for (let i = -columns; i <= columns; i++) {
      for (let j = -Math.ceil(6.2 / t); j <= Math.ceil(1.4 / t); j++) {
        for (const [x1, z1, x2, z2] of KHATAM_TILE) {
          const [ax, az, bx, bz] = [(i + x1) * t, (j + z1) * t, (i + x2) * t, (j + z2) * t];
          const z = (az + bz) / 2;
          // Fades into the distance, towards the sides, and just before it reaches the cards
          const alpha = clamp((z + 6.2) / 5) * clamp((1.45 - z) / 0.9) * clamp((edge * 1.02 - Math.abs(ax + bx) / 2) / (edge * 0.34));
          if (alpha < 0.06) continue;
          const path = paths[Math.min(levels - 1, Math.floor(alpha * levels))];
          path.moveTo(...this.project(row, ax, 0, az));
          path.lineTo(...this.project(row, bx, 0, bz));
        }
      }
    }
    ctx.clearRect(0, 0, row.width, row.height);
    ctx.lineWidth = 1;
    paths.forEach((path, i) => {
      ctx.strokeStyle = `rgba(${line}, ${(floor * ((i + 1) / levels)).toFixed(3)})`;
      ctx.stroke(path);
    });
  }

  /** The rings of floor around a model that light up */
  private drawRings(row: Row, slot: Slot) {
    const wx = this.worldX(row, slot);
    const t = this.tile;
    slot.rings = Array.from({ length: RINGS }, () => new Path2D());
    const reach = Math.ceil((RING * RINGS) / t);
    for (let i = -reach; i <= reach; i++) {
      for (let j = -reach; j <= Math.ceil(1.4 / t); j++) {
        for (const [x1, z1, x2, z2] of KHATAM_TILE) {
          const [ax, az, bx, bz] = [(i + x1) * t, (j + z1) * t, (i + x2) * t, (j + z2) * t];
          const ring = Math.floor(Math.hypot((ax + bx) / 2, (az + bz) / 2) / RING);
          if (ring >= RINGS || (az + bz) / 2 > 1.25) continue;
          slot.rings[ring].moveTo(...this.project(row, wx + ax, 0, az));
          slot.rings[ring].lineTo(...this.project(row, wx + bx, 0, bz));
        }
      }
    }
  }

  /** The floor lines nearest a star's centre: what a model is made of before it rises */
  private makePatch() {
    const t = this.tile;
    const near: { p: number[]; d: number }[] = [];
    for (let i = -5; i <= 5; i++) {
      for (let j = -5; j <= 1; j++) {
        for (const [x1, z1, x2, z2] of KHATAM_TILE) {
          const p = [(i + x1) * t, 0, (j + z1) * t, (i + x2) * t, 0, (j + z2) * t];
          near.push({ p, d: Math.hypot(p[0] + p[3], p[2] + p[5]) });
        }
      }
    }
    near.sort((a, b) => a.d - b.d).splice(LINES);
    near.sort((a, b) => Math.atan2(-a.p[2] - a.p[5], a.p[0] + a.p[3]) - Math.atan2(-b.p[2] - b.p[5], b.p[0] + b.p[3]));
    near.forEach(({ p }, i) => this.patch.set(p, i * 6));
  }

  // ---- Motion -------------------------------------------------------------------------------

  /** Starts moving a slot's lines from where they are to its model (or to the floor, if it has none) */
  private send(slot: Slot, ms: number, delay: number) {
    if (this.still) return;
    slot.from.set(slot.lines);
    slot.fromAccents.set(slot.accents);
    slot.moveStart = performance.now() + delay;
    slot.moveMs = ms;
    slot.moving = true;
  }

  private update(slot: Slot, now: number, dt: number) {
    const { act, model } = slot;
    if (slot.active && act.a < 0.04) act.since = 0;
    act.a += ((slot.active ? 1 : 0) - act.a) * (1 - Math.exp(-dt / (slot.active ? 130 : 200)));
    if (act.a < 0.002) act.a = 0;
    act.since += dt / 1000;
    if (model) {
      const turns = dt / 1000 / model.cycle;
      if (slot.active) act.turns += turns;
      // A repetition that has begun always finishes
      else if (act.turns % 1 > 1e-4) act.turns = Math.min(Math.ceil(act.turns), act.turns + turns);
      model.write(pose, poseAccents, act);
    } else {
      pose.set(this.patch);
      poseAccents.fill(0);
    }

    const busy = this.slots.some((s) => s.active);
    slot.light += ((slot.active ? 1 : busy ? 0.5 : 0.8) - slot.light) * (1 - Math.exp(-dt / 160));
    slot.ripple += dt / 1000;
    slot.shift *= Math.exp(-dt / 190);

    if (!slot.held) {
      if (now < slot.looseUntil) {
        slot.yaw += slot.spin * (dt / 16);
        slot.spin *= 0.95 ** (dt / 16);
      } else {
        slot.yaw = Math.atan2(Math.sin(slot.yaw), Math.cos(slot.yaw));
        const goal = slot.active ? slot.aim * 0.85 : 0.3 * Math.sin(this.clock * 0.0007 + slot.x * 0.006);
        slot.yaw += (goal - slot.yaw) * (1 - Math.exp(-dt / 180));
      }
    }

    if (!slot.moving) {
      if (slot.risen) {
        slot.lines.set(pose);
        slot.accents.set(poseAccents);
      }
      return;
    }

    const t = clamp((now - slot.moveStart) / slot.moveMs);
    if (t > 0 && !slot.risen && model) {
      slot.risen = true;
      slot.ripple = 0;
    }
    slot.turned = model ? Math.max(slot.turned, ease(t)) : 1 - ease(t);
    const { lines, from } = slot;
    for (let i = 0; i < LINES; i++) {
      const own = ease(clamp((t - (((i * 37) % LINES) / LINES) * 0.5) / 0.5));
      slot.progress[i] = own;
      const o = i * 6;
      // On the way, particles swirl around the model, spread out and rise
      const push = Math.sin(Math.PI * own);
      const swing = push * 1.4;
      const c = Math.cos(swing) * (1 + push * 0.55);
      const s = Math.sin(swing) * (1 + push * 0.55);
      for (const k of [0, 3]) {
        const x = from[o + k] + (pose[o + k] - from[o + k]) * own;
        const z = from[o + k + 2] + (pose[o + k + 2] - from[o + k + 2]) * own;
        lines[o + k] = x * c - z * s;
        lines[o + k + 1] = from[o + k + 1] + (pose[o + k + 1] - from[o + k + 1]) * own + push * 0.6;
        lines[o + k + 2] = x * s + z * c;
      }
      slot.accents[i] = own > 0.5 ? poseAccents[i] : slot.fromAccents[i];
    }
    if (t === 1) {
      slot.progress.fill(1);
      slot.moving = false;
      if (!model) slot.risen = false;
    }
  }

  private run = () => {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.last = 0;
    if (!this.still && !document.hidden && this.rows.some((r) => r.visible)) this.frame = requestAnimationFrame(this.tick);
  };

  private tick = (now: number) => {
    const dt = Math.min(50, now - (this.last || now - 16));
    this.last = now;
    this.clock += dt;
    if (this.touch.matches) this.wakeNearest();
    for (const slot of this.slots) this.update(slot, now, dt);
    while (this.slots.length > this.ids.length && !this.slots[this.slots.length - 1].moving) this.slots.pop();
    this.paint();
    this.frame = requestAnimationFrame(this.tick);
  };

  // ---- Painting -----------------------------------------------------------------------------

  private paint() {
    for (const row of this.rows) {
      if (!row.visible && !this.still) continue;
      row.ctx.clearRect(0, 0, row.width, row.height);
      row.ctx.drawImage(row.floor, 0, 0, row.width, row.height);
      for (const slot of this.inRow(row)) this.paintSlot(row, slot);
    }
  }

  /** Screen position of a point in a slot's space, written to `point` */
  private toScreen(row: Row, wx: number, cy: number, sy: number, x: number, y: number, z: number) {
    const rx = x * cy + z * sy;
    const rz = z * cy - x * sy;
    const k = (CAMERA / (CAMERA - (y * SIN + rz * COS))) * this.scale;
    point[0] = row.width / 2 + (wx + rx) * k;
    point[1] = row.height - this.scale * 0.5 - (y * COS - rz * SIN) * k;
    return rz;
  }

  private paintSlot(row: Row, slot: Slot) {
    const { ctx } = row;
    const { line, accent, ground, shadow } = PALETTE[this.theme];
    if (this.still) {
      if (!slot.model) return;
      slot.act = { a: 0, since: 0, turns: 0 };
      slot.model.write(slot.lines, slot.accents, slot.act);
      slot.yaw = 0.28;
      slot.turned = 1;
      slot.risen = true;
      slot.light = slot.active ? 1 : 0.8;
    }
    const glow = this.still ? (slot.active ? 1 : 0) : slot.act.a;
    const wx = this.worldX(row, slot) + slot.shift;
    const yaw = slot.yaw * slot.turned;
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const [baseX, baseY] = this.project(row, wx, 0, 0);

    // The floor clears under a model, so its lines never cross the pattern; then a soft shadow grounds it
    if (slot.model && slot.risen) {
      const presence = slot.moving ? slot.turned : 1;
      ctx.save();
      const plain = ctx.getTransform();
      for (const [radius, lift, squash, colour, alpha] of [[1.5, 0.3, 0.5, ground, 1], [0.62, 0, 0.32, '0, 0, 0', shadow]] as [number, number, number, string, number][]) {
        const r = radius * this.scale;
        ctx.setTransform(plain);
        ctx.translate(baseX, baseY - lift * this.scale);
        ctx.scale(1, squash);
        const fade = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
        fade.addColorStop(0, `rgba(${colour}, ${(alpha * presence).toFixed(3)})`);
        fade.addColorStop(1, `rgba(${colour}, 0)`);
        ctx.fillStyle = fade;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // The floor lights up around the model, and once in a wave when it forms
    ctx.lineWidth = 1;
    const wave = slot.ripple * 3.4;
    slot.rings.forEach((path, i) => {
      if (i < 3) return;
      const d = i * RING;
      const alpha = glow * 0.75 * (1 - i / RINGS) ** 1.5 + (slot.ripple < 1.4 ? 0.5 * Math.exp(-(((d - wave) / 0.4) ** 2)) * (1 - slot.ripple / 1.4) : 0);
      if (alpha < 0.02) return;
      ctx.strokeStyle = `rgba(${accent}, ${alpha.toFixed(3)})`;
      ctx.stroke(path);
    });
    if (!slot.risen) return;

    const { lines, accents, progress } = slot;
    const flying = slot.moving;
    for (let i = 0; i < LINES; i++) {
      const o = i * 6;
      // A line in flight is drawn as particles, not as a line
      if (flying && progress[i] > 0.08 && progress[i] < 0.9) {
        bucket[i] = 255;
        continue;
      }
      const z1 = this.toScreen(row, wx, cy, sy, lines[o], lines[o + 1], lines[o + 2]);
      screen[i * 4] = point[0];
      screen[i * 4 + 1] = point[1];
      const z2 = this.toScreen(row, wx, cy, sy, lines[o + 3], lines[o + 4], lines[o + 5]);
      screen[i * 4 + 2] = point[0];
      screen[i * 4 + 3] = point[1];
      const seen = Math.abs(screen[i * 4] - screen[i * 4 + 2]) + Math.abs(screen[i * 4 + 1] - screen[i * 4 + 3]) > 0.3 && (lines[o + 1] + lines[o + 4] > 0.01 || flying);
      bucket[i] = seen ? Math.floor(clamp(((z1 + z2) / 2 + 1) / 2, 0, 0.999) * DEPTHS) + (accents[i] ? DEPTHS : 0) : 255;
    }

    ctx.lineCap = 'round';
    for (let b = 0; b < DEPTHS * 2; b++) {
      const blue = b >= DEPTHS;
      const depth = (b % DEPTHS) / (DEPTHS - 1);
      const alpha = (blue ? 0.55 + 0.45 * depth : 0.28 + 0.66 * depth) * slot.light;
      ctx.beginPath();
      for (let i = 0; i < LINES; i++) {
        if (bucket[i] !== b) continue;
        ctx.moveTo(screen[i * 4], screen[i * 4 + 1]);
        ctx.lineTo(screen[i * 4 + 2], screen[i * 4 + 3]);
      }
      ctx.lineWidth = blue ? 1.5 : 1.15;
      ctx.strokeStyle = `rgba(${blue ? accent : line}, ${alpha.toFixed(3)})`;
      ctx.stroke();
    }

    // Particles: lines on their way, and the act's own loose light
    const levels = [new Path2D(), new Path2D(), new Path2D()];
    if (flying) {
      for (let i = 0; i < LINES; i++) {
        const own = progress[i];
        if (own <= 0.03 || own >= 0.97) continue;
        const push = Math.sin(Math.PI * own);
        const path = levels[push > 0.7 ? 2 : push > 0.35 ? 1 : 0];
        const o = i * 6;
        for (let k = 0; k < BITS; k++) {
          const f = (k + 0.5) / BITS;
          const r = (i * BITS + k) * 3;
          this.toScreen(row, wx, cy, sy,
            lines[o] + (lines[o + 3] - lines[o]) * f + scatter[r] * push * 0.7,
            lines[o + 1] + (lines[o + 4] - lines[o + 1]) * f + scatter[r + 1] * push * 0.7,
            lines[o + 2] + (lines[o + 5] - lines[o + 2]) * f + scatter[r + 2] * push * 0.7);
          path.rect(point[0] - 0.9, point[1] - 0.9, 1.8, 1.8);
        }
      }
    }
    const count = slot.model && !this.still ? slot.model.sparks(loose, slot.act) : 0;
    for (let i = 0; i < count; i++) {
      const alpha = loose[i * 4 + 3];
      if (alpha < 0.05) continue;
      this.toScreen(row, wx, 1, 0, loose[i * 4], loose[i * 4 + 1], loose[i * 4 + 2]);
      levels[alpha > 0.66 ? 2 : alpha > 0.33 ? 1 : 0].rect(point[0] - 1, point[1] - 1, 2, 2);
    }
    levels.forEach((path, i) => {
      ctx.fillStyle = `rgba(${accent}, ${[0.35, 0.65, 0.95][i] * Math.max(0.6, slot.light)})`;
      ctx.fill(path);
    });
  }

  // ---- Attention: pointer, keyboard and scroll ----------------------------------------------

  private wake(slot: Slot | undefined) {
    let changed = false;
    for (const s of this.slots) {
      const active = s === slot && !!s.model;
      changed ||= s.active !== active;
      s.active = active;
    }
    if (changed && this.still) this.paint();
  }

  private slotOf(target: EventTarget | null) {
    const id = (target as HTMLElement | null)?.closest<HTMLElement>('[data-project]')?.dataset.project;
    return this.slots.find((s) => s.id === id);
  }

  /** On touch screens the card in the middle of the screen has the attention */
  private wakeNearest() {
    const top = this.grid.getBoundingClientRect().top;
    const middle = window.innerHeight * 0.46;
    let best: Slot | undefined;
    let distance = window.innerHeight * 0.42;
    for (const slot of this.slots) {
      const d = Math.abs(top + slot.top + slot.height * 0.36 - middle) + Math.abs(slot.x - this.grid.offsetWidth * 0.5) * 0.02;
      if (d < distance && slot.risen) [best, distance] = [slot, d];
    }
    if (best) best.aim = 0.35 * Math.sin(this.clock * 0.0011);
    this.wake(best);
  }

  private onMove = (e: PointerEvent) => {
    if (this.press) {
      const { slot } = this.press;
      const dx = e.clientX - this.press.x;
      this.press.x = e.clientX;
      this.press.moved += Math.abs(dx);
      if (this.press.moved > 5) this.dragged = true;
      slot.spin = dx * 0.011;
      slot.yaw += slot.spin;
      return;
    }
    if (e.pointerType === 'touch') return;
    const slot = this.slotOf(e.target);
    if (slot) slot.aim = clamp((e.clientX - this.grid.getBoundingClientRect().left - slot.x) / (slot.width / 2), -1, 1);
    this.wake(slot);
  };

  private onLeave = () => {
    if (!this.press) this.wake(undefined);
  };

  private onFocus = (e: FocusEvent) => {
    const slot = this.slotOf(e.target);
    if (slot) slot.aim = 0.2;
    this.wake(slot);
  };

  /** Only the space above a card starts a turn; the card itself keeps its own behaviour */
  private onDown = (e: PointerEvent) => {
    this.dragged = false;
    const cell = e.target as HTMLElement;
    if (this.still || !cell.matches('[data-project]')) return;
    const slot = this.slotOf(cell);
    if (!slot?.risen) return;
    this.press = { slot, x: e.clientX, moved: 0 };
    slot.held = true;
    slot.spin = 0;
    this.grid.style.cursor = 'grabbing';
    this.grid.style.userSelect = 'none';
  };

  private onUp = () => {
    if (!this.press) return;
    const { slot, moved } = this.press;
    slot.held = false;
    if (moved > 5) slot.looseUntil = performance.now() + 1500;
    this.press = null;
    this.grid.style.cursor = '';
    this.grid.style.userSelect = '';
  };
}
