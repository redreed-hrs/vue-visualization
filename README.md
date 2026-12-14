# 木览青数 · 前端（vue-visualization）

基于 Vue 3 + Vite + ECharts / ECharts-GL 的古建筑遗产可视化前端，配套后端 `../yingzaofashi-api`。

## 页面结构

| 区域 | 内容 | 数据来源 |
| --- | --- | --- |
| 左上 | 文化遗产保护财政投入（折线，点击年份下钻分省预算，双列一页展示） | 本地年度预算 JSON |
| 左中 | 各省保护单位名录（34 个省级政区全部列出，点击查看 15 行/页的完整名录） | 汇总 JSON + `/api/heritage/detail/by-province` |
| 中部 | 中国古建筑保护单位 3D 分布图（顶部朝代轴、朝代/聚类切换、审图号左下角） | `/api/heritage/by-period`、`/api/heritage/enhanced-clusters`、`/api/heritage/clusters` |
| 中下 | 各朝代保护单位分布（20 个时代柱状图） | 本地朝代 JSON |
| 右上 | 营造 AI 助手（可点击的提问卡片 + 结构化回答） | `POST /api/ai/chat` |
| 右下 | 聚类画像概览（轮廓系数、DBI、18 个簇双列全展示） | `/api/heritage/clusters` |
| 放大视图 | 财政折线、3D 地图（聚类图例 + 时空演化）、省份柱状图、聚类画像网格 | `/api/heritage/evolution` |
| 合入页 | 《营造法式》数字阅读 + 留言 | `/api/chapters`、`/api/sections/:id`、`/api/messages` |

视觉规范见 `src/style.css` 顶部的设计令牌：宣纸 `#efe5cf`、卡片 `#fbf6e9`、墨 `#2b2118`、
朱砂 `#a2432b`、描金 `#b0894a`、墨绿 `#25362f`、2px 圆角；标题用宋体、数据用无衬线，数字启用 `tabular-nums`。
顶栏远山与卡片云纹分别取自 `src/assets/mountains.svg`、`src/assets/cloud.svg`。


## 关键目录

```
src/
├─ api/index.js              统一接口层（baseURL 走 VITE_API_BASE_URL 或 /api 代理）
├─ composables/useChat.js    对话状态（模块级单例，嵌入/弹窗共享）
├─ components/
│  ├─ Amap3DMap.vue          3D 地图：朝代点云、聚类着色、演化弹窗
│  ├─ AiAnswer.vue           AI 结构化答复渲染（标题/摘要/事实卡/段落/追问）
│  ├─ UnifiedChat.vue        嵌入 + 弹窗双模式对话
│  ├─ BarChart.vue/LineChart.vue/PieChart.vue/InteractiveSunburst.vue/DanmakuCloud.vue
│  ├─ BuildingMethod.vue     《营造法式》数字阅读页
│  └─ js/                    中国地图 GeoJSON 与图表汇总数据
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
