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
| 18 Combobox | 搜索空间 | ↑ ↓ 预览，Enter 确认，Esc 收起。中文组字时不接管候选键 |
| 19 Preferences | 设置来信提醒 | 改一项并勾选模拟失败，保存后可直接重试或恢复上次值 |

## 复制需要的部分

两页共享 [controls.css](../examples/craft-cards/controls.css) 的字体、间距、按钮、状态和焦点。离线复制整页时保留两个目录的相对位置，或把这份 CSS 放到页面旁并更新引用。用 `scripts/shoot.mjs` 从仓库根目录截图时可以指定 `--root examples`。

- **卡片**。从 [HTML](../examples/craft-cards/index.html) 取目标 `article` 和共用 `dialog`，从 [cards.css](../examples/craft-cards/cards.css) 取对应布局。在 [cards.js](../examples/craft-cards/cards.js) 中保留与按钮 `data-card` 同名的数据和弹窗逻辑。弹窗根据来源矩形做位移与缩放，开启减少动态效果时直接显示。
- **单个交互**。从 [HTML](../examples/craft-patterns/index.html) 按 `data-pattern` 找目标，从 [patterns.css](../examples/craft-patterns/patterns.css) 取控件和对应分组样式。[patterns.js](../examples/craft-patterns/patterns.js) 依编号分段，保留使用到的查询函数和该段逻辑即可。例如复制空间搜索时，一并保留 `place`、`placeList`、`placeHelp` 和 `placeStatus`。同页重复使用时要为每个实例分配唯一 ID，查询也限定到各自的容器。
- **接入产品**。优先复用宿主的组件、设计变量和数据约定。示例的预约、确认和保存仅改变本页状态。第 19 项用本地计时器展示等待和重试，接入真实服务时按实际响应处理结果，不能用计时结束判断成功。

## 验证范围

[空间卡片测试](../tests/test_craft_cards.py)与[交互组件测试](../tests/test_craft_extended.py)会内联本地资源，在浏览器中检查状态、键盘返回、长文件名、320–1440 像素布局及 CSS 放大。中文组字采用合成事件。真实输入法、原生浏览器缩放、触屏、读屏和业务系统仍需在目标环境分别验证。

需要流光、点阵、着色器或游戏状态时读[特效与游戏](craft-effects-games.md)。需要独立复核时参照[精修与评审](craft-polish.md)，截图工具只准备材料。
