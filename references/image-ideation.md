# 生图设计与还原校准

返回 [主入口](../SKILL.md)。先用生图探索或锁定界面的构图、比例、留白与色彩关系，再将设计图作为视觉基线转化为可运行、响应式的代码或接入存量项目。视觉质量与业务完整性分别验收，不能用内容齐全、对齐规整替代设计成立。


本文的提示词、比例和组件构件是生图探索示例，不是项目设计系统。项目已有组件库、品牌、字号/间距 token 和用户指定的视口/文案优先；已认可原型接入真实项目时用既有组件实现，不能嵌入整张图、照搬原型脚本或再装同类组件库。没有既有设计系统时先选择适合的平台与组件基础，不能用几条自定义 CSS 冒充采用成熟设计系统。

还原已确认的设计稿时，可直接读 [检查、测量与响应式实现](#检查测量与响应式实现)。

## 目录导航

- [何时探测生图能力并让用户选择](#何时探测生图能力并让用户选择)
- [参考图策略与组件素材边界](#参考图策略与组件素材边界)
- [视觉构思、视口比例与提示词组织](#视觉构思视口比例与提示词组织)
- [完整落地页与分段长图](#完整落地页与分段长图)
- [检查、测量与响应式实现](#检查测量与响应式实现)

## 何时探测生图能力并让用户选择

新建界面、多方向视觉探索或存量重塑时，按 [主入口](../SKILL.md#选择范围) 和 [素材](media.md#复用生成还是交给代码) 选择生图来源。已保存的工具偏好可用于排序。使用 Oil 积分须有本任务的授权。

需要确认是否先生图时，将设计方向、工具和下面适用的选项合并确认。若考虑 Oil，标明预计积分，用户选择相应方案即授权本任务内的消费。

1. **（推荐）先按此方案生成 UI 设计稿，并直接完成响应式代码实现**
2. **跳过生图，直接按此方案用代码实现界面**
3. **仅生成 UI 设计稿（暂不写代码）**

选第 1 项后连续完成出图、代码与真实画面验证，中途不再二次停顿；CLI 登录、回退策略、6 并发上限、单引号 `--prompt` 与 `--ref` 用法统一见 [素材](media.md#复用生成还是交给代码)。

## 参考图策略与组件素材边界

先区分借鉴风格、保留固定框架与精准还原。风格参考提取业务焦点、字体对比、留白、比例和图像用途，按当前业务重组内容；不要复制无关营销模块或作品展示外框。

| 参考用途 | 使用方式 |
| --- | --- |
| 自由探索 | 无参考也可执行，从任务与领域入口选择视觉方向 |
| 只保留导航、侧边栏或现有页面框架 | 先用 [工具](tools.md) 的 `shoot.mjs` 截取当前页面真实画面作为参考图传入（`--ref`），写清固定范围与允许变化的区域 |
| 借鉴风格 | 传入实际参考图，说明借鉴的设计关系与允许变化的内容；未实际传入图片时只能称为文字提炼参考 |
| 精准还原 | 完整截图用于测量与整体对照；只有确需素材重绘时才将相应图片送入生图工具 |

在生成或实现前明确组件与素材边界：

- **代码负责**：布局、文字、控件、普通图标和动态图表由代码实现；正文、数据标签和操作保持可编辑。
- **独立素材负责**：摄影、原创插画和特殊品牌视觉使用独立素材放入明确容器。优先复用质量足够的原始素材、项目资源和干净裁图；缺失或不合格时才生成或重绘，不默认重画品牌标识。

## 视觉构思、视口比例与提示词组织

先理解用户的浏览与操作顺序，结合已选领域入口确定视觉手法，再组织内容：

| 界面 | 设计重点 |
| --- | --- |
| 品牌官网与说服型页面 | 主视觉与文字的关系，跨区块节奏和一致的品牌表达 |
| 后台与产品工作区 | 核心判断与操作突出，主分析、辅助指标、待办和记录有不同分量；特色来自信息组织与组件细节 |
| 移动产品 | 内容、导航与主操作比例适当，小空间中仍保留清楚的字体和状态层级 |
| 游戏与游玩界面 | 世界观通过插画、配色和图标进入界面，任务、数值与控件保持可读可操作 |

展示数据可用表格或图表，反复浏览同类对象用稳定列表，需要比较时才并列。不要把“侧栏＋指标卡＋折线＋表格”当成默认答案，也不为避开模板禁用合理组件。允许有目的的大小对比、非对称、错位、重叠与特殊裁切，说明它们如何通过布局、遮罩、字体或独立素材实现，以及窄屏如何处理。

### 区分逻辑视口与输出像素（工作区与快速草图的 50 词短提示词法则）

逻辑视口、文档高度和生成像素分别记录：

- 移动端 `390×844` 的逻辑视口可以生成 `1024×1536` 的图片，但不能把生成图的 `1024` 像素宽当作手机布局宽；桌面长页数千像素的高度也不是桌面视口高度。
- **后台工作台、SaaS 控制台、独立组件模块以及低成本单张草图**，可用较短的提示词表达结构、品牌色与关键状态。需要强艺术指导的多屏品牌落地页可逐屏分段生成。
  1. **控长度（45–65 词，2–3 句话）**：只定义“结构关系、比例留白、色彩角色范围与图形构件”，不写长篇逐行线框图说明书，把自然排版与构图权还给模型。
  2. **不塞具体引号文案与外部品牌配对**：在提示词中罗列十几个中文标题或具体数值，会迫使模型为了画清每个汉字而将全局字号与容器放大 1.5 倍；指定真实外部品牌配对则极易画错图标。生图阶段只写领域与界面语言（`<界面语言> interface for <产品领域>`，例如中文产品写 `Simplified Chinese`）及通用图标约束（`clean abstract icons, no third-party brand logos`），具体业务文案与真实身份素材留到代码阶段实现。
  3. **明确界面密度与留白**：把内容宽度、控件密度和视觉重心说清楚。需要较紧凑的桌面构图时可参考 `compact desktop layout with generous spacing between groups`，并按项目的字号和组件实际校正。
  4. **沿用存量色彩或按任务分配色彩角色**：不区分骨架色与焦点色时，模型会把导航、按钮、整排柱和状态全刷成同一高饱和色。存量项目直接沿用真实底色与品牌色（配 `--ref`）；新建项目可将主要面积留给纯净中性（如 `#FFFFFF / #FAFAFA`）或微色相画布与沉静交互骨架，以较小面积承接主视觉重心（浅色工作区优先同源柔浅高亮面块，不硬塞孤立纯黑卡；暗调或实体卡对象才设低明度重色锚点），并保留少量信号高亮（图表基准退回浅灰/斜纹灰，只点亮最关键的 1 处峰值）。具体英文槽位表达见下表。
  5. **用「2–3 个具象图形微组件」替代干瘪的大表格与细折线**：根据当前页面的真实数据关系，从下方槽位中挑选 2–3 个图形构件组合，不拘泥于 Bento 网格。

### 通用填空式生图母模板与开放槽位指南

编写生图提示词时，按以下 **5 槽位填空模板** 组装（整段控制在 45–65 词，按具体产品在对应范围内灵活填空，不照抄固定配色或固定组件）：

```text
<1. 调性、视口与界面密度> UI design (<输出尺寸，如 1536x1024>), <界面语言> interface for <产品领域简述>. <2. 画布底色范围与骨架> with <3. 导航与主体布局结构>, anchored by <4. 重心载体与单点高亮范围（按产品气质自选，或沿用存量品牌色）>, featuring <5. 匹配业务的图形化微组件>, clean abstract icons, no third-party brand logos.
```

| 填空槽位 | 范围与洞察原则（不写死单一套餐） | 英文表达结构与可选范围 |
| --- | --- | --- |
| **1. `<调性与页面形态>`** | 按当前页面承担的真实角色定调；完整落地页长图须写明“从顶栏到页脚的桌面纵向长图”，防止被画成手机屏或海报 | 工作台与数据大盘：`Sleek, high-craft SaaS dashboard` / `Crisp modern analytics workspace`<br>开发与诊断工具：`Minimal, precision developer workbench`<br>品牌官网首屏：`High-taste modern landing page hero`<br>完整桌面落地页长图（`1024x1536`）：`Full-length desktop landing page UI design (1024x1536 vertical scroll view from top navbar to footer)`<br>独立模块：`Focused UI component module` |
| **2. `<画布底色范围与骨架>`** | **新建项目**按品牌气质从纯白（`#FFFFFF`）、冷中性灰（`#F2F2F2` / `#FAFAFA`）、纯黑（`#000000`）或暖纸/亚麻/微色相底色中任选其一，并声明**深墨/主色交互控件＋柔浅灰辅助元素**；**存量项目**直接填既有底色与视觉变量 | 新建浅色／画报底色范围：`Spacious <pure white #FFFFFF / cool neutral #F2F2F2 / warm paper / sand-linen / subtle domain-tinted> canvas with refined dark-ink active controls and soft muted-gray secondary elements`<br>新建深色／影院底色范围：`Deep <pure black #000000 / obsidian #0A0A0C / carbon-slate> canvas with subtle tonal surface elevation and muted gray secondary elements`<br>存量项目继承：`Existing <存量底色描述> canvas preserving the project's <存量主辅色与组件特征> visual tokens` |
| **3. `<导航与主体布局结构>`** | 工作区按浏览顺序选结构，不默认套 Bento 卡片墙；落地页按 [说服型骨架](direction-persuasion.md) 选首屏骨架与跨屏节奏，不默认左右对半切分 | 工作区结构：`a slim icon rail and open analytical workspace` / `a compact left sidebar and asymmetric modules` / `a narrow left queue and continuous right inspection stage` / `an unboxed flow structured by 1px hairline dividers`<br>落地页多样首屏与跨屏结构：`centered sculptural hero object with generous surrounding space` / `full-bleed editorial visual stage with overlaid display typography` / `oversized architectural typography spanning the grid` / `product interface or tactile instrument as the hero stage`，向下衔接 `staggered editorial narrative flow, frameless spec list, and signature closing CTA carrier with footer` |
| **4. `<重心载体与单点高亮范围>`** | 浅色工作区优先用 **1 处同源柔浅高亮面块**建立重心；仅暗调主题或实体卡对象才用**低明度深色锚点卡**，搭配 **5% 单峰/单点强调色**；或沿用存量品牌色 | 浅色柔浅重心区（工作区首选）：`one <soft tinted-surface spotlight panel fitting the domain hue> and subtle <clean modern accent> peak highlights`<br>暗调主题／实体卡重心：`a single <matte-obsidian / deep low-value domain tone> spotlight card and a single <modern accent hue> highlighted peak column`<br>深色通栏点睛区块（长页适用）：`one deep <low-value domain hue> contrast section anchoring the vertical rhythm, with a single <accent hue> primary CTA pill`<br>存量品牌色继承：`one <存量品牌主色描述> focal panel with restrained matching highlights` |
| **5. `<2–3 个图形化微组件>`** | 按页面要回答的问题任选 2–3 项；工作区图表非核心项退回浅灰或斜纹灰，落地页选用契合品类的实样、图解或专属载体 | 工作区数据构件：`one refined primary figure with muted gray decimals` / `vertical pill-shaped capsule charts where most bars are soft diagonal-hatched gray and only one peak bar is highlighted` / `a horizontal segmented capsule bar` / `a circular tick-marked radial dial` / `a clean visual node routing flow` / `compact aligned rows with subtle status pills`<br>落地页叙事与实证构件：`staggered editorial photography and anatomical diagram callouts` / `frameless hairline specification ledger` / `tactile interactive product micro-cards or audio/hardware controls` / `a signature closing CTA block drawn from the product's own world, with a footer in the same visual language` |

- 类比应描述体验或组织方式，而非堆叠风格名。若“杂志”“生活方式”带入无关静物、纸纹或口号，移除歧义，不继续堆修饰词。
- 参考字体拆成字形、字重、比例与间距，不把英文字体类别直接翻译为中文宋体或手写字。没有既有规范时选择少量自洽规则，不把某一套配色、材质或字体固定为所有产品的套餐。
- **存量项目局部改版或新增页面时**：
  - **无参考图（延续既有品牌规范新建页面）**：直接在上方 5 槽位模板的槽位 2 与槽位 4 中填入存量项目的真实底色与品牌主色。
  - **带 `--ref` 传入存量截图（改图模式）**：以明确的变化指令开头——`Keep the reference image's exact <保留的侧栏/顶栏与小比例规范> and <存量主辅色描述> palette, but completely replace <目标区域> with a new <界面语言> subpage for <新页面领域>. Feature <槽位 4 重心锚点> and <槽位 5 图形微组件>, clean abstract icons, no third-party brand logos.`

隐藏交互与其他状态保留在设计说明中，不要求全部画进一张图。

## 完整落地页与分段长图

完整桌面落地页保持桌面内容宽度，向下展开至页脚；用户明确只要首屏或独立区块时才缩小范围。目标为桌面完整页面时，竖向输出表示纵向内容范围；逻辑视口仍取产品约束，不能单凭 `1024x1536` 的生成像素判断它是桌面还是手机。不要把模块挤成一张海报。

1. **先定产品气质、首屏骨架与内容节奏（下列四段仅为示例）**：
   - 按 [说服型骨架](direction-persuasion.md) 选择与产品匹配的**首屏构图**（如居中器物/实样、满版影像压字、画面即界面/乐器/硬件、跨栏巨型排字、瑞士网格拼贴、左文右图特写等），不同产品绝不重复同一种首屏套路。
   - 按真实内容安排纵向区块；例如从顶栏到页脚的 **4 个异构纵向区块**（例如：① 顶栏＋首屏主舞台 → ② 高低错落画报叙事或剖面图解 → ③ 无框细线规格台账或可交互产品实样 → ④ 专属行动载体如凭据卡/终端命令卡＋大字标页脚），相邻两屏不共用同一种构图。
2. **按接口能力选整张或分段（同样遵循 45–65 词精简法则）**：
   - 画布在可读字号下能容纳本次区块时，直接用纵向画布（`--size 1024x1536`）一次生成，并在提示词开头明确声明 `Full-length desktop landing page UI design (1024x1536 vertical scroll view from top navbar to footer), wide desktop layout proportions, NOT a mobile screen`，同时锁死 `delicate small-scale desktop proportions, petite body typography contrasted with expressive display headlines, generous open whitespace`。
   - 页面极长、一次生成会让正文过小时，在区块边界分段（如 `--size 1536x1024`）。先生成并检查第一段，后续各段复用这张图作为 `--ref`，保持版心、色调与组件比例。每次提示明确本段包含哪些区块、是否含导航或页脚，接缝处不重复标题或顶栏。

## 检查、测量与响应式实现

先明确图片的用途：用户指定的真实截图用于精准还原时，保持锁定的横纵比例、文字、间距与对齐；生图稿用于风格探索时，允许修正已观察到的压缩布局、伪字和错误控件，并写清延伸范围。不能假定所有生图都存在固定比例的纵向压缩。

1. **测量实际参考**：用 `measure_reference.py` 采样色板、记录区域和逻辑尺寸；只有确需独立摄影/插画资产时才裁切或去底。含文字的设计稿需要干净背景时，可用已确认的画面为参考重绘无字底图，实看主体比例与色调是否保持。字体、控件、表格和数据保持可编辑，不把整张图铺成界面。
   ```bash
   python3 <skill>/scripts/measure_reference.py <设计图.png> \
     --color bg=20,20,100,40 --box main=40,120,960,640 --css-width 1440
   ```
2. **沿用真实项目系统**：复用适合任务的组件、图标、设计变量、路由与交互惯例。区块高度、控件尺寸和留白按真实容器、输入方式和内容决定，参见 [界面密度](visual-language.md#界面密度)。方向示例中提到的四段构图、色彩比例和构件仅供候选参考，不能覆盖真实任务。
3. **保留有效文案与语言**：真实业务文案、品牌和数值按用户约束保留；生图里的伪字替换为目标语言的可读文案。不能因为示例使用简体中文就改写其他语言或合法繁体内容。
4. **真实画面与操作复验**：在主视口和相关窄屏检查字体、间距、焦点、箭头、控件状态及主要路径。看图与测量相互补充，必要时用 `shoot.mjs --compare` 辅助核对；生成图适配不强制每轮像素差分。字号与对比度按项目规范及 [工具](tools.md) 的告警边界判断，不以提示清零代替视觉验收。
