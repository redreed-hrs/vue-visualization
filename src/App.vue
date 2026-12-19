<template>
  <div class="app">
    <HelloWorld v-if="showSplash" @close="showSplash = false" />

    <template v-else>
      <!-- ============ 顶栏 ============ -->
      <header class="topbar">
        <button class="brand" type="button" @click="cloudVisible = true" title="打开时空名录">
          <span class="brand-mark" aria-hidden="true"><i>木</i><i>览</i><i>青</i><i>数</i></span>
          <span class="brand-text">
            <b>木览青数</b>
            <i>WOODEN GAZE---AZURE DATE</i>
          </span>
        </button>

        <h1 class="topbar-title">基于加权 K-Means++ 的古建筑遗产时空聚类与演化分析</h1>

        <button class="topbar-link" type="button" @click="openAtlas">算法图谱</button>
        <button class="topbar-link" type="button" @click="galleryVisible = true">实景长廊</button>
        <button class="topbar-link" type="button" @click="cloudVisible = true">时空名录</button>
        <button class="topbar-link" type="button" @click="openNationalQuery" title="检索全国重点文物保护单位">全国查询</button>

        <div class="topbar-meta">
          <span class="live-dot"></span>
          <span class="topbar-date">{{ currentDate }}</span>
          <span class="topbar-clock">{{ currentClock }}</span>
        </div>
      </header>

      <!-- ============ 主看板 ============ -->
      <main class="board">
        <!-- 财政投入 -->
        <section class="panel panel-finance">
          <header class="panel-head">
            <div class="panel-title">文化遗产保护财政投入</div>
            <button class="icon-btn" title="放大查看" @click="openExpand('finance')">⤢</button>
          </header>
          <div class="panel-body">
            <LineChart :chart-data="financeData" @year-click="handleYearClick" />
          </div>
        </section>

        <!-- 地图 -->
        <section class="panel panel-map">
          <header class="panel-head">
            <div class="panel-title">中国古建筑保护单位分布</div>
            <div class="panel-tools">
              <button class="text-btn" @click="openExpand('clusterReport')">聚类画像</button>
              <button class="icon-btn" title="放大查看" @click="openExpand('map')">⤢</button>
            </div>
          </header>
          <div class="panel-body map-body">
            <Amap3DMap :compact="true" />
          </div>
        </section>

        <!-- AI 助手 -->
        <section class="panel panel-ai">
          <header class="panel-head">
            <div class="panel-title">营造 AI 助手<span class="model-tag">DeepSeek</span></div>
            <button class="icon-btn" title="展开对话" @click="openAIChat">⤢</button>
          </header>
          <div class="panel-body ai-body">
            <UnifiedChat mode="embedded" :stats="aiStats" />
          </div>
        </section>

        <!-- 聚类概览 -->
        <section class="panel panel-cluster">
          <header class="panel-head">
            <div class="panel-title">聚类画像</div>
            <button class="icon-btn" title="查看完整画像" @click="openExpand('clusterReport')">⤢</button>
          </header>
          <div class="panel-body cluster-body">
            <div v-if="clusterLoading" class="loading"><span class="loading-dot"></span>聚类计算中…</div>
            <template v-else>
              <div class="cluster-stats">
                <span v-for="metric in clusterMetrics" :key="metric.label">
                  <i>{{ metric.label }}</i><b>{{ metric.value }}</b>
                </span>
              </div>
              <div
                class="cluster-ticker"
                :class="{ paused: clusterTickerPaused }"
                @mouseenter="clusterTickerPaused = true"
                @mouseleave="clusterTickerPaused = false"
                @wheel.prevent="onTickerWheel"
              >
                <div class="cluster-ticker-head">
                  <span class="ticker-live"><i></i>自动巡览</span>
                </div>
                <div class="cluster-ticker-viewport">
                  <div class="cluster-ticker-track" :style="{ transform: `translateY(-${clusterTickerIndex * 66}px)` }">
                    <div
                      v-for="(cluster, index) in clusterProfiles"
                      :key="cluster.clusterId"
                      class="cluster-flip-card"
                      :class="{ active: index === clusterTickerIndex }"
                      @click="selectClusterCard(index)"
                    >
                      <div class="cluster-flip-inner">
                        <div class="cluster-flip-face front">
                          <span class="cf-thumb">
                            <img :src="clusterPhoto(cluster).src" :alt="`${cluster.clusterName} 实景`" loading="lazy" />
                            <em :style="{ backgroundColor: clusterColor(index) }"></em>
                            <b>{{ clusterPhoto(cluster).glyph }}</b>
                          </span>
                          <span class="cf-main">
                            <b>{{ cluster.clusterName }}</b>
                            <i :title="clusterEraTitle(cluster)">{{ cluster.dominantType }}---{{ clusterEraText(cluster, 2, false) }}---覆盖半径 {{ Math.round(cluster.radiusKm) }} km</i>
                          </span>
                          <span class="cf-size">{{ cluster.size }}</span>
                        </div>
                        <div class="cluster-flip-face back">
                          <span class="cf-back-name">{{ cluster.clusterName }}</span>
                          <span class="cf-back-meta" :title="clusterEraTitle(cluster)">{{ cluster.dominantType }}---{{ clusterEraText(cluster, 3, true) }}---{{ cluster.dominantFunction }}</span>
                          <span class="cf-back-sample">
                            代表：{{ (cluster.samples || []).slice(0, 2).join('、') || '—' }}
                          </span>
                          <button
                            class="cf-open"
                            type="button"
                            @click.stop="openClusterReport(cluster.clusterId)"
                          >展开画像 →</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </template>
          </div>
        </section>

        <!-- 省份名录 -->
        <section class="panel panel-rank">
          <header class="panel-head">
            <div class="panel-title">各省保护单位名录</div>
            <div class="panel-tools">
              <button class="text-btn" type="button" @click="openNationalQuery">全国查询</button>
              <button class="icon-btn" title="放大查看排名" @click="openExpand('rankBar')">⤢</button>
            </div>
          </header>
          <div class="panel-body rank-body">
            <div class="rank-marquee">
              <div
                class="rank-roll"
                :class="{ 'is-snap': rankSnap }"
                :style="{ transform: `translateY(-${rankOffset * 23}px)` }"
                @mouseenter="rankPaused = true"
                @mouseleave="rankPaused = false"
              >
                <button
                  v-for="(item, index) in provinceRankLoop"
                  :key="`${item.name}-${index}`"
                  type="button"
                  class="rank-row"
                  :title="`${item.name}：${item.value} 处`"
                  @click="openProvince(item.name)"
                >
                  <span class="rank-no" :class="{ top: index % provinceRank.length < 3 }">
                    {{ String((index % provinceRank.length) + 1).padStart(2, '0') }}
                  </span>
                  <span class="rank-name">{{ item.name }}</span>
                  <span class="rank-track"><span class="rank-fill" :style="{ width: item.percent + '%' }"></span></span>
                  <span class="rank-value">{{ item.value || '—' }}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- 朝代分布 -->
        <section class="panel panel-dynasty">
          <header class="panel-head">
            <div class="panel-title">各朝代保护单位分布<span class="panel-sub">按起始时代</span></div>
            <button class="icon-btn" title="放大查看" @click="openExpand('dynastyTimeline')">⤢</button>
          </header>
          <div class="panel-body">
            <BarChart :chart-data="dynastyBarData" :y-axis-min="0" :y-axis-max="dynastyMaxValue"
              :y-axis-interval="dynastyInterval" />
          </div>
        </section>
      </main>
    </template>

    <!-- ============ 放大视图 ============ -->
    <Teleport to="body">
      <div v-if="expandVisible" class="modal-mask" @click.self="closeExpand">
        <div class="modal modal-lg">
          <header class="modal-head">
            <div class="modal-title">{{ expandTitle }}</div>
            <button class="icon-btn" title="关闭" @click="closeExpand">✕</button>
          </header>
          <div class="modal-body">
            <div v-if="expandType === 'finance'" class="expand-fill">
              <LineChart :chart-data="financeData" :expanded="true" @year-click="handleYearClick" />
              <p class="source">点击折线上的年份节点可查看当年分省预算---数据来源：财政部 / 国家文物局 2020—2025</p>
            </div>

            <div v-else-if="expandType === 'map'" class="expand-fill">
              <Amap3DMap :expanded="true" />
            </div>

            <div v-else-if="expandType === 'rankBar'" class="expand-fill">
              <BarChart :chart-data="rankBarData" :expanded="true" :y-axis-min="0" :y-axis-max="rankFullMaxValue"
                :y-axis-interval="rankFullInterval" @bar-click="handleProvinceBarClick" />
              <p class="source">点击柱体可查看该省保护单位名录</p>
            </div>

            <div v-else-if="expandType === 'clusterReport'" class="expand-fill cluster-report">
              <div class="metric-strip">
                <span v-for="metric in clusterMetrics" :key="metric.label" class="metric-item">
                  <i>{{ metric.label }}</i><b>{{ metric.value }}</b>
                </span>
                <span class="metric-divider"></span>
                <span v-for="feature in clusterFeatureWeights" :key="feature.name" class="metric-item weight">
                  <i>{{ feature.name }}</i><b>{{ (feature.weight * 100).toFixed(0) }}%</b>
                </span>
                <button class="cluster-gallery-link" type="button" @click="openAtlas">算法图谱 →</button>
                <button class="cluster-gallery-link" type="button" @click="galleryVisible = true">实景长廊 →</button>
              </div>
              <div class="cluster-showcase">
                <div ref="filmstripEl" class="cluster-filmstrip" @wheel.prevent="onFilmstripWheel">
                  <button
                    v-for="(cluster, index) in clusterProfiles"
                    :key="cluster.clusterId"
                    type="button"
                    class="cluster-chip"
                    :class="{ active: cluster.clusterId === activeClusterId }"
                    @click="activeClusterId = cluster.clusterId"
                  >
                    <span class="cluster-chip-photo">
                      <img :src="clusterPhoto(cluster).src" :alt="`${cluster.clusterName} 实景参考：${clusterPhoto(cluster).title}`" loading="lazy" />
                      <em :style="{ backgroundColor: clusterColor(index) }"></em>
                      <b class="cluster-chip-glyph">{{ clusterPhoto(cluster).glyph }}</b>
                    </span>
                    <span class="cluster-chip-text">
                      <b>{{ cluster.clusterName }}</b>
                      <i>{{ cluster.size }} 处---{{ cluster.dominantType }}</i>
                    </span>
                  </button>
                </div>

                <section v-if="activeCluster" class="cluster-portrait" @wheel.prevent="onPortraitWheel">
                  <div
                    class="cluster-portrait-photo"
                    :style="{ '--hero-tone': clusterColor(activeClusterIndex) }"
                  >
                    <div
                      :key="scrollRevealKey"
                      class="cluster-scroll-sheet"
                    >
                      <img
                        class="cluster-portrait-img"
                        :src="clusterPhoto(activeCluster).src"
                        :alt="`${activeCluster.clusterName} 实景参考：${clusterPhoto(activeCluster).title}`"
                      />
                      <span class="cluster-portrait-wash"></span>
                      <span class="cluster-portrait-grain"></span>
                      <span class="cluster-portrait-patch" aria-hidden="true">
                        <img :src="glyphShapeSrc(clusterPhoto(activeCluster))" alt="" />
                        <b :class="`glyph-${glyphShapeOf(clusterPhoto(activeCluster))}`">{{ clusterPhoto(activeCluster).glyph }}</b>
                      </span>
                      <div class="cluster-portrait-shade"></div>
                      <div class="cluster-portrait-caption">
                        <span class="cluster-portrait-kicker">CLUSTER {{ String(activeCluster.clusterId).padStart(2, '0') }}---实景画像</span>
                        <h2>{{ activeCluster.clusterName }}</h2>
                        <p :title="clusterEraTitle(activeCluster)">{{ activeCluster.dominantType }}---{{ clusterEraNames(activeCluster) }}---{{ activeCluster.dominantFunction }}</p>
                      </div>
                      <span class="cluster-portrait-credit">
                        {{ clusterPhoto(activeCluster).title }}---{{ clusterPhoto(activeCluster).place }}---图片来源：Wikimedia Commons
                      </span>
                    </div>
                    <button class="cluster-scroll-btn prev" type="button" title="上一簇" @click.stop="prevCluster">‹</button>
                    <button class="cluster-scroll-btn next" type="button" title="下一簇" @click.stop="nextCluster">›</button>
                    <div class="cluster-scroll-meta">
                      <span>{{ String(activeClusterIndex + 1).padStart(2, '0') }} / {{ String(clusterProfiles.length).padStart(2, '0') }}</span>
                      <small>滚轮翻卷</small>
                    </div>
                  </div>

                  <div class="cluster-portrait-info">
                    <div class="cluster-portrait-figures">
                      <div class="cluster-figure">
                        <i>占比</i><b>{{ Number(activeCluster.share).toFixed(2) }}<small>%</small></b>
                      </div>
                      <div class="cluster-figure" title="簇质心到簇内最远遗产点的距离">
                        <i>覆盖半径</i><b>{{ Math.round(activeCluster.radiusKm) }}<small>km</small></b>
                      </div>
                      <div class="cluster-figure">
                        <i>世界遗产</i><b>{{ activeCluster.worldHeritageCount || 0 }}<small>处</small></b>
                      </div>
                    </div>

                    <div class="cluster-fact">
                      <i>分布省域</i>
                      <div class="cluster-province-tags">
                        <span v-for="province in activeCluster.provinces" :key="province">{{ province }}</span>
                      </div>
                    </div>

                    <div class="cluster-fact">
                      <i>代表遗产点</i>
                      <ol class="cluster-sample-list">
                        <li v-for="(sample, sIndex) in activeCluster.samples" :key="sample">
                          <span>{{ String(sIndex + 1).padStart(2, '0') }}</span>{{ sample }}
                        </li>
                      </ol>
                    </div>

                    <div class="cluster-weights">
                      <i>12 维特征权重</i>
                      <div class="cluster-weight-list">
                        <span v-for="feature in allFeatureWeights" :key="feature.name" class="cluster-weight-row">
                          <em>{{ feature.name }}</em>
                          <b><i :style="{ width: `${(feature.weight / maxFeatureWeight) * 100}%` }"></i></b>
                          <small>{{ (feature.weight * 100).toFixed(1) }}</small>
                        </span>
                      </div>
                    </div>

                    <div class="cluster-portrait-notes">
                      <span>{{ activeCluster.region }}文化大区</span>
                      <span>共 {{ activeCluster.size }} 处国保单位</span>
                    </div>
                  </div>
                </section>
              </div>
            </div>

            <div v-else-if="expandType === 'dynastyTimeline'" class="expand-fill dynasty-expand">
              <div class="segmented small">
                <button :class="['seg-btn', { active: dynastyExpandViewMode === 'bar' }]" @click="dynastyExpandViewMode = 'bar'">数量分布</button>
                <button :class="['seg-btn', { active: dynastyExpandViewMode === 'timeline' }]" @click="dynastyExpandViewMode = 'timeline'">营建脉络</button>
              </div>
              <div v-show="dynastyExpandViewMode === 'bar'" class="expand-fill">
                <BarChart :chart-data="dynastyBarData" :expanded="true" :y-axis-min="0" :y-axis-max="dynastyMaxValue"
                  :y-axis-interval="dynastyInterval" />
              </div>
              <div v-show="dynastyExpandViewMode === 'timeline'" class="scroll-view">
                <div class="scroll-stage">
                  <svg class="scroll-art" viewBox="0 0 1200 280" preserveAspectRatio="none" aria-hidden="true">
                    <path class="mtn far" d="M0 214 L90 150 L170 196 L260 118 L350 190 L440 136 L540 202 L640 144 L740 204 L840 150 L940 206 L1040 160 L1140 206 L1200 176 L1200 280 L0 280 Z"/>
                    <path class="mtn mid" d="M0 242 L120 192 L230 230 L340 170 L450 228 L570 184 L690 238 L810 190 L930 240 L1050 198 L1170 240 L1200 228 L1200 280 L0 280 Z"/>
                    <path class="river-band" d="M0 240 C160 220 260 264 420 246 S700 216 860 244 S1080 264 1200 238"/>
                    <path class="river" d="M0 240 C160 220 260 264 420 246 S700 216 860 244 S1080 264 1200 238"/>
                    <path class="river lake" d="M0 250 C160 230 260 272 420 254 S700 226 860 252 S1080 272 1200 248"/>
                  </svg>
                  <span class="scroll-sun" aria-hidden="true"></span>
                  <span class="scroll-cloud c1" aria-hidden="true"></span>
                  <span class="scroll-cloud c2" aria-hidden="true"></span>
                  <button
                    v-for="(era, idx) in timelineEras"
                    :key="era.dynasty"
                    type="button"
                    class="peak"
                    :class="{ active: idx === selectedEraIndex }"
                    :style="{ left: era.x + '%', top: era.y + '%' }"
                    @click="selectedEraIndex = idx"
                  >
                    <span class="peak-name">{{ era.dynasty }}</span>
                    <span class="peak-dot"></span>
                    <span class="peak-year">{{ era.years }}</span>
                  </button>
                </div>

                <div class="scroll-detail">
                  <div class="detail-head">
                    <span class="detail-seal">营</span>
                    <h3>{{ selectedEra.dynasty }}</h3>
                    <span class="detail-years">{{ selectedEra.years }}</span>
                  </div>
                  <p class="detail-summary">{{ selectedEra.summary }}</p>
                  <div class="detail-grid">
                    <div v-for="feature in selectedEra.features" :key="feature.k" class="detail-item">
                      <i>{{ feature.k }}</i>
                      <p>{{ feature.v }}</p>
                    </div>
                  </div>
                  <p class="detail-rep">代表遗存---{{ selectedEra.rep }}</p>
                </div>
              </div>            </div>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- ============ 预算表 ============ -->
    <Teleport to="body">
      <div v-if="budgetModalVisible" class="modal-mask" @click.self="budgetModalVisible = false">
        <div class="modal modal-md">
          <header class="modal-head">
            <div class="modal-title">{{ budgetYear }} 年国家文物保护资金<span class="modal-sub">分省预算---万元</span></div>
            <button class="icon-btn" title="关闭" @click="budgetModalVisible = false">✕</button>
          </header>
          <div class="modal-body">
            <div class="budget-columns">
              <div v-for="(column, ci) in budgetColumns" :key="ci" class="budget-column">
                <div class="budget-row budget-row-head"><span>省份</span><span>预算</span></div>
                <div v-for="row in column" :key="row.province" class="budget-row">
                  <span>{{ row.province }}</span>
                  <span class="num">{{ row.amount.toLocaleString() }}</span>
                </div>
              </div>
            </div>
            <p class="source">
              数据来源：财政部 / 国家文物局《{{ budgetYear }} 年国家文物保护资金预算表》<span v-if="budgetYear === 2021">（原始文件未列出的省份按 0 万元计）</span>
            </p>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- ============ 省份名录 ============ -->
    <Teleport to="body">
      <div v-if="provinceModalVisible" class="modal-mask" @click.self="provinceModalVisible = false">
        <div
          class="modal modal-xl province-modal"
          :class="{ 'national-query': queryMode === 'national' }"
          :style="queryMode === 'province' ? { '--province-photo': `url(${provincePhoto(currentProvince).src})` } : null"
        >
          <header class="modal-head">
            <div class="modal-title">
              <span
                v-if="queryMode === 'province'"
                class="province-photo-chip"
                :title="`${provincePhoto(currentProvince).title}---${provincePhoto(currentProvince).place || '实景参考'}---图片来源：Wikimedia Commons`"
              >
                <img :src="provincePhoto(currentProvince).src" :alt="`${provincePhoto(currentProvince).title} 实景参考`" />
              </span>
              <span v-else class="province-photo-chip national-chip" title="全国地图">
                <img :src="chinaSilhouette" alt="中国地图轮廓" />
              </span>
              {{ queryMode === 'province' ? currentProvince : '全国' }}<span class="modal-sub">保护单位名录{{ queryMode === 'national' ? '---全国查询' : '' }}---共 {{ filteredProvinceList.length }} 处</span>
            </div>
            <div class="modal-tools">
              <label class="search">
                <input
                  v-model="searchKeyword"
                  type="search"
                  :placeholder="queryMode === 'national' ? '搜索全国：名称 / 时代 / 地址 / 省份' : '搜索名称 / 时代 / 地址'"
                />
                <button v-if="searchKeyword" class="search-clear" title="清空" @click="searchKeyword = ''">✕</button>
              </label>
              <button class="icon-btn" title="关闭" @click="provinceModalVisible = false">✕</button>
            </div>
          </header>
          <div class="modal-body">
            <div v-if="provinceLoading" class="loading">
              <span class="loading-dot"></span>{{ queryMode === 'national' ? '正在读取全国保护单位名录…' : `正在读取 ${currentProvince} 名录…` }}
            </div>
            <template v-else>
              <table class="data-table">
                <colgroup v-if="queryMode === 'province'">
                  <col style="width: 60px" />
                  <col style="width: 20%" />
                  <col style="width: 9%" />
                  <col style="width: 24%" />
                  <col style="width: 15%" />
                  <col style="width: 8%" />
                  <col style="width: 12%" />
                  <col style="width: 12%" />
                </colgroup>
                <colgroup v-else>
                  <col style="width: 72px" />
                  <col style="width: 18%" />
                  <col style="width: 11%" />
                  <col style="width: 8%" />
                  <col style="width: 16%" />
                  <col style="width: 15%" />
                  <col style="width: 7%" />
                  <col style="width: 12%" />
                  <col style="width: 13%" />
                </colgroup>
                <thead>
                  <tr>
                    <th>序号</th><th>单位名称</th><th v-if="queryMode === 'national'">省级政区</th><th>时代</th><th>地址</th><th>类型</th><th>批次</th><th>市级政区</th><th>县级政区</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, idx) in paginatedProvinceList" :key="idx">
                    <td class="num">{{ (provinceCurrentPage * provincePageSize) + idx + 1 }}</td>
                    <td class="strong" :title="item.name">{{ item.name || '—' }}</td>
                    <td v-if="queryMode === 'national'" :title="item.province">{{ item.province || '—' }}</td>
                    <td :title="item.period">{{ item.period || '—' }}</td>
                    <td :title="item.address">{{ item.address || '—' }}</td>
                    <td :title="item.type">{{ item.type || '—' }}</td>
                    <td :title="item.batch">{{ item.batch || '—' }}</td>
                    <td :title="item.city">{{ item.city || '—' }}</td>
                    <td :title="item.county">{{ item.county || '—' }}</td>
                  </tr>
                  <tr v-if="filteredProvinceList.length === 0">
                    <td :colspan="queryMode === 'national' ? 9 : 8" class="empty">{{ searchKeyword ? '没有匹配的保护单位' : (queryMode === 'national' ? '全国暂无数据' : '该省份暂无数据') }}</td>
                  </tr>
                </tbody>
              </table>
              <footer class="pager">
                <button class="pager-btn" :disabled="provinceCurrentPage <= 0" @click="provincePrevPage">上一页</button>
                <span class="pager-info">{{ provinceCurrentPage + 1 }} / {{ Math.max(provinceTotalPages, 1) }}</span>
                <button class="pager-btn" :disabled="provinceCurrentPage >= provinceTotalPages - 1" @click="provinceNextPage">下一页</button>
                <label class="pager-jump">
                  前往<input v-model.number="jumpPageInput" type="number" min="1" :max="provinceTotalPages" @keyup.enter="jumpToPage" />页
                </label>
                <button class="pager-btn ghost" @click="jumpToPage">跳转</button>
                <span class="pager-note">
                  数据来源：全球变化科学研究数据出版系统---按起始时代先后排序<span v-if="queryMode === 'province'">---背景配图：{{ provincePhoto(currentProvince).title }}</span>
                </span>
              </footer>
            </template>
          </div>
        </div>
      </div>
    </Teleport>

    <UnifiedChat mode="modal" v-model:visible="aiChatVisible" />
    <HeritageCloud v-model:visible="cloudVisible" />
    <HeritageGallery v-model:visible="galleryVisible" />
    <ClusterAtlas v-model:visible="atlasVisible" :report="clusterReport" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import LineChart from './components/LineChart.vue'
