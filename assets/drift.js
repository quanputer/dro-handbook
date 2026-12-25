(() => {
  const { $, t, plot } = Lab;
  let series;
  function draw() {
    if (!series) return;
    const limit = $("tolerance").valueAsNumber;
    $("drift-view").hidden = !$("tolerance").checkValidity();
    if ($("drift-view").hidden) return;
    const xmin = series[0][0],
      xmax = series.at(-1)[0];
    const worst = series.reduce((a, b) =>
      Math.abs(a[1]) > Math.abs(b[1]) ? a : b,
    );
    const margin = limit - Math.abs(worst[1]);
    const ymax = Math.max(limit, Math.abs(worst[1])) * 1.15;
    plot($("drift-chart"), {
      xmin,
      xmax,
      ymin: -ymax,
      ymax,
      xTitle: "T / °C",
      yTitle: "Δf / kHz",
      xs: [xmin, (xmin + xmax) / 2, xmax].map((v) => [v, +v.toFixed(3)]),
      ys: [-limit, 0, limit],
      series: [
        series,
        [
          [xmin, limit],
          [xmax, limit],
        ],
        [
          [xmin, -limit],
          [xmax, -limit],
        ],
      ],
      dots: series.map(([x, y]) => [x, y, Math.abs(y) > limit]),
    });
    $("drift-result").textContent =
      t("Largest absolute error", "最大绝对频差") +
      " " +
      Math.abs(worst[1]) +
      " kHz @ " +
      worst[0] +
      " °C · " +
      t("Margin", "余量") +
      " " +
      Number(margin.toPrecision(5)) +
      " kHz";
    $("drift-result").classList.toggle("warning", margin < 0);
    $("drift-chart").setAttribute("aria-label", $("drift-result").textContent);
    $("samples").textContent = series
      .map((p) => p.join(" °C → ") + " kHz")
      .join(" · ");
  }
  $("drift-file").onchange = async (event) => {
    const input = event.target,
      file = input.files[0];
    if (!file) return;
    try {
      if (file.size > 1e6) throw Error();
      const lines = (await file.text()).trim().split(/\r?\n/);
      if (lines.shift().trim() !== "temperature_C,error_kHz") throw Error();
      const rows = readCSV(lines.join("\n"));
      if (
        rows.some(
          ([temp, err], i) =>
            temp < -273.15 ||
            temp > 5000 ||
            Math.abs(err) > 1e9 ||
            rows[i - 1]?.[0] === temp,
        )
      )
        throw Error();
      series = rows;
      $("drift-error").textContent = "";
      draw();
    } catch {
      series = null;
      $("drift-view").hidden = true;
      $("drift-error").textContent = t(
        "Check the header and provide at least two distinct temperature samples.",
        "检查表头并提供至少两个不同的温度采样点。",
      );
    } finally {
      input.value = "";
    }
  };
  $("tolerance").addEventListener("input", draw);
  $("drift-box").ontoggle = draw;
  window.addEventListener("resize", draw);
})();
