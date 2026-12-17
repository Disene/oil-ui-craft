# 工具

本目录脚本无需读源码，命令中的 `<skill>` 替换为 Skill 安装目录；完整选项与报错示例见 `--help`。

生成文件前先按 [任务工作区](workdir.md) 确定过程目录（默认 `.oil-ui/<任务名>`，显式输出路径优先）。

截图优先使用任务指定或宿主专用工具，否则用 `shoot.mjs`（独立临时浏览器 + 自动可读性检查）。`--steps` 已走过的交互不再另开浏览器重跑，仅连续复杂交互才补用通用浏览器；缺 Node 22 或本地浏览器时再回退。

## 宿主工具

宿主自带截图、素材、生图或对比页工具时，直接用宿主的，不运行本目录里对应的脚本，例如 DeepSeek Harness 的 `oil_ui_shoot`、`oil_ui_media`、`oil_ui_image`、`oil_ui_explorer`。本 Skill 里写的命令行参数对应工具里的同名字段，连字符改成驼峰：`--stitch` 对应 `stitch`，`--match-width` 对应 `matchWidth`；`--full` 对应 `fullPage`；多组 `--steps` 对应字符串数组 `steps`。宿主有状态工具（如 `oil_ui_skill_status`）时，生图来源和版本以它报告的为准，不另跑 `check_update` 脚本。

## 截图和录屏

### 什么时候截，截多少

截图分两种用途，不要混在一起：

- **看一眼**：改完一批，想看效果。只截当前这一屏，一条命令。把一批改动攒在一起改完再截，不是每改一处截一次；页面没有变，就不重复截。
- **取证**：送评审或交付前保留标准视口图。跨设备响应式任务用 `--size desktop,mobile`（1440×900、390×844）；明确只做手机或桌面时只取那一端。按需带一两个代表交互态，用 `--steps` 走真实操作；页面本来就读查询参数时才用 `--states`，不为截图给页面加 `?state=` 路由。长页才加 `--full`（`fullPage: true`）；页面不适合截整页时工具会提示，照提示改截视口。比较状态加 `--sheet`，遮字加 `--mask`；方向预览每个只截首屏。

动效默认用 `--frames` 生成带时间的序列图，或让评审者打开页面直接操作。只有确实要判断正常速度下的手感、且评审能播放视频时才用 `--record`，不为交付而录屏。确实需要整套证据时用 `--evidence --frames <帧数>`；满足上述录屏条件才加 `--record`。

每一轮评审只重新取这一轮改动影响到的证据。没有动过的状态和动效，沿用上一轮的文件，交接时注明哪些是沿用的；拿不准有没有被影响到，例如改了共享样式，就重取那一项。评审者只提出扩大覆盖、却说不清哪条判断缺少依据时，不补图也不加一轮。

### 常用命令

跨端响应式页面：

```text
node <skill>/scripts/shoot.mjs index.html --size desktop,mobile --out shots
```

需要首屏、整页与评审素材一起看时，只跑这一条：

```text
node <skill>/scripts/shoot.mjs index.html --size desktop,desktop:full,mobile --review-pack --out shots
```

静态截图默认智能快结算（不放宽 `lint`，显式传 `--wait` 时按指定时长等待）；正常截图保持 PNG 原图，视觉评审优先读 `--review-pack` 生成的单边 ≤1600px 轻量 WebP 评审图，体积远小于原图且更利于多模态读图。

