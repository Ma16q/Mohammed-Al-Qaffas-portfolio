import { clamp, ease, LINES, wireModels, type Act } from './wireModels';

// The project models orbit the hero photo on a tilted ring. One canvas sits behind the photo and one in
// front, so a model passing in front really crosses over it. Hover a model to stop the ring and see its
// act; click it to go to its card. Plain 2D canvas, no 3D library.

type Theme = 'dark' | 'light';

export interface OrbitProject {
  id: string;
  en: string;
  ar: string;
}

const PALETTE = {
  dark: { line: '231, 229, 228', accent: '124, 159, 217', ring: 0.16, shadow: 0.5, casing: '18, 17, 16' },
  light: { line: '41, 37, 36', accent: '47, 95, 196', ring: 0.2, shadow: 0.14, casing: '250, 249, 247' }
};
const PITCH = 0.22;
/** Seconds for one full turn of the ring */
const TURN = 52;
const FORM_MS = 2300;
const BITS = 2;

const pose = new Float32Array(LINES * 6);
const accents = new Uint8Array(LINES);
const scatter = Float32Array.from({ length: LINES * 3 }, (_, i) => (((Math.sin(i * 12.9898) * 43758.5453) % 1) + 1) % 1 - 0.5);

interface Orbiter {
  project: OrbitProject;
  act: Act;
  active: boolean;
  grow: number;
  yaw: number;
  /** Where it was drawn last, for hit testing: canvas px */
  x: number;
  y: number;
  r: number;
  depth: number;
  /** Lean towards the cursor while hovered: turn and tip, smoothed */
  leanX: number;
  leanY: number;
}

export class OrbitScene {
  private host: HTMLElement;
  private back: HTMLCanvasElement;
  private front: HTMLCanvasElement;
  private still: boolean;
  private theme: Theme = 'dark';
  private orbiters: Orbiter[];
  private angle = 0.35;
  private speed = 1;
  private clock = 0;
  private formStart = -1;
  private visible = false;
  private hovered: Orbiter | null = null;
  private frame = 0;
  private last = 0;
  private width = 0;
  private height = 0;
  private side = 0;
  private touch = window.matchMedia('(hover: none)');
  private resize: ResizeObserver;
  private watch: IntersectionObserver;
  private onPick: (id: string) => void;
  /** Where pointer events are read: the whole hero, since the ring reaches past the photo */
  private area: HTMLElement;
  private grip: { orbiter: Orbiter | null; x: number; moved: number } | null = null;
  private spin = 0;
  private dragged = false;
  /** The cursor, in canvas px; lines near it scatter into particles */
  private pointer: { x: number; y: number } | null = null;

