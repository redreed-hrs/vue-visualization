<template>
  <Teleport to="body" :disabled="mode === 'embedded'">
    <div
      v-if="mode === 'embedded' || visible"
      :class="mode === 'modal' ? 'chat-mask' : 'chat-embed'"
      @click.self="close"
    >
      <div :class="mode === 'modal' ? 'chat-panel' : 'chat-inner'">
        <header v-if="mode === 'modal'" class="chat-head">
          <div class="chat-title">营造 AI 助手<span>DeepSeek</span></div>
          <button class="icon-btn" title="关闭" @click="close">✕</button>
        </header>

        <div ref="listRef" class="chat-list">
          <div v-for="(message, index) in messages" :key="index" :class="['msg', message.role]" :data-answer="message.answer ? '1' : null">
            <span v-if="message.role === 'assistant'" class="msg-mark">AI</span>
            <div class="msg-body">
              <AiAnswer v-if="message.answer" :answer="message.answer" @ask="send" />
              <p v-else class="msg-text">{{ message.content }}</p>
            </div>
          </div>
          <div v-if="loading" class="msg assistant">
            <span class="msg-mark">AI</span>
            <div class="typing"><i></i><i></i><i></i></div>
          </div>

          <div v-if="messages.length <= 1 && stats.length" class="chat-stats">
            <div v-for="item in stats" :key="item.label" class="chat-stat">
              <b>{{ item.value }}</b><span>{{ item.label }}</span>
            </div>
          </div>

          <div v-if="messages.length <= 1" class="prompts">
            <p class="prompts-title">试着这样问</p>
            <div class="prompt-grid">
              <button v-for="prompt in PROMPTS" :key="prompt.label" type="button" class="prompt" @click="send(prompt.question)">
                <span class="prompt-label">{{ prompt.label }}</span>
                <span class="prompt-hint">{{ prompt.hint }}</span>
              </button>
            </div>
          </div>

        </div>


        <form class="composer" @submit.prevent="submit">
          <textarea
            ref="inputRef"
            v-model="input"
            rows="1"
            placeholder="询问朝代特征、区域风格、旅行线路…"
            @keydown.enter.exact.prevent="submit"
            @input="autoGrow"
          ></textarea>
          <button type="submit" :disabled="loading || !input.trim()">发送</button>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { nextTick, ref, watch } from 'vue'
import AiAnswer from './AiAnswer.vue'
import { useChat } from '../composables/useChat'

defineProps({
  mode: {
    type: String,
    required: true,
    validator: (value) => ['embedded', 'modal'].includes(value)
  },
  visible: { type: Boolean, default: false },
  stats: { type: Array, default: () => [] }
})

const emit = defineEmits(['update:visible', 'close'])

const PROMPTS = [
  {
    label: '山西唐构三日线路',
    hint: '按地理顺序串联南禅寺、佛光寺',
    question: '推荐一条山西唐构古建的三日旅行线路，并讲讲唐代木构的看点'
  },
  {
    label: '唐宋明木构差异',
    hint: '斗栱、举折与减柱造怎么变',
    question: '唐、宋、明三代木构建筑在结构与营造上有哪些关键差异？'
  },
  {
    label: '江南水乡的成因',
    hint: '明代营造与市镇经济',
    question: '为什么江南地区的明清古建筑如此密集？有哪些代表性聚落？'
  },
  {
    label: '保护资金与遗产数量',
    hint: '2025 年各省投入对照',
    question: '2025 年文物保护资金最多的省份是哪些？与当地遗产数量是什么关系？'
  }
]

const { messages, loading, send } = useChat()

const input = ref('')
const listRef = ref(null)
const inputRef = ref(null)

const autoGrow = () => {
  const el = inputRef.value
  if (!el) return
  el.style.height = 'auto'
  el.style.height = `${Math.min(el.scrollHeight, 96)}px`
}

const submit = async () => {
  const question = input.value.trim()
  if (!question || loading.value) return
  input.value = ''
  await nextTick(autoGrow)
  await send(question)
}

const close = () => {
  emit('update:visible', false)
  emit('close')
}

const scrollToLatest = () => {
  nextTick(() => {
    const list = listRef.value
    if (!list) return
    const answers = list.querySelectorAll('.msg[data-answer="1"]')
    const latest = answers[answers.length - 1]
    if (latest) {
      // 结构化回答较长，滚动到回答开头，方便从上往下阅读
      list.scrollTop = latest.offsetTop - list.offsetTop - 8
    } else {
      list.scrollTop = list.scrollHeight
    }
  })
}

watch([messages, loading], scrollToLatest, { deep: true })
</script>

<style scoped>
/* ============ 容器 ============ */
.chat-embed {
  flex: 1;
  min-height: 0;
  display: flex;
  padding: 0;
}

.chat-inner,
.chat-panel {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: transparent;
  overflow: hidden;
}

.chat-mask {
  position: fixed;
  inset: 0;
  z-index: 70;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 5vh 4vw;
  background: rgba(28, 23, 19, 0.62);
  backdrop-filter: blur(3px);
}

.chat-panel {
  width: 100%;
  max-width: 820px;
  height: 80vh;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 2px;
  box-shadow: 0 30px 80px -40px rgba(0, 0, 0, 0.6);
}

