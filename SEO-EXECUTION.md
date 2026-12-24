# SEO / GEO 执行记录（2026-12-24）

依据：上层目录 `DRO-SEO-GEO.zip`（`实施任务书.md`、`SEO效果记录.csv`、`AI引用抽查.csv`）。只处理 `dro-handbook`，未改动 PPLN、邮件记录和无关域名。

## 一、已完成的本地实现（已验证）

| 项目 | 文件 | 说明 |
|---|---|---|
| 路由表（单一事实来源） | `deploy/routes.json` | 4 组中英页面（8 个规范 URL）、别名主机清单、旧路径 301 清单；驱动 head、语言切换、内链校验与产物生成 |
| 构建与一致性校验 | `build.py` | 从路由表生成 `sitemap.xml`、`robots.txt`、`_redirects`，并校验 8 页 title/description/canonical/hreflang/lang-switch/内链 |
| 双语首页元数据 | `index.html`、`zh.html` | 建议的英文/中文 title、description、唯一绝对自引用 canonical、三个 hreflang、WebSite JSON-LD；保留原有 `#s1`–`#s11`、`#s6c`、三个计算器、询价模板与联系弹窗 |
| P0 站点产物 | `sitemap.xml`、`robots.txt`、`_redirects` | sitemap 列出 8 个主站 200 可索引页；robots 保留 Cloudflare 内容信号并追加 `Sitemap:`；`_redirects` 给出 301 路径规范化 |
| P1 双语计算器专题 | `phase-noise-calculator.html`、`zh/phase-noise-calculator.html` | 共享 `assets/site.js`；静态写出 −100 dBc/Hz 算例、公式、算法假设与验证清单（禁用 JS 可读）；载入示例/重置/计算/复制结果/复制测试条件；输入不上传 |
| P1 双语架构专题 | `dro-vs-pldro.html`、`zh/dro-vs-pldro.html` | 开篇直接回答「PLDRO 相噪不一定更低」；7 行对比表、两条决策路径、验收清单与一手资料链接 |
| P1 双语 10 GHz 专题 | `10ghz-dro.html`、`zh/10ghz-dro.html` | ±10 ppm、0.5 ppm/°C 可引用结论；明确标注为假设的最坏情况预算表（20+10+10+60 kHz → 0.3 ppm/°C）与 +13 dBm 功率预算 |
| 共享实现 | `assets/site.js` | 手册三个计算器与专题计算器共用 `DROCalc` 核心；加入输入校验（非正载频、非正/重复频偏、非数值、越界、<2 点）、乱序排序、复制按钮、联系弹窗 |
| 结构化数据与导航 | 6 个专题页 | 可见面包屑 + BreadcrumbList；计算器 WebApplication，两篇专题 Article；稳定小节 id 与「复制章节链接」按钮；实际更新日期 2026-12-24 与维护组织 |
| 域名规则清单 | `deploy/redirect-rules.md` | 已验证线上基线、待执行的主机/路径 301 规则、验收命令、抓取核查与回滚步骤 |
| 效果跟踪模板 | `tracking/SEO效果记录.csv`、`tracking/AI引用抽查.csv` | 原样保留任务书配套的发布前/28 天/56 天空白记录表 |

本地验证命令与结果：

```sh
python3 build.py        # VALIDATION OK: 8 canonical pages, routes.json ↔ head/links consistent
python3 tests/verify.py # VERIFY OK: 8 pages, anchors, metadata, sitemap/robots/redirects, calculator regressions
                        # JS OK: phi=0.0141351 t10=224.967fs t5=449.933fs
```

计算回归覆盖：10 GHz 平坦 −100 dBc/Hz（1 kHz–1 MHz）→ 0.0141351 rad / 224.97 fs（0.1% 内）；5 GHz → 449.93 fs；10 GHz × 5 ppm/°C × 20 °C = 1 MHz；理想 ×10 倍频 +20 dB；全部非法输入返回明确错误。

## 二、建议分两次发布

- **第一批（P0 + 双语计算器）**：`index.html`、`zh.html`、`phase-noise-calculator.html`、`zh/phase-noise-calculator.html`、`assets/site.js`、`sitemap.xml`（临时仅含 4 个 URL）、`robots.txt`、`_redirects`、宿主 301 规则。若只能做一个内容试验，优先计算器。
- **第二批（两个双语选型专题）**：`dro-vs-pldro.html`、`zh/dro-vs-pldro.html`、`10ghz-dro.html`、`zh/10ghz-dro.html`，并重新运行 `python3 build.py` 使 `sitemap.xml` 扩展到 8 个 URL。当前仓库已包含两批全部文件，`sitemap.xml` 为最终 8 URL 版本。

## 三、待执行项（需要 Cloudflare / DNS 管理权限或平台操作）

0. **确认部署触发**：推送 `72e929b` 后复测 `https://lowphasenoise.shop/` 仍为旧 `<title>`，`/phase-noise-calculator` 与 `/sitemap.xml` 仍为 404；需确认生产绑定的部署源（GitHub 分支、自动部署或手动部署）并触发一次新部署，随后按下方验收命令复测。
1. **主机规范化**：`deploy/redirect-rules.md` 中的 `www` 与五个副域名（含各自 `www`）及 `workers.dev` 301 规则；特别是五个副域名 `/zh?src=qa` 目前 404，需由 GoDaddy 或 Cloudflare Redirect Rules / Worker 处理（改仓库代码无法修复未到达 Worker 的请求）。
2. **307 → 301**：当前 `/index.html`、`/zh.html`、`/zh/` 返回 307；`_redirects` 已声明 301，上线后若平台默认 307 仍生效，需用 Cloudflare Redirect Rules 301 覆盖。
3. **站点地图与 robots 生效**：确认 `/sitemap.xml` 返回 200（当前 404），并确认对外 `/robots.txt` 合并后的最终内容含 `Sitemap: https://lowphasenoise.shop/sitemap.xml`。
4. **抓取与索引**：检查 `X-Robots-Tag`、meta robots、CDN 缓存、防火墙挑战；用真实抓取日志核实 Googlebot、Bingbot、OAI-SearchBot、PerplexityBot；在 GSC / Bing 提交 sitemap。勿按 UA 全站豁免防护，OAI-SearchBot 与 GPTBot 独立处理。
5. **Schema.org Validator**：对 6 个专题页与 2 个首页的 JSON-LD 做线上校验（本地已验证 JSON 语法与字段对应可见内容）。
6. **基线数据与 28/56 天跟踪**：按任务书导出发布前 28 天 GSC 数据填入 `tracking/SEO效果记录.csv`（新站无数据标记「无基线」），按固定检索词与 3 主题 × 3 平台 × 2 语言在新会话开启联网、不指定本站，填入 `tracking/AI引用抽查.csv`。平台不可用、未触发 AI 答案、已答但未引用本站需分开记录，不得编造结果。

## 四、验收与回滚

- 验收命令见 `deploy/redirect-rules.md`；除状态码外须核对正文语言、页面标题、canonical 唯一且自引用、hreflang 成对互指、8 页均可索引、旧锚点 `#s1`–`#s11` / `#s6c`、三个计算器、询价模板与联系弹窗可用（测试联系入口时无需发送邮件）。
- 出现主站不可达、循环、语言错误或计算结果超差时，先停用问题规则或回滚至 SEO 改动前基线提交 `575e7b3`，再复测。
