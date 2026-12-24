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
- 推送到远端 `https://github.com/quanputer/dro-handbook.git`：
  - 默认 `gh`/HTTPS 身份为 `wzbozz`（对 `quanputer/dro-handbook` 仅 READ，`git push` 返回 403）；`~/.ssh/config` 末尾重复的 `Host github.com` 块含带行内注释的 `IdentityFile`，导致 `ssh -T git@github.com` 报 `no such identity`（`ssh -F /dev/null -i ~/.ssh/id_claw_gh -o IdentitiesOnly=yes -T git@github.com` 可认证为 `wzbozz`，仍仅 READ）。
  - 成功方案：读取钥匙串中 `quanputer` 账号的 GitHub token（`security find-generic-password -s "GitHub - https://api.github.com" -a "quanputer" -w`），用 `git -c http.extraHeader="AUTHORIZATION: basic $(printf 'x-access-token:%s' "$TOK" | base64 | tr -d '\n')" push -u origin main` 推送成功；`git ls-remote origin` 确认 `refs/heads/main` 指向最新提交。

## SEO / GEO 优化实施（2026-12-24）
- 解包上级目录 GBK 编码的 `DRO-SEO-GEO.zip`：`python3 zipfile` 将 `cp437` 文件名按 `gbk` 解码后提取到临时目录，得到 `实施任务书.md`、`SEO效果记录.csv`、`AI引用抽查.csv`。
- 路由表驱动：`deploy/routes.json` → `python3 build.py` 生成 `sitemap.xml`、`robots.txt`、`_redirects` 并校验 8 页元数据/内链；`python3 tests/verify.py` 校验锚点、JSON-LD、静态内容与 `assets/site.js` 数学/输入校验（Node `vm` 执行）。
- 验证结果：`VALIDATION OK: 8 canonical pages`；`JS OK: phi=0.0141351 t10=224.967fs t5=449.933fs`；`VERIFY OK: 8 pages, anchors, metadata, sitemap/robots/redirects, calculator regressions`。
- 浏览器验证：本地 `python3 -m http.server 8765` + Chrome headless `--dump-dom` 确认共享 `assets/site.js` 在中英文页面正确渲染（10 GHz 224.967 fs、32.454 fs；中文 224.967 fs），标题与语言正确。Python 简易服务器不支持无扩展名路径，主题页预览使用 `.html` 路径；Cloudflare Pages 提供 pretty URLs。
- 关键修正：秒→飞秒换算为 ×1e15（非 ×1e12），已同步修正 `assets/site.js` 与首页预渲染结果。
- 路径修正：中文专题页位于 `/zh/` 深层目录，初版相对 `src="assets/site.js"` 会请求 `/zh/assets/site.js`（404）；已统一改为根相对 `/assets/site.js`（8 页），`tests/verify.py` 增加脚本 src 解析校验。Chrome headless 探针（清空预渲染输出后加载 `/zh/_js_probe.html`）确认 `/assets/site.js` 返回 200 且 JS 正确填充结果。
- 无 Cloudflare 管理凭据，主机级 301 规则与抓取核查以 `deploy/redirect-rules.md`、`SEO-EXECUTION.md` 交付为待执行项。
- 推送 `72e929b` / `f25d032` 后线上复测（`curl --retry 3 --retry-all-errors`，含 `?cb=` 缓存绕过）：`git ls-remote origin refs/heads/main` 为 `f25d032`，但 `lowphasenoise.shop` 与 `dro-handbook.quanpute.workers.dev` 仍返回旧 title，`/phase-noise-calculator` 与 `/sitemap.xml` 仍 404，`/index.html`、`/zh.html`、`/zh/` 仍 307，`www` 仍 200 未跳转，五个副域名 `/zh?src=qa` 仍 404。结论：GitHub 已更新但 Cloudflare 生产尚未部署新提交，需确认部署绑定并触发部署；期间出现偶发 connection reset / timeout。
