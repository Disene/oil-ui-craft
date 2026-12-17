# Craft 原创组件 · 十九种可操作的结构

从[示例总览](../examples/index.html)进入。下面两组示例以一个虚构编辑部为背景，数据与插画均随页面提供，可以离线操作。它们由本 Fork 独立实现，不包含官方 Pro 的私有组件，也不代表逐项复刻。

## 先选任务，再选结构

需要从摘要查看完整信息时，打开[空间卡片](../examples/craft-cards/index.html)。按 Tab 到操作入口，Enter 打开详情，Esc 返回刚才的按钮。每次打开都要能看到当前对象的标题、数据和完整明细。

| 编号 | 任务 | 适合借用的结构 |
| --- | --- | --- |
| 01 Signal | 查看服务异常 | 大数字说明总体情况，曲线标明时间范围，展开后查看异常与恢复 |
| 02 Ledger | 核对作者稿费 | 对齐金额，分开已核对与待补资料两笔小计，展开后定位到作者 |
| 03 Route | 追踪改版进度 | 纵向阶段轴同时呈现完成、当前和待开始的步骤 |
| 04 Editorial | 阅读展览介绍 | 标题和静物插画共用一张海报，展开后再读展期和参观路线 |
| 05 Dispatch | 安排今天的工作 | 队列优先露出三项，层叠时不遮字，展开后能找到全部六项 |
| 06 Membership | 确认成员权限 | 姓名与角色相邻，每项权限明确写出允许或不允许 |

动作需要直接改变当前内容时，打开[交互组件](../examples/craft-patterns/index.html)。下表中的链接可直接跳到对应分组。

