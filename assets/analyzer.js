(() => {
  const { $, t, plot, setup, report } = Lab;
  const n = (id) => $(id).valueAsNumber;
  const hz = (f) =>
    f >= 1e6
      ? +(f / 1e6).toPrecision(4) + " MHz"
      : f >= 1e3
        ? +(f / 1e3).toPrecision(4) + " kHz"
        : +f.toPrecision(4) + " Hz";
  const put = (id, text) => ($(id).textContent = text);
  const pairText = (rows) => rows.map((row) => row.join(",")).join("\n");
  const masks = () =>
    Array.from({ length: 5 }, (_, i) => [10 ** (i + 2), n("mask" + i)]);
  const limitsOK = () => !$("settings").querySelector(":invalid");
  function analysis() {
    const source = $("source").value;
    const custom = source === "input";
    $("loop-controls").hidden = source !== "pll";
    put("corner-value", hz(10 ** n("corner")));
    put("shift-value", n("shift") + " dB");
    const carrier = custom ? n("tc-f0") : 10,
      low = custom ? n("tc-f1") : 100,
      high = custom ? n("tc-f2") : 1e6;
    const input = custom
      ? $("tc-data").value
      : pairText(demoSpectrum(source === "pll", 10 ** n("corner"), n("shift")));
    const result = DROCalc.integrateJitter(carrier, low, high, input);
    put(
      "source-label",
      $("source").selectedOptions[0].textContent +
        (result.error
          ? ""
          : " · " + carrier + " GHz · " + hz(low) + " – " + hz(high)),
    );
    if (
      !limitsOK() ||
      result.error ||
      !Number.isFinite(result.tSec * 1e15) ||
      result.tSec <= 0
    ) {
      $("analysis").hidden = true;
      put(
        "analysis-error",
        result.error
          ? DROCalc.errorMessage(result)
          : t(
              "Check the budget, limits and input range.",
              "请检查预算、相噪上限及输入范围。",
            ),
      );
      put("architecture", "");
      report("");
      return;
    }
    $("analysis").hidden = false;
    put("analysis-error", "");
    const jitter = result.tSec * 1e15,
      rows = maskRows(result.points, masks());
    const missing = rows.some((x) => x.margin === null);
    const worst = rows
      .filter((x) => x.margin !== null)
      .sort((a, b) => a.margin - b.margin)[0];
    const fail = worst && worst.margin < 0;
    put("rms", +jitter.toPrecision(4) + " fs");
    put(
      "worst",
      worst
        ? (worst.margin >= 0 ? "+" : "") + worst.margin.toFixed(2) + " dB"
        : "—",
    );
    put(
      "verdict",
      (jitter > n("budget")
        ? t("Over jitter budget", "抖动超预算")
        : t("Within jitter budget", "抖动符合预算")) +
        " · " +
        (fail
          ? hz(worst.f) + t(" fails", " 超标")
          : missing
            ? t("Cannot verify all limits", "无法判断全部指标")
            : t("All five samples pass", "五点均达标")) +
        (missing ? t(" · Missing samples", " · 缺少频偏点") : ""),
    );
    $("verdict").classList.toggle(
      "warning",
      Boolean(fail || missing || jitter > n("budget")),
    );
    const series = result.points.map(([x, y]) => [Math.log10(x), y]);
    const xs = [Math.min(series[0][0], 2), Math.max(series.at(-1)[0], 6)];
    const ys = series.map((p) => p[1]).concat(rows.map((r) => r.limit));
    const min = Math.floor((Math.min(...ys) - 3) / 10) * 10,
      max = Math.ceil((Math.max(...ys) + 3) / 10) * 10;
    const lo = Math.ceil(xs[0]),
      hi = Math.floor(xs[1]);
    const step = Math.max(1, Math.ceil((hi - lo) / 5));
    const ticks = [];
    for (let x = lo; x <= hi; x += step)
      ticks.push([
        x,
        { 2: "100", 3: "1k", 4: "10k", 5: "100k", 6: "1M" }[x] || "1e" + x,
      ]);
    plot($("spectrum"), {
      xmin: xs[0],
      xmax: xs[1],
      ymin: min,
      ymax: max,
      xs: ticks,
      ys: Array.from({ length: 6 }, (_, i) => min + (i * (max - min)) / 5),
      xTitle: t("Offset / Hz", "频偏 / Hz"),
      yTitle: "SSB / dBc/Hz",
      series: [series, rows.map((r, i) => [i + 2, r.limit])],
      dots: rows
        .filter((r) => r.margin !== null)
        .map((r) => [Math.log10(r.f), r.value, r.margin < 0]),
    });
    $("spectrum").setAttribute("aria-label", $("verdict").textContent);
    $("mask-table").replaceChildren();
    for (const row of rows) {
      const tr = $("mask-table").insertRow();
      if (row.margin !== null && row.margin < 0) tr.className = "warning";
      for (const text of [
        hz(row.f),
        row.value?.toFixed(2) ?? "—",
        row.limit,
        row.margin?.toFixed(2) ?? "—",
      ])
        tr.insertCell().textContent = text;
    }
    $("bands").replaceChildren();
    for (const { from, to, share } of contributions(result.points)) {
      const div = document.createElement("div"),
        bar = document.createElement("progress"),
        label = document.createElement("span");
      div.textContent = hz(from) + " – " + hz(to);
      bar.value = share;
      bar.setAttribute("aria-label", div.textContent);
      label.textContent = (100 * share).toFixed(1) + "%";
      div.append(bar, label);
      $("bands").append(div);
    }
    $("download").onclick = () => {
      const link = document.createElement("a");
      const csv =
        "offset_Hz,output_dBc_per_Hz,limit_dBc_per_Hz,margin_dB\n" +
        pairText(rows.map((r) => [r.f, r.value, r.limit, r.margin]));
      link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
      link.download = custom ? "comparison.csv" : "synthetic-comparison.csv";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    };
    if ($("rf-settings").querySelector(":invalid")) {
      report("");
      put(
        "architecture",
        t("Check frequency budget fields.", "请检查频率预算输入。"),
      );
      return;
    }
    const slope = temperatureSlope(
      carrier,
      n("tolerance"),
      n("reserved"),
      n("excursion"),
    );
    const route =
      $("sync").value === "no"
        ? t(
            "Evaluate free-running drift and aging.",
            "评估自由振荡全温频漂及老化。",
          )
        : n("reference") > 0
          ? t(
              "Evaluate PLDRO. Check reference noise, lock time and loss of lock.",
              "评估 PLDRO，核对参考相噪、锁定时间及失锁行为。",
            )
          : t(
              "Specify a reference for synchronization.",
              "同步需先确认参考源。",
            );
    const drift =
      slope === null
        ? n("reserved") >= n("tolerance")
          ? t("No drift allowance remains.", "温漂预算已用尽。")
          : t(
              "Set a nonzero excursion to estimate slope.",
              "温差为零，无法估算斜率。",
            )
        : t("Linear slope ceiling ≈ ", "线性等效上限约 ") +
          Number(slope.toPrecision(4)) +
          " ppm/°C";
    put("architecture", route + " " + drift);
    report(
      [
        carrier +
          " GHz · " +
          $("sync").selectedOptions[0].textContent +
          " · " +
          t("Reference", "参考源") +
          " " +
          ($("reference").value || "TBD") +
          " MHz · " +
          ($("output-power").value || "TBD") +
          " dBm",
        "SSB (dBc/Hz) · " +
          rows.map((r) => hz(r.f) + " ≤ " + r.limit).join(", "),
        "RMS ≤ " +
          n("budget") +
          " fs (" +
          low +
          " – " +
          high +
          " Hz) · " +
          t("Specify spurs separately.", "杂散单独约定。"),
        "±" +
          n("tolerance") +
          " kHz · " +
          t("Reserve", "预留") +
          " " +
          n("reserved") +
          " kHz · |ΔT| ≤ " +
          n("excursion") +
          " °C",
        route,
        drift,
      ].join("\n"),
    );
  }
  $("csv").onchange = async () => {
    const file = $("csv").files[0];
    if (!file) return;
    try {
      if (file.size > 1e6) throw new Error("SIZE");
      const rows = readCSV(await file.text()),
        data = pairText(rows);
      const lo = rows[0][0],
        hi = rows.at(-1)[0];
      const check = DROCalc.integrateJitter(10, lo, hi, data);
      if (check.error) throw new Error("BAD_DATA");
      $("tc-data").value = data;
      $("tc-f1").value = lo;
      $("tc-f2").value = hi;
      $("source").value = "input";
      document.querySelector('[data-tc-action="compute"]').click();
      put(
        "file-status",
        t("Imported samples • ", "导入采样点数 · ") + rows.length,
      );
      analysis();
    } catch {
      put(
        "file-status",
        t(
          "Import failed. Check units, format, size and duplicate offsets. Previous data retained.",
          "导入失败，请核对单位、格式、大小及重复频偏。已保留原数据。",
        ),
      );
    } finally {
      $("csv").value = "";
    }
  };
  setup();
  for (const id of ["settings", "rf-settings"])
    $(id).addEventListener("input", analysis);
  $("tc-calc").addEventListener("input", () => {
    $("source").value = "input";
    analysis();
  });
  $("tc-calc").addEventListener("click", (event) => {
    if (
      ["compute", "load-example", "reset"].includes(
        event.target.dataset.tcAction,
      )
    ) {
      $("source").value = "input";
      analysis();
    }
  });
  window.addEventListener("resize", analysis);
  analysis();
})();
