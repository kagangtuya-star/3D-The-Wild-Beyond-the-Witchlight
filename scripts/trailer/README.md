# 实机预告片

在仓库根目录执行。依赖项目已有的 Three.js、Vite、Playwright，以及 Python 3、NumPy、FFmpeg 和 ffprobe。WSL 下优先使用 Windows Node、Chrome 和 FFmpeg 采集，WSL 负责构建、配乐、封装和复检。

```sh
npm run build
node scripts/trailer/player.mjs
python3 scripts/trailer/score.py
bash scripts/trailer/run.sh
```

先查看 `artifacts/trailer/preview-sheet-01.jpg`。每个镜头的首、中、末帧，机关帧及遮挡高风险帧均按成片时间采集。修订后重新预览。通过审片再执行：

```sh
bash scripts/trailer/run.sh --final
node scripts/trailer/finish.mjs
python3 scripts/trailer/check-race.py
```

`check-race.py` 检查两版 21.5–24 秒蜗牛赛道镜头下方的逐帧亮度突跳。可指定单个视频路径复测。若调整这段机位或时间轴，需重新核对取样区域和阈值。

合成默认使用 `witchlight.mjs` 的梦核调色和高光柔化。分段保持原色，勿在采集时另开实机滤镜。只改调色时直接重跑 `finish.mjs` 即可。

分段重拍示例：`bash scripts/trailer/run.sh --final world`。可选段为 `common`（0–31 秒）、`endings`（玩家尾声）、`mirror`（完整片镜门）、`world`（40 秒后）。改动共享段后两版均需重新封装。不要在采集过程中覆盖构建。只需单版时可运行 `node scripts/trailer/finish.mjs SpoilerFree` 或 `node scripts/trailer/finish.mjs Full`。

第一章使用剥离目录、旧导览与后续场景加载分支的专用构建。时间轴、页面及场景加载器分别检查边界。音轨在 48 kHz 下每帧对应 800 个采样，以鼓轨能量峰核对镜头节拍。最终检查包含全片视频解码、相邻帧哈希比对、音轨解码与响度复测，结果位于 `artifacts/trailer/work/*-qc.json`。`final-sheet-*.jpg` 每两秒一帧，需另行目视验收。