.chat-head {
  flex-shrink: 0;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px 0 18px;
  border-bottom: 2px solid #a9873f;
  background: linear-gradient(180deg, #2b3c34 0%, #1e2a24 100%);
}

.chat-title {
  display: flex;
  align-items: baseline;
  gap: 10px;
  font-family: var(--serif);
  font-size: 15px;
  letter-spacing: 0.14em;
  color: #f2e7ce;
}

.chat-title span {
  font-family: var(--sans);
  font-size: 9px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #e9cc90;
  border: 1px solid rgba(233, 204, 144, 0.5);
  border-radius: 2px;
  padding: 1px 5px;
}

.icon-btn {
  width: 22px;
  height: 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid transparent;
  border-radius: 2px;
  background: none;
  color: var(--muted);
  font-size: 12px;
  cursor: pointer;
  transition: color 0.2s, border-color 0.2s;
}

.icon-btn { color: #c8b48c; }\n.icon-btn:hover { color: #e9cc90; border-color: #a9873f; }

/* ============ 消息 ============ */
.chat-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 14px 16px 10px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.msg {
  display: flex;
  gap: 8px;
  align-items: flex-start;
}

.msg.user {
  flex-direction: row-reverse;
}

.msg-mark {
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--line);
  border-radius: 50%;
  font-size: 8px;
  letter-spacing: 0.04em;
  color: var(--seal);
  background: #fffefb;
}

.msg-body {
  max-width: calc(100% - 30px);
  min-width: 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--ink-2);
}

.msg.user .msg-body {
  background: var(--seal-soft);
  border: 1px solid rgba(162, 67, 43, 0.14);
  border-radius: 2px;
  padding: 7px 11px;
  max-width: 82%;
}

.msg-text {
  margin: 0;
  white-space: pre-wrap;
}

.typing {
  display: inline-flex;
  gap: 3px;
  padding: 8px 2px;
}

.typing i {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--muted);
  animation: typing 1.2s infinite;
}

.typing i:nth-child(2) { animation-delay: 0.15s; }
.typing i:nth-child(3) { animation-delay: 0.3s; }

@keyframes typing {
  0%, 60%, 100% { opacity: 0.25; transform: translateY(0); }
  30% { opacity: 1; transform: translateY(-3px); }
}

/* ============ 数据速览 ============ */
.chat-stats {
  display: flex;
  align-items: baseline;
  gap: 18px;
  margin: 4px 0 2px;
  padding: 8px 0;
  border-top: 1px solid var(--line-soft);
  border-bottom: 1px solid var(--line-soft);
}

.chat-stat {
  display: flex;
  align-items: baseline;
  gap: 5px;
}

.chat-stat b {
  font-family: var(--serif);
  font-size: 19px;
  font-weight: 600;
  color: var(--seal);
  font-variant-numeric: tabular-nums;
  line-height: 1;
}

.chat-stat span {
  font-size: 9.5px;
  letter-spacing: 0.08em;
  color: var(--muted);
}

/* ============ 建议提问 ============ */
.prompts {
  margin-top: 4px;
  padding: 0;
}

.prompts-title {
  margin: 0 0 6px;
  font-size: 10px;
  letter-spacing: 0.14em;
  color: var(--muted);
}

.prompt-grid {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.prompt {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 10px;
  border: 1px solid var(--line-soft);
  border-radius: 2px;
  background: #fffefb;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
}

.prompt:hover {
  border-color: var(--seal);
  background: var(--seal-soft);
}

.prompt-label {
  font-family: var(--serif);
  font-size: 11.5px;
  letter-spacing: 0.04em;
  color: var(--ink);
}

.prompt-hint {
  flex-shrink: 1;
  min-width: 0;
  font-size: 9.5px;
  color: var(--muted);
  text-align: right;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ============ 输入 ============ */
.composer {
  flex-shrink: 0;
  display: flex;
  gap: 8px;
  padding: 10px 14px 12px;
  border-top: 1px solid var(--line-soft);
  background: #fffdf8;
}

.composer textarea {
  flex: 1;
  min-height: 34px;
  max-height: 96px;
  resize: none;
  border: 1px solid var(--line);
  border-radius: 2px;
  padding: 7px 10px;
  font-family: inherit;
  font-size: 12px;
  line-height: 1.5;
  color: var(--ink);
  background: #fffefb;
  outline: none;
  transition: border-color 0.2s;
}

.composer textarea:focus {
  border-color: var(--ink-3);
}

.composer textarea::placeholder {
  color: var(--muted);
}

.composer button {
  flex-shrink: 0;
  align-self: stretch;
  min-width: 58px;
  border: 1px solid var(--ink);
  border-radius: 2px;
  background: var(--ink);
  color: #f6f2e8;
  font-size: 12px;
  letter-spacing: 0.14em;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
}

.composer button:hover:not(:disabled) {
  background: var(--seal);
  border-color: var(--seal);
}

.composer button:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

@media (max-width: 1380px) {
  .chat-list { padding: 10px 14px 8px; gap: 10px; }
  .msg-body { font-size: 11.5px; line-height: 1.6; }
  .chat-stats { gap: 14px; padding: 6px 0; margin: 2px 0; }
  .chat-stat b { font-size: 17px; }
  .prompts-title { margin-bottom: 4px; }
  .prompt { padding: 6px 9px; }
  .prompt-grid { gap: 4px; }
  .composer { padding: 8px 12px 10px; }
  .composer textarea { min-height: 32px; padding: 6px 9px; }
}

@media (max-width: 1180px) {
  .prompt-hint { display: none; }
  .prompt { padding: 5px 8px; }
}
</style>
