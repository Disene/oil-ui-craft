---
name: oil-ui
description: "UI/UX design skill for coding agents. Design, refine and review sites, apps and components, including brand direction, typography, links, pickers, interaction states and motion. Defers to oil-ui-pro when installed. 用于新建或改进网站、App、后台与组件。需要判断品牌表现、页面层级、链接与下划线、选择器、焦点或动效时使用。支持多方向对比、设计规范冲突检查、设计稿、可运行界面与实机评审。只负责设计判断，不用于纯业务逻辑、接口构建、无界面变化的代码整理，或改法已完全明确的日常修改（如改文案、调数量、删指定元素、复用现有样式，哪怕带有“优化”字样）。已安装 oil-ui-pro 时交给 oil-ui-pro。"
metadata:
  version: "0.37.0"
  fork_release: "craft-ux.10"
  compatibility: "Host-neutral UI/UX design workflow (Claude Code, Cursor, Codex, Windsurf, Cline, Antigravity, OpenCode). Optional style-comparison generator requires Python 3.10+ standard library and a modern browser; optional local screenshot, media, and image helper scripts require Node.js 22+ (with local Chrome/Chromium/Edge for screenshots and optional ffmpeg for video). 核心为宿主中立的文本流程，不依赖其他 Skill 或指定模型；可选风格对比页生成器需 Python 3.10+ 标准库与现代浏览器，本机截图、素材筛选与生图辅助脚本需 Node.js 22+（截图需本机 Chrome/Chromium/Edge，录屏可选配 ffmpeg）。实际视觉验收需要看图能力；交互验收需要可操作环境；独立评审需要隔离上下文且能看图的执行者。"
---

# oil-ui

Interface & UI design workflow for AI coding agents — establishes a clear visual north star, builds 3-direction side-by-side comparisons on request, audits `DESIGN.md` conflicts, and polishes websites, apps, dashboards, and components against real-browser screenshots.

先定下一句设计北极星，再让构图、字体、色彩、素材和交互都朝它靠拢，做出一眼认得出来的界面。克制是留下最有力量的选择、删掉没有贡献的元素，不是把所有风格磨成中庸。业务流程设计、简化步骤和任务走查交给开源配套 Skill `oil-ux`；做界面前需要定流程，或评审真实任务路径时，调用已启用的 `oil-ux`，也可读取仓库内的 [Oil UX](skills/oil-ux/SKILL.md)；流程定好后由本 Skill 实现界面并完成视觉验收。

读得少，查得严：常见任务只读本文件和 [轻路径](references/light-path.md)，其余参考等下面点名的情况出现了再读；用截图检查和与任务相称的评审核对结果。方法、评审协议和工具都在本目录里，不需要另外加载其他 Skill，相对链接从本文件所在的目录算起；前端怎么实现按项目自己的约定来。

## 开始前

**Fork 更新保护**：此安装版本来自 `Disene/oil-ui-craft`，包含独立维护的 `fork_release`。不运行原版 `scripts/check_update.sh` 或 `scripts/check_update.py --update`，因为它们原先指向官方 Oil CLI，可能覆盖 Fork 的新增能力。用户明确要求更新时，只从 `https://github.com/Disene/oil-ui-craft` 获取经过核对的版本；要吸收上游 Oil UI 的新版本，先在 Fork 仓库进行差异审查、测试与合并，再更新已安装 Skill。平时使用无需版本检查或新依赖。

## 选择范围

- 只读和任务相关的页面与资料，不先通读整个项目。只有缺的信息会改变核心方向、又推断不出来时，才集中问一次；改得回来的细节自己决定，并说明假设。
- 回复、设计说明和交付说明用用户使用的语言；界面文案用产品面向用户的语言，没有说明时跟随用户。本 Skill 用中文写成，用户用英文时不要因此夹带中文。
- 用户定下的品牌、参考、页面结构和交互约束优先。项目里的设计文档（包括 Agent 指令文件里写视觉的段落）彼此冲突或和代码对不上时，不强行同时满足，在方向确认时挑明打算按哪份做；没有确认环节时写进交付说明。分清用户要的是借鉴风格、重新设计还是精准还原，不自己换目标。
- 设计说明、设计稿、原型和可运行的产品是不同的交付物：只要评审时不改文件，只要设计时不改业务代码。
- 需要生图时可读 `node <skill>/scripts/oiloil-image.mjs pref` 了解用户偏好，只有用户明确要求记住或修改时才写入。默认使用可用的宿主生图。用户已授权本任务使用 Oil 积分时，可按偏好考虑 Oil，并查询余额及所选尺寸费用。需确认是否使用 Oil 时，与方向确认合并说明预计积分。详见 [生图设计与还原校准](references/image-ideation.md)。
- 要留多方向候选、过程截图或中间素材时，位置按 [任务工作区](references/workdir.md)；直接实现单页或改现有代码时写目标文件，不预建过程目录。

