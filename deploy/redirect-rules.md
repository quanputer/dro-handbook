# 域名与路由规范化规则（待 Cloudflare / DNS 管理员执行）

检查日期：2026-12-24 ｜ 主站：`https://lowphasenoise.shop` ｜ 数据来源：上层目录 `DRO-SEO-GEO.zip/实施任务书.md` 与本次实测。

## 已验证的当前线上状态（2026-12-24）

| 检查项 | 实测结果 | 判定 |
|---|---|---|
| `https://lowphasenoise.shop/` 与 `/zh` | 200，自有域名 | 符合目标 |
| `www.lowphasenoise.shop/` 与 `/zh` | 200（未跳转，重复内容） | **待修复**：应 301 到主站 |
| 五个副域名 `/` | 301 一次到 `https://lowphasenoise.shop/` | 部分符合：路径丢失 |
| 五个副域名 `/zh?src=qa` | 404 | **待修复**：应 301 到 `https://lowphasenoise.shop/zh?src=qa` |
| `dro-handbook.quanpute.workers.dev/` 与 `/zh` | 200 | **待确认**：无依赖后 301 到主站；否则 canonical 指向主站并记录例外 |
| `/index.html`、`/zh.html`、`/zh/` | 307 → `/`、`/zh`、`/zh` | **待修复**：改为 301 |
| `/sitemap.xml` | 404 | 已在本仓库新增 `sitemap.xml`，部署后复测 |
| `/robots.txt` | 200，仅 Cloudflare 内容信号注释，无 `Sitemap:` | 已在本仓库新增合并版 `robots.txt`，需确认托管规则合并结果 |
| 主站不存在路径 | 404 | 符合目标（不得软 404） |

五个副域名：`lowphasenoise.store`、`low-phasenoise.store`、`low-phasenoise.shop`、`lowphasenoise.solutions`、`low-phasenoise.solutions`（及各自 `www`）。

## 待执行的域名规则（Cloudflare Redirect Rules 或已绑定 Worker）

对下表中的主机，仅对网页 `GET`/`HEAD` 做规范化；保持协议 HTTPS、完整路径与**完整查询串**（`$uri` / `request.url` 的 pathname+search）；一次 301，不产生循环；不使用 302/307。

| 源主机 | 目标 | 示例 |
|---|---|---|
| `www.lowphasenoise.shop` | `https://lowphasenoise.shop$uri` | `/zh?src=qa` → `https://lowphasenoise.shop/zh?src=qa` |
| `lowphasenoise.store`、`www.lowphasenoise.store`、`low-phasenoise.store`、`www.low-phasenoise.store`、`low-phasenoise.shop`、`www.low-phasenoise.shop`、`lowphasenoise.solutions`、`www.lowphasenoise.solutions`、`low-phasenoise.solutions`、`www.low-phasenoise.solutions` | `https://lowphasenoise.shop$uri` | `/zh?src=qa` → `https://lowphasenoise.shop/zh?src=qa` |
| `dro-handbook.quanpute.workers.dev` | `https://lowphasenoise.shop$uri`（确认无预览/接口/回调依赖后） | `/phase-noise-calculator` → `https://lowphasenoise.shop/phase-noise-calculator` |

实施前置核查：
1. 逐个确认当前是谁在接收 HTTP 转发：GoDaddy（核实其路径转发能力）还是 Cloudflare 代理。若请求从未到达 Worker，仅修改仓库代码无法修复副域名 `/zh`。
2. 若已在 Cloudflare 代理，用 Redirect Rules 动态拼接主站与原路径并勾选保留查询串，或在已绑定的 Worker 路由中统一处理。
3. 检查静态资源是否在 Worker 之前被直接返回；若需改 NS，先备份 DNS 记录并单独列出迁移方案，避免影响邮件。
4. 确认 `www` 与所有副域名的 HTTPS 证书有效；检查 HTTP→HTTPS 一次跳转，不产生循环。

## 路径规则（本仓库 `_redirects` + 必要时 Cloudflare Redirect Rules 301）

`_redirects` 已覆盖以下路径，均要求 301 且一次到位：

```
/index.html  /  301
/zh.html  /zh  301
/zh/  /zh  301
/phase-noise-calculator.html  /phase-noise-calculator  301
/phase-noise-calculator/  /phase-noise-calculator  301
/zh/phase-noise-calculator.html  /zh/phase-noise-calculator  301
/zh/phase-noise-calculator/  /zh/phase-noise-calculator  301
/dro-vs-pldro.html  /dro-vs-pldro  301
/dro-vs-pldro/  /dro-vs-pldro  301
/zh/dro-vs-pldro.html  /zh/dro-vs-pldro  301
/zh/dro-vs-pldro/  /zh/dro-vs-pldro  301
/10ghz-dro.html  /10ghz-dro  301
/10ghz-dro/  /10ghz-dro  301
/zh/10ghz-dro.html  /zh/10ghz-dro  301
/zh/10ghz-dro/  /zh/10ghz-dro  301
```

若部署到 Cloudflare Pages 后 `.html` / 尾部斜杠仍由平台默认返回 307（而非本 `_redirects` 的 301），以 Cloudflare Redirect Rules（状态 301，表达式 `http.request.uri.path eq "/index.html"` 等）覆盖并复测。片段（`#s9`）由浏览器在跳转后保留，服务端不处理。

## 发布验收命令（上线前后各保存一份）

```sh
for host in lowphasenoise.shop www.lowphasenoise.shop lowphasenoise.store low-phasenoise.store low-phasenoise.shop lowphasenoise.solutions low-phasenoise.solutions dro-handbook.quanpute.workers.dev; do
  curl -sS -o /dev/null -w '%{http_code} %{redirect_url}\n' "https://$host/zh?src=qa"
  curl -sSL --max-redirs 4 -o /dev/null -w '%{http_code} %{num_redirects} %{url_effective}\n' "https://$host/zh?src=qa"
done
curl -sS https://lowphasenoise.shop/robots.txt
curl -fsS https://lowphasenoise.shop/sitemap.xml
```

扩展验收：各域名 `www`、HTTP、首页、嵌套中文专题（`/zh/phase-noise-calculator` 等）、旧 HTML 路径、随机不存在路径；核对响应正文语言与页面标题，不能只看 200。主站规范页零跳转，别名目标一跳，反例最终 404。

## 抓取与索引待核查

- 检查响应头 `X-Robots-Tag`、meta robots、正文渲染、CDN 缓存与防火墙挑战；用真实抓取日志核实 Googlebot、Bingbot、OAI-SearchBot、PerplexityBot 可读取公开正文（仅伪造 UA 得到 200 不算证明）。
- 不按 UA 全站豁免防护；OAI-SearchBot（搜索）与 GPTBot（训练）独立处理，保持原有训练授权与内容使用策略。
- 在 Google Search Console 与 Bing Webmaster Tools 提交 `https://lowphasenoise.shop/sitemap.xml`，逐页检查发现、抓取、索引与 Google 所选规范页。

## 回滚

当前规则集仅做规范化与新增页面，不改业务接口。若出现主站不可达、循环跳转、语言错误或计算超差：先停用最近添加的单条 Redirect Rule / `_redirects` 条目或回滚至保存的部署版本（提交 `575e7b3` 为 SEO 改动前基线），再按上方命令复测。
