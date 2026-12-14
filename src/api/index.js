import axios from 'axios'

/** 统一的后端接口层：开发环境走 Vite 代理，生产环境与页面同源。 */
const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 30000
})

/** 某朝代遗产点（地图朝代视图） */
export const fetchByPeriod = (period) =>
  http.get('/heritage/by-period', { params: { period } }).then((res) => res.data)

/** 遗产点 + 所属聚类（地图聚类视图） */
export const fetchEnhancedClusters = (k = 5) =>
  http.get('/heritage/enhanced-clusters', { params: { k } }).then((res) => res.data)

/** 加权 K-Means++ 聚类报告：特征权重、轮廓系数、DBI、聚类画像 */
export const fetchClusteringReport = (k = 5) =>
  http.get('/heritage/clusters', { params: { k } }).then((res) => res.data)

/** 时空演化报告：逐朝代聚类 + 跨朝代演化链 */
export const fetchEvolution = (k = 4) =>
  http.get('/heritage/evolution', { params: { k }, timeout: 60000 }).then((res) => res.data)

/** 某省遗产清单 */
export const fetchProvinceDetail = (province) =>
  http.get('/heritage/detail/by-province', { params: { province }, timeout: 20000 }).then((res) => res.data)

/** AI 助手（DeepSeek）结构化问答 */
export const askAi = (message, history = []) =>
  http.post('/ai/chat', { message, history }, { timeout: 90000 }).then((res) => res.data)

export const fetchAiStatus = () => http.get('/ai/status').then((res) => res.data)

/** 《营造法式》数字阅读 */
export const fetchChapters = () => http.get('/chapters').then((res) => res.data)

export const fetchSections = (chapterId) => http.get(`/sections/${chapterId}`).then((res) => res.data)

export const fetchMessages = (limit = 50) =>
  http.get('/messages/recent', { params: { limit } }).then((res) => res.data)

export const postMessage = (nickname, content) =>
  http.post('/messages', new URLSearchParams({ nickname, content })).then((res) => res.data)
