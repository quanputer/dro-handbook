# Prompt History

## 2026-12-23 — Entry 1

建议把网站定位为「微波介质谐振器与低相噪频率源选型指南」，而不是只做 DRO 产品介绍。用两个入口服务不同读者：**DR** 是无源介质谐振器，适合从陶瓷、模式、安装和耦合开始选；**DRO** 是用 DR 定频的有源微波振荡器，适合从输出频率、相位噪声、温漂和同步要求开始选。需要锁定外部基准的用户，再进入 **PLDRO** 专区。 [onlinelibrary.wiley](https://onlinelibrary.wiley.com/doi/pdf/10.1002/047134608X.W4906)

下面先给出网站目录，再按目录提供可直接作为首版页面的正文、参数表、选型案例和询价模板。

## 一、网站内容目录

| 一级栏目 | 二级页面 | 读者在这里解决什么问题 |
|---|---|---|
| 1. 首页 `/` | DR 与 DRO 的区别；两条选型入口 | 我需要买陶瓷谐振块，还是买可直接通电的微波源？ |
| 2. DR 技术 `/dr` | 工作原理；材料与 \(Q\)；TE/TEM 模式；安装与耦合 | 如何把材料参数转换成装机频率、损耗和温漂？ |
| 3. DRO 技术 `/dro` | 起振原理；自由振荡、温补、电调；PLDRO | 为什么有的型号相噪很低，却不能直接替代频率合成器？ |
| 4. 应用 `/applications` | 通信本振；微波测试；量子测控；滤波器；材料测量 | 不同应用应该优先看哪些规格？ |
| 5. 选型指南 `/selection` | 架构决策树；规格解读；10 GHz 算例 | 如何从系统指标倒推出采购要求？ |
| 6. 器件与供应商 `/products` | 无源 DR；自由振荡 DRO；PLDRO；参数筛选 | 有哪些可询价的产品线？哪些规格不能横向直接比较？ |
| 7. 测量与验收 `/testing` | VNA 测 DR；相噪与杂散；温漂；锁定验收 | 如何验证样品符合规格，而不只是复现一张典型曲线？ |
| 8. 工程资源 `/resources` | 计算器；询价模板；常见误区 | 如何快速估算并生成一份供应商能报价的规格书？ |

首版建议让首页的两个按钮分别进入「选无源 DR」与「选微波源」，而不是让用户先读完原理。参数表里把「典型值」「保证值」「测试条件」「数据手册版本」做成独立字段，尤其不要把产品系列的覆盖范围当成单台设备的调谐范围。 [nardamiteq](https://www.nardamiteq.com/docs/D296.PDF)

## 1. 首页｜从陶瓷谐振器到低相噪微波源

介质谐振器是一种利用低损耗介质材料储存微波电磁能量的无源器件。它可以作为振荡器的定频元件，也可以用于滤波器、介质谐振天线和材料测量。介质谐振振荡器则把谐振器与有源器件、耦合结构和输出网络组合起来，持续产生微波信号。 [onlinelibrary.wiley](https://onlinelibrary.wiley.com/doi/pdf/10.1002/047134608X.W4906)

- 选无源 DR：适合自研振荡器、滤波器、双工器或介电材料测试夹具。先明确目标模式、装机频率、\(Q\)、温漂和安装方式。 [onlinelibrary.wiley](https://onlinelibrary.wiley.com/doi/pdf/10.1002/047134608X.W4906)
- 选 DRO 模块：适合需要固定或窄范围调谐微波载波的系统。先明确输出频率、功率、相噪曲线、负载牵引和环境条件。 [nardamiteq](https://www.nardamiteq.com/docs/C-38_DRO.PDF)
- 选 PLDRO：适合既需要固定微波载波，又需要锁到外部基准或与其他设备共用频率基准的系统。除了相噪，还要检查基准输入条件、锁定时间、失锁行为和相位重复性。 [nardamiteq](https://www.nardamiteq.com/docs/D296.PDF)

## 2. DR 技术｜材料、模式和装机性能

### 陶瓷块为什么能定频？

典型 DR 是高介电常数、低损耗的圆柱或圆盘陶瓷。电磁场主要集中在介质内部，但也延伸到外部：外部场让微带线或耦合环能与谐振器交换能量，也让外壳、支撑件、胶层和调谐螺钉影响装机结果。因此，采购时不能只写「10 GHz 陶瓷块」；还应写清楚该频率是在哪种模式、夹具和安装条件下定义的。 [onlinelibrary.wiley](https://onlinelibrary.wiley.com/doi/pdf/10.1002/047134608X.W4906)

| 参数 | 含义 | 选型时怎么用 |
|---|---|---|
| 相对介电常数 \(\varepsilon_r\) | 材料的介电参数 | 模式与几何比例相近时，较高 \(\varepsilon_r\) 通常有利于缩小器件；不要据此推断损耗一定更低。 [mwrf](https://www.mwrf.com/technologies/components/article/21846398/6-types-of-resonators-used-across-the-rf-microwave-universe) |
| 无载 \(Q_0\) | 不计测量端口外耦合时，谐振结构的品质因数；仍可包含介质、导体与辐射等损耗 | 比较时要求频点、夹具和提取方法一致。材料损耗对应的 \(Q\) 和装机 \(Q_0\) 不应混用。 [onlinelibrary.wiley](https://onlinelibrary.wiley.com/doi/pdf/10.1002/047134608X.W4906) |
| 有载 \(Q_L\) | 谐振器连接实际输入、输出耦合后表现出的品质因数 | 耦合更强不等于振荡器表现更好：它能提高能量交换，也会降低 \(Q_L\)。 [apps.dtic](https://apps.dtic.mil/sti/tr/pdf/ADA507141.pdf) |
| \(Q\times f\) | 品质因数与频率的乘积，材料目录常用的比较指标 | 先核对单位、测试频率和定义。若明确为 \(150{,}000\ \mathrm{GHz}\)，且对应 10 GHz 测试，则该条件下 \(Q=15{,}000\)；不是整机保证值。 [mcv-microwave](https://mcv-microwave.com/ceramic-components/dielectric-resonators-te-mode/) |
| \(\tau_f\) | 谐振频率温度系数，常以 ppm/°C 表示 | 要求供应商说明温区、夹具以及是平均斜率还是其他口径。陶瓷的 \(\tau_f\) 不等于振荡器整机温漂。 [nardamiteq](https://www.nardamiteq.com/docs/C-38_DRO.PDF) |

### TE 模式圆盘和 TEM 同轴器件怎么选？

- TE\(_{01\delta}\) 模式圆盘：适合高 \(Q\) 的微波定频或滤波。设计时除了目标模频率，还要检查邻近模、腔体尺寸、支撑方案和耦合位置。 [apps.dtic](https://apps.dtic.mil/sti/tr/pdf/ADA507141.pdf)
- TEM 同轴介质谐振器：适合需要同轴结构或易于电路集成的滤波设计。MCV 的公开产品线覆盖 150 MHz–10 GHz；这是该厂产品线范围，不是 TEM 器件的普遍工作边界。 [mcv-microwave](https://mcv-microwave.com/ceramic-components/dielectric-resonators-tem-mode/)

## 3. DRO 技术｜从自由振荡到外参考锁定

DRO 中，DR 提供频率选择性，有源器件补偿损耗。在反馈式设计中，目标频率附近需要满足起振所需的环路增益和相位条件；振幅增大后，电路非线性使它进入稳态。振荡频率因此取决于装机谐振器及有源电路的共同作用，不能只靠裸陶瓷的标称频率确定。 [onlinelibrary.wiley](https://onlinelibrary.wiley.com/doi/pdf/10.1002/047134608X.W4906)

| 架构 | 适合什么需求 | 主要限制 |
|---|---|---|
| 固定频率自由振荡 DRO | 固定本振，不要求锁外部基准 | 绝对频率随温度、时间、供电和负载变化；机械微调不等于运行中可编程。 [nardamiteq](https://www.nardamiteq.com/docs/C-38_DRO.PDF) |
| 温补 DRO（TCDRO） | 仍想独立运行，但要压低温漂 | 温补不等于锁定；要分别确认全温频差与老化。 [nardamiteq](https://www.nardamiteq.com/docs/MITEQ_FreqSource_c38.pdf) |
| 电调 DRO | 需要小范围校频，或者自建锁相环 | 关注全温调谐余量、调谐灵敏度 \(K_v=df/dV\) 和调谐电压噪声，而不只看室温调谐范围。 [nardamiteq](https://www.nardamiteq.com/docs/C38DROS.PDF) |
| PLDRO | 需要固定微波输出、外基准同步或更高长期频率稳定性 | 环路内外由不同噪声源主导；还要验收参考杂散、锁定状态和失锁恢复。 [nardamiteq](https://www.nardamiteq.com/docs/D296.PDF) |
| 可编程 PLL/VCO 合成器 | 需要多频点、扫频、跳频或快速切换 | 要在完整频段比较相噪、杂散和稳定时间，不能用某个最佳频点代表全频段。 [analog](https://www.analog.com/en/resources/analog-dialogue/articles/phase-locked-loop-pll-fundamentals.html) |

PLDRO 不会在所有频偏上都优于自由振荡 DRO。通常，靠近载波且在环路带宽内，参考源与锁相环电路的噪声更重要；远离载波、在环路带宽外，振荡器本身的噪声更重要。输出端的缓冲器、倍频器和其他电路也会改变最终结果。判断优劣应使用实际参考源下的整条输出相噪曲线，而不是只比较 10 kHz 一个点。 [nardamiteq](https://www.nardamiteq.com/docs/D296.PDF)

## 4. 应用｜每个场景先看什么

| 应用 | 可考虑的器件或架构 | 首要选型指标 |
|---|---|---|
| 通信接收机与固定变频本振 | 固定 DRO；需要系统频率同步时选 PLDRO | 按接收机的阻塞和频率规划，检查相关频偏处的相噪、杂散、谐波和本振功率。 [nardamiteq](https://www.nardamiteq.com/docs/C-38_DRO.PDF) |
| 微波测试平台与参考本振 | 固定 PLDRO；需要扫频时比较可编程合成器 | 确认基准兼容性、相噪、杂散，以及频率切换或重锁后多久达到可用状态。 [nardamiteq](https://www.nardamiteq.com/docs/D296.PDF) |
| 量子测控与相干读出 | 固定低噪 LO 加 IQ 调制或数字中频；需要跨设备同步时考虑外参考锁定 | 从实验序列反推相噪频偏与积分带宽；若实验依赖绝对相位，要单独测量触发、掉电重启和重新锁定后的相位重复性。共用 10 MHz 基准不能替代这项测试。 [nardamiteq](https://www.nardamiteq.com/docs/D296.PDF) |
| 微波滤波器、双工器与合路器 | TE 或 TEM 无源 DR | 先定中心频率、带宽、插损、抑制度与功率，再定 \(Q_0\)、装机频偏和杂模间隔；不采购 DRO 模块。 [onlinelibrary.wiley](https://onlinelibrary.wiley.com/doi/epdf/10.1002/9781119208549.ch16) |
| 介电材料表征 | TE\(_{01\delta}\) 测量腔与 VNA | 用受控夹具测频率与 \(Q\)，再提取介电常数、损耗或温度系数；记录样品几何和温度条件。 [onlinelibrary.wiley](https://onlinelibrary.wiley.com/doi/pdf/10.1002/047134608X.W4906) |

量子测控页值得加一张具体的系统图：`公共参考 → 微波 LO 与数字时钟 → IQ/中频链路 → 控制或读出端口`。把「频率同源」「通道间相位可校准」「重启后相位可重复」分成三项验收，而不是只给出一句「支持外部参考」。 [nardamiteq](https://www.nardamiteq.com/docs/D296.PDF)

## 5. 选型指南｜把系统要求变成可验收规格

### 先选架构，再筛型号

1. 如果采购件只负责谐振，不应自行输出信号，选 DR；如果需要通电后直接输出微波，选振荡器模块。 [onlinelibrary.wiley](https://onlinelibrary.wiley.com/doi/pdf/10.1002/047134608X.W4906)
2. 如果要宽范围扫频、快速跳频或多个预设频点，先比较可编程合成器；不要把 DRO 的机械微调范围当成工作频带。 [nardamiteq](https://www.nardamiteq.com/docs/C-38_DRO.PDF)
3. 如果只要固定频点、不要求对外同步，先用频率预算判断自由振荡 DRO 是否够用；超标再比较温补和锁相方案。 [nardamiteq](https://www.nardamiteq.com/docs/D296.PDF)
4. 如果必须锁公共参考，先核对参考频率、输入功率、参考源相噪和锁定告警，再按系统相关频偏筛选相噪。 [nardamiteq](https://www.nardamiteq.com/docs/D296.PDF)

### 规格表最容易读错的几项

| 指标 | 正确读法 |
|---|---|
| 相位噪声 \(L(f)\)，dBc/Hz | 是距载波偏移 \(f\) 处的单边带噪声密度。用相同载波频率、频偏、参考条件和测试口径比较；建议要求曲线和多个保证点。 [nardamiteq](https://www.nardamiteq.com/docs/D296.PDF) |
| 杂散、谐波，dBc | 是离散谱线相对载波的功率，不是每赫兹噪声密度。参考杂散、谐波和其他离散杂散宜分开验收。 [nardamiteq](https://www.nardamiteq.com/docs/C-38_DRO.PDF) |
| Pushing，kHz/V | 供电变化导致的频移；不要与有意改变频率的调谐端灵敏度 \(K_v\) 混淆。 [nardamiteq](https://www.nardamiteq.com/docs/C-38_DRO.PDF) |
| Pulling，kHz 或 MHz | 输出负载失配导致的频率牵引。规格要有驻波比（VSWR）、反射相位扫描条件及峰峰值口径。 [nardamiteq](https://www.nardamiteq.com/docs/D210B.PDF) |
| 温漂、初始准确度、老化 | 是不同误差项。温漂应核对温区、是否包含非线性与回差；初始误差应注明校准温度；老化应注明时间与预热条件。 [nardamiteq](https://www.nardamiteq.com/docs/D210B.PDF) |

### 案例：10 GHz 固定本振，全温频差预算 ±100 kHz

先看自由振荡方案。以 Narda-MITEQ 标准 DRO 目录中的 \(5\ \mathrm{ppm}/^\circ\mathrm C\) 最大温度系数为例，目录注明它是全温区平均值。若先用线性模型估算，从校准温度偏离 20 °C 时，频移量级为：

\[
10\ \mathrm{GHz}\times 5\times10^{-6}/^\circ\mathrm C\times20\,^\circ\mathrm C
=1\ \mathrm{MHz}.
\]

仅这一项的估算就达到预算的 10 倍，还没计入初始误差、老化、供电和负载。这个结果不是实物温漂保证，但足以说明：不能拿该系列的平均温度系数证明满足 ±100 kHz。若只把全部预算给温漂，线性等效上限也只有 \(0.5\ \mathrm{ppm}/^\circ\mathrm C\)；实际采购要留余量，并要求全温最大频差保证。若系统本就有公共 10 MHz 基准，直接把外参考 PLDRO 纳入比较，再验证相噪和重锁表现。 [nardamiteq](https://www.nardamiteq.com/docs/D296.PDF)

若后级需要 +10 dBm，本振模块与后级之间最坏损耗为 3 dB，则最低输出功率应写为 +13 dBm。还要规定这是全工作温区、指定电源、50 Ω 条件下的保证值；如果系统还需要功率余量，应另行计入。 [nardamiteq](https://www.nardamiteq.com/docs/D296.PDF)

## 6. 器件与供应商｜首版可录入的产品条目

以下是公开目录候选，不代表现货、统一测试结果或当前报价。不同文档中的系列覆盖范围不能合并当作一份保证规格。 [nardamiteq](https://www.nardamiteq.com/docs/D296.PDF)

| 类别 | 厂商 / 产品线 | 可用于初筛的公开参数 | 询价时必须确认 |
|---|---|---|---|
| TE 无源 DR | MCV Microwave MDR 系列 | MDR-24 的页面列 \(\varepsilon_r=24\pm1\)，\(Qf>300{,}000\) @ 10 GHz。 [mcv-microwave](https://mcv-microwave.com/ceramic-components/dielectric-resonators-te-mode/) | \(Qf\) 的单位与提取口径、订货频点尺寸、夹具条件、单批散差。 |
| TE 无源 DR | 灿勤科技 TE\(_{01\delta}\) | 产品页列材料 \(\varepsilon_r\) 覆盖 6–130，并提供高频产品类别。 [cai-qin](https://www.cai-qin.com/en/te01.html) | 指定频点的 \(Q\)、温漂、尺寸公差和可量产公差。 |
| TE 无源 DR | Token Electronics TE 系列 | TE30 材料表列 \(\varepsilon_r=29–30\)，\(Q=15{,}000\) @ 10 GHz，温度系数 \(0\pm6\ \mathrm{ppm}/^\circ\mathrm C\)。 [token.com](https://www.token.com.tw/token-old/pdf/dielectric/dielectric-resonator-te.pdf) | 该 \(Q\) 是材料表值；索取指定几何、夹具与装机条件下的数据。 |
| TEM 无源 DR | MCV Microwave 同轴系列 | 产品线 150 MHz–10 GHz，页面列预调频率容差最大 ±0.7%。 [mcv-microwave](https://mcv-microwave.com/ceramic-components/dielectric-resonators-tem-mode/) | 端接形式、指定频点及安装后的频率公差。 |
| 自由振荡 DRO | Narda-MITEQ DRO Series | 产品系列覆盖 2.4–40 GHz；目录标准组选定频段的最小输出为 +11 或 +13 dBm，依频段而定。 [nardamiteq](https://www.nardamiteq.com/docs/C-38_DRO.PDF) | 频率需在订货时指定；索取对应型号相噪曲线、温区、推频与牵引条件。 |
| PLDRO | Narda-MITEQ PLDRO，D-296 文档 | 列出次谐波 1.75–7 GHz、基波 7–13 GHz、倍频 13–26 GHz，外参考 5–200 MHz 由客户指定，最小输出 +13 dBm。 [nardamiteq](https://www.nardamiteq.com/docs/D296.PDF) | 具体输出频率对应的内部架构、实际参考输入、相噪保证点和交期。 |
| PLDRO | Microwave Dynamics PLO-4200 | 双环、外部 10 MHz 参考；页面列单频订货覆盖 1–50 GHz，10 GHz 输出、10 kHz 偏移相噪典型值为 −110 dBc/Hz。 [microwave-dynamics](https://microwave-dynamics.com/product/phase-locked-oscillator-with-a-dual-loop-external-10-mhz-external-reference/) | 典型值是否可改为合同保证值，其他偏移点、参考条件和重锁指标。 |

产品数据库最好按「具体频率配置」而不是只按「系列」录入。一条 PLDRO 记录至少包含：订货频率、基波或倍频架构、参考频率及输入电平、相噪各偏移点、输出功率、杂散、连接器、温区、典型或保证标记。对无源 DR，则用模式、几何、夹具频率、\(\varepsilon_r\)、\(Q\) 或 \(Qf\)、\(\tau_f\) 和支撑方式作为主要筛选项。 [nardamiteq](https://www.nardamiteq.com/docs/D296.PDF)

## 7. 测量与验收｜用相同条件比较样品

### 无源 DR：先测参考夹具，再测实际安装

1. 用 VNA 测量弱耦合夹具中的 \(S_{21}\) 或 \(S_{11}\)，先宽扫识别目标模和邻近模，再窄扫提取谐振频率和 \(Q_L\)。 [onlinelibrary.wiley](https://onlinelibrary.wiley.com/doi/pdf/10.1002/047134608X.W4906)
2. 对孤立、近似洛伦兹形的透射谐振峰，可用 \(Q_L\approx f_0/\Delta f_{3\mathrm{dB}}\) 初估。若有明显直通背景、峰形不对称或耦合较强，应使用谐振拟合及外部耦合修正，不把读出的 \(Q_L\) 直接报作 \(Q_0\)。 [onlinelibrary.wiley](https://onlinelibrary.wiley.com/doi/pdf/10.1002/047134608X.W4906)
3. 记录腔体、支撑高度、耦合位置和温度；随后在实际外壳、支撑与胶层条件下复测频率、\(Q\) 和杂模，区分来料差异与装配差异。 [token.com](https://www.token.com.tw/token-old/pdf/dielectric/dielectric-resonator-te.pdf)

### DRO / PLDRO：交付曲线，也交付测试条件

| 验收项 | 建议交付内容 |
|---|---|
| 相噪 | 完整曲线与指定偏移点，例如 100 Hz、1 kHz、10 kHz、100 kHz、1 MHz；注明载波频率、输出功率、参考源、测量底噪及是否剔除离散杂散。 [nardamiteq](https://www.nardamiteq.com/docs/D296.PDF) |
| 杂散与谐波 | 原始频谱与最坏谱线表，分别标记参考相关杂散、谐波和其他谱线；注明测量频段及分辨率带宽。 [nardamiteq](https://www.nardamiteq.com/docs/C-38_DRO.PDF) |
| 温漂、推频与牵引 | 记录预热时间、升降温轨迹、电源测试点；牵引测试注明 VSWR、反射相位条件和峰峰频移。 [nardamiteq](https://www.nardamiteq.com/docs/D210B.PDF) |
| 锁定与相干性 | 验证正常上电、参考中断、恢复和重复启动；分别记录锁定指示、恢复时间，以及应用需要时的重锁相位分布。 [nardamiteq](https://www.nardamiteq.com/docs/D296.PDF) |

## 8. 工程资源｜计算器与询价模板

### 建议上线的三个计算器

- 温漂计算：输入载波、温度系数和温差，输出线性频移估算；注明该结果不能替代全温实测频差。 [nardamiteq](https://www.nardamiteq.com/docs/C-38_DRO.PDF)
- 理想倍频相噪换算：输入倍频比 \(N\)，同一频偏处的源相噪贡献增加 \(20\log_{10}N\)。例如 ×2 增加约 6 dB；实际器件还会贡献附加噪声与杂散。 [analog](https://www.analog.com/en/resources/analog-dialogue/articles/phase-locked-loop-pll-fundamentals.html)
- 相噪积分：输入单边带相噪曲线和积分上下限，输出 RMS 相位抖动与时间抖动。采用小相位噪声近似，先将 dBc/Hz 换成线性量，按 \(\sigma_\phi=\sqrt{2\int_{f_1}^{f_2}10^{L(f)/10}\,df}\) 计算，再用 \(\sigma_t=\sigma_\phi/(2\pi f_0)\) 换算。结果必须显示积分区间，并注明是否计入离散杂散，避免不同积分口径的结果被横向排名。 [analog](https://www.analog.com/en/resources/analog-dialogue/articles/phase-locked-loop-pll-fundamentals.html)

### 可直接复制的询价模板

```text
DRO / PLDRO 询价

输出：固定频率 ___ GHz；允许频差 ___；输出 ≥ ___ dBm / 50 Ω。
同步：自由振荡 / 外部锁相；参考 ___ MHz，电平 ___ dBm。
相噪：请按下列频偏给出典型值与保证上限：
      100 Hz ___；1 kHz ___；10 kHz ___；100 kHz ___；1 MHz ___ dBc/Hz。
频谱：非谐波杂散 ≤ ___ dBc；谐波 ≤ ___ dBc；分别给出测试频段。
环境：工作温区 ___；预热 ___；全温最大频差 ___；老化 ___。
接口：供电 ___；RF/参考连接器 ___；最大外形 ___。
动态：锁定时间 ___；失锁告警 ___；参考中断后的行为 ___。
交付：数据手册版本、实测相噪曲线、测试条件、样品交期及量产报价。
```

```text
无源 DR 询价

目标模式：___；目标装机频率 ___；允许频差 ___。
尺寸：直径/高度 ___；几何公差 ___；是否含支撑台 ___。
材料：εr ___；Q0 或 Q×f ≥ ___；注明单位及测试频率。
温度：τf ___ ppm/°C；测试温区 ___；允许全温频差 ___。
安装：参考夹具、腔体尺寸、耦合方式与胶层/支撑条件 ___。
杂模：距目标模最近的非目标模 ≥ ___ MHz。
交付：批次离散数据、测试报告、样品和量产交期。
```

首版最值得优先发布的是两张选型页、供应商参数表和 10 GHz 案例。它们能让读者从「了解术语」直接走到「确定架构、筛掉不合适的型号、发出可报价的规格」。原理页则负责解释这些决策，尤其是为什么陶瓷 \(Q\) 不等于整机相噪、系列覆盖不等于单台调谐范围，以及外参考锁定为什么不等于重启后相位可重复。 [onlinelibrary.wiley](https://onlinelibrary.wiley.com/doi/pdf/10.1002/047134608X.W4906)  https://en.wikipedia.org/wiki/Dielectric_resonator 融合这两部分内容，制作中英文的技术文档，格式采用 template.html 的格式

## 2026-12-23 — Entry 2

邮箱改成 quanpute@gmail.com

## 2026-12-23 — Entry 3

open in chrome

## 2026-12-23 — Entry 4

update to remote repo

## 2026-12-24 — Entry 5

读取 上层文件夹中的 DRO-SEO-GEO.zip 优化指南并执行

## 2026-12-24 — Entry 6

已推送