| 要什么 | 加上 |
| --- | --- |
| 按任务设备取标准视口 | 跨端用 `index.html --size desktop,mobile --out shots`；单端用 `--size mobile` 或 `--size desktop`（省略尺寸默认手机；只看整体可加 `--thumb`） |
| 验收布局稳定性和键盘操作 | `--size desktop,mobile --audit`，另开弱网无缓存页面，原页按 Tab 走查。配合 `--steps` 只执行一次动作，加载与交互分别取 CLS，较高值及明细见 `report.json` 的 `audit` |
| 同一次页面打开内同时截视口、整页与评审图 | `--size desktop,desktop:full,mobile --review-pack`（原图保持 PNG，另出单边 ≤1600px 的轻量 WebP 评审图） |
| 一次截完多个候选并出并排图 | 直接传候选目录（如 `explore`）或多个 HTML 文件，同一次浏览器会话截完并自动出 `sheet.png` |
| 只看改过的局部组件或区域 | `--selector ".card"`，自动滚入视口并只截该元素区域 |
| 页面本来就用 URL 参数切视图 | `index.html --param tab --states queue,points --out shots`，如 `?tab=points` |
| 一次取多个交互态并命名 | `--steps "open: click .open" --steps "submit: click .open; fill #name 内容; click .submit" --out shots`；各组重新打开页面，组内写全入口步骤 |
| 核对键盘焦点的外环间距 | `--focus-check --steps "key Tab; key Tab"`，按目标在实际 Tab 顺序里调整步骤 |
| 需要核对长页滚动动效 | `--frames 8 --steps "scroll 600; scroll 600; scroll 600"`，按页面长度多写几步；录屏条件见上文 |
| 精准还原时按需辅助对照 | `--compare 参考.png --size <参考逻辑视口>`；生图适配不强制像素差分 |
| 给用户指出问题：在元素上画框、标编号 | `--mark "1=.page-head .btn; 2=.toggle-row"` |
| 看清一段过渡 | `--frames 8 --steps "click .open"`，只出带时间的序列图；录屏条件见上文 |
| 把几张图拼成一张对比图，不需要页面 | `--stitch a.png --label 修改前 --stitch b.png --label 修改后` |
| 把页面与参考稿并排比差异 | `--size <与参考图同逻辑尺寸> --compare ref.png`（参考图是整页长图时用 `--size desktop:full` 单独跑；不要拿长图同时比手机与 900px 首屏） |
| 按共有元素统一比例并裁同一区域 | `--stitch a.png --match-width 240 --stitch b.png --match-width 300 --crop "0,0,800,600"`；以首图元素宽为准，裁切坐标在统一比例后；已知倍数时各图改用 `--scale`，完整写法见 `--help` |

用真实视图或命名动作组合批，生成具名 PNG 和单份 `report.json`（两者合用时每视图跑全套动作）。完整动作见 `--help`，拿不准先加 `--dry-run`。

本地路径和 `file:///` 均保留查询参数与锚点（含 `?`/`&`/`#` 时整体加引号），参数合并顺序为原地址 → `--query` 覆盖 → `--states` 覆盖。

### 焦点截图

`--audit` 走查页面的 Tab 路径和布局偏移，`--focus-check` 检查指定步骤落到的控件轮廓。两者可与 `--steps` 同用。截图工具在 500 CSS px 以下（含 500）模拟触控，桌面窄弹窗和侧栏应在实际桌面宿主复核输入方式和仅悬停提示。

