<template>
  <Teleport to="body">
    <div v-if="visible" class="hg-mask" @click.self="close">
      <div class="hg-modal">
        <header class="hg-head">
          <div class="hg-title">
            国保实景长廊
            <span>十八幅古建与石窟 · 让数据落到现场</span>
          </div>
          <div class="hg-head-tools">
            <span class="hg-count">{{ PHOTO_LIST.length }} 幅 · Wikimedia Commons</span>
            <button class="hg-close" type="button" @click="close">✕</button>
          </div>
        </header>

        <div class="hg-body">
          <div class="hg-grid">
            <figure
              v-for="(photo, index) in PHOTO_LIST"
              :key="photo.title"
              class="hg-card"
              :class="{ tall: tallTitles.includes(photo.title) }"
              @click="openAt(index)"
            >
              <img :src="photo.src" :alt="`${photo.title} · ${photo.place}`" loading="lazy" />
              <figcaption>
                <b>{{ photo.title }}</b>
                <i>{{ photo.place }}</i>
              </figcaption>
            </figure>
          </div>
          <p class="hg-credit">
            实景图片来自 Wikimedia Commons，按各文件页标注的开放许可使用，仅作教学展示与地域、形制对照。
            点击任意图片可放大并查看来源。
          </p>
        </div>

        <div v-if="activePhoto" class="hg-lightbox" @click.self="activeIndex = -1">
          <button class="hg-lb-close" type="button" @click="activeIndex = -1">✕</button>
          <button class="hg-lb-nav prev" type="button" @click="prev">‹</button>
          <button class="hg-lb-nav next" type="button" @click="next">›</button>
          <div class="hg-lb-inner">
            <img :src="activePhoto.src" :alt="`${activePhoto.title} · ${activePhoto.place}`" />
            <div class="hg-lb-meta">
              <h3>{{ activePhoto.title }}<span>{{ activePhoto.place }}</span></h3>
              <p>{{ activePhoto.caption }}</p>
              <a :href="activePhoto.sourceUrl" target="_blank" rel="noreferrer">查看 Wikimedia Commons 来源与许可 ↗</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { PHOTO_LIST } from '../assets/photos'

const props = defineProps({
  visible: { type: Boolean, default: false }
})
const emit = defineEmits(['update:visible'])

const tallTitles = ['大雁塔', '少林寺']
const activeIndex = ref(-1)
const activePhoto = computed(() => (activeIndex.value >= 0 ? PHOTO_LIST[activeIndex.value] : null))

const openAt = (index) => { activeIndex.value = index }
const prev = () => { activeIndex.value = (activeIndex.value - 1 + PHOTO_LIST.length) % PHOTO_LIST.length }
const next = () => { activeIndex.value = (activeIndex.value + 1) % PHOTO_LIST.length }
const close = () => {
  activeIndex.value = -1
  emit('update:visible', false)
}

const onKey = (event) => {
  if (!props.visible) return
  if (event.key === 'Escape') {
    if (activeIndex.value >= 0) activeIndex.value = -1
    else close()
  }
  if (activeIndex.value >= 0) {
    if (event.key === 'ArrowLeft') prev()
    if (event.key === 'ArrowRight') next()
  }
}

watch(() => props.visible, (visible) => {
  if (!visible) activeIndex.value = -1
})

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<style scoped>
.hg-mask {
  position: fixed;
  inset: 0;
  z-index: 96;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3vh 3vw;
  background: rgba(16, 22, 19, 0.82);
  backdrop-filter: blur(5px);
}

.hg-modal {
  position: relative;
  width: min(1420px, 96vw);
  height: 92vh;
  display: flex;
  flex-direction: column;
  background: #fbf6e9;
  border: 1px solid #cdb68c;
  border-radius: 2px;
  box-shadow: 0 34px 90px -40px rgba(0, 0, 0, 0.8);
  overflow: hidden;
}