import BarChart from './components/BarChart.vue'
import Amap3DMap from './components/Amap3DMap.vue'
import HelloWorld from './components/HelloWorld.vue'
import HeritageCloud from './components/HeritageCloud.vue'
import HeritageGallery from './components/HeritageGallery.vue'
import ClusterAtlas from './components/ClusterAtlas.vue'
import UnifiedChat from './components/UnifiedChat.vue'
import officialHeritageCounts from './components/js/officialHeritageCounts.json'
import dynastyCountMap from './components/js/dynastyData.json'
import yearlyBudgetData from './components/js/yearlyBudgetData.json'
import allBudgetProvinces from './components/js/allBudgetProvinces.json'
import chinaSilhouette from './assets/china-silhouette.svg'
import { fetchClusteringReport, fetchProvinceDetail, fetchAllHeritageDetails } from './api'
import { clusterPhoto, provincePhoto, glyphShapeOf, glyphShapeSrc } from './assets/photos'

/* ---------------- 顶栏时钟 ---------------- */
const currentDate = ref('')
const currentClock = ref('')
const updateTime = () => {
  const now = new Date()
  currentDate.value = now.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' })
  currentClock.value = now.toLocaleTimeString('zh-CN', { hour12: false })
}
updateTime()
const timeTimer = setInterval(updateTime, 1000)

