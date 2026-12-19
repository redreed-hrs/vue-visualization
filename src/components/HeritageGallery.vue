<template>
  <Teleport to="body">
    <div v-if="visible" class="hg-mask" @click.self="close">
      <div class="hg-modal">
        <header class="hg-head">
          <div class="hg-title">
            国保实景长廊
            <span>{{ PHOTO_LIST.length }} 帧山河---以图为引---以数为证</span>
          </div>
          <div class="hg-head-tools">
            <span class="hg-count">{{ PHOTO_LIST.length }} 幅---Wikimedia Commons</span>
            <button class="hg-close" type="button" @click="close">✕</button>
          </div>
        </header>

        <div class="hg-body">
          <div class="hg-stripes" aria-hidden="true">
            <i
              v-for="(color, index) in STRIPES"
              :key="index"
              :style="{ background: color, flexGrow: stripeWidths[index % stripeWidths.length] }"
            ></i>
          </div>

          <div class="hg-content">
            <aside class="hg-rail">
              <span class="hg-rail-top" aria-hidden="true">❖</span>
              <h2>国保实景图录</h2>
              <span class="hg-rail-line"></span>
              <small>{{ PHOTO_LIST.length }} 帧</small>
              <span class="hg-rail-seal">木览青数</span>
            </aside>

            <div class="hg-main">
              <div class="hg-grid">
                <figure
                  v-for="(photo, index) in PHOTO_LIST"
                  :key="photo.title"
                  class="hg-card"
                  :style="{ '--tone': TONES[index % TONES.length] }"
                  @click="openAt(index)"
                >
                  <div class="hg-card-photo">
                    <img :src="photo.src" :alt="`${photo.title}---${photo.place}`" loading="lazy" />
                    <span class="hg-card-wash"></span>
                    <span class="hg-card-index">{{ String(index + 1).padStart(2, '0') }}</span>
                    <span class="hg-patch" aria-hidden="true">
                      <img :src="glyphShapeSrc(photo)" alt="" />
                      <b :class="`glyph-${glyphShapeOf(photo)}`">{{ photo.glyph }}</b>
                    </span>
                  </div>
                  <figcaption>
                    <b>{{ photo.title }}</b>
                    <i>{{ photo.place }}</i>
                  </figcaption>
                </figure>
              </div>
              <p class="hg-credit">
                实景图片来自 Wikimedia Commons，经设色、纸纹与建筑形制题签处理，仅作教学展示与地域、形制对照。
                点击任意图录可放大并查看来源。
              </p>
            </div>
          </div>
        </div>

        <div v-if="activePhoto" class="hg-lightbox" @click.self="activeIndex = -1">
          <button class="hg-lb-close" type="button" @click="activeIndex = -1">✕</button>
          <button class="hg-lb-nav prev" type="button" @click="prev">‹</button>
          <button class="hg-lb-nav next" type="button" @click="next">›</button>
          <div class="hg-lb-inner">
            <div class="hg-lb-frame">
              <img :src="activePhoto.src" :alt="`${activePhoto.title}---${activePhoto.place}`" />
              <span class="hg-lb-seal" aria-hidden="true">{{ activePhoto.glyph }}</span>
            </div>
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
import { PHOTO_LIST, glyphShapeOf, glyphShapeSrc } from '../assets/photos'

const props = defineProps({
  visible: { type: Boolean, default: false }
})
const emit = defineEmits(['update:visible'])

const TONES = [
  '#2f5d50', '#7d5636', '#8f3b2f', '#45576b', '#7c6a45',
  '#5e4b6b', '#3e6461', '#8c6b3a', '#6c3d38', '#4b5d4a'
]
const STRIPES = [
  '#223f38', '#3d5b4f', '#763a2c', '#5a4833', '#334b5c', '#5b4a63', '#7f6a3d',
  '#48685d', '#6e3a31', '#3d493e', '#6b5260', '#2d4b52', '#7a5a3c', '#595f47',
  '#3a4c3f', '#6f4b3d', '#2f4750', '#5f5a48'
]
const stripeWidths = [1.2, 0.7, 1.4, 0.9, 1.1, 0.8, 1.3, 0.7, 1.0, 1.4, 0.8, 1.1, 0.9, 1.2, 1.0, 0.8, 1.3, 0.9]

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
  background: rgba(12, 18, 15, 0.86);
  backdrop-filter: blur(6px);
}

