import { ref } from 'vue'
import { askAi } from '../api'

const WELCOME = {
  role: 'assistant',
  content:
    '我是「木览青数」的营造 AI 助手。可以问我某个朝代的营造特征、区域风格差异、古建旅行线路，' +
    '也可以让我解读聚类结果与文物保护资金数据。'
}

const messages = ref([WELCOME])
const loading = ref(false)

const send = async (input) => {
  const question = String(input || '').trim()
  if (!question || loading.value) return

  const history = messages.value
    .slice(-6)
    .map((item) => ({ role: item.role, content: item.content || '' }))
    .filter((item) => item.content)

  messages.value.push({ role: 'user', content: question })
  loading.value = true
  try {
    const answer = await askAi(question, history)
    messages.value.push({ role: 'assistant', content: answer.summary || '', answer })
  } catch (error) {
    messages.value.push({
      role: 'assistant',
      content: 'AI 服务暂时不可用，请确认后端已启动（默认 http://localhost:8081），或稍后重试。',
      error: true
    })
  } finally {
    loading.value = false
  }
}

export function useChat() {
  return { messages, loading, send }
}
