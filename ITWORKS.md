# IT Works — 已验证命令与配置

## 项目约定
- 工程根目录：`/Users/wangzhengbo/development/dro-handbook`（git 仓库）。
- 版式基线：`template.html`（单文件自包含 HTML、内联 CSS/JS、左侧 sticky 目录、`.tbl` / `.note` / `.eq` / `.grid` / `.card` / `figure` / `ol.steps`、语言切换、联系弹窗）。
- 双语文件：`index.html`（英文，默认）、`zh.html`（中文），通过 `hreflang` 与 `.lang-switch` 互链；两文件使用完全相同的 section id（`s1`–`s11` 及 `s2a`…`s6c`），便于对照维护。
- 图标资源：`template.html` 引用的 `logo.png` / `favicon.ico` 等未随仓库提供，已用内联 SVG 站点标识替代并移除缺失的图标链接，避免断图。
- 联系邮箱：`quanpute@gmail.com`（与 `template.html` 默认收件邮箱一致；页脚、弹窗表单 `data-email` 和 fallback 链接均已同步）。

## 已执行且成功的命令
- 获取 Wikipedia 原文与公式：
  - `webfetch https://en.wikipedia.org/wiki/Dielectric_resonator`（markdown）
  - `webfetch https://en.wikipedia.org/w/index.php?title=Dielectric_resonator&action=raw`（text），确认 TE01n 近似式 `f_GHz = 34/(a*sqrt(epsilon_r))*(a/L+3.45)`，适用 `0.5 < a/L < 2`、`30 < epsilon_r < 50`。
- 结构与锚点校验（Python `html.parser` + 正则）：两文件均为 20 个 section/子锚点，29 条内部链接全部命中，`{{` 占位符 0 个，7 张表每行列数一致，3 个 `.calc` 块、3 张内联 SVG 图。
- JS 语法校验：`node --check` 对 `index.html`、`zh.html` 的内联脚本均通过（OK）。
- 相噪积分默认值核对：默认四点 (1000,-95)、(10000,-110)、(100000,-125)、(1000000,-140) dBc/Hz，f0=10 GHz，线性频偏梯形积分得 σ_φ = 2.039e-3 rad、σ_t = 0.032 fs。
- 在 Chrome 中打开双语文档：`open -a "Google Chrome" /Users/wangzhengbo/development/dro-handbook/index.html /Users/wangzhengbo/development/dro-handbook/zh.html`；用 `osascript -e 'tell application "Google Chrome" to get URL of tabs of front window'` 确认两个 `file://` 标签页已加载。