/* ---------------- 全屏视图切换 ---------------- */
const showSplash = ref(true)
const cloudVisible = ref(false)
const galleryVisible = ref(false)
const atlasVisible = ref(false)
const aiChatVisible = ref(false)
const openAIChat = () => { aiChatVisible.value = true }

/* ---------------- 省份排名（一次展示全部） ---------------- */
const provinceFullNameMap = {
  北京: '北京市', 天津: '天津市', 上海: '上海市', 重庆: '重庆市',
  河北: '河北省', 山西: '山西省', 内蒙古: '内蒙古自治区', 辽宁: '辽宁省', 吉林: '吉林省',
  黑龙江: '黑龙江省', 江苏: '江苏省', 浙江: '浙江省', 安徽: '安徽省', 福建: '福建省',
  江西: '江西省', 山东: '山东省', 河南: '河南省', 湖北: '湖北省', 湖南: '湖南省',
  广东: '广东省', 广西: '广西壮族自治区', 海南: '海南省', 四川: '四川省', 贵州: '贵州省',
  云南: '云南省', 西藏: '西藏自治区', 陕西: '陕西省', 甘肃: '甘肃省', 青海: '青海省',
  宁夏: '宁夏回族自治区', 新疆: '新疆维吾尔自治区', 台湾: '台湾省',
  香港: '香港特别行政区', 澳门: '澳门特别行政区'
}

const provinceRank = computed(() => {
  const list = Object.entries(officialHeritageCounts)
    .map(([name, value]) => ({ name, value: Number(value) || 0 }))
    .sort((a, b) => (b.value - a.value) || a.name.localeCompare(b.name, 'zh-Hans-CN'))
  const max = Math.max(...list.map((item) => item.value), 1)
  return list.map((item) => ({ ...item, percent: Math.max(2, (item.value / max) * 100) }))
})
const totalHeritage = computed(() => provinceRank.value.reduce((sum, item) => sum + item.value, 0))

// AI 面板数据速览
const aiStats = computed(() => [
  { value: totalHeritage.value, label: "遗产点" },
  { value: clusterProfiles.value.length || 18, label: "聚类" },
  { value: dynastyOrder.length, label: "朝代" }
])

// 双份名单用于滚动无缝衔接
const provinceRankLoop = computed(() => [...provinceRank.value, ...provinceRank.value])
// 名录整行步进：每 2.4s 滚一行，34 行一轮；到末尾瞬回起点，因列表双份而无缝
const rankOffset = ref(0)
const rankPaused = ref(false)
const rankSnap = ref(false)
let rankTimer = null
let rankSnapTimer = null
const advanceRank = () => {
  if (rankPaused.value) return
  if (rankOffset.value >= provinceRank.value.length) {
    rankSnap.value = true
    rankOffset.value = 0
    requestAnimationFrame(() => {
      requestAnimationFrame(() => { rankSnap.value = false })
    })
    return
  }
  rankOffset.value += 1
  if (rankOffset.value === provinceRank.value.length) {
    rankSnapTimer = setTimeout(() => {
      rankSnap.value = true
      rankOffset.value = 0
      requestAnimationFrame(() => {
        requestAnimationFrame(() => { rankSnap.value = false })
      })
    }, 620)
  }
}

/* ---------------- 省份柱状图（放大视图） ---------------- */
const rankBarData = computed(() => ({
  xAxisData: provinceRank.value.map((item) => item.name),
  seriesData: provinceRank.value.map((item) => item.value)
}))
const niceStep = (maxVal) => (maxVal <= 100 ? 20 : maxVal <= 300 ? 50 : maxVal <= 600 ? 100 : 200)
const rankFullMaxValue = computed(() => {
  const maxVal = Math.max(...rankBarData.value.seriesData, 1)
  const step = niceStep(maxVal)
  return Math.ceil(maxVal / step) * step
})
const rankFullInterval = computed(() => niceStep(rankFullMaxValue.value))

/* ---------------- 朝代分布 ---------------- */
const dynastyOrder = ['旧石器时代', '新石器时代', '夏', '商', '西周春秋', '战国', '秦', '汉', '三国', '晋', '南北朝', '隋', '唐', '五代', '宋', '辽', '金', '元', '明', '清']
const dynastyBarData = computed(() => ({
  xAxisData: dynastyOrder,
  seriesData: dynastyOrder.map((name) => dynastyCountMap[name] || 0)
}))
const dynastyMaxValue = computed(() => {
  const max = Math.max(...dynastyBarData.value.seriesData)
  return Math.ceil(max / 100) * 100
})
const dynastyInterval = computed(() => (dynastyMaxValue.value <= 300 ? 100 : dynastyMaxValue.value <= 600 ? 200 : 200))

/* ---------------- 财政投入 ---------------- */
const financeData = {
  xAxisData: ['2020', '2021', '2022', '2023', '2024', '2025'],
  seriesData: [589966, 633299, 638333, 638333, 638333, 638333]
}

/* ---------------- 聚类报告 ---------------- */
const clusterReport = ref(null)
const clusterLoading = ref(false)
const clusterProfiles = computed(() => clusterReport.value?.clusters || [])
const activeClusterId = ref(null)
const activeCluster = computed(() =>
  clusterProfiles.value.find((cluster) => cluster.clusterId === activeClusterId.value) ||
  clusterProfiles.value[0] ||
  null
)
const activeClusterIndex = computed(() => {
  const index = clusterProfiles.value.findIndex((cluster) => cluster.clusterId === activeCluster.value?.clusterId)
  return index >= 0 ? index : 0
})
const filmstripEl = ref(null)
const scrollRevealKey = ref(0)
let lastScrollWheelAt = 0

const scrollFilmToActive = async () => {
  await nextTick()
  const chip = filmstripEl.value?.querySelector('.cluster-chip.active')
  chip?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
}

watch(activeClusterId, () => {
  scrollRevealKey.value += 1
  scrollFilmToActive()
})

const stepCluster = (direction) => {
  if (!clusterProfiles.value.length) return
  const count = clusterProfiles.value.length
  const next = ((activeClusterIndex.value + direction) % count + count) % count
  activeClusterId.value = clusterProfiles.value[next].clusterId
}
const prevCluster = () => stepCluster(-1)
const nextCluster = () => stepCluster(1)

const wheelDelta = (event) => {
  const factor = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 100 : 1
  const x = (event.deltaX || 0) * factor
  const y = (event.deltaY || 0) * factor
  return Math.abs(y) >= Math.abs(x) ? y : x
}

const onPortraitWheel = (event) => {
  const delta = wheelDelta(event)
  if (!delta) return
  const now = Date.now()
  if (now - lastScrollWheelAt < 200) return
  lastScrollWheelAt = now
  stepCluster(delta > 0 ? 1 : -1)
}

const onFilmstripWheel = (event) => {
  if (!filmstripEl.value) return
  const delta = wheelDelta(event)
  if (!delta) return
  filmstripEl.value.scrollLeft += delta
}

/* ---------------- 聚类概览：纵向轮播卡片 ---------------- */
const clusterTickerIndex = ref(0)
const clusterTickerPaused = ref(false)
let clusterTickerTimer = null
let lastTickerWheelAt = 0

const stopClusterTicker = () => {
  if (clusterTickerTimer) {
    clearInterval(clusterTickerTimer)
    clusterTickerTimer = null
  }
}

const startClusterTicker = () => {
  stopClusterTicker()
  clusterTickerTimer = setInterval(() => {
    if (clusterTickerPaused.value || document.hidden) return
    if (!clusterProfiles.value.length) return
    clusterTickerIndex.value = (clusterTickerIndex.value + 1) % clusterProfiles.value.length
  }, 2600)
}

const selectClusterCard = (index) => {
  clusterTickerIndex.value = index
}

const onTickerWheel = (event) => {
  const delta = wheelDelta(event)
  if (!delta || !clusterProfiles.value.length) return
  const now = Date.now()
  if (now - lastTickerWheelAt < 200) return
  lastTickerWheelAt = now
  const count = clusterProfiles.value.length
  clusterTickerIndex.value = (clusterTickerIndex.value + (delta > 0 ? 1 : -1) + count) % count
}

watch(clusterProfiles, (list) => {
  stopClusterTicker()
  if (!list.length) {
    clusterTickerIndex.value = 0
    return
  }
  if (clusterTickerIndex.value >= list.length) clusterTickerIndex.value = 0
  startClusterTicker()
}, { immediate: true })

onUnmounted(stopClusterTicker)

const clusterMetrics = computed(() => {
  const metrics = clusterReport.value?.metrics
  if (!metrics) return []
  return [
    { label: '轮廓系数', value: Number(metrics.silhouette || 0).toFixed(3) },
    { label: 'DBI', value: Number(metrics.daviesBouldin || 0).toFixed(3) },
    { label: '聚类数', value: clusterReport.value.clusters?.length || 0 }
  ]
})
const clusterFeatureWeights = computed(() => (clusterReport.value?.featureWeights || []).slice(0, 4))
const allFeatureWeights = computed(() => clusterReport.value?.featureWeights || [])
const maxFeatureWeight = computed(() =>
  Math.max(0.0001, ...allFeatureWeights.value.map((feature) => feature.weight || 0))
)
const CLUSTER_COLORS = ['#8c6239', '#4e6e5d', '#9c4a32', '#5a6b7b', '#b0894e', '#6e5a73', '#7a7b4f', '#a65e4a', '#3f5e63', '#8e6e8a']
const clusterColor = (index) => CLUSTER_COLORS[index % CLUSTER_COLORS.length]

