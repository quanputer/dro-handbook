// Output spectrum of a teaching PLL. Log interpolation is only used for the synthetic sources.
function demoSpectrum(locked, corner, shift) {
  const free = [-73, -96, -119, -139, -152],
    reference = [-116, -133, -145, -154, -158];
  return Array.from({ length: 801 }, (_, j) => {
    const i = Math.min(3, Math.floor(j / 200)),
      f = 10 ** (2 + j / 200);
    const interp = (a) => a[i] + (a[i + 1] - a[i]) * (j / 200 - i);
    const h = locked ? 1 / (1 + (f / corner) ** 2) : 0;
    const power =
      h * 10 ** ((interp(reference) + 40 + shift) / 10) +
      (1 - h) * 10 ** (interp(free) / 10);
    return [f, 10 * Math.log10(power)];
  });
}
function maskRows(points, limits) {
  const samples = new Map(points);
  return limits.map(([f, limit]) => {
    const value = samples.get(f);
    return {
      f,
      limit,
      value,
      margin: value === undefined ? null : limit - value,
    };
  });
}
// Split linear-density trapezoids at decade boundaries, including sparse spans.
function contributions(points) {
  const bins = new Map();
  for (let i = 1; i < points.length; i++) {
    const [f0, a] = points[i - 1],
      [f1, b] = points[i];
    const p0 = 10 ** (a / 10),
      p1 = 10 ** (b / 10);
    let left = f0,
      p = p0;
    for (let exp = Math.floor(Math.log10(f0)) + 1; left < f1; exp++) {
      const right = Math.min(f1, 10 ** exp);
      if (right <= left) continue;
      const ratio = (right - f0) / (f1 - f0);
      const q = (1 - ratio) * p0 + ratio * p1;
      if (!bins.has(exp)) bins.set(exp, { from: left, area: 0 });
      const bin = bins.get(exp);
      bin.to = right;
      bin.area += ((p + q) * (right - left)) / 2;
      left = right;
      p = q;
    }
  }
  const total = Array.from(bins.values()).reduce((s, b) => s + b.area, 0);
  return Array.from(bins.values(), (b) => ({ ...b, share: b.area / total }));
}
function temperatureSlope(carrier, budget, reserved, delta) {
  if (delta <= 0 || budget <= reserved || carrier <= 0) return null;
  return (budget - reserved) / (carrier * delta);
}
function readCSV(text) {
  const rows = text
    .trim()
    .split(/\r?\n/)
    .filter((line) => line.trim());
  if (/^offset_hz\s*,\s*(ssb_dbc_per_hz|l_dbc_per_hz)$/i.test(rows[0]))
    rows.shift();
  if (rows.length < 2 || rows.length > 20000) throw new Error("SIZE");
  return rows
    .map((line) => {
      const pair = line.split(",").map((v) => v.trim());
      if (
        pair.length !== 2 ||
        pair.some(
          (v) =>
            !/^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(v) ||
            !Number.isFinite(Number(v)),
        )
      )
        throw new Error("PAIR");
      return pair.map(Number);
    })
    .sort((a, b) => a[0] - b[0]);
}
if (typeof module !== "undefined")
  module.exports = {
    demoSpectrum,
    maskRows,
    contributions,
    temperatureSlope,
    readCSV,
  };
