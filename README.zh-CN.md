[English](README.md) · 中文

# Oil UI Craft

基于 [oil-oil/oil-ui](https://github.com/oil-oil/oil-ui) 的 MIT 开源 Fork。保留上游设计探索、风格比较、截图/录屏和评审流程；按任务补充可运行的交互原型与工程核验。**不是官方 Oil UI Pro，不包含其私有源码，也不宣称审美质量或功能逐项等价。**

本目录基于 Oil UI `0.38.0`，独立增强版本为 `craft-ux.13`。常规安装读取合并后的 main。

**在自己的项目中使用。** 从 [Skill 入口](SKILL.md) 按任务选择方法。新建页面时用真实内容确定[构图与动效](references/craft-direction.md)，改版时先复现一次失败操作。涉及[链接和下拉](references/craft-interaction.md#链接与下划线)，优先沿用项目控件。缺少实现时可单独使用[原生与可搜索选择器](references/craft-components.md#项目里复用选择器)。验收时先改选再取消，核对[可见文字与表单值](references/engineering-acceptance.md#可见文字与表单值)。

本地打开[交互图鉴](examples/index.html)。先去[北桥书店](examples/craft-bookshop/new.html)找书，试试[到货登记](examples/craft-bookshop/edit.html)同时填错两个字段，再到[阅读清单](examples/craft-states/index.html)用 Tab 比较不同的焦点位置。新版把[构图和风格](references/craft-direction.md)、[排版与交互精修](references/craft-polish.md)和[真实浏览器检查](references/tools.md#craft-细节检查)接到原有的 [Oil UX](skills/oil-ux/SKILL.md) 工作流。Oil 生图积分按本次任务授权使用。

## [一个词说清目标](references/goal-directives.md)

不知道怎么描述时，在 Skill 名后面加一个目标词和要改的地方，例如 `/oil-ui 简化 设置页`：

| 目标词 | 它会做什么 |
| --- | --- |
| `优化` | 保留现有风格，修对齐、间距、层级这些毛病 |
| `简化` | 去掉多余的框线、装饰和重复信息，功能一个不少 |
| `设计感` | 去掉模板味，把标题、配色和细节做精致 |
| `换风格` | 一次看三个不同方向，挑一个继续 |
| `统一` | 找出各页面颜色、圆角和组件不一致的地方，给出一套建议标准 |
| `手机端` | 只修手机上的排版，电脑端不动 |
| `评审` | 只挑问题，不改代码 |

英文 `improve`、`simplify`、`craft`、`explore`、`unify`、`mobile`、`review` 效果相同。只发 Skill 名会列出这份菜单。

## 现在可以使用什么

| 范围 | 可用结果 | 边界 |
| --- | --- | --- |
| 基础设计能力 | 上游方向探索、视觉语言、素材、滚动叙事、截图还原 | 保留原版，不重复写一套引擎 |
| 既有产品/后台 | 三类修改意图、整理/升级/重塑强度、十类独立工作区选型 | 这是设计方法，不是十套生产后台 |
| 表单与状态 | 键盘/IME、弹层、失败恢复、列表详情与批量入口 | 按实际任务读取，不全量套用 |
| 原创组件 | **19 套**：前六种空间卡片 + 十三种交互模式 | 不与官方十九套一一对应 |
| 特效 | 光谱织场叠加 SVG、Canvas 和 WebGL，支持实时调节、暂停与减动 | WebGL 不可用时显示 CSS 底色和提示 |
| 界面动效 | 按需读取 [Oil Motion Effect](skills/oil-motion-effect/SKILL.md)，包括 CSS 优先的转场与手势配方、弹簧曲线和逐帧检查 | 使用仓库内的开源配套文件，优先复用项目已有动效 |
| 小游戏 | 记忆庭院有六种原创植物、三档步数、键盘操作、暂停和重开 | 本地单人游戏 |
| 独立精修 | 最多三轮的可选方法、去作者线索的截图材料工具 | 工具不调用模型，不能证明实际独立评审 |
| 工程验证 | 可选旅程、谨慎汇总、Fork 更新防覆盖 | 不等于真人/业务/生产验收 |

[打开所有示例](examples/index.html) · [组件说明](references/craft-components.md) · [特效与游戏](references/craft-effects-games.md) · [验证记录](docs/VALIDATION.md)

示例内容全部合成，无在线字体、付费服务或真实账号写入。移植时复用业务项目的设计系统与数据合同，只借用适合的结构、状态和动效。

## 安装和更新

```sh
npx skills add Disene/oil-ui-craft
```

Skill 名称仍为 `oil-ui`；不要同时启用两个同名安装。仓库里的候选代码、合并到 main、用户机器上的安装版本是不同状态。

Fork 不运行官方 Oil CLI 原地升级。`check_update.py` 检测到 `fork_release` 时拒绝上游 `--update`，避免增强文件被覆盖。吸收上游新版本应先在此 Fork 比较、测试和合并，再更新安装副本。

## 使用

主 `SKILL.md` 依任务加载工作区、交互、精修或组件参考；没有改变默认小改动的范围。项目数据口径、权限策略、品牌规范与历史 BUG 留在项目已有文档、代码和 Issue，不加入全局 Skill。

对模型明确说用户目标和交付类型即可，例如：“沿用现有品牌，把这个列表详情任务做得更顺；复用已有组件，检查原入口与返回路径。”不需要每次要求跑所有原型、所有视口或独立多轮审阅。

## 本地验证

Python 3.10+；浏览器测试可选依赖 Playwright 与获准的 Chromium。缺依赖/不允许运行时记录未执行，不修改组织策略。

```sh
python -m unittest discover -s tests -p 'test_craft*.py' -v
python -m unittest discover -s tests -p 'test_fork_update.py' -v
python -m unittest discover -s tests -p 'test_review_packet.py' -v
```

可以用 `CHROME_PATH` 指向本机 Chromium。下面的命令在仓库根目录运行，核对窄屏与桌面表单。报告的提示涉及选项截字、控件底色、重复外框、中文断行与焦点空间。将提示与原图对照，保留符合实际任务的设计差异。

```sh
node scripts/shoot.mjs examples/craft-bookshop/edit.html --size 320x844,1280x800 --craft-check --steps "select #store 城市文化中心地下一层联合展售点; fill #qty 0; click button" --out shots
```

[实测结果与限制](docs/VALIDATION.md) · [公开资料与独立实现](docs/PRO-REFERENCES.md)

## 来源与许可

上游方法与代码来自 [Oil UI](https://github.com/oil-oil/oil-ui)。公开对标依据：[开源 / Pro 差异](https://github.com/oil-oil/oil-ui/blob/main/README.zh-CN.md#开源版和-pro)、[官方介绍](https://ui.oiloil.org/intro/)。Fork 的工作区分类、组件、特效、游戏和辅助工具为独立实现。

[MIT](LICENSE)，保留原作者版权声明。不要将这些示例宣传为官方 Oil UI Pro。
