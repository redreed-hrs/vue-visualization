# 木览青数---前端（vue-visualization）

基于 Vue 3 + Vite + ECharts / ECharts-GL 的古建筑遗产可视化前端，配套后端 `../yingzaofashi-api`。

当前数据口径：八批全国重点文物保护单位源表 5058 条（补回 9 条缺时代字段记录，剔除 5 条实际始建于 1911 年后的“近代”条目），按起始年代 ≤1911 年筛出 4416 条入库（全部具备坐标）；另按现行省级行政区划修正源表 16 条跨省误置及戒台寺县级字段，总数不变。主聚类 `k=18`，8 个营造文化大区，20 个时代桶（西周与春秋合并为“西周春秋”）。

## 页面结构

| 区域 | 内容 | 数据来源 |
| --- | --- | --- |
| 左上 | 文化遗产保护财政投入（折线，点击年份下钻分省预算，双列一页展示） | 本地年度预算 JSON |
| 左中 | 各省保护单位名录（34 个省级政区全部列出，点击查看 15 行/页的完整名录；每省配图唯一、与省域相关，弹窗采用半透明留白背景） | 汇总 JSON + `/api/heritage/detail/by-province` |
| 顶栏 / 名录面板 | 全国查询（按名称/时代/地址/省份检索全国 4416 条明细） | `/api/heritage/detail/all` |
| 中部 | 中国古建筑保护单位 3D 分布图（顶部朝代轴、朝代/聚类切换、审图号左下角） | `/api/heritage/by-period`、`/api/heritage/enhanced-clusters`、`/api/heritage/clusters` |
| 中下 | 各朝代保护单位分布（20 个时代柱状图） | 本地朝代 JSON |
| 右上 | 营造 AI 助手（可点击的提问卡片 + 结构化回答） | `POST /api/ai/chat` |
| 右下 | 聚类画像概览（轮廓系数、DBI；18 张簇卡片纵向自动轮播，选中翻面显示简介，悬停暂停，滚轮可手动翻看） | `/api/heritage/clusters` |
| 放大视图 | 财政折线、3D 地图（聚类图例 + 时空演化）、省份柱状图、聚类画像网格 | `/api/heritage/evolution` |
| 时空名录 | 公元年份时间轴 + 朝代段 + 3D 文保点名称球（拖动旋转、换一批），详情附实景参考 | `/api/heritage/by-period` |
| 实景长廊 / 聚类画像 | 国风图录版式（竖排题签、矿物竖条、照片设色 + 纸纹 + 按建筑形制绘制的题签与字形变化）；18 簇独立照片的横向长卷 + 卷轴抽开动效 + 滚轮翻卷 + 12 维特征权重 | 本地照片资源 + `/api/heritage/clusters` |
| 算法图谱 | K-Means++ 四步流程；特征权重极坐标、簇规模玫瑰图、覆盖半径×规模气泡图、跨朝代演化热力与洞见 | `/api/heritage/clusters`、`/api/heritage/evolution` |

视觉规范见 `src/style.css` 顶部的设计令牌：宣纸 `#efe5cf`、卡片 `#fbf6e9`、墨 `#2b2118`、
朱砂 `#a2432b`、描金 `#b0894a`、墨绿 `#25362f`、2px 圆角；标题用宋体、数据用无衬线，数字启用 `tabular-nums`。
顶栏远山与卡片云纹分别取自 `src/assets/mountains.svg`、`src/assets/cloud.svg`。
实景照片位于 `src/assets/photos/`，省级配图位于 `src/assets/photos/provinces/`，建筑形制题签位于 `src/assets/glyphs/`，来源与文件名见 `src/assets/photos/index.js` 与根目录 `docs/province-photo-credits.md`（Wikimedia Commons 开放许可，仅作教学展示）；`src/assets/art-paper.png` 负责纸纹，`brush-patch.svg` 仅作无匹配形制时的兜底。

定型后做过一次冗余清理：删除早期素材目录 `src/components/images/` 中除启动页背景图之外的全部图片，背景图移到 `src/assets/splash-bg.png`；删除未引用的 `heritageData.json`、`hero.png`、`vite.svg`、`vue.svg` 与 `public/icons.svg`；移除地图中不再调用的自定义悬浮信息（`showHeritageTip` / `showProvinceTip`）及对应样式；去掉未使用的 `three`、`echarts-wordcloud`、`vue-slider-component` 依赖；接口层删除没有调用方的 `fetchAiStatus`。保留的 `AI 状态` 接口由启动器使用，仍在后端保留。


## 关键目录

```
src/
├─ api/index.js              统一接口层（baseURL 走 VITE_API_BASE_URL 或 /api 代理）
├─ composables/useChat.js    对话状态（模块级单例，嵌入/弹窗共享）
├─ components/
│  ├─ Amap3DMap.vue          3D 地图：朝代点云、聚类着色、演化弹窗
│  ├─ AiAnswer.vue           AI 结构化答复渲染（标题/摘要/事实卡/段落/追问）
│  ├─ UnifiedChat.vue        嵌入 + 弹窗双模式对话
│  ├─ BarChart.vue/LineChart.vue
│  ├─ HeritageCloud.vue      时空名录：年份滑杆 + 3D 文保点名称球 + 实景参考
│  ├─ HeritageGallery.vue    国保实景长廊：国风图录 + 灯箱
│  ├─ ClusterAtlas.vue       加权 K-Means++ 算法图谱（极坐标/玫瑰/气泡/演化热力）
│  └─ js/                    中国地图 GeoJSON 与图表汇总数据
└─ assets/photos/            22 幅遗产实景 + provinces/ 20 幅省级配图；聚类每簇独立
└─ App.vue                   仪表盘布局与卡片交互
```

## 开发与构建

```bash
npm install
npm run dev      # http://localhost:5173，/api 代理到 http://localhost:8081
npm run build    # 产物 dist/
```

后端默认运行在 8081；若部署在不同域名，可通过环境变量覆盖：

```bash
# .env.production
VITE_API_BASE_URL=https://your-domain/api
```

## 展示要点

- 地图「聚类视图」展示分层空间约束下的加权 K-Means++ 结果，图例附带轮廓系数、DBI 与主导特征权重；
- 点击图例右下的分析按钮打开「时空演化分析」，展示演化链、迁移距离与自动洞见；
- AI 答复不再直接回显原始文本，而是按「文化解读 / 旅行参考 / 数据依据 / 实用贴士」卡片化呈现。