const clusterEraDistribution = (cluster) => {
  const distribution = Array.isArray(cluster?.eraDistribution) ? cluster.eraDistribution : []
  if (distribution.length) return distribution
  return cluster?.dominantEra ? [{ name: cluster.dominantEra, count: cluster.size || 0 }] : []
}

const clusterEraText = (cluster, limit = 3, withCounts = true) => {
  const distribution = clusterEraDistribution(cluster)
  if (!distribution.length) return '年代未知'
  const shown = distribution.slice(0, limit)
  const text = shown
    .map((era) => withCounts ? `${era.name}（${era.count}）` : era.name)
    .join('、')
  return distribution.length > limit ? `${text} 等${distribution.length}个时代` : text
}

const clusterEraTitle = (cluster) => {
  const distribution = clusterEraDistribution(cluster)
  return distribution.length
    ? `起始时代构成：${distribution.map((era) => `${era.name} ${era.count} 处`).join('、')}`
    : '起始时代数据缺失'
}

const clusterEraNames = (cluster) => {
  const distribution = clusterEraDistribution(cluster)
  return distribution.length ? distribution.map((era) => era.name).join('、') : '年代未知'
}

const loadClusterReport = async () => {
  if (clusterReport.value || clusterLoading.value) return
  clusterLoading.value = true
  try {
    clusterReport.value = await fetchClusteringReport(18)
    if (activeClusterId.value === null && clusterReport.value?.clusters?.length) {
      activeClusterId.value = clusterReport.value.clusters[0].clusterId
    }
  } catch (error) {
    console.error('聚类画像加载失败', error)
  } finally {
    clusterLoading.value = false
  }
}

/* ---------------- 放大视图 ---------------- */
const expandVisible = ref(false)
const expandType = ref('')
const expandTitle = ref('')
const dynastyExpandViewMode = ref('bar')
const openExpand = (type) => {
  expandType.value = type
  const titles = {
    finance: '文化遗产保护财政投入',
    map: '中国古建筑保护单位分布',
    rankBar: '各省保护单位数量',
    clusterReport: '加权 K-Means++ 聚类画像',
    dynastyTimeline: '各朝代保护单位分布---营建脉络'
  }
  expandTitle.value = titles[type] || ''
  expandVisible.value = true
  if (type === 'dynastyTimeline') dynastyExpandViewMode.value = 'timeline'
  if (type === 'clusterReport') loadClusterReport()
}
const closeExpand = () => { expandVisible.value = false }
const openClusterReport = (clusterId) => {
  if (clusterId !== undefined && clusterId !== null) activeClusterId.value = clusterId
  openExpand('clusterReport')
}
const openAtlas = () => {
  atlasVisible.value = true
  loadClusterReport()
}

/* ---------------- 营建脉络 ---------------- */
const timelineEras = [
  {
    dynasty: '先秦', years: '前 2070 — 前 221', x: 6, y: 46,
    summary: '茅茨土阶，夯土为台。木骨泥墙与版筑技术，奠定了此后两千年中国建筑的地面体系。',
    features: [
      { k: '台基', v: '夯土版筑，高台初现' },
      { k: '屋盖', v: '茅茨不翦，茅草覆顶' },
      { k: '结构', v: '木骨泥墙，构件绑扎' }
    ],
    rep: '偃师二里头宫殿、岐山凤雏村建筑基址'
  },
  {
    dynasty: '秦汉', years: '前 221 — 220', x: 17, y: 32,
    summary: '高台重檐，庑殿初成。大屋顶与中轴序列，把“非壮丽无以重威”写进都城与陵寝。',
    features: [
      { k: '台基', v: '高台建筑，层层叠起' },
      { k: '屋盖', v: '庑殿顶定型，重檐出现' },
      { k: '斗栱', v: '栌斗承托，雏形初具' }
    ],
    rep: '咸阳宫遗址、汉长安未央宫、雅安高颐阙'
  },
  {
    dynasty: '魏晋南北朝', years: '220 — 589', x: 28, y: 48,
    summary: '塔窟并起，胡风入华。佛教东传带来石窟、佛塔与须弥座，建筑开始承载新的宗教空间。',
    features: [
      { k: '类型', v: '石窟寺、楼阁式塔兴起' },
      { k: '装饰', v: '人字栱、须弥座、忍冬纹' },
      { k: '营造', v: '外来形制与汉式构架融合' }
    ],
    rep: '云冈石窟、敦煌莫高窟、嵩岳寺塔'
  },
  {
    dynasty: '隋唐', years: '581 — 907', x: 39, y: 30,
    summary: '雄浑豪放，斗栱宏大。殿堂式构架成熟，举折平缓、出檐深远，是木构体系的第一个高峰。',
    features: [
      { k: '斗栱', v: '七铺作双杪双下昂，材硕大' },
      { k: '屋面', v: '举折平缓，出檐深远' },
      { k: '构架', v: '殿堂式，内外槽分明' }
    ],
    rep: '五台山佛光寺东大殿、南禅寺大殿'
  },
  {
    dynasty: '宋', years: '960 — 1279', x: 50, y: 44,
    summary: '材分模数，精巧典雅。《营造法式》颁行，把营造纳入可计算的制度，细部趋于秀丽。',
    features: [
      { k: '模数', v: '材分制，以材为祖' },
      { k: '屋面', v: '举折陡峻，屋面凹曲' },
      { k: '细部', v: '侧脚、生起、卷杀' }
    ],
    rep: '太原晋祠圣母殿、正定隆兴寺、宁波保国寺'
  },
  {
    dynasty: '辽金', years: '916 — 1234', x: 61, y: 30,
    summary: '减柱移柱，粗犷雄健。北方民族把草原的疏朗带进佛寺，斜栱与减柱造别开生面。',
    features: [
      { k: '构架', v: '减柱造、移柱造' },
      { k: '斗栱', v: '斜栱交叠，用材硕大' },
      { k: '气质', v: '雄浑疏朗，少雕饰' }
    ],
    rep: '大同华严寺、善化寺、应县木塔'
  },
  {
    dynasty: '元', years: '1271 — 1368', x: 72, y: 48,
    summary: '大额纵架，简洁疏朗。用大额枋贯通柱头，斗栱进一步简化，空间让位于结构与壁画。',
    features: [
      { k: '构架', v: '大额枋、纵架体系' },
      { k: '斗栱', v: '简化，真昂与假昂并用' },
      { k: '空间', v: '殿内开阔，利于壁画' }
    ],
    rep: '芮城永乐宫、洪洞广胜寺'
  },
  {
    dynasty: '明', years: '1368 — 1644', x: 83, y: 32,
    summary: '官式定型，砖石普及。斗栱退为装饰，砖砌与琉璃大量使用，组群序列臻于严整。',
    features: [
      { k: '定型', v: '官式做法程式化' },
      { k: '墙体', v: '砖砌普及，琉璃屋面' },
      { k: '斗栱', v: '尺度缩小，装饰化' }
    ],
    rep: '北京故宫、天坛祈年殿、明十三陵'
  },
  {
    dynasty: '清', years: '1644 — 1912', x: 92, y: 46,
    summary: '细密繁复，装饰极则。样式雷世家执掌皇家营缮，装修、彩画与园林都走向精工。',
    features: [
      { k: '斗栱', v: '装饰化，层层叠叠' },
      { k: '装修', v: '样式雷图档，门窗精细' },
      { k: '彩画', v: '和玺、旋子，等级分明' }
    ],
    rep: '故宫太和殿、颐和园、承德避暑山庄'
  }
]
const selectedEraIndex = ref(3)
const selectedEra = computed(() => timelineEras[selectedEraIndex.value])

/* ---------------- 预算表 ---------------- */
const budgetModalVisible = ref(false)
const budgetYear = ref(null)
const budgetRows = ref([])
const budgetColumns = computed(() => {
  const rows = budgetRows.value
  const half = Math.ceil(rows.length / 2)
  return [rows.slice(0, half), rows.slice(half)]
})
const handleYearClick = (year) => {
  const yearNum = parseInt(year, 10)
  const yearData = yearlyBudgetData[yearNum]
  if (!yearData) return
  budgetYear.value = yearNum
  budgetRows.value = allBudgetProvinces.map((province) => ({
    province,
    amount: Number(yearData[province]) || 0
  }))
  budgetModalVisible.value = true
}

/* ---------------- 省份名录 ---------------- */
const provinceModalVisible = ref(false)
const queryMode = ref('province')
const currentProvince = ref('')
const provinceList = ref([])
const provinceLoading = ref(false)
const provincePageSize = 15
const provinceCurrentPage = ref(0)
const searchKeyword = ref('')
const jumpPageInput = ref('')

const filteredProvinceList = computed(() => {
  const keyword = searchKeyword.value.trim().toLowerCase()
  if (!keyword) return provinceList.value
  return provinceList.value.filter((item) =>
    Object.values(item).some((value) => String(value || '').toLowerCase().includes(keyword))
  )
})
const provinceTotalPages = computed(() => Math.ceil(filteredProvinceList.value.length / provincePageSize))
const paginatedProvinceList = computed(() => {
  const start = provinceCurrentPage.value * provincePageSize
  return filteredProvinceList.value.slice(start, start + provincePageSize)
})
const provincePrevPage = () => { if (provinceCurrentPage.value > 0) provinceCurrentPage.value-- }
const provinceNextPage = () => {
  if (provinceCurrentPage.value < provinceTotalPages.value - 1) provinceCurrentPage.value++
}
const jumpToPage = () => {
  let page = parseInt(jumpPageInput.value, 10)
  if (isNaN(page) || page < 1) page = 1
  if (page > provinceTotalPages.value) page = provinceTotalPages.value
  provinceCurrentPage.value = page - 1
  jumpPageInput.value = ''
}
watch(searchKeyword, () => { provinceCurrentPage.value = 0 })

const getPeriodWeight = (periodStr) => {
  if (!periodStr) return 999
  const mainPeriod = periodStr.split(/[、,，至\-～]/)[0].trim()
  for (let i = 0; i < dynastyOrder.length; i++) {
    if (mainPeriod.includes(dynastyOrder[i]) || dynastyOrder[i].includes(mainPeriod)) return i
  }
  const alias = { 西周: '西周春秋', 春秋: '西周春秋', 殷: '商', 元明: '元', 明清: '明', 清民: '清' }
  if (alias[mainPeriod]) {
    const index = dynastyOrder.indexOf(alias[mainPeriod])
    if (index !== -1) return index
  }
  return 999
}

const sortProvinceRows = (rows) => [...(rows || [])].sort((a, b) => {
  const ai = Number.isInteger(a.eraIndex) ? a.eraIndex : getPeriodWeight(a.period)
  const bi = Number.isInteger(b.eraIndex) ? b.eraIndex : getPeriodWeight(b.period)
  return ai - bi
})

let nationalDetailsCache = null

const openProvince = async (shortName) => {
  const fullName = provinceFullNameMap[shortName] || shortName
  queryMode.value = 'province'
  provinceModalVisible.value = true
  currentProvince.value = fullName
  provinceList.value = []
  provinceCurrentPage.value = 0
  provinceLoading.value = true
  searchKeyword.value = ''
  jumpPageInput.value = ''
  try {
    const rows = await fetchProvinceDetail(fullName)
    provinceList.value = sortProvinceRows(rows)
  } catch (error) {
    console.error('读取省份名录失败', error)
    provinceList.value = []
  } finally {
    provinceLoading.value = false
  }
}

