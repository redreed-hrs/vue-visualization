<template>
  <div class="answer">
    <header v-if="answer.title" class="answer-head">
      <h3 class="answer-title">{{ answer.title }}</h3>
      <span class="answer-mode">{{ modeLabel }}</span>
    </header>

    <p v-if="answer.summary" class="answer-summary">{{ answer.summary }}</p>

    <div v-if="facts.length" class="answer-facts">
      <span v-for="fact in facts" :key="fact.label" class="fact">
        <i>{{ fact.label }}</i><b>{{ fact.value }}</b>
      </span>
    </div>

    <section v-for="(section, index) in sections" :key="index" class="answer-section">
      <h4 class="section-heading">{{ section.heading }}</h4>
      <ul v-if="section.bullets?.length" class="section-bullets">
        <li v-for="(bullet, i) in section.bullets" :key="i">{{ bullet }}</li>
      </ul>
      <div v-if="section.items?.length" class="section-items">
        <div v-for="(item, i) in section.items" :key="i" class="section-item">
          <div class="item-line">
            <span class="item-name">{{ item.name }}</span>
            <span v-if="item.meta" class="item-meta">{{ item.meta }}</span>
          </div>
          <p v-if="item.desc" class="item-desc">{{ item.desc }}</p>
        </div>
      </div>
    </section>

    <div v-if="followUps.length" class="answer-follow">
      <button v-for="question in followUps" :key="question" type="button" class="follow-link" @click="$emit('ask', question)">
        {{ question }}<span>→</span>
      </button>
    </div>

    <footer class="answer-foot">
      <span v-if="answer.intro">平台能力速览</span>
      <span v-else>{{ answer.grounded ? '基于平台本地数据生成' : '通用知识回答' }}</span>
      <span v-if="answer.model && !answer.intro">--- {{ modelLabel }}</span>
      <span v-if="answer.elapsedMs">--- {{ (answer.elapsedMs / 1000).toFixed(1) }}s</span>
    </footer>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  answer: { type: Object, required: true }
})

defineEmits(['ask'])

const MODES = {
  travel: '旅行规划',
  culture: '文化解读',
  data: '数据洞察',
  general: '知识问答'
}

const sections = computed(() => props.answer.sections || [])
const facts = computed(() => (props.answer.facts || []).slice(0, 4))
const followUps = computed(() => (props.answer.followUps || []).slice(0, 3))
const modeLabel = computed(() => MODES[props.answer.mode] || '知识问答')
const modelLabel = computed(() => (props.answer.model === 'local-fallback' ? '本地数据兜底' : 'DeepSeek'))

</script>

<style scoped>
.answer {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 12px;
  line-height: 1.65;
  color: var(--ink-2);
}

/* 标题 */
.answer-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.answer-title {
  font-family: var(--serif);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--ink);
}

.answer-mode {
  flex-shrink: 0;
  font-size: 9.5px;
  letter-spacing: 0.08em;
  color: var(--seal);
}

/* 摘要 */
.answer-summary {
  margin: 0;
  padding-left: 10px;
  border-left: 1px solid var(--seal);
  color: var(--ink-2);
}

/* 数据 */
.answer-facts {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px 12px;
  padding: 6px 0;
  border-top: 1px solid var(--line-soft);
  border-bottom: 1px solid var(--line-soft);
}

.fact {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.fact i {
  font-style: normal;
  font-size: 9px;
  letter-spacing: 0.02em;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.fact b {
  font-family: var(--serif);
  font-weight: 600;
  font-size: 11.5px;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 段落 */
.answer-section {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.section-heading {
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: var(--serif);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: var(--ink);
}

.section-heading::before {
  content: "";
  width: 2px;
  height: 10px;
  background: var(--gold);
}

.section-bullets {
  margin: 0;
  padding-left: 12px;
  list-style: none;
}

.section-bullets li {
  position: relative;
  padding-left: 10px;
  margin-bottom: 2px;
}

.section-bullets li::before {
  content: "—";
  position: absolute;
  left: 0;
  color: var(--muted);
}

.section-items {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: 2px;
}

.section-item {
  padding: 5px 0 5px 10px;
  border-left: 1px solid var(--line-soft);
}

.item-line {
  display: flex;
  align-items: baseline;
  gap: 8px;
  flex-wrap: wrap;
}

.item-name {
  font-family: var(--serif);
  font-size: 12px;
  color: var(--ink);
}

.item-meta {
  font-size: 9.5px;
  color: var(--muted);
}

.item-desc {
  margin: 2px 0 0;
  font-size: 11px;
  color: var(--ink-3);
}

/* 追问 */
.answer-follow {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-top: 4px;
}

.follow-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  border: 0;
  border-bottom: 1px dashed var(--line-soft);
  background: none;
  padding: 4px 2px;
  text-align: left;
  font-size: 10.5px;
  color: var(--ink-3);
  cursor: pointer;
  transition: color 0.18s;
}

.follow-link:hover {
  color: var(--seal);
}

.follow-link span {
  color: var(--muted);
  font-size: 10px;
}

/* 页脚 */
.answer-foot {
  display: flex;
  gap: 6px;
  font-size: 9.5px;
  color: var(--muted);
  letter-spacing: 0.03em;
  padding-top: 4px;
  border-top: 1px solid var(--line-soft);
}
</style>
