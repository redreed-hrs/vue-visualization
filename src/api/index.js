import axios from 'axios'

/** 统一的后端接口层：开发环境走 Vite 代理，生产环境与页面同源。 */
const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 30000
})

/** 界面统一用横线分隔，避免聚类重名后缀中的间隔号。 */
const cleanClusterName = (name) => (typeof name === 'string' ? name.replace(/·/g, '-') : name)
const cleanPoint = (point) => (point?.clusterName ? { ...point, clusterName: cleanClusterName(point.clusterName) } : point)
const cleanPoints = (points) => (Array.isArray(points) ? points.map(cleanPoint) : points)
const cleanReport = (report) => (report?.clusters
  ? { ...report, clusters: report.clusters.map((cluster) => ({ ...cluster, clusterName: cleanClusterName(cluster.clusterName) })) }
  : report)

/** 某朝代遗产点（地图朝代视图） */
export const fetchByPeriod = (period) =>
  http.get('/heritage/by-period', { params: { period } }).then((res) => cleanPoints(res.data))

/** 遗产点 + 所属聚类（地图聚类视图） */
export const fetchEnhancedClusters = (k = 5) =>
  http.get('/heritage/enhanced-clusters', { params: { k } }).then((res) => cleanPoints(res.data))

/** 加权 K-Means++ 聚类报告：特征权重、轮廓系数、DBI、聚类画像 */
export const fetchClusteringReport = (k = 5) =>
  http.get('/heritage/clusters', { params: { k } }).then((res) => cleanReport(res.data))

/** 时空演化报告：逐朝代聚类 + 跨朝代演化链 */
export const fetchEvolution = (k = 4) =>
  http.get('/heritage/evolution', { params: { k }, timeout: 60000 }).then((res) => cleanReport(res.data))

/** 某省遗产清单 */
export const fetchProvinceDetail = (province) =>
  http.get('/heritage/detail/by-province', { params: { province }, timeout: 20000 }).then((res) => res.data)

/** 全国遗产清单（全国查询弹窗） */
export const fetchAllHeritageDetails = () =>
  http.get('/heritage/detail/all', { timeout: 60000 }).then((res) => res.data)

/** AI 助手（DeepSeek）结构化问答 */
export const askAi = (message, history = []) =>
  http.post('/ai/chat', { message, history }, { timeout: 90000 }).then((res) => res.data)

export const fetchAiStatus = () => http.get('/ai/status').then((res) => res.data)
