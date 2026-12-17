# Oil UI 公开资料与 Craft 改进方向

**优先验证一条完整任务。** 例如从列表找到一条记录，打开编辑面板，修正输入错误，保存并返回列表。把这条路径跑通，才能知道原型里的控件能否复用、改版后有没有丢状态、窄屏能不能完成同一件事。

## 公开资料能确认什么

- **上游开源版。** [Oil UI 0.37.0 的入口指令](https://github.com/oil-oil/oil-ui/blob/456e6cf29db8a19c5d709aaedd8f11e5b03448c0/SKILL.md) 已要求区分视觉、流程与新功能，盘点组件和变量，留基线截图，复用项目组件并列出规范冲突。[上游仓库](https://github.com/oil-oil/oil-ui#open-source-vs-oil-ui-pro) 也公开了按需多方向比较、浏览器截图、独立评审、Oil UX 和 Oil Motion Effect。指令可以核查，具体执行仍取决于宿主能力。
- **厂商的 Pro 描述。** [产品页](https://ui.oiloil.org/pro/) 和 [方法演示](https://ui.oiloil.org/intro/#act-pro) 介绍了更深入的改版、工作台、组件与复核流程。没有查阅付费包，无法确认内部实现、原型清单或实际效果。下表后两列是 Craft 的独立建议。
- **样本边界。** [官网画廊](https://ui.oiloil.org/) 可按任务找构图参考。[四款 Skill 对比](https://ui.oiloil.org/guide/ui-design-skills-tested/) 的 Oil UI 画面来自开源版 0.24.2，更新版本列表时没有重新生成。它不能证明当前开源版、Pro 或 Craft 谁的效果更好。

## 从公开描述到可验证的改进

| 公开描述 | Craft 可以怎样做 | 如何判断有效 |
| --- | --- | --- |
| [存量改版与任务简化](https://ui.oiloil.org/guide/existing-project-ui-renovation/) | 固定入口、权限、样本和完成条件。先定位一次绕路，再决定调整文案、布局或步骤。 | 用同一条记录改前改后各走一次。核对保存结果、返回位置和失败恢复，再比较点击、跳页、回退次数。保留必要确认。 |
| [原型映射与并排检查](https://github.com/oil-oil/oil-ui#open-source-vs-oil-ui-pro) | 对改动处列出原型元素、项目组件、样式变量、交互约束及有意保留的差异。例如原型里的选择框沿用项目已有的搜索和清空行为。 | 两侧固定文案、宽度和状态，比较默认、展开、错误画面。再用键盘选值并核对实际提交值。 |
| [多页一致性与 DESIGN.md](https://ui.oiloil.org/guide/ui-design-skills-tested/) | 从代表页找出共享规则、局部例外和冲突来源。只把已确定且授权写入的规则更新到项目现有规范。 | 并排看列表、详情与编辑页。核对同名操作、导航、间距和返回行为，检查共享组件的另一处调用是否受影响。 |
| [后台和工作台](https://ui.oiloil.org/guide/dashboard-workspace-design/) | 横向比字段用表格，逐条处理用队列，编辑并看属性用画布和检查器。根据容器宽度决定并排或切换。 | 筛选后打开对象，再返回。检查筛选条件、滚动位置、焦点、批量选择范围。区分当前查看项与勾选项。 |
| [表单、弹层与单组件](https://ui.oiloil.org/intro/#act-pro) | 以真实的长选项和报错内容设计控件。明确等待、失败、重试、取消后的输入与焦点去向。 | 触发一次无效输入和一次保存失败。恢复后保留有效输入，重复操作不会多次提交。用键盘打开、退出并继续原任务。 |
| [方向比较](https://ui.oiloil.org/guide/ui-design-skills-tested/)与[独立复核](https://ui.oiloil.org/guide/real-screen-blind-review/) | 比稿时检查各方案是否重复同一布局。精修时把缺陷定位到具体视口、状态和区域。 | 改后重走原失败路径并看同状态截图。独立评审需隔离上下文。只有作者检查时标明自查。厂商可选的深度打磨以 9 分为目标，最多三轮，不能代替任务结果。 |
| [品牌页的前后景与整页风格](https://ui.oiloil.org/art-landing/) | 用有权使用的素材分离背景、可读文字和前景。把构图原则延续到内容区与页脚。 | 检查窄屏裁切、长标题、主操作可达性及减少动态效果时的静态画面。 |

[工作台指南](https://ui.oiloil.org/guide/dashboard-workspace-design/) 的 10 类工作台、[Pro 页](https://ui.oiloil.org/pro/) 的 19 套卡片与交互结构、[对比指南](https://ui.oiloil.org/guide/ui-design-skills-tested/) 提到的 22 种艺术官网业务版式各有用途。数量相同也无法推断内容相同。[Craft 本地示例](../examples/index.html) 可供单独试用。

## 建议先复测的场景

[此前的 Windows 对比](VALIDATION.md) 在 320px 宽度观察到长选项被截断，Craft 样本还出现单字换行。保留同一组中文选项，分别在主视口、390px、320px 打开选择框，选中最后一项，触发错误、修正并返回。从截图核对长名称能否区分、箭头与焦点是否被裁切，同时检查选值和返回位置。只测页面没有横向滚动会漏掉控件内部截断。

交互细节可直接查 W3C 的[模态对话框键盘模式](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)、[输入错误识别](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html)和[状态消息](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)。模态框关闭后通常应回到触发控件，自动检测到的输入错误要用文字指出出错项和原因，无需移动焦点的保存结果应能被辅助技术识别。截图不能验证读屏播报。
