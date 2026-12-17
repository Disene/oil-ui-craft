# 可选工程交互核验（Fork 增强）

此文档是 `Disene/oil-ui-craft` 的**可选工程增强**，不是 Oil UI 官方 Pro 的代码或功能等价声明。原版负责设计方向、视觉方案、截图与评审；这里仅在**真实交互或状态会影响交付结果**时补充可执行断言与谨慎的证据汇总。

## 什么时候调用

- 新建或修改了列表→详情→编辑→返回、搜索筛选、导入、弹窗/抽屉、跨页导航、异步结果、错误恢复、刷新读回等**真实操作路径**。
- 页面存在焦点逃逸、文字/图表重叠、水平溢出、按钮失效、看上去通过却有 JS 异常等迹象。
- **不调用**：只是出设计方向卡、静态首屏候选，或者指定的低风险文案/颜色小改。只设计、未改代码时也不用假装已做浏览器业务验收。

## 执行方式（工具按需）

1. 遵照主 Skill `references/tools.md`，优先使用已有 `scripts/shoot.mjs` 对受影响视口截图或录屏。**不要重新运行独立截图器**。
2. 关键交互需要可重复验证时，准备一个小 JSON 旅程。使用可选依赖 Python Playwright 和 Chromium。可以用 `--browser-path` 指向现有浏览器，其次读取 `CHROME_PATH`，两者都没有时才自动查找。若环境禁止安装或启动浏览器，注明该项未验证。
3. 运行旅程：`python3 <skill>/scripts/ux_journey.py --spec <项目内旅程.json> --out <项目内证据目录>/journey`。`<skill>` 指本 Skill 的**绝对安装路径**，不是业务项目当前目录。旅程使用独立浏览器上下文，不共享用户日常浏览器会话；需要鉴权的真实流程必须在已获授权的测试环境中进行。
4. 选做汇总：`python3 <skill>/scripts/ux_gate.py --shoot <shoot生成目录>/report.json --journey <证据目录>/journey/result.json --out <证据目录>/summary.json`。任一源文件缺失时，不要把缺失当 PASS；只汇总现有且**确实执行过**的任务。

旅程 JSON 示例（选择器需用项目真实界面替换）：

```json
{
  "name": "dialog-keyboard-path",
  "viewport": "390x844",
  "baseUrl": "http://127.0.0.1:8080/",
  "steps": [
    {"action":"goto", "path":"/"},
    {"action":"click", "target":"[data-testid=open-dialog]"},
    {"action":"expectVisible", "target":"[role=dialog]"},
    {"action":"expectFocused", "target":"[data-testid=dialog-close]"},
    {"action":"press", "key":"Escape"},
    {"action":"expectHidden", "target":"[role=dialog]"},
    {"action":"expectFocused", "target":"[data-testid=open-dialog]"},
    {"action":"expectNoDocumentOverflow"},
    {"action":"screenshot"}
  ]
}
```

支持的动作以 `python3 <skill>/scripts/ux_journey.py --help` 和源文件 `ACTIONS` 为准。`expectText / expectValue / expectCount / expectAttribute / expectUrl / expectFocused` 会等待异步状态，避免“点击后立即读取一次”造成假阴性。`loadHtml` 只用于可信的本地小型静态 fixture，不代表真实服务器路由测试。

### 焦点和悬停有没有挤动控件

把以下片段放进页面就绪后的 `steps`。假设下一次 Tab 聚焦“编辑”，先查它是否变宽，再查悬停加粗时旁边的“保存”有没有被推开。

```json
[
  {"action":"rememberBox","target":"#edit"},
  {"action":"press","key":"Tab"},
  {"action":"expectFocused","target":"#edit"},
  {"action":"expectSameBox","target":"#edit","sizeOnly":true},
  {"action":"rememberBox","target":"#save"},
  {"action":"hover","target":"#edit"},
  {"action":"expectSameBox","target":"#save","tolerance":0.5}
]
```

每个 `target` 应唯一定位可见对象，比较时沿用上次记忆的同一选择器。报告中 `delta_px` 为后值减前值，默认逐项检查文档坐标 x、y 和宽高，任一项绝对变化超过 0.5 CSS px 即失败。页面滚动已抵消。嵌套滚动、固定或吸顶控件可用 `sizeOnly:true` 只查宽高。三种新动作不自动截取失败画面。测量只比较前后稳定状态，动画中途的跳动和焦点环裁切仍需看录屏或截图。

### 可见文字与表单值

选择器显示正确仍可能提交空值、旧 ID 或两个同名值。用 `expectValue` 检查可见输入，再用以下一步比对表单实际包含的字段。把这对断言放在确认、改选后取消、重置中最容易出错的位置。

```json
{"action":"expectFormValue","target":"#filters","name":"region","value":"w"}
```

`target` 唯一定位表单。字符串期望唯一项，数组期望按顺序完全相同，`[]` 表示没有该键，`""` 表示存在一个空值。先等相关界面状态稳定。这一步仅构造一次 `FormData`，会触发页面已有的 `formdata` 监听器，不点击提交，不把值写进 JSON 报告。仅在允许检查的页面使用。它不证明请求内容或服务端保存结果，手写 JSON 提交的应用应验证其实际数据路径。

## 必须明确的结果层级

| 报告字段 | 正确解释 |
| --- | --- |
| 旅程 `execution_status=pass` | 已运行所有指定步骤并满足断言；**不等于**视觉或业务通过 |
| 旅程 `status=attention` | 步骤可能全部成功，但检测到未捕获 JS/Console 错误 |
| 旅程 `status=fail` | 断言失败、工具错误或浏览器未能运行；停止宣称通过 |
| 汇总 `no_automated_findings` | 本次指定证据中无自动发现；**不能写成“UI/UX PASS”** |
| 汇总 `attention` / `fail` | 有待复核问题 / 证据或执行失败，分别处理 |

截图失败、跳过、检查报错或任一旅程步骤未通过时，汇总为 `fail`。页面加载不完整、Tab 走查有提示、焦点轮廓需要目测或未找到可见焦点时，汇总至少为 `attention`。汇总读取报告，不校验磁盘上的截图内容。

**最终验收还应由执行者实际查看截图及关键交互结果。** 真实业务数据口径、权限、同步状态、生产发布及历史 BUG 都由各项目自己的规范、测试和 Issue 负责，本 Skill 不储存它们。

## 范围与隐私

- **按实际风险选旅程**：通常只验证一条改动影响的完整路径；改共享组件再检查直接相关页面。不要默认启动多 Agent、多浏览器或全站检查。
- 测试应优先在**合成数据/测试账户**上执行。证据截图可能包含可识别业务数据，留在项目允许的证据目录，不上传公开 Fork。异常报告默认只存错误类别，不保存完整 Console 文本；断言中的目标选择器可能保留。
- 报告只证明执行过的路径和视口，不证明未覆盖的状态。Playwright 未安装、浏览器被组织屏蔽时，明确记录未执行，不下载依赖或尝试绕过限制。
