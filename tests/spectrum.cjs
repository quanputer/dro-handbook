const assert = require("node:assert/strict");
require("../assets/site.js");
const {
  demoSpectrum,
  maskRows,
  readCSV,
  contributions,
  temperatureSlope,
} = require("../assets/spectrum.js");
const limits = [-72, -95, -117, -137, -150].map((v, i) => [10 ** (i + 2), v]);
for (const locked of [true, false]) {
  const points = demoSpectrum(locked, 1e4, 0);
  const r = DROCalc.integrateJitter(
    10,
    100,
    1e6,
    points.map((p) => p.join(",")).join("\n"),
  );
  assert.equal((r.tSec * 1e15).toFixed(1), locked ? "44.0" : "44.2");
  assert.equal(
    Math.min(...maskRows(points, limits).map((x) => x.margin)).toFixed(2),
    locked ? "-9.16" : "1.00",
  );
  const bins = contributions(points);
  assert.equal(bins.length, 4);
  assert.ok(
    Math.abs(bins.reduce((s, b) => s + b.area, 0) * 2 - r.phi ** 2) < 1e-13,
  );
}
assert.equal(temperatureSlope(10, 100, 40, 20), 0.3);
assert.equal(temperatureSlope(10, 100, 40, 0), null);
assert.equal(temperatureSlope(10, 100, 100, 20), null);
const data = readCSV("offset_Hz,ssb_dBc_per_Hz\r\n10000,-100\n100,-100");
assert.equal(maskRows(data, limits)[1].margin, null);
assert.ok(Math.abs(contributions(data)[0].share - 1 / 11) < 1e-12);
assert.throws(() => readCSV("100,2\n1000,X"));
assert.throws(() => readCSV("100,2\n1000,3,4"));
for (const bad of ["100,-70\n500,-80", "500,-80\n1000,-90"])
  assert.equal(
    DROCalc.integrateJitter(10, 100, 1000, bad).error,
    "MISSING_ENDPOINT",
  );
console.log("Spectrum tests passed");