| 当前范围 | 怎么走 |
| --- | --- |
| 小改动：用户点名了要改的元素和改法，例如改文案、调数量、删指定元素，或“保存按钮换成绿色”“这里间距大一点” | 直接改，一两句话交付；不盘点现状、不定方向、不派评审。只改文案、数量或复用现有样式的，改完就交；改了颜色、间距或样式的，在目标视口看一眼改动处和相邻元素。只说别扭、不好看、想优化而没点名改哪里的，不算小改动 |
| 新界面；用户已选定方向，或继续已确认的方向 | [轻路径](references/light-path.md)，第 1 步“方向”那一行按下一节的页面类型写。方向没经用户确认、又没授权直接做时，在第 1 步发出方案后停下；继续已确认的方向时只检查受影响的区域与状态 |
| 明确要求比较设计方向或版式 | 在原任务上叠加 [显式探索](references/task-explore.md)；数量服从用户，未指定时才默认三个 |
| 单个组件，要打磨到极致或做出辨识度 | 走轻路径，范围只是这个组件，只做一个方向：先定一个视觉主角，从它取色，力气集中在主操作那一刻 |
| 把用户已认可的原型实现为真实项目的代码 | 原型只当视觉标准：不用 iframe 嵌入，不把原型的样式和脚本整段搬进工程；用项目已有的组件、样式变量和组件库实现，不引入同类的第二个库 |
| 存量项目里优化 UI、改流程或加新功能 | 先分清用户要哪一种：优化 UI 可以重新决定偶然形成的视觉默认值，品牌资产保留；改流程和加新功能沿用现有视觉，不走视觉方向探索。盘点现有页面、设计变量和共享组件，留基线截图，从源头修改 |
| 整理或沉淀项目设计规范：几份设计文档打架、文档和代码对不上，或要从现有页面提炼规范 | 列出找到的规范文件和互相冲突的地方交给用户，不擅自合并、改写或删除这些文档 |
| 截图还原 | [布局与视口](references/layout-and-viewport.md) 区分精准还原与生图稿适配，再从轻路径第 2 步进入 |
| 只读评审 | 界面视觉读 [只读评审](references/task-review.md)；主要操作流程读 [Oil UX](skills/oil-ux/SKILL.md)。按请求交付证据与建议 |

## Craft 实作

在上面选定的范围里，只运用能改变这次设计判断的部分。项目品牌、设计系统、真实内容和用户明确要求优先。保持小改动的范围。无需额外交付一份清单。

