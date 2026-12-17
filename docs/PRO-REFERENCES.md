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

## 按设计问题选案例

**先选一个与当前任务相似的案例。** 看它如何处理一次具体操作，再用项目自己的内容复测。奖项只说明获评类别，产品团队的改版记录和作者演示可用来核对做法。右栏是 Craft 的建议。

| 设计问题与案例 | 打开后看什么 | 可借鉴的做法与适用边界 |
| --- | --- | --- |
| 工作台层级 · [Linear 2026 年 3 月改版](https://linear.app/now/behind-the-latest-design-refresh) | 并排看侧栏改版图，分别看图标大小、非当前项文字和行间距。再看正文区减少了哪些分隔线。 | 保持记录数量不变，只调导航的视觉权重。检查能否同时找到正文首项和当前栏目，保留足够的文字对比度。 |
| 跨类型任务 · [Airbnb 2025 年 5 月改版](https://news.airbnb.com/airbnb-2025-summer-release) | 对照 Explore 与 Trips 的截图。预订前按住宿、服务、体验找内容，预订后按天看入住和活动安排。 | 同一批记录分别按“找什么”和“接下来做什么”组织。若任务按优先级处理，别强套时间轴。 |
| 并排比较 · [Rijksmuseum 馆藏](https://www.rijksmuseum.nl/en/collection/art-explorer/comparer)（[2025 Webby 最佳用户界面双奖](https://winners.webbyawards.com/2025/websites-and-mobile-sites/features-design/best-user-interface/333807/rijksmuseum-collection-online)） | 选两件作品，放大比较同一类细节。留意从选对象到看局部时，如何辨认两侧作品。 | 比较版本时固定对象名和对应区域。若只需核对价格、日期等数值，直接按列对齐。 |
| 数据叙事 · [Searching for Birds](https://searchingforbirds.visualcinnamon.com/)（[2026 Webby 最佳数据可视化大众票选奖](https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-data-visualization/384216/searching-for-birds)） | 在蛋形图里查看鸟种详情，再看三列图如何对照观测记录、搜索热度与种群数量。 | 用插画引入对象，用对齐的图表比较指标。保留各列的统计范围，不能把搜索热度当作数量。 |
| 品牌长页 · [Shopify Winter ’26](https://www.shopify.com/editions/winter2026)（[2025 年 12 月发布](https://www.shopify.com/news/winter-26-edition-merchant)，[2026 Webby 最佳首页奖](https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-home-page/372642/the-renaissance-edition)） | 从文艺复兴主题首页进入 Checkout，再用搜索定位一项更新。比较首屏、章节和条目的图文比例。 | 让主视觉交代主题，目录沿用用户熟悉的业务词。查具体功能时应能跳过叙事。 |
| 图表联动 · [Tide Guide 操作说明](https://tideguide.com/help)（[2026 Apple 设计大奖视觉图像类](https://www.apple.com.cn/newsroom/2026/06/apple-reveals-winners-of-the-2026-apple-design-awards/)） | 在 App 的潮汐图上按住拖动，看潮高和其他可用读数怎样随同一时刻变化。 | 多图共用一个时间点，快速来回拖动检查读数是否同步。时间和单位要能直接读出，不靠背景色推断。 |
| 异步反馈 · [CapWords 团队访谈](https://developer.apple.com/articles/capwords)（[2025 Apple 设计大奖乐趣横生类](https://www.apple.com.cn/newsroom/2025/06/apple-unveils-winners-and-finalists-of-the-2025-apple-design-awards/)） | 看照片中的物体如何变成词汇贴纸，区分识别时的微动效和识别后的单词、读音反馈。 | 用原对象衔接等待与结果。试一次超时，确保动画不会提前表示成功，关闭动效也能识别当前状态。 |
| 连续操作 · [Emil Kowalski 的 Sonner 实作](https://emilkowal.ski/ui/building-a-toast-component) | 在前两组演示中分别快速连点 Add toast，盯住最早那条通知，比较它是跳到新位置，还是从途中平滑改向。 | 在前一次移动结束前再次触发，检查位置和顺序。不要为了播完动画而锁住操作，也别让需处理的错误随通知消失。 |

## 组件细节到哪里查

- **字体层级与中文。** 用 [Geist Typography](https://vercel.com/geist/typography) 看标题、正文、标签和数字的搭配，用 [Semi Design](https://semi.design/zh-CN/basic/typography) 与 [Ant Design](https://ant.design/docs/spec/font-cn/) 对照中文字体规则。回到产品实际字体，复查汉字、数字、单位混排，窄屏换行与字重缺档。
- **层级与材质。** 看 [Apple WWDC25](https://developer.apple.com/videos/play/wwdc2025/356/) 中控制层和内容的关系，再看 [Atlassian 圆角与焦点](https://atlassian.design/foundations/radius)。用当前内容试明暗背景和手指滚动。材质妨碍文字或焦点辨认时，优先稳定的表面。
- **链接和下划线。** 对照 [Fluent 2 Link](https://fluent2.microsoft.design/components/web/react/core/link/usage) 和 [Adobe Spectrum Link](https://spectrum.adobe.com/web/swc/components/link)，在正文与独立入口各放一次同一个链接。遮住鼠标，确认仍能认出可点击范围。在导航里，把表示当前位置的标记和键盘焦点分开看。
- **选择器和箭头。** 在 [Vercel Geist Select](https://vercel.com/geist/select) 和 [Base UI Select](https://base-ui.com/react/components/select) 中试展开、换选和取消。分别观察紧凑表单的触发器、列表中的勾选、键盘移动和关闭结果。需要边输入边筛选时另看 [React Aria ComboBox](https://react-aria.adobe.com/ComboBox)。用两个只差末字的真实选项重测。
- **动作和中断。** 试 [Emil Kowalski 的动效对照](https://emilkowal.ski/ui/good-vs-great-animations)。触发、立刻反向、切到下一项，对比起点、对象连续性和收尾。回到项目关闭动效，再检查同一操作是否仍有及时反馈。
- **规范的用途。** [GOV.UK 提问页](https://design-system.service.gov.uk/patterns/question-pages/)适合判断何时需要一句提示。[WCAG 2.2 焦点外观](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html)是 AAA 级面积和对比度要求，没有统一规定正的轮廓间距。焦点贴边、内收还是留空，结合控件填色、相邻空间和裁切决定。
