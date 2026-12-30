# WitchlightAstra · 巫光之外的荒野 3D 沙盘

> 《巫光之外的荒野》（*The Wild Beyond the Witchlight*）浏览器端交互式三维世界与 TRPG 立体沙盘  
> Interactive Browser-Based 3D World & TRPG Diorama Atlas for *The Wild Beyond the Witchlight*

[中文](#中文) | [English](#english) | [实机预览 / Preview](#实机预览--preview) | [版权声明](#版权与免责声明) | [Disclaimer](#copyright--disclaimer)

---

## 实机预览 / Preview

> 以下为开启「梦核色调（Dreamcore）」后的实机画面（100% 浏览器端实时程序化生成）。默认仅展示**第一章·巫光嘉年华**，玩家可安全浏览。  
> Real-time WebGL 2 captures with **Dreamcore** grading enabled. Only **Chapter 1: Witchlight Carnival** is shown by default (spoiler-free for players).

### 第一章 · 巫光嘉年华（玩家无剧透 / Spoiler-Free）

<!-- 玩家无剧透分享版视频位置：在 GitHub 网页编辑器中将 WitchlightAstra-Trailer-SpoilerFree-720p.mp4 拖入下方 -->
> 🎬 **玩家无剧透实机预告（40s）**：*（待上传 `WitchlightAstra-Trailer-SpoilerFree-720p.mp4`）*

![巫光嘉年华 · Witchlight Carnival](media/dream-carnival.jpg)

<details>
<summary><strong>⚠️ 剧透警告：点击展开后续章节（第 2–5 章）精选画面与完整版预告（仅建议主持人查看） / Spoiler Warning: Ch. 2–5 Previews &amp; Full Trailer (DM View)</strong></summary>

<!-- 全境完整版视频位置：在 GitHub 网页编辑器中将 WitchlightAstra-Trailer-Full-720p.mp4 拖入下方 -->
> 🎬 **全境完整版实机预告（90s · 含剧透）**：*（待上传 `WitchlightAstra-Trailer-Full-720p.mp4`）*

![棱境全境 · Prismeer Overworld](media/dream-prismeer.jpg)

| 此境 · 巴弗洛娜的小屋剖切 · Bavlorna's Cottage | 彼境 · 纺车树 · Loomlurch |
| :---: | :---: |
| ![巴弗洛娜的小屋](media/dream-cottage.jpg) | ![纺车树](media/dream-thither.jpg) |

| 他境 · 妖精烽火台 · Fey Beacons | 心愿宫 · Palace of Heart's Desire |
| :---: | :---: |
| ![妖精烽火台](media/dream-yon.jpg) | ![心愿宫](media/dream-palace.jpg) |

</details>

---

## 中文

### 简介

**WitchlightAstra** 是基于 **TypeScript + Three.js (WebGL 2) + Vite** 构建的纯静态浏览器端 3D 世界与 TRPG 立体沙盘，采用**妖精荒野童话绘本风**与确定性程序化建模呈现普里斯米尔（Prismeer）与巫光嘉年华。

- **用途**：TRPG 跑团筹备、向玩家展示世界观、地标导览与多楼层建筑空间浏览。
- **边界**：纯静态前端运行（无需后端、登录或外部 API）；专注于 3D 画面与浏览体验，不含战斗数值、角色卡、联机或背景音乐。

### 场景覆盖（91 个地点入口）

按需加载独立 3D 沙盘，切换时带镜头俯冲与迷雾转场，并自动释放旧场景显存资源：

- **Ch.1 巫光嘉年华**（`#carnival`，17 个园内入口）：主帐、旋转木独角兽、天鹅船、气泡茶壶、幻象大厅、皮克精王国等，含动态设施、夜景与隐篷。
- **全书其余章节与遭遇战**：共涵盖全书 5 大章节与 80 个程序化社区遭遇沙盘（不含任何 2D 原图）。

<details>
<summary><strong>⚠️ 剧透警告：点击展开第 2–5 章详细地点清单（仅建议主持人查看）</strong></summary>

- **棱境全境与区域缩景**（`#prismeer` / `#hither` / `#thither` / `#yon`）：普里斯米尔全境与三境独立微缩地图。
- **Ch.2 此境 (Hither)**：破落镇、**巴弗洛娜的小屋**（1F–3F 剖切）、女王之路、歪塔、特乐米山、强盗收费路、道路尽头旅店、鬼火井（涨/落潮）、被淹没的战场。
- **Ch.3 彼境 (Thither)**：**纺车树**（三塔多层剖切）、妖精之环（纯净/腐化切换）、小橡树、随心湖、尼布的洞穴、祖父之树。
- **Ch.4 他境 (Yon)**：**主母峰**（B1–3F 剧场剖切）、洛克伯里巨石阵、妖精烽火台、布嘎矿井、奥布德洞穴。
- **Ch.5 心愿宫**（`#palace`）：花园、高塔与 `G / 1F / 2F / 3F / 4F / 藤` 六层剖切，主持人模式支持定位 69 个区域。
- **社区遭遇战沙盘**（`#1-01` ~ `#4-xx`）：80 个程序化 3D 遭遇沙盘与共享场景特写/状态入口。

</details>

### 主要功能与操作

- **四种相机**：轨道观察 / 等距沙盘 / 自由飞行 / 地面漫游（含简化边界碰撞及移动端虚拟摇杆）。
- **跑团展示**：多楼层剖切、隐顶、五尺网格（`1.524 m`）、双点测距（米/英尺）、昼夜与天气切换、梦核色调、四档画质。
- **防剧透机制**：默认**玩家展示模式**，隐藏房间编号与穿墙开关；开启**主持人模式**解锁编号标注、房间跳转与穿墙。
- **导航与导出**：中英文/别名/图号搜索、本地收藏、URL Hash 直链（如 `#carnival`、`#1-12`）、PNG 截图、静态 GLB 导出、十镜头电影导览。

| 快捷键 | 说明 |
| :--- | :--- |
| `WASD` / `Q` `E` / `Left Shift` | 漫游或飞行移动 / 升降 / 加速（拖拽转向） |
| `F` / `Home` | 复位当前视角 / 返回全境总览 |
| `H` / `Esc` | 隐藏或恢复界面（双击画布或触屏轻触可恢复）/ 关闭面板与测距 |

### 快速开始

需要 [Node.js](https://nodejs.org/)（建议 v20+）：

```bash
npm install
npm run dev       # 启动本地开发服务 (127.0.0.1)
npm run build     # 类型检查 + 生产构建 + 私有资源隔离校验
npm run preview   # 本地预览构建产物
```

可选开发/验收脚本（运行时 Web 应用本身不依赖以下工具）：
- `npm run smoke` / `npm run screenshots`：Playwright 无头冒烟与多视角截图验收（需 `npx playwright install chromium`）
- `npm run showcase`：离线渲染展示视频（需 FFmpeg）；预告片采集管线见 [scripts/trailer/README.md](scripts/trailer/README.md)

### 目录概览

```text
├── data/locations.json   # 91 个地点的中英文名称、章节与比例尺索引
├── media/                # README 展示用梦核滤镜精选截图（不进入构建产物）
├── src/                  # 前端核心（相机、目录、剖层、着色器、GLB 导出与各章节 3D 生成器）
├── scripts/              # 构建隔离检查、Playwright 视觉/冒烟验收与预告片脚本
└── vite.config.ts        # 构建配置（注入地点目录并阻断私有参考资料访问）
```

### 版权与免责声明

- **非官方与无关联声明**：本项目为 TRPG 爱好者创作的**非商业、非官方粉丝三维可视化工具**，仅供个人跑团筹备与展示，**与威世智（Wizards of the Coast LLC）及孩之宝（Hasbro, Inc.）无任何隶属、赞助、授权或背书关系**。
- **知识产权归属**：*Dungeons & Dragons*、*D&D*、*The Wild Beyond the Witchlight*（《巫光之外的荒野》）、*Prismeer*、*Feywild* 及相关设定与专有名词的商标和著作权均归 **Wizards of the Coast LLC** 所有。本项目遵循威世智粉丝内容政策（Fan Content Policy）的非商业原则。
- **不含版权原件**：本仓库及构建产物（`dist/`）**不包含、不分发亦不嵌入**任何官方书籍、PDF、插画、官方地图或社区 2D VTT 原图；所有 3D 场景均由代码独立程序化生成，本地参考目录受 `.gitignore`、`vite.config.ts` 与 `scripts/check-dist.mjs` 严格隔离。社区遭遇构想的 2D 原图版权归各自原作者所有。
- **支持正版与侵权处理**：请支持正版官方模组及社区地图作者。如权利人认为存在侵权，请联系维护者或提交 Issue，我们将及时核实处理。依赖的开源库（Three.js / Lucide / Vite 等）版权归各自作者所有。

---

## English

### Overview

**WitchlightAstra** is a pure-static, browser-based 3D world and TRPG diorama atlas built with **TypeScript, Three.js (WebGL 2), and Vite**. Using deterministic procedural geometry and stylized Fey fairy-tale shaders, it renders Prismeer and the Witchlight Carnival in real time.

- **Use Case**: TRPG prep, spoiler-safe world presentation for players, landmark tours, and multi-floor spatial inspection.
- **Scope**: 100% client-side static web app (no backend, auth, or paid APIs); focuses purely on 3D visuals and exploration, with no combat rules, character sheets, multiplayer, or background music.

### Scene Coverage (91 Entries)

Scenes load on demand via dive-in camera & Feywild mist transitions, disposing GPU resources on every switch:

- **Ch. 1 — Witchlight Carnival** (`#carnival`, 17 entries): Big Top, Carousel, Gondola Swans, Bubble-Pop Teapot, Hall of Illusions, Pixie Kingdom, etc., with animated rides, night mode, and tent cutaways.
- **Full Campaign & Encounters**: Covers all 5 chapters plus 80 procedural community encounter dioramas (no 2D map textures bundled).

<details>
<summary><strong>⚠️ Spoiler Warning: Click to reveal Chapters 2–5 location list (DM View)</strong></summary>

- **Prismeer & Regional Maps** (`#prismeer`, `#hither`, `#thither`, `#yon`): Miniature overworld and dedicated regional overview maps.
- **Ch. 2 — Hither**: Downfall, **Bavlorna's Cottage** (1F–3F cutaway), The Queen's Way, Slanty Tower, Telemy Hill, Brigands' Tollway, Inn at the End of the Road, O'-well (tide variants), Waterlogged Battlefield.
- **Ch. 3 — Thither**: **Loomlurch** (3-tower multi-floor cutaway), Fairy Ring (clean/corrupted toggle), Little Oak, Wayward Pool, Nib's Cave, Grandfather Tree.
- **Ch. 4 — Yon**: **Motherhorn** (B1–3F cutaway), Lockbury Henge, Fey Beacons, Brigganock Mine, Obud's Grotto.
- **Ch. 5 — Palace of Heart's Desire** (`#palace`): Gardens, spires, and 6 cutaway slices (`G`, `1F`, `2F`, `3F`, `4F`, Beanstalk) with 69 GM-locatable zones.
- **Community Encounter Dioramas** (`#1-01` – `#4-xx`): 80 procedural 3D encounter dioramas and shared-scene views.

</details>

### Features & Controls

- **4 Camera Modes**: Orbit, Isometric Diorama (`Iso`), Free Fly, and Ground Walk (simplified wall/floor collision + mobile touch joystick).
- **Tabletop Toolkit**: Multi-floor cutaways, roof toggle, 5-ft grid (`1.524 m`), 2-point planar ruler (`m`/`ft`), lighting/weather presets, Dreamcore grading, and 4 quality tiers.
- **Spoiler-Safe Presentation**: Defaults to **Player View** (hides room codes & noclip); **GM Mode** enables room pins, room jump, and walk noclip.
- **Atlas & Export**: Bilingual/alias/sheet search, local favorites, URL hash deep links (`#carnival`, `#1-12`), clean PNG capture, static GLB export, and a 10-shot Cinematic Tour.

| Shortcut | Action |
| :--- | :--- |
| `WASD` / `Q` `E` / `Left Shift` | Move / Descend & Ascend (Fly) / Sprint (drag to look) |
| `F` / `Home` | Reset view / Return to overworld |
| `H` / `Esc` | Toggle UI-free mode (double-click or tap to restore) / Close panels & ruler |

### Getting Started

Requires [Node.js](https://nodejs.org/) (v20+ recommended):

```bash
npm install
npm run dev       # Start local Vite dev server (127.0.0.1)
npm run build     # Type-check, build, and verify zero private asset leakage
npm run preview   # Preview production build locally
```

Optional dev/QA scripts (not required at runtime):
- `npm run smoke` / `npm run screenshots`: Headless Playwright smoke & visual verification (`npx playwright install chromium`)
- `npm run showcase`: Offline showcase video renderer (requires FFmpeg); trailer pipeline in [scripts/trailer/README.md](scripts/trailer/README.md)

### Project Layout

```text
├── data/locations.json   # Catalogue of 91 bilingual locations, chapters & scales
├── media/                # Curated Dreamcore showcase screenshots for README (excluded from dist)
├── src/                  # Core viewer (camera, atlas, cutaways, shaders, GLB export & realm builders)
├── scripts/              # Dist isolation check, Playwright verification, smoke & trailer pipeline
└── vite.config.ts        # Vite config (injects catalogue & denies private inputs)
```

### Copyright & Disclaimer

- **Unofficial & Non-Affiliated**: **WitchlightAstra** is an **unofficial, non-commercial fan-made 3D visualization tool** for personal TRPG prep and tabletop display. It is **not affiliated with, endorsed, sponsored, authorized, or approved by Wizards of the Coast LLC or Hasbro, Inc.**
- **Trademarks & IP**: *Dungeons & Dragons*, *D&D*, *The Wild Beyond the Witchlight*, *Prismeer*, *Feywild*, and related names and lore are trademarks/copyrights of **Wizards of the Coast LLC**. Created in the non-commercial spirit of the **Wizards of the Coast Fan Content Policy**.
- **No Copyrighted Source Assets**: This repository and its build output (`dist/`) **do not contain or redistribute** any official books, PDFs, artwork, official maps, or community 2D VTT map images. All 3D scenes are procedurally generated in code; local reference files are strictly blocked by `.gitignore`, `vite.config.ts`, and `scripts/check-dist.mjs`. Copyrights to community 2D cartography remain with their respective creators.
- **Support Creators & Takedown**: Please support official D&D publications and independent mapmakers. Rights holders may open an issue or contact the maintainer for prompt review/removal of any disputed content. Third-party open-source libraries (Three.js, Lucide, Vite) remain the property of their respective authors.