  constructor(host: HTMLElement, back: HTMLCanvasElement, front: HTMLCanvasElement, projects: OrbitProject[], still: boolean, onPick: (id: string) => void) {
    this.host = host;
    this.back = back;
    this.front = front;
    this.still = still;
    this.onPick = onPick;
    this.orbiters = projects.filter((p) => wireModels[p.id]).map((project, i) => ({
      project, act: { a: 0, since: 0, turns: 0 }, active: false, grow: 0, yaw: i * 0.7, x: 0, y: 0, r: 0, depth: 0, leanX: 0, leanY: 0
    }));
    this.resize = new ResizeObserver(() => this.layout());
    this.resize.observe(host);
    this.watch = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      if (entry.intersectionRatio > 0.3 && this.formStart < 0) this.formStart = performance.now() + 250;
      this.run();
    }, { threshold: [0, 0.35] });
    this.watch.observe(host);
    this.area = host.closest<HTMLElement>('section') ?? host;
    this.area.addEventListener('pointermove', this.onMove);
    this.area.addEventListener('pointerleave', this.onLeave);
    this.area.addEventListener('pointerdown', this.onDown);
    window.addEventListener('pointerup', this.onUp);
    window.addEventListener('pointercancel', this.onUp);
    // Capture, so a click on a model (or the end of a drag) does not also flip the photo underneath
    this.area.addEventListener('click', this.onClick, true);
    document.addEventListener('visibilitychange', this.run);
    if (still) this.formStart = 0;
    this.layout();
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.resize.disconnect();
    this.watch.disconnect();
    this.area.removeEventListener('pointermove', this.onMove);
    this.area.removeEventListener('pointerleave', this.onLeave);
    this.area.removeEventListener('pointerdown', this.onDown);
    window.removeEventListener('pointerup', this.onUp);
    window.removeEventListener('pointercancel', this.onUp);
    this.area.removeEventListener('click', this.onClick, true);
    document.removeEventListener('visibilitychange', this.run);
  }

  setTheme(theme: Theme) {
    this.theme = theme;
    this.paint();
  }

  private layout() {
    const w = this.host.offsetWidth;
    const h = this.host.offsetHeight;
    if (!w) return;
    // The ring reaches past the photo on both sides, but never off the screen
    const room = (document.documentElement.clientWidth - this.host.getBoundingClientRect().width) / 2;
    this.side = clamp(room - 6, 24, 140);
    this.width = w + this.side * 2;
    this.height = h + 110;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    for (const c of [this.back, this.front]) {
      Object.assign(c.style, { width: `${this.width}px`, height: `${this.height}px`, left: `${-this.side}px`, top: '-40px' });
      c.width = Math.round(this.width * ratio);
      c.height = Math.round(this.height * ratio);
      c.getContext('2d')!.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    this.paint();
  }

  /** Centre and radii of the ring, in canvas px: around the lower part of the photo */
  private ring() {
    const photo = this.host.querySelector<HTMLElement>('.avatar-3d-card');
    const ph = photo?.offsetHeight ?? this.height * 0.7;
    const size = clamp((this.width / 2 - this.side * 0.38) * 0.155, 25, 44);
    // Room at both ends for a hovered model at full size, so it is never cut by the canvas edge
    const rx = this.width / 2 - Math.max(this.side * 0.38, size * 2.4);
    return { cx: this.width / 2, cy: 40 + ph * 0.8, rx, ry: rx * 0.24, size };
  }

  private run = () => {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.last = 0;
    if (!this.still && this.visible && !document.hidden) this.frame = requestAnimationFrame(this.tick);
  };

  private tick = (now: number) => {
    const dt = Math.min(50, now - (this.last || now - 16));
    this.last = now;
    this.clock += dt;
    this.speed += ((this.hovered || this.grip ? 0 : 1) - this.speed) * (1 - Math.exp(-dt / 260));
    // A flick keeps the ring turning for a moment, then it settles back to its own pace
    if (!this.grip) {
      this.angle += this.spin * (dt / 16);
      this.spin *= 0.95 ** (dt / 16);
    }
    this.angle += (dt / 1000) * ((Math.PI * 2) / TURN) * this.speed;
    // On touch screens the model passing in front plays its act
    if (this.touch.matches) {
      const frontmost = this.orbiters.reduce((a, b) => (b.depth > a.depth ? b : a), this.orbiters[0]);
      for (const o of this.orbiters) o.active = o === frontmost && o.depth > 0.85;
    }
    for (const o of this.orbiters) {
      const { act } = o;
      if (o.active && act.a < 0.04) act.since = 0;
      act.a += ((o.active ? 1 : 0) - act.a) * (1 - Math.exp(-dt / (o.active ? 130 : 220)));
      if (act.a < 0.002) act.a = 0;
      act.since += dt / 1000;
      const model = wireModels[o.project.id];
      const turns = dt / 1000 / model.cycle;
      if (o.active) act.turns += turns;
      else if (act.turns % 1 > 1e-4) act.turns = Math.min(Math.ceil(act.turns), act.turns + turns);
      o.grow += ((o === this.hovered ? 1 : 0) - o.grow) * (1 - Math.exp(-dt / 160));
      // The hovered model turns and tips in 3D to follow the cursor across it
      const aim = o === this.hovered && this.pointer ? [clamp((this.pointer.x - o.x) / o.r, -1, 1), clamp((this.pointer.y - o.y) / o.r, -1, 1)] : [0, 0];
      o.leanX += (aim[0] * 0.5 - o.leanX) * (1 - Math.exp(-dt / 140));
      o.leanY += (aim[1] * 0.25 - o.leanY) * (1 - Math.exp(-dt / 140));
      if (this.grip?.orbiter !== o) o.yaw += (dt / 1000) * 0.35 * (1 - o.grow);
    }
    this.paint();
    this.frame = requestAnimationFrame(this.tick);
  };

  private paint() {
    if (!this.width) return;
    const { line, accent, ring: ringAlpha } = PALETTE[this.theme];
    const { cx, cy, rx, ry, size } = this.ring();
    const formed = this.formStart < 0 ? 0 : this.still ? 1 : clamp((performance.now() - this.formStart) / FORM_MS);

    for (const [canvas, front] of [[this.back, false], [this.front, true]] as [HTMLCanvasElement, boolean][]) {
      const ctx = canvas.getContext('2d')!;
      ctx.clearRect(0, 0, this.width, this.height);
      // The ring: its far half behind the photo, its near half in front
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
      ctx.strokeStyle = `rgba(${line}, ${(ringAlpha * Math.min(1, formed * 2)).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      if (!this.still && formed > 0.5) {
        // Dust on the ring: a few faint particles drifting along it at their own pace, twinkling softly
        const dust = new Path2D();
        for (let k = 0; k < 18; k++) {
          const theta = this.clock * 0.00012 * (0.6 + (k % 5) * 0.18) + k * 0.349;
          if ((Math.sin(theta) >= 0) !== front) continue;
          const twinkle = 0.5 + 0.5 * Math.sin(this.clock * 0.002 + k * 1.7);
          const size = 1 + twinkle * 0.8;
          dust.rect(cx + rx * Math.cos(theta) - size / 2, cy + ry * Math.sin(theta) - size / 2, size, size);
        }
        ctx.fillStyle = `rgba(${accent}, ${(0.45 * Math.min(1, (formed - 0.5) * 2)).toFixed(3)})`;
        ctx.fill(dust);
      }

      // A quiet caption at the ring's outer end, away from the text: says what is going round
      if (front && formed > 0.8) {
        const rtl = document.documentElement.dir === 'rtl';
        const outerLeft = this.host.getBoundingClientRect().left + this.host.offsetWidth / 2 < document.documentElement.clientWidth / 2;
        const ar = document.documentElement.lang === 'ar';
        ctx.font = `500 11.5px ${ar ? "'IBM Plex Sans Arabic'" : "'IBM Plex Sans'"}, sans-serif`;
        ctx.direction = rtl ? 'rtl' : 'ltr';
        ctx.textAlign = 'center';
        ctx.fillStyle = `rgba(${line}, ${(0.55 * Math.min(1, (formed - 0.8) * 5)).toFixed(3)})`;
        const x = outerLeft ? cx - rx + 26 : cx + rx - 26;
        ctx.fillText(ar ? 'مشاريعي · اسحب للتدوير' : 'My projects · drag to turn', x, cy + ry + 26);
      }

      const drawn = this.orbiters
        .map((o, i) => ({ o, theta: this.angle + (i / this.orbiters.length) * Math.PI * 2 }))
        .map((e) => ({ ...e, depth: Math.sin(e.theta) }))
        .filter((e) => (e.depth >= 0) === front)
        .sort((a, b) => a.depth - b.depth);

      for (const { o, theta, depth } of drawn) {
        const px = cx + rx * Math.cos(theta);
        const py = cy + ry * Math.sin(theta);
        const near = (depth + 1) / 2;
        const s = size * (0.72 + 0.28 * near) * (1 + 0.45 * o.grow);
        Object.assign(o, { x: px, y: py - s * 1.1, r: s * 1.35, depth });
        // A light trail of particles behind each model along the ring: the projects travel together
        if (!this.still && formed > 0.6) {
          const trail = new Path2D();
          for (let k = 1; k <= 7; k++) {
            const back = theta - k * 0.045;
            const tx = cx + rx * Math.cos(back);
            const ty = cy + ry * Math.sin(back);
            const size = 1.6 - k * 0.15;
            trail.rect(tx - size / 2, ty - size / 2 - 1, size, size);
          }
          ctx.fillStyle = `rgba(${accent}, ${(0.5 * (0.42 + 0.58 * ((depth + 1) / 2)) * Math.min(1, (formed - 0.6) * 2.5)).toFixed(3)})`;
          ctx.fill(trail);
        }
        const light = this.hovered && this.hovered !== o ? 0.35 : 0.42 + 0.58 * near;
        // A soft shadow on the ring's plane, under each model
        const { shadow } = PALETTE[this.theme];
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(1, 0.28);
        const fade = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 1.15);
        fade.addColorStop(0, `rgba(0, 0, 0, ${(shadow * light * Math.min(1, formed * 1.5)).toFixed(3)})`);
        fade.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = fade;
        ctx.beginPath();
        ctx.arc(0, 0, s * 1.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        this.paintModel(ctx, o, px, py, s, light, formed, line, accent);
        if (o.grow > 0.05) {
          ctx.font = `500 ${12 + o.grow}px 'IBM Plex Sans Arabic', 'IBM Plex Sans', sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillStyle = `rgba(${line}, ${(0.9 * o.grow).toFixed(3)})`;
          ctx.fillText(document.documentElement.lang === 'ar' ? o.project.ar : o.project.en, px, py + 18);
        }
      }
    }
  }

  private paintModel(ctx: CanvasRenderingContext2D, o: Orbiter, px: number, py: number, s: number, light: number, formed: number, line: string, accent: string) {
    const model = wireModels[o.project.id];
    model.write(pose, accents, this.still ? { a: 0, since: 0, turns: 0 } : o.act);
    // Facing the visitor at the front of the ring; only on the far side may a model swing round
    const near = (o.depth + 1) / 2;
    const yaw = this.still ? 0.3 : Math.sin(this.clock * 0.0006 + this.orbiters.indexOf(o) * 1.3) * 0.9 * (1 - near) ** 1.5 + o.leanX;
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const cp = Math.cos(PITCH + o.leanY);
    const sp = Math.sin(PITCH + o.leanY);
    const order = this.orbiters.indexOf(o);
    const plain = new Path2D();
    const blue = new Path2D();
    const dots = new Path2D();

    const at = (x: number, y: number, z: number): [number, number] => {
      const rz = z * cy - x * sy;
      return [px + (x * cy + z * sy) * s, py - (y * cp - rz * sp) * s];
    };
    for (let i = 0; i < LINES; i++) {
      // Lines gather from scattered particles, one model after another
      const own = ease(clamp((formed * 1.6 - order * 0.1 - ((i * 37) % LINES) / LINES * 0.45) / 0.45));
      if (own <= 0) continue;
      const o6 = i * 6;
      const spread = (1 - own) * 2.2;
      const p = (k: number, d: number) => pose[o6 + k] + scatter[i * 3 + d] * spread;
      if (own < 0.9) {
        for (let b = 0; b < BITS; b++) {
          const f = (b + 0.5) / BITS;
          const [x, y] = at(p(0, 0) + (p(3, 0) - p(0, 0)) * f, p(1, 1) + (p(4, 1) - p(1, 1)) * f + (1 - own) * 0.8, p(2, 2) + (p(5, 2) - p(2, 2)) * f);
          dots.rect(x - 0.8, y - 0.8, 1.6, 1.6);
        }
        continue;
      }
      const [x1, y1] = at(pose[o6], pose[o6 + 1], pose[o6 + 2]);
      const [x2, y2] = at(pose[o6 + 3], pose[o6 + 4], pose[o6 + 5]);
      if (Math.abs(x1 - x2) + Math.abs(y1 - y2) < 0.3) continue;
      // Near the cursor a line breaks into particles that move out of its way
      if (this.pointer && !this.grip) {
        const mx = (x1 + x2) / 2 - this.pointer.x;
        const my = (y1 + y2) / 2 - this.pointer.y;
        const d = Math.hypot(mx, my);
        const reach = 14 + s * 0.25;
        if (d < reach) {
          // A light touch: the line stays whole and a few particles drift off it, right at the cursor
          const k = (1 - d / reach) ** 2;
          const drift = k * 7 + Math.sin(this.clock * 0.005 + i) * 1.5 * k;
          for (let b = 0; b < 2; b++) {
            const f = (b + 0.5) / 2;
            const j = scatter[(i * 3 + b) % scatter.length] * k * 6;
            dots.rect(x1 + (x2 - x1) * f + (mx / (d || 1)) * drift + j - 0.8, y1 + (y2 - y1) * f + (my / (d || 1)) * drift - j - 0.8, 1.6, 1.6);
          }
        }
      }
      const path = accents[i] ? blue : plain;
      path.moveTo(x1, y1);
      path.lineTo(x2, y2);
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // A casing in the page colour under every line keeps the model readable over the photo as well as the page
    ctx.lineWidth = 3.6;
    ctx.strokeStyle = `rgba(${PALETTE[this.theme].casing}, ${(0.7 * Math.min(1, light + 0.2)).toFixed(3)})`;
    ctx.stroke(plain);
    ctx.stroke(blue);
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = `rgba(${line}, ${(0.85 * light).toFixed(3)})`;
    ctx.stroke(plain);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = `rgba(${accent}, ${Math.min(1, light + 0.15).toFixed(3)})`;
    ctx.stroke(blue);
    ctx.fillStyle = `rgba(${accent}, 0.95)`;
    ctx.fill(dots);
  }

  private hit(e: MouseEvent | PointerEvent) {
    const rect = this.front.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * this.width;
    const y = ((e.clientY - rect.top) / rect.height) * this.height;
    let best: Orbiter | null = null;
    let distance = Infinity;
    for (const o of this.orbiters) {
      const d = Math.hypot(x - o.x, y - o.y);
      // Models behind the photo can only be reached outside of it
      if (d < o.r && d < distance && (o.depth >= 0 || !this.overPhoto(e))) [best, distance] = [o, d];
    }
    return best;
  }

  private overPhoto(e: MouseEvent) {
    const photo = this.host.querySelector('.avatar-3d-card')?.getBoundingClientRect();
    return !!photo && e.clientX > photo.left && e.clientX < photo.right && e.clientY > photo.top && e.clientY < photo.bottom;
  }

  /** Inside the area the ring is drawn on */
  private onRing(e: PointerEvent) {
    const r = this.front.getBoundingClientRect();
    return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
  }

  /** Press anywhere on the ring, a model included, and drag to turn the whole ring */
  private onDown = (e: PointerEvent) => {
    this.dragged = false;
    if (this.still || !this.onRing(e) || (e.target as HTMLElement).closest('button, a')) return;
    // Stops the browser from dragging the photo itself (which cancels this drag) or selecting text
    if (e.pointerType === 'mouse') e.preventDefault();
    this.grip = { orbiter: null, x: e.clientX, moved: 0 };
    this.spin = 0;
    this.area.style.userSelect = 'none';
  };

  private onUp = () => {
    if (!this.grip) return;
    this.grip = null;
    this.area.style.userSelect = '';
    this.host.style.cursor = '';
  };

  private onMove = (e: PointerEvent) => {
    const r = this.front.getBoundingClientRect();
    this.pointer = e.pointerType === 'touch' || !this.onRing(e) ? null : { x: ((e.clientX - r.left) / r.width) * this.width, y: ((e.clientY - r.top) / r.height) * this.height };
    if (this.grip) {
      const dx = e.clientX - this.grip.x;
      this.grip.x = e.clientX;
      this.grip.moved += Math.abs(dx);
      if (this.grip.moved > 6) this.dragged = true;
      // The front of the ring follows the hand: dragging right moves the near models right
      this.spin = -dx * 0.004;
      this.angle += this.spin;
      this.host.style.cursor = 'grabbing';
      if (this.still) this.paint();
      return;
    }
    if (e.pointerType === 'touch') return;
    const hit = this.hit(e);
    if (hit !== this.hovered) {
      this.hovered = hit;
      for (const o of this.orbiters) o.active = o === hit;
      this.host.style.cursor = hit ? 'grab' : '';
      if (this.still) this.paint();
    }
  };

  private onLeave = () => {
    this.pointer = null;
    this.hovered = null;
    for (const o of this.orbiters) o.active = false;
    this.host.style.cursor = '';
  };

  private onClick = (e: MouseEvent) => {
    if (this.dragged) {
      // The end of a drag is not a click: nothing opens and the photo stays as it is
      this.dragged = false;
      e.stopPropagation();
      e.preventDefault();
      return;
    }
    const hit = this.hit(e);
    if (!hit) return;
    e.stopPropagation();
    e.preventDefault();
    this.onPick(hit.project.id);
  };
}