.hg-head {
  flex-shrink: 0;
  height: 62px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  background: linear-gradient(180deg, #2b3c34, #1e2a24);
  border-bottom: 2px solid #a9873f;
}

.hg-title {
  display: flex;
  align-items: baseline;
  gap: 14px;
  font-family: var(--serif);
  font-size: 19px;
  letter-spacing: 0.2em;
  color: #f2e7ce;
}

.hg-title span {
  font-family: var(--sans);
  font-size: 11px;
  letter-spacing: 0.08em;
  color: #bda67f;
}

.hg-head-tools { display: flex; align-items: center; gap: 16px; }

.hg-count {
  font-size: 10.5px;
  letter-spacing: 0.05em;
  color: #bda67f;
}

.hg-close {
  width: 28px;
  height: 28px;
  border: 1px solid transparent;
  border-radius: 2px;
  background: none;
  color: #c8b48c;
  font-size: 15px;
  cursor: pointer;
}

.hg-close:hover { color: #e9cc90; border-color: #a9873f; }

.hg-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 16px 18px 12px;
  background:
    radial-gradient(circle at 20% 0%, rgba(255, 252, 243, 0.9), transparent 55%),
    #f7f1e2;
}

.hg-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  grid-auto-rows: 176px;
  gap: 10px;
  grid-auto-flow: dense;
}

.hg-card {
  position: relative;
  margin: 0;
  overflow: hidden;
  border: 1px solid #d9c8a8;
  border-radius: 2px;
  background: #1b2622;
  cursor: zoom-in;
  box-shadow: 0 10px 26px -20px rgba(40, 28, 12, 0.65);
}

.hg-card.tall { grid-row: span 2; }

.hg-card img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  filter: saturate(0.92) contrast(1.03);
  transition: transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1), filter 0.4s;
}

.hg-card:hover img {
  transform: scale(1.06);
  filter: saturate(1.02) contrast(1.05);
}

.hg-card figcaption {
  position: absolute;
  inset: auto 0 0 0;
  padding: 30px 12px 10px;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  background: linear-gradient(180deg, transparent, rgba(12, 18, 15, 0.86));
  color: #f6ecd6;
}

.hg-card figcaption b {
  font-family: var(--serif);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.5);
}

.hg-card figcaption i {
  font-style: normal;
  font-size: 9.5px;
  letter-spacing: 0.04em;
  color: #d7c19b;
  white-space: nowrap;
}

.hg-credit {
  margin: 14px 2px 0;
  font-size: 10px;
  line-height: 1.7;
  letter-spacing: 0.03em;
  color: #8d7a5f;
}

.hg-lightbox {
  position: absolute;
  inset: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4vh 5vw;
  background: rgba(12, 17, 14, 0.92);
  backdrop-filter: blur(3px);
}

.hg-lb-inner {
  max-width: min(1080px, 84vw);
  max-height: 86vh;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.hg-lb-inner img {
  max-width: 100%;
  max-height: 64vh;
  object-fit: contain;
  border: 1px solid rgba(233, 204, 144, 0.45);
  box-shadow: 0 24px 80px -35px #000;
  background: #0e1512;
}

.hg-lb-meta { color: #efe4cb; padding: 0 4px; }

.hg-lb-meta h3 {
  margin: 0 0 4px;
  font-family: var(--serif);
  font-size: 20px;
  letter-spacing: 0.12em;
  font-weight: 600;
}

.hg-lb-meta h3 span {
  margin-left: 12px;
  font-family: var(--sans);
  font-size: 11px;
  letter-spacing: 0.05em;
  color: #c9b080;
}

.hg-lb-meta p {
  margin: 0 0 8px;
  font-size: 12px;
  line-height: 1.7;
  color: #cfc0a2;
}

.hg-lb-meta a {
  font-size: 11px;
  color: #e2b56f;
  text-decoration: none;
  border-bottom: 1px solid rgba(226, 181, 111, 0.45);
}

.hg-lb-close {
  position: absolute;
  top: 14px;
  right: 18px;
  width: 36px;
  height: 36px;
  border: 1px solid rgba(233, 204, 144, 0.4);
  border-radius: 2px;
  background: rgba(20, 28, 24, 0.7);
  color: #f2e7ce;
  font-size: 17px;
  cursor: pointer;
}

.hg-lb-nav {
  position: absolute;
  top: 50%;
  width: 42px;
  height: 64px;
  transform: translateY(-50%);
  border: 1px solid rgba(233, 204, 144, 0.35);
  background: rgba(20, 28, 24, 0.65);
  color: #f2e7ce;
  font-size: 30px;
  line-height: 1;
  cursor: pointer;
}

.hg-lb-nav.prev { left: 22px; }
.hg-lb-nav.next { right: 22px; }
.hg-lb-nav:hover, .hg-lb-close:hover { border-color: #e9cc90; color: #ffd487; }

@media (max-width: 1100px) {
  .hg-grid { grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); grid-auto-rows: 148px; }
  .hg-title span { display: none; }
}

@media (max-width: 760px) {
  .hg-grid { grid-template-columns: repeat(2, 1fr); }
  .hg-count { display: none; }
}
</style>
