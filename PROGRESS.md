# WitchlightAstra · 2026-12-30

**M0 通过，下一步 M1。** 测试舞台「巫光星仪」不是模组地点。五章 41 处核心地点、128 个编号区域、179 张图与 4 份尺寸说明均已索引。PDF 页号从 1 起，中文以书签为准，路线图异名保留在 alias。grid 是图格数，未标定的地图为 null，不能按默认五尺套用。

- WSL 在本目录运行 `npm run dev`。当前使用本机已有包的未跟踪链接，不曾联网安装。新环境需手动 `npm install`、`npx playwright install chromium`；仅重新索引需要 `python3 -m pip install pymupdf Pillow` 和 `npm run index`。
- `npm run build` 通过，571916 字节，主包体积提示，未包含 Reference；开发服务直取资料返回 403。`npm run screenshots` 针对最新 dist。M0 见 `artifacts/screenshots/m0/{orbit,iso,mobile}.jpg`、`report.json`。
- 两轮三视图均已看图，调整星盘镶纹、背景、雾与构图。Chromium SwiftShader：18–19 次绘制，17380 三角面；像素与交互检查通过，0 控制台错误、0 失败请求，四轮同状态重载保持 19 几何、1 纹理。非硬件帧率或长期堆内存证明。
- 相机现为框架，地面定高，碰撞、室内定位与完整环境控制尚待场景接入。M1 先读 D12 及 B1–B19，核对官方 049/050 与社区 42×57；未达到美术标杆不得进入 M2。
