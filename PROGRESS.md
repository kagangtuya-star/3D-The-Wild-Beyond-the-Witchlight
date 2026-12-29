# WitchlightAstra · 2026-12-30

**M0、M1 通过。下一步 M2 棱境全境与转场。** 默认加载小屋，`?stage=m0` 为测试星仪。五章 41 处核心地点、128 个编号区域、179 张图与 4 份尺寸说明均已索引。PDF 页号从 1 起，中文以书签为准，路线图异名保留在 alias。grid 是图格数，未标定的地图为 null，不能按默认五尺套用。

- WSL 在本目录运行 `npm run dev`。当前使用本机已有包的未跟踪链接，不曾联网安装。新环境需手动 `npm install`、`npx playwright install chromium`；仅重新索引需要 `python3 -m pip install pymupdf Pillow` 和 `npm run index`。
- M0 的 `npm run build` 通过，571916 字节，主包体积提示，未包含 Reference；开发服务直取资料返回 403。`npm run screenshots -- m0` 针对最新 dist。M0 见 `artifacts/screenshots/m0/{orbit,iso,mobile}.jpg`、`report.json`。
- 两轮三视图均已看图，调整星盘镶纹、背景、雾与构图。Chromium SwiftShader：18–19 次绘制，17380 三角面；像素与交互检查通过，0 控制台错误、0 失败请求，四轮同状态重载保持 19 几何、1 纹理。非硬件帧率或长期堆内存证明。

## M1 检查点

- 已读 PDF 62、79 的水文描述、82 的 D12、86–96 的小屋完整正文与 B1–B19，看过 049/050、社区图和插画。地图 2.4 每格 5 尺，整张图 42×57 格不是单层尺寸。共用井心原点，首层 35 尺，低层层高 10 尺，顶层 20 尺。B1→B7 和 B10→B18 对位。原图实有第三层，故增加 3F。屋脊造型、灯饰、岸线、日光补光、潮位相对基准为艺术处理；四条晾衣绳暂接临时锚桩。
- 左侧切层与隐顶，右下调节屋顶、天光、潮位、雾量及主持人标记，默认玩家展示。H 隐藏/恢复，双击画布恢复。选择楼层后可漫游；碰撞覆盖墙体和楼板边界，不模拟家具和自动爬楼。主持人可穿墙、手选 42×57 本地整图校准；隐藏界面、导出与玩家模式均排除底图和暗门标记。
- `npm run build` 通过，626984 字节，主包体积提示，未包含 Reference。`npm run screenshots` 通过，`artifacts/screenshots/m1-bavlorna/` 有 overview、close、rear、shore、first、second、attic、flood、workshop、dining、hoard（1920×1080）和 mobile（390×844）JPG 及 report.json。
- 六轮用本地拼图检查所有生成视图，见 `artifacts/review/m1-1.jpg` 至 `m1-6.jpg`。前三轮调整倒影、曲瓦、圆窗、井水、雾、曲撑、墙帽穿板、垂藤和灯饰。后三轮核查背面和室内，改叶簇、补天花板、重做柳条马头、沙漏柜、餐厅和铜蛙，调整水梯开孔及外梯；第五轮移动端截图前发现复选框阻断穿墙按键，第六轮已修复并全量复验。
- Chromium SwiftShader 主视角主通道 87 次绘制、501626 三角面（不含倒影和阴影），0 控制台错误、0 请求失败。房号实测 6/11/2，玩家模式 0。对图、导出隔离、墙体与门洞测试通过。四轮重载并切网格后维持 17 几何、4 纹理，旧舞台、场景与网格弱引用均已回收。未验证真实显卡帧率或长期内存。