const openNationalQuery = async () => {
  queryMode.value = 'national'
  provinceModalVisible.value = true
  currentProvince.value = '全国'
  provinceList.value = []
  provinceCurrentPage.value = 0
  provinceLoading.value = true
  searchKeyword.value = ''
  jumpPageInput.value = ''
  try {
    if (!nationalDetailsCache) nationalDetailsCache = await fetchAllHeritageDetails()
    provinceList.value = sortProvinceRows(nationalDetailsCache)
  } catch (error) {
    console.error('读取全国保护单位名录失败', error)
    provinceList.value = []
  } finally {
    provinceLoading.value = false
  }
}
const handleProvinceBarClick = (params) => {
  if (params?.name) openProvince(params.name)
}

/* ---------------- 清理 ---------------- */
onMounted(() => {
  updateTime()
  loadClusterReport()
  rankTimer = setTimeout(() => {
    advanceRank()
    rankTimer = setInterval(advanceRank, 2400)
  }, 4200)
})
onUnmounted(() => {
  clearInterval(timeTimer)
  clearInterval(rankTimer)
  clearTimeout(rankSnapTimer)
})
</script>

<style scoped>
/* ================= 基础布局 ================= */
.app {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  color: var(--ink);
}

/* ================= 顶栏 ================= */
.topbar {
  flex-shrink: 0;
  height: 56px;
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 0 22px;
  border-bottom: 1px solid var(--line);
  background: linear-gradient(180deg, rgba(255, 253, 248, 0.92), rgba(243, 238, 227, 0.82));
  position: relative;
  z-index: 5;
}

.brand {
  display: flex;
  align-items: center;
  gap: 13px;
  border: 0;
  background: none;
  padding: 0;
  cursor: pointer;
}

.brand-mark {
  width: 30px;
  height: 30px;
  border-radius: 1px;
  border: 1px solid var(--line);
  object-fit: cover;
}

.brand-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  line-height: 1.2;
}

.brand-text b {
  font-family: var(--serif);
  font-size: 16px;
  letter-spacing: 0.2em;
  color: var(--ink);
  font-weight: 600;
}

.brand-text i {
  font-style: normal;
  font-size: 8px;
  letter-spacing: 0.24em;
  color: var(--muted);
  transform: scale(0.94);
  transform-origin: left;
}

.topbar-title {
  flex: 1;
  text-align: center;
  font-family: var(--serif);
  font-size: 15px;
  font-weight: 500;
  letter-spacing: 0.22em;
  color: var(--ink-2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.topbar-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 11px;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}

.live-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--seal);
  box-shadow: 0 0 0 3px var(--seal-soft);
}

.topbar-date {
  letter-spacing: 0.08em;
}

.topbar-clock {
  color: var(--ink-2);
  letter-spacing: 0.08em;
  min-width: 66px;
  text-align: right;
}

/* ================= 看板栅格 ================= */
.board {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr) 360px;
  grid-template-rows: minmax(0, 1.5fr) minmax(0, 1fr);
  gap: 12px;
  padding: 12px 16px 16px;
}

.panel {
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  overflow: hidden;
}

.panel-finance { grid-column: 1; grid-row: 1; }
.panel-rank { grid-column: 1; grid-row: 2; }
.panel-map { grid-column: 2; grid-row: 1; }
.panel-dynasty { grid-column: 2; grid-row: 2; }
.panel-ai { grid-column: 3; grid-row: 1; }\n.panel-cluster { grid-column: 3; grid-row: 2; }

.panel-head {
  flex-shrink: 0;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 0 12px 0 14px;
  border-bottom: 1px solid var(--line-soft);
}

.panel-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--serif);
  font-size: 13px;
  letter-spacing: 0.12em;
  color: var(--ink);
  white-space: nowrap;
}

.panel-title::before {
  content: "";
  width: 2px;
  height: 11px;
  background: var(--seal);
}

.panel-sub {
  font-family: var(--sans);
  font-size: 10px;
  letter-spacing: 0.04em;
  color: var(--muted);
}

.panel-tools {
  display: flex;
  align-items: center;
  gap: 6px;
}

.panel-body {
  flex: 1;
  min-height: 0;
  display: flex;
  overflow: hidden;
}

.panel-body > * {
  flex: 1;
  min-width: 0;
  min-height: 0;
}

.map-body {
  padding: 6px 8px 8px;
}

.ai-body {
  flex-direction: column;
}

/* ================= 图标按钮 / 文本按钮 ================= */
.icon-btn {
  width: 22px;
  height: 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid transparent;
  border-radius: 1px;
  background: none;
  color: var(--muted);
  font-size: 12px;
  line-height: 1;
  cursor: pointer;
  transition: color 0.2s, border-color 0.2s;
}

.icon-btn:hover {
  color: var(--seal);
  border-color: var(--line);
}

.text-btn {
  border: 0;
  background: none;
  padding: 0 4px;
  font-size: 11px;
  letter-spacing: 0.06em;
  color: var(--ink-3);
  cursor: pointer;
  transition: color 0.2s;
}

.text-btn:hover {
  color: var(--seal);
}

.model-tag {
  font-family: var(--sans);
  font-size: 9px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--seal);
  border: 1px solid rgba(162, 67, 43, 0.35);
  border-radius: 1px;
  padding: 1px 5px;
}

/* ================= 省份名录 ================= */
.rank-body {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: repeat(17, minmax(0, 1fr));
  grid-auto-flow: column;
  grid-auto-rows: minmax(0, 1fr);
  column-gap: 16px;
  padding: 8px 12px 10px;
  align-content: stretch;
  overflow: hidden;
}

.rank-row {
  position: relative;
  display: grid;
  grid-template-columns: 15px minmax(0, 1fr) 30px;
  align-items: center;
  gap: 6px;
  padding: 0 2px 4px;
  border: 0;
  background: none;
  text-align: left;
  cursor: pointer;
  color: var(--ink-2);
  font-size: 10.5px;
  font-variant-numeric: tabular-nums;
  transition: background 0.15s, color 0.15s;
  min-height: 0;
}

.rank-row:hover {
  background: var(--seal-soft);
  color: var(--ink);
}

.rank-no,
.rank-name,
.rank-value {
  position: relative;
  z-index: 1;
}

.rank-no {
  font-size: 8.5px;
  color: var(--muted);
  letter-spacing: 0.02em;
}

.rank-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rank-track {
  position: absolute;
  inset: 0;
  z-index: 0;
  background: transparent;
  overflow: hidden;
  pointer-events: none;
}

.rank-fill {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, rgba(162, 67, 43, 0.14), rgba(162, 67, 43, 0.02));
}

.rank-value {
  text-align: right;
  font-family: var(--serif);
  font-size: 11.5px;
  color: var(--ink);
}

/* ================= 聚类概览 ================= */
.cluster-body {
  flex-direction: column;
  padding: 10px 12px 10px;
  gap: 8px;
}

.cluster-stats {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 14px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--line-soft);
}

.cluster-stats span {
  display: flex;
  align-items: baseline;
  gap: 5px;
  font-size: 9.5px;
  color: var(--muted);
}

.cluster-stats b {
  font-family: var(--serif);
  font-size: 13px;
  font-weight: 600;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}

.cluster-mini {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: repeat(9, minmax(0, 1fr));
  grid-auto-flow: column;
  column-gap: 12px;
}

.cluster-mini-row {
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr) 24px;
  align-items: center;
  gap: 6px;
  padding: 0 2px;
  border: 0;
  background: none;
  text-align: left;
  cursor: pointer;
  color: var(--ink-2);
  font-size: 9.5px;
  min-height: 0;
  transition: background 0.15s, color 0.15s;
}

.cluster-mini-row:hover { background: var(--seal-soft); color: var(--ink); }

.cluster-mini-row i { width: 6px; height: 6px; border-radius: 1px; }

.cm-thumb {
  position: relative;
  display: block;
  width: 22px;
  height: 15px;
  overflow: hidden;
  border: 1px solid rgba(170, 145, 104, 0.45);
  border-radius: 1px;
  background: #d8c7a8;
}

.cm-thumb img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: sepia(0.3) saturate(0.6) contrast(1.05) brightness(0.85);
}

.cm-thumb em {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  height: 2px;
}

.cm-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cm-size {
  text-align: right;
  font-family: var(--serif);
  font-size: 10.5px;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}

.cluster-ticker {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.cluster-ticker-head {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 9px;
  letter-spacing: 0.04em;
  color: var(--muted);
}

.ticker-live {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-family: var(--serif);
  letter-spacing: 0.08em;
  color: var(--seal);
}

.ticker-live i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--seal);
  box-shadow: 0 0 0 2px rgba(162, 67, 43, 0.15);
  animation: clusterTickerPulse 1.2s ease-in-out infinite;
}

.cluster-ticker.paused .ticker-live i {
  animation-play-state: paused;
  opacity: 0.35;
}

@keyframes clusterTickerPulse {
  0%, 100% { opacity: 0.35; transform: scale(0.8); }
  50% { opacity: 1; transform: scale(1); }
}

.ticker-progress {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cluster-ticker-viewport {
  position: relative;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  perspective: 900px;
}

.cluster-ticker-track {
  transition: transform 0.55s cubic-bezier(0.2, 0.75, 0.25, 1);
  will-change: transform;
}

.cluster-flip-card {
  height: 66px;
  cursor: pointer;
  outline: none;
}

.cluster-flip-inner {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform 0.68s cubic-bezier(0.2, 0.75, 0.25, 1);
}

.cluster-flip-card.active .cluster-flip-inner { transform: rotateY(180deg); }

.cluster-flip-face {
  position: absolute;
  inset: 2px 0;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 8px;
  overflow: hidden;
  border: 1px solid var(--line-soft);
  background: #fffefb;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  box-shadow: 0 5px 12px -10px rgba(60, 40, 15, 0.45);
}

.cluster-flip-card:hover .cluster-flip-face.front { border-color: var(--gold); }

.cf-thumb {
  position: relative;
  flex-shrink: 0;
  width: 58px;
  height: 40px;
  overflow: hidden;
  border: 1px solid rgba(170, 145, 104, 0.45);
  background: #d8c7a8;
}

.cf-thumb img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: sepia(0.3) saturate(0.6) contrast(1.05) brightness(0.84);
}

.cf-thumb em {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  height: 2px;
}

.cf-thumb b {
  position: absolute;
  top: 2px;
  left: 2px;
  display: grid;
  place-items: center;
  width: 14px;
  height: 14px;
  border: 1px solid rgba(255, 235, 200, 0.55);
  background: rgba(157, 61, 41, 0.9);
  color: #fdf1dc;
  font-family: 'STKaiti', 'KaiTi', 'Kaiti SC', var(--serif);
  font-size: 9px;
  line-height: 1;
}