.hg-modal {
  position: relative;
  width: min(1460px, 96vw);
  height: 92vh;
  display: flex;
  flex-direction: column;
  background: #121c17;
  border: 1px solid #b99a62;
  border-radius: 2px;
  box-shadow: 0 34px 90px -40px rgba(0, 0, 0, 0.85);
  overflow: hidden;
}

.hg-head {
  flex-shrink: 0;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  background: linear-gradient(180deg, #2d4037, #1c2923);
  border-bottom: 2px solid #a9873f;
  z-index: 3;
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
  font-size: 10.5px;
  letter-spacing: 0.1em;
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
  position: relative;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.hg-body::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background:
    radial-gradient(ellipse at 20% 30%, transparent 0%, rgba(10, 16, 13, 0.28) 60%, rgba(8, 13, 11, 0.64) 100%),
    linear-gradient(180deg, rgba(10, 16, 13, 0.48), transparent 26%, transparent 78%, rgba(8, 13, 11, 0.52));
}

.hg-stripes {
  position: absolute;
  inset: 0;
  display: flex;
}

.hg-stripes i {
  display: block;
  min-width: 24px;
  opacity: 0.92;
}

.hg-content {
  position: relative;
  z-index: 2;
  height: 100%;
  display: flex;
}

.hg-rail {
  flex-shrink: 0;
  width: 72px;
  padding: 22px 0 18px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: #f2e7ce;
  border-right: 1px solid rgba(233, 204, 144, 0.22);
  background: rgba(12, 20, 16, 0.38);
  backdrop-filter: blur(2px);
}

.hg-rail-top { font-size: 12px; color: #d5b477; }

.hg-rail h2 {
  margin: 0;
  writing-mode: vertical-rl;
  text-orientation: upright;
  font-family: var(--serif);
  font-size: 22px;
  font-weight: 600;
  letter-spacing: 0.32em;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.5);
}

.hg-rail-line {
  width: 1px;
  flex: 1;
  max-height: 120px;
  background: linear-gradient(180deg, rgba(233, 204, 144, 0.7), transparent);
}

.hg-rail small {
  font-size: 10px;
  letter-spacing: 0.2em;
  color: #c9b58d;
}

.hg-rail-seal {
  display: inline-grid;
  grid-template-columns: repeat(2, 1fr);
  width: 34px;
  padding: 4px 3px;
  border: 1px solid rgba(244, 196, 158, 0.65);
  background: #9d3d29;
  color: #fdf1dc;
  font-family: var(--serif);
  font-size: 11px;
  line-height: 1.25;
  text-align: center;
  letter-spacing: 0.05em;
  transform: rotate(-2deg);
  box-shadow: 0 6px 14px -8px rgba(0, 0, 0, 0.7);
}

.hg-main {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  padding: 20px 22px 14px;
  scrollbar-color: #8a6a3f rgba(16, 25, 20, 0.35);
}

.hg-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 18px 14px;
}

.hg-card {
  position: relative;
  margin: 0;
  color: #f4ead2;
  cursor: zoom-in;
}

.hg-card-photo {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border: 1px solid rgba(233, 204, 144, 0.38);
  background: #1b2622;
  box-shadow: 0 18px 34px -24px rgba(0, 0, 0, 0.95);
  transition: transform 0.3s, border-color 0.3s, box-shadow 0.3s;
}

.hg-card:hover .hg-card-photo {
  transform: translateY(-2px);
  border-color: rgba(233, 204, 144, 0.85);
  box-shadow: 0 20px 30px -18px rgba(0, 0, 0, 0.9);
}

.hg-card-photo > img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: sepia(0.32) saturate(0.58) contrast(1.08) brightness(0.8);
  transition: transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1), filter 0.4s;
}

.hg-card:hover .hg-card-photo > img {
  transform: scale(1.07);
  filter: sepia(0.24) saturate(0.72) contrast(1.06) brightness(0.86);
}

.hg-card-photo::after {
  content: '';
  position: absolute;
  inset: 0;
  background: url('../assets/art-paper.png') repeat;
  background-size: 160px 160px;
  mix-blend-mode: overlay;
  opacity: 0.7;
  pointer-events: none;
}

