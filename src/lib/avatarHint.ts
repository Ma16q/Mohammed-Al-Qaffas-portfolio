import { clamp, ease } from './wireModels';

// A small mosaic of the avatar fills the round window of the avatar button, as a hint of what is behind the photo.
// It gathers once and then holds still. Pointing at the button makes the head rise out of the window; pressing sends
// it up into the photo, where it grows and dissolves into the real avatar. Nothing here moves on its own.

type Theme = 'dark' | 'light';

/** The colour squares have while they travel */
const ACCENT = { dark: [124, 159, 217], light: [47, 95, 196] };
/** The head in the 640 px still: x, y, width, height */
const HEAD = [104, 58, 432, 468];
/** The avatar is this much wider than the photo's face it stands in (.ai-cutout) */
const AVATAR = 1.08;
/** Height of the mosaic, as a share of the window's width: the window cuts it off at the chest */
const TALL = 1.22;
/** How far the middle of the mosaic sits below the middle of the window, px */
const LOW = 3;
/** Pointed at, the head is this much larger and this much closer to the words, px; its chest stays where it was */
const RISE = 1.35;
const LEAN = 4;
/** Seconds: it starts together with the ring around the photo (orbitScene.ts); then how long gathering takes */
const FIRST = 0.25;
const BACK = 0.4;
const GATHER = 1.1;
/** Seconds after the press until the mosaic has reached the photo, and until it is gone */
const FLIGHT = 0.46;
const GONE = 1;

interface Square {
  /** Column and row in the mosaic, and the place that gives it from the middle, px */
  i: number;
  j: number;
  x: number;
  y: number;
  /** Its colour in the button, and in the photo, where it has to match the avatar */
  rgb: number[];
  own: number[];
  /** Where on the button's edge it comes from, 0 to 1 */
  edge: number;
  /** 0 leaves first, 1 last */
  lag: number;
  bend: number;
  /** When it dissolves into the avatar, 0 first, 1 last */
  melt: number;
}

const noise = (i: number, k: number) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;

export class AvatarHint {
  private ctx: CanvasRenderingContext2D;
  private squares: Square[] = [];
  /** Side of a square, px, and the mosaic's height */
  private side = 2;
  private tall = 0;
  private size = [0, 0];
  /** Canvas pixels to a layout pixel */
  private ratio = 1;
  private source: ImageData | null = null;
  private theme: Theme = 'dark';
  private frame = 0;
  private timer = 0;
  private last = 0;
  /** The mosaic should be there, and how far it has gathered, 0 to 1 */
  private wanted = false;
  private here = 0;
  private over = false;
  /** How far the head has risen out of the window, 0 to 1 */
  private up = 0;
  /** Seconds since the photo was turned to the avatar, or -1 */
  private pressed = -1;
  /** The button, and its round window: where it is, from the middle of the button, and its radius */
  private box = { w: 0, h: 0, x: 0, r: 0 };
  /** The canvas around its origin, the middle of the button */
  private area = { left: 0, top: 0, w: 0, h: 0 };
  /** The avatar's head in the photo, from the same origin, and how much larger it is than the mosaic */
  private head = { x: 0, y: 0, scale: 1 };
  private watch: ResizeObserver;
  private canvas: HTMLCanvasElement;
  private button: HTMLElement;
  private card: HTMLElement;
  private still: boolean;

  constructor(canvas: HTMLCanvasElement, button: HTMLElement, card: HTMLElement, src: string, still: boolean) {
    this.canvas = canvas;
    this.button = button;
    this.card = card;
    this.still = still;
    this.ctx = canvas.getContext('2d')!;
    this.watch = new ResizeObserver(this.measure);
    this.watch.observe(button);
    this.watch.observe(card);
    button.addEventListener('pointerenter', this.enter);
    button.addEventListener('pointerleave', this.leave);
    button.addEventListener('focus', this.enter);
    button.addEventListener('blur', this.leave);
    const picture = new Image();
    picture.src = src;
    void picture.decode().then(() => {
      const c = document.createElement('canvas');
      [c.width, c.height] = [HEAD[2], HEAD[3]];
      const x = c.getContext('2d', { willReadFrequently: true })!;
      x.drawImage(picture, -HEAD[0], -HEAD[1], 640, 640);
      this.source = x.getImageData(0, 0, c.width, c.height);
      this.build();
    }, () => undefined);
    this.measure();
    this.appear(FIRST);
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    window.clearTimeout(this.timer);
    this.watch.disconnect();
    this.button.removeEventListener('pointerenter', this.enter);
    this.button.removeEventListener('pointerleave', this.leave);
    this.button.removeEventListener('focus', this.enter);
    this.button.removeEventListener('blur', this.leave);
  }