对受影响路径用 `--focus-check --size desktop,mobile --steps "focus: key Tab; key Tab"`，从真实入口 Tab 到目标。每张视口图在 `report.json` 的对应数组项中记录 `focusOutline`，包含活动控件与可测的描边宽度、间距（CSS px）。外距超过 4px 时提示复核归属感。这个经验值不构成合规或审美标准。没有 `:focus-visible` 目标，或轮廓由原生样式、阴影、伪元素、代理控件等绘制时，看报告中的未测状态并实看截图。[焦点设计](craft-interaction.md#焦点轮廓与控件边界)

### Craft 细节检查

标准截图加 `--craft-check`，默认截图用法不变。以下命令从仓库根目录运行，换成实际页面时按其选择器和允许执行的动作调整。

```sh
node scripts/shoot.mjs examples/craft-bookshop/edit.html --root examples --size 1280x800,390x844,320x844 --craft-check --steps "select #store 城市文化中心地下一层联合展售点; fill #qty 0; click button[type=submit]" --out shots
```

| `lint` 提示 | 到原图核对 |
| --- | --- |
| `craftInlineLink` | 简单正文链接与邻文字形相同，无下划线等常见线索，且同色或实色之间的对比度低于 3∶1。此处只比较两种文字颜色。还需看各自对背景的对比度、触屏与键盘反馈。导航和独立入口另看。 |
| `craftPickerSpace`、`craftPickerDouble` | 原生单选框有可量取的末端小图标时，检查图标加内缩是否超出预留宽度，或是否同时启用原生箭头。适用于单层定尺寸背景图和部分绝对定位的 picker 图标。系统菜单、外层伪元素和复合控件看实图。 |
| `craftComboTarget` | 已展开的组合框仍指向不存在或隐藏的活动候选。输入筛选词后试方向键、Enter 与取消。 |
| `craftSelectWidth` | 估算单选框当前值与最长选项宽度。系统箭头按 16px 估算，`base-select` 绝对定位在内边距里的图标不重复扣宽。浏览器差异与完整值另行展示需结合实图判断。 |
| `craftSelectFamily` | 对照画面里静止、可用的单选 select 与同组首项，提示字体、内距、表面高度、底色、圆角、上边线、箭头模式和可量取图标的差异。普通表单与弹窗默认同组，各工具栏、导航和表格单独看。明确有用途的变体可在组件或容器上标 `data-craft-variant="compact"`，同名变体仍互相比较。首项不一定正确。用户态、跨页面、自绘组合框和弹出菜单要另看实图。 |
| `craftFieldSurface` | 同表单、字段组或对话框内的输入和选择底色不同。只比较可解析的纯色及其透明祖先，复杂图层和有意的状态差异需目测。 |
| `craftFrame` | 表单分组和输入框都有四边描边、相同正圆角。试着拿掉外框比较层级。 |
| `craftOrphan` | 简单中文标题、表头、加粗文本或 Craft 组合框可见选值的最后一字另起一行。检查列宽、断行及内容，不自动缩小字体。 |
| `craftLabelBreak` | 两至四字的中文短标签或表头最后一个字单独换行。检查窄列和相邻按钮，刻意的竖排另判。 |
| `craftStatusOverlap` | 固定的状态或告警与页头、主标题、主区聚焦按钮的文字矩形相交。需要在反馈仍显示时截图，实际堆叠与透明效果看原图。 |
| `focusOutlineGap` | 有可见焦点时测量描边。专门验证某一步是否真的落到焦点时再加 `--focus-check`。 |
| `craftFocusLayers` | 当前报错字段有异色边框和显式外轮廓或单层实心外环，含零间距、程序聚焦及紧贴的直接父层。空提交后立刻截图，再按 Tab 回看。跳过系统强制色、自动轮廓。多重阴影、伪元素及复杂包裹层需看实图。 |
| `craftFocusConflict` | 正常字段聚焦时，边框和轮廓与同一表单内另一可见字段的错误边色相同。检查移动焦点时错误是否仍然清楚。只检查有明显色相的实色，不按颜色名称判定。 |
| `craftFocusClip`、`craftFocusOverlap` | 将轮廓宽度与偏移相加，比较外扩范围、滚动或裁切容器和相邻可聚焦元素。估算基于单个矩形，不涵盖多行、变换、圆角细节、层叠顺序与阴影。无提示时仍需看颜色、形状和选中态。 |

检测本身不改表单值，不打开选项，不代替键盘路径。可加 `--audit` 走查 Tab。结果是待复核线索，检查通过不涵盖业务、可访问性或视觉品质。不要对缩略图、录屏或动效序列使用此选项。

**先核对截图里的状态是否正确。** 如果用 `key Tab; key Enter` 后仍停在列表，不能把这张图当成详情证据。在 Windows Chrome 158 上，上游与 Fork 的截图脚本都曾停在已聚焦按钮。用真实点击补拍目标画面，另用浏览器或[工程旅程](engineering-acceptance.md)的 `press`、`expectVisible` 和 `expectFocused` 验证键盘激活与返回。点击成功不代表键盘通过。

### 检索和下载真实素材

在项目工作目录运行，后续命令也在同一目录，搜索结果的编号才接得上：

```text
node <skill>/scripts/curate-media.mjs search "<关键词>" --kind texture --limit 6 --sheet --dir candidates
node <skill>/scripts/curate-media.mjs search "<一组词> | <另一组词>" --sheet --dir candidates
node <skill>/scripts/curate-media.mjs preview V1,T2 --sheet --dir candidates
node <skill>/scripts/curate-media.mjs fetch C1,T2 --dir assets --sheet
node <skill>/scripts/curate-media.mjs fetch V3 --dir <不上线的参考图目录>
node <skill>/scripts/curate-media.mjs fetch T2 --maps all --resolution 1k --dir assets
```

`--kind` 支持 `all|texture|design|photo|blueprint|map|plate|science|video`。信源包括材质库、欧美与日本的博物馆和图书馆馆藏、NASA，各类别对应哪些信源见 `--help`。`all` 交错取各信源；用 `|` 可一次搜几组词。关键词多用英文，东亚题材可直接用中日文，简体搜不到时换繁体或日文写法。

结果存入 `.curate-cache.json`，编号跨次搜索保留。每项 `use` 说明用途：`page` 可放进页面（CC BY/BY-SA 要署名），`check` 先看来源页，`reference` 不能放进页面；`--use page` 只留第一种。

`search --sheet` 和 `preview` 出带编号、用途和原图尺寸的联系表 PNG，直接读这张图挑选，不要只看标题；同时给每项算 `look`（四边色、是否浅色纸底、哪些区域干净可压字等），并出 HTML 联系表。`fetch --sheet` 出本地联系表并检查真实宽高、完整解码；视频自动截首帧 poster。

贴图默认下载 1k Diffuse，`--maps all` 拉取 Diffuse、Roughness、OpenGL Normal JPG 并校验大小与 MD5；使用与许可见 [配图](media.md#真实贴图与科学工程素材)。下载及 poster 自动写入同目录 `SOURCES.md`，兼容 `fetch "<URL>" --out assets/<文件名> --note "来源说明"`。全部选项见 `node <skill>/scripts/curate-media.mjs --help`。

### 看结果

交给评审前先自查截图：确认已加载完、WebGL 非空、遮字版未误盖图形，有错先重截。序列图与截图终态不一致时以截图为准；序列图可判断状态变化，但不能据此宣称正常速度手感已验证。

确需自写 Puppeteer/Playwright 脚本时，加 `--use-mock-keychain --password-store=basic` 并用临时用户数据目录，避免 macOS 反复弹钥匙串授权。

标准截图（非 `--thumb`）在 `report.json` 中记录 `issues` 和 `lint`。对比度按上游提示：小于 14px 的文字及输入框占位符低于 4.5:1，其余普通文字低于 3:1，大字低于 2.5:1。位置、字号、数字对齐、键盘可聚焦性、仅悬停操作、边框/阴影、卡片、状态和字重等提示结合真实截图与项目规范核对。品牌色、状态语义和项目规定的组件边界按实际需要保留。401/404 等非画面问题记入交付。

## 写可操作的小样

方向探索阶段的首屏不做交互，用不到这一节；选定方向后做完整页面时再用。存量项目优先沿用已安装的组件库、图标库、样式体系与技术栈。新建项目按用户约束、技术栈和主要交互选择组件基础，原生控件、轻量基础组件或完整组件库均可，不强制引入完整库；已有工程或交付约定优先于下面的独立 HTML 小样做法。

独立小样不额外引入构建链，用原生脚本或轻量库实现真实的筛选、切换与详情交互。正式入口 HTML 的本地依赖放到同目录的 `vendor/` 再引用，过程小样及其依赖才放任务目录。
\n`--compare` 只对每个尺寸的**主截图**比对（不含 `desktop:full` 附带的整页图）；参考图与目标尺寸不匹配时只比重叠部分并在结果里提示高度差。需要整页对照时单独跑 `--size desktop:full --compare <长图>`。