.hg-card-photo::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(180deg, rgba(8, 14, 11, 0.18), transparent 38%, rgba(8, 14, 11, 0.6));
  pointer-events: none;
}

.hg-card-wash {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(150deg, var(--tone), transparent 72%);
  mix-blend-mode: soft-light;
  opacity: 0.9;
  pointer-events: none;
}

.hg-card-index {
  position: absolute;
  top: 9px;
  left: 10px;
  z-index: 2;
  font-family: var(--serif);
  font-size: 9px;
  letter-spacing: 0.12em;
  color: #e9cc90;
  text-shadow: 0 1px 5px rgba(0, 0, 0, 0.7);
}

.hg-patch {
  position: absolute;
  left: 50%;
  top: 48%;
  z-index: 1;
  width: 86px;
  height: 86px;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.35s;
}

.hg-card:hover .hg-patch { animation: hgSealTiltSettle .62s cubic-bezier(.2, .75, .2, 1) both; }

@keyframes hgSealTiltSettle {
  0% { transform: translate(-50%, -50%) rotate(0deg) scale(1); }
  32% { transform: translate(-50%, -50%) rotate(-5deg) scale(1.05); }
  68% { transform: translate(-50%, -50%) rotate(2deg) scale(1.03); }
  100% { transform: translate(-50%, -50%) rotate(0deg) scale(1.04); }
}

.hg-patch img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.35));
}

.hg-patch b {
  position: relative;
  z-index: 1;
  font-family: 'STKaiti', 'KaiTi', 'Kaiti SC', var(--serif);
  font-size: 28px;
  font-weight: 500;
  line-height: 1;
  color: #23180f;
}

.hg-card figcaption {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 2px 0;
}

.hg-card figcaption b {
  font-family: var(--serif);
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.06em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.5);
}

.hg-card figcaption i {
  flex-shrink: 0;
  font-style: normal;
  font-size: 9px;
  color: #d0b98f;
  white-space: nowrap;
}

.hg-credit {
  margin: 16px 2px 0;
  padding-top: 12px;
  border-top: 1px solid rgba(233, 204, 144, 0.2);
  font-size: 10px;
  line-height: 1.7;
  letter-spacing: 0.03em;
  color: #b6a484;
}

.hg-lightbox {
  position: absolute;
  inset: 0;
  z-index: 8;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4vh 5vw;
  background: rgba(8, 13, 10, 0.95);
  backdrop-filter: blur(4px);
}

.hg-lb-inner {
  max-width: min(1080px, 84vw);
  max-height: 86vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.hg-lb-frame {
  position: relative;
  display: inline-block;
  line-height: 0;
}

.hg-lb-frame img {
  display: block;
  max-width: 100%;
  max-height: 62vh;
  object-fit: contain;
  border: 6px solid #f1e6d0;
  outline: 1px solid rgba(162, 67, 43, 0.5);
  box-shadow: 0 24px 80px -35px #000;
  filter: sepia(0.22) saturate(0.72) contrast(1.04) brightness(0.92);
  background: #0e1512;
}

.hg-lb-frame::after {
  content: '';
  position: absolute;
  inset: 6px;
  background: url('../assets/art-paper.png') repeat;
  background-size: 180px 180px;
  mix-blend-mode: overlay;
  opacity: 0.35;
  pointer-events: none;
}

.hg-lb-seal {
  position: absolute;
  top: 14px;
  right: 14px;
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  background: #9d3d29;
  border: 1px solid rgba(255, 232, 192, 0.75);
  color: #fdf1dc;
  font-family: 'STKaiti', 'KaiTi', 'Kaiti SC', var(--serif);
  font-size: 23px;
  line-height: 1;
  box-shadow: 0 6px 16px -6px rgba(0, 0, 0, 0.8);
  transform: rotate(2deg);
}

.hg-lb-meta { color: #efe4cb; padding: 0 4px; text-align: center; }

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

@media (max-width: 1220px) {
  .hg-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .hg-title span { display: none; }
}

@media (max-width: 900px) {
  .hg-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .hg-count { display: none; }
}

@media (max-width: 680px) {
  .hg-rail { display: none; }
  .hg-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