.cf-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.cf-main b {
  font-family: var(--serif);
  font-size: 11.5px;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cf-main i {
  font-style: normal;
  font-size: 8.5px;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cf-size {
  flex-shrink: 0;
  font-family: var(--serif);
  font-size: 15px;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}

.cluster-flip-face.back {
  transform: rotateY(180deg);
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 2px;
  padding: 6px 86px 6px 10px;
  border-color: var(--gold);
  background: linear-gradient(135deg, #fbf6e9, #f1e3ca);
  box-shadow: inset 3px 0 0 var(--seal), 0 8px 18px -12px rgba(60, 40, 15, 0.55);
}

.cf-back-name {
  max-width: 100%;
  font-family: var(--serif);
  font-size: 11.5px;
  font-weight: 600;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cf-back-meta,
.cf-back-sample {
  max-width: 100%;
  font-size: 8.5px;
  line-height: 1.35;
  color: var(--ink-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cf-back-meta { color: var(--muted); }

.cf-open {
  position: absolute;
  top: 50%;
  right: 8px;
  transform: translateY(-50%);
  padding: 4px 6px;
  border: 1px solid rgba(162, 67, 43, 0.35);
  background: rgba(162, 67, 43, 0.07);
  color: var(--seal);
  font-family: var(--serif);
  font-size: 9px;
  letter-spacing: 0.04em;
  cursor: pointer;
}

.cf-open:hover {
  background: var(--seal);
  border-color: var(--seal);
  color: #fff;
}

/* ================= 模态框 ================= */
.modal-mask {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4vh 3vw;
  background: rgba(28, 23, 19, 0.62);
  backdrop-filter: blur(3px);
}

.modal {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-height: 92vh;
  background: var(--card);
  border: 1px solid rgba(222, 211, 191, 0.9);
  border-radius: var(--radius);
  box-shadow: 0 30px 80px -40px rgba(0, 0, 0, 0.6);
  overflow: hidden;
}

.modal-lg { max-width: 1280px; height: 88vh; }
.modal-md { max-width: 860px; max-height: 86vh; }
.modal-xl { max-width: 1280px; height: auto; max-height: 88vh; }

.modal-head {
  flex-shrink: 0;
  height: 54px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 0 18px;
  border-bottom: 1px solid var(--line);
  background: linear-gradient(180deg, #fffdf8, #f8f3e8);
}

.modal-title {
  display: flex;
  align-items: baseline;
  gap: 12px;
  font-family: var(--serif);
  font-size: 16px;
  letter-spacing: 0.14em;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.province-photo-chip {
  align-self: center;
  flex-shrink: 0;
  width: 58px;
  height: 40px;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 1px;
  background: #d8c7a8;
}

.province-photo-chip img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: saturate(0.85) contrast(1.02) brightness(0.98);
}

.province-photo-chip.national-chip {
  display: grid;
  place-items: center;
  background: linear-gradient(145deg, #a2432b, #7e3322);
  border-color: #d9b877;
  box-shadow: inset 0 0 0 1px rgba(255, 240, 214, 0.4);
}

.province-photo-chip.national-chip img {
  padding: 4px;
  object-fit: contain;
  filter: brightness(0.98);
}

.province-modal {
  position: relative;
  background:
    linear-gradient(180deg, rgba(255, 252, 245, 0.70) 0%, rgba(255, 252, 245, 0.82) 42%, rgba(250, 244, 233, 0.90) 100%),
    var(--province-photo, none) center / cover no-repeat;
}

.province-modal.national-query {
  background: var(--card);
}

.province-modal .modal-body {
  position: relative;
  z-index: 1;
}

.province-modal .data-table {
  background: rgba(255, 253, 247, 0.64);
}

.province-modal .data-table th {
  background: rgba(255, 253, 247, 0.64);
}

.province-modal .data-table tbody tr:nth-child(even) {
  background: rgba(244, 232, 208, 0.50);
}

.province-modal .data-table tbody tr:nth-child(odd) {
  background: rgba(255, 252, 246, 0.40);
}

.province-modal .pager {
  padding: 10px 12px;
  border-top: 1px solid rgba(224, 207, 174, 0.8);
  background: rgba(255, 252, 246, 0.68);
}

.province-modal .data-table td {
  color: var(--ink);
}

.province-modal .modal-title {
  position: relative;
  z-index: 1;
}

.modal-sub {
  font-family: var(--sans);
  font-size: 11px;
  letter-spacing: 0.06em;
  color: var(--muted);
}

.modal-tools {
  display: flex;
  align-items: center;
  gap: 14px;
}

.modal-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 16px 18px 18px;
  overflow: hidden;
}

.expand-fill {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.source {
  margin: 10px 0 0;
  font-size: 10.5px;
  color: var(--muted);
  letter-spacing: 0.03em;
  text-align: right;
}

/* ================= 聚类画像 ================= */
.metric-strip {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 18px;
  flex-wrap: wrap;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--line-soft);
  margin-bottom: 12px;
}

.metric-item {
  display: flex;
  align-items: baseline;
  gap: 6px;
  font-size: 11px;
}

.metric-item i {
  font-style: normal;
  color: var(--muted);
  letter-spacing: 0.06em;
}

.metric-item b {
  font-family: var(--serif);
  font-size: 15px;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
  font-weight: 600;
}

.metric-item.weight b {
  font-size: 12px;
  color: var(--ink-2);
}

.metric-divider {
  width: 1px;
  height: 18px;
  background: var(--line);
}

.cluster-grid {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 10px;
  align-content: start;
  padding-right: 4px;
}

.cluster-card {
  border: 1px solid var(--line-soft);
  border-radius: 1px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  background: #fffefb;
}

.cluster-card-head {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.cluster-swatch {
  width: 8px;
  height: 8px;
  flex-shrink: 0;
  border-radius: 1px;
}

.cluster-card-name {
  flex: 1;
  min-width: 0;
  font-family: var(--serif);
  font-size: 13px;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cluster-card-share {
  flex-shrink: 0;
  font-size: 10px;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}

.cluster-card-line {
  margin: 0;
  font-size: 11px;
  color: var(--ink-3);
  line-height: 1.6;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cluster-card-line i {
  font-style: normal;
  display: inline-block;
  width: 28px;
  color: var(--muted);
  letter-spacing: 0.04em;
}

.cluster-gallery-link {
  margin-left: auto;
  padding: 3px 10px;
  border: 1px solid var(--line);
  border-radius: 1px;
  background: #fffdf5;
  font-family: var(--serif);
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--seal);
  cursor: pointer;
  transition: background 0.18s, color 0.18s, border-color 0.18s;
}

.cluster-gallery-link:hover {
  background: var(--seal);
  border-color: var(--seal);
  color: #fff;
}

.cluster-gallery-link + .cluster-gallery-link { margin-left: 0; }

.cluster-showcase {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.cluster-filmstrip {
  flex-shrink: 0;
  display: flex;
  flex-wrap: nowrap;
  overflow-x: auto;
  overflow-y: hidden;
  scroll-snap-type: x proximity;
  gap: 6px;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.cluster-filmstrip::-webkit-scrollbar { display: none; }

.cluster-chip {
  flex: 0 0 112px;
  scroll-snap-align: center;
}

.cluster-chip {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 0 0 5px;
  border: 1px solid var(--line-soft);
  background: #fffefb;
  text-align: left;
  cursor: pointer;
  overflow: hidden;
  transition: border-color 0.18s, box-shadow 0.18s, transform 0.18s;
}

.cluster-chip:hover {
  border-color: var(--gold);
  transform: translateY(-1px);
}

.cluster-chip.active {
  border-color: var(--seal);
  box-shadow: 0 0 0 1px var(--seal), 0 8px 18px -14px rgba(162, 67, 43, 0.6);
}

.cluster-chip-photo {
  position: relative;
  display: block;
  width: 100%;
  height: 54px;
  overflow: hidden;
  background: #2a3a33;
}

.cluster-chip-photo img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: sepia(0.3) saturate(0.58) contrast(1.08) brightness(0.8);
  transition: transform 0.4s;
}

.cluster-chip-photo::after {
  content: '';
  position: absolute;
  inset: 0;
  background: url('./assets/art-paper.png') repeat;
  background-size: 100px 100px;
  mix-blend-mode: overlay;
  opacity: 0.65;
  pointer-events: none;
}

.cluster-chip:hover .cluster-chip-photo img,
.cluster-chip.active .cluster-chip-photo img { transform: scale(1.08); }

.cluster-chip-photo em {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  height: 2px;
}

.cluster-chip-glyph {
  position: absolute;
  top: 4px;
  left: 4px;
  z-index: 2;
  width: 17px;
  height: 17px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(255, 235, 200, 0.6);
  background: rgba(157, 61, 41, 0.92);
  color: #fdf1dc;
  font-family: 'STKaiti', 'KaiTi', 'Kaiti SC', var(--serif);
  font-size: 11px;
  font-weight: 500;
  line-height: 1;
  box-shadow: 0 3px 8px -4px rgba(0, 0, 0, 0.7);
}

.cluster-chip-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 0 6px;
  min-width: 0;
}

.cluster-chip-text b {
  font-family: var(--serif);
  font-size: 10.5px;
  font-weight: 600;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cluster-chip.active .cluster-chip-text b { color: var(--seal); }

.cluster-chip-text i {
  font-style: normal;
  font-size: 8.5px;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cluster-portrait {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 1.15fr 1fr;
  border: 1px solid var(--line);
  background: #fffefb;
  overflow: hidden;
}

.cluster-portrait-photo {
  position: relative;
  min-height: 220px;
  overflow: hidden;
  background-color: #1b2622;
}

.cluster-portrait-photo::after {
  content: '';
  position: absolute;
  inset: 10px;
  z-index: 5;
  border: 1px solid rgba(233, 204, 144, 0.4);
  box-shadow: inset 0 0 34px rgba(8, 13, 10, 0.28);
  pointer-events: none;
}

.cluster-scroll-sheet {
  position: absolute;
  inset: 0;
  overflow: hidden;
  animation: clusterScrollOpen 0.95s cubic-bezier(0.22, 0.75, 0.25, 1) both;
}

.cluster-scroll-sheet .cluster-portrait-img {
  animation: clusterScrollDrift 11s ease-out both;
}

@keyframes clusterScrollOpen {
  0% { clip-path: inset(0 100% 0 0); }
  100% { clip-path: inset(0 0 0 0); }
}

@keyframes clusterScrollDrift {
  0% { transform: scale(1.06); }
  100% { transform: scale(1); }
}

.cluster-scroll-btn {
  position: absolute;
  top: 50%;
  z-index: 6;
  width: 30px;
  height: 42px;
  transform: translateY(-50%);
  border: 1px solid rgba(233, 204, 144, 0.5);
  background: rgba(18, 25, 21, 0.45);
  color: #f6ecd6;
  font-size: 24px;
  line-height: 1;
  cursor: pointer;
  backdrop-filter: blur(2px);
  transition: background 0.18s, border-color 0.18s;
}

.cluster-scroll-btn.prev { left: 20px; }
.cluster-scroll-btn.next { right: 20px; }
.cluster-scroll-btn:hover { background: rgba(162, 67, 43, 0.85); border-color: #e9cc90; }

.cluster-scroll-meta {
  position: absolute;
  top: 12px;
  right: 16px;
  z-index: 6;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  padding: 4px 8px;
  border: 1px solid rgba(233, 204, 144, 0.28);
  background: rgba(14, 21, 17, 0.42);
  color: #f6ecd6;
  font-family: var(--serif);
  font-size: 10px;
  letter-spacing: 0.08em;
  backdrop-filter: blur(2px);
}

.cluster-scroll-meta small {
  font-family: var(--sans);
  font-size: 8.5px;
  letter-spacing: 0.06em;
  color: #d2bc94;
  white-space: nowrap;
}

.cluster-portrait-img {
  position: absolute;
  inset: 0;
  z-index: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: sepia(0.3) saturate(0.58) contrast(1.06) brightness(0.78);
}

.cluster-portrait-wash {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(145deg, var(--hero-tone, #3a5f52), transparent 72%);
  mix-blend-mode: soft-light;
  opacity: 0.9;
  pointer-events: none;
}

.cluster-portrait-grain {
  position: absolute;
  inset: 0;
  z-index: 2;
  background: url('./assets/art-paper.png') repeat;
  background-size: 170px 170px;
  mix-blend-mode: overlay;
  opacity: 0.6;
  pointer-events: none;
}

.cluster-portrait-shade {
  position: absolute;
  inset: 0;
  z-index: 2;
  background: linear-gradient(180deg, rgba(10, 16, 13, 0.12) 0%, rgba(10, 16, 13, 0.06) 40%, rgba(10, 16, 13, 0.86) 100%);
}

.cluster-portrait-patch {
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 4;
  width: 96px;
  height: 96px;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: none;
  animation: clusterSealTiltSettle .68s cubic-bezier(.2, .75, .2, 1) both;
}

@keyframes clusterSealTiltSettle {
  0% { transform: rotate(0deg) scale(1); }
  32% { transform: rotate(-6deg) scale(1.05); }
  68% { transform: rotate(2deg) scale(1.02); }
  100% { transform: rotate(0deg) scale(1); }
}

.cluster-portrait-patch img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  filter: drop-shadow(0 3px 5px rgba(0, 0, 0, 0.45));
}

.cluster-portrait-patch b {
  position: relative;
  z-index: 1;
  font-family: 'STKaiti', 'KaiTi', 'Kaiti SC', var(--serif);
  font-size: 32px;
  font-weight: 500;
  line-height: 1;
  color: #23180f;
}

.cluster-portrait-caption {
  position: absolute;
  left: 18px;
  right: 18px;
  bottom: 42px;
  z-index: 3;
  color: #f6ecd6;
}

.cluster-portrait-kicker {
  display: block;
  margin-bottom: 8px;
  font-size: 9.5px;
  letter-spacing: 0.22em;
  color: #e2b56f;
}

.cluster-portrait-caption h2 {
  margin: 0;
  font-family: var(--serif);
  font-size: 27px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-shadow: 0 2px 14px rgba(0, 0, 0, 0.6);
}

.cluster-portrait-caption p {
  margin: 8px 0 0;
  font-size: 11px;
  letter-spacing: 0.06em;
  color: #e6d8bc;
}

.cluster-portrait-credit {
  position: absolute;
  left: 18px;
  right: 18px;
  bottom: 14px;
  z-index: 3;
  font-size: 9px;
  color: rgba(246, 236, 214, 0.62);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cluster-portrait-info {
  display: flex;
  flex-direction: column;
  gap: 11px;
  padding: 14px 18px;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: linear-gradient(180deg, #fffefb, #faf4e6);
}

.cluster-portrait-figures {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--line-soft);
}

.cluster-figure {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.cluster-figure i {
  font-style: normal;
  font-size: 9.5px;
  letter-spacing: 0.06em;
  color: var(--muted);
}

.cluster-figure b {
  font-family: var(--serif);
  font-size: 22px;
  font-weight: 600;
  line-height: 1.1;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}

.cluster-figure small {
  margin-left: 3px;
  font-family: var(--sans);
  font-size: 9px;
  font-weight: 400;
  color: var(--muted);
}

.cluster-fact i {
  display: block;
  margin-bottom: 7px;
  font-style: normal;
  font-size: 9.5px;
  letter-spacing: 0.12em;
  color: var(--muted);
}

.cluster-province-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.cluster-province-tags span {
  padding: 3px 8px;
  border: 1px solid var(--line-soft);
  border-radius: 1px;
  background: #fff;
  font-family: var(--serif);
  font-size: 11px;
  color: var(--ink-2);
}

.cluster-sample-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.cluster-sample-list li {
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-family: var(--serif);
  font-size: 12px;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cluster-sample-list li span {
  flex-shrink: 0;
  font-family: var(--sans);
  font-size: 9px;
  color: var(--gold);
}

.cluster-weights > i {
  display: block;
  margin-bottom: 7px;
  font-style: normal;
  font-size: 9.5px;
  letter-spacing: 0.12em;
  color: var(--muted);
}

.cluster-weight-list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px 14px;
}

.cluster-weight-row {
  display: grid;
  grid-template-columns: 46px minmax(0, 1fr) 26px;
  align-items: center;
  gap: 5px;
}

.cluster-weight-row em {
  font-style: normal;
  font-size: 9px;
  color: var(--ink-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cluster-weight-row b {
  display: block;
  height: 4px;
  border-radius: 2px;
  background: #eadfca;
  overflow: hidden;
}

.cluster-weight-row b i {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #c8a25e, #a2432b);
}

.cluster-weight-row small {
  font-size: 8.5px;
  color: var(--muted);
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.cluster-portrait-notes {
  margin-top: auto;
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--line-soft);
  font-size: 9.5px;
  color: var(--muted);
}

@media (max-height: 760px) {
  .cluster-portrait-info { gap: 8px; padding: 10px 14px; }
  .cluster-portrait-figures { padding-bottom: 8px; }
  .cluster-fact i, .cluster-weights > i { margin-bottom: 4px; }
  .cluster-sample-list { gap: 3px; }
  .cluster-portrait-notes { padding-top: 6px; }
}

@media (max-width: 1180px) {
  .cluster-chip { flex-basis: 102px; }
}

/* ================= 营建脉络 ================= */
.dynasty-expand {
  gap: 12px;
}

.segmented.small {
  align-self: center;
  flex-shrink: 0;
  display: inline-flex;
  border: 1px solid var(--line);
  border-radius: 1px;
  overflow: hidden;
}

.seg-btn {
  border: 0;
  background: #fffefb;
  color: var(--ink-3);
  font-size: 11px;
  letter-spacing: 0.06em;
  padding: 5px 14px;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}

.seg-btn + .seg-btn {
  border-left: 1px solid var(--line);
}

.seg-btn.active {
  background: var(--ink);
  color: #f8f4ea;
}

.timeline-view {
  flex: 1;
  min-height: 0;
  position: relative;
  display: flex;
  align-items: center;
  padding: 0 12px;
}

.timeline-axis {
  position: absolute;
  left: 24px;
  right: 24px;
  top: 50%;
  height: 1px;
  background: var(--line);
}

.timeline-items {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  position: relative;
}

.timeline-item {
  flex: 1;
  min-width: 0;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
  justify-content: center;
}

.timeline-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--card);
  border: 1px solid var(--seal);
  flex-shrink: 0;
}

.timeline-card {
  position: absolute;
  width: 130px;
  padding: 8px 10px;
  background: #fffefb;
  border: 1px solid var(--line-soft);
  border-radius: 1px;
}

.timeline-item.is-up .timeline-card {
  bottom: calc(50% + 18px);
}

.timeline-item.is-down .timeline-card {
  top: calc(50% + 18px);
}

.timeline-card h3 {
  font-size: 12px;
  letter-spacing: 0.1em;
  color: var(--ink);
  margin-bottom: 2px;
}

.timeline-card p {
  margin: 0;
  font-size: 10.5px;
  color: var(--ink-3);
  line-height: 1.5;
}

/* ================= 预算表 ================= */
.budget-columns {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 32px;
}

.budget-column {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.budget-row {
  display: grid;
  grid-template-columns: 1fr 110px;
  align-items: center;
  height: 26px;
  padding: 0 10px;
  font-size: 11.5px;
  color: var(--ink-2);
  border-bottom: 1px solid var(--line-soft);
}

.budget-row:nth-child(even) {
  background: #f4e8d0;
}

.budget-row-head {
  height: 26px;
  font-size: 10px;
  letter-spacing: 0.12em;
  color: var(--muted);
  background: none !important;
  border-bottom: 1px solid var(--line);
}

.budget-row .num {
  text-align: right;
  font-variant-numeric: tabular-nums;
  color: var(--ink);
}

/* ================= 省份名录表格 ================= */
.search {
  display: flex;
  align-items: center;
  height: 28px;
  padding: 0 8px;
  border: 1px solid var(--line);
  border-radius: 1px;
  background: #fffefb;
  gap: 4px;
}

.search input {
  width: 190px;
  border: 0;
  outline: none;
  background: none;
  font-size: 11.5px;
  color: var(--ink);
}

.search input::placeholder {
  color: var(--muted);
}

.search-clear {
  border: 0;
  background: none;
  color: var(--muted);
  font-size: 11px;
  cursor: pointer;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 11.5px;
  color: var(--ink-2);
}

.data-table th {
  height: 30px;
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.12em;
  color: var(--muted);
  text-align: left;
  padding: 0 10px;
  border-bottom: 1px solid var(--line);
  white-space: nowrap;
}

.data-table td {
  height: 28px;
  padding: 0 10px;
  border-bottom: 1px solid var(--line-soft);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.data-table tbody tr:nth-child(even) {
  background: #f4e8d0;
}

.data-table tbody tr:hover {
  background: var(--seal-soft);
}

.data-table .num {
  text-align: center;
  font-variant-numeric: tabular-nums;
  color: var(--muted);
  padding: 0 4px;
  overflow: visible;
  text-overflow: clip;
}

.data-table .strong {
  color: var(--ink);
  font-family: var(--serif);
  font-size: 12px;
}

.data-table .empty {
  text-align: center;
  color: var(--muted);
  height: 120px;
}

.pager {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding-top: 12px;
}

.pager-btn {
  height: 26px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 1px;
  background: #fffefb;
  color: var(--ink-2);
  font-size: 11px;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s;
}

.pager-btn:hover:not(:disabled) {
  border-color: var(--seal);
  color: var(--seal);
}

.pager-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.pager-btn.ghost {
  background: none;
}

.pager-info {
  font-size: 11px;
  color: var(--ink-2);
  font-variant-numeric: tabular-nums;
  min-width: 54px;
  text-align: center;
}

.pager-jump {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--muted);
}

.pager-jump input {
  width: 46px;
  height: 26px;
  border: 1px solid var(--line);
  border-radius: 1px;
  text-align: center;
  font-size: 11px;
  color: var(--ink);
  background: #fffefb;
  outline: none;
}

.pager-note {
  margin-left: auto;
  font-size: 10px;
  color: var(--muted);
}

.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 230px;
  color: var(--muted);
  font-size: 12px;
}

.loading-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--seal);
  animation: pulse 1.2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 0.3; transform: scale(0.8); }
  50% { opacity: 1; transform: scale(1); }
}

/* ================= 响应式 ================= */
@media (max-width: 1380px) {
  .board {
    grid-template-columns: 270px minmax(0, 1fr) 330px;
    grid-template-rows: minmax(0, 1.42fr) minmax(0, 1fr);
    gap: 10px;
    padding: 10px 12px 12px;
  }
  .topbar-title { font-size: 13.5px; letter-spacing: 0.14em; }
  .panel-head { height: 34px; }
  .panel-title { font-size: 12.5px; }
  .rank-body { padding: 6px 10px 8px; column-gap: 12px; }
  .rank-row { font-size: 10px; padding-bottom: 2px; grid-template-columns: 14px minmax(0, 1fr) 28px; }
  .rank-value { font-size: 11px; }
  .cluster-body { padding: 8px 10px; gap: 6px; }
  .cluster-stats { gap: 10px; padding-bottom: 6px; }
  .cluster-stats b { font-size: 12px; }
  .cluster-mini { column-gap: 10px; }
  .cluster-mini-row { font-size: 9px; grid-template-columns: 20px minmax(0, 1fr) 22px; gap: 5px; }
  .cm-thumb { width: 20px; height: 13px; }
  .cm-size { font-size: 10px; }
}

@media (max-width: 1180px) {
  .board {
    grid-template-columns: 240px minmax(0, 1fr) 300px;
  }
  .brand-text i { display: none; }
  .panel-sub { display: none; }
}

@media (max-width: 980px) {
  .board {
    grid-template-columns: minmax(0, 1fr) 300px;
    grid-template-rows: auto;
    overflow-y: auto;
  }
  .panel-finance, .panel-map, .panel-rank, .panel-dynasty, .panel-ai {
    grid-column: auto;
    grid-row: auto;
    min-height: 300px;
  }
  .panel-ai { grid-column: 2; grid-row: 1 / span 2; }
  .topbar-title { display: none; }
}

/* ================= 2026 国风主题覆盖 ================= */
.topbar {
  height: 64px;
  gap: 22px;
  padding: 0 24px;
  background: linear-gradient(180deg, #2b3c34 0%, #1c2923 100%);
  border-bottom: 2px solid #a9873f;
  box-shadow: 0 6px 18px -12px rgba(20, 16, 12, 0.8);
  overflow: hidden;
}
.topbar::before {
  content: "";
  position: absolute;
  inset: 0;
  background: url("./assets/mountains.svg") bottom / 100% 170% no-repeat;
  opacity: 0.5;
  pointer-events: none;
}
.topbar::after {
  content: "";
  position: absolute;
  right: 170px;
  top: -12px;
  width: 220px;
  height: 88px;
  background: url("./assets/cloud.svg") no-repeat;
  opacity: 0.22;
  pointer-events: none;
}
.brand { position: relative; z-index: 1; }
.brand-mark {
  width: 38px;
  height: 38px;
  padding: 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  place-items: center;
  background: #a2432b;
  border: 1px solid #d9b877;
  border-radius: 1px;
  box-shadow: inset 0 0 0 1px rgba(255, 240, 214, 0.55), 0 3px 10px -6px rgba(0, 0, 0, 0.6);
}
.brand-mark i {
  font-style: normal;
  font-family: var(--serif);
  font-size: 11px;
  line-height: 1;
  color: #fdf3e2;
}
.brand-text b { color: #e9cc90; font-size: 17px; letter-spacing: 0.24em; }
.brand-text i { color: #a8966f; }
.topbar-title {
  position: relative;
  z-index: 1;
  color: #f4e9d2;
  font-size: 16px;
  letter-spacing: 0.26em;
}
.topbar-meta { position: relative; z-index: 1; color: #c8b48c; }
.topbar-link {
  position: relative;
  z-index: 1;
  flex-shrink: 0;
  height: 30px;
  padding: 0 14px;
  border: 1px solid rgba(233, 204, 144, 0.45);
  border-radius: 2px;
  background: rgba(162, 67, 43, 0.28);
  color: #f2e7ce;
  font-family: var(--serif);
  font-size: 12px;
  letter-spacing: 0.18em;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
}
.topbar-link:hover { background: #a2432b; border-color: #e9cc90; }
.live-dot { background: #e0b16a; box-shadow: 0 0 0 3px rgba(224, 177, 106, 0.18); }
.topbar-clock { color: #efe3c8; }
.topbar-seal {
  position: relative;
  z-index: 1;
  flex-shrink: 0;
  width: 34px;
  height: 34px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #a2432b;
  color: #fdf3e2;
  font-family: var(--serif);
  font-size: 10px;
  line-height: 1.12;
  letter-spacing: 0.06em;
  border-radius: 2px;
  box-shadow: inset 0 0 0 1px rgba(255, 240, 214, 0.45), 0 2px 8px -4px rgba(0, 0, 0, 0.5);

}

/* 卡片：宣纸底 + 云纹角饰 */
.panel {
  background: linear-gradient(180deg, #fdf9ee 0%, #f8f1df 100%);
  border: 1px solid #cdb68c;
  box-shadow: inset 0 0 0 1px rgba(255, 252, 242, 0.7), var(--shadow);
  position: relative;
}
.panel::after {
  content: "";
  position: absolute;
  right: 8px;
  bottom: 6px;
  width: 64px;
  height: 24px;
  background: url("./assets/cloud.svg") no-repeat;
  opacity: 0.16;
  pointer-events: none;
}
.panel-head {
  height: 44px;
  padding: 0 12px 0 14px;
  background: linear-gradient(180deg, rgba(210, 184, 140, 0.28), rgba(253, 249, 238, 0));
  border-bottom: 1px solid #e0cfae;
}
.panel-title { font-size: 14.5px; letter-spacing: 0.16em; color: #3b2a18; }
.panel-title::before {
  width: 3px;
  height: 14px;
  background: linear-gradient(180deg, #a2432b, #c9793f);
}
.panel-sub { display: none; }
.icon-btn { color: #8a7454; }
.icon-btn:hover { color: #a2432b; border-color: #c9a86a; }
.text-btn { color: #6b5740; }
.text-btn:hover { color: #a2432b; }

/* 省份名录：10 行无缝滚动 */
.rank-body { display: block; position: relative; padding: 0; overflow: hidden; }
.rank-marquee {
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: 230px;
  transform: translateY(-50%);
  overflow: hidden;
  mask-image: none;
}
.rank-roll {
  transition: transform 0.58s cubic-bezier(0.33, 0, 0.2, 1);
  will-change: transform;
}
.rank-roll.is-snap { transition: none; }
.rank-row {
  position: relative;
  display: grid;
  grid-template-columns: 24px minmax(0, 1fr) 38px;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 23px;
  padding: 0 14px;
  border: 0;
  border-bottom: 1px solid rgba(205, 182, 140, 0.28);
  background: none;
  text-align: left;
  cursor: pointer;
  color: #4d3d2b;
  font-size: 11.5px;
  transition: background 0.18s;
}
.rank-row:hover { background: rgba(162, 67, 43, 0.07); }
.rank-no {
  position: relative;
  z-index: 1;
  text-align: center;
  font-family: var(--serif);
  font-size: 10px;
  color: #8d7a5f;
}
.rank-no.top { color: #a2432b; font-weight: 700; }
.rank-name {
  position: relative;
  z-index: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.rank-value {
  position: relative;
  z-index: 1;
  text-align: right;
  font-family: var(--serif);
  font-size: 12.5px;
  color: #3b2a18;
  font-variant-numeric: tabular-nums;
}
.rank-track {
  position: absolute;
  inset: 0;
  z-index: 0;
  background: transparent;
  overflow: hidden;
  pointer-events: none;
}
.rank-fill {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, rgba(176, 137, 74, 0.18), rgba(176, 137, 74, 0.02));
}

/* 聚类概览 / AI 卡片在深色主题下的对比 */
.cluster-stats b, .cm-size, .cluster-card-share { color: #3b2a18; }
.cluster-mini-row { color: #4d3d2b; }
.cluster-mini-row:hover { background: rgba(162, 67, 43, 0.07); color: #2b2118; }
.prompt { border-color: #e0cfae; background: #fffdf5; }
.prompt:hover { border-color: #a2432b; background: rgba(162, 67, 43, 0.06); }
.prompt-label { color: #3b2a18; }
.prompt-hint { color: #8d7a5f; }

/* 模态框统一宣纸底 */
.modal, .chat-panel, .evo-modal { border-color: #cdb68c; }
.modal-head {
  background: linear-gradient(180deg, #2b3c34 0%, #1e2a24 100%);
  border-bottom: 2px solid #a9873f;
}
.modal-head .modal-title { color: #f2e7ce; }
.modal-head .modal-sub { color: #bda67f; }
.modal-head .icon-btn { color: #c8b48c; }
.modal-head .icon-btn:hover { color: #e9cc90; border-color: #a9873f; }
.modal-head .search { background: rgba(251, 246, 233, 0.96); border-color: #a9873f; }
.modal-head .search input { color: #3b2a18; }
.modal-head .search input::placeholder { color: #8d7a5f; }
.modal-head .search-clear { color: #8d7a5f; }
.modal-mask, .chat-mask, .evo-mask { background: rgba(24, 19, 14, 0.7); }

/* ================= 营建脉络---山水长卷 ================= */
.scroll-view {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.scroll-stage {
  position: relative;
  flex: 1;
  min-height: 240px;
  border: 1px solid #d8c4a0;
  border-radius: 2px;
  overflow: hidden;
  background: linear-gradient(180deg, #fdf9ee 0%, #f4ecda 100%);
}

.scroll-art {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.mtn.far { fill: #cfd8c9; opacity: 0.5; }
.mtn.mid { fill: #a8b8a4; opacity: 0.55; }

.river-band {
  fill: none;
  stroke: #cfe0d8;
  stroke-width: 18;
  opacity: 0.5;
}

.river {
  fill: none;
  stroke: #b0894a;
  stroke-width: 1.2;
  opacity: 0.6;
  stroke-dasharray: 7 9;
  animation: river-flow 18s linear infinite;
}

.river.lake {
  stroke: #8fa9a0;
  opacity: 0.4;
  stroke-dasharray: 3 11;
  animation-duration: 26s;
}

@keyframes river-flow {
  to { stroke-dashoffset: -160; }
}

.scroll-sun {
  position: absolute;
  right: 14%;
  top: 12%;
  width: 54px;
  height: 54px;
  border-radius: 50%;
  background: radial-gradient(circle at 40% 38%, rgba(232, 201, 141, 0.55), rgba(232, 201, 141, 0.08) 70%);
  pointer-events: none;
}

.scroll-cloud {
  position: absolute;
  width: 118px;
  height: 42px;
  background: url("./assets/cloud.svg") no-repeat center / contain;
  opacity: 0.32;
  animation: cloud-drift 26s ease-in-out infinite alternate;
  pointer-events: none;
}

.scroll-cloud.c1 { left: 5%; top: 12%; }
.scroll-cloud.c2 { right: 6%; top: 8%; transform: scale(0.8); animation-delay: -9s; }

@keyframes cloud-drift {
  from { margin-left: 0; }
  to { margin-left: 30px; }
}

.peak {
  position: absolute;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  color: #6b5740;
}

.peak-name {
  font-family: var(--serif);
  font-size: 12px;
  letter-spacing: 0.12em;
  color: #4d3d2b;
  white-space: nowrap;
  transition: color 0.2s;
}

.peak-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #fdf9ee;
  border: 1px solid #a2432b;
  transition: all 0.22s;
}

.peak-year {
  font-size: 9px;
  color: #8d7a5f;
  white-space: nowrap;
}

.peak:hover .peak-dot { transform: scale(1.35); background: #c9793f; }
.peak.active .peak-dot {
  width: 11px;
  height: 11px;
  background: #a2432b;
  box-shadow: 0 0 0 3px rgba(162, 67, 43, 0.16);
}
.peak.active .peak-name { color: #a2432b; font-weight: 600; }
.peak.active .peak-year { color: #7f2f1d; }

.scroll-detail {
  flex-shrink: 0;
  position: relative;
  padding: 12px 16px 10px 14px;
  border: 1px solid #d8c4a0;
  border-radius: 2px;
  background: linear-gradient(180deg, #fdf9ee, #f8f1df);
  display: flex;
  flex-direction: column;
  gap: 7px;
  overflow: hidden;
}

.scroll-detail::after {
  content: "";
  position: absolute;
  right: 8px;
  bottom: 4px;
  width: 54px;
  height: 20px;
  background: url("./assets/cloud.svg") no-repeat;
  opacity: 0.18;
  pointer-events: none;
}

.detail-head {
  display: flex;
  align-items: center;
  gap: 10px;
}

.detail-seal {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #a2432b;
  color: #fdf3e2;
  font-family: var(--serif);
  font-size: 12px;
  border-radius: 1px;
  box-shadow: inset 0 0 0 1px rgba(255, 240, 214, 0.5);
}

.detail-head h3 {
  font-size: 19px;
  letter-spacing: 0.16em;
  color: #3b2a18;
}

.detail-years {
  font-size: 10.5px;
  letter-spacing: 0.05em;
  color: #8d7a5f;
}

.detail-summary {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.7;
  color: #5a4632;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.detail-item {
  padding-left: 10px;
  border-left: 1px solid #dcc9a5;
}

.detail-item i {
  display: block;
  font-style: normal;
  font-size: 9.5px;
  letter-spacing: 0.16em;
  color: #a2432b;
  margin-bottom: 2px;
}

.detail-item p {
  margin: 0;
  font-size: 12px;
  line-height: 1.55;
  color: #4d3d2b;
}

.detail-rep {
  margin: 0;
  padding-top: 6px;
  border-top: 1px dashed #e0cfae;
  font-size: 10.5px;
  letter-spacing: 0.02em;
  color: #8d7a5f;
}

@media (max-width: 1180px) {
  .detail-grid { grid-template-columns: 1fr; gap: 4px; }
  .detail-item { border-left: 0; padding-left: 0; }
  .peak-year { display: none; }
}
</style>