  setTheme(theme: Theme) {
    if (theme === this.theme) return;
    this.theme = theme;
    this.build();
  }

  /** The photo turns: to the avatar, and the mosaic flies up into it; or back, and it gathers again */
  turn(toAvatar: boolean) {
    window.clearTimeout(this.timer);
    if (!toAvatar) {
      this.appear(BACK);
      return;
    }
    this.wanted = false;
    if (this.still || !this.squares.length) this.here = 0;
    else this.pressed = 0;
    this.wake();
  }

  private appear(after: number) {
    this.timer = window.setTimeout(() => {
      this.wanted = true;
      if (this.still) this.here = 1;
      this.wake();
    }, this.still ? 0 : after * 1000);
  }

  private enter = (e: Event) => {
    if (e.type === 'focus' && !this.button.matches(':focus-visible')) return;
    this.over = true;
    this.wake();
  };

  private leave = () => {
    this.over = false;
    this.wake();
  };

  private measure = () => {
    const w = this.button.offsetWidth;
    const h = this.button.offsetHeight;
    // Positions in the layout, free of the photo's tilt and turn, all from the photo's container
    const controls = this.canvas.offsetParent as HTMLElement | null;
    const tilt = this.card.offsetParent as HTMLElement | null;
    const inner = this.card.firstElementChild as HTMLElement | null;
    const hole = this.button.querySelector<HTMLElement>('.flip-icon-wrap');
    if (!w || !controls || !tilt || !inner || !hole) return;
    const r = hole.offsetWidth / 2;
    this.box = { w, h, x: this.button.clientLeft + hole.offsetLeft + r - w / 2, r };
    const cx = controls.offsetLeft + this.button.offsetLeft + w / 2;
    const cy = controls.offsetTop + this.button.offsetTop + h / 2;
    const photo = { x: tilt.offsetLeft + this.card.offsetLeft - cx, y: tilt.offsetTop + this.card.offsetTop - cy, w: this.card.offsetWidth, h: this.card.offsetHeight };
    const left = Math.floor(Math.min(-w / 2 - 24, photo.x - 16));
    const top = Math.floor(Math.min(-h / 2 - 24, photo.y - 48));
    const right = Math.ceil(Math.max(w / 2 + 24, photo.x + photo.w + 16));
    const bottom = Math.ceil(Math.max(h / 2 + 24, photo.y + photo.h + 16));
    this.area = { left, top, w: right - left, h: bottom - top };
    // Whole device pixels keep the squares sharp; a phone's round button, without words, has coarser ones
    this.side = w > h && (window.devicePixelRatio || 1) >= 1.5 ? 1.5 : 2;
    this.tall = Math.round((r * 2 * TALL) / this.side) * this.side;
    const wide = inner.offsetWidth * AVATAR;
    this.head = {
      x: photo.x + photo.w / 2 + ((HEAD[0] + HEAD[2] / 2 - 320) / 640) * wide,
      y: photo.y + (photo.h + inner.offsetWidth) / 2 - wide + ((HEAD[1] + HEAD[3] / 2) / 640) * wide,
      scale: ((HEAD[3] / 640) * wide) / this.tall
    };
    const ratio = (this.ratio = Math.min(3, window.devicePixelRatio || 1));
    this.canvas.width = Math.round(this.area.w * ratio);
    this.canvas.height = Math.round(this.area.h * ratio);
    Object.assign(this.canvas.style, {
      width: `${this.area.w}px`,
      height: `${this.area.h}px`,
      left: `${cx - controls.offsetLeft + left}px`,
      top: `${cy - controls.offsetTop + top}px`
    });
    this.ctx.setTransform(ratio, 0, 0, ratio, -left * ratio, -top * ratio);
    this.build();
  };