| 编号 | 任务 | 值得试的一步 |
| --- | --- | --- |
| [07 Trend](../examples/craft-patterns/index.html#metrics) | 比较阅读趋势 | 切换本周与本月，核对合计、折线、填色和峰值说明是否同步 |
| 08 Quota | 估算剩余空间 | 拖到 90% 和 100%，再向回拖，看文字警告何时解除 |
| [09 Booking](../examples/craft-patterns/index.html#plans) | 预约与改期 | 确认一个时段，再选另一个，观察原时段何时被替换 |
| 10 Calculator | 估算席位预算 | 改变席位并勾选年付，比较折后每月金额与全年合计 |
| 11 Kanban | 推进任务 | 连续推进到最后一步，再撤回到起点，检查焦点能否继续操作 |
| [12 Inline drawer](../examples/craft-patterns/index.html#art) | 查看字体条件 | 展开后按 Tab 进入说明，Esc 收起，仍可继续访问其他控件 |
| 13 Compare | 比较封面配色 | 聚焦滑杆，按 Home、End 看两张完整封面 |
| 14 Exhibit | 浏览作品 | 从第一幅切到上一幅，验证首尾循环和标题读回 |
| [15 File](../examples/craft-patterns/index.html#files) | 检查名录文件 | 选错后可直接改选或清除。只校验名称和大小，不读取正文、不上传 |
| 16 Disclosure | 阅读文件说明 | 用原生 `details` 与 `summary` 展开常见问题 |
| [17 Checklist](../examples/craft-patterns/index.html#settings) | 送印前核对 | 勾满后确认，再取消一项，检查进度和确认条件 |
| [18 Combobox](../examples/craft-patterns/index.html#finder) | 搜索空间 | 选中、重开、浏览另一项，Esc 取消。按 Enter 确认时核对真实表单值 |
| 19 Preferences | 设置来信提醒 | 改一项并勾选模拟失败，保存后可直接重试或恢复上次值 |

## 项目里复用选择器

先看项目的 Select、Combobox 与表单管理方式。成熟组件已支持时用它的插槽、主题和事件，按[同一操作路径](craft-interaction.md#搜索选择与确认)检查。原生 HTML 项目可取以下独立实现，不需要图鉴的字体、页面、数据或构建工具。把用到的文件复制进**目标项目**并改成本地相对路径。单文件交付就内联所需部分，禁止运行时依赖本机 Skill 目录。

**已知选项。** 只取 [select.css](../examples/select.css)，在项目字段样式之后加载。项目定义高度、字色、开始侧内距、边框和焦点。示例负责末端留白、单一图标与支持时的桌面弹层。通过 `--select-inset`、`--select-surface`、`--select-accent` 接到项目变量。三个 `data-indicator` 值为 `chevron`、`pair`、`caret`，根据[产品图标语言](craft-interaction.md#选择器与箭头)选一种。同类字段保持一致。长值需留出箭头空间，参考[到货表单](../examples/craft-bookshop/edit.html)的 `selectedcontent` 与按需完整值。

```html
<link rel="stylesheet" href="./select.css">
<label for="period">统计周期</label>
<select class="craft-select" data-indicator="chevron" name="period" id="period">
  <option value="month">按月</option>
  <option value="year">按年</option>
</select>
```

**静态单选，可输入筛选。** 只取 [combobox.css](../examples/combobox.css) 和 [combobox.js](../examples/combobox.js)。使用唯一 ID、独立可见标签、空值首项与唯一的选项值。无脚本时仍能原生选择。按项目映射 `--paper`、`--control-edge`、`--control-height`、`--control-radius`、`--accent`、`--focus`、`--wash`，与同组普通字段对照。提示跟随最近的 `lang`，内置中文和英文。

```html
<link rel="stylesheet" href="./combobox.css">
<script defer src="./combobox.js"></script>
<label for="region">服务区域</label>
<select data-combobox name="region" id="region" required>
  <option value="">按名称筛选</option>
  <option value="e">东区</option>
  <option value="w">西区</option>
</select>
```

- 选定后由原 `select` 保留 ID、名称、业务值和变更事件。可编辑输入只接收标签和草稿，不重复提交。使用标签定位可见字段。外部改值时向原字段派发 `change`。校验、取消、清空、禁用、重置后同时查可见文字和 `FormData`。显式清空立即取消选择，未确认的非空草稿在 Esc 或失焦时放弃。
- 仅增强加载时存在的普通单选。动态远程数据、多选、分组、复杂校验、弹窗嵌套或受控框架组件需沿用项目能力。按需移植交互约定，避免第二套组件同时维护值。浏览器的 [base-select 增强](https://developer.chrome.com/blog/a-customizable-select) 与自定义搜索列表各自有适用条件，未经实测不承诺不同设备的弹出层完全一致。

短中文标签会用于必填提示。标签较复杂或业务有特殊要求时，在原选择框用 `data-required-message` 提供具体改法。长中文确认值和候选采用均衡换行。实测最窄容器，尤其核对最后的楼层、厅号和单位是否单字落行。

## 复制需要的部分

两页共享 [controls.css](../examples/craft-cards/controls.css) 的字体、间距、按钮、状态和焦点。离线复制整页时保留两个目录的相对位置，或把这份 CSS 放到页面旁并更新引用。用 `scripts/shoot.mjs` 从仓库根目录截图时可以指定 `--root examples`。

- **卡片**。从 [HTML](../examples/craft-cards/index.html) 取目标 `article` 和共用 `dialog`，从 [cards.css](../examples/craft-cards/cards.css) 取对应布局。在 [cards.js](../examples/craft-cards/cards.js) 中保留与按钮 `data-card` 同名的数据和弹窗逻辑。弹窗根据来源矩形做位移与缩放，开启减少动态效果时直接显示。
- **单个交互**。从 [HTML](../examples/craft-patterns/index.html) 按 `data-pattern` 找目标，从 [patterns.css](../examples/craft-patterns/patterns.css) 取控件和对应分组样式。[patterns.js](../examples/craft-patterns/patterns.js) 依编号分段，保留使用到的查询函数和该段逻辑即可。第 18 项直接复用上节的独立文件。
- **接入产品**。优先复用宿主的组件、设计变量和数据约定。示例的预约、确认和保存仅改变本页状态。第 19 项用本地计时器展示等待和重试，接入真实服务时按实际响应处理结果，不能用计时结束判断成功。

## 验证范围

[空间卡片测试](../tests/test_craft_cards.py)与[交互组件测试](../tests/test_craft_extended.py)会内联本地资源，在浏览器中检查状态、键盘返回、长文件名、320–1440 像素布局及 CSS 放大。中文组字采用合成事件。真实输入法、原生浏览器缩放、触屏、读屏和业务系统仍需在目标环境分别验证。

需要流光、点阵、着色器或游戏状态时读[特效与游戏](craft-effects-games.md)。需要独立复核时参照[精修与评审](craft-polish.md)，截图工具只准备材料。
