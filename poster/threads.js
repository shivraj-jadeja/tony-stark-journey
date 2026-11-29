// Static thread ribbons for the poster drafts (the site's thread river, frozen on paper).
// ribbon(ctx, { pts, n, width, color, alpha, lw }) draws n glowing threads along a Catmull-Rom centerline.
// width / color / alpha are stop lists [[t, value], ...] along the path, t in 0..1.

function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function stop(list, t) {
  if (t <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++) {
    const [t1, v1] = list[i], [t0, v0] = list[i - 1];
    if (t <= t1) {
      const k = (t - t0) / (t1 - t0 || 1), e = k * k * (3 - 2 * k);
      if (typeof v0 === "number") return v0 + (v1 - v0) * e;
      const a = hex(v0), b = hex(v1);
      return a.map((x, j) => Math.round(x + (b[j] - x) * e));
    }
  }
  return list[list.length - 1][1];
}
function centerline(pts, M) {
  const P = [pts[0], ...pts, pts[pts.length - 1]], out = [];
  const segs = pts.length - 1, per = Math.ceil(M / segs);
  for (let s = 0; s < segs; s++) {
    const [p0, p1, p2, p3] = [P[s], P[s + 1], P[s + 2], P[s + 3]];
    for (let i = 0; i < per; i++) {
      const t = i / per, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  // arc-length parameter
  const L = [0];
  for (let i = 1; i < out.length; i++) L.push(L[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  return out.map((p, i) => {
    const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    return { x: p[0], y: p[1], nx: -dy / d, ny: dx / d, t: L[i] / L[L.length - 1] };
  });
}

export function ribbon(ctx, o) {
  const C = centerline(o.pts, o.samples || 700), R = rng(o.seed || 7);
  const n = o.n || 240, lw = o.lw || 1.6, wob = o.wobble ?? 14;
  const width = o.width || [[0, 200], [1, 60]], color = o.color || [[0, "#5fd8ff"], [1, "#5fd8ff"]];
  const alpha = o.alpha || [[0, 0], [0.06, 0.55], [0.94, 0.55], [1, 0]];
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "butt";
  for (let k = 0; k < n; k++) {
    // lanes: a slightly clumped distribution reads as strands, not hair
    const strand = Math.floor(R() * (o.strands || 9));
    const u = ((strand + 0.5) / (o.strands || 9)) * 2 - 1 + (R() - 0.5) * (2 / (o.strands || 9)) * 0.9;
    const ph = R() * 6.28, fr = 2 + R() * 3, amp = wob * (0.4 + R());
    const bright = 0.45 + R() * 0.75;
    const pts = C.map(c => {
      const w = stop(width, c.t) / 2, off = u * w + Math.sin(c.t * fr * 6.28 + ph) * amp * Math.min(1, w / 80);
      return [c.x + c.nx * off, c.y + c.ny * off, c.t];
    });
    for (let pass = 0; pass < 2; pass++) {
      ctx.lineWidth = pass ? lw : lw * 5;
      for (let i = 0; i < pts.length - 6; i += 6) {
        const t = pts[i + 3][2], rgb = stop(color, t), a = stop(alpha, t) * bright * (pass ? 1 : 0.07);
        if (a < 0.003) continue;
        ctx.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;
        ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]);
        for (let j = 1; j <= 6; j++) ctx.lineTo(pts[i + j][0], pts[i + j][1]);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

// One highlighted thread (the clicked / followed one).
export function hero(ctx, pts, col = "#59f36b", lw = 6) {
  const C = centerline(pts, 500);
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineJoin = "round";
  for (const [w, a] of [[lw * 7, 0.08], [lw * 3, 0.22], [lw, 1]]) {
    ctx.strokeStyle = col; ctx.globalAlpha = a; ctx.lineWidth = w;
    ctx.beginPath(); C.forEach((c, i) => (i ? ctx.lineTo(c.x, c.y) : ctx.moveTo(c.x, c.y))); ctx.stroke();
  }
  ctx.restore();
}

export function setup(canvas) {
  const dpr = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));   // 150 dpi or better for print
  canvas.width = 2500 * dpr; canvas.height = 3000 * dpr;
  const ctx = canvas.getContext("2d"); ctx.scale(dpr, dpr); return ctx;
}

// Map a fraction of a placed image to poster px. box = { x, y, w, h, rot (deg, about box center) }.
export function at(box, fx, fy) {
  let x = box.x + fx * box.w, y = box.y + fy * box.h;
  if (box.rot) {
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2, r = box.rot * Math.PI / 180;
    const dx = x - cx, dy = y - cy;
    x = cx + dx * Math.cos(r) - dy * Math.sin(r); y = cy + dx * Math.sin(r) + dy * Math.cos(r);
  }
  return [x, y];
}
export function place(el, box) {
  Object.assign(el.style, { left: box.x + "px", top: box.y + "px", width: box.w + "px", height: box.h + "px", transform: box.rot ? `rotate(${box.rot}deg)` : "" });
}