  /** Reads the avatar's head into a small grid of coloured squares */
  private build() {
    if (!this.source || !this.box.w) return;
    const { data, width, height } = this.source;
    const { side } = this;
    const rows = Math.round(this.tall / side);
    const cols = Math.round((rows * width) / height);
    this.size = [cols * side, rows * side];
    const light = this.theme === 'light';
    this.squares = [];
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        // The average colour of the patch this square stands for
        const sum = [0, 0, 0, 0];
        let n = 0;
        for (let y = Math.floor((j * height) / rows); y < ((j + 1) * height) / rows - 1; y += 3) {
          for (let x = Math.floor((i * width) / cols); x < ((i + 1) * width) / cols - 1; x += 3) {
            const o = (y * width + x) * 4;
            const a = data[o + 3];
            for (let k = 0; k < 3; k++) sum[k] += data[o + k] * a;
            sum[3] += a;
            n++;
          }
        }
        if (sum[3] < n * 255 * 0.5) continue;
        const raw = [0, 1, 2].map((k) => sum[k] / sum[3] / 255);
        const tone = raw[0] * 0.3 + raw[1] * 0.59 + raw[2] * 0.11;
        const id = j * cols + i;
        this.squares.push({
          i,
          j,
          x: (i - (cols - 1) / 2) * side,
          y: (j - (rows - 1) / 2) * side,
          // Lifted a little on the dark page, held down a touch on the light one, so both keep their shapes
          rgb: raw.map((v) => 255 * (light ? v * (1 - 0.1 * tone) : v ** 0.82)),
          own: raw.map((v) => 255 * v),
          edge: noise(id, 1),
          lag: clamp(0.75 * (1 - j / rows) + 0.25 * noise(id, 2)),
          bend: (noise(id, 3) - 0.5) * 34,
          melt: noise(id, 4)
        });
      }
    }
    this.draw();
    // The picture may come in after the moment to gather
    if (this.wanted) this.wake();
  }

  /** A point just outside the button's edge; s runs once around it from 0 to 1 */
  private rim(s: number): [number, number] {
    const { w, h } = this.box;
    const r = h / 2;
    const flat = Math.max(0, w - h);
    const bow = Math.PI * r;
    const R = r + 3;
    let d = s * (2 * flat + 2 * bow);
    if (d < flat) return [-flat / 2 + d, -R];
    d -= flat;
    if (d < bow) return [flat / 2 + R * Math.sin(d / r), -R * Math.cos(d / r)];
    d -= bow;
    if (d < flat) return [flat / 2 - d, R];
    d -= flat;
    return [-flat / 2 - R * Math.sin(d / r), R * Math.cos(d / r)];
  }

  /** Draws until everything has come to rest, then stops */
  private wake() {
    if (this.still) {
      this.draw();
      return;
    }
    // Without its picture there is nothing to gather yet; build() wakes it once there is
    if (this.frame || !this.squares.length) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    // A frame can carry a time from just before wake() was called. Frames dropped while the page loads still count
    const dt = clamp((now - this.last) / 1000, 0, 0.25);
    this.last = now;
    if (this.pressed >= 0) {
      this.pressed += dt;
      if (this.pressed > GONE) {
        this.pressed = -1;
        this.here = 0;
        this.up = 0;
      }
    } else {
      this.here = clamp(this.here + (this.wanted ? dt : -dt * 2) / GATHER);
    }
    const up = this.over && this.here === 1 && this.pressed < 0 ? 1 : 0;
    if (this.pressed < 0) this.up += (up - this.up) * (1 - Math.exp(-dt * 13));
    if (Math.abs(this.up - up) < 0.004) this.up = up;
    this.draw();
    const resting = this.pressed < 0 && this.here === (this.wanted ? 1 : 0) && this.up === up;
    this.frame = resting ? 0 : requestAnimationFrame(this.tick);
  };

  private draw() {
    const { ctx, box, head, area } = this;
    ctx.clearRect(area.left, area.top, area.w, area.h);
    const flying = this.pressed >= 0;
    if ((this.here <= 0 && !flying) || !this.squares.length) return;
    const accent = ACCENT[this.theme];
    // Risen, the head grows upwards from the chest, which the window keeps cutting off
    const { up } = this;
    const k = 1 + (RISE - 1) * up;
    const cx = box.x - Math.sign(box.x) * LEAN * up;
    const cy = LOW - (this.tall / 2) * (k - 1);
    ctx.save();
    if (!flying) {
      ctx.beginPath();
      ctx.arc(box.x, 0, box.r, 0, Math.PI * 2);
      ctx.fillStyle = this.theme === 'light' ? `rgba(236, 232, 227, ${this.here})` : `rgba(42, 39, 36, ${this.here})`;
      ctx.fill();
      // The window opens as the head rises; below the button's middle it stays inside the button
      ctx.beginPath();
      ctx.arc(box.x, 0, box.r + 28 * up, 0, Math.PI * 2);
      ctx.clip();
      const r = box.h / 2 - 1;
      const flat = box.w / 2 - 1 - r;
      ctx.beginPath();
      ctx.rect(-box.w, -box.h * 2, box.w * 2, box.h * 2);
      ctx.moveTo(-flat, -r);
      ctx.lineTo(flat, -r);
      ctx.arc(flat, 0, r, -Math.PI / 2, Math.PI / 2);
      ctx.lineTo(-flat, r);
      ctx.arc(-flat, 0, r, Math.PI / 2, Math.PI * 1.5);
      ctx.clip();
    }
    const paint = (rgb: number[], a: number) => {
      ctx.fillStyle = `rgba(${rgb[0] | 0}, ${rgb[1] | 0}, ${rgb[2] | 0}, ${a.toFixed(3)})`;
    };
    const square = (x: number, y: number, size: number, rgb: number[], a: number) => {
      paint(rgb, a);
      ctx.fillRect(x - size / 2, y - size / 2, size, size);
    };
    // Settled squares share their edges with their neighbours, on whole device pixels, so no seam shows
    const unit = this.side * k;
    const [ox, oy] = [cx - (this.size[0] * k) / 2, cy - (this.size[1] * k) / 2];
    const snap = (v: number) => Math.round(v * this.ratio) / this.ratio;
    // Squares widen a little on the way, so that no gaps show in the photo
    const wide = head.scale * 1.04;
    for (const s of this.squares) {
      const g = ease(clamp(this.here * 1.7 - s.lag * 0.7));
      if (g <= 0 && !flying) continue;
      if (g === 1 && !flying) {
        const [x0, y0] = [snap(ox + s.i * unit), snap(oy + s.j * unit)];
        paint(s.rgb, 1);
        ctx.fillRect(x0, y0, snap(ox + (s.i + 1) * unit) - x0, snap(oy + (s.j + 1) * unit) - y0);
        continue;
      }
      const [ex, ey] = this.rim(s.edge);
      const curve = Math.sin(g * Math.PI) * s.bend;
      let x = ex + (cx + s.x * k - ex) * g + curve * 0.35;
      let y = ey + (cy + s.y * k - ey) * g - Math.abs(curve) * 0.7;
      if (!flying) {
        const rgb = s.rgb.map((v, k) => accent[k] + (v - accent[k]) * g);
        square(x, y, this.side * k * (0.7 + 0.3 * g), rgb, Math.min(1, g * 2.2));
        continue;
      }
      // Up into the photo, each to its place in the large head, then gone one by one
      const t = ease(clamp((this.pressed - s.lag * 0.12) / (FLIGHT - 0.12)));
      const gone = clamp((this.pressed - FLIGHT - s.melt * 0.32) / 0.2);
      if (gone >= 1) continue;
      x += (head.x + s.x * head.scale - x) * t + Math.sin(t * Math.PI) * s.bend * 1.6;
      y += (head.y + s.y * head.scale - y) * t;
      const on = Math.max(g, t);
      const rgb = s.rgb.map((v, k) => accent[k] + (v + (s.own[k] - v) * t - accent[k]) * on);
      square(x, y, this.side * (k + (wide - k) * t), rgb, (0.25 + 0.75 * on) * (1 - gone));
    }
    ctx.restore();
  }
}