| 任务 | 开始前看什么 | 做完如何判断 |
| --- | --- | --- |
| 新建 | 找到用户第一次要辨认的差异和紧接的动作。[让风格随任务变化](references/craft-direction.md#让风格随任务变化)，作品靠轮廓与材质，数据靠比较轴，队列靠优先级和结果 | 换一组长度和状态不同的内容再看。遮住品牌名，首屏还体现哪项产品特征？若可原封不动换个行业，重选主角或构图 |
| 优化已有界面 | 留下原始画面和完成任务的路径。记住项目的入口、组件、数据与返回约定，复现阻碍用户的那一步 | 用同一内容、宽度、状态对照。核对操作结果、键盘顺序和返回位置。问题来自共用样式时，抽查另一处调用 |
| 反馈很笼统，例如“不够高级” | 看缩图找主次，看原图找字形、密度和对齐，再亲自操作。按[症状](references/craft-polish.md)选择最可能的原因 | 先试一个能验证原因的变动。若只是颜色、圆角或动效变了，原来的对比、阅读或操作问题还在，回到结构与内容 |

**先核对依据。** 主图标注、联动对比、历史入口或跟随数据变化的动画，先核实所需素材、字段和能力。缺少依据时给一个用现有内容就能实现的版本。提议新增能力要说明条件，别把设想写成已有事实。

**设计时。** [用最难的一行定密度](references/craft-polish.md#让排版经得起换内容)。相关文字、读数、单位和错误靠近，先用起点、间距与字重组织关系，边界用于辨认输入、独立对象和浮层。连续边缘相接，独立外缘按形状取圆角。辅助说明可以一句都没有。先写清名称、单位和动作，能指出省略后会误解的内容才保留。限制与关键后果放在行动前，错误和进度随实际状态出现。

**实现时。** 图鉴仅供拆取，颜色、控件和布局不跨项目套用。正文链接在静止时可辨，导航位置、键盘焦点、临时浏览和已确认值[同时出现时要能分辨](references/craft-interaction.md#状态同时出现时怎样画)。同组字段沿用同一表面和几何。按[点击结果](references/craft-interaction.md#链接与下划线)决定下划线和箭头，按[周围填色和可用空间](references/craft-interaction.md#焦点轮廓与控件边界)决定焦点外距。[动效](references/craft-direction.md#让动作跟得上用户)说明对象或结果如何变化，快速反向不排队，减动保留结果。

**列表和表单。** 首屏用真实或有代表性的记录量决定密度。筛选到一条、多条和无结果时，沿同一名称检查列表、详情和已选回显。先保留能区分对象的末尾词组，长值换行时避免只剩一个字。报错写清字段和改法，避免多处都用“请选择一项”。

**复核时。** 主视口和相关窄屏各走一次受影响的路径，长中文且未约定最小宽度时加看 320 CSS px。按实际控件试一次改变主意，例如选择后改搜再取消并[核对表单值](references/engineering-acceptance.md#可见文字与表单值)，或同时报错后只改一项，区分正确字段的焦点和另一项错误。发现聚焦跳动或悬停挤压相邻项时，用[几何对照](references/engineering-acceptance.md#焦点和悬停有没有挤动控件)复现。使用[截图工具](references/tools.md#craft-细节检查)时加 `--craft-check`，看图并核对结果再决定是否修正。

## 页面类型

按本次页面的实际任务选，“App”“SaaS”这些说法本身不决定类型。它决定轻路径第 1 步“方向”那一行要多交什么：

| 页面实际任务 | 多交什么 |
| --- | --- |
| 说服、品牌表达、发布或展览 | 从 [说服型骨架](references/direction-persuasion.md) 选一个首屏骨架，骨架定了再写文案 |
| 处理对象的工具与后台，浏览与挑选内容的页面 | 首屏优先呈现主要对象和操作，按真实容器和任务决定 [界面密度](references/visual-language.md#界面密度)。按需参考 [工作区与存量项目](references/craft-workspaces.md) |
| 小游戏、抽奖、计时养成或强手感操控 | 先读 [游玩](references/play.md) 的对象与状态盘点 |

## 什么时候加深

轻路径里方向由主 Agent 自己定，只做一个，不拆标杆、不派概念子 Agent。下面的情况出现时才加深；加深只换第 1 步的做法，实现、截图、评审和交付不变。

| 情况 | 加深成什么 |
| --- | --- |
| 用户要比较方向或版式 | [显式探索](references/task-explore.md)；方向卡和差异检验按 [设计方向](references/design-direction.md) |
| 用户要更有辨识度的方向、对第一版方向不满意，或明确要在定方向上多花成本 | [设计方向](references/design-direction.md) 的“用生成引擎起方向”：全新子 Agent 出概念，主 Agent 选，另一位评审者把关 |
| 用户给了要对标的产品，或要求先看同类怎么做 | [设计方向](references/design-direction.md) 的“认品类，拆标杆”，取到真实画面再拆 |

## 按需再读

页面里出现了左列的东西，或评审指出这一类问题时再读，不预读。

| 出现了什么 | 读 |
| --- | --- |
| 字体、色彩、层级、图标拿不准，或评审指出层级与可读性问题 | [视觉语言](references/visual-language.md) |
| 需要图：选素材、生成配图、让图和页面接成一体、3D 与视频 | [素材](references/media.md) |
| 先生成 UI 设计稿再实现 | [生图设计与还原校准](references/image-ideation.md) |
| 动效手感、界面过渡、时长 | [动效](references/motion.md) |
| 专门设计、实现或排查动效，如复杂手势、共享元素转场、弹层离场或逐帧复核 | [Oil Motion Effect](skills/oil-motion-effect/SKILL.md)，从任务对应的配方或检查项开始 |
| 落地页、品牌页、发布页、展览页的滚动动效：要有按内容出场的区块，和至少一段滑动驱动的叙事 | [滚动叙事](references/scroll-narrative.md) |
| 跨端视口、触控尺寸、窄屏弹窗与键盘遮挡 | [布局与视口](references/layout-and-viewport.md) |
| 新增或调整可聚焦控件，或排查焦点框悬空、错位和裁切 | [焦点轮廓与控件边界](references/craft-interaction.md#焦点轮廓与控件边界)，以实际键盘路径复核 |
| 选项卡、列表或表格有选中态，或焦点和选中态容易混淆 | [选中态与键盘焦点](references/craft-interaction.md#选中态与键盘焦点) |
| 截图工具的其他用法、检索下载素材、拼图对比 | [工具](references/tools.md) |

展示功能特性或业务证据时，先判断内容适不适合用卡片：靠大图和连续排版建立气氛的页面，不强塞卡片。

## Craft 按需参考

| 触发场景 | 只取对应方法或源码 |
| --- | --- |
| 新建或精修链接、下拉、组合框、弹出菜单、导航标记 | [先定行为，再定样式](references/craft-interaction.md#链接与下划线) · [可移植的选择器](references/craft-components.md#项目里复用选择器) |
| 标志、主图、风格雷同、动效花哨或用户想要更当代的参考 | [品牌与动效取舍](references/craft-direction.md#标志主图和动作) · [按设计问题找近期案例](docs/PRO-REFERENCES.md#按设计问题选案例) |
| 跨页改造、原型落地、品牌风格、需要拉开方案差异 | [从产品到画面](references/craft-direction.md)，按对象选构图并映射项目组件 |
| 后台、列表、详情、批量任务 | [工作区与存量项目](references/craft-workspaces.md) · [可操作工作台](examples/adaptive-workspace.html) |
| 表单、弹层、键盘、异步和失败恢复 | [交互与状态](references/craft-interaction.md) · [焦点与选中](examples/craft-states/index.html) · [查找与登记](examples/craft-bookshop/new.html) |
| 单个组件、展开容器、特效、游戏 | [19 个模式](references/craft-components.md) · [特效与游戏状态](references/craft-effects-games.md) |
| 画面失衡、用户要求精修或多次修改仍不满意 | [按问题精修](references/craft-polish.md) · [匿名截图材料](references/craft-review-packet.md) |
| 有真实状态变化或自动检查和画面不符 | [工程交互核验](references/engineering-acceptance.md)，沿一条真实任务核对结果与返回位置 |

## 评审与交付

轻路径第 4 步的评审按改动选方式，评审标准由评审者读，主 Agent 只交接材料：

| 改动 | 评审 |
| --- | --- |
| 方向探索阶段的对比页 | 先交给用户；几个首屏和版式变体不派画面评审，用户要求时再评 |
| 新界面、整体改版，选定方向之后 | 做完代表性页面、自查过截图以后派一轮，单页也照做，按问题改完再交付；10 分制，报告评分和剩余差距 |
| 已有界面润色一整页以上，或只要求评审现有界面 | 按 [视觉评审派发协议](references/visual-review.md) 的已有界面路径，一轮，不打分 |
| 小改动、局部低风险修改 | 主 Agent 自己看，不派评审者 |

- 风格开始漂移、意见反复时，保留最合适的版本并说明取舍；没完成的必需功能照实列出。
- 并行制作时按独立页面、素材或方向分工，不让多个执行者同时改同一份共享样式。

### 接下来可以做

交付说明的最后，列出用户接下来可以选的事。小改动、本轮停在确认点、用户已经说了下一步，或者无人值守时不列。

- 最多三条，带编号，第一条标“推荐”，末尾加一句“回复编号就行，也可以直接说想改哪里”。只列当前真能做、还没做过的，从下表挑；接后端、接真实服务这类工程任务写在“哪些没做”里。
- 每条一句话写清做完能得到什么、要付出什么：多花时间、多耗 Token、会新建或修改哪些文件、要不要用生图积分。代价没实测过就用粗略的说法，不编数字。
- 用用户的说法，不写步骤编号，也不写本 Skill 里的术语。例如“做其他页面（推荐）：沿用这一页的导航、配色和组件，会新建页面文件。”

| 刚做完 | 候选的下一步 |
| --- | --- |
| 一个方向的首屏 | 做完整页；换一个方向对比；先生成设计稿再实现 |
| 页面或核心流程 | 沿用这一页做其他页面；补动效；换一个方向对比 |
| 只读评审 | 按最重要的两三条建议修改 |

## 能力边界

看不了图时写明“未验证实际视觉”，不给视觉打分；没有可运行的环境时，不说交互已经通过。用户要能运行的界面、却只能交出方案时，标出没做完的部分。不能生成图片时，用手头合适的素材，或交一份素材需求加一个能用的占位版本。只用任务已经授权的服务，不自己接入付费服务；上不了网时用已有的参考，并说明来源。
