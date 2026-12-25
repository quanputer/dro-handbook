(() => {
  const { $, t, animate } = Lab;
  let phase = 0,
    locked = true;
  function draw() {
    $("loop").classList.toggle("free", !locked);
    $("locked").setAttribute("aria-pressed", locked);
    $("free").setAttribute("aria-pressed", !locked);
    const nodes = $("loop").querySelectorAll("b");
    const path = locked ? [0, 1, 4, 5, 4, 3, 1, 4, 2] : [4, 5, 4, 2];
    nodes.forEach((node, i) =>
      node.classList.toggle("lit", i === path[phase % path.length]),
    );
    $("explain").textContent = locked
      ? t(
          "The divided output is compared with the reference. Inside the loop bandwidth, reference noise can dominate.",
          "输出分频后与参考源比较。环路带宽内，参考源噪声可能主导输出。",
        )
      : t(
          "The resonator selects the frequency and the active circuit supplies gain. No external reference is connected.",
          "谐振器选频，有源电路补偿损耗。外部参考路径断开。",
        );
  }
  for (const id of ["locked", "free"])
    $(id).onclick = () => {
      locked = id === "locked";
      phase = 0;
      draw();
    };
  draw();
  animate(() => {
    phase++;
    draw();
  });
})();
